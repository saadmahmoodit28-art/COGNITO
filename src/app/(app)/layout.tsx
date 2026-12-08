import React from "react";
import { requirePageUser } from "@/lib/auth-helpers";
import { prisma } from "@/lib/prisma";
import { AppShell } from "@/components/layout/AppShell";

export default async function ProtectedAppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await requirePageUser();
  const [recentLogs, documents] = await Promise.all([
    prisma.activityLog.findMany({
      where: { userId: session.user.id },
      orderBy: { createdAt: "desc" },
      take: 5,
    }),
    prisma.document.findMany({
      where: { userId: session.user.id },
      orderBy: { createdAt: "desc" },
      select: { id: true, title: true, fileType: true, language: true },
      take: 25,
    }),
  ]);

  const notifications = recentLogs.map((l) => ({
    id: l.id,
    title: l.title,
    time: new Date(l.createdAt).toLocaleDateString(),
  }));

  return (
    <AppShell
      user={session.user}
      recentNotifications={notifications}
      commandDocuments={documents}
    >
      {children}
    </AppShell>
  );
}
