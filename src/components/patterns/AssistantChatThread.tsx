import { useMemo } from "react";
import {
  ActionBarPrimitive,
  AssistantRuntimeProvider,
  ComposerPrimitive,
  MessagePrimitive,
  ThreadPrimitive,
  useLocalRuntime,
  type ChatModelAdapter,
} from "@assistant-ui/react";
import { Bot, Check, Copy, RefreshCw, Send, Square } from "lucide-react";
import { Button } from "@/components/ui";

export interface OnboardingAssistantProps {
  onIntentAction?: (intent: "trial" | "files" | "exam") => void;
  stageLabel: string;
}

function buildSmartReply(text: string): { reply: string; action?: "trial" | "files" | "exam" } {
  const t = text.trim();
  if (/试聊|测试/.test(t)) {
    return {
      action: "trial",
      reply:
        "好的，已为你展开右侧「实时沙盒试聊」面板。你可以直接点击快捷测试场景（如“直接问价”“触发退费红线”），我会自动读取当前最新确认的业务资产与合规边界进行回复。",
    };
  }
  if (/资产|知识|SOP|规则|口径/.test(t)) {
    return {
      action: "files",
      reply:
        "已为你展开右侧「数字人资产档案与核对台」。你可以切换顶部「待解答核对 / 已入库资产」，查看 5 阶段 SOP 有向流程图，或点击任意条目进行在线编辑与锁定。",
    };
  }
  if (/考试|重考|报告/.test(t)) {
    return {
      action: "exam",
      reply:
        "转正考试会围绕 4 项核心能力（业务与口径准确度、销售主线推进、异议化解能力、服务合规边界）跑一遍实战回归评测。确认完 3 项必须解答口径后，点击「提交核对，进入转正考试」即可发起。",
    };
  }
  return {
    reply: `收到你的消息「${t}」。当前正处于轻交付引导流程，你可以直接点击上方卡片推进下一环节，也可以对我说「打开资产档案」或「展开试聊」，我会实时联动右侧工作台协助你核对与验证。`,
  };
}

function UserMessage() {
  return (
    <MessagePrimitive.Root className="flex justify-end py-1.5 animate-sa-in">
      <div className="max-w-[78%] rounded-[13px] rounded-se-[4px] bg-primary px-3.5 py-2 text-[13.5px] leading-relaxed text-primary-foreground">
        <MessagePrimitive.Parts />
      </div>
    </MessagePrimitive.Root>
  );
}

function AssistantMessage() {
  return (
    <MessagePrimitive.Root className="group flex items-start gap-2.5 py-1.5 animate-sa-in">
      <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-[var(--sa-shadow-xs)]">
        <Bot className="h-4 w-4" />
      </div>
      <div className="min-w-0 flex-1 space-y-1">
        <div className="inline-block max-w-[680px] rounded-[13px] rounded-ss-[4px] border border-[var(--sa-border-subtle)] bg-[var(--sa-surface-subtle)] px-3.5 py-2.5 text-[13.5px] leading-relaxed text-[var(--sa-ink-body)]">
          <MessagePrimitive.Parts />
        </div>
        <ActionBarPrimitive.Root
          hideWhenRunning
          autohide="not-last"
          className="flex items-center gap-1 ps-1 text-muted-foreground"
        >
          <ActionBarPrimitive.Copy asChild>
            <Button variant="ghost" size="xs" className="h-6 px-2 text-[11px]" title="复制回复">
              <Copy className="h-3 w-3" />
              <span>复制</span>
            </Button>
          </ActionBarPrimitive.Copy>
          <ActionBarPrimitive.Reload asChild>
            <Button variant="ghost" size="xs" className="h-6 px-2 text-[11px]" title="重新生成">
              <RefreshCw className="h-3 w-3" />
              <span>重新生成</span>
            </Button>
          </ActionBarPrimitive.Reload>
        </ActionBarPrimitive.Root>
      </div>
    </MessagePrimitive.Root>
  );
}

