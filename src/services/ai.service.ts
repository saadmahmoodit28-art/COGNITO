import { GoogleGenAI, type SchemaUnion } from "@google/genai";
import { z } from "zod";
import { zodToJsonSchema } from "zod-to-json-schema";
import {
  buildFlashcardsPrompt,
  buildMcqPrompt,
  buildQAPrompt,
  buildQuizPrompt,
  buildSummaryPrompt,
  buildTutorPrompt,
  type OutputLang,
} from "./prompts";

const SummarySchema = z.object({
  summary: z.string().min(10),
  keyTerms: z
    .array(
      z.object({
        term: z.string(),
        definition: z.string(),
        sourceRef: z.string(),
      })
    )
    .min(1),
  sourceRefs: z.array(z.string()),
});

const QASchema = z.object({
  items: z
    .array(
      z.object({
        question: z.string().min(5),
        modelAnswer: z.string().min(5),
        questionType: z.enum(["SHORT", "LONG", "CONCEPTUAL"]),
        difficulty: z.enum(["easy", "medium", "hard"]),
        sourceRef: z.string(),
      })
    )
    .min(1),
});

const FlashcardSchema = z.object({
  cards: z
    .array(
      z.object({
        front: z.string().min(3),
        back: z.string().min(3),
        sourceRef: z.string(),
      })
    )
    .min(1),
});

const QuizSchema = z.object({
  questions: z
    .array(
      z.object({
        type: z.enum(["MCQ", "TRUE_FALSE", "FILL_BLANK", "SHORT_ANSWER"]),
        prompt: z.string().min(5),
        options: z.array(z.string()),
        correctAnswer: z.string().min(1),
        explanation: z.string().min(5),
        topicTag: z.string().min(2),
        difficulty: z.enum(["easy", "medium", "hard"]),
        sourceRef: z.string(),
      })
    )
    .min(1),
});

const McqSchema = z.object({
  questions: z
    .array(
      z.object({
        prompt: z.string().min(5),
        options: z.array(z.string().min(1)).length(4),
        correctAnswer: z.string().min(1),
        explanation: z.string().min(5),
        topicTag: z.string().min(2),
        difficulty: z.enum(["easy", "medium", "hard"]),
        sourceRef: z.string(),
      })
    )
    .min(1),
});

const ShortGradeSchema = z.object({
  isCorrect: z.boolean(),
  scorePercent: z.number().min(0).max(100),
  reasoning: z.string().min(5),
});

const TutorSchema = z.object({
  answer: z.string().min(5),
  citations: z.array(z.string()),
  topicTag: z.string(),
  grounded: z.boolean(),
});

const TranslationSchema = z.object({
  translatedText: z.string().min(2),
});

export class AiConfigurationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "AiConfigurationError";
  }
}

export function validateMcqItem(item: {
  options: string[];
  correctAnswer: string;
}): boolean {
  if (item.options.length !== 4) return false;
  const trimmed = item.options.map((o) => o.trim().toLowerCase());
  if (new Set(trimmed).size !== 4) return false;
  const banned = ["all of the above", "none of the above", "both a and b"];
  if (trimmed.some((o) => banned.some((b) => o.includes(b)))) return false;
  return trimmed.includes(item.correctAnswer.trim().toLowerCase());
}

function sanitizeSchemaNode(node: unknown): Record<string, unknown> {
  if (!node || typeof node !== "object" || Array.isArray(node)) {
    return {};
  }
  const src = node as Record<string, unknown>;
  const out: Record<string, unknown> = {};

  if (typeof src.type === "string") out.type = src.type;
  if (typeof src.description === "string") out.description = src.description;
  if (typeof src.format === "string") out.format = src.format;
  if (typeof src.nullable === "boolean") out.nullable = src.nullable;
  if (typeof src.minimum === "number") out.minimum = src.minimum;
  if (typeof src.maximum === "number") out.maximum = src.maximum;
  if (Array.isArray(src.enum)) out.enum = src.enum;
  if (Array.isArray(src.required)) out.required = src.required;

  if (src.items && typeof src.items === "object" && !Array.isArray(src.items)) {
    out.items = sanitizeSchemaNode(src.items);
  }
  if (Array.isArray(src.anyOf)) {
    out.anyOf = src.anyOf.map((branch) => sanitizeSchemaNode(branch));
  }
  if (src.properties && typeof src.properties === "object" && !Array.isArray(src.properties)) {
    const cleanProps: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(src.properties as Record<string, unknown>)) {
      cleanProps[k] = sanitizeSchemaNode(v);
    }
    out.properties = cleanProps;
  }

  return out;
}

