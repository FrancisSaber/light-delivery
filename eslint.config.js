import js from "@eslint/js";
import globals from "globals";
import reactHooks from "eslint-plugin-react-hooks";
import tseslint from "typescript-eslint";

export default tseslint.config(
  { ignores: ["dist", "node_modules"] },
  {
    extends: [js.configs.recommended, ...tseslint.configs.recommended],
    files: ["src/**/*.{ts,tsx}"],
    languageOptions: {
      ecmaVersion: 2022,
      globals: globals.browser,
    },
    plugins: {
      "react-hooks": reactHooks,
    },
    rules: {
      ...reactHooks.configs.recommended.rules,
      "@typescript-eslint/no-explicit-any": "warn",
      "@typescript-eslint/no-unused-vars": ["warn", { argsIgnorePattern: "^_" }],
    },
  },
  // 门禁 1：禁止所有 *View.tsx 纯展示层耦合网络请求或后端 API
  {
    files: ["src/pages/**/*View.tsx"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: ["@/api/*", "!@/api/contracts", "**/api/*", "!**/api/contracts", "axios"],
              message: "纯展示层 *View.tsx 严禁直接导入 API 请求模块或网络库（仅允许纯类型契约 contracts），请通过 *Page.tsx 容器层以 Props 传入。",
            },
          ],
        },
      ],
      "no-restricted-globals": [
        "error",
        {
          name: "fetch",
          message: "纯展示层 *View.tsx 严禁直接调用 fetch，请放到 *Page.tsx 或 src/api/。",
        },
      ],
    },
  }
);
