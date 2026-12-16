import { useMemo, useState } from "react";
import {
  Activity,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  BookOpen,
  ChevronRight,
  ClipboardCheck,
  Ellipsis,
  FlaskConical,
  HelpCircle,
  MessageSquare,
  Search,
  Sparkles,
  UserCheck,
  UserPlus,
  Users,
} from "lucide-react";
import type { AgentSummary, AssetCollection } from "@/api/contracts";
import type { ViewScenario } from "@/lib/demoMode";
import { Badge, Button, Card } from "@/components/ui";
import { PageEmpty, PageError, PageSkeleton } from "@/components/patterns/PageStates";
import { SopFlowGraph } from "@/components/charts/VisualCharts";
import { cn } from "@/lib/utils";

type GrowthFilter = "全部" | "待培养" | "试用中" | "已上岗";

function resolveBucket(ag: AgentSummary): "待培养" | "试用中" | "已上岗" {
  if (ag.growthBucket) return ag.growthBucket;
  if (ag.stage === "正式上岗") return "已上岗";
  if (ag.stage === "模拟上岗") return "试用中";
  return "待培养";
}

function resolveCardModel(ag: AgentSummary) {
  const bucket = resolveBucket(ag);
  const stageLabel =
    ag.stageLabel ??
    (bucket === "已上岗" ? "正式上岗" : bucket === "试用中" ? "试用期" : "入职培训");
  const stageMeta =
    ag.stageMeta ??
    (bucket === "已上岗"
      ? "独立接待中"
      : bucket === "试用中"
        ? "发送需人工确认"
        : "资料核对中");
  const taskText =
    ag.taskText ??
    (bucket === "已上岗"
      ? "工作表现稳定，可持续优化"
      : bucket === "试用中"
        ? "完成带教观察，再进入转正考核"
        : "补全知识、流程与业务边界");
  const progress = ag.progress ?? (bucket === "已上岗" ? 100 : bucket === "试用中" ? 68 : 45);
  const cardStats =
    ag.cardStats ??
    (bucket === "已上岗"
      ? [
          { label: "今日会话", value: String(ag.todaySessions) },
          { label: "回复采纳率", value: ag.adoptionRate },
        ]
      : bucket === "试用中"
        ? [
            { label: "试用期接待", value: String(ag.todaySessions) },
            { label: "发送方式", value: ag.sendMode },
          ]
        : [
            { label: "绑定账号", value: String(ag.accountsCount) },
            { label: "当前版本", value: ag.version },
          ]);
  const peopleLabel =
    ag.peopleLabel ?? (ag.accountsCount > 0 ? `已分配 ${ag.accountsCount} 位销售` : "带教人：林经理");
  const actionLabel =
    ag.actionLabel ??
    (bucket === "已上岗" ? "进入工作台" : bucket === "试用中" ? "进入转正考核" : "继续培训");
  const theme =
    ag.theme ?? (bucket === "已上岗" ? "blue" : bucket === "试用中" ? "teal" : "peach");

  return { bucket, stageLabel, stageMeta, taskText, progress, cardStats, peopleLabel, actionLabel, theme };
}

function portraitBackdropStyle(theme: "teal" | "blue" | "peach") {
  if (theme === "blue") {
    return {
      background:
        "linear-gradient(145deg, var(--sa-portrait-blue-from), var(--sa-portrait-blue-to))",
    };
  }
  if (theme === "peach") {
    return {
      background:
        "linear-gradient(145deg, var(--sa-portrait-peach-from), var(--sa-portrait-peach-to))",
    };
  }
  return {
    background:
      "linear-gradient(145deg, var(--sa-portrait-teal-from), var(--sa-portrait-teal-to))",
  };
}

function StageBadgeIcon({ bucket }: { bucket: "待培养" | "试用中" | "已上岗" }) {
  if (bucket === "已上岗") return <BadgeCheck className="h-3.5 w-3.5 shrink-0" />;
  if (bucket === "试用中") return <UserCheck className="h-3.5 w-3.5 shrink-0" />;
  return <BookOpen className="h-3.5 w-3.5 shrink-0" />;
}

