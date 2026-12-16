import * as React from "react";
import * as TabsPrimitive from "@radix-ui/react-tabs";
import * as SwitchPrimitive from "@radix-ui/react-switch";
import * as RadioGroupPrimitive from "@radix-ui/react-radio-group";
import { cn } from "@/lib/utils";
import { Badge } from "./card";
import type { StatusTone } from "@/api/contracts";

/* ---------------------------- Radix Tabs ---------------------------- */
export interface TabItem {
  value: string;
  label: string;
  count?: number;
}

export function Tabs({
  value,
  onChange,
  items,
  className,
}: {
  value: string;
  onChange: (val: string) => void;
  items: TabItem[];
  className?: string;
}) {
  return (
    <TabsPrimitive.Root value={value} onValueChange={onChange}>
      <TabsPrimitive.List
        className={cn(
          "inline-flex items-center rounded-[var(--sa-radius-sm)] border border-[var(--sa-border-hairline)] bg-muted p-1",
          className
        )}
      >
        {items.map((item) => (
          <TabsPrimitive.Trigger
            key={item.value}
            value={item.value}
            className="inline-flex items-center gap-1.5 rounded-[var(--sa-radius-xs)] px-3 py-1 text-[12.5px] font-medium text-muted-foreground transition-all data-[state=active]:bg-card data-[state=active]:text-foreground data-[state=active]:shadow-[var(--sa-shadow-xs)] hover:text-foreground"
          >
            <span>{item.label}</span>
            {typeof item.count === "number" && (
              <span className="rounded-full bg-accent px-1.5 py-0.2 text-[11px] text-primary">
                {item.count}
              </span>
            )}
          </TabsPrimitive.Trigger>
        ))}
      </TabsPrimitive.List>
    </TabsPrimitive.Root>
  );
}

/* ---------------------------- Radix Switch ---------------------------- */
export function Switch({
  checked,
  onChange,
  label,
  desc,
}: {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label?: string;
  desc?: string;
}) {
  return (
    <div className="flex items-center justify-between gap-3">
      {(label || desc) && (
        <div className="min-w-0 text-start">
          {label && <div className="text-[13px] font-medium text-card-foreground">{label}</div>}
          {desc && <div className="text-[12px] text-muted-foreground">{desc}</div>}
        </div>
      )}
      <SwitchPrimitive.Root
        checked={checked}
        onCheckedChange={onChange}
        className="relative inline-flex h-5 w-9 shrink-0 cursor-pointer items-center rounded-full bg-[var(--sa-border-strong)] transition-colors data-[state=checked]:bg-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
      >
        <SwitchPrimitive.Thumb className="pointer-events-none block h-4 w-4 translate-x-0.5 rounded-full bg-card shadow transition-transform data-[state=checked]:translate-x-4" />
      </SwitchPrimitive.Root>
    </div>
  );
}

/* ---------------------------- Radix RadioGroup ---------------------------- */
export interface RadioOption {
  value: string;
  label: string;
  desc?: string;
  badge?: string;
  badgeTone?: StatusTone;
}

export function RadioGroup({
  value,
  onChange,
  options,
  columns = 2,
  className,
}: {
  value: string;
  onChange: (val: string) => void;
  options: RadioOption[];
  columns?: 1 | 2 | 3;
  className?: string;
}) {
  return (
    <RadioGroupPrimitive.Root
      value={value}
      onValueChange={onChange}
      className={cn(
        "grid gap-2.5",
        columns === 1
          ? "grid-cols-1"
          : columns === 3
          ? "grid-cols-1 sm:grid-cols-3"
          : "grid-cols-1 sm:grid-cols-2",
        className
      )}
    >
      {options.map((opt) => {
        const active = value === opt.value;
        return (
          <RadioGroupPrimitive.Item
            key={opt.value}
            value={opt.value}
            className={cn(
              "flex items-start gap-2.5 rounded-[var(--sa-radius-sm)] border p-3 text-start outline-none transition-all focus-visible:ring-2 focus-visible:ring-ring/40",
              active
                ? "border-primary bg-accent/70 shadow-[var(--sa-shadow-xs)]"
                : "border-border bg-card hover:border-[var(--sa-brand-soft-border)] hover:bg-[var(--sa-surface-subtle)]"
            )}
          >
            <span
              className={cn(
                "mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border",
                active ? "border-primary bg-primary" : "border-[var(--sa-border-strong)] bg-card"
              )}
            >
              <RadioGroupPrimitive.Indicator className="h-1.5 w-1.5 rounded-full bg-primary-foreground" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="flex items-center gap-1.5 text-[13px] font-semibold text-card-foreground">
                {opt.label}
                {opt.badge && <Badge tone={opt.badgeTone || "brand"}>{opt.badge}</Badge>}
              </span>
              {opt.desc && (
                <span className="mt-0.5 block text-[12px] leading-relaxed text-muted-foreground">
                  {opt.desc}
                </span>
              )}
            </span>
          </RadioGroupPrimitive.Item>
        );
      })}
    </RadioGroupPrimitive.Root>
  );
}
