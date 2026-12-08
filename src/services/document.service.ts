import mammoth from "mammoth";
import JSZip from "jszip";
import { getDocumentProxy, extractText } from "unpdf";

export const MAX_UPLOAD_BYTES = 20 * 1024 * 1024; // 20 MB

export type SupportedFileType = "PDF" | "DOCX" | "PPTX" | "TXT" | "PASTE";

export interface ExtractedSection {
  pageOrSlide: string;
  sectionTitle: string;
  content: string;
}

export interface ProcessedDocument {
  title: string;
  fileType: SupportedFileType;
  language: "en" | "ur";
  pageCount: number;
  wordCount: number;
  readingTimeMin: number;
  extractedText: string;
  sections: ExtractedSection[];
  keyTopics: Array<{ topic: string; count: number; definition: string }>;
}

const URDU_CHAR_REGEX = /[\u0600-\u06FF\u0750-\u077F\uFB50-\uFDFF\uFE70-\uFEFF]/g;

/**
 * Detects whether text is predominantly Urdu (Arabic/Nastaliq script) or English.
 */
export function detectLanguage(text: string): "en" | "ur" {
  const sample = text.slice(0, 5000);
  const urduMatches = sample.match(URDU_CHAR_REGEX)?.length ?? 0;
  const latinMatches = sample.match(/[A-Za-z]/g)?.length ?? 0;
  if (urduMatches === 0 && latinMatches === 0) return "en";
  return urduMatches > latinMatches * 0.35 ? "ur" : "en";
}

