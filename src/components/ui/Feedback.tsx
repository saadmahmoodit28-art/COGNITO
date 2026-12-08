import React from "react";
import { cn } from "@/lib/cn";

export function Skeleton({ className }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "animate-pulse rounded-xl bg-gradient-to-r from-[#06142B] via-[#193A65]/55 to-[#06142B]",
        className
      )}
    />
  );
}

export function ProgressBar({
  value,
  max = 100,
  color = "#147BFF",
  label,
  className,
}: {
  value: number;
  max?: number;
  color?: string;
  label?: string;
  className?: string;
}) {
  const pct = Math.max(0, Math.min(100, Math.round((value / Math.max(max, 1)) * 100)));
  return (
    <div className={cn("w-full", className)}>
      {label && (
        <div className="flex items-center justify-between text-xs text-[#A7B8D0] mb-1.5">
          <span>{label}</span>
          <span className="font-semibold text-white">{pct}%</span>
        </div>
      )}
      <div
        role="progressbar"
        aria-valuenow={pct}
        aria-valuemin={0}
        aria-valuemax={100}
        className="h-2.5 w-full rounded-full bg-[#06142B] border border-[#193A65] overflow-hidden"
      >
        <div
          className="h-full rounded-full transition-all duration-700 ease-out"
          style={{
            width: `${pct}%`,
            background: `linear-gradient(90deg, ${color}, #00D9FF)`,
          }}
        />
      </div>
    </div>
  );
}

export function ProgressRing({
  value,
  size = 86,
  strokeWidth = 7,
  color = "#147BFF",
  label,
  sublabel,
}: {
  value: number;
  size?: number;
  strokeWidth?: number;
  color?: string;
  label: string;
  sublabel?: string;
}) {
  const pct = Math.max(0, Math.min(100, Math.round(value)));
  const r = (size - strokeWidth) / 2;
  const circ = 2 * Math.PI * r;
  const offset = circ - (pct / 100) * circ;

  return (
    <div className="inline-flex flex-col items-center gap-2">
      <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
        <svg width={size} height={size} className="-rotate-90" aria-hidden="true">
          <circle
            cx={size / 2}
            cy={size / 2}
            r={r}
            stroke="#193A65"
            strokeWidth={strokeWidth}
            fill="none"
          />
          <circle
            cx={size / 2}
            cy={size / 2}
            r={r}
            stroke={color}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            fill="none"
            strokeDasharray={circ}
            strokeDashoffset={offset}
            className="transition-all duration-700 ease-out"
          />
        </svg>
        <span className="absolute text-sm font-bold text-white tabular-nums">{pct}%</span>
      </div>
      <div className="text-center">
        <div className="text-xs font-semibold text-white">{label}</div>
        {sublabel && <div className="text-[11px] text-[#A7B8D0]">{sublabel}</div>}
      </div>
    </div>
  );
}
