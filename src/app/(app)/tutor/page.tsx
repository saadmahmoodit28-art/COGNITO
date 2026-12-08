import React from "react";
import Link from "next/link";
import { BotMessageSquare } from "lucide-react";
import { requirePageUser } from "@/lib/auth-helpers";
import { getUserDashboardAndAnalytics } from "@/services/analytics.service";
import { PageHeader } from "@/components/layout/PageHeader";
import { EmptyState } from "@/components/ui/EmptyState";
import { Button } from "@/components/ui/Button";
import { TutorWorkspace } from "@/components/workspace/TutorWorkspace";

export default async function TutorPage() {
  const session = await requirePageUser();
  const data = await getUserDashboardAndAnalytics(session.user.id, 7);

  return (
    <div className="space-y-6">
      <PageHeader
        title="AI Tutor"
        subtitle="Ask questions in English or Urdu and receive cited answers directly from your uploaded documents."
        icon={<BotMessageSquare className="h-6 w-6" />}
        accentColor="#8B5CF6"
        secondaryColor="#F472B6"
      />

      {data.documents.length === 0 ? (
        <EmptyState
          title="Upload a Document to Chat with AI Tutor"
          description="Your AI Tutor answers exclusively from uploaded material with page citations."
          accentColor="#8B5CF6"
          action={
            <Link href="/library?upload=1">
              <Button variant="primary">Upload Study Material</Button>
            </Link>
          }
        />
      ) : (
        <TutorWorkspace
          documents={data.documents.map((d) => ({
            id: d.id,
            title: d.title,
            language: d.language,
          }))}
          initialMessages={data.tutorMessages}
        />
      )}
    </div>
  );
}
