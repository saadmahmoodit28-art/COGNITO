"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import { CognitoLogo } from "@/components/brand/CognitoLogo";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Card } from "@/components/ui/Card";
import { Mail, Lock, User, ArrowRight, AlertCircle } from "lucide-react";

export default function RegisterPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const resp = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password }),
      });
      const json = (await resp.json()) as { error?: string };
      if (!resp.ok) {
        setError(json.error || "Unable to create account.");
        setLoading(false);
        return;
      }

      const signRes = await signIn("credentials", {
        email,
        password,
        redirect: false,
      });
      if (signRes?.error) {
        router.push("/login");
      } else {
        router.push("/dashboard");
        router.refresh();
      }
    } catch {
      setError("Registration request failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen cognito-backdrop relative flex flex-col items-center justify-center p-4 sm:p-6">
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 cognito-grid-bg opacity-35" />

      <div className="relative z-10 w-full max-w-md space-y-6">
        <div className="flex flex-col items-center text-center">
          <Link href="/">
            <CognitoLogo size="lg" showTagline />
          </Link>
        </div>

        <Card className="p-6 sm:p-8 shadow-cognito-glow border-[#147BFF]/40">
          <div className="mb-6">
            <h1 className="text-xl font-extrabold text-white">Create Your Study Studio</h1>
            <p className="text-xs sm:text-sm text-[#A7B8D0] mt-1">
              Build your private library of documents, Urdu &amp; English narration, and quizzes.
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
              label="Full Name"
              type="text"
              required
              minLength={2}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Amina Tariq"
              leftIcon={<User className="h-4 w-4" />}
            />
            <Input
              label="Email Address"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="student@university.edu"
              leftIcon={<Mail className="h-4 w-4" />}
            />
            <Input
              label="Password (min. 6 characters)"
              type="password"
              required
              minLength={6}
              autoComplete="new-password"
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
              Create Account
            </Button>
          </form>

          <p className="text-xs text-[#A7B8D0] text-center mt-6">
            Already have an account?{" "}
            <Link href="/login" className="text-[#00D9FF] font-semibold hover:underline">
              Sign in
            </Link>
          </p>
        </Card>
      </div>
    </div>
  );
}
