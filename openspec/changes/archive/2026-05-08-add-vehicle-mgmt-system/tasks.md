## 1. 專案初始化

- [x] 1.1 在 repo 根目錄建立 `apps/web/` 並使用 Vite 初始化 React + TypeScript 專案
- [x] 1.2 設定 Tailwind CSS v3 (`tailwind.config.ts`、`postcss.config.js`、`src/index.css`)
- [x] 1.3 執行 `npx shadcn@latest init` 並選擇 Default 風格、Slate base color、CSS variables
- [x] 1.4 設定路徑別名 `@/*` → `src/*` (在 `vite.config.ts` 與 `tsconfig.json`)
- [x] 1.5 安裝核心依賴：`react-router-dom`、`@tanstack/react-query`、`zustand`、`react-hook-form`、`zod`、`@hookform/resolvers`、`axios`、`lucide-react`、`date-fns`、`recharts`
- [x] 1.6 安裝開發依賴：`msw`、`@types/node`
- [x] 1.7 在 root `README.md` 新增「車輛管理系統 (apps/web) 啟動方式」章節
- [x] 1.8 加入 `apps/web/.gitignore` (node_modules、dist、.env.local)

## 2. shadcn/ui 元件導入

- [x] 2.1 加入元件：`button`、`card`、`input`、`label`、`form`、`dialog`、`alert-dialog`、`table`、`badge`、`dropdown-menu`、`avatar`、`tabs`、`separator`、`skeleton`、`sonner`、`select`、`chart`
- [x] 2.2 加入 Magic UI：`number-ticker`、`animated-list`（手動 copy 自官方 source）
- [x] 2.3 在 `App.tsx` 掛載 `<Toaster />` (sonner)

## 3. MSW Mock API 建置

- [x] 3.1 執行 `npx msw init public/ --save` 產生 service worker
- [x] 3.2 建立 `src/mocks/db.ts`：定義 Vehicle / Employee / User TypeScript types 與 in-memory store (含 reset function)
- [x] 3.3 建立 `src/mocks/seed.ts`：seed data 10 筆車輛（涵蓋 3 種狀態、4 種車型）+ 5 筆員工
- [x] 3.4 建立 `src/mocks/token.ts`：base64 編碼/解碼 mock token，含 exp 檢查
- [x] 3.5 建立 `src/mocks/handlers/auth.ts`：login / logout / me 三個 handler
- [x] 3.6 建立 `src/mocks/handlers/vehicles.ts`：vehicles CRUD 五個 handler，含 plateNumber 唯一性檢查
- [x] 3.7 建立 `src/mocks/handlers/employees.ts`：employees CRUD 五個 handler，含 admin role gate、email 格式驗證、employeeNumber 唯一性、刪除時觸發車輛 unassign
- [x] 3.8 建立 `src/mocks/handlers/dashboard.ts`：summary 與 charts 兩個 handler
- [x] 3.9 建立 `src/mocks/handlers/_reset.ts`：debug reset endpoint
- [x] 3.10 為所有 mutation handler 加入 200~600ms 隨機延遲 (`await delay(200 + Math.random() * 400)`)
- [x] 3.11 建立 `src/mocks/browser.ts` 匯出 `setupWorker(...handlers)`
- [x] 3.12 在 `src/main.tsx` 加入 `enableMocking()` 邏輯（開發模式或 `VITE_USE_MOCK=true` 才啟動），等待 worker.start() 完成後再 mount React

## 4. 共用基礎建設

- [x] 4.1 建立 `src/lib/api.ts`：axios instance，request interceptor 自動帶 `Authorization: Bearer ${token}`、response interceptor 對 401 清空 auth 並導向 /login
- [x] 4.2 建立 `src/lib/queryClient.ts`：TanStack Query QueryClient（staleTime: 30s、retry: 1）
- [x] 4.3 建立 `src/stores/auth.ts`：Zustand store with persist (localStorage key `vms-auth`)，欄位 `user`、`token`、`login()`、`logout()`、`hydrate()`
- [x] 4.4 建立 `src/schemas/`：vehicleSchema、employeeSchema、loginSchema (zod)，並 export `z.infer` 型別
- [x] 4.5 建立 `src/types/`：API response 共用型別 (User、Vehicle、Employee、DashboardSummary、ChartData)

## 5. 路由與權限

- [x] 5.1 建立 `src/router.tsx`：使用 `createBrowserRouter` 定義所有路由
- [x] 5.2 建立 `src/components/ProtectedRoute.tsx`：未登入導 `/login?redirect=...`
- [x] 5.3 建立 `src/components/RoleGuard.tsx`：props `role`，不符導 `/403`
- [x] 5.4 建立 `src/layouts/AppLayout.tsx`：頂部 navbar (logo、導覽連結、user dropdown 含登出)、左側 sidebar (mobile 為 sheet)、main content area
- [x] 5.5 建立 `src/pages/ForbiddenPage.tsx` (`/403`) 與 `NotFoundPage.tsx` (`*`)
- [x] 5.6 在 navbar 依角色動態顯示「員工管理」連結（user 角色隱藏）
- [x] 5.7 在 `App.tsx` 包裹 QueryClientProvider 與 RouterProvider

