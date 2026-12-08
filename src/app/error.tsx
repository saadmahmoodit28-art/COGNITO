"use client";

import React from "react";
import { Button } from "@/components/ui/Button";
import { AlertTriangle } from "lucide-react";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="min-h-screen cognito-backdrop flex items-center justify-center p-6">
      <div className="cognito-card max-w-md w-full p-8 text-center space-y-4">
        <div className="mx-auto h-12 w-12 rounded-2xl bg-[#E05263]/15 border border-[#E05263]/40 flex items-center justify-center text-[#E05263]">
          <AlertTriangle className="h-6 w-6" />
        </div>
        <h2 className="text-lg font-bold text-white">Something went wrong</h2>
        <p className="text-xs sm:text-sm text-[#A7B8D0]">
          {error.message || "An unexpected error occurred in the COGNITO workspace."}
        </p>
        <div className="pt-2 flex justify-center">
          <Button onClick={reset} variant="primary">
            Try Again
          </Button>
        </div>
      </div>
    </div>
  );
}
