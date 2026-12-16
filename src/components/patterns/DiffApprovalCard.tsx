import { Check, Sparkles, X } from "lucide-react";
import { Badge, Button, Card } from "@/components/ui";

export interface DiffChangeRow {
  type: "add" | "remove" | "keep";
  label: string;
  detail?: string;
}

/** 锁死积木 · 控制台 AI 推荐变更 Diff 审批卡（HITL 标准范式） */
export function DiffApprovalCard({
  title,
  summary,
  rows,
  status = "pending",
  onApprove,
  onReject,
}: {
  title: string;
  summary: string;
  rows: DiffChangeRow[];
  status?: "pending" | "approved" | "rejected";
  onApprove?: () => void;
  onReject?: () => void;
}) {
  return (
    <Card className="p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-primary" />
          <h4 className="text-[13.5px] font-[650] text-foreground">{title}</h4>
        </div>
        <Badge
          tone={
            status === "approved" ? "success" : status === "rejected" ? "neutral" : "brand"
          }
        >
          {status === "approved" ? "已确认生效" : status === "rejected" ? "已忽略" : "待人工确认"}
        </Badge>
      </div>
      <p className="mt-1 text-[12px] text-muted-foreground">{summary}</p>

      <div className="mt-3 space-y-1.5">
        {rows.map((r, i) => (
          <div
            key={i}
            className={
              r.type === "add"
                ? "rounded-[var(--sa-radius-xs)] border border-[var(--sa-success-border)] bg-[var(--sa-success-bg)]/55 px-3 py-2 text-[12.5px] text-[var(--sa-success-fg)]"
                : r.type === "remove"
                ? "rounded-[var(--sa-radius-xs)] border border-[var(--sa-danger-border)] bg-[var(--sa-danger-bg)]/55 px-3 py-2 text-[12.5px] text-[var(--sa-danger-fg)] line-through"
                : "rounded-[var(--sa-radius-xs)] border border-[var(--sa-border-subtle)] bg-[var(--sa-surface-chrome)] px-3 py-2 text-[12.5px] text-[var(--sa-ink-secondary)]"
            }
          >
            <div className="font-medium">
              {r.type === "add" ? "+ " : r.type === "remove" ? "- " : "• "}
              {r.label}
            </div>
            {r.detail && <div className="mt-0.5 text-[11.5px] opacity-85 no-underline">{r.detail}</div>}
          </div>
        ))}
      </div>

      {status === "pending" && (onApprove || onReject) && (
        <div className="mt-3.5 flex items-center justify-end gap-2 border-t border-[var(--sa-border-hairline)] pt-3">
          {onReject && (
            <Button variant="ghost" size="xs" onClick={onReject}>
              <X className="h-3.5 w-3.5" />
              <span>取消</span>
            </Button>
          )}
          {onApprove && (
            <Button variant="primary" size="sm" onClick={onApprove}>
              <Check className="h-3.5 w-3.5" />
              <span>确认执行变更</span>
            </Button>
          )}
        </div>
      )}
    </Card>
  );
}
