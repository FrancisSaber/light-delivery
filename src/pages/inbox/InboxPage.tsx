import type { ChatAttachment, ConversationThread, SalesAccount } from "@/api/contracts";
import type { ViewScenario } from "@/lib/demoMode";
import { InboxView } from "./InboxView";

export function InboxPage({
  scenario,
  accounts,
  conversations,
  onApproveDraft,
  onIgnoreDraft,
  onSendManual,
  onMarkDone,
  onToggleHighIntent,
  onResetScenario,
}: {
  scenario: ViewScenario;
  accounts: SalesAccount[];
  conversations: ConversationThread[];
  onApproveDraft: (convId: string, text: string) => void;
  onIgnoreDraft: (convId: string) => void;
  onSendManual: (convId: string, text: string, attachments?: ChatAttachment[]) => void;
  onMarkDone: (convId: string) => void;
  onToggleHighIntent: (convId: string) => void;
  onResetScenario: () => void;
}) {
  return (
    <InboxView
      scenario={scenario}
      accounts={accounts}
      conversations={conversations}
      onApproveDraft={onApproveDraft}
      onIgnoreDraft={onIgnoreDraft}
      onSendManual={onSendManual}
      onMarkDone={onMarkDone}
      onToggleHighIntent={onToggleHighIntent}
      onRetry={onResetScenario}
    />
  );
}
