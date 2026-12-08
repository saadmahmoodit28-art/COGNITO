import { NextResponse } from "next/server";
import { z } from "zod";
import { requireApiUser } from "@/lib/auth-helpers";
import { prisma } from "@/lib/prisma";
import { checkRateLimit } from "@/lib/rate-limit";
import { detectLanguage } from "@/services/document.service";
import { AiService } from "@/services/ai.service";
import {
  audioFileExists,
  buildAudioCacheHash,
  getActiveTtsProvider,
  persistCachedAudio,
  splitIntoSentences,
  type SpeechLang,
} from "@/services/tts.service";
import { logActivity } from "@/services/activity.service";

const ttsSchema = z.object({
  documentId: z.string().min(1),
  sourceKind: z.enum(["FULL", "SECTION", "SUMMARY"]).default("FULL"),
  sectionIndex: z.number().int().min(0).optional(),
  language: z.enum(["auto", "en", "ur"]).default("auto"),
  translateBeforeSpeak: z.boolean().default(false),
  voiceId: z.string().optional(),
});

export async function POST(req: Request) {
  const { userId, response } = await requireApiUser();
  if (response || !userId) return response!;

  const rl = checkRateLimit(`tts:${userId}`, 20, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: `Voice generation limit reached. Retry in ${rl.retryAfterSec}s.` },
      { status: 429 }
    );
  }

  try {
    const parsed = ttsSchema.safeParse(await req.json());
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid voice generation parameters." }, { status: 400 });
    }

    const doc = await prisma.document.findFirst({
      where: { id: parsed.data.documentId, userId },
      include: {
        chunks: { orderBy: { chunkIndex: "asc" } },
        summaries: { orderBy: { createdAt: "desc" }, take: 1 },
      },
    });

    if (!doc) return NextResponse.json({ error: "Document not found." }, { status: 404 });

    let sourceText = doc.extractedText;
    if (parsed.data.sourceKind === "SECTION" && doc.chunks.length > 0) {
      const idx = Math.min(parsed.data.sectionIndex ?? 0, doc.chunks.length - 1);
      sourceText = doc.chunks[idx]?.content ?? doc.extractedText;
    } else if (parsed.data.sourceKind === "SUMMARY" && doc.summaries[0]) {
      sourceText = doc.summaries[0].content;
    }

    sourceText = sourceText.slice(0, 6000).trim();
    if (!sourceText) {
      return NextResponse.json({ error: "No text found to narrate." }, { status: 400 });
    }

    const detected = detectLanguage(sourceText);
    const targetLang: SpeechLang =
      parsed.data.language === "auto" ? detected : parsed.data.language;

    let spokenText = sourceText;
    let translated = false;
    if (parsed.data.translateBeforeSpeak && targetLang !== detected && AiService.isConfigured()) {
      spokenText = await AiService.translateForSpeech(sourceText, targetLang);
      translated = true;
    }

    const provider = getActiveTtsProvider();
    const voiceId = provider.getVoiceId(targetLang, parsed.data.voiceId);
    const contentHash = buildAudioCacheHash(spokenText, targetLang, voiceId);
    const sentences = splitIntoSentences(spokenText);

    // Check DB cache first
    const cached = await prisma.audioAsset.findUnique({
      where: {
        userId_contentHash_voiceId: { userId, contentHash, voiceId },
      },
    });

    if (cached && cached.audioPath && (await audioFileExists(cached.audioPath))) {
      return NextResponse.json({
        asset: cached,
        sentences,
        spokenText,
        cached: true,
        useBrowserFallback: false,
      });
    }

    // Attempt server TTS synthesis; fallback cleanly to browser speechSynthesis metadata on network block
    try {
      const result = await provider.synthesize({
        text: spokenText,
        language: targetLang,
        voiceId,
      });

      const audioPath = await persistCachedAudio(contentHash, result.voiceId, result.audioBuffer);

      const asset = await prisma.audioAsset.upsert({
        where: {
          userId_contentHash_voiceId: { userId, contentHash, voiceId: result.voiceId },
        },
        update: {
          audioPath,
          durationSec: result.estimatedDurationSec,
          sentencesJson: JSON.stringify(sentences),
        },
        create: {
          documentId: doc.id,
          userId,
          sourceKind: parsed.data.sourceKind,
          language: targetLang,
          translated,
          voiceId: result.voiceId,
          provider: result.provider,
          contentHash,
          audioPath,
          durationSec: result.estimatedDurationSec,
          sentencesJson: JSON.stringify(sentences),
        },
      });

      await logActivity({
        userId,
        documentId: doc.id,
        actionType: "VOICE",
        title: `Generated ${targetLang === "ur" ? "Urdu" : "English"} audio`,
        detail: `${doc.title} · ${result.voiceId}`,
        studyMinutes: Math.max(2, Math.ceil(result.estimatedDurationSec / 60)),
      });

      return NextResponse.json({
        asset,
        sentences,
        spokenText,
        cached: false,
        useBrowserFallback: false,
      });
    } catch {
      const estSec = Math.max(3, Math.round((spokenText.split(/\s+/).length / 140) * 60));
      const fallbackAsset = await prisma.audioAsset.upsert({
        where: {
          userId_contentHash_voiceId: { userId, contentHash, voiceId: "browser-speech-synthesis" },
        },
        update: {
          sentencesJson: JSON.stringify(sentences),
        },
        create: {
          documentId: doc.id,
          userId,
          sourceKind: parsed.data.sourceKind,
          language: targetLang,
          translated,
          voiceId: "browser-speech-synthesis",
          provider: "browser-speechSynthesis",
          contentHash,
          audioPath: "",
          durationSec: estSec,
          sentencesJson: JSON.stringify(sentences),
        },
      });

      return NextResponse.json({
        asset: fallbackAsset,
        sentences,
        spokenText,
        cached: false,
        useBrowserFallback: true,
        notice:
          "Server TTS endpoint unavailable in this environment; switched cleanly to browser SpeechSynthesis narration.",
      });
    }
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Voice synthesis failed." },
      { status: 500 }
    );
  }
}
