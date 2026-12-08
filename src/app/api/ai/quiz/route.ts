import { NextResponse } from "next/server";
import { z } from "zod";
import { requireApiUser } from "@/lib/auth-helpers";
import { prisma } from "@/lib/prisma";
import { checkRateLimit } from "@/lib/rate-limit";
import { AiConfigurationError, AiService } from "@/services/ai.service";
import { logActivity } from "@/services/activity.service";

const createSchema = z.object({
  documentId: z.string().min(1),
  mode: z.enum(["QUIZ", "MCQ"]).default("QUIZ"),
  count: z.union([z.literal(5), z.literal(10), z.literal(15), z.literal(20)]).default(5),
  difficulty: z.enum(["easy", "medium", "hard"]).default("medium"),
  types: z.array(z.enum(["MCQ", "TRUE_FALSE", "FILL_BLANK", "SHORT_ANSWER"])).optional(),
  timeLimitSec: z.number().int().min(60).max(3600).nullable().optional(),
  language: z.enum(["en", "ur"]).default("en"),
});

export async function POST(req: Request) {
  const { userId, response } = await requireApiUser();
  if (response || !userId) return response!;

  const rl = checkRateLimit(`ai:${userId}`, 25, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: `AI rate limit reached. Retry in ${rl.retryAfterSec}s.` },
      { status: 429 }
    );
  }

  try {
    const parsed = createSchema.safeParse(await req.json());
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid quiz configuration." }, { status: 400 });
    }

    const doc = await prisma.document.findFirst({
      where: { id: parsed.data.documentId, userId },
      include: { chunks: { orderBy: { chunkIndex: "asc" } } },
    });
    if (!doc) return NextResponse.json({ error: "Document not found." }, { status: 404 });

    const chunks =
      doc.chunks.length > 0
        ? doc.chunks.map((c) => ({ pageOrSlide: c.pageOrSlide, content: c.content }))
        : [{ pageOrSlide: "Page 1", content: doc.extractedText }];

    let generatedQuestions: Array<{
      type: string;
      prompt: string;
      options: string[];
      correctAnswer: string;
      explanation: string;
      topicTag: string;
      difficulty: string;
      sourceRef: string;
    }> = [];

    if (parsed.data.mode === "MCQ") {
      const mcq = await AiService.generateMcqs({
        chunks,
        count: parsed.data.count,
        difficulty: parsed.data.difficulty,
        lang: parsed.data.language,
      });
      generatedQuestions = mcq.questions.map((q) => ({ ...q, type: "MCQ" }));
    } else {
      const quiz = await AiService.generateQuiz({
        chunks,
        count: parsed.data.count,
        difficulty: parsed.data.difficulty,
        types:
          parsed.data.types && parsed.data.types.length > 0
            ? parsed.data.types
            : ["MCQ", "TRUE_FALSE", "FILL_BLANK", "SHORT_ANSWER"],
        lang: parsed.data.language,
      });
      generatedQuestions = quiz.questions;
    }

    const quiz = await prisma.quiz.create({
      data: {
        documentId: doc.id,
        userId,
        title: `${doc.title} — ${parsed.data.mode === "MCQ" ? "MCQ Exam" : "Adaptive Quiz"}`,
        mode: parsed.data.mode,
        difficulty: parsed.data.difficulty,
        questionCount: generatedQuestions.length,
        timeLimitSec: parsed.data.timeLimitSec ?? null,
        language: parsed.data.language,
        questions: {
          create: generatedQuestions.map((q, idx) => ({
            userId,
            orderIndex: idx,
            type: q.type,
            prompt: q.prompt,
            optionsJson: JSON.stringify(q.options),
            correctAnswer: q.correctAnswer,
            explanation: q.explanation,
            topicTag: q.topicTag,
            difficulty: q.difficulty,
            sourceRef: q.sourceRef,
          })),
        },
      },
      include: {
        questions: { orderBy: { orderIndex: "asc" } },
        attempts: true,
      },
    });

    await logActivity({
      userId,
      documentId: doc.id,
      actionType: parsed.data.mode === "MCQ" ? "MCQ" : "QUIZ",
      title: `Created ${parsed.data.mode} (${quiz.questions.length} Qs)`,
      detail: `${doc.title} · ${parsed.data.difficulty}`,
      studyMinutes: 6,
    });

    return NextResponse.json({ quiz }, { status: 201 });
  } catch (err) {
    const status = err instanceof AiConfigurationError ? 503 : 500;
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to generate quiz." },
      { status }
    );
  }
}

