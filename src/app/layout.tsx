import type { Metadata } from "next";
import "./globals.css";
import { LanguageProvider } from "@/components/layout/LanguageProvider";
import { ToastProvider } from "@/components/ui/Toast";
import { AuthSessionProvider } from "@/components/layout/AuthSessionProvider";

export const metadata: Metadata = {
  title: "COGNITO — Learn Smarter. Think Deeper.",
  description:
    "Futuristic AI-powered bilingual (English & Urdu) learning platform turning documents into summaries, flashcards, quizzes, MCQs, Q&A, voice narration, and grounded AI tutoring.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" dir="ltr">
      <body className="font-sans antialiased bg-[#020817] text-white selection:bg-[#00D9FF]/30 selection:text-white">
        <AuthSessionProvider>
          <LanguageProvider>
            <ToastProvider>{children}</ToastProvider>
          </LanguageProvider>
        </AuthSessionProvider>
      </body>
    </html>
  );
}
