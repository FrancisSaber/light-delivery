import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

export const buttonVariants = cva(
  "inline-flex shrink-0 whitespace-nowrap items-center justify-center font-medium transition-colors select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40 disabled:pointer-events-none disabled:opacity-45",
  {
    variants: {
      variant: {
        primary:
          "bg-primary text-primary-foreground hover:bg-[var(--sa-brand-primary-hover)] shadow-[var(--sa-shadow-xs)] border border-transparent",
        navy:
          "bg-[var(--sa-brand-navy)] text-[var(--sa-on-brand)] hover:bg-[var(--sa-brand-navy-hover)] shadow-[var(--sa-shadow-xs)] border border-transparent",
        secondary:
          "bg-accent text-primary border border-[var(--sa-brand-soft-border)] hover:opacity-90",
        outline:
          "bg-card text-[var(--sa-ink-body)] border border-input hover:border-ring hover:bg-accent/50",
        ghost:
          "bg-transparent text-[var(--sa-ink-secondary)] border border-transparent hover:bg-[var(--sa-surface-hover)] hover:text-foreground",
        destructive:
          "bg-[var(--sa-danger-bg)] text-[var(--sa-danger-fg)] border border-[var(--sa-danger-border)] hover:opacity-90",
        success:
          "bg-[var(--sa-success-fg)] text-[var(--sa-on-brand)] border border-transparent hover:opacity-90",
      },
      size: {
        xs: "h-7 px-2.5 text-[12px] rounded-[var(--sa-radius-xs)] gap-1",
        sm: "h-8 px-3 text-[12.5px] rounded-[var(--sa-radius-sm)] gap-1.5",
        md: "h-[var(--sa-control-height)] px-4 text-[13px] rounded-[var(--sa-radius-sm)] gap-1.5",
        pill: "h-[var(--sa-control-height)] px-5 text-[13px] rounded-full gap-1.5",
        icon: "h-8 w-8 p-0 rounded-full",
      },
    },
    defaultVariants: {
      variant: "outline",
      size: "md",
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, type = "button", ...props }, ref) => (
    <button
      ref={ref}
      type={type}
      className={cn(buttonVariants({ variant, size }), className)}
      {...props}
    />
  )
);
Button.displayName = "Button";
