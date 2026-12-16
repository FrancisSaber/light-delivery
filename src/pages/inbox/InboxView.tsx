import * as React from "react";
import { useMemo, useRef, useState } from "react";
import {
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  FileText,
  Filter,
  Image as ImageIcon,
  PanelRightClose,
  PanelRightOpen,
  Paperclip,
  Search,
  Send,
  ShieldAlert,
  Sparkles,
  UserCheck,
  X,
} from "lucide-react";
import type { ChatAttachment, ConversationThread, SalesAccount } from "@/api/contracts";
import type { ViewScenario } from "@/lib/demoMode";
import {
  Badge,
  Button,
  Chip,
  Input,
  Select,
  Switch,
  Tabs,
  Textarea,
} from "@/components/ui";
import { PageEmpty, PageError, PageSkeleton } from "@/components/patterns/PageStates";
import { cn } from "@/lib/utils";

export interface InboxViewProps {
  scenario: ViewScenario;
  accounts: SalesAccount[];
  conversations: ConversationThread[];
  onApproveDraft: (convId: string, text: string) => void;
  onIgnoreDraft: (convId: string) => void;
  onSendManual: (convId: string, text: string, attachments?: ChatAttachment[]) => void;
  onMarkDone: (convId: string) => void;
  onToggleHighIntent: (convId: string) => void;
  onRetry?: () => void;
}

/**
 * 生产级四栏会话工作台（纯展示层 InboxView）
 * - 补齐：剪贴板粘贴发送图片/文件、WhatsApp 聊天底纹、可折叠高级筛选面板、推理步骤折叠、1280px 小屏降级
 */
