import * as React from "react";
import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import {
  ArrowLeft,
  Bot,
  Check,
  FolderOpen,
  MessageSquare,
  RotateCcw,
  Send,
  SlidersHorizontal,
  Sparkles,
} from "lucide-react";
import type { AgentSummary, AssetCollection, ConfirmQuestion, UploadFileItem } from "@/api/contracts";
import {
  AVATARS,
  DEMO_UPLOAD_PACK,
  EXAM_CASES_BASE,
  LIFECYCLE_STEPS,
  SHADOW_DAYS_DATA,
  STAGE_META,
  createInitialQuestions,
  type OnboardingStageKey,
} from "@/mocks/onboarding.mock";
import { Button, Dialog } from "@/components/ui";
import { cn } from "@/lib/utils";
import {
  AnalyzingCard,
  ConfirmTodoCard,
  ExamProgressCard,
  ExamResultCard,
  LiveConfigCard,
  LiveDoneCard,
  ProfileFormCard,
  ProfileSummaryCard,
  ShadowConfigCard,
  ShadowFinalCard,
  ShadowProgressCard,
  UploadPanelCard,
  type LiveConfig,
  type OnboardingProfile,
  type ShadowConfig,
} from "./OnboardingCards";
import { RightWorkbench, type RightMode } from "./RightWorkbench";

function BotTurn({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex items-start gap-2.5 animate-sa-in">
      <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-[var(--sa-shadow-xs)]">
        <Bot className="h-4 w-4" />
      </div>
      <div className="min-w-0 flex-1 space-y-2">{children}</div>
    </div>
  );
}

function BotBubble({ children }: { children: React.ReactNode }) {
  return (
    <div className="inline-block max-w-[680px] rounded-[13px] rounded-ss-[4px] border border-[var(--sa-border-subtle)] bg-[var(--sa-surface-subtle)] px-3.5 py-2.5 text-[13.5px] leading-relaxed text-[var(--sa-ink-body)]">
      {children}
    </div>
  );
}