export function cleanExtractedText(raw: string): string {
  return raw
    .replace(/\r\n/g, "\n")
    .replace(/\u0000/g, "")
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

export function countWords(text: string): number {
  const tokens = text.trim().split(/\s+/).filter(Boolean);
  return tokens.length;
}

const STOP_WORDS = new Set([
  "the", "and", "for", "that", "this", "with", "from", "have", "are", "was", "were",
  "will", "can", "into", "such", "their", "which", "when", "where", "they", "been",
  "being", "also", "more", "than", "then", "only", "about", "each", "other", "between",
  "through", "during", "these", "those", "there", "what", "your", "does", "used",
  "using", "because", "while", "most", "some", "many", "over", "under", "after",
]);

/**
 * Extracts top recurring concepts / terms from cleaned document text for local analytics & previews.
 */
export function extractTopTopics(
  text: string,
  lang: "en" | "ur"
): Array<{ topic: string; count: number; definition: string }> {
  const counts = new Map<string, number>();

  if (lang === "ur") {
    const words = text
      .split(/[\s،۔؟!()[\]{}"'«»:/\\]+/)
      .map((w) => w.trim())
      .filter((w) => w.length >= 3 && URDU_CHAR_REGEX.test(w));
    for (const w of words) {
      counts.set(w, (counts.get(w) ?? 0) + 1);
    }
    return [...counts.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 8)
      .map(([topic, count]) => ({
        topic,
        count,
        definition: `دستاویز میں ${count} مرتبہ ذکر شدہ کلیدی اصطلاح`,
      }));
  }

  const words = text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length >= 4 && !STOP_WORDS.has(w) && !/^\d+$/.test(w));

  for (const w of words) {
    const titled = w.charAt(0).toUpperCase() + w.slice(1);
    counts.set(titled, (counts.get(titled) ?? 0) + 1);
  }

  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8)
    .map(([topic, count]) => ({
      topic,
      count,
      definition: `Recurring document concept referenced ${count} time${count === 1 ? "" : "s"}.`,
    }));
}

/**
 * Splits extracted sections into token-safe chunks (~350-550 words) preserving page/slide references.
 */
export function chunkSections(
  sections: ExtractedSection[],
  maxWordsPerChunk = 450
): ExtractedSection[] {
  const chunks: ExtractedSection[] = [];

  for (const sec of sections) {
    const cleaned = cleanExtractedText(sec.content);
    if (!cleaned) continue;

    const words = cleaned.split(/\s+/);
    if (words.length <= maxWordsPerChunk) {
      chunks.push({ ...sec, content: cleaned });
      continue;
    }

    let start = 0;
    let part = 1;
    while (start < words.length) {
      const slice = words.slice(start, start + maxWordsPerChunk).join(" ");
      chunks.push({
        pageOrSlide: sec.pageOrSlide,
        sectionTitle: `${sec.sectionTitle} (Part ${part})`,
        content: slice,
      });
      start += maxWordsPerChunk;
      part += 1;
    }
  }

  return chunks;
}

export function resolveFileType(fileName: string, mimeType?: string): SupportedFileType | null {
  const lower = fileName.toLowerCase();
  if (lower.endsWith(".pdf") || mimeType === "application/pdf") return "PDF";
  if (
    lower.endsWith(".docx") ||
    mimeType === "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
  ) {
    return "DOCX";
  }
  if (
    lower.endsWith(".pptx") ||
    mimeType === "application/vnd.openxmlformats-officedocument.presentationml.presentation"
  ) {
    return "PPTX";
  }
  if (lower.endsWith(".txt") || mimeType === "text/plain") return "TXT";
  return null;
}

async function extractPdfSections(buffer: Buffer): Promise<{ sections: ExtractedSection[]; pageCount: number }> {
  const pdf = await getDocumentProxy(new Uint8Array(buffer));
  const { text, totalPages } = await extractText(pdf, { mergePages: false });
  const pageStrings = Array.isArray(text) ? text : [String(text ?? "")];
  const sections: ExtractedSection[] = pageStrings
    .map((content, idx) => ({
      pageOrSlide: `Page ${idx + 1}`,
      sectionTitle: `Page ${idx + 1}`,
      content: cleanExtractedText(content),
    }))
    .filter((s) => s.content.length > 0);

  return { sections, pageCount: totalPages || Math.max(1, pageStrings.length) };
}

async function extractDocxSections(buffer: Buffer): Promise<{ sections: ExtractedSection[]; pageCount: number }> {
  const result = await mammoth.extractRawText({ buffer });
  const cleaned = cleanExtractedText(result.value || "");
  if (!cleaned) {
    return { sections: [], pageCount: 1 };
  }

  const paragraphs = cleaned.split(/\n{2,}/).filter(Boolean);
  const sections: ExtractedSection[] = [];
  let bucket = "";
  let secIdx = 1;

  for (const para of paragraphs) {
    if ((bucket + "\n\n" + para).length > 1800 && bucket.length > 0) {
      sections.push({
        pageOrSlide: `Section ${secIdx}`,
        sectionTitle: `Section ${secIdx}`,
        content: bucket.trim(),
      });
      secIdx += 1;
      bucket = para;
    } else {
      bucket = bucket ? `${bucket}\n\n${para}` : para;
    }
  }
  if (bucket.trim()) {
    sections.push({
      pageOrSlide: `Section ${secIdx}`,
      sectionTitle: `Section ${secIdx}`,
      content: bucket.trim(),
    });
  }

  return { sections, pageCount: Math.max(1, sections.length) };
}

async function extractPptxSections(buffer: Buffer): Promise<{ sections: ExtractedSection[]; pageCount: number }> {
  const zip = await JSZip.loadAsync(buffer);
  const slideEntries = Object.keys(zip.files)
    .filter((name) => /^ppt\/slides\/slide\d+\.xml$/i.test(name))
    .sort((a, b) => {
      const numA = parseInt(a.match(/slide(\d+)\.xml/i)?.[1] ?? "0", 10);
      const numB = parseInt(b.match(/slide(\d+)\.xml/i)?.[1] ?? "0", 10);
      return numA - numB;
    });

  const sections: ExtractedSection[] = [];
  for (const entryName of slideEntries) {
    const slideNum = entryName.match(/slide(\d+)\.xml/i)?.[1] ?? "1";
    const xml = await zip.files[entryName]!.async("string");
    const textNodes = [...xml.matchAll(/<a:t[^>]*>([\s\S]*?)<\/a:t>/g)].map((m) =>
      (m[1] ?? "")
        .replace(/&amp;/g, "&")
        .replace(/&lt;/g, "<")
        .replace(/&gt;/g, ">")
        .replace(/&quot;/g, '"')
        .replace(/&#39;/g, "'")
    );
    const slideText = cleanExtractedText(textNodes.join(" "));
    if (slideText) {
      sections.push({
        pageOrSlide: `Slide ${slideNum}`,
        sectionTitle: `Slide ${slideNum}`,
        content: slideText,
      });
    }
  }

  return { sections, pageCount: Math.max(1, slideEntries.length) };
}

export async function processUploadedDocument(params: {
  title: string;
  fileName: string;
  fileType: SupportedFileType;
  buffer?: Buffer;
  pastedText?: string;
}): Promise<ProcessedDocument> {
  let sections: ExtractedSection[] = [];
  let pageCount = 1;

  if (params.fileType === "PASTE") {
    const raw = cleanExtractedText(params.pastedText ?? "");
    if (!raw) {
      throw new Error("Please paste study text before submitting.");
    }
    const blocks = raw.split(/\n{2,}/).filter(Boolean);
    sections =
      blocks.length > 1
        ? chunkSections(
            blocks.map((b, i) => ({
              pageOrSlide: `Section ${i + 1}`,
              sectionTitle: `Section ${i + 1}`,
              content: b,
            })),
            450
          )
        : [{ pageOrSlide: "Section 1", sectionTitle: "Section 1", content: raw }];
    pageCount = Math.max(1, Math.ceil(countWords(raw) / 300));
  } else {
    if (!params.buffer || params.buffer.byteLength === 0) {
      throw new Error("Uploaded file is empty.");
    }
    if (params.buffer.byteLength > MAX_UPLOAD_BYTES) {
      throw new Error("File exceeds the 20 MB maximum upload limit.");
    }

    if (params.fileType === "PDF") {
      const res = await extractPdfSections(params.buffer);
      sections = res.sections;
      pageCount = res.pageCount;
      if (sections.length === 0) {
        throw new Error(
          "This PDF appears to be scanned or image-only with no extractable text (OCR is out of scope for now). Please upload a text-selectable PDF or paste the text directly."
        );
      }
    } else if (params.fileType === "DOCX") {
      const res = await extractDocxSections(params.buffer);
      sections = res.sections;
      pageCount = res.pageCount;
    } else if (params.fileType === "PPTX") {
      const res = await extractPptxSections(params.buffer);
      sections = res.sections;
      pageCount = res.pageCount;
    } else if (params.fileType === "TXT") {
      const txt = cleanExtractedText(params.buffer.toString("utf-8"));
      if (txt) {
        sections = [{ pageOrSlide: "Section 1", sectionTitle: "Section 1", content: txt }];
      }
      pageCount = Math.max(1, Math.ceil(countWords(txt) / 300));
    }
  }

  const chunked = chunkSections(sections, 450);
  const extractedText = cleanExtractedText(
    chunked.map((c) => `[${c.pageOrSlide}]\n${c.content}`).join("\n\n")
  );

  if (!extractedText || countWords(extractedText) < 5) {
    throw new Error(
      "Could not extract meaningful text from this file. Please ensure it contains selectable text."
    );
  }

  const wordCount = countWords(extractedText);
  const readingTimeMin = Math.max(1, Math.ceil(wordCount / 200));
  const language = detectLanguage(extractedText);
  const keyTopics = extractTopTopics(extractedText, language);

  return {
    title: params.title.trim() || params.fileName.replace(/\.[^/.]+$/, ""),
    fileType: params.fileType,
    language,
    pageCount,
    wordCount,
    readingTimeMin,
    extractedText,
    sections: chunked,
    keyTopics,
  };
}
