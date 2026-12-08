import { NextResponse } from "next/server";
import { z } from "zod";
import { requireApiUser } from "@/lib/auth-helpers";
import { prisma } from "@/lib/prisma";

export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { userId, response } = await requireApiUser();
  if (response || !userId) return response!;

  const { id } = await context.params;

  const doc = await prisma.document.findFirst({
    where: { id, userId },
    include: {
      chunks: { orderBy: { chunkIndex: "asc" } },
      summaries: { orderBy: { createdAt: "desc" } },
      qaSets: {
        orderBy: { createdAt: "desc" },
        include: { items: true },
      },
      flashcardSets: {
        orderBy: { createdAt: "desc" },
        include: { cards: true },
      },
      quizzes: {
        orderBy: { createdAt: "desc" },
        include: {
          questions: { orderBy: { orderIndex: "asc" } },
          attempts: { orderBy: { createdAt: "desc" } },
        },
      },
      audioAssets: { orderBy: { createdAt: "desc" } },
      tutorMessages: { orderBy: { createdAt: "asc" } },
    },
  });

  if (!doc) {
    return NextResponse.json({ error: "Document not found" }, { status: 404 });
  }

  return NextResponse.json({ document: doc });
}

const patchSchema = z.object({
  title: z.string().trim().min(1).max(160).optional(),
  isFavorite: z.boolean().optional(),
  tags: z.array(z.string().trim().min(1).max(32)).max(12).optional(),
});

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { userId, response } = await requireApiUser();
  if (response || !userId) return response!;

  const { id } = await context.params;
  const existing = await prisma.document.findFirst({ where: { id, userId } });
  if (!existing) {
    return NextResponse.json({ error: "Document not found" }, { status: 404 });
  }

  const parsed = patchSchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid update payload" }, { status: 400 });
  }

  const updated = await prisma.document.update({
    where: { id: existing.id },
    data: {
      ...(parsed.data.title !== undefined ? { title: parsed.data.title } : {}),
      ...(parsed.data.isFavorite !== undefined ? { isFavorite: parsed.data.isFavorite } : {}),
      ...(parsed.data.tags !== undefined ? { tagsJson: JSON.stringify(parsed.data.tags) } : {}),
    },
  });

  return NextResponse.json({ document: updated });
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { userId, response } = await requireApiUser();
  if (response || !userId) return response!;

  const { id } = await context.params;
  const existing = await prisma.document.findFirst({ where: { id, userId } });
  if (!existing) {
    return NextResponse.json({ error: "Document not found" }, { status: 404 });
  }

  await prisma.document.delete({ where: { id: existing.id } });
  return NextResponse.json({ ok: true });
}
