## Why

公司需要一套輕量級的車輛管理工具來追蹤車輛資產與派遣狀態，並區分管理者與一般使用者的操作權限。為了在最短時間內驗證 UX 與資料模型，先以前端 + Mock API 形式交付 MVP，待商業價值驗證後再投入後端開發。

## What Changes

- 建立全新的 React (Vite + TypeScript) 前端專案，整合 shadcn/ui 與 Magic UI 元件庫
- 新增登入頁面，支援 admin / user 兩種角色的帳密驗證（Mock）
- 新增首頁儀表板：上方 KPI 卡片（車輛總數、可用、維修中、員工總數）、下方圖表（狀態分佈、車輛類型）
- 新增車輛管理頁：所有登入者皆可 CRUD
- 新增員工管理頁：僅 admin 可 CRUD，user 角色顯示 403
- 導入 MSW (Mock Service Worker) 模擬後端 API，資料以 in-memory 陣列保存
- 導入 React Router 路由保護（未登入導回 /login）
- 導入 react-hook-form + zod 處理表單驗證

## Capabilities

### New Capabilities
- `auth`: 帳號密碼登入、角色判斷（admin / user）、JWT-like token 存取與登出，路由層級的權限保護
- `dashboard`: 首頁儀表板，整合 KPI 卡片與圖表呈現車輛/員工統計
- `vehicle-management`: 車輛資料的列表檢視、新增、編輯、刪除（所有登入者）
- `employee-management`: 員工資料的列表檢視、新增、編輯、刪除（僅 admin）
- `mock-api`: 以 MSW 模擬 REST API，提供 auth / vehicles / employees / dashboard 端點，資料於記憶體中持久化單一 session

### Modified Capabilities
<!-- 全新專案，無既有 spec 需要修改 -->

## Impact

- **新專案結構**：在 repo 根目錄下建立前端專案（建議路徑 `apps/web/` 或 `frontend/`，由 design 階段決定）
- **依賴新增**：`react`、`react-dom`、`react-router-dom`、`vite`、`typescript`、`tailwindcss`、`shadcn/ui` 元件、`recharts`、`react-hook-form`、`zod`、`@hookform/resolvers`、`msw`、`zustand`（或 Context）、`lucide-react`
- **開發工具**：ESLint / Prettier 設定（沿用既有 repo root 的設定，若有衝突再覆寫）
- **不影響**：現有 `.husky` pre-commit hook、現有 skills、目前 repo 內其他檔案
- **MVP 限制**：不串接真實後端、不做 i18n、不做密碼雜湊、不做 refresh token、僅 in-memory 資料（重新整理頁面後資料重置為 seed）
