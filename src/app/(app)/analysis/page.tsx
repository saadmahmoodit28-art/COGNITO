import React from "react";
import { requirePageUser } from "@/lib/auth-helpers";
import { prisma } from "@/lib/prisma";
import { AnalysisClient } from "@/components/pages/AnalysisClient";

export default async function AnalysisPage({
  searchParams,
}: {
  searchParams: Promise<{ doc?: string; tab?: string }>;
}) {
  const session = await requirePageUser();
  const params = await searchParams;
  const userId = session.user.id;

  const docs = await prisma.document.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
    select: { id: true, title: true, language: true },
  });

  const targetId = params.doc && docs.some((d) => d.id === params.doc) ? params.doc : docs[0]?.id;

  const [activeDoc, allAttempts, settings] = await Promise.all([
    targetId
      ? prisma.document.findFirst({
          where: { id: targetId, userId },
          include: {
            chunks: { orderBy: { chunkIndex: "asc" } },
            summaries: { orderBy: { createdAt: "desc" } },
            qaSets: { orderBy: { createdAt: "desc" }, include: { items: true } },
            flashcardSets: { orderBy: { createdAt: "desc" }, include: { cards: true } },
            quizzes: {
              orderBy: { createdAt: "desc" },
              include: {
                questions: { orderBy: { orderIndex: "asc" } },
                attempts: { orderBy: { createdAt: "desc" } },
              },
            },
            audioAssets: { orderBy: { createdAt: "desc" } },
          },
        })
      : null,
    prisma.quizAttempt.findMany({
      where: { userId },
      include: { quiz: { select: { title: true, mode: true, difficulty: true } } },
      orderBy: { createdAt: "desc" },
    }),
    prisma.userSetting.findUnique({ where: { userId } }),
  ]);

  return (
    <AnalysisClient
      documentsList={docs}
      activeDocument={activeDoc}
      allAttempts={allAttempts}
      defaultVoiceSpeed={settings?.defaultVoiceSpeed ?? 1.0}
      initialTab={params.tab || "summary"}
    />
  );
}
