# Build with AI — 課程範例專案

> Wiwynn × Dean Lin AI 共創課程範例專案
> 課程講義：[deanlin.net/course/wiwynn](https://deanlin.net/course/wiwynn)

## 專案簡介

這個 repo 是一個 **「AI 協作開發」教學示範**，把兩件事放在同一個工作區：

1. **可重用的 Agent Skills** — 將常見開發流程（commit、PR、命名分支、產生測試案例…）封裝成 prompt 腳本，並 **同步鏡像到多個 AI 工具的設定目錄**（Claude Code、Cursor、Gemini、GitHub Copilot、Codex、Factory、OpenCode 等），讓任一工具都能驅動相同流程。
2. **OpenSpec 規格驅動開發** — 以 `openspec/` 管理「正在進行的變更（changes）」與「目前真實規格（specs）」，由 AI 產出 proposal → design → spec deltas → tasks，實作完成後 archive 同步成主規格。
3. **車輛管理系統 MVP（`apps/web/`）** — 完整的 React + TypeScript + MSW 前端示範，由前述 OpenSpec 流程一次建構出來，作為「AI 從規格到實作」的端到端範例。

| 區塊 | 路徑 | 用途 |
|------|------|------|
| Agent Skills | `.claude/skills/`、`.cursor/skills/`、`.codex/skills/`…（8 個鏡像） | 各 AI 工具的 prompt 腳本 |
| Slash commands | `.claude/commands/opsx-*.md` | Claude Code 的 `/opsx-*` 入口 |
| OpenSpec | `openspec/specs/`、`openspec/changes/` | 規格與變更提案 |
| 範例 App | `apps/web/` | 車輛管理系統前端 MVP |
| 練習 Skill 範例 | `src/skills/echo.js` | 教材：故意違反 ESLint 規則 |

## 內建 Skills

| Skill | 說明 |
|-------|------|
| `git-smart-commit` | 將雜亂的 git 變更依功能邏輯自動拆分成多個 conventional commit |
| `git-pr-description` | 根據 branch 差異自動產生 Pull Request 的 Title 與 Description |
| `git-branch-name` | 根據變更內容設計符合 kebab-case 命名規則的分支名稱 |
| `gen-test-cases` | 根據選取的程式碼或功能範圍自動產生測試案例與測試程式 |
| `openspec-*` / `opsx-*` | OpenSpec 工作流：propose、apply、archive、verify… |

## 啟動方式

### 1. 共通前置作業

| 工具 | 用途 | 取得 |
|------|------|------|
| Node.js ≥ 20 | 執行 root 與 `apps/web/` 的所有 npm 指令 | <https://nodejs.org/> |
| Git | 必要 | <https://git-scm.com/> |
| AI 工具（任選） | 觸發 Skills | [Claude Code](https://claude.ai/code) / Cursor / Gemini / Copilot 等 |
| OpenSpec CLI（可選） | 直接從命令列操作 OpenSpec | `npm i -g openspec` |

clone repo 並安裝 root 依賴：

```bash
git clone <repo-url> wiwynn-ai-workshop
cd wiwynn-ai-workshop
npm install            # 安裝 root 依賴（ESLint、Jest、Husky）
```

### 2. 啟動 AI Skills

只要在專案目錄打開支援的 AI 工具，輸入 `/` 即可看到可用 Skills 清單。例如 Claude Code：

```bash
claude    # 在 repo 根啟動 Claude Code
```

然後在 prompt 區輸入：

- `/opsx-propose` — 開啟新 OpenSpec 變更
- `/opsx-apply` — 依 tasks.md 實作變更
- `/git-smart-commit` — 拆分並產生 conventional commits

> **多 AI 工具？** 同一份 Skills 已鏡像至 `.claude/`、`.cursor/`、`.codex/`、`.gemini/`、`.factory/`、`.opencode/`、`.github/`、`.agent/`，請依你使用的工具讀取對應目錄。修改 Skill 時請同步更新所有鏡像。

### 3. 啟動車輛管理系統（apps/web）

```bash
cd apps/web
npm install
npm run dev          # 啟動開發伺服器（自動載入 MSW Mock API）
```

開啟瀏覽器到 <http://localhost:5173> 即可使用。

#### Demo 帳號（DEMO ONLY，僅供 MVP 驗收）

| 帳號 | 密碼 | 角色 | 權限 |
|------|------|------|------|
| `admin` | `admin123` | 管理者 | 儀表板 · 車輛 CRUD · 員工 CRUD |
| `user`  | `user123`  | 一般使用者 | 儀表板 · 車輛 CRUD（員工頁回 403）|

#### 其他指令

```bash
npm run build        # 產生 production build (tsc + vite)
npm run preview      # 預覽 production bundle（預設不啟用 MSW；如需 mock 請設 VITE_USE_MOCK=true）
npm run test         # 執行 vitest 單元 / 元件測試
npm run lint         # ESLint
```

> 重新整理頁面後資料會重置為 seed（10 筆車輛、5 筆員工）— MVP 為 in-memory mock，並不真正持久化。如需手動重置，可呼叫 `POST /api/_reset`。

### 4. 操作 OpenSpec（選用）

```bash
openspec list                   # 列出進行中的 changes
openspec list --specs           # 列出主規格
openspec status --change <name> # 查看 artifact 進度
openspec validate <name>        # 驗證 change 結構
openspec archive <name> --yes   # 將完成的 change 同步到主規格並歸檔
```

## 自訂 Skills

每個 Skill 的核心是 `SKILL.md`，描述該 Skill 的運作流程與規則。你可以：

- 直接修改現有 Skill 的行為
- 新增自己的 Skill 目錄與 `SKILL.md`
- 將 Skill 邏輯移植到其他 AI Agent 平台

> **重要**：本 repo 的 Skills 鏡像於 8 個 agent 目錄。修改一處後請同步其他鏡像，避免不同 AI 工具行為發散。

## 專案文件

- [`CLAUDE.md`](./CLAUDE.md) — 給 Claude Code 的長期工作指南（架構、常用指令、不變式）
- [`openspec/config.yaml`](./openspec/config.yaml) — OpenSpec artifact 產生時餵給 AI 的專案 context 與 per-artifact 規則
- [`openspec/specs/`](./openspec/specs) — 5 個 capability 主規格（auth / dashboard / vehicle-management / employee-management / mock-api）
- [`openspec/changes/archive/`](./openspec/changes/archive) — 已歸檔的歷史 change 提案，可追溯設計脈絡
