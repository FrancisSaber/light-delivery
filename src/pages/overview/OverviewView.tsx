import { ArrowRight, ArrowUpRight, Database, Plus, Sparkles } from "lucide-react";
import type { AgentSummary, OverviewRangeData } from "@/api/contracts";
import type { ViewScenario } from "@/lib/demoMode";
import type { I18nDict } from "@/i18n";
import type { ChannelCapabilities } from "@/config/capabilities";
import { Badge, Button, Card, Select } from "@/components/ui";
import { KpiHeroCard, KpiStatCard } from "@/components/patterns/KpiCards";
import { PageEmpty, PageError, PageSkeleton } from "@/components/patterns/PageStates";
import { CustomerFunnelChart } from "@/components/charts/VisualCharts";

export interface OverviewViewProps {
  scenario: ViewScenario;
  dict: I18nDict;
  capabilities: ChannelCapabilities;
  range: "7d" | "30d" | "today";
  data: OverviewRangeData;
  agents: AgentSummary[];
  onRangeChange: (r: "7d" | "30d" | "today") => void;
  onRecruit: () => void;
  onOpenZlktDemo: () => void;
  onGoInbox: () => void;
  onGoAgents: () => void;
  onRetry?: () => void;
}

/**
 * 纯展示层 OverviewView（严禁网络请求，Demo 与生产共用同一份代码）
 */
