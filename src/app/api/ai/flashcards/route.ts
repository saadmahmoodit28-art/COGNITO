import { NextResponse } from "next/server";
import { z } from "zod";
import { requireApiUser } from "@/lib/auth-helpers";
import { prisma } from "@/lib/prisma";
import { checkRateLimit } from "@/lib/rate-limit";
import { AiConfigurationError, AiService } from "@/services/ai.service";
import { logActivity } from "@/services/activity.service";

const createSchema = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("generate"),
    documentId: z.string().min(1),
    count: z.union([z.literal(10), z.literal(20), z.literal(30)]).default(10),
    difficulty: z.enum(["easy", "medium", "hard"]).default("medium"),
    language: z.enum(["en", "ur"]).default("en"),
  }),
  z.object({
    action: z.literal("manual"),
    setId: z.string().min(1),
    front: z.string().trim().min(2),
    back: z.string().trim().min(2),
    sourceRef: z.string().trim().default("Manual"),
  }),
]);

export async function POST(req: Request) {
  const { userId, response } = await requireApiUser();
  if (response || !userId) return response!;

  try {
    const parsed = createSchema.safeParse(await req.json());
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid flashcard request." }, { status: 400 });
    }

    if (parsed.data.action === "manual") {
      const set = await prisma.flashcardSet.findFirst({
        where: { id: parsed.data.setId, userId },
      });
      if (!set) return NextResponse.json({ error: "Deck not found." }, { status: 404 });

      const card = await prisma.flashcard.create({
        data: {
          setId: set.id,
          userId,
          front: parsed.data.front,
          back: parsed.data.back,
          sourceRef: parsed.data.sourceRef,
          box: 1,
          nextReviewAt: new Date(),
        },
      });
      return NextResponse.json({ card }, { status: 201 });
    }

    const rl = checkRateLimit(`ai:${userId}`, 25, 60_000);
    if (!rl.allowed) {
      return NextResponse.json(
        { error: `AI rate limit reached. Retry in ${rl.retryAfterSec}s.` },
        { status: 429 }
      );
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

    const gen = await AiService.generateFlashcards({
      chunks,
      count: parsed.data.count,
      difficulty: parsed.data.difficulty,
      lang: parsed.data.language,
    });

    const set = await prisma.flashcardSet.create({
      data: {
        documentId: doc.id,
        userId,
        title: `${doc.title} — ${parsed.data.count} Cards`,
        difficulty: parsed.data.difficulty,
        language: parsed.data.language,
        cards: {
          create: gen.cards.map((c) => ({
            userId,
            front: c.front,
            back: c.back,
            sourceRef: c.sourceRef,
            box: 1,
            nextReviewAt: new Date(),
          })),
        },
      },
      include: { cards: true },
    });

    await logActivity({
      userId,
      documentId: doc.id,
      actionType: "FLASHCARDS",
      title: `Generated ${set.cards.length} flashcards`,
      detail: `${doc.title} · ${parsed.data.difficulty}`,
      studyMinutes: 10,
    });

    return NextResponse.json({ set }, { status: 201 });
  } catch (err) {
    const status = err instanceof AiConfigurationError ? 503 : 500;
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to create flashcards." },
      { status }
    );
  }
}

const patchSchema = z.object({
  cardId: z.string().min(1),
  action: z.enum(["know", "review_again", "edit"]),
  front: z.string().optional(),
  back: z.string().optional(),
});

const LEITNER_DAYS: Record<number, number> = {
  1: 0,
  2: 1,
  3: 3,
  4: 7,
  5: 14,
};

export async function PATCH(req: Request) {
  const { userId, response } = await requireApiUser();
  if (response || !userId) return response!;

  const parsed = patchSchema.safeParse(await req.json());
  if (!parsed.success) return NextResponse.json({ error: "Invalid update." }, { status: 400 });

  const card = await prisma.flashcard.findFirst({
    where: { id: parsed.data.cardId, userId },
    include: { set: true },
  });
  if (!card) return NextResponse.json({ error: "Flashcard not found." }, { status: 404 });

  if (parsed.data.action === "edit") {
    const updated = await prisma.flashcard.update({
      where: { id: card.id },
      data: {
        ...(parsed.data.front ? { front: parsed.data.front } : {}),
        ...(parsed.data.back ? { back: parsed.data.back } : {}),
      },
    });
    return NextResponse.json({ card: updated });
  }

  const nextBox = parsed.data.action === "know" ? Math.min(5, card.box + 1) : 1;
  const days = LEITNER_DAYS[nextBox] ?? 1;
  const nextReview = new Date();
  nextReview.setDate(nextReview.getDate() + days);

  const updated = await prisma.flashcard.update({
    where: { id: card.id },
    data: {
      box: nextBox,
      nextReviewAt: nextReview,
      lastReviewedAt: new Date(),
      reviewCount: card.reviewCount + 1,
    },
  });

  await logActivity({
    userId,
    documentId: card.set.documentId,
    actionType: "FLASHCARDS",
    title: parsed.data.action === "know" ? "Mastered flashcard" : "Marked flashcard for review",
    detail: `Moved to Leitner Box ${nextBox}`,
    studyMinutes: 2,
  });

  return NextResponse.json({ card: updated });
}

export async function DELETE(req: Request) {
  const { userId, response } = await requireApiUser();
  if (response || !userId) return response!;

  const { searchParams } = new URL(req.url);
  const cardId = searchParams.get("cardId");
  if (!cardId) return NextResponse.json({ error: "cardId required" }, { status: 400 });

  const card = await prisma.flashcard.findFirst({ where: { id: cardId, userId } });
  if (!card) return NextResponse.json({ error: "Card not found" }, { status: 404 });

  await prisma.flashcard.delete({ where: { id: card.id } });
  return NextResponse.json({ ok: true });
}
