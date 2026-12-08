import { prisma } from "@/lib/prisma";

export type ActivityType =
  | "UPLOAD"
  | "SUMMARY"
  | "QA"
  | "FLASHCARDS"
  | "QUIZ"
  | "MCQ"
  | "VOICE"
  | "TUTOR"
  | "SETTINGS";

export async function logActivity(params: {
  userId: string;
  documentId?: string | null;
  actionType: ActivityType;
  title: string;
  detail?: string;
  studyMinutes?: number;
  isDemo?: boolean;
}) {
  return prisma.activityLog.create({
    data: {
      userId: params.userId,
      documentId: params.documentId ?? null,
      actionType: params.actionType,
      title: params.title,
      detail: params.detail ?? "",
      studyMinutes: params.studyMinutes ?? 5,
      isDemo: params.isDemo ?? false,
    },
  });
}