export function AgentsView({
  scenario,
  agents,
  onRecruit,
  onOpenPreTraining,
  onOpenZlktDemo,
  onSelectAgent,
  onGoInbox,
  onRetry,
}: {
  scenario: ViewScenario;
  agents: AgentSummary[];
  onRecruit: () => void;
  onOpenPreTraining: () => void;
  onOpenZlktDemo: () => void;
  onSelectAgent: (id: string) => void;
  onGoInbox: () => void;
  onRetry?: () => void;
}) {
  const [filter, setFilter] = useState<GrowthFilter>("全部");
  const [search, setSearch] = useState("");
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);

  const counts = useMemo(() => {
    const c = { 全部: agents.length, 待培养: 0, 试用中: 0, 已上岗: 0 };
    for (const ag of agents) {
      c[resolveBucket(ag)] += 1;
    }
    return c;
  }, [agents]);

  const filteredAgents = useMemo(() => {
    const q = search.trim().toLowerCase();
    return agents.filter((ag) => {
      const bucketOk = filter === "全部" || resolveBucket(ag) === filter;
      const searchOk =
        !q ||
        ag.name.toLowerCase().includes(q) ||
        ag.role.toLowerCase().includes(q) ||
        ag.industry.toLowerCase().includes(q);
      return bucketOk && searchOk;
    });
  }, [agents, filter, search]);

  if (scenario === "loading") return <PageSkeleton />;
  if (scenario === "error") return <PageError title="数字人团队加载失败" onRetry={onRetry} />;
  if (scenario === "empty") {
    return (
      <PageEmpty
        title="招募你的第一位销售数字人"
        desc="从已有资料和销售经验开始，带 TA 完成入职培训、试用与正式上岗。"
        actionLabel="招募数字人"
        onAction={onRecruit}
      />
    );
  }

  const filterGroups: Array<{
    value: GrowthFilter;
    sub: string;
    count: number;
    icon: typeof Users;
  }> = [
    { value: "全部", sub: "全部成员", count: counts.全部, icon: Users },
    { value: "待培养", sub: "招募 · 入职培训", count: counts.待培养, icon: BookOpen },
    { value: "试用中", sub: "试用期 · 转正考核", count: counts.试用中, icon: UserCheck },
    { value: "已上岗", sub: "正式上岗", count: counts.已上岗, icon: BadgeCheck },
  ];

  const handleCardAction = (ag: AgentSummary, bucket: "待培养" | "试用中" | "已上岗") => {
    if (bucket === "待培养") {
      onOpenZlktDemo();
      return;
    }
    if (bucket === "已上岗") {
      onSelectAgent(ag.id);
      return;
    }
    onSelectAgent(ag.id);
  };

  return (
    <div className="space-y-5" onClick={() => openMenuId && setOpenMenuId(null)}>
      {/* 顶部页头：对齐 1214 原稿 */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-[24px] font-[650] text-foreground">数字人团队</h1>
          <p className="mt-0.5 text-[12.5px] text-muted-foreground">
            像带一支新人团队一样，完成招募、培训、试用与正式上岗。
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button variant="outline" size="sm" onClick={onOpenPreTraining}>
            <Activity className="h-3.5 w-3.5" />
            <span>岗前培训</span>
          </Button>
          <Button variant="outline" size="sm" onClick={onOpenZlktDemo}>
            <FlaskConical className="h-3.5 w-3.5" />
            <span>之了课堂培训演示</span>
          </Button>
          <Button variant="navy" size="sm" onClick={onRecruit}>
            <UserPlus className="h-3.5 w-3.5" />
            <span>招募数字人</span>
          </Button>
        </div>
      </div>

      {/* 成长阶段紧凑筛选卡（.team-journey.compact） */}
      <Card className="overflow-hidden p-0">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--sa-border-hairline)] px-4 py-3.5">
          <div className="flex items-baseline gap-2.5">
            <h2 className="text-[14px] font-[650] text-card-foreground">成长阶段</h2>
            <p className="text-[11.5px] text-muted-foreground">从招募培养到转正上岗</p>
          </div>
          <div className="relative w-full sm:w-[240px]">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              aria-label="搜索数字人"
              placeholder="搜索数字人姓名或岗位"
              className="h-8 w-full rounded-[var(--sa-radius-sm)] border border-input bg-[var(--sa-surface-chrome)] pl-8 pr-3 text-[12px] text-foreground placeholder:text-[var(--sa-ink-placeholder)] outline-none transition focus:border-ring focus:shadow-[var(--sa-ring-focus)]"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 divide-x divide-[var(--sa-border-hairline)]">
          {filterGroups.map((g) => {
            const Icon = g.icon;
            const active = filter === g.value;
            return (
              <button
                key={g.value}
                type="button"
                aria-pressed={active}
                onClick={() => setFilter(g.value)}
                className={cn(
                  "grid grid-cols-[30px_minmax(0,1fr)_24px] items-center gap-2.5 px-4 py-3 text-left transition-colors relative",
                  active
                    ? "bg-accent text-primary"
                    : "bg-card text-muted-foreground hover:bg-[var(--sa-surface-hover)]",
                )}
              >
                <span
                  className={cn(
                    "flex h-[30px] w-[30px] items-center justify-center rounded-[var(--sa-radius-sm)] transition-colors",
                    active
                      ? "bg-[var(--sa-brand-soft-border)]/45 text-primary"
                      : "bg-[var(--sa-surface-muted)] text-[var(--sa-ink-secondary)]",
                  )}
                >
                  <Icon className="h-[15px] w-[15px]" />
                </span>
                <span className="min-w-0">
                  <b
                    className={cn(
                      "block text-[12.5px] font-semibold",
                      active ? "text-primary" : "text-card-foreground",
                    )}
                  >
                    {g.value}
                  </b>
                  <small className="mt-0.5 block truncate text-[10.5px] text-muted-foreground">
                    {g.sub}
                  </small>
                </span>
                <strong
                  className={cn(
                    "flex h-6 w-6 items-center justify-center rounded-full text-[11px] font-semibold",
                    active
                      ? "bg-[var(--sa-brand-soft-border)]/50 text-primary"
                      : "bg-[var(--sa-surface-muted)] text-[var(--sa-ink-secondary)]",
                  )}
                >
                  {g.count}
                </strong>
                {active && (
                  <span className="pointer-events-none absolute inset-x-0 bottom-0 h-[2px] bg-primary" />
                )}
              </button>
            );
          })}
        </div>
      </Card>

      {/* 数字人肖像卡片网格（.person-grid / .person-card） */}
      {filteredAgents.length === 0 ? (
        <PageEmpty
          title="没有符合条件的团队成员"
          desc="调整成长阶段筛选或搜索关键词，或直接招募新的数字人。"
          actionLabel="重置筛选"
          onAction={() => {
            setFilter("全部");
            setSearch("");
          }}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {filteredAgents.map((ag) => {
            const m = resolveCardModel(ag);
            const menuOpen = openMenuId === ag.id;
            return (
              <Card
                key={ag.id}
                className="group flex flex-col overflow-hidden p-0 transition-shadow hover:shadow-[var(--sa-shadow-pop)]"
              >
                {/* 顶部肖像区（.person-visual） */}
                <div
                  className="relative h-[186px] overflow-hidden"
                  style={portraitBackdropStyle(m.theme)}
                >
                  {/* 中央圆形光晕 */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute left-1/2 top-8 h-[230px] w-[230px] -translate-x-1/2 rounded-full"
                    style={{ background: "var(--sa-portrait-glow)" }}
                  />

                  <img
                    src={ag.avatar}
                    alt={`${ag.name}的数字人形象`}
                    className="relative z-[1] h-full w-full object-cover object-[center_24%] transition-transform duration-300 group-hover:scale-[1.02]"
                  />

                  {/* 左上角毛玻璃阶段徽章（.person-stage-badge） */}
                  <span
                    className="absolute left-3 top-3 z-[3] inline-flex items-center gap-1.5 rounded-full border border-border px-2.5 py-1 text-[12px] font-semibold text-primary shadow-[var(--sa-shadow-xs)] backdrop-blur-sm"
                    style={{ background: "var(--sa-portrait-pill-bg)" }}
                  >
                    <StageBadgeIcon bucket={m.bucket} />
                    <span>{m.stageLabel}</span>
                    <small className="border-l border-border pl-1.5 text-[10.5px] font-normal text-muted-foreground">
                      {m.stageMeta}
                    </small>
                  </span>

                  {/* 右上角更多操作按钮 */}
                  <div
                    className="absolute right-3 top-2.5 z-[4]"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <button
                      type="button"
                      aria-label="数字人操作"
                      aria-haspopup="menu"
                      aria-expanded={menuOpen}
                      onClick={() => setOpenMenuId(menuOpen ? null : ag.id)}
                      className={cn(
                        "flex h-8 w-8 items-center justify-center rounded-[var(--sa-radius-sm)] border border-border text-[var(--sa-ink-secondary)] shadow-[var(--sa-shadow-xs)] backdrop-blur-sm transition hover:text-primary",
                        menuOpen && "border-primary text-primary ring-2 ring-ring/25",
                      )}
                      style={{ background: "var(--sa-portrait-pill-bg)" }}
                    >
                      <Ellipsis className="h-4 w-4" />
                    </button>

                    {menuOpen && (
                      <div
                        role="menu"
                        className="absolute right-0 mt-1.5 w-48 overflow-hidden rounded-[var(--sa-radius-md)] border border-border bg-[var(--sa-surface-elevated)] py-1 shadow-[var(--sa-shadow-pop)]"
                      >
                        <div className="border-b border-[var(--sa-border-hairline)] px-3 py-2">
                          <div className="truncate text-[12.5px] font-semibold text-foreground">
                            {ag.name}
                          </div>
                          <div className="text-[10.5px] text-muted-foreground">
                            {m.stageLabel} · {ag.version}
                          </div>
                        </div>
                        <button
                          type="button"
                          role="menuitem"
                          onClick={() => {
                            setOpenMenuId(null);
                            onSelectAgent(ag.id);
                          }}
                          className="flex w-full items-center gap-2 px-3 py-2 text-left text-[12px] text-[var(--sa-ink-body)] transition hover:bg-[var(--sa-surface-hover)]"
                        >
                          <BookOpen className="h-3.5 w-3.5 text-muted-foreground" />
                          <span>查看与维护业务成果</span>
                        </button>
                        <button
                          type="button"
                          role="menuitem"
                          onClick={() => {
                            setOpenMenuId(null);
                            onOpenZlktDemo();
                          }}
                          className="flex w-full items-center gap-2 px-3 py-2 text-left text-[12px] text-[var(--sa-ink-body)] transition hover:bg-[var(--sa-surface-hover)]"
                        >
                          <Sparkles className="h-3.5 w-3.5 text-muted-foreground" />
                          <span>进入轻交付增量培训</span>
                        </button>
                        <button
                          type="button"
                          role="menuitem"
                          onClick={() => {
                            setOpenMenuId(null);
                            onGoInbox();
                          }}
                          className="flex w-full items-center gap-2 px-3 py-2 text-left text-[12px] text-[var(--sa-ink-body)] transition hover:bg-[var(--sa-surface-hover)]"
                        >
                          <MessageSquare className="h-3.5 w-3.5 text-muted-foreground" />
                          <span>查看关联会话工作台</span>
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                {/* 中部主体区（.person-card-body） */}
                <div className="flex flex-1 flex-col px-5 pb-4 pt-4">
                  <button
                    type="button"
                    onClick={() => handleCardAction(ag, m.bucket)}
                    className="inline-flex w-fit items-center gap-1 text-[11.5px] font-semibold text-primary hover:underline"
                  >
                    <span>{m.stageLabel}</span>
                    <ArrowUpRight className="h-3 w-3" />
                  </button>

                  <div className="mt-1.5 flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h3 className="text-[16px] font-[650] text-card-foreground">
                        <button
                          type="button"
                          onClick={() => onSelectAgent(ag.id)}
                          className="inline-flex items-center gap-1 text-left transition hover:text-primary"
                          title="查看业务成果"
                        >
                          <span className="truncate">{ag.name}</span>
                          <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
                        </button>
                      </h3>
                      <p className="mt-1 line-clamp-2 text-[11.5px] leading-relaxed text-muted-foreground">
                        {ag.role}
                      </p>
                    </div>
                    <span className="mt-1 shrink-0 text-[11px] font-medium text-muted-foreground">
                      {ag.version}
                    </span>
                  </div>

                  {/* 当前任务条（.person-task） */}
                  <button
                    type="button"
                    onClick={() => handleCardAction(ag, m.bucket)}
                    className="mt-4 flex w-full items-center justify-between gap-3 rounded-[var(--sa-radius-sm)] border border-[var(--sa-border-subtle)] bg-[var(--sa-surface-subtle)] px-3.5 py-2.5 text-left transition hover:border-[var(--sa-brand-soft-border)] hover:bg-accent/50"
                  >
                    <div className="min-w-0 flex-1">
                      <small className="block text-[10.5px] text-muted-foreground">当前任务</small>
                      <b className="mt-0.5 block truncate text-[12px] font-semibold text-card-foreground">
                        {m.taskText}
                      </b>
                      <div className="mt-2 h-1 w-full overflow-hidden rounded-full bg-[var(--sa-border-default)]">
                        <span
                          className="block h-full rounded-full bg-primary transition-all"
                          style={{ width: `${Math.min(100, Math.max(0, m.progress))}%` }}
                        />
                      </div>
                    </div>
                    <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground" />
                  </button>

                  {/* 核心指标行（.person-stats） */}
                  <div
                    className={cn(
                      "mt-4 grid gap-3.5",
                      m.cardStats.length >= 3 ? "grid-cols-3" : "grid-cols-2",
                    )}
                  >
                    {m.cardStats.map((st) => (
                      <div key={st.label} className="min-w-0">
                        <span className="block truncate text-[10.5px] text-muted-foreground">
                          {st.label}
                        </span>
                        <b className="mt-1 block truncate text-[16.5px] font-semibold text-card-foreground">
                          {st.value}
                        </b>
                      </div>
                    ))}
                  </div>
                </div>

                {/* 底部栏（.person-card-foot） */}
                <div className="flex items-center justify-between gap-2 border-t border-[var(--sa-border-hairline)] bg-[var(--sa-surface-chrome)] px-5 py-3">
                  <span className="flex items-center gap-2 text-[11px] text-muted-foreground">
                    <span className="flex h-[22px] w-[22px] items-center justify-center rounded-full bg-accent text-[10px] font-semibold text-primary">
                      林
                    </span>
                    <span className="truncate">{m.peopleLabel}</span>
                  </span>
                  <button
                    type="button"
                    onClick={() => handleCardAction(ag, m.bucket)}
                    className="inline-flex shrink-0 items-center gap-1 text-[12px] font-semibold text-primary transition hover:text-[var(--sa-brand-primary-hover)]"
                  >
                    <span>{m.actionLabel}</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* 底部工作区提示（对齐 1214 footer-note） */}
      <div className="flex items-center gap-1.5 pt-1 text-[11.5px] text-muted-foreground">
        <HelpCircle className="h-3.5 w-3.5" />
        <span>Mock 工作区 · 运营、测试与费用为模拟数据</span>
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
  onGoInbox,
}: {
  agent: AgentSummary;
  assets: AssetCollection;
  onBack: () => void;
  onOpenOnboarding: () => void;
  onGoInbox?: () => void;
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
              <Badge tone={agent.stageTone}>{agent.stageLabel ?? agent.stage}</Badge>
              <Badge tone="neutral">{agent.version}</Badge>
            </div>
            <p className="text-[12px] text-muted-foreground">
              {agent.role} · 发送模式：{agent.sendMode} · 最近更新：{agent.updatedAt}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {onGoInbox && (
            <Button variant="outline" size="sm" onClick={onGoInbox}>
              <MessageSquare className="h-3.5 w-3.5" />
              <span>查看会话</span>
            </Button>
          )}
          <Button variant="primary" size="sm" onClick={onOpenOnboarding}>
            <ClipboardCheck className="h-3.5 w-3.5" />
            <span>进入轻交付增量培训</span>
          </Button>
        </div>
      </div>

      <Card className="p-5">
        <h2 className="mb-3 text-[15px] font-[650] text-foreground">当前生效 · 销售主线 SOP 流程图</h2>
        <SopFlowGraph nodes={assets.sop.nodes} />
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card className="p-4 space-y-2.5">
          <h3 className="text-[14px] font-[650] text-foreground">核心目标与合规边界</h3>
          {assets.goal.items.map((it) => (
            <div
              key={it.id}
              className="rounded-[var(--sa-radius-sm)] border border-[var(--sa-border-subtle)] bg-[var(--sa-surface-chrome)] p-3"
            >
              <div className="text-[12.5px] font-semibold text-card-foreground">{it.title}</div>
              <p className="mt-1 text-[12px] text-[var(--sa-ink-body)]">{it.content}</p>
            </div>
          ))}
        </Card>

        <Card className="p-4 space-y-2.5">
          <h3 className="text-[14px] font-[650] text-foreground">产品定价与高频口径</h3>
          {assets.product.items.map((it) => (
            <div
              key={it.id}
              className="rounded-[var(--sa-radius-sm)] border border-[var(--sa-border-subtle)] bg-[var(--sa-surface-chrome)] p-3"
            >
              <div className="text-[12.5px] font-semibold text-card-foreground">{it.title}</div>
              <p className="mt-1 text-[12px] text-[var(--sa-ink-body)]">{it.content}</p>
            </div>
          ))}
        </Card>
      </div>
    </div>
  );
}
