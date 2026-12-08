import { createHash } from "crypto";
import { mkdir, writeFile, access } from "fs/promises";
import path from "path";
import { MsEdgeTTS, OUTPUT_FORMAT } from "msedge-tts";
import xmlEscape from "xml-escape";

export type SpeechLang = "en" | "ur";

export interface TtsSynthesisRequest {
  text: string;
  language: SpeechLang;
  voiceId?: string;
}

export interface TtsSynthesisResult {
  audioBuffer: Buffer;
  mimeType: string;
  provider: string;
  voiceId: string;
  estimatedDurationSec: number;
}

export interface TtsProvider {
  name: string;
  getVoiceId(language: SpeechLang, requested?: string): string;
  synthesize(req: TtsSynthesisRequest): Promise<TtsSynthesisResult>;
}

/**
 * Verified Urdu & English voices from Microsoft Edge Neural TTS / Azure AI Speech docs:
 * - Urdu (Pakistan): ur-PK-UzmaNeural (Female), ur-PK-AsadNeural (Male)
 * - English (US): en-US-AriaNeural (Female), en-US-GuyNeural (Male)
 */
export const EDGE_VOICES: Record<SpeechLang, Array<{ id: string; label: string }>> = {
  ur: [
    { id: "ur-PK-UzmaNeural", label: "Uzma Neural (Urdu - PK)" },
    { id: "ur-PK-AsadNeural", label: "Asad Neural (Urdu - PK)" },
  ],
  en: [
    { id: "en-US-AriaNeural", label: "Aria Neural (English - US)" },
    { id: "en-US-GuyNeural", label: "Guy Neural (English - US)" },
  ],
};

/**
 * Splits long text into sentence-safe chunks under maxChars for reliable synthesis & highlighting.
 */
export function splitIntoSentences(text: string): string[] {
  return text
    .replace(/\r\n/g, " ")
    .split(/(?<=[.!?۔\n])\s+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 0);
}

export function batchSentencesForTts(sentences: string[], maxChars = 1400): string[] {
  const chunks: string[] = [];
  let buf = "";
  for (const s of sentences) {
    if ((buf + " " + s).length > maxChars && buf.length > 0) {
      chunks.push(buf.trim());
      buf = s;
    } else {
      buf = buf ? `${buf} ${s}` : s;
    }
  }
  if (buf.trim()) chunks.push(buf.trim());
  return chunks;
}

export class EdgeNeuralTtsProvider implements TtsProvider {
  name = "edge-neural-tts";

  getVoiceId(language: SpeechLang, requested?: string): string {
    const allowed = EDGE_VOICES[language].map((v) => v.id);
    if (requested && allowed.includes(requested)) return requested;
    return EDGE_VOICES[language][0]!.id;
  }

  async synthesize(req: TtsSynthesisRequest): Promise<TtsSynthesisResult> {
    const voiceId = this.getVoiceId(req.language, req.voiceId);
    const sentences = splitIntoSentences(req.text);
    const textChunks = batchSentencesForTts(sentences, 1200);
    const buffers: Buffer[] = [];

    for (const chunk of textChunks) {
      const tts = new MsEdgeTTS();
      await tts.setMetadata(voiceId, OUTPUT_FORMAT.AUDIO_24KHZ_48KBITRATE_MONO_MP3);
      const audioStream = tts.toStream(xmlEscape(chunk));
      const chunkBuf = await new Promise<Buffer>((resolve, reject) => {
        const parts: Buffer[] = [];
        const timer = setTimeout(() => {
          tts.close();
          reject(new Error("TTS synthesis timed out"));
        }, 20_000);
        audioStream.on("data", (d: Buffer) => parts.push(Buffer.from(d)));
        audioStream.on("end", () => {
          clearTimeout(timer);
          tts.close();
          resolve(Buffer.concat(parts));
        });
        audioStream.on("error", (err: Error) => {
          clearTimeout(timer);
          tts.close();
          reject(err);
        });
      });
      buffers.push(chunkBuf);
    }

    const audioBuffer = Buffer.concat(buffers);
    const words = req.text.trim().split(/\s+/).filter(Boolean).length;
    const estimatedDurationSec = Math.max(2, Math.round((words / 145) * 60));

    return {
      audioBuffer,
      mimeType: "audio/mpeg",
      provider: this.name,
      voiceId,
      estimatedDurationSec,
    };
  }
}

export class GoogleCloudTtsProvider implements TtsProvider {
  name = "google-cloud-tts";

  getVoiceId(language: SpeechLang): string {
    return language === "ur" ? "ur-IN-Wavenet-A" : "en-US-Neural2-F";
  }

  async synthesize(req: TtsSynthesisRequest): Promise<TtsSynthesisResult> {
    const apiKey = process.env.GOOGLE_CLOUD_TTS_KEY?.trim();
    if (!apiKey) {
      throw new Error("GOOGLE_CLOUD_TTS_KEY is not configured.");
    }
    const voiceId = this.getVoiceId(req.language);
    const languageCode = req.language === "ur" ? "ur-IN" : "en-US";
    const resp = await fetch(
      `https://texttospeech.googleapis.com/v1/text:synthesize?key=${encodeURIComponent(apiKey)}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          input: { text: req.text.slice(0, 4500) },
          voice: { languageCode, name: voiceId },
          audioConfig: { audioEncoding: "MP3" },
        }),
      }
    );
    if (!resp.ok) {
      throw new Error(`Google Cloud TTS returned ${resp.status}`);
    }
    const json = (await resp.json()) as { audioContent?: string };
    if (!json.audioContent) {
      throw new Error("Empty audio returned from Google Cloud TTS.");
    }
    const audioBuffer = Buffer.from(json.audioContent, "base64");
    const words = req.text.trim().split(/\s+/).filter(Boolean).length;
    return {
      audioBuffer,
      mimeType: "audio/mpeg",
      provider: this.name,
      voiceId,
      estimatedDurationSec: Math.max(2, Math.round((words / 145) * 60)),
    };
  }
}

export function getActiveTtsProvider(): TtsProvider {
  if (process.env.TTS_PROVIDER === "google" && process.env.GOOGLE_CLOUD_TTS_KEY?.trim()) {
    return new GoogleCloudTtsProvider();
  }
  return new EdgeNeuralTtsProvider();
}

export function buildAudioCacheHash(text: string, language: SpeechLang, voiceId: string): string {
  return createHash("sha256").update(`${language}:${voiceId}:${text}`).digest("hex").slice(0, 24);
}

export async function persistCachedAudio(
  contentHash: string,
  voiceId: string,
  buffer: Buffer
): Promise<string> {
  const relDir = path.join("audio-cache");
  const absDir = path.join(process.cwd(), "public", relDir);
  await mkdir(absDir, { recursive: true });
  const fileName = `${contentHash}-${voiceId}.mp3`;
  const absPath = path.join(absDir, fileName);
  await writeFile(absPath, buffer);
  return `/audio-cache/${fileName}`;
}

export async function audioFileExists(publicPath: string): Promise<boolean> {
  try {
    const abs = path.join(process.cwd(), "public", publicPath.replace(/^\//, ""));
    await access(abs);
    return true;
  } catch {
    return false;
  }
}