/**
 * 基于 @assistant-ui/react 封装的流式打字机对话提供器与底部输入框
 * - 支持流式打字机输出、生成中一键停止（Cancel）、复制、重新生成
 * - 未来接入 Python AG-UI / SSE 后端时，只需替换 ChatModelAdapter.run 即可
 */
export function OnboardingAssistantProvider({
  onIntentAction,
  stageLabel,
  children,
}: OnboardingAssistantProps & { children: React.ReactNode }) {
  const adapter = useMemo<ChatModelAdapter>(
    () => ({
      async *run({ messages, abortSignal }) {
        const last = messages[messages.length - 1];
        const userText =
          last?.content
            ?.filter((p): p is { type: "text"; text: string } => p.type === "text")
            .map((p) => p.text)
            .join("") || "";

        const { reply, action } = buildSmartReply(userText);
        if (action) onIntentAction?.(action);
        const contextualReply = reply.replace("当前正处于轻交付引导流程", `当前正处于「${stageLabel}」环节`);

        // 先短暂展示思考停顿，再按流式打字机逐段输出
        await new Promise((r) => setTimeout(r, 180));

        let acc = "";
        const chars = Array.from(contextualReply);
        for (let i = 0; i < chars.length; i += 2) {
          if (abortSignal?.aborted) break;
          acc += chars.slice(i, i + 2).join("");
          yield {
            content: [{ type: "text", text: acc }],
          };
          await new Promise((r) => setTimeout(r, 22));
        }
      },
    }),
    [onIntentAction, stageLabel]
  );

  const runtime = useLocalRuntime(adapter);

  return <AssistantRuntimeProvider runtime={runtime}>{children}</AssistantRuntimeProvider>;
}

export function OnboardingAssistantMessages() {
  return (
    <ThreadPrimitive.Messages
      components={{
        UserMessage,
        AssistantMessage,
      }}
    />
  );
}

export function OnboardingAssistantComposer() {
  return (
    <div className="border-t border-[var(--sa-border-hairline)] bg-[var(--sa-surface-chrome)] px-4 py-3">
      <div className="mx-auto max-w-[820px] space-y-2">
        <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-muted-foreground">
          <span className="inline-flex items-center gap-1 rounded-full bg-accent px-2 py-0.5 font-medium text-primary">
            <Check className="h-3 w-3" />
            <span>assistant-ui 流式打字机</span>
          </span>
          {["打开资产档案", "帮我展开试聊", "转正考试考什么？"].map((prompt) => (
            <ThreadPrimitive.Suggestion
              key={prompt}
              prompt={prompt}
              method="replace"
              autoSend
              className="rounded-full border border-border bg-card px-2.5 py-0.5 text-[11px] text-[var(--sa-ink-secondary)] transition hover:border-ring hover:text-primary"
            >
              {prompt}
            </ThreadPrimitive.Suggestion>
          ))}
        </div>

        <ComposerPrimitive.Root className="flex items-end gap-2.5 rounded-[var(--sa-radius-md)] border border-input bg-card px-3 py-2 focus-within:border-ring focus-within:shadow-[var(--sa-ring-focus)]">
          <ComposerPrimitive.Input
            rows={1}
            placeholder="输入任意问题体验 assistant-ui 流式打字机回复（Enter 发送）…"
            className="max-h-24 min-h-[24px] flex-1 resize-none border-0 bg-transparent text-[13.5px] text-card-foreground placeholder:text-[var(--sa-ink-placeholder)] outline-none"
          />
          <ThreadPrimitive.If running={false}>
            <ComposerPrimitive.Send asChild>
              <Button variant="primary" size="icon" aria-label="发送消息">
                <Send className="h-4 w-4" />
              </Button>
            </ComposerPrimitive.Send>
          </ThreadPrimitive.If>
          <ThreadPrimitive.If running>
            <ComposerPrimitive.Cancel asChild>
              <Button variant="destructive" size="icon" aria-label="停止生成" title="停止生成">
                <Square className="h-3.5 w-3.5 fill-current" />
              </Button>
            </ComposerPrimitive.Cancel>
          </ThreadPrimitive.If>
        </ComposerPrimitive.Root>
      </div>
    </div>
  );
}