export function InboxView({
  scenario,
  accounts,
  conversations,
  onApproveDraft,
  onIgnoreDraft,
  onSendManual,
  onMarkDone,
  onToggleHighIntent,
  onRetry,
}: InboxViewProps) {
  const [selectedAccount, setSelectedAccount] = useState("all");
  const [listTab, setListTab] = useState("pending");
  const [showFilters, setShowFilters] = useState(false);
  const [typeFilter, setTypeFilter] = useState("全部");
  const [statusFilter, setStatusFilter] = useState("全部");
  const [hideHistory, setHideHistory] = useState(false);
  const [search, setSearch] = useState("");
  const [activeConvId, setActiveConvId] = useState(conversations[0]?.id || "");
  const [draftEdits, setDraftEdits] = useState<Record<string, string>>({});
  const [showThinking, setShowThinking] = useState(false);
  const [manualInput, setManualInput] = useState("");
  const [pendingAttachments, setPendingAttachments] = useState<ChatAttachment[]>([]);
  const [profileOpen, setProfileOpen] = useState(true);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const filteredConvs = useMemo(() => {
    return conversations.filter((c) => {
      if (selectedAccount !== "all" && c.accountId !== selectedAccount) return false;
      if (listTab === "pending" && c.status === "已处理") return false;
      if (typeFilter !== "全部" && c.type !== typeFilter) return false;
      if (statusFilter !== "全部" && c.status !== statusFilter) return false;
      if (hideHistory && c.status === "已处理") return false;
      if (search.trim()) {
        const q = search.trim().toLowerCase();
        const hit =
          c.customerName.toLowerCase().includes(q) ||
          c.stage.toLowerCase().includes(q) ||
          c.messages.some((m) => m.text.toLowerCase().includes(q));
        if (!hit) return false;
      }
      return true;
    });
  }, [conversations, selectedAccount, listTab, typeFilter, statusFilter, hideHistory, search]);

  if (scenario === "loading") return <PageSkeleton rows={5} />;
  if (scenario === "error") return <PageError title="会话工作台连接中断" onRetry={onRetry} />;
  if (scenario === "empty") {
    return (
      <PageEmpty
        title="当前没有待处理会话"
        desc="所有渠道线索均已处理完毕，或尚未绑定在线销售账号。"
      />
    );
  }

  const activeConv =
    conversations.find((c) => c.id === activeConvId) || filteredConvs[0] || null;
  const draftText = activeConv?.draft
    ? draftEdits[activeConv.id] ?? activeConv.draft.text
    : "";

  const addFiles = (files: File[]) => {
    const next: ChatAttachment[] = files.map((file) => {
      const isImg = file.type.startsWith("image/");
      return {
        id: `att-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        name: file.name || (isImg ? "剪贴板截图.png" : "粘贴文件"),
        kind: isImg ? "image" : "file",
        size: `${Math.max(1, Math.round(file.size / 1024))} KB`,
        previewUrl: isImg ? URL.createObjectURL(file) : undefined,
      };
    });
    setPendingAttachments((prev) => [...prev, ...next]);
  };

  /** 补齐原线上版缺失的剪贴板粘贴发送图片/文件能力 */
  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    const items = Array.from(e.clipboardData?.files || []);
    if (items.length > 0) {
      e.preventDefault();
      addFiles(items);
    }
  };

  const handleManualSubmit = () => {
    if (!activeConv) return;
    if (!manualInput.trim() && pendingAttachments.length === 0) return;
    onSendManual(activeConv.id, manualInput.trim() || "发送了附件", pendingAttachments);
    setManualInput("");
    setPendingAttachments([]);
  };

  return (
    <div className="flex h-[calc(100vh-88px)] min-h-[580px] flex-col overflow-hidden rounded-[var(--sa-radius-md)] border border-border bg-card shadow-[var(--sa-shadow-card)]">
      {/* Top Bar（1280px 小屏下自动展示账号快捷下拉） */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--sa-border-hairline)] bg-[var(--sa-surface-chrome)] px-4 py-2.5">
        <div className="flex items-center gap-3 min-w-0">
          <div>
            <h1 className="text-[15px] font-[650] text-foreground">会话工作台</h1>
            <p className="text-[11.5px] text-muted-foreground">
              支持剪贴板粘贴图片/文件、AI 草稿溯源审核与高风险人工接管
            </p>
          </div>
          <div className="w-[160px] xl:hidden">
            <Select
              value={selectedAccount}
              onChange={setSelectedAccount}
              options={[
                { value: "all", label: "全部销售账号" },
                ...accounts.map((a) => ({ value: a.id, label: `${a.owner} · ${a.channel}` })),
              ]}
            />
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Badge tone="brand">
            待处理 {conversations.filter((c) => c.status !== "已处理").length}
          </Badge>
          <Button
            variant="ghost"
            size="xs"
            onClick={() => setProfileOpen((v) => !v)}
            title="展开/收起右侧客户画像栏（1280px 小屏适配）"
          >
            {profileOpen ? (
              <PanelRightClose className="h-3.5 w-3.5" />
            ) : (
              <PanelRightOpen className="h-3.5 w-3.5" />
            )}
            <span>{profileOpen ? "收起画像" : "展开画像"}</span>
          </Button>
        </div>
      </div>

      {/* 4-Pane Body */}
      <div className="flex min-h-0 flex-1 overflow-hidden">
        {/* Pane 1: Sales Accounts（>= 1280px xl 展示，小屏自动降级到顶部下拉） */}
        <div className="hidden xl:flex w-[192px] shrink-0 flex-col border-e border-[var(--sa-border-hairline)] bg-[var(--sa-surface-chrome)] p-2.5">
          <div className="px-2 pb-2 text-[11.5px] font-semibold text-muted-foreground">
            销售账号（{accounts.length}）
          </div>
          <div className="space-y-1 overflow-y-auto">
            <button
              type="button"
              onClick={() => setSelectedAccount("all")}
              className={cn(
                "flex w-full items-center justify-between rounded-[var(--sa-radius-xs)] px-2.5 py-2 text-start text-[12.5px] transition",
                selectedAccount === "all"
                  ? "bg-accent font-semibold text-primary"
                  : "text-[var(--sa-ink-secondary)] hover:bg-[var(--sa-surface-hover)]"
              )}
            >
              <span>全部账号</span>
              <span className="text-[11px] font-semibold">
                {conversations.filter((c) => c.status !== "已处理").length}
              </span>
            </button>
            {accounts.map((acc) => {
              const cnt = conversations.filter(
                (c) => c.accountId === acc.id && c.status !== "已处理"
              ).length;
              const active = selectedAccount === acc.id;
              return (
                <button
                  key={acc.id}
                  type="button"
                  onClick={() => setSelectedAccount(acc.id)}
                  className={cn(
                    "flex w-full items-start justify-between gap-1.5 rounded-[var(--sa-radius-xs)] px-2.5 py-2 text-start transition",
                    active
                      ? "bg-accent text-primary"
                      : "text-[var(--sa-ink-secondary)] hover:bg-[var(--sa-surface-hover)]"
                  )}
                >
                  <div className="min-w-0">
                    <div className="truncate text-[12.5px] font-medium">{acc.owner}</div>
                    <div className="truncate text-[10.5px] text-muted-foreground">{acc.channel}</div>
                  </div>
                  {cnt > 0 && (
                    <span className="rounded-full bg-[var(--sa-danger-bg)] px-1.5 py-0.2 text-[10.5px] font-semibold text-[var(--sa-danger-fg)]">
                      {cnt}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Pane 2: Conversation List + Collapsible Filter Panel */}
        <div className="flex w-[272px] shrink-0 flex-col border-e border-[var(--sa-border-hairline)] bg-card">
          <div className="space-y-2 border-b border-[var(--sa-border-hairline)] p-3">
            <div className="flex items-center justify-between gap-1.5">
              <Tabs
                value={listTab}
                onChange={setListTab}
                items={[
                  {
                    value: "pending",
                    label: "待处理",
                    count: conversations.filter((c) => c.status !== "已处理").length,
                  },
                  { value: "all", label: "全部", count: conversations.length },
                ]}
              />
              <Button
                variant={showFilters ? "secondary" : "ghost"}
                size="icon"
                onClick={() => setShowFilters((v) => !v)}
                title="展开/收起高级筛选面板"
              >
                <Filter className="h-3.5 w-3.5" />
              </Button>
            </div>

            <div className="relative">
              <Search className="pointer-events-none absolute start-2.5 top-2.5 h-3.5 w-3.5 text-muted-foreground" />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="搜索客户、阶段或消息…"
                className="h-8 ps-8 text-[12px]"
              />
            </div>

            {/* Advanced Collapsible Filter Panel */}
            {showFilters && (
              <div className="space-y-2.5 rounded-[var(--sa-radius-sm)] border border-[var(--sa-border-subtle)] bg-[var(--sa-surface-chrome)] p-2.5 animate-sa-in">
                <div>
                  <div className="mb-1 text-[11px] font-medium text-muted-foreground">会话类型</div>
                  <div className="flex gap-1">
                    {["全部", "私聊", "群聊"].map((t) => (
                      <button
                        key={t}
                        type="button"
                        onClick={() => setTypeFilter(t)}
                        className={cn(
                          "flex-1 rounded-[var(--sa-radius-xs)] py-1 text-[11.5px] transition",
                          typeFilter === t
                            ? "bg-primary font-medium text-primary-foreground"
                            : "bg-card text-[var(--sa-ink-secondary)] border border-[var(--sa-border-subtle)]"
                        )}
                      >
                        {t}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <div className="mb-1 text-[11px] font-medium text-muted-foreground">处理状态</div>
                  <div className="flex flex-wrap gap-1">
                    {["全部", "待审核", "需人工接管", "已处理"].map((st) => (
                      <button
                        key={st}
                        type="button"
                        onClick={() => setStatusFilter(st)}
                        className={cn(
                          "rounded-full border px-2 py-0.5 text-[11px] transition",
                          statusFilter === st
                            ? "border-primary bg-accent font-medium text-primary"
                            : "border-[var(--sa-border-subtle)] bg-card text-[var(--sa-ink-secondary)]"
                        )}
                      >
                        {st}
                      </button>
                    ))}
                  </div>
                </div>
                <Switch
                  checked={hideHistory}
                  onChange={setHideHistory}
                  label="隐藏已处理历史会话"
                />
              </div>
            )}
          </div>

          <div className="flex-1 overflow-y-auto divide-y divide-[var(--sa-border-hairline)]">
            {filteredConvs.length === 0 ? (
              <div className="p-6 text-center text-[12px] text-muted-foreground">
                当前筛选下暂无会话
              </div>
            ) : (
              filteredConvs.map((c) => {
                const active = activeConv?.id === c.id;
                const lastMsg = c.messages[c.messages.length - 1]?.text || "";
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setActiveConvId(c.id)}
                    className={cn(
                      "flex w-full items-start gap-2.5 px-3 py-3 text-start transition",
                      active ? "bg-accent/55" : "hover:bg-[var(--sa-surface-hover)]"
                    )}
                  >
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-accent text-[13px] font-bold text-primary">
                      {c.avatarText}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-1">
                        <span className="truncate text-[13px] font-semibold text-card-foreground">
                          {c.customerName}
                        </span>
                        <span className="shrink-0 text-[10.5px] text-muted-foreground">
                          {c.lastTime}
                        </span>
                      </div>
                      <p className="mt-0.5 truncate text-[11.5px] text-muted-foreground">{lastMsg}</p>
                      <div className="mt-1.5 flex flex-wrap items-center gap-1">
                        <Badge
                          tone={
                            c.status === "需人工接管"
                              ? "danger"
                              : c.status === "待审核"
                              ? "warning"
                              : "success"
                          }
                        >
                          {c.status}
                        </Badge>
                        {c.highIntent && <Badge tone="brand">高意向</Badge>}
                      </div>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* Pane 3: Chat Thread with Wallpaper + AI Draft + Paste Attachment */}
        {activeConv ? (
          <div className="flex min-w-0 flex-1 flex-col sa-chat-wallpaper">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--sa-border-hairline)] bg-card px-4 py-2.5">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-[14px] font-[650] text-foreground">
                    {activeConv.customerName}
                  </span>
                  <Badge tone="neutral">{activeConv.accountLabel}</Badge>
                  <Badge tone="brand">{activeConv.stage}</Badge>
                </div>
                <div className="text-[11px] text-muted-foreground">
                  托管数字人：{activeConv.agentName}
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Button variant="outline" size="xs" onClick={() => onIgnoreDraft(activeConv.id)}>
                  <UserCheck className="h-3.5 w-3.5" />
                  <span>人工接管</span>
                </Button>
                <Button variant="secondary" size="xs" onClick={() => onMarkDone(activeConv.id)}>
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  <span>标记已处理</span>
                </Button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {activeConv.messages.map((m) => (
                <div
                  key={m.id}
                  className={cn("flex flex-col", m.role === "customer" ? "items-start" : "items-end")}
                >
                  <div
                    className={cn(
                      "max-w-[82%] rounded-[13px] px-3.5 py-2.5 text-[13px] leading-relaxed",
                      m.role === "customer"
                        ? "rounded-ss-[4px] border border-border bg-card text-foreground shadow-[var(--sa-shadow-xs)]"
                        : "rounded-se-[4px] bg-primary text-primary-foreground"
                    )}
                  >
                    <div>{m.text}</div>
                    {m.attachments && m.attachments.length > 0 && (
                      <div className="mt-2 flex flex-wrap gap-2">
                        {m.attachments.map((att) =>
                          att.kind === "image" && att.previewUrl ? (
                            <img
                              key={att.id}
                              src={att.previewUrl}
                              alt={att.name}
                              className="max-h-32 rounded-[var(--sa-radius-xs)] border border-border object-cover"
                            />
                          ) : (
                            <span
                              key={att.id}
                              className="inline-flex items-center gap-1.5 rounded bg-card/15 px-2 py-1 text-[11.5px]"
                            >
                              <FileText className="h-3.5 w-3.5" />
                              <span>{att.name}</span>
                            </span>
                          )
                        )}
                      </div>
                    )}
                  </div>
                  <span className="mt-1 px-1 text-[10.5px] text-muted-foreground">
                    {m.role === "customer" ? activeConv.customerName : activeConv.agentName} · {m.time}
                  </span>
                </div>
              ))}

              {/* AI Draft Card with Collapsible Thinking Steps */}
              {activeConv.draft && (
                <div className="mt-4 rounded-[var(--sa-radius-md)] border border-[var(--sa-brand-soft-border)] bg-card p-3.5 shadow-[var(--sa-shadow-card)]">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5 text-[12.5px] font-[650] text-primary">
                      <Sparkles className="h-4 w-4" />
                      <span>AI 建议回复草稿（待审核）</span>
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <Badge tone="brand">{activeConv.draft.citation}</Badge>
                      <Badge tone="neutral">{activeConv.draft.sop}</Badge>
                    </div>
                  </div>

                  {activeConv.draft.thinkingSteps && activeConv.draft.thinkingSteps.length > 0 && (
                    <div className="mt-2">
                      <button
                        type="button"
                        onClick={() => setShowThinking((v) => !v)}
                        className="inline-flex items-center gap-1 text-[11.5px] text-muted-foreground hover:text-foreground"
                      >
                        {showThinking ? (
                          <ChevronDown className="h-3.5 w-3.5" />
                        ) : (
                          <ChevronRight className="h-3.5 w-3.5" />
                        )}
                        <span>查看 AI 推理过程（{activeConv.draft.thinkingSteps.length} 步）</span>
                      </button>
                      {showThinking && (
                        <ul className="mt-1.5 space-y-1 rounded-[var(--sa-radius-xs)] bg-[var(--sa-surface-chrome)] px-3 py-2 text-[11.5px] text-[var(--sa-ink-secondary)]">
                          {activeConv.draft.thinkingSteps.map((st, idx) => (
                            <li key={idx}>
                              {idx + 1}. {st}
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  )}

                  {activeConv.draft.risk && (
                    <div className="mt-2 flex items-start gap-2 rounded-[var(--sa-radius-xs)] border border-[var(--sa-danger-border)] bg-[var(--sa-danger-bg)] px-3 py-2 text-[12px] text-[var(--sa-danger-fg)]">
                      <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" />
                      <span>{activeConv.draft.risk}</span>
                    </div>
                  )}

                  <Textarea
                    rows={3}
                    value={draftText}
                    onChange={(e) =>
                      setDraftEdits((p) => ({ ...p, [activeConv.id]: e.target.value }))
                    }
                    className="mt-2.5 text-[12.5px]"
                  />

                  <div className="mt-2.5 flex flex-wrap items-center justify-end gap-2">
                    <Button variant="ghost" size="xs" onClick={() => onIgnoreDraft(activeConv.id)}>
                      忽略草稿
                    </Button>
                    <Button
                      variant="primary"
                      size="sm"
                      onClick={() => onApproveDraft(activeConv.id, draftText)}
                    >
                      <Send className="h-3.5 w-3.5" />
                      <span>批准并发送</span>
                    </Button>
                  </div>
                </div>
              )}
            </div>

            {/* Composer with Clipboard Paste Image/File Support */}
            <div className="border-t border-[var(--sa-border-hairline)] bg-card p-3 space-y-2">
              <div className="flex flex-wrap gap-1.5">
                {["发送 3 节试听课链接", "发送官方价目对比表", "安排人工班主任回电"].map((q) => (
                  <Chip key={q} onClick={() => setManualInput(q)} className="px-2.5 py-0.5 text-[11px]">
                    {q}
                  </Chip>
                ))}
              </div>

              {pendingAttachments.length > 0 && (
                <div className="flex flex-wrap gap-2 rounded-[var(--sa-radius-xs)] bg-[var(--sa-surface-chrome)] p-2">
                  {pendingAttachments.map((att) => (
                    <div
                      key={att.id}
                      className="flex items-center gap-1.5 rounded-[var(--sa-radius-xs)] border border-border bg-card px-2 py-1 text-[11.5px]"
                    >
                      {att.kind === "image" ? (
                        <ImageIcon className="h-3.5 w-3.5 text-primary" />
                      ) : (
                        <FileText className="h-3.5 w-3.5 text-primary" />
                      )}
                      <span className="max-w-[140px] truncate">{att.name}</span>
                      <button
                        type="button"
                        onClick={() =>
                          setPendingAttachments((prev) => prev.filter((x) => x.id !== att.id))
                        }
                        className="text-muted-foreground hover:text-[var(--sa-danger-fg)]"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </div>
                  ))}
                </div>
              )}

              <div className="flex items-center gap-2">
                <input
                  ref={fileInputRef}
                  type="file"
                  multiple
                  className="hidden"
                  onChange={(e) => {
                    const list = Array.from(e.target.files || []);
                    if (list.length > 0) addFiles(list);
                    e.target.value = "";
                  }}
                />
                <Button
                  variant="outline"
                  size="icon"
                  onClick={() => fileInputRef.current?.click()}
                  title="上传图片或文件（也支持在输入框直接 Ctrl/Cmd+V 粘贴截图）"
                >
                  <Paperclip className="h-4 w-4" />
                </Button>
                <Input
                  value={manualInput}
                  onChange={(e) => setManualInput(e.target.value)}
                  onPaste={handlePaste}
                  placeholder="输入人工回复，或直接 Cmd/Ctrl+V 粘贴截图/文件发送…"
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      handleManualSubmit();
                    }
                  }}
                />
                <Button variant="navy" size="md" onClick={handleManualSubmit}>
                  <Send className="h-3.5 w-3.5" />
                  <span>发送</span>
                </Button>
              </div>
            </div>
          </div>
        ) : (
          <div className="flex flex-1 items-center justify-center text-[13px] text-muted-foreground">
            请从左侧选择一个会话查看
          </div>
        )}

        {/* Pane 4: Customer Profile（可收起，兼容 1280px 小屏） */}
        {activeConv && profileOpen && (
          <div className="hidden lg:flex w-[264px] shrink-0 flex-col border-s border-[var(--sa-border-hairline)] bg-card p-4 overflow-y-auto">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-accent text-[14px] font-bold text-primary">
                {activeConv.avatarText}
              </div>
              <div className="min-w-0">
                <div className="truncate text-[14px] font-[650] text-foreground">
                  {activeConv.customerName}
                </div>
                <div className="truncate text-[11.5px] text-muted-foreground">
                  {activeConv.profile.phone}
                </div>
              </div>
            </div>

            <div className="mt-4 rounded-[var(--sa-radius-sm)] border border-[var(--sa-border-subtle)] bg-[var(--sa-surface-chrome)] p-3">
              <Switch
                checked={activeConv.highIntent}
                onChange={() => onToggleHighIntent(activeConv.id)}
                label="高意向客户标记"
                desc="开启后优先提醒人工跟进"
              />
            </div>

            <div className="mt-4 space-y-2.5">
              <div className="text-[12px] font-[650] text-card-foreground">自动沉淀客户画像</div>
              {[
                ["当前阶段", activeConv.stage],
                ["备考身份", activeConv.profile.identity],
                ["财会基础", activeConv.profile.foundation],
                ["每日可学", activeConv.profile.dailyTime],
                ["核心顾虑", activeConv.profile.concern],
                ["跟进负责人", activeConv.profile.owner],
              ].map(([k, v]) => (
                <div
                  key={k}
                  className="flex items-start justify-between gap-2 border-b border-[var(--sa-border-hairline)] pb-2 text-[12px]"
                >
                  <span className="shrink-0 text-muted-foreground">{k}</span>
                  <span className="text-end font-medium text-card-foreground">{v}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