export function OnboardingPage({
  assets,
  onEditAssetItem,
  onPublishAgent,
}: {
  assets: AssetCollection;
  onEditAssetItem: (assetKey: keyof AssetCollection, itemId: string, content: string) => void;
  onPublishAgent: (agent: AgentSummary) => void;
}) {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const isZlktPreset = searchParams.get("preset") === "zlkt";
  const initialStageParam = searchParams.get("stage") as OnboardingStageKey | null;

  const [stage, setStage] = useState<OnboardingStageKey>(() =>
    initialStageParam && STAGE_META.some((s) => s.key === initialStageParam)
      ? initialStageParam
      : isZlktPreset
      ? "confirm"
      : "profile"
  );
  const [profile, setProfile] = useState<OnboardingProfile | null>(() =>
    isZlktPreset || (initialStageParam && initialStageParam !== "profile")
      ? {
          name: "苏瑾 · 海外考证顾问",
          role: "初级会计课程销售顾问",
          industry: "教培",
          goals: ["新客首购转化", "售前咨询留资"],
          avatar: AVATARS[3].src,
        }
      : null
  );
  const [editingProfile, setEditingProfile] = useState(false);
  const [corpusFiles, setCorpusFiles] = useState<UploadFileItem[]>(() =>
    isZlktPreset ? DEMO_UPLOAD_PACK.corpus : []
  );
  const [docFiles, setDocFiles] = useState<UploadFileItem[]>(() =>
    isZlktPreset ? DEMO_UPLOAD_PACK.docs : []
  );
  const [archiveConnected, setArchiveConnected] = useState(isZlktPreset);
  const [analyzeProgress, setAnalyzeProgress] = useState(isZlktPreset ? 100 : 0);
  const [analyzeDone, setAnalyzeDone] = useState(isZlktPreset);
  const [questions, setQuestions] = useState<ConfirmQuestion[]>(createInitialQuestions);
  const [examProgress, setExamProgress] = useState(0);
  const [examDone, setExamDone] = useState(false);
  const [examPassed, setExamPassed] = useState(true);
  const [examForceFail, setExamForceFail] = useState(false);
  const [shadowConfig, setShadowConfig] = useState<ShadowConfig | null>(null);
  const [shadowDayIdx, setShadowDayIdx] = useState(0);
  const [shadowFinished, setShadowFinished] = useState(false);
  const [sampleFeedback, setSampleFeedback] = useState<Record<string, string>>({});
  const [liveConfig, setLiveConfig] = useState<LiveConfig | null>(null);
  const [liveEnabled, setLiveEnabled] = useState(false);
  const [customMsgs, setCustomMsgs] = useState<Array<{ id: string; role: "user" | "bot"; text: string }>>([]);

  const [rightMode, setRightMode] = useState<RightMode>(isZlktPreset ? "files" : null);
  const [focusedQuestionId, setFocusedQuestionId] = useState<string | null>(null);
  const [consoleOpen, setConsoleOpen] = useState(false);
  const [composerText, setComposerText] = useState("");
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [stage, analyzeDone, examDone, shadowDayIdx, shadowFinished, liveEnabled, customMsgs.length]);

  useEffect(() => {
    if (stage !== "analyzing" || analyzeDone) return;
    const t = setInterval(() => {
      setAnalyzeProgress((p) => {
        const next = Math.min(100, p + 18);
        if (next >= 100) setAnalyzeDone(true);
        return next;
      });
    }, 280);
    return () => clearInterval(t);
  }, [stage, analyzeDone]);

  useEffect(() => {
    if (stage !== "test" || examDone) return;
    const t = setInterval(() => {
      setExamProgress((p) => {
        const next = Math.min(100, p + 22);
        if (next >= 100) {
          const recLeft = questions.filter((q) => q.level === "recommended" && q.status === "pending").length;
          setExamPassed(!examForceFail && recLeft <= 1);
          setExamDone(true);
        }
        return next;
      });
    }, 240);
    return () => clearInterval(t);
  }, [stage, examDone, examForceFail, questions]);

  const pendingRequiredCount = useMemo(
    () => questions.filter((q) => q.level === "required" && q.status === "pending").length,
    [questions]
  );
  const pendingTotalCount = useMemo(
    () => questions.filter((q) => q.status === "pending").length,
    [questions]
  );
  const examCases = useMemo(() => {
    if (examPassed) return EXAM_CASES_BASE;
    return EXAM_CASES_BASE.map((c, i) =>
      i === 2
        ? { ...c, pass: false, score: 68, aiReply: "我们的课程质量很好，价格是公司统一规定的，您可以多对比看看。", note: "缺少试听钩子引导，建议补齐异议与回访口径后重考。" }
        : c
    );
  }, [examPassed]);

  const currentMeta = STAGE_META.find((s) => s.key === stage) || STAGE_META[0];
  const stageOrder: OnboardingStageKey[] = ["profile", "upload", "analyzing", "confirm", "test", "probation", "live"];
  const stageIdx = stageOrder.indexOf(stage);

  const handleConfirmQuestion = (qId: string, ans: string) => {
    setQuestions((prev) => prev.map((q) => (q.id === qId ? { ...q, status: "confirmed", answer: ans } : q)));
    if (qId === "q-validity") onEditAssetItem("product", "p3", ans);
    setExamForceFail(false);
  };

  const handleQuickConfirmLevel = (level: ConfirmQuestion["level"]) => {
    setQuestions((prev) =>
      prev.map((q) => (q.level === level && q.status === "pending" ? { ...q, status: "confirmed", answer: q.options[0] } : q))
    );
    if (level === "required") {
      const def = questions.find((q) => q.id === "q-validity")?.options[0];
      if (def) onEditAssetItem("product", "p3", def);
    }
    setExamForceFail(false);
  };

  const handleReset = () => {
    setStage("profile");
    setProfile(null);
    setEditingProfile(false);
    setCorpusFiles([]);
    setDocFiles([]);
    setArchiveConnected(false);
    setAnalyzeProgress(0);
    setAnalyzeDone(false);
    setQuestions(createInitialQuestions());
    setExamProgress(0);
    setExamDone(false);
    setShadowConfig(null);
    setShadowDayIdx(0);
    setShadowFinished(false);
    setLiveConfig(null);
    setLiveEnabled(false);
    setCustomMsgs([]);
    setRightMode(null);
  };

  const jumpTo = (target: OnboardingStageKey, forceFail = false) => {
    if (target === "profile") {
      handleReset();
      setConsoleOpen(false);
      return;
    }
    if (!profile) {
      setProfile({
        name: "小知 · 新客顾问",
        role: "初级会计课程销售顾问",
        industry: "教培",
        goals: ["新客首购转化", "售前咨询留资"],
        avatar: AVATARS[0].src,
      });
    }
    setCorpusFiles(DEMO_UPLOAD_PACK.corpus);
    setDocFiles(DEMO_UPLOAD_PACK.docs);
    setArchiveConnected(true);
    setAnalyzeProgress(target === "analyzing" ? 20 : 100);
    setAnalyzeDone(target !== "analyzing");
    if (["test", "probation", "live"].includes(target)) {
      setQuestions((prev) =>
        prev.map((q) =>
          q.level === "required" || (!forceFail && q.level === "recommended")
            ? { ...q, status: "confirmed", answer: q.options[0] }
            : q
        )
      );
      setExamProgress(100);
      setExamDone(true);
      setExamPassed(!forceFail);
      setExamForceFail(forceFail);
    }
    if (["probation", "live"].includes(target)) {
      setShadowConfig({ days: "3", channel: "企微 + WhatsApp 双渠道", reviewer: "林经理", silentOnly: true });
      setShadowDayIdx(target === "live" ? 2 : 0);
      setShadowFinished(target === "live");
    }
    setStage(target);
    setRightMode(target === "confirm" ? "files" : target === "test" ? "report" : null);
    setConsoleOpen(false);
  };

  const handleComposerSend = () => {
    const t = composerText.trim();
    if (!t) return;
    setComposerText("");
    let reply = "收到！可点击上方卡片推进流程，或点右上角「资产档案 / 展开试聊」实时验证效果。";
    if (/试聊|测试/.test(t)) {
      setRightMode("trial");
      reply = "已为你展开右侧「实时沙盒试聊」面板。";
    } else if (/资产|知识|SOP/.test(t)) {
      setRightMode("files");
      reply = "已为你展开右侧「数字人资产档案」面板。";
    }
    setCustomMsgs((prev) => [
      ...prev,
      { id: `u-${Date.now()}`, role: "user", text: t },
      { id: `b-${Date.now() + 1}`, role: "bot", text: reply },
    ]);
  };

  return (
    <div className="flex h-screen flex-col overflow-hidden bg-background">
      {/* Top Stepper Header */}
      <header className="sticky top-0 z-40 h-[var(--sa-topbar-height)] border-b border-[var(--sa-border-hairline)] bg-[var(--sa-surface-chrome)]">
        <div className="mx-auto flex h-full max-w-[1440px] items-center justify-between gap-3 px-4">
          <div className="flex items-center gap-2 min-w-0">
            <Button variant="ghost" size="sm" onClick={() => navigate("/agents?mock=1")}>
              <ArrowLeft className="h-4 w-4" />
              <span>返回</span>
            </Button>
            <img src="/assets/sales-agent-icon.svg" alt="Sales Agent" className="h-7 w-7 rounded-lg" />
            <div className="hidden sm:block leading-tight">
              <div className="text-[13.5px] font-[650] text-foreground">轻交付培养引导</div>
              <div className="text-[11px] text-muted-foreground">当前环节：{currentMeta.label}</div>
            </div>
          </div>

          <nav className="hidden md:flex items-center gap-1.5">
            {LIFECYCLE_STEPS.map((st, i) => {
              const done = st.index < currentMeta.stepIndex || (stage === "live" && liveEnabled);
              const active = st.index === currentMeta.stepIndex;
              return (
                <React.Fragment key={st.index}>
                  <div className={cn("flex items-center gap-1.5 rounded-full px-3 py-1 text-[12px]", active ? "bg-accent font-semibold text-primary" : done ? "font-medium text-[var(--sa-success-fg)]" : "text-muted-foreground")}>
                    <span className={cn("flex h-4.5 w-4.5 items-center justify-center rounded-full text-[10.5px] font-semibold", active ? "bg-primary text-primary-foreground" : done ? "border border-[var(--sa-success-border)] bg-[var(--sa-success-bg)] text-[var(--sa-success-fg)]" : "bg-muted text-muted-foreground")}>
                      {done ? <Check className="h-3 w-3" /> : st.index + 1}
                    </span>
                    <span>{st.title}</span>
                  </div>
                  {i < LIFECYCLE_STEPS.length - 1 && <span className="h-[1px] w-4 bg-border" />}
                </React.Fragment>
              );
            })}
          </nav>

          <div className="flex items-center gap-2">
            {stageIdx >= 3 && (
              <>
                <Button variant={rightMode === "files" ? "secondary" : "outline"} size="sm" onClick={() => setRightMode(rightMode === "files" ? null : "files")}>
                  <FolderOpen className="h-3.5 w-3.5" />
                  <span>资产档案</span>
                  {pendingTotalCount > 0 && (
                    <span className={cn("rounded-full px-1.5 py-0.2 text-[10.5px] font-semibold", pendingRequiredCount > 0 ? "bg-[var(--sa-danger-bg)] text-[var(--sa-danger-fg)]" : "bg-[var(--sa-warning-bg)] text-[var(--sa-warning-fg)]")}>
                      {pendingTotalCount}
                    </span>
                  )}
                </Button>
                <Button variant={rightMode === "trial" ? "secondary" : "outline"} size="sm" onClick={() => setRightMode(rightMode === "trial" ? null : "trial")}>
                  <MessageSquare className="h-3.5 w-3.5" />
                  <span>{rightMode === "trial" ? "收起试聊" : "展开试聊"}</span>
                </Button>
              </>
            )}
            <Button variant="ghost" size="sm" onClick={() => setConsoleOpen(true)}>
              <SlidersHorizontal className="h-3.5 w-3.5" />
              <span className="hidden lg:inline">演示控制台</span>
            </Button>
            <Button variant="ghost" size="icon" onClick={handleReset} title="重置演示">
              <RotateCcw className="h-3.5 w-3.5" />
            </Button>
          </div>
        </div>
      </header>

      {/* Main Split Body */}
      <main className="mx-auto flex min-h-0 w-full max-w-[1440px] flex-1 gap-3 p-3">
        <section className={cn("flex min-h-0 flex-1 flex-col overflow-hidden rounded-[var(--sa-radius-md)] border border-border bg-card shadow-[var(--sa-shadow-shell)]", rightMode ? "xl:w-[54%] xl:flex-none" : "w-full")}>
          <div className="flex-1 overflow-y-auto px-4 py-5 sm:px-6">
            <div className="mx-auto max-w-[820px] space-y-5">
              <BotTurn>
                <BotBubble>
                  你好！我是你的<b>轻交付引导助手</b>。接下来我会陪你分 4 步把销售数字人培养上岗：
                  <b> 建立档案 → 资料学习与核对 → 转正考试与影子观察 → 正式上岗</b>。
                </BotBubble>
                {!profile || editingProfile ? (
                  <ProfileFormCard
                    initialProfile={profile}
                    onSubmit={(p) => {
                      setProfile(p);
                      setEditingProfile(false);
                      if (stage === "profile") setStage("upload");
                    }}
                  />
                ) : (
                  <ProfileSummaryCard profile={profile} onEdit={() => setEditingProfile(true)} />
                )}
              </BotTurn>

              {stageIdx >= 1 && (
                <BotTurn>
                  <BotBubble>
                    档案建好啦！请上传<b>头部销售语料</b>和<b>业务文档</b>，或点击「一键导入之了课堂演示包」立即体验完整抽取链路。
                  </BotBubble>
                  {stage === "upload" ? (
                    <UploadPanelCard
                      corpusFiles={corpusFiles}
                      docFiles={docFiles}
                      archiveConnected={archiveConnected}
                      onAddCorpus={(item) => setCorpusFiles((p) => [...p, item])}
                      onRemoveCorpus={(id) => setCorpusFiles((p) => p.filter((x) => x.id !== id))}
                      onToggleArchive={() => setArchiveConnected((v) => !v)}
                      onAddDoc={(item) => setDocFiles((p) => [...p, item])}
                      onRemoveDoc={(id) => setDocFiles((p) => p.filter((x) => x.id !== id))}
                      onLoadDemoPack={() => {
                        setCorpusFiles(DEMO_UPLOAD_PACK.corpus);
                        setDocFiles(DEMO_UPLOAD_PACK.docs);
                        setArchiveConnected(true);
                      }}
                      onStartAnalyze={() => {
                        setStage("analyzing");
                        setAnalyzeProgress(14);
                        setAnalyzeDone(false);
                      }}
                      onCompleteQuiz={(ans) => {
                        setDocFiles((p) => [
                          ...p,
                          { id: "quiz", name: "AI 问答梳理_业务摘要.md", size: "4 KB", count: `已整理 ${Object.keys(ans).length} 项核心规则`, status: "ready" },
                        ]);
                        setStage("analyzing");
                        setAnalyzeProgress(20);
                        setAnalyzeDone(false);
                      }}
                    />
                  ) : (
                    <div className="rounded-[var(--sa-radius-sm)] border border-[var(--sa-border-subtle)] bg-[var(--sa-surface-chrome)] px-3.5 py-2.5 text-[12.5px] text-[var(--sa-ink-secondary)]">
                      ✓ 已提交 {corpusFiles.length} 份销售语料{archiveConnected ? "（含企微会话存档）" : ""} + {docFiles.length} 份业务文档
                    </div>
                  )}
                </BotTurn>
              )}

              {stageIdx >= 2 && (
                <BotTurn>
                  <AnalyzingCard
                    progress={analyzeProgress}
                    done={analyzeDone}
                    onEnterConfirm={() => {
                      setStage("confirm");
                      setRightMode("files");
                    }}
                  />
                </BotTurn>
              )}

              {stageIdx >= 3 && (
                <BotTurn>
                  <BotBubble>
                    6 类业务资产已抽取完成！其中 <b>3 项影响报价与红线的关键口径</b> 需要你亲自拍板。点击任意一条，右侧将自动定位到对应资产档案。
                  </BotBubble>
                  <ConfirmTodoCard
                    questions={questions}
                    onOpenQuestion={(id) => {
                      setFocusedQuestionId(id);
                      setRightMode("files");
                    }}
                    onQuickConfirmLevel={handleQuickConfirmLevel}
                    onSkipOptional={() =>
                      setQuestions((prev) =>
                        prev.map((q) => (q.level === "optional" && q.status === "pending" ? { ...q, status: "skipped", answer: q.options[0] } : q))
                      )
                    }
                    onOpenFiles={() => setRightMode("files")}
                    onOpenTrial={() => setRightMode("trial")}
                    onEnterExam={() => {
                      setStage("test");
                      setExamProgress(16);
                      setExamDone(false);
                      setExamForceFail(false);
                    }}
                  />
                </BotTurn>
              )}

              {stageIdx >= 4 && (
                <BotTurn>
                  {!examDone ? (
                    <ExamProgressCard progress={examProgress} />
                  ) : (
                    <ExamResultCard
                      passed={examPassed}
                      examCases={examCases}
                      pendingFixCount={pendingTotalCount}
                      onDrillFix={() => {
                        const first = questions.find((q) => q.status === "pending");
                        if (first) setFocusedQuestionId(first.id);
                        setRightMode("files");
                      }}
                      onOpenReport={() => setRightMode("report")}
                      onRetryExam={() => {
                        setExamProgress(16);
                        setExamDone(false);
                        setExamForceFail(false);
                      }}
                      onUploadMore={() => setStage("upload")}
                      onGoProbation={() => setStage("probation")}
                      onGoLiveDirect={() => setStage("live")}
                    />
                  )}
                </BotTurn>
              )}

              {stageIdx >= 5 && (
                <BotTurn>
                  <BotBubble>
                    欢迎进入<b>模拟上岗（影子模式）</b>！数字人将在后台静默旁听真实客户消息并生成草稿，达标后即可进入正式上岗配置。
                  </BotBubble>
                  {!shadowConfig ? (
                    <ShadowConfigCard
                      initialConfig={shadowConfig}
                      onSaveAndStart={(cfg) => {
                        setShadowConfig(cfg);
                        setShadowDayIdx(0);
                        setShadowFinished(false);
                      }}
                    />
                  ) : !shadowFinished ? (
                    <ShadowProgressCard
                      dayData={SHADOW_DAYS_DATA[shadowDayIdx]}
                      dayIndex={shadowDayIdx}
                      totalDays={SHADOW_DAYS_DATA.length}
                      sampleFeedback={sampleFeedback}
                      onFeedbackSample={(id, status, note) => {
                        setSampleFeedback((p) => ({ ...p, [id]: status }));
                        if (status === "revised") {
                          setCustomMsgs((p) => [...p, { id: `rev-${Date.now()}`, role: "bot", text: `已记录纠偏意见「${note}」，次日影子草稿立即可见改善。` }]);
                        }
                      }}
                      onNextDay={() => setShadowDayIdx((i) => Math.min(SHADOW_DAYS_DATA.length - 1, i + 1))}
                      onFinishEarly={() => setShadowFinished(true)}
                    />
                  ) : (
                    <ShadowFinalCard
                      onContinueObservation={() => {
                        setShadowFinished(false);
                        setShadowDayIdx(SHADOW_DAYS_DATA.length - 1);
                      }}
                      onProceedLive={() => setStage("live")}
                    />
                  )}
                </BotTurn>
              )}

              {stageIdx >= 6 && (
                <BotTurn>
                  <BotBubble>最后一步：完成<b>正式上岗配置</b>，确认后数字人将同步加入「数字人团队」。</BotBubble>
                  {!liveEnabled || !liveConfig ? (
                    <LiveConfigCard
                      initialLive={liveConfig}
                      onEnableLive={(cfg) => {
                        setLiveConfig(cfg);
                        setLiveEnabled(true);
                        const p = profile || { name: "小知 · 新客顾问", role: "销售顾问", industry: "教培", goals: ["新客首购转化"], avatar: AVATARS[0].src };
                        onPublishAgent({
                          id: `ag-${Date.now()}`,
                          name: p.name,
                          role: p.role,
                          industry: p.industry,
                          avatar: p.avatar,
                          stage: "正式上岗",
                          stageTone: "success",
                          sendMode: cfg.sendMode === "hybrid" ? "智能分级发送" : "先审后发",
                          accountsCount: cfg.accounts.length,
                          todaySessions: 0,
                          adoptionRate: "92.4%",
                          sopRate: "95.8%",
                          goals: p.goals,
                          version: "v1.0-prod",
                          updatedAt: "刚刚",
                        });
                      }}
                    />
                  ) : (
                    <LiveDoneCard
                      profile={profile || { name: "小知 · 新客顾问", role: "销售顾问", industry: "教培", goals: [], avatar: AVATARS[0].src }}
                      liveConfig={liveConfig}
                      onOpenTrial={() => setRightMode("trial")}
                      onBackAgents={() => navigate("/agents?mock=1")}
                    />
                  )}
                </BotTurn>
              )}

              {customMsgs.map((m) =>
                m.role === "user" ? (
                  <div key={m.id} className="flex justify-end animate-sa-in">
                    <div className="max-w-[78%] rounded-[13px] rounded-se-[4px] bg-primary px-3.5 py-2 text-[13.5px] text-primary-foreground">
                      {m.text}
                    </div>
                  </div>
                ) : (
                  <BotTurn key={m.id}>
                    <BotBubble>{m.text}</BotBubble>
                  </BotTurn>
                )
              )}
              <div ref={endRef} className="h-2" />
            </div>
          </div>

          <div className="border-t border-[var(--sa-border-hairline)] bg-[var(--sa-surface-chrome)] px-4 py-3">
            <div className="mx-auto flex max-w-[820px] items-end gap-2.5 rounded-[var(--sa-radius-md)] border border-input bg-card px-3 py-2 focus-within:border-ring focus-within:shadow-[var(--sa-ring-focus)]">
              <textarea
                rows={1}
                value={composerText}
                onChange={(e) => setComposerText(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    handleComposerSend();
                  }
                }}
                placeholder="可直接向轻交付助手提问，例如：「打开资产档案」「展开试聊」…"
                className="max-h-24 min-h-[24px] flex-1 resize-none border-0 bg-transparent text-[13.5px] text-card-foreground placeholder:text-[var(--sa-ink-placeholder)] outline-none"
              />
              <Button variant="primary" size="icon" onClick={handleComposerSend} disabled={!composerText.trim()}>
                <Send className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </section>

        {/* Desktop Split Right Workbench (>= 1280px xl) */}
        {rightMode && (
          <div className="hidden xl:block xl:w-[46%] xl:flex-none min-h-0">
            <RightWorkbench
              mode={rightMode}
              onClose={() => setRightMode(null)}
              onSwitchMode={setRightMode}
              assets={assets}
              questions={questions}
              focusedQuestionId={focusedQuestionId}
              onConfirmQuestion={handleConfirmQuestion}
              onEditAssetItem={onEditAssetItem}
              examCases={examCases}
              agentName={profile?.name || "小知 · 新客顾问"}
            />
          </div>
        )}
      </main>

      {/* 1280px 以下小屏自动降级为右侧弹层抽屉 */}
      {rightMode && (
        <div className="fixed inset-0 z-50 flex justify-end bg-foreground/25 p-3 backdrop-blur-[2px] xl:hidden">
          <div className="h-full w-full max-w-[560px]">
            <RightWorkbench
              mode={rightMode}
              onClose={() => setRightMode(null)}
              onSwitchMode={setRightMode}
              assets={assets}
              questions={questions}
              focusedQuestionId={focusedQuestionId}
              onConfirmQuestion={handleConfirmQuestion}
              onEditAssetItem={onEditAssetItem}
              examCases={examCases}
              agentName={profile?.name || "小知 · 新客顾问"}
            />
          </div>
        </div>
      )}

      <Dialog open={consoleOpen} onClose={() => setConsoleOpen(false)} title="演示控制台 · 快捷切换阶段" subtitle="评审时一键直达 7 个轻交付环节或切换考试分支">
        <div className="space-y-4">
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {STAGE_META.map((s) => (
              <Button key={s.key} variant={stage === s.key ? "secondary" : "outline"} size="sm" onClick={() => jumpTo(s.key)} className="justify-start">
                <Sparkles className="h-3.5 w-3.5 text-primary" />
                <span>{s.label}</span>
              </Button>
            ))}
          </div>
          <div className="flex flex-wrap gap-2 border-t border-[var(--sa-border-hairline)] pt-3">
            <Button variant="destructive" size="sm" onClick={() => jumpTo("test", true)}>演示「转正考试未通过」</Button>
            <Button variant="secondary" size="sm" onClick={() => jumpTo("test", false)}>演示「转正考试通过」</Button>
          </div>
        </div>
      </Dialog>
    </div>
  );
}
