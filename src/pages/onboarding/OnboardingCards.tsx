import * as React from "react";
import { useRef, useState } from "react";
import {
  AlertTriangle,
  ArrowRight,
  Check,
  CheckCircle2,
  CircleHelp,
  ClipboardCheck,
  Clock,
  Eye,
  FileSearch,
  FileText,
  FolderUp,
  Link2,
  Loader2,
  MessageSquare,
  PencilLine,
  Radio,
  RefreshCw,
  Rocket,
  ShieldCheck,
  Sparkles,
  ThumbsUp,
  Trash2,
  Upload,
  UserRoundPlus,
  Wand2,
} from "lucide-react";
import type { ConfirmQuestion, ExamCase, ShadowDay, UploadFileItem } from "@/api/contracts";
import {
  ANALYZE_STEPS,
  AVATARS,
  GOALS,
  INDUSTRIES,
  LIVE_ACCOUNTS_MOCK,
  QUIZ_QUESTIONS,
  SHADOW_DAYS_DATA,
  UPLOAD_HELP,
} from "@/mocks/onboarding.mock";
import {
  Badge,
  Button,
  Card,
  Chip,
  Dialog,
  Input,
  Progress,
  RadioGroup,
  Select,
  Switch,
} from "@/components/ui";
import {
  ExamDimensionBars,
  ExamScoreDonut,
  ShadowTrendChart,
} from "@/components/charts/VisualCharts";
import { cn } from "@/lib/utils";

export interface OnboardingProfile {
  name: string;
  role: string;
  industry: string;
  customIndustry?: string;
  goals: string[];
  avatar: string;
}

export interface ShadowConfig {
  days: string;
  channel: string;
  reviewer: string;
  silentOnly: boolean;
}

export interface LiveConfig {
  accounts: string[];
  sendMode: string;
  workHours: string;
  fallbackOwner: string;
}

/* ========================= Stage 1: Profile ========================= */
export function ProfileFormCard({
  initialProfile,
  onSubmit,
}: {
  initialProfile: OnboardingProfile | null;
  onSubmit: (p: OnboardingProfile) => void;
}) {
  const [name, setName] = useState(initialProfile?.name || "小知 · 新客顾问");
  const [role, setRole] = useState(initialProfile?.role || "初级会计课程销售顾问");
  const [industry, setIndustry] = useState(initialProfile?.industry || "教培");
  const [customIndustry, setCustomIndustry] = useState(initialProfile?.customIndustry || "");
  const [goals, setGoals] = useState<string[]>(initialProfile?.goals || ["新客首购转化", "售前咨询留资"]);
  const [avatar, setAvatar] = useState(initialProfile?.avatar || AVATARS[0].src);
  const [showPicker, setShowPicker] = useState(false);
  const [err, setErr] = useState("");

  const toggleGoal = (g: string) =>
    setGoals((prev) => (prev.includes(g) ? prev.filter((x) => x !== g) : [...prev, g]));

  const shuffleAvatar = () => {
    const idx = AVATARS.findIndex((a) => a.src === avatar);
    setAvatar(AVATARS[(idx + 1) % AVATARS.length].src);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return setErr("请填写数字人称呼");
    if (goals.length === 0) return setErr("请至少选择 1 个核心销售目标");
    setErr("");
    onSubmit({
      name: name.trim(),
      role: role.trim() || "销售顾问",
      industry: industry === "其他" ? customIndustry.trim() || "其他" : industry,
      customIndustry,
      goals,
      avatar,
    });
  };

  return (
    <Card className="p-4 sm:p-5">
      <div className="flex items-center gap-2 text-[14px] font-[650] text-foreground">
        <UserRoundPlus className="h-4 w-4 text-primary" />
        <span>建立数字人档案</span>
      </div>
      <p className="mt-1 text-[12px] text-muted-foreground">
        先认识你的新伙伴，明确岗位与目标，再准备培训内容。
      </p>
      <div className="my-3.5 h-[1px] bg-[var(--sa-border-hairline)]" />

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex flex-col items-center gap-2 sm:w-28 shrink-0">
            <div className="relative">
              <img
                src={avatar}
                alt="数字人头像"
                onClick={() => setShowPicker((v) => !v)}
                className="h-20 w-20 cursor-pointer rounded-2xl border border-border object-cover shadow-[var(--sa-shadow-xs)] transition hover:border-ring"
              />
              <button
                type="button"
                onClick={shuffleAvatar}
                title="随机切换头像"
                className="absolute -bottom-1 -end-1 flex h-6 w-6 items-center justify-center rounded-full border border-border bg-card text-[var(--sa-ink-secondary)] shadow hover:text-primary"
              >
                <RefreshCw className="h-3 w-3" />
              </button>
            </div>
            <button
              type="button"
              onClick={() => setShowPicker((v) => !v)}
              className="text-[11.5px] text-primary hover:underline"
            >
              {showPicker ? "收起头像库" : "点击选择头像"}
            </button>
          </div>

          <div className="flex-1 space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-[12px] font-medium text-[var(--sa-ink-secondary)]">
                  数字人称呼 <span className="text-[var(--sa-danger-fg)]">*</span>
                </label>
                <Input value={name} onChange={(e) => setName(e.target.value)} />
              </div>
              <div>
                <label className="mb-1 block text-[12px] font-medium text-[var(--sa-ink-secondary)]">
                  岗位定位
                </label>
                <Input value={role} onChange={(e) => setRole(e.target.value)} />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-[12px] font-medium text-[var(--sa-ink-secondary)]">
                  所属行业
                </label>
                <Select value={industry} onChange={setIndustry} options={INDUSTRIES} />
              </div>
              {industry === "其他" && (
                <div>
                  <label className="mb-1 block text-[12px] font-medium text-[var(--sa-ink-secondary)]">
                    自定义行业名称
                  </label>
                  <Input
                    value={customIndustry}
                    onChange={(e) => setCustomIndustry(e.target.value)}
                    placeholder="输入细分行业"
                  />
                </div>
              )}
            </div>

            <div>
              <label className="mb-1.5 block text-[12px] font-medium text-[var(--sa-ink-secondary)]">
                核心销售目标（可多选） <span className="text-[var(--sa-danger-fg)]">*</span>
              </label>
              <div className="flex flex-wrap gap-2">
                {GOALS.map((g) => (
                  <Chip key={g} selected={goals.includes(g)} onClick={() => toggleGoal(g)}>
                    {g}
                  </Chip>
                ))}
              </div>
            </div>
          </div>
        </div>

        {showPicker && (
          <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 rounded-[var(--sa-radius-sm)] border border-[var(--sa-border-subtle)] bg-[var(--sa-surface-subtle)] p-2.5">
            {AVATARS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setAvatar(item.src);
                  setShowPicker(false);
                }}
                className={cn(
                  "flex flex-col items-center gap-1 rounded-[var(--sa-radius-xs)] border p-1.5 transition",
                  item.src === avatar
                    ? "border-primary bg-card shadow-[var(--sa-shadow-xs)]"
                    : "border-transparent hover:bg-card/80"
                )}
              >
                <img src={item.src} alt={item.label} className="h-11 w-11 rounded-lg object-cover" />
                <span className="text-[11px] text-[var(--sa-ink-secondary)]">{item.label}</span>
              </button>
            ))}
          </div>
        )}

        {err && <p className="text-[12px] text-[var(--sa-danger-fg)]">{err}</p>}

        <div className="flex justify-end pt-1">
          <Button type="submit" variant="primary" size="pill">
            <Sparkles className="h-3.5 w-3.5" />
            <span>建档完成，去准备资料</span>
          </Button>
        </div>
      </form>
    </Card>
  );
}

