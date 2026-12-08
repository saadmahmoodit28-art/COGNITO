"use client";

import React from "react";
import { cn } from "@/lib/cn";

export function PageHeader({
  title,
  subtitle,
  icon,
  accentColor = "#147BFF",
  secondaryColor = "#00D9FF",
  actions,
  badge,
  isUrdu = false,
}: {
  title: string;
  subtitle: string;
  icon: React.ReactNode;
  accentColor?: string;
  secondaryColor?: string;
  actions?: React.ReactNode;
  badge?: React.ReactNode;
  isUrdu?: boolean;
}) {
  return (
    <div className="relative rounded-2xl bg-[#0B2042]/90 border border-[#193A65] px-4 py-3.5 sm:px-5 sm:py-4 overflow-hidden mb-4 shadow-cognito-card">
      {/* Subtle accent header glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-20 -end-16 h-56 w-56 rounded-full blur-3xl opacity-25"
        style={{
          background: `radial-gradient(circle, ${accentColor}, ${secondaryColor} 60%, transparent 100%)`,
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[2px]"
        style={{
          background: `linear-gradient(90deg, ${accentColor}, ${secondaryColor}, transparent)`,
        }}
      />

      <div className="relative flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start sm:items-center gap-4">
          <div
            className="h-12 w-12 rounded-2xl flex items-center justify-center shrink-0 border"
            style={{
              backgroundColor: `${accentColor}1E`,
              borderColor: `${accentColor}55`,
              color: accentColor,
              boxShadow: `0 0 24px -6px ${accentColor}66`,
            }}
          >
            {icon}
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className={cn("text-xl sm:text-2xl font-extrabold text-white tracking-tight", isUrdu && "font-urdu")}>
                {title}
              </h1>
              {badge}
            </div>
            <p className={cn("text-xs sm:text-sm text-[#A7B8D0] mt-1", isUrdu && "font-urdu")}>
              {subtitle}
            </p>
          </div>
        </div>

        {actions && <div className="flex flex-wrap items-center gap-2.5 shrink-0">{actions}</div>}
      </div>
    </div>
  );
}
