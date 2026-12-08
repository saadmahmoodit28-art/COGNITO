import React from "react";
import { cn } from "@/lib/cn";

export function EmptyState({
  title,
  description,
  icon,
  action,
  accentColor = "#00D9FF",
  illustration = "/illustrations/holographic-book.svg",
  className,
}: {
  title: string;
  description: string;
  icon?: React.ReactNode;
  action?: React.ReactNode;
  accentColor?: string;
  illustration?: string;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "cognito-card p-8 flex flex-col items-center justify-center text-center relative overflow-hidden",
        className
      )}
    >
      <div
        aria-hidden="true"
        className="absolute -top-16 h-40 w-40 rounded-full blur-3xl opacity-20 pointer-events-none"
        style={{ backgroundColor: accentColor }}
      />
      {illustration ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={illustration}
          alt=""
          className="h-28 w-auto mb-3 opacity-90 pointer-events-none select-none"
        />
      ) : (
        icon && (
          <div
            className="h-12 w-12 rounded-2xl flex items-center justify-center mb-4 border"
            style={{
              backgroundColor: `${accentColor}1A`,
              borderColor: `${accentColor}55`,
              color: accentColor,
            }}
          >
            {icon}
          </div>
        )
      )}
      <h3 className="text-base font-bold text-white">{title}</h3>
      <p className="text-xs sm:text-sm text-[#A7B8D0] max-w-md mt-1.5 leading-relaxed">
        {description}
      </p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
