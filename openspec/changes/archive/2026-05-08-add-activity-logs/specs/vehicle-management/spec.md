## MODIFIED Requirements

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