## 6. 登入頁面

- [x] 6.1 建立 `src/pages/LoginPage.tsx`：置中卡片、品牌 logo / 標題
- [x] 6.2 使用 react-hook-form + zod (`loginSchema`) 處理表單
- [x] 6.3 useMutation 呼叫 `POST /api/auth/login`，成功時寫入 auth store 並 navigate(redirect ?? '/dashboard')
- [x] 6.4 失敗時顯示 inline error；按鈕顯示 loading spinner
- [x] 6.5 在表單下方加入「DEMO ONLY」hint card 列出 admin/admin123、user/user123
- [x] 6.6 已登入使用者進入 /login 自動重導 /dashboard

## 7. 儀表板頁面

- [x] 7.1 建立 `src/pages/DashboardPage.tsx`
- [x] 7.2 useQuery 取 `GET /api/dashboard/summary`，渲染 4 張 KPI Card（含 NumberTicker 動畫、icon、變化說明）
- [x] 7.3 useQuery 取 `GET /api/dashboard/charts`，渲染 PieChart (狀態分佈) 與 BarChart (車型統計) 各一
- [x] 7.4 使用 shadcn `<ChartContainer>` + `<ChartTooltip>` 包裝
- [x] 7.5 載入中顯示 skeleton；錯誤顯示 inline 錯誤訊息 + toast
- [x] 7.6 響應式：桌機 4 欄、平板 2 欄、手機單欄

## 8. 車輛管理頁

- [x] 8.1 建立 `src/pages/VehiclesPage.tsx`：頁首標題 + 「新增車輛」按鈕
- [x] 8.2 useQuery 取 `GET /api/vehicles`；以 shadcn Table 呈現
- [x] 8.3 狀態欄使用 Badge 並依 `available`/`in_maintenance`/`dispatched` 套色
- [x] 8.4 操作欄使用 DropdownMenu 提供「編輯」「刪除」
- [x] 8.5 加入 client-side 搜尋 input (filter plateNumber + model)
- [x] 8.6 建立 `src/components/vehicles/VehicleFormDialog.tsx`：共用新增/編輯，內含 react-hook-form + zod、員工 select 下拉
- [x] 8.7 useMutation 處理 POST / PUT，成功後 invalidate `['vehicles']` 並 toast
- [x] 8.8 建立 `src/components/vehicles/DeleteVehicleDialog.tsx`：AlertDialog，確認後 DELETE 並 invalidate
- [x] 8.9 處理 409 重複 plateNumber 錯誤：在表單欄位 setError

## 9. 員工管理頁

- [x] 9.1 建立 `src/pages/EmployeesPage.tsx`，外層包 `<RoleGuard role="admin">`
- [x] 9.2 useQuery 取 `GET /api/employees`，Table 呈現編號/姓名/部門/職稱/email/操作
- [x] 9.3 建立 `src/components/employees/EmployeeFormDialog.tsx`：共用新增/編輯，含 zod email 驗證
- [x] 9.4 useMutation 處理 POST / PUT，invalidate `['employees']`
- [x] 9.5 建立 `src/components/employees/DeleteEmployeeDialog.tsx`：警告訊息含「目前被指派至 N 輛車」（從 vehicles cache 計算）
- [x] 9.6 刪除成功後 invalidate `['employees']` 與 `['vehicles']` 兩個 query
- [x] 9.7 處理 409 重複 employeeNumber 與 400 email 格式錯誤

## 10. 視覺打磨與響應式

- [x] 10.1 為 KPI 卡片加入 hover effect 與 Magic UI NumberTicker
- [x] 10.2 為 Sidebar 加入 active link 高亮
- [x] 10.3 確認所有頁面在 mobile (375px)、tablet (768px)、desktop (1280px) 三種斷點正常顯示
- [x] 10.4 統一 toast 文案（成功為綠色、失敗為紅色）
- [x] 10.5 補上 favicon 與 page title

## 11. 測試與驗收

- [x] 11.1 撰寫 vitest 單元測試覆蓋：authStore、token util、vehicleSchema 驗證、employeeSchema email 驗證
- [x] 11.2 撰寫 1 個 happy-path component test：登入 → 進入 dashboard 看到資料（搭配 MSW node integration）
- [x] 11.3 手動 smoke test 流程：
  - admin 登入 → dashboard → CRUD vehicle → CRUD employee → 刪除員工後檢查車輛 unassign → 登出
  - user 登入 → dashboard → CRUD vehicle → 嘗試進入 /employees 被導向 /403 → 登出
- [x] 11.4 確認 production build (`pnpm build`) 無 TypeScript / ESLint 錯誤
- [x] 11.5 更新 root README，補上完整啟動指令與 demo 帳號說明

## 12. 收尾

- [x] 12.1 執行 `openspec verify add-vehicle-mgmt-system` 確認 specs 與實作一致
- [x] 12.2 執行 `openspec archive add-vehicle-mgmt-system` 將 change 歸檔（變更 sync 至 main specs）
