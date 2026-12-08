import { NextResponse } from "next/server";
import { z } from "zod";
import { requireApiUser } from "@/lib/auth-helpers";
import { prisma } from "@/lib/prisma";
import { checkRateLimit } from "@/lib/rate-limit";
import { AiConfigurationError, AiService } from "@/services/ai.service";
import { logActivity } from "@/services/activity.service";

const schema = z.object({
  documentId: z.string().min(1),
  mode: z.enum(["SHORT", "DETAILED", "BULLETS", "KEY_TERMS"]),
  language: z.enum(["en", "ur"]),
});

export async function POST(req: Request) {
  const { userId, response } = await requireApiUser();
  if (response || !userId) return response!;

  const rl = checkRateLimit(`ai:${userId}`, 25, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: `AI rate limit exceeded. Try again in ${rl.retryAfterSec}s.` },
      { status: 429 }
    );
  }

  try {
    const parsed = schema.safeParse(await req.json());
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid summary request." }, { status: 400 });
    }

    const doc = await prisma.document.findFirst({
      where: { id: parsed.data.documentId, userId },
      include: { chunks: { orderBy: { chunkIndex: "asc" } } },
    });

    if (!doc) {
      return NextResponse.json({ error: "Document not found." }, { status: 404 });
    }

    const chunks =
      doc.chunks.length > 0
        ? doc.chunks.map((c) => ({ pageOrSlide: c.pageOrSlide, content: c.content }))
        : [{ pageOrSlide: "Page 1", content: doc.extractedText }];

    const generated = await AiService.generateSummary({
      chunks,
      mode: parsed.data.mode,
      lang: parsed.data.language,
    });

    const summary = await prisma.summary.create({
      data: {
        documentId: doc.id,
        userId,
        mode: parsed.data.mode,
        language: parsed.data.language,
        content: generated.summary,
        keyTermsJson: JSON.stringify(generated.keyTerms),
        sourceRefsJson: JSON.stringify(generated.sourceRefs),
        isDemo: false,
      },
    });

    await logActivity({
      userId,
      documentId: doc.id,
      actionType: "SUMMARY",
      title: `Generated ${parsed.data.mode} summary`,
      detail: `${doc.title} · ${parsed.data.language.toUpperCase()}`,
      studyMinutes: 8,
    });

    return NextResponse.json({ summary }, { status: 201 });
  } catch (err) {
    const status = err instanceof AiConfigurationError ? 503 : 500;
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to generate summary." },
      { status }
    );
  }
}
