import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import type { AgentSummary } from "@/api/contracts";
import type { ViewScenario } from "@/lib/demoMode";
import type { I18nDict } from "@/i18n";
import type { ChannelCapabilities } from "@/config/capabilities";
import { OVERVIEW_RANGE_MOCKS } from "@/mocks/platform.mock";
import { OverviewView } from "./OverviewView";

/** 双模容器层 OverviewPage（未来接入真实 Python API 时只改本文件，OverviewView 零改动） */
export function OverviewPage({
  scenario,
  dict,
  capabilities,
  agents,
  onResetScenario,
}: {
  scenario: ViewScenario;
  dict: I18nDict;
  capabilities: ChannelCapabilities;
  agents: AgentSummary[];
  onResetScenario: () => void;
}) {
  const [range, setRange] = useState<"7d" | "30d" | "today">("7d");
  const navigate = useNavigate();
  const { search } = useLocation();

  return (
    <OverviewView
      scenario={scenario}
      dict={dict}
      capabilities={capabilities}
      range={range}
      data={OVERVIEW_RANGE_MOCKS[range]}
      agents={agents}
      onRangeChange={setRange}
      onRecruit={() => navigate(`/onboarding${search}`)}
      onOpenZlktDemo={() => navigate(`/onboarding?mock=1&preset=zlkt`)}
      onGoInbox={() => navigate(`/inbox${search}`)}
      onGoAgents={() => navigate(`/agents${search}`)}
      onRetry={onResetScenario}
    />
  );
}
