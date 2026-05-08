## Context

Repo `wiwynn-ai-workshop` 目前是一個以 AI workshop 為主的多 skill 工作區，根目錄已有 `.husky` pre-commit hook、ESLint 設定，以及多個 agent skill 子目錄。本 change 將首次在 repo 中導入完整 React 前端應用程式，必須避免污染既有 skill 結構，同時與現有的 lint/format 工具鏈相容。

需求來源：proposal.md。本系統為 MVP，以「最快驗證 UI/UX + 資料模型」為優先，後端先以 MSW Mock 取代真實 API，待商業價值確認後再串接後端。

## Goals / Non-Goals

**Goals:**
- 在 repo 內建立獨立、可獨立啟動的前端專案目錄
- 以 shadcn/ui + Magic UI 為主視覺，達到專業級 UI 質感
- 以 MSW 攔截 fetch / XHR，提供與真實 REST API 同等的 contract，讓未來切換真實後端時前端程式碼變更最小
- 角色權限在 **路由層** 與 **API 層 (MSW handlers)** 雙重把關
- 開發者拉下 repo 後，`pnpm install && pnpm dev` 即可啟動

**Non-Goals:**
- 不實作真實後端、資料庫、密碼雜湊、CSRF、refresh token
- 不做 i18n、不做 dark/light mode 切換 (預設 system)
- 不做 E2E 測試（MVP 僅需基本單元測試）
- 不做 RBAC 矩陣化權限管理（角色硬編碼為 admin / user 兩種）
- 不做檔案上傳、車輛照片管理
- 不發佈到生產環境

## Decisions

### D1. 專案目錄結構
**選擇：** 在 repo 根目錄建立 `apps/web/` 作為前端應用根目錄。

**Why：** repo 是 monorepo 風格（已有 `.agent/`、`.claude/` 等多個工具集合）。`apps/web/` 留出未來新增 `apps/api/`、`packages/shared/` 的擴充空間，且與 root level 工具設定（husky、eslint）保持隔離。

**Alternatives：** 直接放在 repo 根目錄 → 會與既有 skill / config 混雜，棄用。

### D2. 建構工具
**選擇：** Vite + React 18 + TypeScript。

**Why：** 啟動快、HMR 體驗佳、shadcn/ui 官方範例皆使用 Vite。CRA 已停止維護，Next.js 對 MVP 過重且 SSR 與 MSW 整合較複雜。

### D3. UI 元件
**選擇：** shadcn/ui (透過 `npx shadcn@latest add <component>` 加入)，搭配 Magic UI 動畫元件。Tailwind CSS v3。

**Why：** shadcn 不是 npm 套件而是 copy-in 元件，可完全客製。Magic UI 提供 Animated List、Number Ticker、Bento Grid 等可直接用於 dashboard 提升質感。

**安裝方式：** 初始化 `npx shadcn@latest init` → 依需要 `add button`、`card`、`table`、`form`、`input`、`dialog`、`dropdown-menu`、`badge`、`chart`、`sonner`(toast)、`tabs`、`avatar`。

### D4. 路由
**選擇：** React Router v6 with data router (`createBrowserRouter`)。

**Why：** v6 data router 支援 loader / action，便於日後切換真實 API。MVP 不使用 loader (改在元件內 useQuery)，但保留升級路徑。

**路由結構：**
```
/login                       (public)
/                            → redirect to /dashboard
/dashboard                   (protected: any role)
/vehicles                    (protected: any role)
/vehicles/new, /vehicles/:id/edit  (modal/page)
/employees                   (protected: admin only)
/employees/new, /employees/:id/edit
/403                         (forbidden)
*                            → 404
```

### D5. 狀態管理
**選擇：**
- **Auth state**：Zustand store + `persist` middleware (localStorage)
- **Server state**：TanStack Query (react-query) v5
- **Form state**：react-hook-form + zod resolver

**Why：** Zustand 比 Context 重新渲染更可控；TanStack Query 處理 cache、loading、refetch，避免手寫 useState/useEffect 模板碼。雖增加一個依賴，但對 CRUD 介面 ROI 極高。

**Alternatives：** 全用 Context + useState → CRUD 介面狀態管理會迅速失控；Redux Toolkit → MVP 過重。

### D6. Mock API 設計
**選擇：** MSW v2 + in-memory store + REST handlers。Service Worker 模式於瀏覽器執行。

