import { useEffect, useMemo, useState } from "react";
import { BrowserRouter, Navigate, Route, Routes, useLocation } from "react-router-dom";
import type { AgentSummary, AssetCollection, ChatAttachment } from "@/api/contracts";
import {
  applyBrand,
  getInitialBrand,
  getInitialScenario,
  isMockMode,
  type BrandSkin,
  type RegionMode,
  type ViewScenario,
} from "@/lib/demoMode";
import { applyTheme, getStoredTheme, type ThemeMode } from "@/lib/theme";
import { getDict, type Locale } from "@/i18n";
import { REGION_CAPABILITIES } from "@/config/capabilities";
import {
  INITIAL_ACCOUNTS_MOCK,
  INITIAL_AGENTS_MOCK,
  INITIAL_CONVERSATIONS_MOCK,
} from "@/mocks/platform.mock";
import { createInitialAssets } from "@/mocks/onboarding.mock";
import { AppSidebar } from "@/components/patterns/AppSidebar";
import { DemoToolbar } from "@/components/patterns/DemoToolbar";
import { OverviewPage } from "@/pages/overview/OverviewPage";
import { AgentsPage } from "@/pages/agents/AgentsPage";
import { InboxPage } from "@/pages/inbox/InboxPage";
import { OnboardingPage } from "@/pages/onboarding/OnboardingPage";
import { PlaygroundPage } from "@/pages/playground/PlaygroundPage";
import { ModulePlaceholderPage } from "@/pages/placeholder/ModulePlaceholderPage";
import { cn } from "@/lib/utils";

