## Why

目前車輛管理系統沒有任何「誰、何時、做了什麼」的軌跡。當管理者發現資料異常（例如車輛被誤刪、員工資料被改錯）時無法追溯責任。MVP 階段先以前端 mock 形式提供操作審計日誌，驗證 UI/UX 與資料模型，後續上線真實後端時可直接沿用契約。

## What Changes

- 新增 `/activity-logs` 頁面（admin-only），以列表呈現所有使用者的關鍵操作紀錄
- 系統在登入 / 登出 / 車輛 CRUD / 員工 CRUD 成功時，自動寫入一筆 `ActivityLog`
- 失敗的操作（驗證失敗、403、409）不記錄；查詢類請求不記錄
- 主導覽列僅對 admin 顯示「使用者紀錄」連結；user 角色直訪 `/activity-logs` 將被導向 `/403`
- MSW 提供 `GET /api/activity-logs`（admin only）回傳所有紀錄，預設依 `timestamp DESC`
- mock 層新增內部 helper `recordLog(action, ctx, target?)`，被 auth / vehicles / employees handlers 呼叫
- Seed 資料新增 ~15 筆貼近真實情境的歷史 log（涵蓋登入、CRUD、跨多個使用者）

## Capabilities

### New Capabilities
- `activity-logs`: 操作審計日誌的資料模型、API 列表查詢、admin-only 頁面與基本搜尋

### Modified Capabilities
- `auth`: 登入成功 / 登出（含失敗時的本地登出）皆需呼叫 `recordLog`，並在主導覽列依角色控制「使用者紀錄」連結可見性
- `vehicle-management`: POST/PUT/DELETE 成功後自動寫入對應 `vehicle.create|update|delete` log
- `employee-management`: POST/PUT/DELETE 成功後自動寫入對應 `employee.create|update|delete` log；含「刪除員工觸發車輛 unassign」時不額外為 unassign 寫 log（屬同一筆 employee.delete 的副作用）
- `mock-api`: 新增 `GET /api/activity-logs` 端點 + in-memory `db.activityLogs` 陣列 + `recordLog()` 共用 helper；reset endpoint 同步重置 logs

## Impact

- **影響範圍**：僅 `apps/web/`（前端 + mock）
- **新增檔案**：
  - `apps/web/src/types/index.ts` 新增 `ActivityLog` / `ActivityAction` 型別
  - `apps/web/src/mocks/handlers/activity-logs.ts`（GET 端點）
  - `apps/web/src/mocks/log.ts`（`recordLog` helper）
  - `apps/web/src/pages/ActivityLogsPage.tsx`
  - `apps/web/src/lib/labels.ts` 新增 action 中文化映射 + 顏色變體
- **修改檔案**：
  - `apps/web/src/mocks/db.ts`（新增 `activityLogs` 陣列）
  - `apps/web/src/mocks/seed.ts`（新增 seed logs）
  - `apps/web/src/mocks/handlers/{auth,vehicles,employees}.ts`（在成功路徑呼叫 `recordLog`）
  - `apps/web/src/router.tsx`（新增 `/activity-logs` 路由 + RoleGuard）
  - `apps/web/src/layouts/AppLayout.tsx`（導覽項目陣列新增此頁）
- **三層認證影響面**：
  - 路由層（`RoleGuard role="admin"`）
  - HTTP 層（無變更）
  - Mock handler 層（GET 端點呼叫 `authenticate(headers, 'admin')`）
- **不影響**：root 工具鏈、既有測試、husky 設定、build / preview 流程
- **MVP 限制**：無時間範圍篩選、無分頁、無 CSV 匯出、in-memory 儲存（重新整理重置）、不記 IP / device、失敗操作不記錄
