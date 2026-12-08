"use client";

import React from "react";
import { cn } from "@/lib/cn";
import { Loader2 } from "lucide-react";

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "signature" | "secondary" | "ghost" | "danger";
  size?: "sm" | "md" | "lg";
  loading?: boolean;
  icon?: React.ReactNode;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "primary", size = "md", loading, icon, children, disabled, ...props }, ref) => {
    const variants = {
      primary:
        "bg-gradient-to-r from-[#147BFF] to-[#00D9FF] text-white font-semibold shadow-cognito-btn hover:brightness-110 hover:shadow-cognito-glow active:scale-[0.99]",
      signature:
        "bg-cognito-signature text-white font-semibold shadow-[0_8px_28px_-4px_rgba(139,92,246,0.5)] hover:brightness-110 hover:shadow-[0_0_30px_-4px_rgba(0,217,255,0.45)] active:scale-[0.99]",
      secondary:
        "bg-[#06142B]/85 border border-[#193A65] text-white font-medium hover:bg-[#147BFF]/15 hover:border-[#147BFF]",
      ghost:
        "bg-transparent text-[#A7B8D0] hover:text-white hover:bg-[#0B2042]/90 border border-transparent hover:border-[#193A65]",
      danger:
        "bg-[#E05263]/15 border border-[#E05263]/50 text-[#FFB4BE] hover:bg-[#E05263]/25",
    };

    const sizes = {
      sm: "h-8 px-3 text-xs rounded-xl gap-1.5",
      md: "h-9 px-4 text-sm rounded-xl gap-2",
      lg: "h-11 px-5 text-sm rounded-2xl gap-2",
    };

    return (
      <button
        ref={ref}
        disabled={disabled || loading}
        className={cn(
          "inline-flex items-center justify-center whitespace-nowrap transition-all duration-150 disabled:opacity-50 disabled:pointer-events-none cursor-pointer",
          variants[variant],
          sizes[size],
          className
        )}
        {...props}
      >
        {loading ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : icon}
        {children}
      </button>
    );
  }
);
Button.displayName = "Button";
