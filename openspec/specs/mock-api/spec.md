# mock-api Specification

## Purpose
TBD - created by archiving change add-vehicle-mgmt-system. Update Purpose after archive.
## Requirements
### Requirement: MSW 整合
專案 SHALL 整合 MSW (Mock Service Worker) v2，於開發模式啟動時攔截所有 `/api/*` 請求並由 in-memory handler 回應。

#### Scenario: 開發模式啟動 MSW
- **WHEN** 執行 `pnpm dev`
- **THEN** 應用 SHALL 在 `main.tsx` 中等待 `worker.start()` 完成後再 mount React app
- **AND** Console SHALL 顯示 `[MSW] Mocking enabled.`

#### Scenario: production build 預設關閉
- **WHEN** 執行 `pnpm build && pnpm preview` 且未設置 `VITE_USE_MOCK=true`
- **THEN** MSW SHALL 不啟動
- **AND** API 請求 SHALL 改由瀏覽器直接送出（MVP 此情境會 404，可接受）

#### Scenario: production 顯式啟用 mock
- **WHEN** 執行 build 時 `VITE_USE_MOCK=true`
- **THEN** MSW SHALL 仍於 production bundle 啟動，方便 demo 部署

### Requirement: API 端點 contract
MSW handler SHALL 提供下列端點：

| Method | Path | 權限 | 說明 |
|---|---|---|---|
| POST | `/api/auth/login` | public | 帳密登入 |
| POST | `/api/auth/logout` | authenticated | 登出 |
| GET | `/api/auth/me` | authenticated | 取得當前 user |
| GET | `/api/vehicles` | authenticated | 列表 |
| POST | `/api/vehicles` | authenticated | 新增 |
| GET | `/api/vehicles/:id` | authenticated | 單筆 |
| PUT | `/api/vehicles/:id` | authenticated | 編輯 |
| DELETE | `/api/vehicles/:id` | authenticated | 刪除 |
| GET | `/api/employees` | admin | 列表 |
| POST | `/api/employees` | admin | 新增 |
| GET | `/api/employees/:id` | admin | 單筆 |
| PUT | `/api/employees/:id` | admin | 編輯 |
| DELETE | `/api/employees/:id` | admin | 刪除 |
| GET | `/api/dashboard/summary` | authenticated | KPI 數據 |
| GET | `/api/dashboard/charts` | authenticated | 圖表資料 |
| GET | `/api/activity-logs` | admin | 操作日誌列表（依 timestamp DESC） |

#### Scenario: 未授權請求
- **WHEN** 對 authenticated 端點呼叫時未帶 `Authorization: Bearer <token>` header 或 token 無效
- **THEN** Handler SHALL 回 401 與 `{ message: "Unauthorized" }`

#### Scenario: 權限不足
- **WHEN** 角色為 `user` 的 token 對 `admin` 限定端點發起請求
- **THEN** Handler SHALL 回 403 與 `{ message: "Forbidden" }`

#### Scenario: 資源不存在
- **WHEN** 對 `/api/vehicles/:id` 等單筆端點傳入不存在的 id
- **THEN** Handler SHALL 回 404 與 `{ message: "Not found" }`

#### Scenario: activity-logs 端點僅 admin 可呼叫
- **WHEN** 角色為 `user` 的 token 呼叫 `GET /api/activity-logs`
- **THEN** Handler SHALL 回 403 與 `{ message: "Forbidden" }`

### Requirement: Seed Data
MSW handler SHALL 在啟動時載入 seed data，包含至少 10 筆車輛、5 筆員工、與約 15 筆涵蓋多個使用者與動作的歷史 activity logs，並涵蓋三種車輛狀態 (`available`、`in_maintenance`、`dispatched`) 與多種車型。

#### Scenario: 啟動後預設資料可見
- **WHEN** 使用者首次登入並進入 `/dashboard`
- **THEN** KPI 卡片 SHALL 顯示非零數字
- **AND** 車輛圖表 SHALL 至少有兩個資料點

