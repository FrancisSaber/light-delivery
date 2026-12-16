# CLAUDE.md

请先完整阅读并严格遵守根目录的 @AGENTS.md 规范。

## 快速执行铁律（每次任务必查）
1. **改动范围**：交互/原型迭代默认只修改 `src/pages/**`、`src/mocks/**` 或 `src/styles/token.css`；**严禁**擅自安装新依赖（改 `package.json`）、魔改 `src/components/ui/*`、或通过修改门禁配置 / 加 `token-lint-ignore` 来绕过校验。
2. **零硬编码色值**：业务代码中严禁出现 `#hex`、`bg-white`、Tailwind 裸色板（如 `bg-blue-500`、`text-gray-500`）和原生 `<select>` / `<dialog>`；所有颜色必须使用 `src/styles/token.css` 的语义变量或语义类，确保浅色/暗黑模式与双品牌切换正常。
3. **复用锁死积木**：原子控件从 `@/components/ui` 引入，业务积木从 `@/components/patterns` 引入（AI 流式对话复用 `AssistantChatThread` / `@assistant-ui/react`）。
4. **分层隔离**：`*View.tsx` 保持纯展示，严禁调用 `fetch` 或导入非 `contracts` 的 `@/api/*` 模块；文案统一使用「Mock 模式（`?mock=1`）」。
5. **收尾必跑门禁**：任何代码修改结束后，必须运行 `pnpm verify` 并确保全部通过（0 报错、0 违规）。
