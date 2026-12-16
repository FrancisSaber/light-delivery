import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

export function Card({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "rounded-[var(--sa-radius-md)] border border-border bg-card text-card-foreground shadow-[var(--sa-shadow-card)]",
        className
      )}
      {...props}
    />
  );
}

const badgeVariants = cva(
  "inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11.5px] font-medium leading-tight whitespace-nowrap",
  {
    variants: {
      tone: {
        neutral:
          "bg-[var(--sa-surface-subtle)] text-[var(--sa-ink-secondary)] border-[var(--sa-border-subtle)]",
        brand:
          "bg-accent text-primary border-[var(--sa-brand-soft-border)]",
        success:
          "bg-[var(--sa-success-bg)] text-[var(--sa-success-fg)] border-[var(--sa-success-border)]",
        warning:
          "bg-[var(--sa-warning-bg)] text-[var(--sa-warning-fg)] border-[var(--sa-warning-border)]",
        danger:
          "bg-[var(--sa-danger-bg)] text-[var(--sa-danger-fg)] border-[var(--sa-danger-border)]",
      },
    },
    defaultVariants: {
      tone: "neutral",
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

export function Badge({ className, tone, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ tone }), className)} {...props} />;
}

export interface ChipProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  selected?: boolean;
  dashed?: boolean;
}

export function Chip({ selected, dashed, className, type = "button", ...props }: ChipProps) {
  return (
    <button
      type={type}
      aria-pressed={!!selected}
      className={cn(
        "inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-[12.5px] transition-colors",
        selected
          ? "bg-primary border-primary text-primary-foreground font-medium"
          : dashed
          ? "bg-card border-dashed border-input text-muted-foreground hover:border-ring hover:text-primary"
          : "bg-card border-input text-[var(--sa-ink-body)] hover:border-ring hover:bg-accent",
        className
      )}
      {...props}
    />
  );
}

export function Progress({ value = 0, className }: { value?: number; className?: string }) {
  const pct = Math.max(0, Math.min(100, value));
  return (
    <div className={cn("h-1.5 w-full overflow-hidden rounded-full bg-muted", className)}>
      <div
        className="h-full rounded-full transition-all duration-300 ease-out"
        style={{
          width: `${pct}%`,
          background: "linear-gradient(90deg, var(--sa-brand-accent), var(--sa-brand-primary))",
        }}
      />
    </div>
  );
}
