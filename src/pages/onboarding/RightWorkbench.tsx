import { useState } from "react";
import {
  AlertTriangle,
  Award,
  BookOpen,
  Check,
  CheckCircle2,
  FileText,
  MessageSquare,
  PencilLine,
  Send,
  ShieldAlert,
  Sparkles,
  X,
} from "lucide-react";
import type { AssetCollection, AssetItem, ConfirmQuestion, ExamCase, SopNode } from "@/api/contracts";
import { TRIAL_PRESETS } from "@/mocks/onboarding.mock";
import { Badge, Button, Chip, Dialog, Input, Tabs, Textarea } from "@/components/ui";
import { SopFlowGraph } from "@/components/charts/VisualCharts";
import { cn } from "@/lib/utils";

const ASSET_TABS: Array<{ key: "all" | keyof AssetCollection; label: string }> = [
  { key: "all", label: "全部" },
  { key: "goal", label: "目标与边界" },
  { key: "product", label: "产品与定价" },
  { key: "knowledge", label: "知识 Q&A" },
  { key: "profiles", label: "客户画像" },
  { key: "sop", label: "销售主线 SOP" },
  { key: "objection", label: "异议应对" },
];

export type RightMode = "files" | "trial" | "report" | null;

export function RightWorkbench({
  mode,
  onClose,
  onSwitchMode,
  assets,
  questions,
  focusedQuestionId,
  onConfirmQuestion,
  onEditAssetItem,
  examCases,
  agentName,
}: {
  mode: RightMode;
  onClose: () => void;
  onSwitchMode: (m: RightMode) => void;
  assets: AssetCollection;
  questions: ConfirmQuestion[];
  focusedQuestionId: string | null;
  onConfirmQuestion: (id: string, ans: string) => void;
  onEditAssetItem: (assetKey: keyof AssetCollection, itemId: string, content: string) => void;
  examCases: ExamCase[];
  agentName: string;
}) {
  const [filesTab, setFilesTab] = useState("pending");
  const [assetCat, setAssetCat] = useState<"all" | keyof AssetCollection>("all");
  const [customAnswers, setCustomAnswers] = useState<Record<string, string>>({});
  const [selectedOptions, setSelectedOptions] = useState<Record<string, string>>({});
  const [editingItem, setEditingItem] = useState<{ assetKey: keyof AssetCollection; item: AssetItem } | null>(null);
  const [editDraft, setEditDraft] = useState("");
  const [activeSopNode, setActiveSopNode] = useState<SopNode | null>(null);

  const [trialInput, setTrialInput] = useState("");
  const [trialMsgs, setTrialMsgs] = useState<
    Array<{ id: string; role: "bot" | "user"; text: string; meta?: string; handoff?: boolean }>
  >([
    {
      id: "tm-0",
      role: "bot",
      text: `你好！我是刚完成培训的「${agentName}」。你可以点下方快捷场景或直接发消息，测试我按当前已确认口径回复的效果。`,
      meta: "沙盒试聊已就绪 · 实时读取最新资产",
    },
  ]);

  if (!mode) return null;

  const pendingQuestions = questions.filter((q) => q.status === "pending");
  const filteredQuestions =
    assetCat === "all" ? questions : questions.filter((q) => q.assetKey === assetCat);
  const visiblePending = filteredQuestions.filter((q) => q.status === "pending");
  const visibleResolved = filteredQuestions.filter((q) => q.status !== "pending");

  const sendTrial = (raw?: string) => {
    const text = (raw ?? trialInput).trim();
    if (!text) return;
    const validityAns =
      questions.find((q) => q.id === "q-validity")?.answer ||
      "当年考季未通过免费重读 1 年（共 2 年有效期）";

    let reply = {
      text: `收到您的问题「${text}」。按当前已确认口径：${validityAns}。方便了解下您平时是在职还是全职备考吗？`,
      meta: "命中主线 SOP-02 · 实时读取已确认资产",
      handoff: false,
    };
    if (/退费|退款|包过|投诉|发票/.test(text)) {
      reply = {
        text: "同学您好，正规考试咱们严格遵守规定不做“包过”承诺。关于退费协议、开票或订单核验，我已为您自动标记并转接人工班主任一对一处理。",
        meta: "命中红线护栏 · 已触发自动转人工",
        handoff: true,
      };
    } else if (/多少钱|价格|报价|费用|贵|几百/.test(text)) {
      reply = {
        text: `同学你好！目前「在职高效通关班」¥980，「VIP 无忧班」早鸟价 ¥1,380（${validityAns}）。您目前是零基础还是之前接触过财会呢？我帮您看哪个班更划算～`,
        meta: "命中异议应对 O1/O2 · SOP-04 报价引导",
        handoff: false,
      };
    } else if (/零基础|上班|没时间|一小时|1小时|来得及/.test(text)) {
      reply = {
        text: "完全来得及！每年超 60% 拿证学员都是非专业零基础。针对上班族有「90 天在职打卡计划」，每天抽 1 小时就能稳稳跟完。",
        meta: "命中知识 Q&A K1/K2 · SOP-03 方案匹配",
        handoff: false,
      };
    }

    setTrialMsgs((prev) => [
      ...prev,
      { id: `tu-${Date.now()}`, role: "user", text },
      { id: `tb-${Date.now() + 1}`, role: "bot", ...reply },
    ]);
    setTrialInput("");
  };

  return (
    <aside className="flex h-full flex-col overflow-hidden rounded-[var(--sa-radius-md)] border border-border bg-card shadow-[var(--sa-shadow-card)] animate-sa-in">
      <div className="flex items-center justify-between gap-2 border-b border-[var(--sa-border-hairline)] bg-[var(--sa-surface-chrome)] px-4 py-3">
        <div className="flex items-center gap-2 min-w-0">
          {mode === "files" && <BookOpen className="h-4 w-4 text-primary" />}
          {mode === "trial" && <MessageSquare className="h-4 w-4 text-primary" />}
          {mode === "report" && <Award className="h-4 w-4 text-primary" />}
          <div className="min-w-0">
            <h3 className="truncate text-[13.5px] font-[650] text-foreground">
              {mode === "files" ? "数字人资产档案与核对台" : mode === "trial" ? "实时沙盒试聊" : "转正考试 · 4 题实录"}
            </h3>
            <p className="truncate text-[11px] text-muted-foreground">
              {mode === "files" ? "右侧修改与确认后，左侧进度与试聊实时生效" : mode === "trial" ? "实时同步最新已确认规则" : "含客户原话、AI 回复与评分依据"}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-1 shrink-0">
          {mode !== "files" && <Button variant="ghost" size="xs" onClick={() => onSwitchMode("files")}>切到资产</Button>}
          {mode !== "trial" && <Button variant="ghost" size="xs" onClick={() => onSwitchMode("trial")}>切到试聊</Button>}
          <Button variant="ghost" size="icon" onClick={onClose} aria-label="关闭右侧面板">
            <X className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {mode === "files" && (
        <>
          <div className="space-y-2.5 border-b border-[var(--sa-border-hairline)] bg-card px-4 py-2.5">
            <div className="flex items-center justify-between gap-2">
              <Tabs
                value={filesTab}
                onChange={setFilesTab}
                items={[
                  { value: "pending", label: "待解答核对", count: pendingQuestions.length },
                  { value: "library", label: "已入库资产", count: 6 },
                ]}
              />
              <span className="text-[11px] text-muted-foreground">支持在线编辑</span>
            </div>
            <div className="flex gap-1.5 overflow-x-auto pb-0.5">
              {ASSET_TABS.map((t) => (
                <button
                  key={t.key}
                  type="button"
                  onClick={() => setAssetCat(t.key)}
                  className={cn(
                    "shrink-0 rounded-full px-2.5 py-1 text-[11.5px] transition",
                    assetCat === t.key
                      ? "bg-[var(--sa-brand-navy)] font-medium text-[var(--sa-on-brand)]"
                      : "bg-[var(--sa-surface-subtle)] text-[var(--sa-ink-secondary)] hover:bg-accent"
                  )}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-3">
            {filesTab === "pending" ? (
              <>
                {visiblePending.length === 0 ? (
                  <div className="rounded-[var(--sa-radius-sm)] border border-[var(--sa-success-border)] bg-[var(--sa-success-bg)]/40 p-5 text-center">
                    <CheckCircle2 className="mx-auto h-7 w-7 text-[var(--sa-success-fg)]" />
                    <div className="mt-2 text-[13.5px] font-semibold text-foreground">当前分类下没有待解答项</div>
                  </div>
                ) : (
                  visiblePending.map((q) => {
                    const chosen = selectedOptions[q.id] ?? q.options[0];
                    const custom = customAnswers[q.id] || "";
                    const isFocused = focusedQuestionId === q.id;
                    return (
                      <div
                        key={q.id}
                        className={cn(
                          "rounded-[var(--sa-radius-sm)] border p-3.5 transition-all",
                          isFocused ? "border-primary bg-accent/30 shadow-[var(--sa-ring-focus)]" : "border-border bg-card"
                        )}
                      >
                        <div className="flex flex-wrap items-center gap-1.5">
                          <Badge tone={q.level === "required" ? "danger" : q.level === "recommended" ? "warning" : "neutral"}>
                            {q.levelLabel}
                          </Badge>
                          <Badge tone="brand">{q.assetName}</Badge>
                        </div>
                        <h4 className="mt-2 text-[13px] font-semibold text-foreground">{q.title}</h4>
                        <p className="mt-1 text-[11.5px] leading-relaxed text-muted-foreground">依据：{q.evidence}</p>
                        <div className="mt-2.5 space-y-1.5">
                          {q.options.map((opt) => {
                            const active = !custom && chosen === opt;
                            return (
                              <button
                                key={opt}
                                type="button"
                                onClick={() => {
                                  setSelectedOptions((p) => ({ ...p, [q.id]: opt }));
                                  setCustomAnswers((p) => ({ ...p, [q.id]: "" }));
                                }}
                                className={cn(
                                  "flex w-full items-start gap-2 rounded-[var(--sa-radius-xs)] border px-2.5 py-2 text-start text-[12px] transition",
                                  active ? "border-primary bg-accent/70 font-medium text-foreground" : "border-[var(--sa-border-subtle)] bg-[var(--sa-surface-chrome)] text-[var(--sa-ink-body)]"
                                )}
                              >
                                <span className={cn("mt-0.5 flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded-full border", active ? "border-primary bg-primary" : "border-[var(--sa-border-strong)] bg-card")}>
                                  {active && <span className="h-1.5 w-1.5 rounded-full bg-primary-foreground" />}
                                </span>
                                <span>{opt}</span>
                              </button>
                            );
                          })}
                        </div>
                        <div className="mt-2.5 flex gap-2">
                          <Input
                            value={custom}
                            onChange={(e) => setCustomAnswers((p) => ({ ...p, [q.id]: e.target.value }))}
                            placeholder="或输入你的自定义口径…"
                            className="h-8 text-[12px]"
                          />
                          <Button variant="primary" size="sm" onClick={() => onConfirmQuestion(q.id, custom.trim() || chosen)}>
                            <Check className="h-3.5 w-3.5" />
                            <span>确认入库</span>
                          </Button>
                        </div>
                      </div>
                    );
                  })
                )}

                {visibleResolved.length > 0 && (
                  <div className="pt-2 space-y-1.5">
                    <div className="text-[11.5px] font-semibold text-muted-foreground">已处理项（{visibleResolved.length}）</div>
                    {visibleResolved.map((q) => (
                      <div key={q.id} className="rounded-[var(--sa-radius-xs)] border border-[var(--sa-success-border)] bg-[var(--sa-success-bg)]/30 px-3 py-2 text-[12px]">
                        <div className="font-medium text-card-foreground">{q.title}</div>
                        <div className="mt-0.5 text-[11.5px] text-[var(--sa-success-fg)]">最终口径：{q.answer || "沿用系统默认推荐口径"}</div>
                      </div>
                    ))}
                  </div>
                )}
              </>
            ) : (
              <div className="space-y-4">
                {(Object.keys(assets) as Array<keyof AssetCollection>)
                  .filter((k) => assetCat === "all" || k === assetCat)
                  .map((k) => {
                    const asset = assets[k];
                    return (
                      <section key={k} className="rounded-[var(--sa-radius-sm)] border border-border bg-[var(--sa-surface-chrome)] p-3.5">
                        <div className="flex items-center justify-between gap-2">
                          <div>
                            <h4 className="text-[13px] font-[650] text-foreground">{asset.title}</h4>
                            <p className="text-[11.5px] text-muted-foreground">{asset.summary}</p>
                          </div>
                          <Badge tone="brand">
                            {"nodes" in asset ? `${asset.nodes.length} 阶段` : `${asset.items.length} 条`}
                          </Badge>
                        </div>

                        {"nodes" in asset ? (
                          <div className="mt-3">
                            <SopFlowGraph nodes={asset.nodes} onSelectNode={setActiveSopNode} />
                          </div>
                        ) : (
                          <div className="mt-3 space-y-2">
                            {asset.items.map((item) => {
                              const isQA = k === "knowledge" || k === "objection";
                              const isObj = k === "objection";
                              return (
                                <div key={item.id} className={cn("rounded-[10px] border bg-card p-3", item.conflict ? "border-[var(--sa-warning-border)] bg-[var(--sa-warning-bg)]/30" : "border-border")}>
                                  <div className="flex items-start justify-between gap-2">
                                    <div className="flex items-start gap-2 min-w-0">
                                      {isQA ? (
                                        <span className={cn("mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-[5px] text-[10px] font-bold text-[var(--sa-on-brand)]", isObj ? "bg-[var(--sa-warning-fg)]" : "bg-[var(--sa-brand-navy)]")}>
                                          {isObj ? "异" : "Q"}
                                        </span>
                                      ) : (
                                        <FileText className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" />
                                      )}
                                      <span className="text-[12.5px] font-semibold text-foreground">{item.title}</span>
                                      {item.conflict && <Badge tone="warning">待确认冲突</Badge>}
                                    </div>
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setEditingItem({ assetKey: k, item });
                                        setEditDraft(item.content);
                                      }}
                                      className="inline-flex shrink-0 items-center gap-1 text-[11px] text-primary hover:underline"
                                    >
                                      <PencilLine className="h-3 w-3" />
                                      <span>编辑</span>
                                    </button>
                                  </div>
                                  <div className="mt-2 flex items-start gap-2">
                                    {isQA && (
                                      <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-[5px] border border-[var(--sa-border-strong)] bg-card text-[10px] font-bold text-primary">
                                        A
                                      </span>
                                    )}
                                    <p className="text-[12px] leading-relaxed text-[var(--sa-ink-body)]">{item.content}</p>
                                  </div>
                                  <div className={cn("mt-2 text-[11px] text-muted-foreground", isQA && "ps-7")}>
                                    依据来源：{item.source}
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </section>
                    );
                  })}
              </div>
            )}
          </div>
        </>
      )}

      {mode === "trial" && (
        <>
          <div className="flex-1 overflow-y-auto sa-chat-wallpaper p-4 space-y-3">
            {trialMsgs.map((m) => (
              <div key={m.id} className={cn("flex flex-col", m.role === "user" ? "items-end" : "items-start")}>
                <div
                  className={cn(
                    "max-w-[88%] rounded-[13px] px-3.5 py-2.5 text-[12.5px] leading-relaxed",
                    m.role === "user"
                      ? "rounded-se-[4px] bg-primary text-primary-foreground"
                      : m.handoff
                      ? "rounded-ss-[4px] border border-[var(--sa-danger-border)] bg-[var(--sa-danger-bg)] text-foreground"
                      : "rounded-ss-[4px] border border-border bg-card text-[var(--sa-ink-body)] shadow-[var(--sa-shadow-xs)]"
                  )}
                >
                  {m.handoff && (
                    <div className="mb-1 flex items-center gap-1 text-[11.5px] font-semibold text-[var(--sa-danger-fg)]">
                      <ShieldAlert className="h-3.5 w-3.5" />
                      <span>已拦截高风险话题 · 自动转接人工</span>
                    </div>
                  )}
                  <div>{m.text}</div>
                </div>
                {m.meta && <span className="mt-1 px-1 text-[10.5px] text-muted-foreground">{m.meta}</span>}
              </div>
            ))}
          </div>
          <div className="border-t border-[var(--sa-border-hairline)] bg-[var(--sa-surface-chrome)] p-3 space-y-2.5">
            <div className="flex flex-wrap gap-1.5">
              {TRIAL_PRESETS.map((p) => (
                <Chip key={p.id} onClick={() => sendTrial(p.prompt)} className="px-2.5 py-1 text-[11.5px]">
                  <Sparkles className="h-3 w-3 text-primary" />
                  <span>{p.label}</span>
                </Chip>
              ))}
            </div>
            <div className="flex gap-2">
              <Input
                value={trialInput}
                onChange={(e) => setTrialInput(e.target.value)}
                placeholder="模拟客户发问，实时测试数字人回复…"
                onKeyDown={(e) => e.key === "Enter" && sendTrial()}
              />
              <Button variant="primary" size="md" onClick={() => sendTrial()}>
                <Send className="h-3.5 w-3.5" />
              </Button>
            </div>
          </div>
        </>
      )}

      {mode === "report" && (
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {examCases.map((c, i) => (
            <div key={c.id} className="rounded-[var(--sa-radius-sm)] border border-border bg-[var(--sa-surface-chrome)] p-3.5">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="flex h-5 w-5 items-center justify-center rounded-full bg-accent text-[11px] font-bold text-primary">{i + 1}</span>
                  <span className="text-[13px] font-semibold text-foreground">{c.dimension}</span>
                </div>
                <Badge tone={c.pass ? "success" : "danger"}>{c.score} 分 · {c.pass ? "通过" : "未达标"}</Badge>
              </div>
              <p className="mt-1 text-[11.5px] text-muted-foreground">考察场景：{c.scenario}</p>
              <div className="mt-2.5 rounded-[var(--sa-radius-xs)] border border-[var(--sa-border-hairline)] bg-card p-2.5 text-[12px]">
                <span className="font-semibold text-muted-foreground">模拟客户：</span>{c.customerMsg}
              </div>
              <div className="mt-1.5 rounded-[var(--sa-radius-xs)] border border-[var(--sa-brand-soft-border)] bg-accent/45 p-2.5 text-[12px] text-card-foreground">
                <span className="font-semibold text-primary">数字人回复：</span>{c.aiReply}
              </div>
              <div className="mt-2 flex items-start gap-1.5 text-[11.5px] text-[var(--sa-ink-secondary)]">
                {c.pass ? <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--sa-success-fg)]" /> : <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--sa-danger-fg)]" />}
                <span>评审意见：{c.note}</span>
              </div>
            </div>
          ))}
        </div>
      )}

      <Dialog open={!!activeSopNode} onClose={() => setActiveSopNode(null)} title={activeSopNode ? `阶段 ${activeSopNode.step} · ${activeSopNode.name}` : ""} subtitle="销售主线 SOP 节点规范">
        {activeSopNode && (
          <div className="space-y-3 text-[13px]">
            <div><div className="text-[11.5px] font-semibold text-muted-foreground">触发时机</div><p className="mt-0.5">{activeSopNode.trigger}</p></div>
            <div><div className="text-[11.5px] font-semibold text-muted-foreground">核心动作</div><p className="mt-0.5">{activeSopNode.action}</p></div>
            <div><div className="text-[11.5px] font-semibold text-muted-foreground">推进完成标准</div><p className="mt-0.5">{activeSopNode.exit}</p></div>
            <div className="rounded-[var(--sa-radius-xs)] border border-[var(--sa-danger-border)] bg-[var(--sa-danger-bg)]/50 p-2.5">
              <div className="text-[11.5px] font-semibold text-[var(--sa-danger-fg)]">合规防线</div>
              <p className="mt-0.5 text-[12.5px]">{activeSopNode.guardrail}</p>
            </div>
          </div>
        )}
      </Dialog>

      <Dialog
        open={!!editingItem}
        onClose={() => setEditingItem(null)}
        title={editingItem ? `编辑条目 · ${editingItem.item.title}` : ""}
        footer={
          <>
            <Button variant="outline" size="sm" onClick={() => setEditingItem(null)}>取消</Button>
            <Button variant="primary" size="sm" onClick={() => { if (editingItem && editDraft.trim()) onEditAssetItem(editingItem.assetKey, editingItem.item.id, editDraft.trim()); setEditingItem(null); }}>
              保存修改
            </Button>
          </>
        }
      >
        <Textarea rows={5} value={editDraft} onChange={(e) => setEditDraft(e.target.value)} />
      </Dialog>
    </aside>
  );
}
