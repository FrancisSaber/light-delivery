import { useState } from "react";
import { Minus, Plus, RotateCcw } from "lucide-react";
import { cn } from "@/lib/utils";
import type { ExamCase, ShadowDay, SopNode } from "@/api/contracts";

/* ==========================================================================
 * 1. CustomerFunnelChart —— 4 阶段梯形客户推进漏斗（全 CSS 变量，支持暗黑模式）
 * ========================================================================== */
const FUNNEL_STAGES = [
  {
    key: "icebreak",
    label: "破冰",
    colorVar: "var(--sa-funnel-1)",
    topLeftY: 4,
    topRightY: 14,
    bottomRightY: 66,
    bottomLeftY: 76,
    subLabel: "漏斗起点",
    definition: "新客首次完成添加/进线，并由数字人成功发出首轮开场触达且获得客户回应。",
  },
  {
    key: "discover",
    label: "挖需",
    colorVar: "var(--sa-funnel-2)",
    topLeftY: 16,
    topRightY: 23,
    bottomRightY: 57,
    bottomLeftY: 64,
    subLabel: "上阶段 → 本阶段",
    definition: "已收集至少 2 项核心画像字段（如备考身份、财会基础或每日可学时长）。",
  },
  {
    key: "intent",
    label: "强需",
    colorVar: "var(--sa-funnel-3)",
    topLeftY: 25,
    topRightY: 31,
    bottomRightY: 49,
    bottomLeftY: 55,
    subLabel: "上阶段 → 本阶段",
    definition: "客户主动询价、领取试听课或就班型权益展开多轮深入对比。",
  },
  {
    key: "deal",
    label: "成单",
    colorVar: "var(--sa-funnel-4)",
    topLeftY: 32,
    topRightY: 32,
    bottomRightY: 48,
    bottomLeftY: 48,
    subLabel: "上阶段 → 本阶段",
    definition: "客户在统计周期内完成课程支付订单（含通过人工接管协助成交）。",
  },
] as const;

export function CustomerFunnelChart({
  counts,
  rates,
}: {
  counts: [number, number, number, number];
  rates: [string, string, string, string];
}) {
  const [selectedKey, setSelectedKey] = useState<string | null>(null);
  const selectedStage = FUNNEL_STAGES.find((s) => s.key === selectedKey) || null;

  return (
    <div>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
        {FUNNEL_STAGES.map((st, idx) => {
          const active = selectedKey === st.key;
          return (
            <button
              key={st.key}
              type="button"
              onClick={() => setSelectedKey(active ? null : st.key)}
              className={cn(
                "group flex flex-col rounded-[var(--sa-radius-sm)] p-1.5 text-start transition",
                active
                  ? "bg-[var(--sa-surface-subtle)] ring-1 ring-[var(--sa-brand-soft-border)]"
                  : "hover:bg-[var(--sa-surface-chrome)]"
              )}
            >
              <div className="flex items-center gap-1.5 text-[12px] font-medium text-[var(--sa-ink-secondary)]">
                <span className="h-2 w-2 rounded-[2px]" style={{ background: st.colorVar }} />
                <span>{st.label}</span>
              </div>
              <div className="mt-1 flex items-baseline gap-1">
                <span className="text-[22px] font-[650] text-foreground tabular-nums">
                  {counts[idx]}
                </span>
                <span className="text-[12px] text-muted-foreground">人</span>
              </div>

              <div className="mt-3 w-full">
                <svg viewBox="0 0 140 80" preserveAspectRatio="none" className="block h-[74px] w-full">
                  <polygon
                    points={`0,${st.topLeftY} 140,${st.topRightY} 140,${st.bottomRightY} 0,${st.bottomLeftY}`}
                    fill={st.colorVar}
                    className="transition-opacity group-hover:opacity-90"
                  />
                </svg>
              </div>

              <div className="mt-2.5 text-[11px] text-muted-foreground">{st.subLabel}</div>
              <div className="mt-0.5 text-[13px] font-[650] text-card-foreground tabular-nums">
                {rates[idx]}
              </div>
            </button>
          );
        })}
      </div>

      <div className="mt-3 flex items-center gap-1.5 border-t border-[var(--sa-border-hairline)] pt-2.5 text-[11.5px] text-muted-foreground">
        <span className="inline-flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded-full border border-[var(--sa-border-strong)] text-[9px]">
          i
        </span>
        {selectedStage ? (
          <span className="text-[var(--sa-ink-body)]">
            <b className="text-primary">{selectedStage.label}阶段定义：</b>
            {selectedStage.definition}
          </span>
        ) : (
          <span>同一批客户可到达多个阶段，人数不相加；点击阶段查看定义。</span>
        )}
      </div>
    </div>
  );
}

