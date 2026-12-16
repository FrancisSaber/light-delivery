import { useLocation, useNavigate, useParams } from "react-router-dom";
import type { AgentSummary, AssetCollection } from "@/api/contracts";
import type { ViewScenario } from "@/lib/demoMode";
import { AgentDetailView, AgentsView } from "./AgentsView";

export function AgentsPage({
  scenario,
  agents,
  assets,
  onResetScenario,
}: {
  scenario: ViewScenario;
  agents: AgentSummary[];
  assets: AssetCollection;
  onResetScenario: () => void;
}) {
  const { agentId } = useParams();
  const navigate = useNavigate();
  const { search } = useLocation();

  if (agentId) {
    const found = agents.find((a) => a.id === agentId) || agents[0];
    return (
      <AgentDetailView
        agent={found}
        assets={assets}
        onBack={() => navigate(`/agents${search}`)}
        onOpenOnboarding={() => navigate(`/onboarding?mock=1&preset=zlkt`)}
        onGoInbox={() => navigate(`/inbox${search}`)}
      />
    );
  }

  return (
    <AgentsView
      scenario={scenario}
      agents={agents}
      onRecruit={() => navigate(`/onboarding${search}`)}
      onOpenPreTraining={() => navigate(`/onboarding?mock=1&preset=zlkt`)}
      onOpenZlktDemo={() => navigate(`/onboarding?mock=1&preset=zlkt`)}
      onSelectAgent={(id) => navigate(`/agents/${id}${search}`)}
      onGoInbox={() => navigate(`/inbox${search}`)}
      onRetry={onResetScenario}
    />
  );
}
