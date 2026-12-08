import { NextResponse } from "next/server";
import { z } from "zod";
import bcrypt from "bcryptjs";
import { requireApiUser } from "@/lib/auth-helpers";
import { prisma } from "@/lib/prisma";
import { logActivity } from "@/services/activity.service";

export async function GET() {
  const { userId, response } = await requireApiUser();
  if (response || !userId) return response!;

  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      name: true,
      email: true,
      settings: true,
    },
  });

  return NextResponse.json({ user });
}

const patchSchema = z.object({
  name: z.string().trim().min(2).max(60).optional(),
  interfaceLanguage: z.enum(["en", "ur"]).optional(),
  defaultOutputLang: z.enum(["en", "ur"]).optional(),
  defaultVoiceSpeed: z.number().min(0.75).max(2.0).optional(),
  currentPassword: z.string().optional(),
  newPassword: z.string().min(6).max(100).optional(),
});

export async function PATCH(req: Request) {
  const { userId, response } = await requireApiUser();
  if (response || !userId) return response!;

  const parsed = patchSchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid settings data." }, { status: 400 });
  }

  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) return NextResponse.json({ error: "User not found" }, { status: 404 });

  if (parsed.data.newPassword) {
    if (!parsed.data.currentPassword || !user.passwordHash) {
      return NextResponse.json({ error: "Current password is required." }, { status: 400 });
    }
    const ok = await bcrypt.compare(parsed.data.currentPassword, user.passwordHash);
    if (!ok) {
      return NextResponse.json({ error: "Current password is incorrect." }, { status: 400 });
    }
    const newHash = await bcrypt.hash(parsed.data.newPassword, 10);
    await prisma.user.update({ where: { id: userId }, data: { passwordHash: newHash } });
  }

  if (parsed.data.name) {
    await prisma.user.update({ where: { id: userId }, data: { name: parsed.data.name } });
  }

  const settings = await prisma.userSetting.upsert({
    where: { userId },
    update: {
      ...(parsed.data.interfaceLanguage ? { interfaceLanguage: parsed.data.interfaceLanguage } : {}),
      ...(parsed.data.defaultOutputLang ? { defaultOutputLang: parsed.data.defaultOutputLang } : {}),
      ...(parsed.data.defaultVoiceSpeed !== undefined
        ? { defaultVoiceSpeed: parsed.data.defaultVoiceSpeed }
        : {}),
    },
    create: {
      userId,
      interfaceLanguage: parsed.data.interfaceLanguage ?? "en",
      defaultOutputLang: parsed.data.defaultOutputLang ?? "en",
      defaultVoiceSpeed: parsed.data.defaultVoiceSpeed ?? 1.0,
    },
  });

  await logActivity({
    userId,
    actionType: "SETTINGS",
    title: "Updated workspace preferences",
    detail: `UI: ${settings.interfaceLanguage.toUpperCase()} · AI: ${settings.defaultOutputLang.toUpperCase()}`,
    studyMinutes: 1,
  });

  return NextResponse.json({ settings });
}

export async function DELETE() {
  const { userId, response } = await requireApiUser();
  if (response || !userId) return response!;

  await prisma.$transaction([
    prisma.activityLog.deleteMany({ where: { userId } }),
    prisma.tutorMessage.deleteMany({ where: { userId } }),
    prisma.audioAsset.deleteMany({ where: { userId } }),
    prisma.quizAttempt.deleteMany({ where: { userId } }),
    prisma.quiz.deleteMany({ where: { userId } }),
    prisma.flashcardSet.deleteMany({ where: { userId } }),
    prisma.qASet.deleteMany({ where: { userId } }),
    prisma.summary.deleteMany({ where: { userId } }),
    prisma.document.deleteMany({ where: { userId } }),
  ]);

  return NextResponse.json({ ok: true });
}