/* ==========================================================================
 * 2. SopFlowGraph —— 交互式可缩放 SOP 有向流程图（全 CSS 变量）
 * ========================================================================== */
const NODE_LAYOUT = [
  { x: 24, y: 24, w: 220, h: 112, trigType: "事件触发", trigTone: "evt" },
  { x: 296, y: 24, w: 220, h: 112, trigType: "条件触发", trigTone: "cond" },
  { x: 568, y: 24, w: 220, h: 112, trigType: "条件触发", trigTone: "cond" },
  { x: 296, y: 196, w: 220, h: 112, trigType: "意图触发", trigTone: "branch" },
  { x: 568, y: 196, w: 220, h: 112, trigType: "收口/转人工", trigTone: "end" },
] as const;

const TRIG_BADGE: Record<string, string> = {
  evt: "bg-accent text-primary border-[var(--sa-brand-soft-border)]",
  cond: "bg-[var(--sa-success-bg)] text-[var(--sa-success-fg)] border-[var(--sa-success-border)]",
  branch: "bg-[var(--sa-warning-bg)] text-[var(--sa-warning-fg)] border-[var(--sa-warning-border)]",
  end: "bg-[var(--sa-danger-bg)] text-[var(--sa-danger-fg)] border-[var(--sa-danger-border)]",
};

