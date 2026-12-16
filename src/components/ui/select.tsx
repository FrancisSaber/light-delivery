import * as React from "react";
import * as SelectPrimitive from "@radix-ui/react-select";
import { Check, ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

export interface SelectOption {
  value: string;
  label: string;
  desc?: string;
}

export interface AppSelectProps {
  value: string;
  onChange: (value: string) => void;
  options: Array<string | SelectOption>;
  placeholder?: string;
  className?: string;
  disabled?: boolean;
}

/**
 * 基于 Radix UI Select 封装的锁死生产级下拉框
 * - 自带 Portal 防容器裁切、键盘方向键导航、屏幕边缘自动翻转
 */
export function Select({
  value,
  onChange,
  options,
  placeholder = "请选择",
  className,
  disabled,
}: AppSelectProps) {
  const normalized: SelectOption[] = options.map((o) =>
    typeof o === "string" ? { value: o, label: o } : o
  );

  return (
    <SelectPrimitive.Root value={value} onValueChange={onChange} disabled={disabled}>
      <SelectPrimitive.Trigger
        className={cn(
          "flex h-[var(--sa-control-height)] w-full items-center justify-between gap-2 rounded-[var(--sa-radius-sm)] border border-input bg-card px-3 text-[13px] text-card-foreground outline-none transition-all hover:border-[var(--sa-border-strong)] focus:border-ring focus:shadow-[var(--sa-ring-focus)] data-[placeholder]:text-[var(--sa-ink-placeholder)]",
          className
        )}
      >
        <SelectPrimitive.Value placeholder={placeholder} />
        <SelectPrimitive.Icon asChild>
          <ChevronDown className="h-4 w-4 shrink-0 text-muted-foreground" />
        </SelectPrimitive.Icon>
      </SelectPrimitive.Trigger>

      <SelectPrimitive.Portal>
        <SelectPrimitive.Content
          position="popper"
          sideOffset={4}
          className="z-50 max-h-64 min-w-[var(--radix-select-trigger-width)] overflow-hidden rounded-[var(--sa-radius-sm)] border border-border bg-[var(--sa-surface-elevated)] text-popover-foreground shadow-[var(--sa-shadow-pop)] animate-sa-in"
        >
          <SelectPrimitive.Viewport className="p-1">
            {normalized.map((opt) => (
              <SelectPrimitive.Item
                key={opt.value}
                value={opt.value}
                className="relative flex w-full cursor-pointer select-none items-start justify-between gap-2 rounded-[var(--sa-radius-xs)] px-2.5 py-1.5 text-[13px] text-[var(--sa-ink-body)] outline-none transition-colors data-[highlighted]:bg-[var(--sa-surface-hover)] data-[state=checked]:bg-accent data-[state=checked]:font-medium data-[state=checked]:text-primary"
              >
                <div className="min-w-0">
                  <SelectPrimitive.ItemText>{opt.label}</SelectPrimitive.ItemText>
                  {opt.desc && (
                    <div className="text-[11px] font-normal text-muted-foreground">{opt.desc}</div>
                  )}
                </div>
                <SelectPrimitive.ItemIndicator className="mt-0.5 shrink-0 text-primary">
                  <Check className="h-3.5 w-3.5" />
                </SelectPrimitive.ItemIndicator>
              </SelectPrimitive.Item>
            ))}
          </SelectPrimitive.Viewport>
        </SelectPrimitive.Content>
      </SelectPrimitive.Portal>
    </SelectPrimitive.Root>
  );
}
