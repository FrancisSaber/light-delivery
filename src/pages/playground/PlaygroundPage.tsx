import { useState } from "react";
import { Sparkles } from "lucide-react";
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
  Tabs,
  Textarea,
} from "@/components/ui";
import { KpiHeroCard, KpiStatCard } from "@/components/patterns/KpiCards";
import { DiffApprovalCard } from "@/components/patterns/DiffApprovalCard";
import { PageEmpty, PageError } from "@/components/patterns/PageStates";
import {
  CustomerFunnelChart,
  ExamDimensionBars,
  ExamScoreDonut,
  ShadowTrendChart,
  SopFlowGraph,
} from "@/components/charts/VisualCharts";
import {
  EXAM_CASES_BASE,
  SHADOW_DAYS_DATA,
  createInitialAssets,
} from "@/mocks/onboarding.mock";

/**
 * /playground —— 锁死零件验收画廊页（交互对照 1214_轻交付.html 逐个签收用）
 */
export function PlaygroundPage() {
  const [selectVal, setSelectVal] = useState("hybrid");
  const [radioVal, setRadioVal] = useState("hybrid");
  const [tabVal, setTabVal] = useState("pending");
  const [switchVal, setSwitchVal] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [diffStatus, setDiffStatus] = useState<"pending" | "approved" | "rejected">("pending");
  const assets = createInitialAssets();

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-[24px] font-[650] text-foreground">组件验收画廊（/playground）</h1>
          <p className="mt-0.5 text-[12.5px] text-muted-foreground">
            以下 18 个原子控件、业务积木与纯 SVG 图表全部消费唯一 token.css，支持顶部一键切暗黑模式与双品牌皮肤验收。
          </p>
        </div>
        <Badge tone="success">零硬编码色值 · 门禁已通过</Badge>
      </div>

      {/* Section 1: Atomic UI Controls */}
      <Card className="p-5 space-y-5">
        <h2 className="text-[15px] font-[650] text-foreground">一、shadcn/ui（Radix UI）基础控件</h2>

        <div className="flex flex-wrap items-center gap-2">
          <Button variant="navy">深蓝主按钮</Button>
          <Button variant="primary">交互强调按钮</Button>
          <Button variant="secondary">柔和次按钮</Button>
          <Button variant="outline">线框按钮</Button>
          <Button variant="ghost">文字按钮</Button>
          <Button variant="destructive">危险操作</Button>
          <Button variant="primary" size="pill" onClick={() => setDialogOpen(true)}>
            <Sparkles className="h-3.5 w-3.5" />
            <span>打开 Radix Dialog</span>
          </Button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Badge tone="brand">品牌标签</Badge>
          <Badge tone="success">已通过 / 在线</Badge>
          <Badge tone="warning">待核对</Badge>
          <Badge tone="danger">红线拦截</Badge>
          <Badge tone="neutral">中性标签</Badge>
          <Chip selected>已选目标</Chip>
          <Chip>可选目标</Chip>
          <Chip dashed>+ 自定义补充</Chip>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="space-y-1.5">
            <label className="text-[12px] font-medium text-[var(--sa-ink-secondary)]">
              Radix Select（Portal 防裁切）
            </label>
            <Select
              value={selectVal}
              onChange={setSelectVal}
              options={[
                { value: "hybrid", label: "智能分级发送（推荐）", desc: "常规直发，高风险人审" },
                { value: "review", label: "先审后发", desc: "全部草稿人工确认" },
                { value: "auto", label: "全自动接待", desc: "仅红线话题转人工" },
              ]}
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-[12px] font-medium text-[var(--sa-ink-secondary)]">
              Input（统一高度与聚焦环）
            </label>
            <Input placeholder="输入数字人称呼或搜索关键词…" />
          </div>
          <div className="space-y-2 pt-1">
            <Switch
              checked={switchVal}
              onChange={setSwitchVal}
              label="高意向标记开关"
              desc="Radix Switch 无障碍支持"
            />
            <Tabs
              value={tabVal}
              onChange={setTabVal}
              items={[
                { value: "pending", label: "待解答", count: 3 },
                { value: "library", label: "已入库", count: 6 },
              ]}
            />
          </div>
        </div>

        <RadioGroup
          value={radioVal}
          onChange={setRadioVal}
          columns={3}
          options={[
            { value: "review", label: "先审后发", desc: "人工点发送后才外发" },
            { value: "hybrid", label: "智能分级发送", badge: "推荐", desc: "低风险直发 + 高风险拦截" },
            { value: "auto", label: "全自动接待", desc: "仅红线事件静默转人工" },
          ]}
        />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Textarea rows={2} placeholder="多行文本域示例…" />
          <div className="space-y-2 pt-2">
            <div className="text-[12px] text-muted-foreground">抽取进度条（72%）</div>
            <Progress value={72} />
          </div>
        </div>
      </Card>

      {/* Section 2: Business Patterns */}
      <div className="space-y-3">
        <h2 className="text-[15px] font-[650] text-foreground">二、核心业务积木（KPI 英雄卡 / Diff 审批卡）</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          <KpiHeroCard title="成交额" value="32,860" unit="元" delta="+12.4%" sub="期间已支付订单金额" />
          <KpiStatCard title="成交订单" value="214" unit="笔" delta="+8.1%" sub="成交客户 186 人" />
          <KpiStatCard title="客户转化率" value="15.1" unit="%" delta="+0.4 个百分点" sub="186 / 1,228 位客户" />
          <KpiStatCard
            title="估算节省工时"
            value="114.4"
            unit="小时"
            delta="+13.0%"
            deltaTone="brand"
            sub="每次有效会话按 6 分钟估算"
          />
        </div>

        <DiffApprovalCard
          title="AI 推荐账号分配变更（Diff 审批卡）"
          summary="检测到官网试听咨询窗日均 60 线索未托管，建议分配给已正式上岗的「小知 · 新客顾问」。"
          status={diffStatus}
          rows={[
            { type: "add", label: "新增绑定：官网试听咨询窗 → 小知 · 新客顾问", detail: "模式：智能分级发送" },
            { type: "keep", label: "保持不变：华东 01 / 华南 02 现有绑定与风控规则" },
          ]}
          onApprove={() => setDiffStatus("approved")}
          onReject={() => setDiffStatus("rejected")}
        />
      </div>

      {/* Section 3: Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card className="p-5">
          <h3 className="mb-3 text-[14px] font-[650] text-foreground">4 阶段梯形客户推进漏斗</h3>
          <CustomerFunnelChart counts={[842, 547, 328, 186]} rates={["100%", "65.0%", "60.0%", "56.7%"]} />
        </Card>
        <Card className="p-5 space-y-3">
          <h3 className="text-[14px] font-[650] text-foreground">评测环形总分 + 4 维对比 + 影子趋势</h3>
          <div className="flex items-center gap-4">
            <ExamScoreDonut score={95} passed />
            <div className="flex-1">
              <ExamDimensionBars examCases={EXAM_CASES_BASE} />
            </div>
          </div>
          <ShadowTrendChart days={SHADOW_DAYS_DATA} />
        </Card>
      </div>

      <Card className="p-5">
        <h3 className="mb-3 text-[14px] font-[650] text-foreground">交互式可缩放 SOP 有向流程图</h3>
        <SopFlowGraph nodes={assets.sop.nodes} />
      </Card>

      {/* Section 4: Empty & Error States */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <PageEmpty title="空状态标准样板" actionLabel="立即创建" onAction={() => {}} />
        <PageError title="异常状态标准样板" onRetry={() => {}} />
      </div>

      <Dialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        title="Radix Dialog 生产级弹窗"
        subtitle="自带焦点锁定、ESC 关闭与 Portal 层级隔离"
        footer={
          <Button variant="primary" size="sm" onClick={() => setDialogOpen(false)}>
            确认关闭
          </Button>
        }
      >
        <p className="text-[13px] text-[var(--sa-ink-body)]">
          所有颜色、边框与圆角均自动跟随当前浅色/暗黑主题与品牌皮肤切换。
        </p>
      </Dialog>
    </div>
  );
}
