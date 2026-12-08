import React, { useId } from "react";
import { cn } from "@/lib/cn";

interface CognitoLogoProps {
  className?: string;
  compact?: boolean;
  showTagline?: boolean;
  size?: "sm" | "md" | "lg";
}

/**
 * Reusable COGNITO brand SVG component modeled faithfully after the official
 * glowing geometric C-orb mark and COGNITO wordmark with cyan & magenta accents.
 */
export function CognitoLogo({
  className,
  compact = false,
  showTagline = false,
  size = "md",
}: CognitoLogoProps) {
  const uid = useId().replace(/:/g, "");
  const dimensions =
    size === "sm"
      ? { icon: 34, textClass: "text-lg", tagClass: "text-[10px]" }
      : size === "lg"
        ? { icon: 58, textClass: "text-3xl", tagClass: "text-xs" }
        : { icon: 42, textClass: "text-xl", tagClass: "text-[11px]" };

  return (
    <div className={cn("inline-flex items-center gap-3 select-none", className)}>
      <svg
        width={dimensions.icon}
        height={dimensions.icon}
        viewBox="0 0 148 124"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0 drop-shadow-[0_0_14px_rgba(20,123,255,0.45)]"
      >
        <defs>
          <linearGradient id={`c-arc-${uid}`} x1="20" y1="14" x2="114" y2="112" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FF1F8F" />
            <stop offset="46%" stopColor="#5835FF" />
            <stop offset="100%" stopColor="#00D9FF" />
          </linearGradient>
          <linearGradient id={`orb-${uid}`} x1="58" y1="40" x2="86" y2="68" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FF2A9D" />
            <stop offset="100%" stopColor="#7C3AED" />
          </linearGradient>
          <linearGradient id={`wave-${uid}`} x1="16" y1="74" x2="112" y2="66" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FF1F8F" />
            <stop offset="50%" stopColor="#147BFF" />
            <stop offset="100%" stopColor="#00D9FF" />
          </linearGradient>
        </defs>
        {/* Main Crescent C */}
        <path
          d="M107 34C96 20 79 14 61 17C35 21 17 44 19 70C21 96 44 114 70 112C88 111 103 101 112 88L93 76C87 84 78 89 67 89C51 89 39 77 39 62C39 46 51 35 67 35C77 35 86 40 91 47L107 34Z"
          fill={`url(#c-arc-${uid})`}
        />
        {/* Inner Neural Core Orb */}
        <circle cx="71" cy="54" r="11.5" fill={`url(#orb-${uid})`} />
        {/* Orbital Ribbon Wave */}
        <path
          d="M15 62C13 80 32 95 57 86C74 80 88 71 108 79C92 66 74 68 55 76C37 83 21 75 15 62Z"
          fill={`url(#wave-${uid})`}
        />
        {/* Four-point Cyan Intelligence Spark */}
        <path
          d="M113 48L116.5 57.5L126 61L116.5 64.5L113 74L109.5 64.5L100 61L109.5 57.5L113 48Z"
          fill="#00D9FF"
        />
        {/* Neural Signal Waves */}
        <path
          d="M104 16C116 17 125 25 127 36"
          stroke="#FF1F8F"
          strokeWidth="5.5"
          strokeLinecap="round"
        />
        <path
          d="M108 5C125 7 137 19 139 35"
          stroke="#FF1F8F"
          strokeWidth="5.5"
          strokeLinecap="round"
        />
      </svg>

      {!compact && (
        <div className="flex flex-col leading-none">
          <span
            className={cn(
              "font-extrabold tracking-[0.06em] text-white inline-flex items-baseline",
              dimensions.textClass
            )}
          >
            COGN
            <span className="relative inline-block mx-[0.5px]">
              i
              <span
                aria-hidden="true"
                className="absolute -top-[0.15em] left-1/2 -translate-x-1/2 w-[0.34em] h-[0.26em] rounded-tl-full rounded-br-full bg-gradient-to-tr from-[#7C3AED] to-[#FF2A9D] rotate-[-18deg]"
              />
            </span>
            T
            <span className="bg-gradient-to-r from-white to-[#00D9FF] bg-clip-text text-transparent">
              O
            </span>
          </span>
          {showTagline && (
            <span className={cn("font-medium tracking-wide text-[#A7B8D0] mt-1", dimensions.tagClass)}>
              Learn Smarter. Think Deeper.
            </span>
          )}
        </div>
      )}
    </div>
  );
}
