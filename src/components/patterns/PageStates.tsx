import { AlertTriangle, Inbox, RefreshCw } from "lucide-react";
import { Button, Card } from "@/components/ui";

export function PageSkeleton({ rows = 3 }: { rows?: number }) {
  return (
    <div className="space-y-4 animate-pulse">
      <div className="flex items-center justify-between">
        <div className="space-y-2">
          <div className="h-6 w-40 rounded-[var(--sa-radius-xs)] bg-muted" />
          <div className="h-3.5 w-64 rounded-[var(--sa-radius-xs)] bg-muted" />
        </div>
        <div className="h-9 w-28 rounded-[var(--sa-radius-sm)] bg-muted" />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        {Array.from({ length: 4 }).map((_, i) => (
          <Card key={i} className="p-5 space-y-3">
            <div className="h-3.5 w-20 rounded bg-muted" />
            <div className="h-8 w-28 rounded bg-muted" />
            <div className="h-4 w-24 rounded bg-muted" />
          </Card>
        ))}
      </div>
      <Card className="p-5 space-y-3">
        {Array.from({ length: rows }).map((_, i) => (
          <div key={i} className="h-12 w-full rounded-[var(--sa-radius-sm)] bg-muted" />
        ))}
      </Card>
    </div>
  );
}

export function PageEmpty({
  title = "暂无业务数据",
  desc = "当前筛选条件或新工作区下还没有记录，你可以先招募一位数字人或切换演示数据。",
  actionLabel,
  onAction,
}: {
  title?: string;
  desc?: string;
  actionLabel?: string;
  onAction?: () => void;
}) {
  return (
    <Card className="flex flex-col items-center justify-center px-6 py-16 text-center">
      <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-accent text-primary">
        <Inbox className="h-6 w-6" />
      </div>
      <h3 className="mt-4 text-[15px] font-[650] text-foreground">{title}</h3>
      <p className="mt-1.5 max-w-md text-[12.5px] leading-relaxed text-muted-foreground">{desc}</p>
      {actionLabel && onAction && (
        <Button variant="primary" size="sm" className="mt-5" onClick={onAction}>
          {actionLabel}
        </Button>
      )}
    </Card>
  );
}

export function PageError({
  title = "数据加载失败",
  desc = "无法连接数据服务或请求超时，请稍后重试。",
  onRetry,
}: {
  title?: string;
  desc?: string;
  onRetry?: () => void;
}) {
  return (
    <Card className="flex flex-col items-center justify-center border-[var(--sa-danger-border)] bg-[var(--sa-danger-bg)]/35 px-6 py-14 text-center">
      <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--sa-danger-bg)] text-[var(--sa-danger-fg)] border border-[var(--sa-danger-border)]">
        <AlertTriangle className="h-6 w-6" />
      </div>
      <h3 className="mt-4 text-[15px] font-[650] text-foreground">{title}</h3>
      <p className="mt-1.5 max-w-md text-[12.5px] leading-relaxed text-[var(--sa-ink-secondary)]">
        {desc}
      </p>
      {onRetry && (
        <Button variant="outline" size="sm" className="mt-5" onClick={onRetry}>
          <RefreshCw className="h-3.5 w-3.5" />
          <span>重新加载</span>
        </Button>
      )}
    </Card>
  );
}
