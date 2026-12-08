import React from "react";
import Link from "next/link";
import { Sparkles } from "lucide-react";
import { requirePageUser } from "@/lib/auth-helpers";
import { getUserDashboardAndAnalytics } from "@/services/analytics.service";
import { PageHeader } from "@/components/layout/PageHeader";
import { EmptyState } from "@/components/ui/EmptyState";
import { Button } from "@/components/ui/Button";
import { QuizMcqWorkspace } from "@/components/workspace/QuizMcqWorkspace";

export default async function QuizPage({
  searchParams,
}: {
  searchParams: Promise<{ doc?: string }>;
}) {
  const session = await requirePageUser();
  const params = await searchParams;
  const data = await getUserDashboardAndAnalytics(session.user.id, 7);

  const defaultDocId =
    params.doc && data.documents.some((d) => d.id === params.doc)
      ? params.doc
      : data.documents[0]?.id ?? "";

  return (
    <div className="space-y-6">
      <PageHeader
        title="Quiz & MCQ Studio"
        subtitle="Switch between mixed-format quizzes and dedicated 4-option A-D exams with A4 PDF export."
        icon={<Sparkles className="h-6 w-6" />}
        accentColor="#FFB84D"
        secondaryColor="#FF8A3D"
      />

      {data.documents.length === 0 ? (
        <EmptyState
          title="Upload a Document to Generate Quizzes"
          description="Select any document from your library to build timed practice quizzes or printable MCQ exams."
          accentColor="#FFB84D"
          action={
            <Link href="/library?upload=1">
              <Button variant="primary">Upload Study Material</Button>
            </Link>
          }
        />
      ) : (
        <QuizMcqWorkspace
          documents={data.documents.map((d) => ({
            id: d.id,
            title: d.title,
            language: d.language,
          }))}
          defaultDocumentId={defaultDocId}
          initialQuizzes={data.quizzes.map((q) => ({
            ...q,
            attempts: data.attempts.filter((a) => a.quizId === q.id),
          }))}
          initialAttempts={data.attempts}
        />
      )}
    </div>
  );
}
