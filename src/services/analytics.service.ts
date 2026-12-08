import { prisma } from "@/lib/prisma";

function dayKey(d: Date): string {
  return d.toISOString().slice(0, 10);
}

function shortDayLabel(d: Date): string {
  return d.toLocaleDateString("en-US", { weekday: "short" });
}

export async function getUserDashboardAndAnalytics(userId: string, daysRange = 7) {
  const sinceDate = new Date();
  sinceDate.setDate(sinceDate.getDate() - (daysRange - 1));
  sinceDate.setHours(0, 0, 0, 0);

  const [
    documents,
    summaries,
    qaSets,
    flashcards,
    quizzes,
    attempts,
    audioAssets,
    tutorMessages,
    activities,
    settings,
  ] = await Promise.all([
    prisma.document.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
    }),
    prisma.summary.findMany({
      where: { userId },
      include: { document: { select: { title: true } } },
      orderBy: { createdAt: "desc" },
    }),
    prisma.qASet.findMany({
      where: { userId },
      include: { items: true, document: { select: { title: true } } },
      orderBy: { createdAt: "desc" },
    }),
    prisma.flashcard.findMany({
      where: { userId },
      include: { set: { select: { title: true, documentId: true } } },
    }),
    prisma.quiz.findMany({
      where: { userId },
      include: { questions: true, document: { select: { title: true } } },
      orderBy: { createdAt: "desc" },
    }),
    prisma.quizAttempt.findMany({
      where: { userId },
      include: {
        quiz: {
          select: { title: true, mode: true, difficulty: true, document: { select: { title: true } } },
        },
      },
      orderBy: { createdAt: "desc" },
    }),
    prisma.audioAsset.findMany({
      where: { userId },
      include: { document: { select: { title: true } } },
      orderBy: { createdAt: "desc" },
    }),
    prisma.tutorMessage.findMany({
      where: { userId },
      include: { document: { select: { title: true } } },
      orderBy: { createdAt: "asc" },
    }),
    prisma.activityLog.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
      take: 300,
    }),
    prisma.userSetting.findUnique({ where: { userId } }),
  ]);

  const now = new Date();
  const dueCardsCount = flashcards.filter((c) => new Date(c.nextReviewAt) <= now).length;
  const masteredCardsCount = flashcards.filter((c) => c.box >= 4).length;
  const quizAvg =
    attempts.length > 0
      ? Math.round(attempts.reduce((acc, a) => acc + a.score, 0) / attempts.length)
      : 0;
  const totalStudyMinutes = activities.reduce((acc, a) => acc + a.studyMinutes, 0);
  const storageUsedBytes = documents.reduce((acc, d) => acc + d.fileSizeBytes, 0);

  // Study time & activity per day (last N days)
  const dayMap = new Map<string, { label: string; minutes: number; actions: number; uploads: number }>();
  for (let i = daysRange - 1; i >= 0; i--) {
    const dt = new Date();
    dt.setDate(dt.getDate() - i);
    const key = dayKey(dt);
    dayMap.set(key, { label: shortDayLabel(dt), minutes: 0, actions: 0, uploads: 0 });
  }

  for (const act of activities) {
    const key = dayKey(new Date(act.createdAt));
    const entry = dayMap.get(key);
    if (entry) {
      entry.minutes += act.studyMinutes;
      entry.actions += 1;
      if (act.actionType === "UPLOAD") entry.uploads += 1;
    }
  }

  const dailySeries = [...dayMap.entries()].map(([date, vals]) => ({
    date,
    label: vals.label,
    minutes: vals.minutes,
    actions: vals.actions,
    uploads: vals.uploads,
  }));

  // Documents by type donut
  const typeCounts = new Map<string, number>();
  for (const doc of documents) {
    typeCounts.set(doc.fileType, (typeCounts.get(doc.fileType) ?? 0) + 1);
  }
  const docsByType = [...typeCounts.entries()].map(([name, value]) => ({ name, value }));

  // Tool usage donut
  const toolCounts = new Map<string, number>();
  for (const act of activities) {
    toolCounts.set(act.actionType, (toolCounts.get(act.actionType) ?? 0) + 1);
  }
  const toolUsage = [...toolCounts.entries()].map(([name, value]) => ({ name, value }));

  // Leitner boxes 1..5
  const leitnerBoxes = [1, 2, 3, 4, 5].map((box) => ({
    name: `Box ${box}`,
    count: flashcards.filter((c) => c.box === box).length,
  }));

  // Topic accuracy aggregation across attempts
  const topicStats = new Map<string, { correct: number; total: number }>();
  for (const att of attempts) {
    try {
      const rows = JSON.parse(att.answersJson) as Array<{ topicTag?: string; isCorrect?: boolean }>;
      for (const r of rows) {
        const tag = r.topicTag || "General";
        const cur = topicStats.get(tag) ?? { correct: 0, total: 0 };
        cur.total += 1;
        if (r.isCorrect) cur.correct += 1;
        topicStats.set(tag, cur);
      }
    } catch {
      // ignore malformed JSON
    }
  }
  const topicAccuracy = [...topicStats.entries()].map(([topic, stat]) => ({
    topic,
    accuracy: stat.total > 0 ? Math.round((stat.correct / stat.total) * 100) : 0,
    attempts: stat.total,
  }));

  // Streak calculation (consecutive days with >=1 activity)
  const activeDates = new Set(activities.map((a) => dayKey(new Date(a.createdAt))));
  let streakDays = 0;
  for (let i = 0; i < 60; i++) {
    const dt = new Date();
    dt.setDate(dt.getDate() - i);
    if (activeDates.has(dayKey(dt))) {
      streakDays += 1;
    } else if (i > 0) {
      break;
    }
  }

  // 28-day heatmap grid
  const heatmapDays = [];
  for (let i = 27; i >= 0; i--) {
    const dt = new Date();
    dt.setDate(dt.getDate() - i);
    const key = dayKey(dt);
    const count = activities.filter((a) => dayKey(new Date(a.createdAt)) === key).length;
    heatmapDays.push({ date: key, count });
  }

  // Score trend line
  const scoreTrend = [...attempts]
    .reverse()
    .slice(-10)
    .map((a, idx) => ({
      name: `#${idx + 1}`,
      score: a.score,
      title: a.quiz.title,
    }));

  const hasDemoData = documents.some((d) => d.isDemo);

  return {
    counts: {
      documents: documents.length,
      summaries: summaries.length,
      qaSets: qaSets.length,
      flashcards: flashcards.length,
      dueCards: dueCardsCount,
      masteredCards: masteredCardsCount,
      quizzes: quizzes.length,
      attempts: attempts.length,
      quizAvg,
      audioAssets: audioAssets.length,
      tutorMessages: tutorMessages.length,
      totalStudyMinutes,
      streakDays,
      storageUsedBytes,
      storageQuotaBytes: settings?.storageQuotaBytes ?? 104_857_600,
    },
    hasDemoData,
    documents,
    summaries,
    qaSets,
    flashcards,
    quizzes,
    attempts,
    audioAssets,
    tutorMessages,
    activities,
    settings,
    charts: {
      dailySeries,
      docsByType,
      toolUsage,
      leitnerBoxes,
      topicAccuracy,
      heatmapDays,
      scoreTrend,
    },
  };
}
