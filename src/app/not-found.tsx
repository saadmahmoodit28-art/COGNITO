import React from "react";
import Link from "next/link";
import { CognitoLogo } from "@/components/brand/CognitoLogo";
import { Button } from "@/components/ui/Button";

export default function NotFoundPage() {
  return (
    <div className="min-h-screen cognito-backdrop flex flex-col items-center justify-center p-6 text-center">
      <CognitoLogo size="md" className="mb-8" />
      <div className="cognito-card max-w-md w-full p-8 space-y-4">
        <p className="text-5xl font-extrabold bg-gradient-to-r from-[#147BFF] to-[#00D9FF] bg-clip-text text-transparent">
          404
        </p>
        <h1 className="text-xl font-bold text-white">Study Node Not Found</h1>
        <p className="text-sm text-[#A7B8D0]">
          The requested page or study workspace does not exist or has been moved.
        </p>
        <div className="pt-2 flex justify-center gap-3">
          <Link href="/dashboard">
            <Button variant="primary">Return to Dashboard</Button>
          </Link>
          <Link href="/library">
            <Button variant="secondary">Open My Library</Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
