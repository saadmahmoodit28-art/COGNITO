import React from "react";
import { cn } from "@/lib/cn";

export type BadgeTone =
  | "blue"
  | "cyan"
  | "mint"
  | "violet"
  | "pink"
  | "amber"
  | "orange"
  | "error"
  | "neutral";

const TONE_CLASSES: Record<BadgeTone, string> = {
  blue: "bg-[#147BFF]/15 text-[#66ADFF] border-[#147BFF]/40",
  cyan: "bg-[#00D9FF]/15 text-[#5CE8FF] border-[#00D9FF]/40",
  mint: "bg-[#21D6A0]/15 text-[#4BE7B8] border-[#21D6A0]/40",
  violet: "bg-[#8B5CF6]/15 text-[#B597FF] border-[#8B5CF6]/40",
  pink: "bg-[#F472B6]/15 text-[#F99AC9] border-[#F472B6]/40",
  amber: "bg-[#FFB84D]/15 text-[#FFCE7A] border-[#FFB84D]/40",
  orange: "bg-[#FF8A3D]/15 text-[#FFA970] border-[#FF8A3D]/40",
  error: "bg-[#E05263]/15 text-[#F28C99] border-[#E05263]/40",
  neutral: "bg-[#06142B] text-[#A7B8D0] border-[#193A65]",
};

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  tone?: BadgeTone;
}

export function Badge({ tone = "blue", className, children, ...props }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold tracking-wide whitespace-nowrap",
        TONE_CLASSES[tone],
        className
      )}
      {...props}
    >
      {children}
    </span>
  );
}
