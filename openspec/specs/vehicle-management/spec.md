# vehicle-management Specification

## Purpose
TBD - created by archiving change add-vehicle-mgmt-system. Update Purpose after archive.
## Requirements
### Requirement: 車輛資料模型
系統 SHALL 維護車輛資料，欄位包含：`id` (uuid)、`plateNumber` (車牌)、`model` (車型)、`type` (車輛類型 sedan/suv/truck/van)、`status` (`available` / `in_maintenance` / `dispatched`)、`purchaseDate` (ISO date)、`assignedEmployeeId` (員工 id 或 null)、`createdAt`、`updatedAt`。

#### Scenario: 車牌唯一性
- **WHEN** 嘗試新增或更新車輛時提供與既有車輛重複的 `plateNumber`
- **THEN** 系統 SHALL 回傳 409 與訊息 `Plate number already exists`

### Requirement: 車輛列表檢視
所有已登入使用者 SHALL 可檢視車輛列表。

#### Scenario: 列表載入
- **WHEN** 已登入使用者導覽至 `/vehicles`
- **THEN** 前端 SHALL 呼叫 `GET /api/vehicles`
- **AND** 頁面 SHALL 以 shadcn `Table` 顯示所有車輛
- **AND** Table SHALL 包含欄位：車牌、車型、類型、狀態 (Badge)、購入日期、指派員工姓名、操作 (編輯/刪除)

#### Scenario: 狀態 Badge 樣式
- **WHEN** 車輛 status 為 `available`
- **THEN** Badge SHALL 為綠色 (variant: success)
- **WHEN** status 為 `in_maintenance`
- **THEN** Badge SHALL 為黃色 (variant: warning)
- **WHEN** status 為 `dispatched`
- **THEN** Badge SHALL 為藍色 (variant: info)

#### Scenario: 列表搜尋與篩選 (MVP)
- **WHEN** 使用者於上方搜尋框輸入文字
- **THEN** 前端 SHALL 在 client-side 對 plateNumber 與 model 做 case-insensitive 模糊比對

### Requirement: 新增車輛
所有已登入使用者 SHALL 可新增車輛資料。每次成功新增 SHALL 寫入一筆 `vehicle.create` activity log。

#### Scenario: 開啟新增表單
- **WHEN** 使用者點擊列表頁右上角「新增車輛」按鈕
- **THEN** 系統 SHALL 開啟 Dialog (modal) 並呈現空白表單

#### Scenario: 表單驗證
- **WHEN** 必填欄位（車牌、車型、類型、狀態、購入日期）任一為空
- **THEN** react-hook-form + zod SHALL 在欄位下方顯示驗證錯誤
- **AND** 送出按鈕 SHALL disabled 直到驗證通過

#### Scenario: 成功新增
- **WHEN** 表單通過驗證並送出
- **THEN** 前端 SHALL 呼叫 `POST /api/vehicles` 並帶 body
- **AND** API 回傳 201 後，前端 SHALL 關閉 Dialog
- **AND** 前端 SHALL 透過 TanStack Query invalidate `vehicles` 列表使其重新載入
- **AND** 前端 SHALL 顯示 toast「車輛新增成功」
- **AND** mock handler SHALL 寫入一筆 `action: "vehicle.create"` 的 activity log，`targetType: "vehicle"`，`targetId` 為新建車輛 id，`targetLabel` 為 `<plateNumber> (<model>)`

#### Scenario: 新增失敗不記 log
- **WHEN** 新增請求因 plateNumber 重複回 409，或欄位驗證失敗回 400
- **THEN** mock handler SHALL 不寫入任何 activity log

### Requirement: 編輯車輛
所有已登入使用者 SHALL 可編輯既有車輛資料。每次成功編輯 SHALL 寫入一筆 `vehicle.update` activity log。

#### Scenario: 開啟編輯表單
- **WHEN** 使用者點擊列表中某列的「編輯」按鈕
- **THEN** 系統 SHALL 開啟 Dialog 並預填當前車輛資料

#### Scenario: 成功編輯
- **WHEN** 使用者修改後送出表單
- **THEN** 前端 SHALL 呼叫 `PUT /api/vehicles/:id`
- **AND** 成功後 SHALL 關閉 Dialog、重新載入列表、顯示 toast「車輛更新成功」
- **AND** mock handler SHALL 寫入一筆 `action: "vehicle.update"` 的 activity log，`targetLabel` 為更新後的 `<plateNumber> (<model>)`

### Requirement: 刪除車輛
所有已登入使用者 SHALL 可刪除車輛資料。每次成功刪除 SHALL 寫入一筆 `vehicle.delete` activity log。

#### Scenario: 確認刪除
- **WHEN** 使用者點擊列表中某列的「刪除」按鈕
- **THEN** 系統 SHALL 顯示 AlertDialog 確認對話框「確定要刪除此車輛？此操作無法復原」
- **AND** 須使用者點擊「確認刪除」才會真正執行

#### Scenario: 成功刪除
- **WHEN** 使用者確認刪除
- **THEN** 前端 SHALL 呼叫 `DELETE /api/vehicles/:id`
- **AND** 成功後 SHALL 從列表移除該筆並顯示 toast「車輛已刪除」
- **AND** mock handler SHALL 寫入一筆 `action: "vehicle.delete"` 的 activity log，`targetLabel` 為刪除前車輛的 `<plateNumber> (<model>)`（即便車輛已被刪除，log 仍保留可讀標籤）

### Requirement: 指派員工關聯
車輛的 `assignedEmployeeId` SHALL 對應到員工資料的 `id`。當對應員工被刪除時，受影響車輛的 `assignedEmployeeId` SHALL 被設為 `null`。

#### Scenario: 員工被刪除後車輛 unassign
- **WHEN** 員工 E1 被刪除
- **AND** 該員工原本被指派至車輛 V1
- **THEN** V1 的 `assignedEmployeeId` SHALL 變為 `null`
- **AND** 車輛列表中 V1 的「指派員工」欄位 SHALL 顯示 `—`