export function OverviewView({
  scenario,
  dict,
  capabilities,
  range,
  data,
  agents,
  onRangeChange,
  onRecruit,
  onOpenZlktDemo,
  onGoInbox,
  onGoAgents,
  onRetry,
}: OverviewViewProps) {
  if (scenario === "loading") return <PageSkeleton />;
  if (scenario === "error") {
    return <PageError title="经营概览数据拉取失败" onRetry={onRetry} />;
  }
  if (scenario === "empty") {
    return (
      <PageEmpty
        title="工作区暂无经营数据"
        desc="先招募并上线第一位销售数字人，接入渠道线索后这里将自动呈现成交与转化漏斗。"
        actionLabel={dict.actions.recruit}
        onAction={onRecruit}
      />
    );
  }

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-[26px] font-[650] leading-[1.35] text-foreground">
            {dict.overview.title}
          </h1>
          <p className="mt-0.5 text-[12.5px] text-muted-foreground">
            {dict.overview.subtitle}（当前渠道模式：{capabilities.primaryChannelLabel}）
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <span className="inline-flex items-center gap-1.5 text-[12px] text-muted-foreground">
            <Database className="h-3.5 w-3.5" />
            <span>{dict.overview.demoBadge}</span>
          </span>
          <div className="w-[104px]">
            <Select
              value={range}
              onChange={(v) => onRangeChange(v as "7d" | "30d" | "today")}
              options={[
                { value: "7d", label: "近 7 天" },
                { value: "30d", label: "近 30 天" },
                { value: "today", label: "今日" },
              ]}
            />
          </div>
          <Button variant="navy" size="md" onClick={onRecruit}>
            <Plus className="h-4 w-4" />
            <span>{dict.actions.recruit}</span>
          </Button>
        </div>
      </div>

      {/* Section 1: 核心指标 */}
      <div>
        <div className="mb-2.5 flex items-center justify-between">
          <span className="text-[13px] font-semibold text-card-foreground">
            {dict.overview.coreMetrics}
          </span>
          <span className="text-[11.5px] text-muted-foreground">{data.compare}</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          <KpiHeroCard
            title="成交额"
            value={data.gmv}
            unit={capabilities.currencyUnit}
            delta={data.gmvDelta}
            sub="期间已支付订单金额"
          />
          <KpiStatCard
            title="成交订单"
            value={data.orders}
            unit="笔"
            delta={data.ordersDelta}
            sub={data.ordersSub}
          />
          <KpiStatCard
            title="客户转化率"
            value={data.conv}
            unit="%"
            delta={data.convDelta}
            sub={data.convSub}
          />
          <KpiStatCard
            title="估算节省工时"
            value={data.hours}
            unit="小时"
            delta={data.hoursDelta}
            deltaTone="brand"
            sub="每次有效会话按 6 分钟估算"
          />
        </div>
      </div>

      {/* Section 2: 客户推进漏斗 + 待办与预警 */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5">
        <Card className="flex flex-col justify-between p-4 lg:col-span-7">
          <div className="mb-4 flex items-start justify-between gap-3">
            <div>
              <h2 className="text-[15.5px] font-[650] text-foreground">
                {dict.overview.funnelTitle}
              </h2>
              <p className="mt-0.5 text-[12px] text-muted-foreground">
                {dict.overview.funnelSub}
              </p>
            </div>
            <div className="rounded-[10px] border border-[var(--sa-warning-border)] bg-[var(--sa-warning-bg)] px-3 py-1.5 text-end">
              <div className="text-[11px] text-[var(--sa-warning-fg)]">破冰 → 成单</div>
              <div className="text-[16px] font-[650] text-[var(--sa-warning-fg)] tabular-nums">
                {data.funnelTotalRate}
              </div>
            </div>
          </div>

          <CustomerFunnelChart counts={data.funnelCounts} rates={data.funnelRates} />
        </Card>

        <Card className="p-4 lg:col-span-5">
          <div className="flex items-center justify-between">
            <h2 className="text-[15.5px] font-[650] text-foreground">{dict.overview.todoTitle}</h2>
            <button
              type="button"
              onClick={onGoInbox}
              className="inline-flex items-center gap-1 text-[12.5px] font-medium text-card-foreground hover:text-primary"
            >
              <span>{dict.overview.viewAll}</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="mt-4 space-y-4">
            <div>
              <div className="mb-2 flex items-center justify-between">
                <span className="text-[12.5px] font-semibold text-card-foreground">待真人接管</span>
                <span className="rounded bg-[var(--sa-danger-bg)] px-1.5 py-0.5 text-[11px] font-bold text-[var(--sa-danger-fg)]">
                  9
                </span>
              </div>
              <div className="space-y-2">
                {[
                  ["王女士要求开具发票", "2分钟前"],
                  ["李先生对价格有异议，申请人工", "8分钟前"],
                  ["张先生咨询售后退换货", "15分钟前"],
                ].map(([title, time]) => (
                  <button
                    key={title}
                    type="button"
                    onClick={onGoInbox}
                    className="flex w-full items-center justify-between gap-2 rounded-md py-0.5 text-start text-[12.5px] hover:text-primary"
                  >
                    <span className="flex items-center gap-2 truncate text-[var(--sa-ink-body)]">
                      <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--sa-danger-fg)]" />
                      <span className="truncate">{title}</span>
                    </span>
                    <span className="shrink-0 text-[11.5px] text-muted-foreground">{time}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="border-t border-[var(--sa-border-hairline)] pt-3">
              <div className="mb-2 flex items-center justify-between">
                <span className="text-[12.5px] font-semibold text-card-foreground">高意向客户跟进</span>
                <span className="rounded bg-[var(--sa-warning-bg)] px-1.5 py-0.5 text-[11px] font-bold text-[var(--sa-warning-fg)]">
                  14
                </span>
              </div>
              <div className="space-y-2">
                {[
                  ["刘先生反复咨询，近成单", "20分钟前"],
                  ["赵女士已加入购物车未支付", "32分钟前"],
                ].map(([title, time]) => (
                  <button
                    key={title}
                    type="button"
                    onClick={onGoInbox}
                    className="flex w-full items-center justify-between gap-2 rounded-md py-0.5 text-start text-[12.5px] hover:text-primary"
                  >
                    <span className="flex items-center gap-2 truncate text-[var(--sa-ink-body)]">
                      <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--sa-warning-fg)]" />
                      <span className="truncate">{title}</span>
                    </span>
                    <span className="shrink-0 text-[11.5px] text-muted-foreground">{time}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="border-t border-[var(--sa-border-hairline)] pt-3">
              <div className="mb-2 flex items-center justify-between">
                <span className="text-[12.5px] font-semibold text-card-foreground">数字人异常</span>
                <span className="rounded bg-muted px-1.5 py-0.5 text-[11px] font-bold text-[var(--sa-ink-secondary)]">
                  2
                </span>
              </div>
              <div className="space-y-2">
                {[
                  ["小宇 离线超 4 小时", "4小时前"],
                  ["阿May 知识库命中率偏低", "昨天"],
                ].map(([title, time]) => (
                  <button
                    key={title}
                    type="button"
                    onClick={onGoAgents}
                    className="flex w-full items-center justify-between gap-2 rounded-md py-0.5 text-start text-[12.5px] hover:text-primary"
                  >
                    <span className="flex items-center gap-2 truncate text-[var(--sa-ink-body)]">
                      <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-muted-foreground" />
                      <span className="truncate">{title}</span>
                    </span>
                    <span className="shrink-0 text-[11.5px] text-muted-foreground">{time}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </Card>
      </div>

      {/* Section 3: Bottom 数字人团队 */}
      <Card className="p-4">
        <div className="mb-3.5 flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-[15.5px] font-[650] text-foreground">
                {dict.overview.teamTitle}
              </h2>
              <Badge tone="neutral">{agents.length} 位</Badge>
            </div>
            <p className="mt-0.5 text-[12px] text-muted-foreground">
              1 位运行中 · 1 位试用中 · {Math.max(1, agents.length - 2)} 位培训中
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="secondary" size="xs" onClick={onOpenZlktDemo}>
              <Sparkles className="h-3.5 w-3.5" />
              <span>之了课堂轻交付演示</span>
            </Button>
            <button
              type="button"
              onClick={onGoAgents}
              className="inline-flex items-center gap-1 text-[12.5px] font-medium text-card-foreground hover:text-primary"
            >
              <span>{dict.overview.manageAll}</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {agents.map((ag) => (
            <button
              key={ag.id}
              type="button"
              onClick={ag.stage === "岗前培训" ? onOpenZlktDemo : onGoAgents}
              className="flex items-center justify-between gap-3 rounded-[10px] border border-[var(--sa-border-subtle)] bg-[var(--sa-surface-chrome)] p-3 text-start transition hover:border-ring"
            >
              <div className="flex items-center gap-3 min-w-0">
                <img
                  src={ag.avatar}
                  alt={ag.name}
                  className="h-10 w-10 shrink-0 rounded-xl border border-border object-cover"
                />
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="truncate text-[13px] font-semibold text-card-foreground">
                      {ag.name}
                    </span>
                    <Badge tone={ag.stageTone}>{ag.stage}</Badge>
                  </div>
                  <div className="mt-0.5 truncate text-[11.5px] text-muted-foreground">
                    {ag.sendMode} · 采纳率 {ag.adoptionRate}
                  </div>
                </div>
              </div>
            </button>
          ))}
        </div>
      </Card>
    </div>
  );
}