#### Scenario: 啟動後 admin 可看到歷史 log
- **WHEN** admin 登入後進入 `/activity-logs`
- **THEN** 列表 SHALL 至少含 10 筆 seed log
- **AND** seed log timestamp SHALL 為相對於「現在」的 offset（最近 7 天內），確保每次啟動相對順序穩定

### Requirement: Mock Token 格式
登入成功時 handler SHALL 回傳的 token 格式為 base64 編碼的 JSON `{ userId, role, exp }`，過期時間為當下 + 24 小時。

#### Scenario: Token 解析
- **WHEN** Handler 收到請求並讀取 `Authorization: Bearer <token>`
- **THEN** Handler SHALL 解碼 token 並驗證 `exp > now`
- **AND** 將 `userId` 與 `role` 帶入請求 context 供後續權限判斷

#### Scenario: Token 過期
- **WHEN** Token `exp <= now`
- **THEN** Handler SHALL 回 401 與 `{ message: "Token expired" }`

### Requirement: 資料一致性
Handler SHALL 在記憶體中維護 vehicles、employees、activityLogs 三個 array，所有 mutation (POST/PUT/DELETE) SHALL 同步更新陣列，使後續 GET 反映最新狀態。

#### Scenario: 新增後立即列出
- **WHEN** 對 `POST /api/vehicles` 成功新增一筆
- **AND** 隨後呼叫 `GET /api/vehicles`
- **THEN** 列表 SHALL 包含剛新增的車輛

#### Scenario: 刪除員工觸發車輛 unassign
- **WHEN** 對 `DELETE /api/employees/:id` 成功刪除員工 E1
- **AND** 隨後呼叫 `GET /api/vehicles`
- **THEN** 所有原本 `assignedEmployeeId === E1` 的車輛 `assignedEmployeeId` SHALL 為 `null`

#### Scenario: 成功 mutation 寫入 log
- **WHEN** Handler 完成任一成功的 mutation（vehicle / employee 的 POST / PUT / DELETE，或 auth login / logout）
- **THEN** Handler SHALL 在 return response 之前呼叫共用 helper `recordLog(action, ctx, target?)`，將事件 push 到 `db.activityLogs`
- **AND** 隨後 admin 呼叫 `GET /api/activity-logs` SHALL 看到該筆紀錄

### Requirement: Reset 端點 (Debug)
Handler SHALL 提供 `POST /api/_reset` debug 端點以重置 in-memory data 為 seed 初值。重置 SHALL 涵蓋 vehicles、employees、activityLogs 三組資料。

#### Scenario: 重置資料
- **WHEN** 開發者呼叫 `POST /api/_reset`
- **THEN** vehicles、employees、activityLogs 陣列 SHALL 被重置為 seed data
- **AND** Handler SHALL 回 200 與 `{ message: "Reset complete" }`

### Requirement: 模擬延遲
Handler SHALL 為每個 mutation 端點加入 200~600ms 的隨機延遲，以呈現 loading state 並貼近真實後端體驗。

#### Scenario: POST 延遲
- **WHEN** 前端呼叫 `POST /api/vehicles`
- **THEN** 回應 SHALL 在 200~600ms 之間返回
- **AND** 前端 SHALL 在 button 顯示 spinner

### Requirement: recordLog 共用 helper
mock 層 SHALL 提供共用 helper `recordLog(action, ctx, target?)`，由 auth / vehicles / employees handlers 在成功路徑呼叫，集中產生 activity log。

#### Scenario: helper 接收參數
- **WHEN** handler 呼叫 `recordLog('vehicle.create', { userId, username, role }, { type: 'vehicle', id, label })`
- **THEN** helper SHALL 產生新 uuid 與當前 ISO timestamp
- **AND** SHALL 將新 log 物件 push 到 `db.activityLogs`

#### Scenario: 無 target 的事件
- **WHEN** handler 呼叫 `recordLog('login', ctx)`（不帶 target）
- **THEN** 寫入的 log `targetType` / `targetId` / `targetLabel` SHALL 全部為 null

