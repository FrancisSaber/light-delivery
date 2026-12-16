/**
 * 前后端共享 TypeScript 契约（Contracts）
 * Demo 阶段的 src/mocks/*.mock.ts 与未来生产阶段的 Python API / AG-UI 协议共用同一套类型，
 * 保证切真接口时所有 *View.tsx 零重写。
 */

export type StatusTone = "neutral" | "brand" | "success" | "warning" | "danger";

export interface OverviewRangeData {
  compare: string;
  gmv: string;
  gmvDelta: string;
  orders: string;
  ordersDelta: string;
  ordersSub: string;
  conv: string;
  convDelta: string;
  convSub: string;
  hours: string;
  hoursDelta: string;
  funnelTotalRate: string;
  funnelCounts: [number, number, number, number];
  funnelRates: [string, string, string, string];
}

export interface AgentSummary {
  id: string;
  name: string;
  role: string;
  industry: string;
  avatar: string;
  stage: "正式上岗" | "模拟上岗" | "岗前培训" | "招募中";
  stageTone: StatusTone;
  sendMode: string;
  accountsCount: number;
  todaySessions: number;
  adoptionRate: string;
  sopRate: string;
  goals: string[];
  version: string;
  updatedAt: string;
  theme?: "teal" | "blue" | "peach";
  growthBucket?: "待培养" | "试用中" | "已上岗";
  stageLabel?: string;
  stageMeta?: string;
  taskText?: string;
  progress?: number;
  cardStats?: Array<{ label: string; value: string }>;
  peopleLabel?: string;
  actionLabel?: string;
}

export interface SalesAccount {
  id: string;
  name: string;
  owner: string;
  channel: string;
  status: "在线" | "未分配" | "离线";
  agentId: string;
  agentName: string;
  mode: string;
  dailyLeads: number;
  pendingReview: number;
}

export interface ChatAttachment {
  id: string;
  name: string;
  kind: "image" | "file";
  size: string;
  previewUrl?: string;
}

export interface ChatMessage {
  id: string;
  role: "customer" | "agent";
  time: string;
  text: string;
  attachments?: ChatAttachment[];
}

/** 面向未来 AG-UI 协议预留的结构化草稿事件 */
export interface AiDraftEvent {
  text: string;
  citation: string;
  sop: string;
  risk: string | null;
  thinkingSteps?: string[];
}

export interface ConversationThread {
  id: string;
  accountId: string;
  accountLabel: string;
  customerName: string;
  avatarText: string;
  type: "私聊" | "群聊";
  status: "待审核" | "需人工接管" | "已处理";
  highIntent: boolean;
  stage: string;
  lastTime: string;
  unread: number;
  agentName: string;
  profile: {
    phone: string;
    identity: string;
    foundation: string;
    dailyTime: string;
    concern: string;
    owner: string;
  };
  messages: ChatMessage[];
  draft: AiDraftEvent | null;
}

export interface AssetItem {
  id: string;
  title: string;
  content: string;
  source: string;
  conflict?: boolean;
}

export interface SopNode {
  id: string;
  step: string;
  name: string;
  trigger: string;
  action: string;
  exit: string;
  guardrail: string;
}

export interface AssetCollection {
  goal: { key: "goal"; title: string; summary: string; items: AssetItem[] };
  product: { key: "product"; title: string; summary: string; items: AssetItem[] };
  knowledge: { key: "knowledge"; title: string; summary: string; items: AssetItem[] };
  profiles: { key: "profiles"; title: string; summary: string; items: AssetItem[] };
  sop: { key: "sop"; title: string; summary: string; nodes: SopNode[] };
  objection: { key: "objection"; title: string; summary: string; items: AssetItem[] };
}

export interface ConfirmQuestion {
  id: string;
  level: "required" | "recommended" | "optional";
  levelLabel: string;
  assetKey: keyof AssetCollection;
  assetName: string;
  title: string;
  evidence: string;
  options: string[];
  status: "pending" | "confirmed" | "skipped";
  answer: string;
}

export interface ExamCase {
  id: string;
  dimension: string;
  scenario: string;
  customerMsg: string;
  aiReply: string;
  pass: boolean;
  score: number;
  note: string;
}

export interface ShadowSample {
  id: string;
  customer: string;
  channel: string;
  inbound: string;
  shadowReply: string;
  ruleHit: string;
  status: "adopted" | "pending" | "revised";
}

export interface ShadowDay {
  day: number;
  dateLabel: string;
  conversations: number;
  adoptionRate: number;
  sopRate: number;
  complianceRate: number;
  handoffCount: number;
  samples: ShadowSample[];
}

export interface UploadFileItem {
  id: string;
  name: string;
  size: string;
  count: string;
  status: "ready";
}
