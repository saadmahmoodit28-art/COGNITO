import { NextResponse } from "next/server";
import { z } from "zod";
import { requireApiUser } from "@/lib/auth-helpers";
import { prisma } from "@/lib/prisma";
import { checkRateLimit } from "@/lib/rate-limit";
import { AiConfigurationError, AiService } from "@/services/ai.service";
import { logActivity } from "@/services/activity.service";

const postSchema = z.object({
  documentId: z.string().min(1),
  sessionKey: z.string().min(1).max(80),
  question: z.string().trim().min(2).max(2000),
  language: z.enum(["en", "ur"]).default("en"),
});

export async function GET(req: Request) {
  const { userId, response } = await requireApiUser();
  if (response || !userId) return response!;

  const { searchParams } = new URL(req.url);
  const documentId = searchParams.get("documentId");

  const messages = await prisma.tutorMessage.findMany({
    where: {
      userId,
      ...(documentId ? { documentId } : {}),
    },
    include: { document: { select: { title: true } } },
    orderBy: { createdAt: "asc" },
  });

  return NextResponse.json({ messages });
}

export async function POST(req: Request) {
  const { userId, response } = await requireApiUser();
  if (response || !userId) return response!;

  const rl = checkRateLimit(`tutor:${userId}`, 30, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: `Tutor rate limit reached. Retry in ${rl.retryAfterSec}s.` },
      { status: 429 }
    );
  }

  try {
    const parsed = postSchema.safeParse(await req.json());
    if (!parsed.success) {
      return NextResponse.json({ error: "Please enter a valid question." }, { status: 400 });
    }

    const doc = await prisma.document.findFirst({
      where: { id: parsed.data.documentId, userId },
      include: { chunks: { orderBy: { chunkIndex: "asc" } } },
    });
    if (!doc) return NextResponse.json({ error: "Document not found." }, { status: 404 });

    const prior = await prisma.tutorMessage.findMany({
      where: { userId, documentId: doc.id, sessionKey: parsed.data.sessionKey },
      orderBy: { createdAt: "asc" },
      take: 10,
    });

    const userMsg = await prisma.tutorMessage.create({
      data: {
        documentId: doc.id,
        userId,
        sessionKey: parsed.data.sessionKey,
        role: "user",
        content: parsed.data.question,
        language: parsed.data.language,
        citationsJson: "[]",
        topicTag: "Question",
      },
    });

    const chunks =
      doc.chunks.length > 0
        ? doc.chunks.map((c) => ({ pageOrSlide: c.pageOrSlide, content: c.content }))
        : [{ pageOrSlide: "Page 1", content: doc.extractedText }];

    const reply = await AiService.tutorReply({
      question: parsed.data.question,
      lang: parsed.data.language,
      history: prior.map((m) => ({ role: m.role, content: m.content })),
      chunks,
    });

    const assistantMsg = await prisma.tutorMessage.create({
      data: {
        documentId: doc.id,
        userId,
        sessionKey: parsed.data.sessionKey,
        role: "assistant",
        content: reply.answer,
        language: parsed.data.language,
        citationsJson: JSON.stringify(reply.citations),
        topicTag: reply.topicTag || "General",
      },
    });

    await logActivity({
      userId,
      documentId: doc.id,
      actionType: "TUTOR",
      title: `AI Tutor: ${reply.topicTag || doc.title}`,
      detail: parsed.data.question.slice(0, 70),
      studyMinutes: 5,
    });

    // Stream word-by-word over NDJSON so mobile & desktop get instant progressive feedback
    const encoder = new TextEncoder();
    const words = reply.answer.split(" ");
    const stream = new ReadableStream({
      async start(controller) {
        for (let i = 0; i < words.length; i += 4) {
          const chunk = words.slice(i, i + 4).join(" ") + (i + 4 < words.length ? " " : "");
          controller.enqueue(encoder.encode(JSON.stringify({ type: "delta", text: chunk }) + "\n"));
          await new Promise((r) => setTimeout(r, 18));
        }
        controller.enqueue(
          encoder.encode(
            JSON.stringify({
              type: "done",
              userMessage: userMsg,
              assistantMessage: assistantMsg,
            }) + "\n"
          )
        );
        controller.close();
      },
    });

    return new Response(stream, {
      headers: {
        "Content-Type": "application/x-ndjson; charset=utf-8",
        "Cache-Control": "no-cache",
      },
    });
  } catch (err) {
    const status = err instanceof AiConfigurationError ? 503 : 500;
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "AI Tutor failed." },
      { status }
    );
  }
}
