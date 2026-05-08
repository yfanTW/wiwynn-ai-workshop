# employee-management Specification

## Purpose
TBD - created by archiving change add-vehicle-mgmt-system. Update Purpose after archive.
## Requirements
### Requirement: 員工資料模型
系統 SHALL 維護員工資料，欄位包含：`id` (uuid)、`employeeNumber` (員工編號，唯一)、`name`、`department`、`title`、`email`、`createdAt`、`updatedAt`。

#### Scenario: 員工編號唯一性
- **WHEN** 嘗試新增或更新員工時提供與既有員工重複的 `employeeNumber`
- **THEN** 系統 SHALL 回傳 409 與訊息 `Employee number already exists`

#### Scenario: Email 格式驗證
- **WHEN** 提供的 `email` 不符合 RFC 5322 簡化規則
- **THEN** 系統 SHALL 回傳 400 與訊息 `Invalid email format`

### Requirement: 員工管理頁僅限管理者
員工管理頁 (`/employees`) SHALL 僅允許角色為 `admin` 的使用者存取。

#### Scenario: 一般使用者嘗試存取
- **WHEN** 角色為 `user` 的使用者導覽至 `/employees`
- **THEN** 前端 RoleGuard SHALL 將其導向 `/403`
- **AND** 即使繞過前端 (例如直接呼叫 API)，MSW handler SHALL 對非 admin 的請求回 403

#### Scenario: 導覽列顯示控制
- **WHEN** 使用者角色為 `user`
- **THEN** 主導覽列 SHALL 隱藏「員工管理」連結

#### Scenario: 管理者進入頁面
- **WHEN** 角色為 `admin` 的使用者導覽至 `/employees`
- **THEN** 系統 SHALL 顯示員工列表頁

### Requirement: 員工列表檢視
管理者 SHALL 可檢視所有員工資料。

#### Scenario: 載入員工列表
- **WHEN** 管理者進入 `/employees`
- **THEN** 前端 SHALL 呼叫 `GET /api/employees`
- **AND** 頁面 SHALL 以 Table 顯示員工資料
- **AND** Table 欄位 SHALL 包含：員工編號、姓名、部門、職稱、Email、操作 (編輯/刪除)

### Requirement: 新增員工
管理者 SHALL 可新增員工資料。每次成功新增 SHALL 寫入一筆 `employee.create` activity log。

#### Scenario: 成功新增
- **WHEN** 管理者於 Dialog 表單輸入合法資料並送出
- **THEN** 前端 SHALL 呼叫 `POST /api/employees`
- **AND** 成功後 SHALL 關閉 Dialog、重新載入列表、顯示 toast「員工新增成功」
- **AND** mock handler SHALL 寫入一筆 `action: "employee.create"` 的 activity log，`targetType: "employee"`，`targetId` 為新建員工 id，`targetLabel` 為 `<employeeNumber> <name>`

#### Scenario: 表單驗證 (zod)
- **WHEN** 表單欄位有任一不合法（必填空白、email 格式錯誤）
- **THEN** 對應欄位 SHALL 顯示驗證訊息
- **AND** 送出按鈕 SHALL 在驗證失敗時 disabled

#### Scenario: 新增失敗不記 log
- **WHEN** 新增請求因 employeeNumber 重複回 409、或 email 格式錯誤回 400
- **THEN** mock handler SHALL 不寫入任何 activity log

### Requirement: 編輯員工
管理者 SHALL 可編輯既有員工資料。每次成功編輯 SHALL 寫入一筆 `employee.update` activity log。

#### Scenario: 成功編輯
- **WHEN** 管理者修改員工資料並送出
- **THEN** 前端 SHALL 呼叫 `PUT /api/employees/:id`
- **AND** 成功後 SHALL 關閉 Dialog、重新載入列表、顯示 toast「員工更新成功」
- **AND** mock handler SHALL 寫入一筆 `action: "employee.update"` 的 activity log，`targetLabel` 為更新後的 `<employeeNumber> <name>`

### Requirement: 刪除員工
管理者 SHALL 可刪除員工資料，並在確認對話框警告該員工被指派的車輛將自動 unassign。每次成功刪除 SHALL 寫入一筆 `employee.delete` activity log；觸發的車輛 unassign 副作用不再額外記 log。

#### Scenario: 確認刪除
- **WHEN** 管理者點擊員工列「刪除」
- **THEN** 系統 SHALL 顯示 AlertDialog
- **AND** 若該員工 (id=E1) 已被指派至 N 輛車，警告訊息 SHALL 顯示「此員工目前被指派至 N 輛車，刪除後這些車輛將變為未指派狀態」

#### Scenario: 成功刪除
- **WHEN** 管理者確認刪除
- **THEN** 前端 SHALL 呼叫 `DELETE /api/employees/:id`
- **AND** 後端 SHALL 將所有 `assignedEmployeeId === id` 的車輛改為 null
- **AND** 前端 SHALL 從列表移除該筆並顯示 toast「員工已刪除」
- **AND** 前端 SHALL invalidate vehicles query 以反映 unassign 結果
- **AND** mock handler SHALL 寫入恰好一筆 `action: "employee.delete"` 的 activity log，`targetLabel` 為刪除前員工的 `<employeeNumber> <name>`
- **AND** 受波及車輛的 unassign SHALL 不再產生額外 log（視為 employee.delete 的副作用）

