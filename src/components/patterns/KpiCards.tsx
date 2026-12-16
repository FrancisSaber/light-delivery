import { Info, TrendingUp } from "lucide-react";
import { Card } from "@/components/ui";
import { cn } from "@/lib/utils";

/** 锁死积木 · 深海军蓝成交额英雄卡（1:1 对齐 1214 .hq-kpi 精确内边距与字号） */
export function KpiHeroCard({
  title,
  value,
  unit,
  delta,
  sub,
}: {
  title: string;
  value: string;
  unit: string;
  delta: string;
  sub: string;
}) {
  return (
    <div className="flex flex-col justify-between rounded-[var(--sa-radius-md)] bg-[var(--sa-brand-navy)] px-[22px] pt-5 pb-4 text-[var(--sa-on-brand)] shadow-[var(--sa-shadow-card)]">
      <div className="flex items-center justify-between text-[13px] opacity-80">
        <span>{title}</span>
        <Info className="h-3.5 w-3.5 opacity-60" />
      </div>
      <div className="mt-3.5 flex items-baseline gap-1">
        <span className="text-[32px] font-[650] leading-[1.15] tabular-nums">{value}</span>
        <span className="text-[13px] opacity-80">{unit}</span>
      </div>
      <div className="mt-2.5">
        <span className="inline-flex items-center gap-1 rounded-[var(--sa-radius-xs)] bg-card/15 px-2 py-0.5 text-[11.5px] font-semibold">
          <TrendingUp className="h-3 w-3" />
          {delta}
        </span>
      </div>
      <div className="mt-2.5 text-[11.5px] opacity-65">{sub}</div>
    </div>
  );
}

/** 锁死积木 · 白底核心指标卡 */
export function KpiStatCard({
  title,
  value,
  unit,
  delta,
  deltaTone = "success",
  sub,
}: {
  title: string;
  value: string;
  unit: string;
  delta: string;
  deltaTone?: "success" | "brand";
  sub: string;
}) {
  return (
    <Card className="flex flex-col justify-between px-[22px] pt-5 pb-4 transition-colors hover:border-[var(--sa-border-strong)]">
      <div className="flex items-center justify-between text-[13px] text-[var(--sa-ink-secondary)]">
        <span>{title}</span>
        <Info className="h-3.5 w-3.5 text-[var(--sa-ink-placeholder)]" />
      </div>
      <div className="mt-3.5 flex items-baseline gap-1">
        <span className="text-[32px] font-[650] leading-[1.15] text-foreground tabular-nums">
          {value}
        </span>
        <span className="text-[13px] text-muted-foreground">{unit}</span>
      </div>
      <div className="mt-2.5">
        <span
          className={cn(
            "inline-flex items-center gap-1 rounded-[var(--sa-radius-xs)] px-2 py-0.5 text-[11.5px] font-semibold",
            deltaTone === "success"
              ? "bg-[var(--sa-success-bg)] text-[var(--sa-success-fg)]"
              : "bg-accent text-primary"
          )}
        >
          <TrendingUp className="h-3 w-3" />
          {delta}
        </span>
      </div>
      <div className="mt-2.5 text-[11.5px] text-muted-foreground">{sub}</div>
    </Card>
  );
}