export function SopFlowGraph({
  nodes,
  onSelectNode,
}: {
  nodes: SopNode[];
  onSelectNode?: (node: SopNode) => void;
}) {
  const [zoom, setZoom] = useState(0.88);
  const clamp = (n: number) => Math.max(0.65, Math.min(1.25, Number(n.toFixed(2))));

  return (
    <div className="space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-4 text-[11.5px] text-[var(--sa-ink-secondary)]">
          <span className="inline-flex items-center gap-1.5">
            <svg width="32" height="10" viewBox="0 0 36 10">
              <path d="M1 5h25" stroke="var(--sa-chart-edge)" strokeWidth="1.8" fill="none" />
              <path d="M27 1.5 34 5 27 8.5Z" fill="var(--sa-chart-edge)" />
            </svg>
            <span>顺序流程</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <svg width="32" height="10" viewBox="0 0 36 10">
              <path
                d="M1 5h25"
                stroke="var(--sa-chart-branch)"
                strokeWidth="1.8"
                strokeDasharray="6 4"
                fill="none"
              />
              <path d="M27 1.5 34 5 27 8.5Z" fill="var(--sa-chart-branch)" />
            </svg>
            <span>客户反馈分支</span>
          </span>
        </div>

        <div className="inline-flex items-center gap-1 rounded-[var(--sa-radius-xs)] border border-border bg-card px-1 py-0.5 text-[11px] text-[var(--sa-ink-secondary)]">
          <button
            type="button"
            onClick={() => setZoom((z) => clamp(z - 0.1))}
            className="flex h-5 w-5 items-center justify-center rounded hover:bg-[var(--sa-surface-hover)]"
            aria-label="缩小"
          >
            <Minus className="h-3 w-3" />
          </button>
          <span className="min-w-[38px] text-center font-medium tabular-nums">
            {Math.round(zoom * 100)}%
          </span>
          <button
            type="button"
            onClick={() => setZoom((z) => clamp(z + 0.1))}
            className="flex h-5 w-5 items-center justify-center rounded hover:bg-[var(--sa-surface-hover)]"
            aria-label="放大"
          >
            <Plus className="h-3 w-3" />
          </button>
          <button
            type="button"
            onClick={() => setZoom(0.88)}
            className="flex h-5 w-5 items-center justify-center rounded hover:bg-[var(--sa-surface-hover)]"
            aria-label="重置缩放"
          >
            <RotateCcw className="h-3 w-3" />
          </button>
        </div>
      </div>

      <div
        className="overflow-auto rounded-[var(--sa-radius-sm)] border border-border bg-[var(--sa-chart-canvas)]"
        style={{
          backgroundImage: "radial-gradient(var(--sa-chart-dot) 1px, transparent 1px)",
          backgroundSize: "16px 16px",
        }}
      >
        <div style={{ width: 820 * zoom, height: 344 * zoom, position: "relative" }}>
          <div
            style={{
              width: 820,
              height: 344,
              transform: `scale(${zoom})`,
              transformOrigin: "top left",
              position: "relative",
            }}
          >
            <svg width="820" height="344" viewBox="0 0 820 344" className="pointer-events-none absolute inset-0">
              <defs>
                <marker id="sa-arr-main" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse">
                  <path d="M0 1.5 L9 5 L0 8.5 z" fill="var(--sa-chart-edge)" />
                </marker>
                <marker id="sa-arr-branch" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse">
                  <path d="M0 1.5 L9 5 L0 8.5 z" fill="var(--sa-chart-branch)" />
                </marker>
              </defs>

              <path d="M244 80 L292 80" stroke="var(--sa-chart-edge)" strokeWidth="1.8" fill="none" markerEnd="url(#sa-arr-main)" />
              <path d="M516 80 L564 80" stroke="var(--sa-chart-edge)" strokeWidth="1.8" fill="none" markerEnd="url(#sa-arr-main)" />
              <path d="M678 136 C678 168, 406 160, 406 192" stroke="var(--sa-chart-edge)" strokeWidth="1.8" fill="none" markerEnd="url(#sa-arr-main)" />
              <path d="M516 252 L564 252" stroke="var(--sa-chart-edge)" strokeWidth="1.8" fill="none" markerEnd="url(#sa-arr-main)" />

              <path d="M134 136 C134 252, 210 252, 292 252" stroke="var(--sa-chart-branch)" strokeWidth="1.7" strokeDasharray="6 4" fill="none" markerEnd="url(#sa-arr-branch)" />
              <text x="144" y="238" fill="var(--sa-warning-fg)" fontSize="10.5" fontWeight="600">
                首轮直接问价
              </text>

              <path d="M406 136 C406 168, 678 160, 678 192" stroke="var(--sa-chart-branch)" strokeWidth="1.5" strokeDasharray="5 4" fill="none" opacity="0.85" markerEnd="url(#sa-arr-branch)" />
              <text x="530" y="164" fill="var(--sa-warning-fg)" fontSize="10.5" fontWeight="600">
                触发红线转人工
              </text>
            </svg>

            {nodes.slice(0, 5).map((node, idx) => {
              const pos = NODE_LAYOUT[idx];
              return (
                <button
                  key={node.id}
                  type="button"
                  onClick={() => onSelectNode?.(node)}
                  style={{ left: pos.x, top: pos.y, width: pos.w, height: pos.h }}
                  className="absolute flex flex-col justify-between rounded-[var(--sa-radius-sm)] border border-[var(--sa-border-strong)] bg-card p-3 text-start shadow-[var(--sa-shadow-xs)] transition-all hover:border-ring hover:bg-[var(--sa-surface-chrome)]"
                >
                  <div>
                    <div className="flex items-center justify-between gap-1.5">
                      <span className="text-[11px] font-semibold text-muted-foreground tabular-nums">
                        STAGE {node.step}
                      </span>
                      <span className={cn("rounded-full border px-1.5 py-0.2 text-[10px] font-semibold", TRIG_BADGE[pos.trigTone])}>
                        {pos.trigType}
                      </span>
                    </div>
                    <div className="mt-1 truncate text-[13px] font-[650] text-foreground">
                      {node.name}
                    </div>
                    <p className="mt-1 line-clamp-2 text-[11px] leading-[1.45] text-[var(--sa-ink-secondary)]">
                      {node.action}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ==========================================================================
 * 3. ExamScoreDonut & ExamDimensionBars（全 CSS 变量）
 * ========================================================================== */
export function ExamScoreDonut({ score, passed }: { score: number; passed: boolean }) {
  const size = 86;
  const stroke = 8;
  const r = (size - stroke) / 2;
  const circ = 2 * Math.PI * r;
  const offset = circ * (1 - Math.max(0, Math.min(100, score)) / 100);
  const fg = passed ? "var(--sa-success-fg)" : "var(--sa-danger-fg)";
  const track = passed ? "var(--sa-success-border)" : "var(--sa-danger-border)";

  return (
    <div className="relative flex h-[86px] w-[86px] shrink-0 items-center justify-center">
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={track} strokeWidth={stroke} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={fg}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circ}
          strokeDashoffset={offset}
          style={{ transition: "stroke-dashoffset 0.55s ease" }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-[21px] font-[650] leading-none tabular-nums" style={{ color: fg }}>
          {score}
        </span>
        <span className="mt-0.5 text-[10px] font-medium text-muted-foreground">综合分</span>
      </div>
    </div>
  );
}

export function ExamDimensionBars({ examCases }: { examCases: ExamCase[] }) {
  return (
    <div className="rounded-[var(--sa-radius-sm)] border border-border bg-[var(--sa-surface-chrome)] p-3.5">
      <div className="mb-2.5 flex items-center justify-between text-[11.5px]">
        <span className="font-semibold text-card-foreground">4 项核心能力得分分布</span>
        <span className="text-muted-foreground">虚线为 85 分达标线</span>
      </div>
      <div className="space-y-2.5">
        {examCases.map((c) => (
          <div key={c.id} className="space-y-1">
            <div className="flex items-center justify-between text-[12px]">
              <span className="font-medium text-[var(--sa-ink-body)]">{c.dimension}</span>
              <span
                className={cn(
                  "font-semibold tabular-nums",
                  c.pass ? "text-[var(--sa-success-fg)]" : "text-[var(--sa-danger-fg)]"
                )}
              >
                {c.score} 分 {c.pass ? "· 达标" : "· 待补强"}
              </span>
            </div>
            <div className="relative h-2.5 w-full overflow-hidden rounded-full bg-muted">
              <div
                className="h-full rounded-full transition-all duration-500"
                style={{
                  width: `${c.score}%`,
                  background: c.pass ? "var(--sa-brand-primary)" : "var(--sa-danger-fg)",
                }}
              />
              <span
                className="pointer-events-none absolute top-0 bottom-0 border-s border-dashed border-muted-foreground/70"
                style={{ left: "85%" }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ==========================================================================
 * 4. ShadowTrendChart —— 影子模式 3 天趋势图（全 CSS 变量）
 * ========================================================================== */
export function ShadowTrendChart({ days }: { days: ShadowDay[] }) {
  const width = 460;
  const height = 148;
  const padL = 38;
  const padR = 42;
  const padT = 18;
  const padB = 26;
  const innerW = width - padL - padR;
  const innerH = height - padT - padB;

  const yOf = (pct: number) => padT + innerH * (1 - (Math.max(70, Math.min(100, pct)) - 70) / 30);
  const xOf = (idx: number) => (days.length <= 1 ? padL + innerW / 2 : padL + (innerW * idx) / (days.length - 1));

  const adoptionPath = days.map((d, i) => `${i === 0 ? "M" : "L"} ${xOf(i)} ${yOf(d.adoptionRate)}`).join(" ");
  const sopPath = days.map((d, i) => `${i === 0 ? "M" : "L"} ${xOf(i)} ${yOf(d.sopRate)}`).join(" ");
  const y85 = yOf(85);

  return (
    <div className="rounded-[var(--sa-radius-sm)] border border-border bg-[var(--sa-surface-chrome)] p-3.5">
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-[11.5px]">
        <span className="font-semibold text-card-foreground">
          影子观察 3 天表现趋势（采纳率 & SOP 遵循率）
        </span>
        <div className="flex items-center gap-3 text-[11px] text-muted-foreground">
          <span className="inline-flex items-center gap-1">
            <span className="h-2 w-2 rounded-full bg-primary" />
            回复采纳率
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="h-2 w-2 rounded-full bg-[var(--sa-success-fg)]" />
            SOP 遵循率
          </span>
        </div>
      </div>

      <svg viewBox={`0 0 ${width} ${height}`} className="h-[148px] w-full">
        {[100, 90, 80, 70].map((v) => {
          const y = yOf(v);
          return (
            <g key={v}>
              <line x1={padL} y1={y} x2={width - padR} y2={y} stroke="var(--sa-chart-grid)" strokeWidth="1" />
              <text x={padL - 6} y={y + 3.5} textAnchor="end" fontSize="10" fill="var(--sa-ink-muted)">
                {v}%
              </text>
            </g>
          );
        })}

        <line x1={padL} y1={y85} x2={width - padR} y2={y85} stroke="var(--sa-chart-branch)" strokeWidth="1" strokeDasharray="4 3" />
        <text x={width - padR} y={y85 - 4} textAnchor="end" fontSize="9.5" fill="var(--sa-warning-fg)">
          85% 上岗基线
        </text>

        {days.map((d, i) => {
          const bx = xOf(i) - 14;
          const bh = Math.min(innerH * 0.55, (d.conversations / 35) * innerH * 0.55);
          return <rect key={d.day} x={bx} y={padT + innerH - bh} width="28" height={bh} rx="4" fill="var(--sa-brand-soft)" />;
        })}

        <path d={sopPath} fill="none" stroke="var(--sa-success-fg)" strokeWidth="2.2" strokeLinecap="round" />
        <path d={adoptionPath} fill="none" stroke="var(--sa-brand-primary)" strokeWidth="2.2" strokeLinecap="round" />

        {days.map((d, i) => (
          <g key={d.day}>
            <circle cx={xOf(i)} cy={yOf(d.sopRate)} r="3.8" fill="var(--sa-surface)" stroke="var(--sa-success-fg)" strokeWidth="2" />
            <text x={xOf(i)} y={yOf(d.sopRate) - 8} textAnchor="middle" fontSize="10" fontWeight="600" fill="var(--sa-success-fg)">
              {d.sopRate}%
            </text>
            <circle cx={xOf(i)} cy={yOf(d.adoptionRate)} r="3.8" fill="var(--sa-surface)" stroke="var(--sa-brand-primary)" strokeWidth="2" />
            <text x={xOf(i)} y={yOf(d.adoptionRate) + 14} textAnchor="middle" fontSize="10" fontWeight="600" fill="var(--sa-brand-primary)">
              {d.adoptionRate}%
            </text>
            <text x={xOf(i)} y={height - 6} textAnchor="middle" fontSize="10.5" fill="var(--sa-ink-secondary)">
              Day {d.day} ({d.conversations}组)
            </text>
          </g>
        ))}
      </svg>
    </div>
  );
}
