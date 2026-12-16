export const ZH_CN = {
  brandName: "Sales Agent",
  brandSub: "SALESFORCE INTELLIGENT",
  nav: {
    overview: "首页",
    agents: "数字人团队",
    inbox: "会话工作台",
    assets: "资产中心",
    archive: "会话存档",
    billing: "费用中心",
    accounts: "销售账号",
    display: "个性化展示配置",
    integrations: "外部系统管理",
    notifications: "消息中心",
    playground: "组件验收台",
  },
  actions: {
    recruit: "招募数字人",
    claimCredits: "领取今日 1,000 积分",
    claimedCredits: "今日已领取 1,000 积分",
    creditsLeft: "剩余",
    creditsUnit: "积分",
    details: "明细",
  },
  overview: {
    title: "经营概览",
    subtitle: "查看客户进展，管理你的数字人团队。",
    demoBadge: "Mock 数据",
    coreMetrics: "核心指标",
    funnelTitle: "客户推进情况",
    funnelSub: "本期建联客户 · 截至期末累计到达人数",
    todoTitle: "待办与预警",
    viewAll: "全部",
    teamTitle: "数字人团队",
    manageAll: "管理全部",
  },
} as const;

export const EN_US = {
  brandName: "HelloToSold",
  brandSub: "AI SALES WORKFORCE",
  nav: {
    overview: "Overview",
    agents: "AI Team",
    inbox: "Conversations",
    assets: "Assets & SOP",
    archive: "Archives",
    billing: "Billing",
    accounts: "Sales Accounts",
    display: "Display Config",
    integrations: "Integrations",
    notifications: "Notifications",
    playground: "UI Playground",
  },
  actions: {
    recruit: "Recruit AI Agent",
    claimCredits: "Claim 1,000 Daily Credits",
    claimedCredits: "1,000 Credits Claimed",
    creditsLeft: "Balance",
    creditsUnit: "credits",
    details: "Logs",
  },
  overview: {
    title: "Business Overview",
    subtitle: "Track customer progression and manage your AI sales workforce.",
    demoBadge: "Mock Data",
    coreMetrics: "Key Metrics",
    funnelTitle: "Customer Progression",
    funnelSub: "Contacted leads · cumulative stage arrival",
    todoTitle: "Action Items & Alerts",
    viewAll: "View all",
    teamTitle: "AI Sales Team",
    manageAll: "Manage all",
  },
} as const;

export type Locale = "zh-CN" | "en-US";
export type I18nDict = typeof ZH_CN | typeof EN_US;

export function getDict(locale: Locale): I18nDict {
  return locale === "en-US" ? EN_US : ZH_CN;
}
