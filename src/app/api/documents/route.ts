import { NextResponse } from "next/server";
import { requireApiUser } from "@/lib/auth-helpers";
import { prisma } from "@/lib/prisma";
import { checkRateLimit } from "@/lib/rate-limit";
import {
  MAX_UPLOAD_BYTES,
  processUploadedDocument,
  resolveFileType,
} from "@/services/document.service";
import { logActivity } from "@/services/activity.service";

export async function GET() {
  const { userId, response } = await requireApiUser();
  if (response || !userId) return response!;

  const documents = await prisma.document.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
    include: {
      _count: {
        select: { summaries: true, flashcardSets: true, quizzes: true, qaSets: true },
      },
    },
  });

  return NextResponse.json({ documents });
}

export async function POST(req: Request) {
  const { userId, response } = await requireApiUser();
  if (response || !userId) return response!;

  const rl = checkRateLimit(`upload:${userId}`, 15, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: `Upload rate limit reached. Retry in ${rl.retryAfterSec}s.` },
      { status: 429 }
    );
  }

  try {
    const contentType = req.headers.get("content-type") || "";
    let processed;
    let fileName = "pasted-study-notes.txt";
    let fileSizeBytes = 0;

    if (contentType.includes("multipart/form-data")) {
      const form = await req.formData();
      const file = form.get("file");
      const titleInput = String(form.get("title") || "");
      const pasted = String(form.get("pastedText") || "");

      if (file instanceof File && file.size > 0) {
        if (file.size > MAX_UPLOAD_BYTES) {
          return NextResponse.json(
            { error: "File exceeds the 20 MB maximum upload limit." },
            { status: 400 }
          );
        }
        const fileType = resolveFileType(file.name, file.type);
        if (!fileType) {
          return NextResponse.json(
            { error: "Unsupported file format. Please upload PDF, DOCX, PPTX, or TXT." },
            { status: 400 }
          );
        }
        fileName = file.name;
        fileSizeBytes = file.size;
        const buffer = Buffer.from(await file.arrayBuffer());
        processed = await processUploadedDocument({
          title: titleInput,
          fileName: file.name,
          fileType,
          buffer,
        });
      } else if (pasted.trim()) {
        fileSizeBytes = Buffer.byteLength(pasted, "utf-8");
        processed = await processUploadedDocument({
          title: titleInput || "Pasted Study Notes",
          fileName,
          fileType: "PASTE",
          pastedText: pasted,
        });
      } else {
        return NextResponse.json(
          { error: "Please select a file or paste study text." },
          { status: 400 }
        );
      }
    } else {
      const body = (await req.json()) as { title?: string; pastedText?: string };
      const pasted = String(body.pastedText || "");
      fileSizeBytes = Buffer.byteLength(pasted, "utf-8");
      processed = await processUploadedDocument({
        title: body.title || "Pasted Study Notes",
        fileName,
        fileType: "PASTE",
        pastedText: pasted,
      });
    }

    const doc = await prisma.document.create({
      data: {
        userId,
        title: processed.title,
        fileName,
        fileType: processed.fileType,
        fileSizeBytes,
        language: processed.language,
        pageCount: processed.pageCount,
        wordCount: processed.wordCount,
        readingTimeMin: processed.readingTimeMin,
        extractedText: processed.extractedText,
        keyTopicsJson: JSON.stringify(processed.keyTopics),
        tagsJson: JSON.stringify([processed.fileType, processed.language === "ur" ? "Urdu" : "English"]),
        status: "READY",
        isDemo: false,
      },
    });

    await prisma.documentChunk.createMany({
      data: processed.sections.map((sec, idx) => ({
        documentId: doc.id,
        userId,
        chunkIndex: idx,
        pageOrSlide: sec.pageOrSlide,
        sectionTitle: sec.sectionTitle,
        content: sec.content,
        wordCount: sec.content.split(/\s+/).filter(Boolean).length,
      })),
    });

    await logActivity({
      userId,
      documentId: doc.id,
      actionType: "UPLOAD",
      title: `Uploaded ${doc.title}`,
      detail: `${doc.fileType} · ${doc.pageCount} pages · ${doc.language.toUpperCase()}`,
      studyMinutes: 6,
    });

    return NextResponse.json({ document: doc }, { status: 201 });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Document processing failed.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
