/**
 * 静态设计规范门禁脚本（pnpm check:tokens）
 * 1. 拦截业务目录中的硬编码 #hex 颜色、Tailwind 裸色板（如 bg-blue-500）与 bg-white
 * 2. 拦截业务目录中手写原生 <select> / <dialog>（必须使用 @/components/ui）
 */
import fs from "node:fs";
import path from "node:path";

const TARGET_DIRS = [
  path.resolve("src/pages"),
  path.resolve("src/components/patterns"),
  path.resolve("src/components/charts"),
];

const RULES = [
  {
    name: "NO_HARDCODED_HEX",
    regex: /(?<!var\([^)]*)#[0-9a-fA-F]{3,8}\b/g,
    message: "禁止硬编码十六进制色值，请使用 src/styles/token.css 语义变量或 Tailwind 语义类。",
  },
  {
    name: "NO_BG_WHITE",
    regex: /\bbg-white(?:\/\d+)?\b/g,
    message: "禁止使用 bg-white（暗黑模式会刺眼），请改用 bg-card 或 bg-[var(--sa-surface)]。",
  },
  {
    name: "NO_RAW_TAILWIND_PALETTE",
    regex: /\b(?:bg|text|border)-(?:slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose)-\d{2,3}\b/g,
    message: "禁止使用 Tailwind 裸色板，请使用语义类（bg-primary / text-muted-foreground / bg-[var(--sa-success-bg)] 等）。",
  },
  {
    name: "NO_NATIVE_SELECT_OR_DIALOG",
    regex: /<(?:select|dialog)\b/g,
    message: "禁止手写原生 <select> 或 <dialog>，请从 @/components/ui 引入锁死的 Radix 组件。",
  },
];

function walk(dir) {
  if (!fs.existsSync(dir)) return [];
  const res = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) res.push(...walk(full));
    else if (/\.(ts|tsx)$/.test(entry.name)) res.push(full);
  }
  return res;
}

const violations = [];

for (const dir of TARGET_DIRS) {
  for (const file of walk(dir)) {
    const content = fs.readFileSync(file, "utf8");
    const lines = content.split("\n");
    lines.forEach((line, idx) => {
      if (line.includes("token-lint-ignore")) return;
      for (const rule of RULES) {
        rule.regex.lastIndex = 0;
        const m = rule.regex.exec(line);
        if (m) {
          violations.push({
            file: path.relative(process.cwd(), file),
            line: idx + 1,
            rule: rule.name,
            match: m[0],
            message: rule.message,
          });
        }
      }
    });
  }
}

if (violations.length > 0) {
  console.error(`\n❌ Design Token 门禁检查失败，共发现 ${violations.length} 处违规：\n`);
  for (const v of violations.slice(0, 40)) {
    console.error(`  ${v.file}:${v.line} [${v.rule}] "${v.match}" -> ${v.message}`);
  }
  process.exit(1);
}

console.log("✅ Design Token 与组件复用门禁检查全部通过（0 违规）。");
