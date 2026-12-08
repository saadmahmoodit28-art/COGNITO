import React from "react";
import { cn } from "@/lib/cn";

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  hover?: boolean;
  accentTop?: string;
}

export function Card({ className, hover = false, accentTop, style, children, ...props }: CardProps) {
  return (
    <div
      className={cn(
        "cognito-card p-4 sm:p-5 relative overflow-hidden backdrop-blur-md",
        hover && "cognito-card-hover hover:border-[#147BFF]",
        className
      )}
      style={{
        ...(accentTop ? { borderTopWidth: "2px", borderTopColor: accentTop } : {}),
        ...style,
      }}
      {...props}
    >
      {children}
    </div>
  );
}

export function CardHeader({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("flex flex-col gap-1 mb-4", className)} {...props} />;
}

export function CardTitle({ className, ...props }: React.HTMLAttributes<HTMLHeadingElement>) {
  return <h3 className={cn("text-base font-bold text-white tracking-tight", className)} {...props} />;
}

export function CardDescription({ className, ...props }: React.HTMLAttributes<HTMLParagraphElement>) {
  return <p className={cn("text-xs text-[#A7B8D0] leading-relaxed", className)} {...props} />;
}
