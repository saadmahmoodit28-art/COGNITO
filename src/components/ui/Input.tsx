import React from "react";
import { cn } from "@/lib/cn";

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  leftIcon?: React.ReactNode;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, label, error, leftIcon, id, ...props }, ref) => {
    const generatedId = React.useId();
    const inputId = id ?? generatedId;
    return (
      <div className="flex flex-col gap-1.5 w-full">
        {label && (
          <label htmlFor={inputId} className="text-xs font-semibold text-[#A7B8D0] tracking-wide">
            {label}
          </label>
        )}
        <div className="relative flex items-center">
          {leftIcon && (
            <span className="absolute start-3.5 text-[#A7B8D0] pointer-events-none">{leftIcon}</span>
          )}
          <input
            id={inputId}
            ref={ref}
            className={cn(
              "w-full h-11 rounded-xl bg-[#06142B] border border-[#193A65] text-sm text-white placeholder:text-[#A7B8D0]/60 transition-colors focus:border-[#00D9FF] focus:outline-none focus:ring-2 focus:ring-[#00D9FF]/25",
              leftIcon ? "ps-10 pe-3.5" : "px-3.5",
              error && "border-[#E05263]",
              className
            )}
            {...props}
          />
        </div>
        {error && <p className="text-xs text-[#E05263]">{error}</p>}
      </div>
    );
  }
);
Input.displayName = "Input";

export interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  options: Array<{ value: string; label: string }>;
}

export function Select({ className, label, options, id, ...props }: SelectProps) {
  const generatedId = React.useId();
  const selectId = id ?? generatedId;
  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label htmlFor={selectId} className="text-xs font-semibold text-[#A7B8D0] tracking-wide">
          {label}
        </label>
      )}
      <select
        id={selectId}
        className={cn(
          "h-10 rounded-xl bg-[#06142B] border border-[#193A65] px-3 text-sm text-white focus:border-[#00D9FF] focus:outline-none focus:ring-2 focus:ring-[#00D9FF]/25 cursor-pointer",
          className
        )}
        {...props}
      >
        {options.map((opt) => (
          <option key={opt.value} value={opt.value} className="bg-[#081A35] text-white">
            {opt.label}
          </option>
        ))}
      </select>
    </div>
  );
}
