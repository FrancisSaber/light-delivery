# Sales Agent Web（正式生产底座 · Demo 即生产 UI 资产）

## 快速启动
```bash
pnpm install
pnpm dev --port 5190
```

## 全量工程与设计规范门禁（提交前必跑）
```bash
pnpm verify
# 依次执行：
# 1. pnpm typecheck     (TypeScript strict 校验)
# 2. pnpm lint          (ESLint 9 + 禁止 *View.tsx 调网络接口)
# 3. pnpm check:tokens  (拦截硬编码 #hex、bg-white、裸色板、原生 <select>/<dialog>)
# 4. pnpm build         (生产包构建)
```

## 常用 Mock 模式 URL 参数
- `/overview?mock=1` — 经营概览（正常态）
- `/overview?mock=1&scenario=loading` / `empty` / `error` — 一键预览骨架屏 / 空态 / 异常态
- `/overview?mock=1&brand=hellotosold&theme=dark` — 预览海外 HelloToSold 皮肤 + 暗黑模式
- `/inbox?mock=1` — 四栏会话工作台（支持 Cmd/Ctrl+V 粘贴截图与文件、1280px 降级）
- `/onboarding?mock=1&preset=zlkt` — 直达「之了课堂」轻交付 7 阶段资产核对环节
- `/playground` — 锁死的 18 个核心零件验收画廊页（交互签收专用）