/** Converts a Zod schema into a Gemini-compatible OpenAPI Schema without unsupported JSON Schema keys. */
export function toGeminiResponseSchema(schema: z.ZodTypeAny): SchemaUnion {
  const raw = zodToJsonSchema(schema, { $refStrategy: "none" });
  return sanitizeSchemaNode(raw) as unknown as SchemaUnion;
}

function getGeminiClient(): { ai: GoogleGenAI; model: string } {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    throw new AiConfigurationError(
      "GEMINI_API_KEY is not configured in .env. Add your Google Gemini API key to enable live AI generation."
    );
  }
  const model = process.env.GEMINI_MODEL?.trim() || "gemini-3.5-flash-lite";
  return { ai: new GoogleGenAI({ apiKey }), model };
}

async function withTimeout<T>(promise: Promise<T>, ms = 45_000): Promise<T> {
  let timer: NodeJS.Timeout | undefined;
  const timeout = new Promise<never>((_, reject) => {
    timer = setTimeout(() => reject(new Error("AI request timed out. Please try again.")), ms);
  });
  try {
    return await Promise.race([promise, timeout]);
  } finally {
    if (timer) clearTimeout(timer);
  }
}

async function generateStructured<T>(
  prompt: string,
  schema: z.ZodType<T>,
  maxRetries = 2
): Promise<T> {
  const { ai, model } = getGeminiClient();
  const responseSchema = toGeminiResponseSchema(schema as z.ZodTypeAny);

  let lastError: unknown;
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      const response = await withTimeout(
        ai.models.generateContent({
          model,
          contents: prompt,
          config: {
            responseMimeType: "application/json",
            responseSchema,
            temperature: 0.25,
          },
        })
      );

      const rawText = response.text?.trim();
      if (!rawText) {
        throw new Error("Empty response from Gemini model.");
      }
      const parsedJson = JSON.parse(rawText);
      return schema.parse(parsedJson);
    } catch (err) {
      lastError = err;
      if (err instanceof AiConfigurationError) throw err;
    }
  }

  const msg = lastError instanceof Error ? lastError.message : "AI generation failed.";
  throw new Error(`Unable to produce valid structured study material after retries: ${msg}`);
}

/**
 * Map-reduce summarizer for long documents (> 18,000 characters), with step progress callbacks.
 */
async function condenseLongDocument(
  chunks: Array<{ pageOrSlide: string; content: string }>,
  lang: OutputLang,
  onProgress?: (pct: number, stepLabel: string) => void
): Promise<string> {
  const full = chunks.map((c) => `[${c.pageOrSlide}] ${c.content}`).join("\n\n");
  if (full.length <= 18_000) {
    onProgress?.(55, "Analyzing document context");
    return full;
  }

  const batches: string[] = [];
  let current = "";
  for (const c of chunks) {
    const line = `[${c.pageOrSlide}] ${c.content}\n\n`;
    if ((current + line).length > 10_000 && current) {
      batches.push(current);
      current = line;
    } else {
      current += line;
    }
  }
  if (current) batches.push(current);

  const partialSchema = z.object({ digest: z.string().min(10) });
  const digests: string[] = [];

  for (let i = 0; i < batches.length; i++) {
    onProgress?.(
      Math.round(15 + ((i + 1) / batches.length) * 45),
      `Processing section batch ${i + 1} of ${batches.length}`
    );
    const res = await generateStructured(
      `Condense the key facts, definitions, and preserve all [Page/Slide] citations in ${
        lang === "ur" ? "Urdu" : "English"
      }:\n\n${batches[i]}`,
      partialSchema
    );
    digests.push(res.digest);
  }

  return digests.join("\n\n");
}

