"use client";

import React, { createContext, useCallback, useContext, useState } from "react";
import { CheckCircle2, AlertCircle, Info, X } from "lucide-react";
import { cn } from "@/lib/cn";

type ToastKind = "success" | "error" | "info";

interface ToastItem {
  id: string;
  message: string;
  kind: ToastKind;
}

const ToastContext = createContext<{
  pushToast: (message: string, kind?: ToastKind) => void;
}>({
  pushToast: () => {},
});

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const pushToast = useCallback((message: string, kind: ToastKind = "info") => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev.slice(-3), { id, message, kind }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4200);
  }, []);

  return (
    <ToastContext.Provider value={{ pushToast }}>
      {children}
      <div
        aria-live="polite"
        className="fixed bottom-4 end-4 z-[60] flex flex-col gap-2 max-w-sm w-full pointer-events-none px-4 sm:px-0"
      >
        {toasts.map((t) => (
          <div
            key={t.id}
            className={cn(
              "pointer-events-auto flex items-center gap-3 rounded-xl border px-4 py-3 text-sm font-medium shadow-cognito-card backdrop-blur-md",
              t.kind === "success" && "bg-[#0B2042]/95 border-[#21D6A0]/60 text-white",
              t.kind === "error" && "bg-[#0B2042]/95 border-[#E05263]/60 text-white",
              t.kind === "info" && "bg-[#0B2042]/95 border-[#00D9FF]/60 text-white"
            )}
          >
            {t.kind === "success" && <CheckCircle2 className="h-4 w-4 text-[#21D6A0] shrink-0" />}
            {t.kind === "error" && <AlertCircle className="h-4 w-4 text-[#E05263] shrink-0" />}
            {t.kind === "info" && <Info className="h-4 w-4 text-[#00D9FF] shrink-0" />}
            <span className="flex-1 text-xs sm:text-sm">{t.message}</span>
            <button
              type="button"
              aria-label="Dismiss notification"
              onClick={() => setToasts((prev) => prev.filter((x) => x.id !== t.id))}
              className="text-[#A7B8D0] hover:text-white"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  return useContext(ToastContext);
}