const submitSchema = z.object({
  quizId: z.string().min(1),
  mode: z.enum(["PRACTICE", "EXAM"]).default("PRACTICE"),
  durationSec: z.number().int().min(0).default(0),
  answers: z.array(
    z.object({
      questionId: z.string().min(1),
      userAnswer: z.string(),
    })
  ),
});

export async function PUT(req: Request) {
  const { userId, response } = await requireApiUser();
  if (response || !userId) return response!;

  const parsed = submitSchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid submission payload." }, { status: 400 });
  }

  const quiz = await prisma.quiz.findFirst({
    where: { id: parsed.data.quizId, userId },
    include: { questions: { orderBy: { orderIndex: "asc" } } },
  });
  if (!quiz) return NextResponse.json({ error: "Quiz not found." }, { status: 404 });

  const ansMap = new Map(parsed.data.answers.map((a) => [a.questionId, a.userAnswer.trim()]));
  const gradedRows: Array<{
    questionId: string;
    prompt: string;
    userAnswer: string;
    correctAnswer: string;
    isCorrect: boolean;
    explanation: string;
    aiReasoning?: string;
    topicTag: string;
    sourceRef: string;
  }> = [];

  let correctCount = 0;
  const weakSet = new Set<string>();

  for (const q of quiz.questions) {
    const userAnswer = ansMap.get(q.id) ?? "";
    let isCorrect = false;
    let aiReasoning: string | undefined;

    if (q.type === "SHORT_ANSWER" && userAnswer.length > 0) {
      if (AiService.isConfigured()) {
        try {
          const grade = await AiService.gradeShortAnswer({
            question: q.prompt,
            modelAnswer: q.correctAnswer,
            studentAnswer: userAnswer,
            lang: quiz.language as "en" | "ur",
          });
          isCorrect = grade.isCorrect || grade.scorePercent >= 65;
          aiReasoning = grade.reasoning;
        } catch {
          isCorrect =
            userAnswer.toLowerCase().includes(q.correctAnswer.toLowerCase().slice(0, 12)) ||
            q.correctAnswer.toLowerCase().includes(userAnswer.toLowerCase());
          aiReasoning = "Evaluated via keyword overlap fallback.";
        }
      } else {
        const words = q.correctAnswer
          .toLowerCase()
          .split(/\s+/)
          .filter((w) => w.length > 3);
        const hits = words.filter((w) => userAnswer.toLowerCase().includes(w)).length;
        isCorrect = hits >= Math.max(1, Math.ceil(words.length * 0.35));
        aiReasoning = isCorrect
          ? "Matched key concepts from the model answer."
          : "Missing key terms from the model answer.";
      }
    } else {
      isCorrect = userAnswer.toLowerCase() === q.correctAnswer.trim().toLowerCase();
    }

    if (isCorrect) {
      correctCount += 1;
    } else {
      weakSet.add(q.topicTag);
    }

    gradedRows.push({
      questionId: q.id,
      prompt: q.prompt,
      userAnswer: userAnswer || "(Unanswered)",
      correctAnswer: q.correctAnswer,
      isCorrect,
      explanation: q.explanation,
      aiReasoning,
      topicTag: q.topicTag,
      sourceRef: q.sourceRef,
    });
  }

  const totalQuestions = Math.max(1, quiz.questions.length);
  const score = Math.round((correctCount / totalQuestions) * 100);
  const weakTopics = [...weakSet];

  const attempt = await prisma.quizAttempt.create({
    data: {
      quizId: quiz.id,
      userId,
      mode: parsed.data.mode,
      score,
      totalQuestions: quiz.questions.length,
      correctCount,
      durationSec: parsed.data.durationSec,
      answersJson: JSON.stringify(gradedRows),
      weakTopicsJson: JSON.stringify(weakTopics),
      isDemo: false,
    },
  });

  await logActivity({
    userId,
    documentId: quiz.documentId,
    actionType: quiz.mode === "MCQ" ? "MCQ" : "QUIZ",
    title: `Scored ${score}% on ${quiz.title}`,
    detail: `${correctCount}/${quiz.questions.length} correct · ${parsed.data.mode}`,
    studyMinutes: Math.max(4, Math.ceil(parsed.data.durationSec / 60)),
  });

  return NextResponse.json({
    attempt,
    gradedRows,
    weakTopics,
  });
}
