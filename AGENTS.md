# AGENTS.md — Sales Agent 生产级 UI 与 Demo 开发约束规范

> 本仓库遵循 **「Demo 即生产 UI 资产」** 架构。所有人类开发者与 AI 编程助手（Antigravity / Cursor / Claude Code / Copilot）在编写或修改任何页面前必须严格遵守本规范。

## 1. 固定技术栈与唯一视觉源
- **底座**：`React 19 + TypeScript (strict) + Vite 7 + Tailwind CSS v4 + 官方 shadcn/ui (Radix UI + CVA) + React Router v7`
- **唯一视觉源**：`src/styles/token.css`（三层变量：基础色板 → 业务语义 → Tailwind `@theme` + `.dark` + `[data-brand]`）
- **字体铁律**：严格保持 `1214` 原版渲染（`PingFang SC`、`letter-spacing: 0`、标题 `font-weight: 650`、**禁止添加 `-webkit-font-smoothing: antialiased`**）。

## 2. 业务场景 → 语义类名速查表（禁止写裸色值和 `bg-white`）
| 业务场景 | 正确写法 | 禁止写法 |
| :--- | :--- | :--- |
| 页面大背景 | `bg-background` / `bg-[var(--sa-canvas)]` | `bg-[#f5f7fa]`、`bg-slate-50` |
| 卡片 / 面板 / 侧边栏底 | `bg-card` / `bg-[var(--sa-surface)]` | `bg-white`、`bg-[#fff]` |
| 柔灰底 / 副区底 | `bg-[var(--sa-surface-chrome)]` / `bg-[var(--sa-surface-subtle)]` | `bg-gray-50` |
| 品牌深蓝英雄卡 / 主按钮 | `bg-[var(--sa-brand-navy)] text-[var(--sa-on-brand)]` | `bg-[#0B2842] text-white` |
| 交互主蓝 / 选中态 | `bg-primary text-primary-foreground` | `bg-blue-600` |
| 浅蓝柔底 | `bg-accent text-accent-foreground` | `bg-blue-50` |
| 文字层级（主/正文/次/弱） | `text-foreground` / `text-[var(--sa-ink-body)]` / `text-[var(--sa-ink-secondary)]` / `text-muted-foreground` | `text-[#172b3a]`、`text-gray-500` |
| 边框 | `border-border` / `border-[var(--sa-border-hairline)]` | `border-[#e2e9ef]` |
| 成功 / 警示 / 危险 | `bg-[var(--sa-success-bg)] text-[var(--sa-success-fg)]`（`warning` / `danger` 同理） | `bg-green-50 text-green-700` |
| 方向间距（兼容 RTL） | `ps-3 pe-3 ms-2 text-start` | 尽量避免写死 `pl-3 pr-3` |

## 3. 锁死的零件词典（严禁在业务页重复造轮子）
- **原子控件（`@/components/ui/`）**：`Button`、`Card`、`Badge`、`Chip`、`Input`、`Textarea`、`Select`（Radix）、`Dialog`（Radix）、`Tabs`（Radix）、`Switch`（Radix）、`RadioGroup`（Radix）、`Popover`（Radix）、`DataTable`（TanStack Table）
- **业务积木（`@/components/patterns/`）**：`AppSidebar`、`KpiHeroCard`、`KpiStatCard`、`TodoAlertCard`、`AiDraftCard`、`DiffApprovalCard`、`PageStates（PageSkeleton / PageEmpty / PageError）`、`DemoToolbar`
- **业务图表（`@/components/charts/`）**：`CustomerFunnelChart`、`SopFlowGraph`、`ExamScoreDonut`、`ExamDimensionBars`、`ShadowTrendChart`
- **克制红线**：单屏高饱和主按钮 ≤ 1 个；严禁在业务页手写原生 `<select>` / `<dialog>`。

## 4. View / Page / Mock 双模规范
- **`src/pages/<mod>/<Mod>View.tsx`**：纯展示组件，仅接收 Props，**严禁调用 `fetch` 或导入 `@/api/*`**；必须支持 `loading / empty / error / ready` 4 种状态。
- **`src/pages/<mod>/<Mod>Page.tsx`**：双模容器，通过 `isDemoMode()` 决定使用 `src/mocks/<mod>.mock.ts` 还是未来真实 API。

## 5. 提交前强制验证命令
```bash
pnpm verify   # 依次执行 typecheck + eslint + check:tokens + vite build
```
