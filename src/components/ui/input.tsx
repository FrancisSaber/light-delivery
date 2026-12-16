import * as React from "react";
import { cn } from "@/lib/utils";

export const Input = React.forwardRef<
  HTMLInputElement,
  React.InputHTMLAttributes<HTMLInputElement>
>(({ className, ...props }, ref) => (
  <input
    ref={ref}
    className={cn(
      "w-full h-[var(--sa-control-height)] rounded-[var(--sa-radius-sm)] border border-input bg-card px-3 text-[13px] text-card-foreground placeholder:text-[var(--sa-ink-placeholder)] outline-none transition-all focus:border-ring focus:shadow-[var(--sa-ring-focus)] disabled:opacity-50",
      className
    )}
    {...props}
  />
));
Input.displayName = "Input";

export const Textarea = React.forwardRef<
  HTMLTextAreaElement,
  React.TextareaHTMLAttributes<HTMLTextAreaElement>
>(({ className, ...props }, ref) => (
  <textarea
    ref={ref}
    className={cn(
      "w-full rounded-[var(--sa-radius-sm)] border border-input bg-card px-3 py-2 text-[13px] leading-relaxed text-card-foreground placeholder:text-[var(--sa-ink-placeholder)] outline-none transition-all focus:border-ring focus:shadow-[var(--sa-ring-focus)] disabled:opacity-50",
      className
    )}
    {...props}
  />
));
Textarea.displayName = "Textarea";