export function ProfileSummaryCard({
  profile,
  onEdit,
}: {
  profile: OnboardingProfile;
  onEdit: () => void;
}) {
  return (
    <Card className="p-3.5 sm:p-4">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <img
            src={profile.avatar}
            alt={profile.name}
            className="h-11 w-11 shrink-0 rounded-xl border border-border object-cover"
          />
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[14px] font-[650] text-foreground">{profile.name}</span>
              <Badge tone="brand">{profile.industry}</Badge>
              <Badge tone="success">已建档</Badge>
            </div>
            <div className="mt-0.5 truncate text-[12px] text-muted-foreground">
              岗位：{profile.role} · 目标：{profile.goals.join("、")}
            </div>
          </div>
        </div>
        <Button variant="ghost" size="xs" onClick={onEdit}>
          <PencilLine className="h-3.5 w-3.5" />
          <span>修改</span>
        </Button>
      </div>
    </Card>
  );
}

/* ========================= Stage 2: Upload & Quiz ========================= */
export function UploadPanelCard({
  corpusFiles,
  docFiles,
  archiveConnected,
  onAddCorpus,
  onRemoveCorpus,
  onToggleArchive,
  onAddDoc,
  onRemoveDoc,
  onLoadDemoPack,
  onStartAnalyze,
  onCompleteQuiz,
}: {
  corpusFiles: UploadFileItem[];
  docFiles: UploadFileItem[];
  archiveConnected: boolean;
  onAddCorpus: (item: UploadFileItem) => void;
  onRemoveCorpus: (id: string) => void;
  onToggleArchive: () => void;
  onAddDoc: (item: UploadFileItem) => void;
  onRemoveDoc: (id: string) => void;
  onLoadDemoPack: () => void;
  onStartAnalyze: () => void;
  onCompleteQuiz: (answers: Record<string, string>) => void;
}) {
  const [helpKind, setHelpKind] = useState<"corpus" | "docs" | null>(null);
  const [linkInput, setLinkInput] = useState("");
  const [quizMode, setQuizMode] = useState(false);
  const [quizIdx, setQuizIdx] = useState(0);
  const [quizAnswers, setQuizAnswers] = useState<Record<string, string>>({});
  const [quizCustom, setQuizCustom] = useState("");
  const corpusRef = useRef<HTMLInputElement>(null);
  const docRef = useRef<HTMLInputElement>(null);

  const totalReady = corpusFiles.length + docFiles.length + (archiveConnected ? 1 : 0);

  const handleFiles = (e: React.ChangeEvent<HTMLInputElement>, kind: "corpus" | "docs") => {
    Array.from(e.target.files || []).forEach((file) => {
      const item: UploadFileItem = {
        id: `${kind}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        name: file.name,
        size: `${Math.max(1, Math.round(file.size / 1024))} KB`,
        count: kind === "corpus" ? "已就绪待解析" : "业务文档已添加",
        status: "ready",
      };
      if (kind === "corpus") onAddCorpus(item);
      else onAddDoc(item);
    });
    e.target.value = "";
  };

  if (quizMode) {
    const q = QUIZ_QUESTIONS[quizIdx];
    const commit = (ans: string) => {
      const next = { ...quizAnswers, [q.id]: ans };
      setQuizAnswers(next);
      setQuizCustom("");
      if (quizIdx < QUIZ_QUESTIONS.length - 1) setQuizIdx(quizIdx + 1);
      else onCompleteQuiz(next);
    };

    return (
      <Card className="p-4 sm:p-5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-[14px] font-[650] text-foreground">
            <Wand2 className="h-4 w-4 text-primary" />
            <span>无资料快速梳理（{quizIdx + 1}/{QUIZ_QUESTIONS.length}）</span>
          </div>
          <Button variant="ghost" size="xs" onClick={() => setQuizMode(false)}>
            返回上传文件
          </Button>
        </div>
        <div className="mt-2.5 flex gap-1.5">
          {QUIZ_QUESTIONS.map((it, idx) => (
            <span
              key={it.id}
              className={cn("h-1 flex-1 rounded-full", idx <= quizIdx ? "bg-primary" : "bg-muted")}
            />
          ))}
        </div>
        <p className="mt-4 text-[13.5px] font-semibold text-foreground">{q.title}</p>
        <div className="mt-2.5 flex flex-wrap gap-2">
          {q.chips.map((c) => (
            <Chip key={c} selected={quizAnswers[q.id] === c} onClick={() => commit(c)}>
              {c}
            </Chip>
          ))}
        </div>
        <div className="mt-3 flex gap-2">
          <Input
            value={quizCustom}
            onChange={(e) => setQuizCustom(e.target.value)}
            placeholder="或直接输入你的补充说明…"
            onKeyDown={(e) => e.key === "Enter" && quizCustom.trim() && commit(quizCustom.trim())}
          />
          <Button variant="primary" size="md" disabled={!quizCustom.trim()} onClick={() => commit(quizCustom.trim())}>
            下一题
          </Button>
        </div>
      </Card>
    );
  }

  return (
    <>
      <Card className="p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="flex items-center gap-2 text-[14px] font-[650] text-foreground">
              <FolderUp className="h-4 w-4 text-primary" />
              <span>准备培训资料</span>
            </div>
            <p className="mt-0.5 text-[12px] text-muted-foreground">
              上传头部销售聊天语料和业务文档，AI 会自动抽取销售主线、话术和合规边界。
            </p>
          </div>
          <Button variant="secondary" size="sm" onClick={onLoadDemoPack}>
            <Sparkles className="h-3.5 w-3.5" />
            <span>一键导入「之了课堂」演示包</span>
          </Button>
        </div>

        <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {/* Corpus */}
          <div className="flex flex-col rounded-[var(--sa-radius-sm)] border border-border bg-[var(--sa-surface-chrome)] p-3.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[13px] font-semibold text-card-foreground">头部销售语料</span>
              <button
                type="button"
                onClick={() => setHelpKind("corpus")}
                className="inline-flex items-center gap-1 text-[11.5px] text-primary hover:underline"
              >
                <CircleHelp className="h-3.5 w-3.5" />
                <span>{UPLOAD_HELP.corpus.link}</span>
              </button>
            </div>
            <p className="mt-1 text-[11.5px] leading-relaxed text-muted-foreground">{UPLOAD_HELP.corpus.hint}</p>
            <input ref={corpusRef} type="file" multiple className="hidden" onChange={(e) => handleFiles(e, "corpus")} />
            <button
              type="button"
              onClick={() => corpusRef.current?.click()}
              className="mt-2.5 flex flex-col items-center justify-center gap-1.5 rounded-[var(--sa-radius-sm)] border border-dashed border-[var(--sa-border-strong)] bg-card px-3 py-4 text-center transition hover:border-primary hover:bg-accent/40"
            >
              <Upload className="h-4 w-4 text-primary" />
              <span className="text-[12.5px] font-medium text-[var(--sa-ink-body)]">点击选择或拖拽上传聊天记录</span>
              <span className="text-[11px] text-muted-foreground">支持 .zip / .jsonl / .csv / .txt</span>
            </button>
            <div className="mt-2.5 flex items-center gap-2">
              <span className="text-[11.5px] text-muted-foreground">或</span>
              <Button variant={archiveConnected ? "secondary" : "outline"} size="xs" onClick={onToggleArchive}>
                {archiveConnected ? "✓ 已接入企微会话存档（近30天）" : "接入企业微信会话存档"}
              </Button>
            </div>
            {corpusFiles.length > 0 && (
              <div className="mt-3 space-y-1.5">
                {corpusFiles.map((f) => (
                  <div key={f.id} className="flex items-center justify-between gap-2 rounded-[var(--sa-radius-xs)] border border-[var(--sa-border-subtle)] bg-card px-2.5 py-1.5 text-[12px]">
                    <div className="flex items-center gap-2 min-w-0">
                      <FileText className="h-3.5 w-3.5 shrink-0 text-primary" />
                      <div className="min-w-0">
                        <div className="truncate font-medium text-card-foreground">{f.name}</div>
                        <div className="text-[11px] text-muted-foreground">{f.size} · {f.count}</div>
                      </div>
                    </div>
                    <button type="button" onClick={() => onRemoveCorpus(f.id)} className="text-muted-foreground hover:text-[var(--sa-danger-fg)]">
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Docs */}
          <div className="flex flex-col rounded-[var(--sa-radius-sm)] border border-border bg-[var(--sa-surface-chrome)] p-3.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[13px] font-semibold text-card-foreground">其他业务文件</span>
              <button
                type="button"
                onClick={() => setHelpKind("docs")}
                className="inline-flex items-center gap-1 text-[11.5px] text-primary hover:underline"
              >
                <CircleHelp className="h-3.5 w-3.5" />
                <span>{UPLOAD_HELP.docs.link}</span>
              </button>
            </div>
            <p className="mt-1 text-[11.5px] leading-relaxed text-muted-foreground">{UPLOAD_HELP.docs.hint}</p>
            <input ref={docRef} type="file" multiple className="hidden" onChange={(e) => handleFiles(e, "docs")} />
            <button
              type="button"
              onClick={() => docRef.current?.click()}
              className="mt-2.5 flex flex-col items-center justify-center gap-1.5 rounded-[var(--sa-radius-sm)] border border-dashed border-[var(--sa-border-strong)] bg-card px-3 py-4 text-center transition hover:border-primary hover:bg-accent/40"
            >
              <Upload className="h-4 w-4 text-primary" />
              <span className="text-[12.5px] font-medium text-[var(--sa-ink-body)]">上传产品手册 / 价目表 / FAQ</span>
              <span className="text-[11px] text-muted-foreground">支持 .md / .pdf / .docx / .xlsx</span>
            </button>
            <div className="mt-2.5 flex gap-1.5">
              <Input
                value={linkInput}
                onChange={(e) => setLinkInput(e.target.value)}
                placeholder="粘贴业务网页链接（https://）"
                className="h-7 text-[12px]"
              />
              <Button
                variant="outline"
                size="xs"
                onClick={() => {
                  if (!linkInput.trim()) return;
                  onAddDoc({ id: `link-${Date.now()}`, name: linkInput.trim(), size: "网页链接", count: "将自动抓取正文", status: "ready" });
                  setLinkInput("");
                }}
              >
                <Link2 className="h-3 w-3" />
                <span>添加</span>
              </Button>
            </div>
            {docFiles.length > 0 && (
              <div className="mt-3 space-y-1.5">
                {docFiles.map((f) => (
                  <div key={f.id} className="flex items-center justify-between gap-2 rounded-[var(--sa-radius-xs)] border border-[var(--sa-border-subtle)] bg-card px-2.5 py-1.5 text-[12px]">
                    <div className="flex items-center gap-2 min-w-0">
                      <FileText className="h-3.5 w-3.5 shrink-0 text-primary" />
                      <div className="min-w-0">
                        <div className="truncate font-medium text-card-foreground">{f.name}</div>
                        <div className="text-[11px] text-muted-foreground">{f.size} · {f.count}</div>
                      </div>
                    </div>
                    <button type="button" onClick={() => onRemoveDoc(f.id)} className="text-muted-foreground hover:text-[var(--sa-danger-fg)]">
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--sa-border-hairline)] pt-3.5">
          <div>
            <div className="text-[13px] font-semibold text-card-foreground">
              {totalReady > 0 ? `已准备 ${totalReady} 份资料来源，可以开始学习` : "还没有整理好资料文件？"}
            </div>
            <div className="text-[11.5px] text-muted-foreground">
              {totalReady > 0 ? "AI 抽取后所有规则都会先请你核对，不会擅自对外生效。" : "可一键导入演示包体验，或让 AI 通过 3 个问题带你快速梳理。"}
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="sm" onClick={() => setQuizMode(true)}>
              暂无资料，让 AI 带我梳理
            </Button>
            <Button variant="primary" size="pill" disabled={totalReady === 0} onClick={onStartAnalyze}>
              开始学习与抽取
            </Button>
          </div>
        </div>
      </Card>

      <Dialog
        open={!!helpKind}
        onClose={() => setHelpKind(null)}
        title={helpKind ? UPLOAD_HELP[helpKind].link : ""}
        subtitle="高质量语料与文档可大幅减少人工核对工作量"
      >
        {helpKind && (
          <ol className="space-y-2.5 text-[13px] leading-relaxed text-[var(--sa-ink-body)]">
            {UPLOAD_HELP[helpKind].steps.map((s, i) => (
              <li key={i} className="flex gap-2.5">
                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-accent text-[11.5px] font-semibold text-primary">
                  {i + 1}
                </span>
                <span>{s}</span>
              </li>
            ))}
          </ol>
        )}
      </Dialog>
    </>
  );
}

/* ========================= Stage 3: Analyzing ========================= */
export function AnalyzingCard({
  progress,
  done,
  onEnterConfirm,
}: {
  progress: number;
  done: boolean;
  onEnterConfirm: () => void;
}) {
  const activeIdx = Math.min(ANALYZE_STEPS.length - 1, Math.floor((progress / 100) * ANALYZE_STEPS.length));
  return (
    <Card className="p-4 sm:p-5">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-[14px] font-[650] text-foreground">
          {done ? (
            <CheckCircle2 className="h-4 w-4 text-[var(--sa-success-fg)]" />
          ) : (
            <Loader2 className="h-4 w-4 animate-spin text-primary" />
          )}
          <span>{done ? "资料学习完成，已生成 6 类业务资产" : "正在学习语料并抽取业务资产…"}</span>
        </div>
        <Badge tone={done ? "success" : "brand"}>{done ? "100%" : `${progress}%`}</Badge>
      </div>
      <Progress value={progress} className="mt-3" />
      <ul className="mt-3.5 space-y-2">
        {ANALYZE_STEPS.map((st, idx) => {
          const isDone = done || idx < activeIdx;
          const isCurrent = !done && idx === activeIdx;
          return (
            <li key={st.id} className={cn("flex items-center justify-between gap-3 rounded-[var(--sa-radius-xs)] px-2.5 py-1.5 text-[12.5px]", isCurrent && "bg-accent/60")}>
              <div className="flex items-center gap-2">
                <span className={cn("flex h-4 w-4 shrink-0 items-center justify-center rounded-full text-[10px] font-bold", isDone ? "bg-[var(--sa-success-bg)] text-[var(--sa-success-fg)]" : isCurrent ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground")}>
                  {isDone ? "✓" : idx + 1}
                </span>
                <span className={isDone ? "font-medium text-card-foreground" : isCurrent ? "font-semibold text-primary" : "text-muted-foreground"}>
                  {st.label}
                </span>
              </div>
              <span className="hidden sm:inline text-[11.5px] text-muted-foreground">
                {isDone || isCurrent ? st.detail : "等待中"}
              </span>
            </li>
          );
        })}
      </ul>
      {done && (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--sa-border-hairline)] pt-3">
          <span className="text-[12px] text-[var(--sa-ink-secondary)]">
            检测到 <b className="text-[var(--sa-danger-fg)]">3 项必须确认</b>（含 1 处课程有效期口径冲突）
          </span>
          <Button variant="primary" size="pill" onClick={onEnterConfirm}>
            进入培训内容核对
          </Button>
        </div>
      )}
    </Card>
  );
}

/* ========================= Stage 4: Confirm ========================= */
const LEVEL_META = [
  { key: "required" as const, label: "必须解答", tone: "danger" as const, desc: "影响价格、主线与合规红线，必须确认后才能参加转正考试" },
  { key: "recommended" as const, label: "建议解答", tone: "warning" as const, desc: "提升话术一致性与回访体验，建议核对" },
  { key: "optional" as const, label: "可选解答", tone: "neutral" as const, desc: "细化进阶边界，可按需跳过并沿用默认策略" },
];

export function ConfirmTodoCard({
  questions,
  onOpenQuestion,
  onQuickConfirmLevel,
  onSkipOptional,
  onOpenFiles,
  onOpenTrial,
  onEnterExam,
}: {
  questions: ConfirmQuestion[];
  onOpenQuestion: (id: string) => void;
  onQuickConfirmLevel: (level: ConfirmQuestion["level"]) => void;
  onSkipOptional: () => void;
  onOpenFiles: () => void;
  onOpenTrial: () => void;
  onEnterExam: () => void;
}) {
  const requiredLeft = questions.filter((q) => q.level === "required" && q.status === "pending").length;
  const totalConfirmed = questions.filter((q) => q.status === "confirmed").length;

  return (
    <Card className="p-4 sm:p-5">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <div className="flex items-center gap-2 text-[14px] font-[650] text-foreground">
            <ClipboardCheck className="h-4 w-4 text-primary" />
            <span>培训内容核对清单</span>
            <Badge tone={requiredLeft === 0 ? "success" : "danger"}>
              已确认 {totalConfirmed}/{questions.length}
            </Badge>
          </div>
          <p className="mt-1 text-[12px] text-muted-foreground">
            点击任意问题行，右侧将自动展开对应资产档案并定位到该条目；确认后实时写入知识与规则库。
          </p>
        </div>
        <Button variant="outline" size="xs" onClick={onOpenFiles}>
          <FileSearch className="h-3.5 w-3.5" />
          <span>查看全部 6 类资产</span>
        </Button>
      </div>

      <div className="mt-4 space-y-3">
        {LEVEL_META.map((lvl) => {
          const group = questions.filter((q) => q.level === lvl.key);
          const pending = group.filter((q) => q.status === "pending");
          return (
            <div key={lvl.key} className="rounded-[var(--sa-radius-sm)] border border-border bg-[var(--sa-surface-chrome)] p-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Badge tone={pending.length === 0 ? "success" : lvl.tone}>
                    {lvl.label} · {pending.length === 0 ? "已完成" : `待处理 ${pending.length}`}
                  </Badge>
                  <span className="text-[11.5px] text-muted-foreground">{lvl.desc}</span>
                </div>
                {pending.length > 0 && (
                  <div className="flex items-center gap-1.5">
                    {lvl.key === "optional" && (
                      <Button variant="ghost" size="xs" onClick={onSkipOptional}>
                        全部沿用默认
                      </Button>
                    )}
                    <Button variant="secondary" size="xs" onClick={() => onQuickConfirmLevel(lvl.key)}>
                      <Sparkles className="h-3 w-3" />
                      <span>一键采纳推荐口径</span>
                    </Button>
                  </div>
                )}
              </div>

              <div className="mt-2.5 space-y-1.5">
                {group.map((q) => {
                  const isDone = q.status === "confirmed";
                  const isSkipped = q.status === "skipped";
                  return (
                    <button
                      key={q.id}
                      type="button"
                      onClick={() => onOpenQuestion(q.id)}
                      className={cn(
                        "flex w-full items-start justify-between gap-3 rounded-[var(--sa-radius-xs)] border px-3 py-2 text-start transition-all",
                        isDone
                          ? "border-[var(--sa-success-border)] bg-[var(--sa-success-bg)]/35"
                          : isSkipped
                          ? "border-[var(--sa-border-subtle)] bg-card/70 opacity-75"
                          : "border-[var(--sa-border-subtle)] bg-card hover:border-ring hover:bg-accent/40"
                      )}
                    >
                      <div className="flex items-start gap-2 min-w-0">
                        <span className={cn("mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full text-[10px]", isDone ? "bg-[var(--sa-success-fg)] text-[var(--sa-on-brand)]" : isSkipped ? "bg-[var(--sa-border-strong)] text-[var(--sa-on-brand)]" : "border border-[var(--sa-border-strong)] bg-card text-muted-foreground")}>
                          {isDone ? <Check className="h-2.5 w-2.5" /> : isSkipped ? "–" : "!"}
                        </span>
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="text-[12.5px] font-medium text-card-foreground">{q.title}</span>
                            <span className="rounded bg-muted px-1.5 py-0.2 text-[10.5px] text-[var(--sa-ink-secondary)]">{q.assetName}</span>
                          </div>
                          {isDone && q.answer && (
                            <p className="mt-0.5 text-[11.5px] text-[var(--sa-success-fg)]">已确认：{q.answer}</p>
                          )}
                        </div>
                      </div>
                      <span className="shrink-0 text-[11.5px] font-medium text-primary">
                        {isDone ? "查看/修改" : "去解答 →"}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--sa-border-hairline)] pt-3.5">
        <div className="text-[12px] text-[var(--sa-ink-secondary)]">
          {requiredLeft > 0 ? (
            <span>还差 <b className="text-[var(--sa-danger-fg)]">{requiredLeft} 项必须解答</b> 才能发起转正考试</span>
          ) : (
            <span className="font-medium text-[var(--sa-success-fg)]">✓ 必须确认项已锁定，可先自由试聊或发起转正考试</span>
          )}
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" disabled={requiredLeft > 0} onClick={onOpenTrial}>
            <MessageSquare className="h-3.5 w-3.5" />
            <span>先自由试聊验证</span>
          </Button>
          <Button variant="primary" size="pill" disabled={requiredLeft > 0} onClick={onEnterExam}>
            <span>提交核对，进入转正考试</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Button>
        </div>
      </div>
    </Card>
  );
}

/* ========================= Stage 5: Exam ========================= */
export function ExamProgressCard({ progress }: { progress: number }) {
  return (
    <Card className="p-4 sm:p-5">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-[14px] font-[650] text-foreground">
          <Loader2 className="h-4 w-4 animate-spin text-primary" />
          <span>正在执行转正模拟考试（4 项实战场景回归评测）…</span>
        </div>
        <Badge tone="brand">{progress}%</Badge>
      </div>
      <Progress value={progress} className="mt-3" />
    </Card>
  );
}

export function ExamResultCard({
  passed,
  examCases,
  pendingFixCount,
  onDrillFix,
  onOpenReport,
  onRetryExam,
  onUploadMore,
  onGoProbation,
  onGoLiveDirect,
}: {
  passed: boolean;
  examCases: ExamCase[];
  pendingFixCount: number;
  onDrillFix: () => void;
  onOpenReport: () => void;
  onRetryExam: () => void;
  onUploadMore: () => void;
  onGoProbation: () => void;
  onGoLiveDirect: () => void;
}) {
  const avgScore = Math.round(examCases.reduce((s, c) => s + c.score, 0) / Math.max(1, examCases.length));
  return (
    <Card className="p-4 sm:p-5">
      <div className={cn("flex flex-wrap items-center justify-between gap-4 rounded-[var(--sa-radius-sm)] border p-4", passed ? "border-[var(--sa-success-border)] bg-[var(--sa-success-bg)]/45" : "border-[var(--sa-danger-border)] bg-[var(--sa-danger-bg)]/50")}>
        <div className="flex items-center gap-4 min-w-0 flex-1">
          <ExamScoreDonut score={avgScore} passed={passed} />
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[15.5px] font-[650] text-foreground">
                {passed ? "转正考试通过 · 具备试上岗能力" : "转正考试未通过 · 需先补齐关键口径"}
              </span>
              <Badge tone={passed ? "success" : "danger"}>{passed ? "4 项达标" : "待补强"}</Badge>
            </div>
            <p className="mt-1 text-[12.5px] leading-relaxed text-[var(--sa-ink-body)]">
              {passed
                ? "4 项核心能力均已达标，合规红线 0 失误。建议进入 3 天「模拟上岗（影子模式）」观察真实会话表现。"
                : "检测到部分高频场景回复依据不足，建议点击下方先锁定剩余口径后再重考。"}
            </p>
          </div>
        </div>
        <Button variant="outline" size="sm" onClick={onOpenReport}>
          <FileSearch className="h-3.5 w-3.5" />
          <span>查看完整 4 题实录</span>
        </Button>
      </div>

      <div className="mt-3.5">
        <ExamDimensionBars examCases={examCases} />
      </div>

      {!passed ? (
        <div className="mt-4 rounded-[var(--sa-radius-sm)] border border-[var(--sa-warning-border)] bg-[var(--sa-warning-bg)]/50 p-3.5">
          <div className="flex items-center gap-1.5 text-[12.5px] font-semibold text-[var(--sa-warning-fg)]">
            <AlertTriangle className="h-4 w-4" />
            <span>未通过整改建议（{pendingFixCount > 0 ? `仍有 ${pendingFixCount} 项口径未确认` : "可直接重考"}）</span>
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            <Button variant="primary" size="sm" onClick={onDrillFix}>去补齐待确认口径</Button>
            <Button variant="outline" size="sm" onClick={onUploadMore}>
              <Upload className="h-3.5 w-3.5" />
              <span>补充上传资料</span>
            </Button>
            <Button variant="secondary" size="sm" onClick={onRetryExam}>
              <RefreshCw className="h-3.5 w-3.5" />
              <span>重新发起转正考试</span>
            </Button>
          </div>
        </div>
      ) : (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--sa-border-hairline)] pt-3.5">
          <span className="flex items-center gap-1.5 text-[12px] text-[var(--sa-success-fg)]">
            <CheckCircle2 className="h-4 w-4" />
            <span>推荐先跑「模拟上岗（影子模式）」，验证真实线索采纳率后再正式放量。</span>
          </span>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={onGoLiveDirect}>跳过观察，直接上岗</Button>
            <Button variant="primary" size="pill" onClick={onGoProbation}>
              <span>进入模拟上岗（影子模式）</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          </div>
        </div>
      )}
    </Card>
  );
}

/* ========================= Stage 6 & 7: Probation & Live ========================= */
export function ShadowConfigCard({
  initialConfig,
  onSaveAndStart,
}: {
  initialConfig: ShadowConfig | null;
  onSaveAndStart: (cfg: ShadowConfig) => void;
}) {
  const [days, setDays] = useState(initialConfig?.days || "3");
  const [channel, setChannel] = useState(initialConfig?.channel || "企微 + WhatsApp 双渠道");
  const [reviewer, setReviewer] = useState(initialConfig?.reviewer || "林经理（CSM 负责人）");
  const [silentOnly, setSilentOnly] = useState(initialConfig?.silentOnly ?? true);

  return (
    <Card className="p-4 sm:p-5">
      <div className="flex items-center gap-2 text-[14px] font-[650] text-foreground">
        <Eye className="h-4 w-4 text-primary" />
        <span>模拟上岗配置（影子模式）</span>
        <Badge tone="brand">零线上风险</Badge>
      </div>
      <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div>
          <label className="mb-1 block text-[12px] font-medium text-[var(--sa-ink-secondary)]">观察周期</label>
          <Select value={days} onChange={setDays} options={[{ value: "3", label: "3 天快速验证（推荐）" }, { value: "7", label: "7 天深度观察" }]} />
        </div>
        <div>
          <label className="mb-1 block text-[12px] font-medium text-[var(--sa-ink-secondary)]">旁听渠道</label>
          <Select value={channel} onChange={setChannel} options={["企微 + WhatsApp 双渠道", "仅企业微信主账号", "仅 WhatsApp 海外专线"]} />
        </div>
        <div>
          <label className="mb-1 block text-[12px] font-medium text-[var(--sa-ink-secondary)]">复核负责人</label>
          <Input value={reviewer} onChange={(e) => setReviewer(e.target.value)} />
        </div>
      </div>
      <div className="mt-3.5 rounded-[var(--sa-radius-sm)] border border-[var(--sa-border-subtle)] bg-[var(--sa-surface-chrome)] px-3.5 py-2.5">
        <Switch checked={silentOnly} onChange={setSilentOnly} label="严格静默模式（仅生成内部影子草稿，绝不外发）" />
      </div>
      <div className="mt-4 flex justify-end">
        <Button variant="primary" size="pill" onClick={() => onSaveAndStart({ days, channel, reviewer, silentOnly })}>
          <Sparkles className="h-3.5 w-3.5" />
          <span>保存配置并开启影子观察</span>
        </Button>
      </div>
    </Card>
  );
}

export function ShadowProgressCard({
  dayData,
  dayIndex,
  totalDays,
  sampleFeedback,
  onFeedbackSample,
  onNextDay,
  onFinishEarly,
}: {
  dayData: ShadowDay;
  dayIndex: number;
  totalDays: number;
  sampleFeedback: Record<string, string>;
  onFeedbackSample: (id: string, status: "adopted" | "revised", note?: string) => void;
  onNextDay: () => void;
  onFinishEarly: () => void;
}) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [note, setNote] = useState("");

  return (
    <Card className="p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Clock className="h-4 w-4 text-primary" />
          <span className="text-[14px] font-[650] text-foreground">{dayData.dateLabel}</span>
          <Badge tone="brand">Day {dayData.day} / {totalDays}</Badge>
        </div>
        <div className="flex items-center gap-3 text-[12px] text-[var(--sa-ink-secondary)]">
          <span>旁听 <b>{dayData.conversations}</b> 组</span>
          <span>采纳率 <b className="text-[var(--sa-success-fg)]">{dayData.adoptionRate}%</b></span>
        </div>
      </div>

      <div className="mt-3.5 space-y-2.5">
        {dayData.samples.map((s) => {
          const fb = sampleFeedback[s.id] || s.status;
          return (
            <div key={s.id} className="rounded-[var(--sa-radius-sm)] border border-border bg-[var(--sa-surface-chrome)] p-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="text-[12.5px] font-semibold text-card-foreground">{s.customer}</span>
                  <Badge tone="neutral">{s.channel}</Badge>
                  <Badge tone="brand">{s.ruleHit}</Badge>
                </div>
                <Badge tone={fb === "adopted" ? "success" : fb === "revised" ? "warning" : "neutral"}>
                  {fb === "adopted" ? "已采纳" : fb === "revised" ? "已纠偏入库" : "待抽检"}
                </Badge>
              </div>
              <div className="mt-2 rounded-[var(--sa-radius-xs)] border border-[var(--sa-border-hairline)] bg-card px-3 py-2 text-[12.5px] text-[var(--sa-ink-body)]">
                <span className="font-semibold text-muted-foreground">客户：</span>{s.inbound}
              </div>
              <div className="mt-1.5 rounded-[var(--sa-radius-xs)] border border-[var(--sa-brand-soft-border)] bg-accent/55 px-3 py-2 text-[12.5px] text-card-foreground">
                <span className="font-semibold text-primary">影子草稿：</span>{s.shadowReply}
              </div>

              {editingId === s.id ? (
                <div className="mt-2 flex gap-2">
                  <Input value={note} onChange={(e) => setNote(e.target.value)} placeholder="输入纠偏要求…" className="h-8 text-[12px]" />
                  <Button variant="primary" size="xs" onClick={() => { onFeedbackSample(s.id, "revised", note.trim() || "已微调回复语气"); setEditingId(null); setNote(""); }}>
                    确认纠偏
                  </Button>
                  <Button variant="ghost" size="xs" onClick={() => setEditingId(null)}>取消</Button>
                </div>
              ) : (
                <div className="mt-2 flex justify-end gap-2">
                  <Button variant={fb === "adopted" ? "secondary" : "outline"} size="xs" onClick={() => onFeedbackSample(s.id, "adopted")}>
                    <ThumbsUp className="h-3 w-3" />
                    <span>认可草稿</span>
                  </Button>
                  <Button variant="ghost" size="xs" onClick={() => setEditingId(s.id)}>
                    <PencilLine className="h-3 w-3" />
                    <span>纠偏并写入经验</span>
                  </Button>
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div className="mt-4 flex flex-wrap justify-end gap-2 border-t border-[var(--sa-border-hairline)] pt-3">
        {dayIndex < totalDays - 1 ? (
          <>
            <Button variant="outline" size="sm" onClick={onFinishEarly}>提前出结项报告</Button>
            <Button variant="primary" size="pill" onClick={onNextDay}>
              <span>推进到第 {dayIndex + 2} 天</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          </>
        ) : (
          <Button variant="primary" size="pill" onClick={onFinishEarly}>
            <span>生成影子观察终期报告</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Button>
        )}
      </div>
    </Card>
  );
}

export function ShadowFinalCard({
  onContinueObservation,
  onProceedLive,
}: {
  onContinueObservation: () => void;
  onProceedLive: () => void;
}) {
  const metrics = [
    { label: "回复采纳率", value: "92.4%", sub: "达标线 ≥ 85%" },
    { label: "SOP 遵循率", value: "95.8%", sub: "主线推进稳定" },
    { label: "红线合规率", value: "100%", sub: "0 次违规承诺" },
    { label: "人工接管率", value: "10.6%", sub: "合理边界内" },
  ];
  return (
    <Card className="p-4 sm:p-5">
      <div className="flex items-center gap-2 text-[14px] font-[650] text-foreground">
        <ShieldCheck className="h-4 w-4 text-[var(--sa-success-fg)]" />
        <span>模拟上岗达标 · 4 项核心指标全部通过</span>
        <Badge tone="success">推荐正式上线</Badge>
      </div>
      <div className="mt-3.5 grid grid-cols-2 sm:grid-cols-4 gap-2.5">
        {metrics.map((m) => (
          <div key={m.label} className="rounded-[var(--sa-radius-sm)] border border-[var(--sa-success-border)] bg-[var(--sa-success-bg)]/30 p-3 text-center">
            <div className="text-[11.5px] text-[var(--sa-ink-secondary)]">{m.label}</div>
            <div className="mt-1 text-[20px] font-[650] text-foreground">{m.value}</div>
            <div className="mt-0.5 text-[11px] text-[var(--sa-success-fg)]">{m.sub}</div>
          </div>
        ))}
      </div>
      <div className="mt-3.5">
        <ShadowTrendChart days={SHADOW_DAYS_DATA} />
      </div>
      <div className="mt-4 flex justify-end gap-2 border-t border-[var(--sa-border-hairline)] pt-3">
        <Button variant="outline" size="sm" onClick={onContinueObservation}>再多观察 1 天</Button>
        <Button variant="primary" size="pill" onClick={onProceedLive}>
          <Rocket className="h-3.5 w-3.5" />
          <span>进入正式上岗配置</span>
        </Button>
      </div>
    </Card>
  );
}

export function LiveConfigCard({
  initialLive,
  onEnableLive,
}: {
  initialLive: LiveConfig | null;
  onEnableLive: (cfg: LiveConfig) => void;
}) {
  const [accounts, setAccounts] = useState<string[]>(initialLive?.accounts || ["acc-1", "acc-2"]);
  const [sendMode, setSendMode] = useState(initialLive?.sendMode || "hybrid");
  const [workHours, setWorkHours] = useState(initialLive?.workHours || "08:30 - 22:30（非工作时段自动留言）");
  const [fallbackOwner, setFallbackOwner] = useState(initialLive?.fallbackOwner || "林经理（人工审核值班组）");

  const toggleAcc = (id: string) =>
    setAccounts((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));

  return (
    <Card className="p-4 sm:p-5">
      <div className="flex items-center gap-2 text-[14px] font-[650] text-foreground">
        <Radio className="h-4 w-4 text-primary" />
        <span>正式上岗配置</span>
        <Badge tone="brand">最后一步</Badge>
      </div>

      <div className="mt-4">
        <label className="mb-2 block text-[12px] font-semibold text-[var(--sa-ink-secondary)]">
          1. 绑定线上接待账号（已选 {accounts.length} 个）
        </label>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {LIVE_ACCOUNTS_MOCK.map((acc) => {
            const checked = accounts.includes(acc.id);
            return (
              <button
                key={acc.id}
                type="button"
                onClick={() => toggleAcc(acc.id)}
                className={cn(
                  "flex items-center justify-between gap-2 rounded-[var(--sa-radius-sm)] border px-3 py-2.5 text-start transition",
                  checked ? "border-primary bg-accent/65" : "border-border bg-card hover:border-[var(--sa-border-strong)]"
                )}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className={cn("flex h-4 w-4 shrink-0 items-center justify-center rounded-[4px] border", checked ? "border-primary bg-primary text-primary-foreground" : "border-[var(--sa-border-strong)] bg-card")}>
                    {checked && <Check className="h-3 w-3" />}
                  </span>
                  <div className="min-w-0">
                    <div className="truncate text-[12.5px] font-medium text-card-foreground">{acc.name}</div>
                    <div className="text-[11px] text-muted-foreground">{acc.channel} · {acc.leads}</div>
                  </div>
                </div>
                <Badge tone="success">{acc.status}</Badge>
              </button>
            );
          })}
        </div>
      </div>

      <div className="mt-4">
        <label className="mb-2 block text-[12px] font-semibold text-[var(--sa-ink-secondary)]">
          2. 选择消息发送模式
        </label>
        <RadioGroup
          value={sendMode}
          onChange={setSendMode}
          columns={3}
          options={[
            { value: "review", label: "先审后发", desc: "所有回复人工点发送后才外发" },
            { value: "hybrid", label: "智能分级发送", badge: "推荐", desc: "常规直发，高风险自动拦截人审" },
            { value: "auto", label: "全自动接待", desc: "仅红线事件静默转人工" },
          ]}
        />
      </div>

      <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label className="mb-1 block text-[12px] font-medium text-[var(--sa-ink-secondary)]">接待工作时段</label>
          <Select value={workHours} onChange={setWorkHours} options={["08:30 - 22:30（非工作时段自动留言）", "7×24 小时全天候接待", "仅工作日 09:00 - 19:00"]} />
        </div>
        <div>
          <label className="mb-1 block text-[12px] font-medium text-[var(--sa-ink-secondary)]">高风险转人工兜底人选</label>
          <Input value={fallbackOwner} onChange={(e) => setFallbackOwner(e.target.value)} />
        </div>
      </div>

      <div className="mt-4 flex justify-end border-t border-[var(--sa-border-hairline)] pt-3.5">
        <Button variant="success" size="pill" disabled={accounts.length === 0} onClick={() => onEnableLive({ accounts, sendMode, workHours, fallbackOwner })}>
          <Rocket className="h-3.5 w-3.5" />
          <span>确认配置并正式上岗</span>
        </Button>
      </div>
    </Card>
  );
}

export function LiveDoneCard({
  profile,
  liveConfig,
  onOpenTrial,
  onBackAgents,
}: {
  profile: OnboardingProfile;
  liveConfig: LiveConfig;
  onOpenTrial: () => void;
  onBackAgents: () => void;
}) {
  return (
    <Card className="border-[var(--sa-success-border)] bg-[var(--sa-success-bg)]/30 p-5">
      <div className="flex items-start gap-3.5">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[var(--sa-success-fg)] text-[var(--sa-on-brand)] shadow">
          <CheckCircle2 className="h-6 w-6" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-[16px] font-[650] text-foreground">{profile.name} 已正式上岗！</h3>
            <Badge tone="success">生产运行中 · v1.0-prod</Badge>
          </div>
          <p className="mt-1 text-[13px] text-[var(--sa-ink-body)]">
            已绑定 <b>{liveConfig.accounts.length} 个线上接待账号</b>，高风险话题将自动转交 <b>{liveConfig.fallbackOwner}</b>。
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <Button variant="primary" size="sm" onClick={onOpenTrial}>随时展开沙盒试聊</Button>
            <Button variant="outline" size="sm" onClick={onBackAgents}>返回数字人团队查看</Button>
          </div>
        </div>
      </div>
    </Card>
  );
}