export const AiService = {
  isConfigured(): boolean {
    return Boolean(process.env.GEMINI_API_KEY?.trim());
  },

  async generateSummary(params: {
    chunks: Array<{ pageOrSlide: string; content: string }>;
    mode: "SHORT" | "DETAILED" | "BULLETS" | "KEY_TERMS";
    lang: OutputLang;
    onProgress?: (pct: number, label: string) => void;
  }) {
    const condensed = await condenseLongDocument(params.chunks, params.lang, params.onProgress);
    params.onProgress?.(75, "Generating grounded summary");
    const prompt = buildSummaryPrompt({
      mode: params.mode,
      lang: params.lang,
      text: condensed,
    });
    return generateStructured(prompt, SummarySchema);
  },

  async generateQA(params: {
    chunks: Array<{ pageOrSlide: string; content: string }>;
    count: number;
    difficulty: "easy" | "medium" | "hard" | "mixed";
    questionType: "SHORT" | "LONG" | "CONCEPTUAL" | "MIXED";
    lang: OutputLang;
  }) {
    const condensed = await condenseLongDocument(params.chunks, params.lang);
    const prompt = buildQAPrompt({
      count: params.count,
      difficulty: params.difficulty,
      questionType: params.questionType,
      lang: params.lang,
      text: condensed,
    });
    return generateStructured(prompt, QASchema);
  },

  async generateFlashcards(params: {
    chunks: Array<{ pageOrSlide: string; content: string }>;
    count: number;
    difficulty: "easy" | "medium" | "hard";
    lang: OutputLang;
  }) {
    const condensed = await condenseLongDocument(params.chunks, params.lang);
    const prompt = buildFlashcardsPrompt({
      count: params.count,
      difficulty: params.difficulty,
      lang: params.lang,
      text: condensed,
    });
    return generateStructured(prompt, FlashcardSchema);
  },

  async generateQuiz(params: {
    chunks: Array<{ pageOrSlide: string; content: string }>;
    count: number;
    difficulty: "easy" | "medium" | "hard";
    types: string[];
    lang: OutputLang;
  }) {
    const condensed = await condenseLongDocument(params.chunks, params.lang);
    const prompt = buildQuizPrompt({
      count: params.count,
      difficulty: params.difficulty,
      types: params.types,
      lang: params.lang,
      text: condensed,
    });
    return generateStructured(prompt, QuizSchema);
  },

  async generateMcqs(params: {
    chunks: Array<{ pageOrSlide: string; content: string }>;
    count: number;
    difficulty: "easy" | "medium" | "hard";
    lang: OutputLang;
  }) {
    const condensed = await condenseLongDocument(params.chunks, params.lang);
    const prompt = buildMcqPrompt({
      count: params.count,
      difficulty: params.difficulty,
      lang: params.lang,
      text: condensed,
    });

    const data = await generateStructured(prompt, McqSchema);
    const valid = data.questions.filter((q) => validateMcqItem(q));

    if (valid.length < data.questions.length) {
      const needed = data.questions.length - valid.length;
      const retryPrompt = buildMcqPrompt({
        count: needed,
        difficulty: params.difficulty,
        lang: params.lang,
        text: condensed,
      });
      const extra = await generateStructured(retryPrompt, McqSchema);
      for (const q of extra.questions) {
        if (validateMcqItem(q) && valid.length < params.count) {
          valid.push(q);
        }
      }
    }

    if (valid.length === 0) {
      throw new Error("Generated MCQs failed strict 4-option validation. Please try again.");
    }
    return { questions: valid };
  },

  async gradeShortAnswer(params: {
    question: string;
    modelAnswer: string;
    studentAnswer: string;
    lang: OutputLang;
  }) {
    const prompt = `Grade the student's short answer against the model answer accurately and fairly in ${
      params.lang === "ur" ? "Urdu" : "English"
    }.
QUESTION: ${params.question}
MODEL ANSWER: ${params.modelAnswer}
STUDENT ANSWER: ${params.studentAnswer}`;
    return generateStructured(prompt, ShortGradeSchema);
  },

  async tutorReply(params: {
    question: string;
    lang: OutputLang;
    history: Array<{ role: string; content: string }>;
    chunks: Array<{ pageOrSlide: string; content: string }>;
  }) {
    const contextChunks = params.chunks
      .slice(0, 14)
      .map((c) => `[${c.pageOrSlide}]\n${c.content}`)
      .join("\n\n");
    const prompt = buildTutorPrompt({
      question: params.question,
      lang: params.lang,
      history: params.history,
      contextChunks,
    });
    return generateStructured(prompt, TutorSchema);
  },

  async translateForSpeech(text: string, targetLang: OutputLang): Promise<string> {
    const prompt = `Translate the following study text accurately into natural ${
      targetLang === "ur" ? "Urdu (اردو)" : "English"
    } suitable for clear spoken narration. Preserve meaning and facts strictly.\n\nTEXT:\n${text.slice(
      0,
      8000
    )}`;
    const res = await generateStructured(prompt, TranslationSchema);
    return res.translatedText;
  },
};
