import { NextResponse } from "next/server";
import { z } from "zod";
import { requireApiUser } from "@/lib/auth-helpers";
import { prisma } from "@/lib/prisma";
import { checkRateLimit } from "@/lib/rate-limit";
import { AiConfigurationError, AiService } from "@/services/ai.service";
import { logActivity } from "@/services/activity.service";

const createSchema = z.object({
  documentId: z.string().min(1),
  count: z.number().int().min(2).max(20).default(6),
  difficulty: z.enum(["easy", "medium", "hard", "mixed"]).default("medium"),
  questionType: z.enum(["SHORT", "LONG", "CONCEPTUAL", "MIXED"]).default("MIXED"),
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
      return NextResponse.json({ error: "Invalid Q&A parameters." }, { status: 400 });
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

    const generated = await AiService.generateQA({
      chunks,
      count: parsed.data.count,
      difficulty: parsed.data.difficulty,
      questionType: parsed.data.questionType,
      lang: parsed.data.language,
    });

    const qaSet = await prisma.qASet.create({
      data: {
        documentId: doc.id,
        userId,
        title: `${doc.title} — Q&A Set`,
        language: parsed.data.language,
        difficulty: parsed.data.difficulty,
        items: {
          create: generated.items.map((item) => ({
            userId,
            question: item.question,
            modelAnswer: item.modelAnswer,
            questionType: item.questionType,
            difficulty: item.difficulty,
            sourceRef: item.sourceRef,
          })),
        },
      },
      include: { items: true },
    });

    await logActivity({
      userId,
      documentId: doc.id,
      actionType: "QA",
      title: `Created ${qaSet.items.length} Q&A items`,
      detail: `${doc.title} · ${parsed.data.language.toUpperCase()}`,
      studyMinutes: 10,
    });

    return NextResponse.json({ qaSet }, { status: 201 });
  } catch (err) {
    const status = err instanceof AiConfigurationError ? 503 : 500;
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to generate Q&A." },
      { status }
    );
  }
}

const patchItemSchema = z.object({
  itemId: z.string().min(1),
  action: z.enum(["edit", "regenerate"]),
  question: z.string().optional(),
  modelAnswer: z.string().optional(),
});

export async function PATCH(req: Request) {
  const { userId, response } = await requireApiUser();
  if (response || !userId) return response!;

  const parsed = patchItemSchema.safeParse(await req.json());
  if (!parsed.success) return NextResponse.json({ error: "Invalid request." }, { status: 400 });

  const item = await prisma.qAItem.findFirst({
    where: { id: parsed.data.itemId, userId },
    include: { set: { include: { document: { include: { chunks: true } } } } },
  });
  if (!item) return NextResponse.json({ error: "Q&A item not found." }, { status: 404 });

  if (parsed.data.action === "edit") {
    const updated = await prisma.qAItem.update({
      where: { id: item.id },
      data: {
        ...(parsed.data.question ? { question: parsed.data.question } : {}),
        ...(parsed.data.modelAnswer ? { modelAnswer: parsed.data.modelAnswer } : {}),
      },
    });
    return NextResponse.json({ item: updated });
  }

  try {
    const doc = item.set.document;
    const chunks =
      doc.chunks.length > 0
        ? doc.chunks.map((c) => ({ pageOrSlide: c.pageOrSlide, content: c.content }))
        : [{ pageOrSlide: "Page 1", content: doc.extractedText }];
    const gen = await AiService.generateQA({
      chunks,
      count: 1,
      difficulty: item.difficulty as "easy" | "medium" | "hard",
      questionType: item.questionType as "SHORT" | "LONG" | "CONCEPTUAL",
      lang: item.set.language as "en" | "ur",
    });
    const next = gen.items[0]!;
    const updated = await prisma.qAItem.update({
      where: { id: item.id },
      data: {
        question: next.question,
        modelAnswer: next.modelAnswer,
        sourceRef: next.sourceRef,
      },
    });
    return NextResponse.json({ item: updated });
  } catch (err) {
    const status = err instanceof AiConfigurationError ? 503 : 500;
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to regenerate item." },
      { status }
    );
  }
}

export async function DELETE(req: Request) {
  const { userId, response } = await requireApiUser();
  if (response || !userId) return response!;

  const { searchParams } = new URL(req.url);
  const itemId = searchParams.get("itemId");
  if (!itemId) return NextResponse.json({ error: "itemId required" }, { status: 400 });

  const item = await prisma.qAItem.findFirst({ where: { id: itemId, userId } });
  if (!item) return NextResponse.json({ error: "Not found" }, { status: 404 });

  await prisma.qAItem.delete({ where: { id: item.id } });
  return NextResponse.json({ ok: true });
}
