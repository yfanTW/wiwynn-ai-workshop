import js from "@eslint/js";

export default [
  js.configs.recommended,
  {
    rules: {
      "no-unused-vars": "error",
      "no-console": "warn",
      "eqeqeq": ["error", "always"],
      "prefer-const": "error",
      "no-var": "error",
    },
  },
  {
    files: ["**/__tests__/**/*.js", "**/*.test.js"],
    languageOptions: {
      globals: {
        describe: "readonly",
        it: "readonly",
        expect: "readonly",
        beforeEach: "readonly",
        afterEach: "readonly",
        beforeAll: "readonly",
        afterAll: "readonly",
      },
    },
  },
  {
    ignores: [
      "**/node_modules/",
      "**/coverage/",
      "**/dist/",
      "**/build/",
      "**/.vite/",
      // apps/web 有自己的 ESLint / TypeScript 設定，由其專案內 npm run lint 處理
      "apps/web/",
      // 教學用範例：刻意違反 7 條 lint 規則供學員以 AI 練習修復
      "src/skills/echo.js",
    ],
  },
];
