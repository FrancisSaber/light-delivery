# AGENTS.md — Sales Agent 生产级 UI 与 Mock 原型开发约束规范

> 本仓库遵循 **「Demo 即生产 UI 资产」** 架构。所有人类开发者、交互设计师与 AI 编程助手（Codex / Claude Code / Antigravity / Cursor / Copilot）在编写或修改任何代码前，必须严格遵守本规范。

---

## 1. 固定技术栈与唯一视觉源
- **底座**：`React 19 + TypeScript 5.8 (strict) + Vite 7 + Tailwind CSS v4 + 官方 shadcn/ui (Radix UI + CVA) + React Router v7 + @tanstack/react-table + @assistant-ui/react`
- **唯一视觉源**：`src/styles/token.css`（三层变量：基础色板 → 业务语义 → Tailwind `@theme` + `.dark` + `[data-brand="hellotosold"]`）
- **字体铁律**：严格保持 `1214` 原版渲染（`PingFang SC`、`letter-spacing: 0`、标题 `font-weight: 650`、**禁止添加 `-webkit-font-smoothing: antialiased`**）。

---

## 2. 交互 / AI 改动边界（禁区清单）

### 允许修改的区域
- `src/pages/**`：业务页面布局、文案、交互流程与展示逻辑
- `src/mocks/**`：Mock 演示数据（`?mock=1` 模式）
- `src/styles/token.css`：品牌色、画布底色、文字层级、暗黑模式变量（**仅在明确需要调整视觉/品牌色时修改**）
- `src/components/patterns/**`：新增可复用业务积木前，先检查下方词典是否已有现成积木

### 严禁擅自修改的区域（红线）
1. **禁止擅自安装新依赖**：严禁修改 `package.json` / `pnpm-lock.yaml` 引入新 UI 库（如 Ant Design / MUI / Element）或第三方图表/聊天库；现有需求必须优先用已装组件解决。
2. **禁止魔改底层原子组件**：严禁直接改动 `src/components/ui/*`、`src/styles/index.css`、路由底座或全局构建配置（确需扩展请先与前端确认）。
3. **禁止绕过门禁**：严禁修改 `eslint.config.js`、`scripts/check-design-tokens.mjs`、`tsconfig*.json` 或 `.github/workflows/verify.yml`，**严禁在业务代码中添加 `token-lint-ignore` 或 `eslint-disable` 来跳过报错**。

---

## 3. 业务场景 → 语义类名速查表（禁止写裸色值和 `bg-white`）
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

---

## 4. 锁死的零件词典（严禁在业务页重复造轮子）
- **原子控件（`@/components/ui/`）**：`Button`、`Card`、`Badge`、`Chip`、`Input`、`Textarea`、`Select`（Radix）、`Dialog`（Radix）、`Tabs`（Radix）、`Switch`（Radix）、`RadioGroup`（Radix）、`Popover`（Radix）、`DataTable`（TanStack Table）
- **业务积木（`@/components/patterns/`）**：`AppSidebar`、`KpiHeroCard`、`KpiStatCard`、`TodoAlertCard`、`AiDraftCard`、`DiffApprovalCard`、`AssistantChatThread`（基于 `@assistant-ui/react` 的流式打字机对话积木，含停止生成/复制/重新生成）、`PageStates（PageSkeleton / PageEmpty / PageError）`、`DemoToolbar`（顶部 Mock 模式工具条）
- **业务图表（`@/components/charts/`）**：`CustomerFunnelChart`、`SopFlowGraph`、`ExamScoreDonut`、`ExamDimensionBars`、`ShadowTrendChart`
- **克制红线**：
  - 单屏高饱和主按钮 ≤ 1 个；
  - 严禁在业务页手写原生 `<select>` / `<dialog>`；
  - 新增 AI 对话/流式问答区域时，优先复用 `AssistantChatThread` 或 `@assistant-ui/react`，不要另起炉灶手写消息气泡。

---

## 5. View / Page / Mock 双模规范
- **统一命名**：界面与文档统一称作 **Mock 模式（`?mock=1`）**，不再称作 Demo 模式。
- **`src/pages/<mod>/<Mod>View.tsx`**：纯展示组件，仅接收 Props，**严禁调用 `fetch` 或导入 `@/api/*`（仅允许纯类型 `import type` 自 `@/api/contracts`）**；必须支持 `loading / empty / error / ready` 4 种状态。
- **`src/pages/<mod>/<Mod>Page.tsx`**：双模容器，通过 `isDemoMode()`（对应 `?mock=1`）决定使用 `src/mocks/<mod>.mock.ts` 还是未来真实 API。
- **双主题验证**：新增或修改 UI 后，必须同时检查**浅色模式**与**暗黑模式（`.dark`）**下均无刺眼白底或对比度失效。

---

## 6. 完成修改前的强制验证命令
每次改动完成后，**必须**在仓库根目录执行以下命令并确保 0 报错、0 违规后方可交付或提交：
```bash
pnpm verify   # 依次执行 typecheck + eslint + check:tokens + vite build
```
