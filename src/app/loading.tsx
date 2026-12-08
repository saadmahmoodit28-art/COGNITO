import React from "react";
import { CognitoLogo } from "@/components/brand/CognitoLogo";

export default function GlobalLoading() {
  return (
    <div className="min-h-screen cognito-backdrop flex flex-col items-center justify-center p-6">
      <div className="relative flex flex-col items-center gap-5">
        <div
          aria-hidden="true"
          className="absolute -inset-12 rounded-full bg-gradient-to-tr from-[#147BFF]/25 to-[#00D9FF]/25 blur-3xl animate-pulse"
        />
        <CognitoLogo size="lg" showTagline className="relative z-10" />
        <div className="relative z-10 flex items-center gap-2 text-xs text-[#A7B8D0]">
          <span className="h-2 w-2 rounded-full bg-[#00D9FF] animate-ping" />
          <span>Initializing Neural Workspace...</span>
        </div>
      </div>
    </div>
  );
}