function AppShell() {
  const { pathname } = useLocation();
  const mockMode = isMockMode();

  const [scenario, setScenario] = useState<ViewScenario>(getInitialScenario);
  const [theme, setTheme] = useState<ThemeMode>(getStoredTheme);
  const [brand, setBrand] = useState<BrandSkin>(getInitialBrand);
  const [locale, setLocale] = useState<Locale>("zh-CN");
  const [region, setRegion] = useState<RegionMode>("cn");

  const [credits, setCredits] = useState(76580);
  const [claimedToday, setClaimedToday] = useState(false);
  const [agents, setAgents] = useState<AgentSummary[]>(INITIAL_AGENTS_MOCK);
  const [accounts] = useState(INITIAL_ACCOUNTS_MOCK);
  const [conversations, setConversations] = useState(INITIAL_CONVERSATIONS_MOCK);
  const [assets, setAssets] = useState<AssetCollection>(createInitialAssets);

  useEffect(() => applyTheme(theme), [theme]);
  useEffect(() => applyBrand(brand), [brand]);

  const dict = useMemo(() => getDict(locale), [locale]);
  const capabilities = REGION_CAPABILITIES[region];
  const pendingInbox = useMemo(
    () => conversations.filter((c) => c.status !== "已处理").length,
    [conversations]
  );

  const handleEditAssetItem = (assetKey: keyof AssetCollection, itemId: string, newContent: string) => {
    setAssets((prev) => {
      const target = prev[assetKey];
      if (!("items" in target)) return prev;
      return {
        ...prev,
        [assetKey]: {
          ...target,
          items: target.items.map((it) =>
            it.id === itemId
              ? { ...it, content: newContent, source: "人工核对锁定", conflict: false }
              : it
          ),
        },
      };
    });
  };

  const handlePublishAgent = (agent: AgentSummary) => {
    setAgents((prev) => {
      const exists = prev.some((a) => a.name === agent.name);
      return exists ? prev.map((a) => (a.name === agent.name ? agent : a)) : [agent, ...prev];
    });
  };

  const handleApproveDraft = (convId: string, text: string) => {
    setConversations((prev) =>
      prev.map((c) =>
        c.id === convId
          ? {
              ...c,
              status: "已处理",
              draft: null,
              messages: [...c.messages, { id: `sent-${Date.now()}`, role: "agent", time: "刚刚", text }],
            }
          : c
      )
    );
  };

  const handleIgnoreDraft = (convId: string) => {
    setConversations((prev) =>
      prev.map((c) => (c.id === convId ? { ...c, draft: null, status: "需人工接管" } : c))
    );
  };

  const handleSendManual = (convId: string, text: string, attachments?: ChatAttachment[]) => {
    setConversations((prev) =>
      prev.map((c) =>
        c.id === convId
          ? {
              ...c,
              status: "已处理",
              draft: null,
              messages: [
                ...c.messages,
                { id: `man-${Date.now()}`, role: "agent", time: "刚刚（人工）", text, attachments },
              ],
            }
          : c
      )
    );
  };

  // Full-screen Onboarding route
  if (pathname === "/onboarding") {
    return (
      <OnboardingPage
        assets={assets}
        onEditAssetItem={handleEditAssetItem}
        onPublishAgent={handlePublishAgent}
      />
    );
  }

  return (
    <div className="flex h-screen flex-col overflow-hidden bg-background">
      {mockMode && (
        <DemoToolbar
          scenario={scenario}
          onScenarioChange={setScenario}
          theme={theme}
          onThemeChange={setTheme}
          brand={brand}
          onBrandChange={setBrand}
          locale={locale}
          onLocaleChange={setLocale}
          region={region}
          onRegionChange={setRegion}
        />
      )}

      <div className="flex min-h-0 flex-1 overflow-hidden">
        <AppSidebar
          dict={dict}
          pendingInbox={pendingInbox}
          unreadNotif={2}
          credits={credits}
          claimedToday={claimedToday}
          onClaimCredits={() => {
            if (!claimedToday) {
              setCredits((c) => c + 1000);
              setClaimedToday(true);
            }
          }}
        />

        <main className="flex-1 overflow-y-auto px-5 py-4 lg:px-7 lg:py-5">
          <div className={cn("mx-auto w-full", pathname === "/inbox" ? "max-w-full" : "max-w-[var(--sa-content-max)]")}>
            <Routes>
              <Route path="/" element={<Navigate to="/overview?mock=1" replace />} />
              <Route
                path="/overview"
                element={
                  <OverviewPage
                    scenario={scenario}
                    dict={dict}
                    capabilities={capabilities}
                    agents={agents}
                    onResetScenario={() => setScenario("ready")}
                  />
                }
              />
              <Route
                path="/agents"
                element={
                  <AgentsPage
                    scenario={scenario}
                    agents={agents}
                    assets={assets}
                    onResetScenario={() => setScenario("ready")}
                  />
                }
              />
              <Route
                path="/agents/:agentId"
                element={
                  <AgentsPage
                    scenario={scenario}
                    agents={agents}
                    assets={assets}
                    onResetScenario={() => setScenario("ready")}
                  />
                }
              />
              <Route
                path="/inbox"
                element={
                  <InboxPage
                    scenario={scenario}
                    accounts={accounts}
                    conversations={conversations}
                    onApproveDraft={handleApproveDraft}
                    onIgnoreDraft={handleIgnoreDraft}
                    onSendManual={handleSendManual}
                    onMarkDone={(id) =>
                      setConversations((prev) =>
                        prev.map((c) => (c.id === id ? { ...c, status: "已处理", draft: null } : c))
                      )
                    }
                    onToggleHighIntent={(id) =>
                      setConversations((prev) =>
                        prev.map((c) => (c.id === id ? { ...c, highIntent: !c.highIntent } : c))
                      )
                    }
                    onResetScenario={() => setScenario("ready")}
                  />
                }
              />
              <Route path="/playground" element={<PlaygroundPage />} />
              <Route path="/assets" element={<ModulePlaceholderPage title="资产中心" desc="集中维护销售主线 SOP、产品定价、知识 Q&A 与异议应对" />} />
              <Route path="/archive" element={<ModulePlaceholderPage title="会话存档" desc="管理企微/WhatsApp 历史语料包与抽取记录" />} />
              <Route path="/billing" element={<ModulePlaceholderPage title="费用中心" desc="查看积分余额、套餐配额与消耗流水" />} />
              <Route path="/accounts" element={<ModulePlaceholderPage title="销售账号" desc="管理企微/WhatsApp 账号与数字人的绑定关系及 Diff 分配" />} />
              <Route path="/display" element={<ModulePlaceholderPage title="个性化展示配置" desc="自定义客户画像字段展示与自动备注同步规则" />} />
              <Route path="/integrations" element={<ModulePlaceholderPage title="外部系统管理" desc="管理渠道连接、CRM 同步及对外 MCP / Webhook 开放接口" />} />
              <Route path="/notifications" element={<ModulePlaceholderPage title="消息中心" desc="集中处理高风险合规拦截与待核对口径告警" />} />
              <Route path="*" element={<Navigate to="/overview?mock=1" replace />} />
            </Routes>
          </div>
        </main>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppShell />
    </BrowserRouter>
  );
}
