import { ArrowLeft, BookOpen, MessageSquare, Plus, Rocket, Sparkles, Users } from "lucide-react";
import type { AgentSummary, AssetCollection } from "@/api/contracts";
import type { ViewScenario } from "@/lib/demoMode";
import { Badge, Button, Card } from "@/components/ui";
import { PageEmpty, PageError, PageSkeleton } from "@/components/patterns/PageStates";
import { SopFlowGraph } from "@/components/charts/VisualCharts";

export function AgentsView({
  scenario,
  agents,
  onRecruit,
  onOpenZlktDemo,
  onSelectAgent,
  onGoInbox,
  onRetry,
}: {
  scenario: ViewScenario;
  agents: AgentSummary[];
  onRecruit: () => void;
  onOpenZlktDemo: () => void;
  onSelectAgent: (id: string) => void;
  onGoInbox: () => void;
  onRetry?: () => void;
}) {
  if (scenario === "loading") return <PageSkeleton />;
  if (scenario === "error") return <PageError title="数字人团队加载失败" onRetry={onRetry} />;
  if (scenario === "empty") {
    return (
      <PageEmpty
        title="尚未招募数字人"
        desc="点击下方按钮进入对话式轻交付链路，10 分钟完成建档、语料抽取、口径核对、考试与上线。"
        actionLabel="招募第一位数字人"
        onAction={onRecruit}
      />
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-[24px] font-[650] text-foreground">数字人团队</h1>
          <p className="mt-0.5 text-[12.5px] text-muted-foreground">
            全生命周期管理：招募入职 → 岗前培训 → 试用考核 → 正式上岗
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="secondary" size="sm" onClick={onOpenZlktDemo}>
            <Sparkles className="h-3.5 w-3.5" />
            <span>之了课堂培训演示</span>
          </Button>
          <Button variant="navy" size="sm" onClick={onRecruit}>
            <Plus className="h-3.5 w-3.5" />
            <span>招募数字人</span>
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {agents.map((ag) => (
          <Card key={ag.id} className="flex flex-col justify-between p-4">
            <div>
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <img
                    src={ag.avatar}
                    alt={ag.name}
                    className="h-12 w-12 shrink-0 rounded-2xl border border-border object-cover"
                  />
                  <div className="min-w-0">
                    <h3 className="truncate text-[14.5px] font-[650] text-foreground">{ag.name}</h3>
                    <p className="truncate text-[12px] text-muted-foreground">{ag.role}</p>
                  </div>
                </div>
                <Badge tone={ag.stageTone}>{ag.stage}</Badge>
              </div>

              <div className="mt-3 flex flex-wrap gap-1.5">
                <Badge tone="neutral">{ag.industry}</Badge>
                {ag.goals.map((g) => (
                  <Badge key={g} tone="brand">
                    {g}
                  </Badge>
                ))}
              </div>

              <div className="mt-4 grid grid-cols-3 gap-2 rounded-[var(--sa-radius-sm)] bg-[var(--sa-surface-subtle)] p-2.5 text-center">
                <div>
                  <div className="text-[11px] text-muted-foreground">绑定账号</div>
                  <div className="mt-0.5 text-[14px] font-[650] text-foreground">{ag.accountsCount}</div>
                </div>
                <div>
                  <div className="text-[11px] text-muted-foreground">回复采纳率</div>
                  <div className="mt-0.5 text-[14px] font-[650] text-[var(--sa-success-fg)]">
                    {ag.adoptionRate}
                  </div>
                </div>
                <div>
                  <div className="text-[11px] text-muted-foreground">SOP 遵循</div>
                  <div className="mt-0.5 text-[14px] font-[650] text-primary">{ag.sopRate}</div>
                </div>
              </div>

              <div className="mt-3 flex items-center justify-between text-[11.5px] text-muted-foreground">
                <span>模式：{ag.sendMode}</span>
                <span>版本：{ag.version}</span>
              </div>
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-[var(--sa-border-hairline)] pt-3">
              {ag.stage === "岗前培训" ? (
                <Button variant="primary" size="sm" className="flex-1" onClick={onOpenZlktDemo}>
                  <Rocket className="h-3.5 w-3.5" />
                  <span>继续轻交付培训</span>
                </Button>
              ) : (
                <>
                  <Button variant="outline" size="xs" className="flex-1" onClick={() => onSelectAgent(ag.id)}>
                    <BookOpen className="h-3.5 w-3.5" />
                    <span>详情与 SOP</span>
                  </Button>
                  <Button variant="secondary" size="xs" className="flex-1" onClick={onGoInbox}>
                    <MessageSquare className="h-3.5 w-3.5" />
                    <span>查看会话</span>
                  </Button>
                </>
              )}
            </div>
          </Card>
        ))}

        <button
          type="button"
          onClick={onRecruit}
          className="flex min-h-[240px] flex-col items-center justify-center gap-2 rounded-[var(--sa-radius-md)] border border-dashed border-[var(--sa-border-strong)] bg-[var(--sa-surface-chrome)] p-6 text-center transition hover:border-primary hover:bg-accent/40"
        >
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-accent text-primary">
            <Users className="h-5 w-5" />
          </div>
          <div className="text-[14px] font-semibold text-foreground">招募一位新数字人</div>
          <p className="max-w-[220px] text-[12px] text-muted-foreground">
            通过对话式轻交付链路，10 分钟完成建档、语料抽取、口径核对、考试与上线。
          </p>
        </button>
      </div>
    </div>
  );
}

/** 单数字人详情视图（补齐原原型缺失的子模块） */
export function AgentDetailView({
  agent,
  assets,
  onBack,
  onOpenOnboarding,
}: {
  agent: AgentSummary;
  assets: AssetCollection;
  onBack: () => void;
  onOpenOnboarding: () => void;
}) {
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="sm" onClick={onBack}>
            <ArrowLeft className="h-4 w-4" />
            <span>返回团队</span>
          </Button>
          <img
            src={agent.avatar}
            alt={agent.name}
            className="h-11 w-11 rounded-2xl border border-border object-cover"
          />
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-[20px] font-[650] text-foreground">{agent.name}</h1>
              <Badge tone={agent.stageTone}>{agent.stage}</Badge>
              <Badge tone="neutral">{agent.version}</Badge>
            </div>
            <p className="text-[12px] text-muted-foreground">
              {agent.role} · 发送模式：{agent.sendMode} · 最近更新：{agent.updatedAt}
            </p>
          </div>
        </div>
        <Button variant="primary" size="sm" onClick={onOpenOnboarding}>
          <Sparkles className="h-3.5 w-3.5" />
          <span>进入轻交付增量培训</span>
        </Button>
      </div>

      <Card className="p-5">
        <h2 className="mb-3 text-[15px] font-[650] text-foreground">当前生效 · 销售主线 SOP 流程图</h2>
        <SopFlowGraph nodes={assets.sop.nodes} />
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card className="p-4 space-y-2.5">
          <h3 className="text-[14px] font-[650] text-foreground">核心目标与合规边界</h3>
          {assets.goal.items.map((it) => (
            <div key={it.id} className="rounded-[var(--sa-radius-sm)] border border-[var(--sa-border-subtle)] bg-[var(--sa-surface-chrome)] p-3">
              <div className="text-[12.5px] font-semibold text-card-foreground">{it.title}</div>
              <p className="mt-1 text-[12px] text-[var(--sa-ink-body)]">{it.content}</p>
            </div>
          ))}
        </Card>

        <Card className="p-4 space-y-2.5">
          <h3 className="text-[14px] font-[650] text-foreground">产品定价与高频口径</h3>
          {assets.product.items.map((it) => (
            <div key={it.id} className="rounded-[var(--sa-radius-sm)] border border-[var(--sa-border-subtle)] bg-[var(--sa-surface-chrome)] p-3">
              <div className="text-[12.5px] font-semibold text-card-foreground">{it.title}</div>
              <p className="mt-1 text-[12px] text-[var(--sa-ink-body)]">{it.content}</p>
            </div>
          ))}
        </Card>
      </div>
    </div>
  );
}
