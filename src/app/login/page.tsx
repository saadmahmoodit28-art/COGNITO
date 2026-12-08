"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import { CognitoLogo } from "@/components/brand/CognitoLogo";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Card } from "@/components/ui/Card";
import { Mail, Lock, Sparkles, ArrowRight, AlertCircle } from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [demoLoading, setDemoLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await signIn("credentials", {
        email,
        password,
        redirect: false,
      });
      if (res?.error) {
        setError("Invalid email or password. Please verify your credentials.");
      } else {
        router.push("/dashboard");
        router.refresh();
      }
    } catch {
      setError("Sign in failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleDemoSignIn = async () => {
    setError(null);
    setDemoLoading(true);
    try {
      const res = await signIn("credentials", {
        email: "demo@cognito.ai",
        password: "Cognito2026!",
        redirect: false,
      });
      if (res?.error) {
        setError("Demo account is not seeded yet. Run npm run db:seed.");
      } else {
        router.push("/dashboard");
        router.refresh();
      }
    } finally {
      setDemoLoading(false);
    }
  };

  return (
    <div className="min-h-screen cognito-backdrop relative flex flex-col items-center justify-center p-4 sm:p-6">
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 cognito-grid-bg opacity-35" />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed top-1/4 left-1/2 -translate-x-1/2 h-96 w-96 rounded-full bg-[#176BFF]/20 blur-3xl"
      />

      <div className="relative z-10 w-full max-w-md space-y-6">
        <div className="flex flex-col items-center text-center">
          <Link href="/">
            <CognitoLogo size="lg" showTagline />
          </Link>
        </div>

        <Card className="p-6 sm:p-8 shadow-cognito-glow border-[#147BFF]/40">
          <div className="mb-6">
            <h1 className="text-xl font-extrabold text-white">Welcome Back</h1>
            <p className="text-xs sm:text-sm text-[#A7B8D0] mt-1">
              Sign in to access your AI study documents, voice narration, and analytics.
            </p>
          </div>

          {error && (
            <div
              role="alert"
              className="mb-4 flex items-center gap-2.5 rounded-xl bg-[#E05263]/15 border border-[#E05263]/50 px-3.5 py-2.5 text-xs text-[#FFB4BE]"
            >
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              label="Email Address"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@university.edu"
              leftIcon={<Mail className="h-4 w-4" />}
            />
            <Input
              label="Password"
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              leftIcon={<Lock className="h-4 w-4" />}
            />

            <Button
              type="submit"
              variant="primary"
              className="w-full"
              loading={loading}
              icon={<ArrowRight className="h-4 w-4" />}
            >
              Sign In to COGNITO
            </Button>
          </form>

          <div className="my-5 flex items-center gap-3">
            <div className="h-px flex-1 bg-[#193A65]" />
            <span className="text-[11px] uppercase tracking-wider text-[#A7B8D0]">Quick Demo</span>
            <div className="h-px flex-1 bg-[#193A65]" />
          </div>

          <Button
            type="button"
            variant="secondary"
            className="w-full"
            loading={demoLoading}
            onClick={handleDemoSignIn}
            icon={<Sparkles className="h-4 w-4 text-[#00D9FF]" />}
          >
            Sign In as Demo Student (Seed Data)
          </Button>
          <p className="text-[11px] text-[#A7B8D0] text-center mt-2">
            Demo account: <code className="text-[#00D9FF]">demo@cognito.ai</code> /{" "}
            <code className="text-[#00D9FF]">Cognito2026!</code>
          </p>

          <p className="text-xs text-[#A7B8D0] text-center mt-6">
            New to COGNITO?{" "}
            <Link href="/register" className="text-[#00D9FF] font-semibold hover:underline">
              Create an account
            </Link>
          </p>
        </Card>
      </div>
    </div>
  );
}