**API contract：**
```
POST /api/auth/login        { username, password } → { token, user }
POST /api/auth/logout
GET  /api/auth/me           → { user }

GET    /api/vehicles
POST   /api/vehicles
GET    /api/vehicles/:id
PUT    /api/vehicles/:id
DELETE /api/vehicles/:id

GET    /api/employees       (admin only)
POST   /api/employees       (admin only)
GET    /api/employees/:id   (admin only)
PUT    /api/employees/:id   (admin only)
DELETE /api/employees/:id   (admin only)

GET    /api/dashboard/summary  → { totalVehicles, available, inMaintenance, totalEmployees }
GET    /api/dashboard/charts   → { byStatus: [...], byType: [...] }
```

**Token 驗證：** MSW handler 讀取 `Authorization: Bearer <token>` header，token 格式為 base64 encoded JSON `{ userId, role, exp }`（非真實 JWT，僅模擬）。Handler 對非授權角色回 403。

**資料保存：**
- Seed data 寫於 `src/mocks/seed.ts`，包含 10 筆車輛、5 筆員工
- 資料保存在 module-level array，重新整理頁面後重置（MVP 接受此限制）
- 進階版可寫入 localStorage，但 MVP 不做

### D7. 表單驗證
**選擇：** zod schema 同時用於 react-hook-form (前端驗證) 與 MSW handler (mock 後端驗證)。

**Why：** 共用 schema 確保前後端一致，未來搬到真實後端 (Node) 也可共用。

### D8. 圖表
**選擇：** shadcn `chart.tsx` (基於 recharts)。

**Why：** 與其他 shadcn 元件樣式一致，已內建 ChartTooltip / ChartLegend wrapper。

### D9. 認證流程
1. 使用者於 `/login` 提交帳密
2. MSW handler 驗證 hardcoded credentials，產生 mock token，回傳 `{ token, user: { id, username, role } }`
3. Zustand auth store 將 token + user 存入 localStorage
4. axios/fetch wrapper 自動帶上 `Authorization: Bearer <token>`
5. `<ProtectedRoute>` 檢查 store 中是否有 user；無則導向 `/login`
6. `<RoleGuard role="admin">` 檢查角色；不符則導向 `/403`
7. 登出：清空 store + redirect to `/login`

**Hardcoded 帳號：**
- `admin` / `admin123` → role: admin
- `user` / `user123`  → role: user

### D10. 樣板帳號可見性
**選擇：** 在登入頁面下方顯示「Demo 帳號」hint card（小字、灰色），方便評審/驗收人員直接使用。

## Risks / Trade-offs

- **[in-memory 資料 reset]** → Mitigation：seed data 設計成貼近真實情境的 10 筆車輛、5 筆員工，足以展示；同時提供 `/api/_reset` debug endpoint
- **[MSW Service Worker 在某些瀏覽器/部署環境失效]** → Mitigation：保留 production build 也啟用 MSW 的選項（透過 env var `VITE_USE_MOCK=true`），並於 README 寫明限制
- **[hardcoded 帳號被誤認為真實認證]** → Mitigation：登入頁面與 README 明確標注「DEMO ONLY」
- **[shadcn add 過程需網路]** → Mitigation：CI/離線環境僅執行已 commit 的元件，不於 build 階段重新 add
- **[bundle size 較大 (recharts + react-query)]** → Mitigation：MVP 不在乎 bundle size；正式上線前可換 lightweight chart lib

## Migration Plan

此為新功能，無需資料遷移。

**Rollout：**
1. 新增 `apps/web/` 目錄
2. 在 root `package.json` 加入 `pnpm-workspace.yaml`（若尚未 monorepo 化）或於 `apps/web/` 直接初始化獨立 lockfile
3. 補上 root README 章節說明如何啟動前端
4. 視情況更新 `.husky/pre-commit` 加入 `apps/web` 的 lint check（避免一個 commit 跨多目錄影響 hook 速度）

**Rollback：** 直接刪除 `apps/web/` 目錄即可，不影響其他 skill。

## Open Questions

- 是否需要在 repo 根導入 pnpm workspace？(MVP 預設：否，`apps/web/` 內獨立 lockfile)
- 是否需要 storybook？(MVP 預設：否)
- 部署目標 (Vercel / GitHub Pages / 內部主機)？(MVP 預設：本地 dev only)
