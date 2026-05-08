# activity-logs Specification

## Purpose
TBD - created by archiving change add-activity-logs. Update Purpose after archive.
## Requirements
### Requirement: 操作日誌資料模型
系統 SHALL 維護操作日誌（activity logs），每筆紀錄包含：`id` (uuid)、`userId`、`username`、`role` (`admin` 或 `user`)、`action` (enum)、`targetType` (`vehicle` / `employee` / `null`)、`targetId` (string 或 null)、`targetLabel` (string 或 null，記錄當下對象的人類可讀標籤)、`timestamp` (ISO date)。`action` 列舉值 SHALL 為：`login`、`logout`、`vehicle.create`、`vehicle.update`、`vehicle.delete`、`employee.create`、`employee.update`、`employee.delete`。

#### Scenario: log 內容於事件當下 freeze
- **WHEN** 系統寫入一筆 log 時
- **THEN** `targetLabel` SHALL 為事件當下對象的可讀文字（例如車輛 `ABC-1234 (Toyota Camry)` 或員工 `E001 王大明`）
- **AND** 即使日後對象被修改或刪除，此 log 的 `targetLabel` SHALL 不變

#### Scenario: 登入登出事件無 target
- **WHEN** 系統寫入 `login` 或 `logout` log
- **THEN** `targetType`、`targetId`、`targetLabel` SHALL 為 `null`

### Requirement: 操作日誌頁面僅限管理者
操作日誌頁 (`/activity-logs`) SHALL 僅允許角色為 `admin` 的使用者存取。

#### Scenario: 一般使用者嘗試存取
- **WHEN** 角色為 `user` 的使用者導覽至 `/activity-logs`
- **THEN** 前端 RoleGuard SHALL 將其導向 `/403`
- **AND** API 端 (MSW handler) 在收到 user role 對 `/api/activity-logs` 的請求時 SHALL 回 403

#### Scenario: 管理者進入頁面
- **WHEN** 角色為 `admin` 的使用者導覽至 `/activity-logs`
- **THEN** 系統 SHALL 顯示日誌列表頁

### Requirement: 操作日誌列表
管理者 SHALL 可檢視所有使用者的操作紀錄。列表 SHALL 預設依 `timestamp` 降冪排序（最近在上）。

#### Scenario: 載入列表
- **WHEN** 管理者進入 `/activity-logs`
- **THEN** 前端 SHALL 呼叫 `GET /api/activity-logs`
- **AND** 頁面 SHALL 以 Table 顯示所有 log
- **AND** Table 欄位 SHALL 包含：時間、使用者（姓名 + 角色 Badge）、動作（中文化標籤 + 顏色 Badge）、目標（type + label）

#### Scenario: 時間欄呈現
- **WHEN** Table 渲染時間欄
- **THEN** 主要文字 SHALL 顯示相對時間（例如「3 分鐘前」、「2 小時前」）
- **AND** hover 該欄 SHALL 透過 tooltip 顯示完整 ISO timestamp（例如 `2026-05-08 14:32:01`）

#### Scenario: 動作 Badge 顏色
- **WHEN** 動作為 `login`
- **THEN** Badge variant SHALL 為 `success`
- **WHEN** 動作為 `logout`
- **THEN** Badge variant SHALL 為 `secondary`
- **WHEN** 動作為 `*.create`
- **THEN** Badge variant SHALL 為 `info`
- **WHEN** 動作為 `*.update`
- **THEN** Badge variant SHALL 為 `default`
- **WHEN** 動作為 `*.delete`
- **THEN** Badge variant SHALL 為 `destructive`

#### Scenario: 目標欄呈現
- **WHEN** log 有 target（CRUD 類動作）
- **THEN** 目標欄 SHALL 顯示 `targetLabel`，並以小字標示 `targetType`（例如 `車輛` / `員工`）
- **WHEN** log 無 target（login / logout）
- **THEN** 目標欄 SHALL 顯示 `—`

#### Scenario: 空資料情境
- **WHEN** 列表 API 回傳空陣列
- **THEN** 頁面 SHALL 顯示「尚無紀錄」訊息

### Requirement: 列表搜尋
管理者 SHALL 可在頁面上方輸入搜尋文字，對 `username`、動作中文化標籤（例如「新增車輛」）、`targetLabel` 進行 case-insensitive 模糊比對（client-side）。

#### Scenario: 搜尋過濾
- **WHEN** 管理者於搜尋框輸入 `王大明`
- **THEN** Table SHALL 僅顯示 `username` 或 `targetLabel` 包含 `王大明` 的紀錄

#### Scenario: 搜尋動作中文標籤
- **WHEN** 管理者輸入 `刪除`
- **THEN** Table SHALL 顯示所有 `*.delete` 動作

### Requirement: 導覽列顯示控制
主導覽列 SHALL 僅對 `admin` 角色顯示「使用者紀錄」連結。

#### Scenario: 一般使用者導覽列
- **WHEN** 使用者角色為 `user`
- **THEN** 主導覽列 SHALL 隱藏「使用者紀錄」連結

#### Scenario: 管理者導覽列
- **WHEN** 使用者角色為 `admin`
- **THEN** 主導覽列 SHALL 顯示「使用者紀錄」連結，並在進入該頁時 active highlight

