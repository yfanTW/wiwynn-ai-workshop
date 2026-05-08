# auth Specification

## Purpose
TBD - created by archiving change add-vehicle-mgmt-system. Update Purpose after archive.
## Requirements
### Requirement: 帳號密碼登入
系統 SHALL 提供 `/login` 頁面，使用者輸入 username 與 password 後可送出登入請求。每次成功登入 SHALL 寫入一筆 `login` activity log。

#### Scenario: 管理者成功登入
- **WHEN** 使用者輸入 `admin` / `admin123` 並點擊登入按鈕
- **THEN** 系統 SHALL 回傳 200，內含 token 與 `user.role = "admin"`
- **AND** 前端 SHALL 將 token 與 user 存入 Zustand auth store（透過 persist 寫入 localStorage）
- **AND** 前端 SHALL 將使用者導向 `/dashboard`
- **AND** mock handler SHALL 寫入一筆 `action: "login"` 的 activity log，`userId` / `username` / `role` 對應該使用者，`targetType` / `targetId` / `targetLabel` 為 null

#### Scenario: 一般使用者成功登入
- **WHEN** 使用者輸入 `user` / `user123` 並點擊登入按鈕
- **THEN** 系統 SHALL 回傳 200，內含 token 與 `user.role = "user"`
- **AND** 前端 SHALL 將使用者導向 `/dashboard`
- **AND** mock handler SHALL 寫入一筆 `action: "login"` 的 activity log，`role` 為 `"user"`

#### Scenario: 帳號或密碼錯誤
- **WHEN** 使用者輸入不存在的帳號或錯誤的密碼
- **THEN** 系統 SHALL 回傳 401 與訊息 `Invalid username or password`
- **AND** 前端 SHALL 在登入表單下方以 inline error 顯示該訊息
- **AND** 前端 SHALL 不寫入任何 auth 狀態到 store/localStorage
- **AND** mock handler SHALL 不寫入任何 activity log（失敗操作不記錄）

#### Scenario: 表單驗證失敗
- **WHEN** 使用者送出表單時 username 或 password 為空
- **THEN** 前端 SHALL 不發出 API 請求
- **AND** 前端 SHALL 在對應欄位下方顯示「此欄位必填」

### Requirement: 角色區分
系統 SHALL 支援兩種角色：`admin` 與 `user`，並依角色決定可存取的功能與頁面。

#### Scenario: 管理者可存取所有頁面
- **WHEN** 角色為 `admin` 的使用者導覽至 `/dashboard`、`/vehicles` 或 `/employees`
- **THEN** 系統 SHALL 正常顯示頁面內容

#### Scenario: 一般使用者不可存取員工管理頁
- **WHEN** 角色為 `user` 的使用者導覽至 `/employees`
- **THEN** 前端 SHALL 將其導向 `/403`
- **AND** API 端 (MSW handler) 在收到 user role 對 `/api/employees` 的請求時 SHALL 回傳 403

### Requirement: 路由保護
未登入的使用者 SHALL 不能存取任何受保護頁面。

#### Scenario: 未登入存取受保護頁
- **WHEN** 未登入（auth store 無 user）的使用者直接導覽至 `/dashboard`
- **THEN** 前端 SHALL 將其導向 `/login`
- **AND** 前端 SHALL 在 query string 帶 `?redirect=/dashboard`，登入成功後返回原頁

#### Scenario: 已登入存取登入頁
- **WHEN** 已登入的使用者導覽至 `/login`
- **THEN** 前端 SHALL 將其導向 `/dashboard`

### Requirement: 取得當前使用者
系統 SHALL 提供 `GET /api/auth/me` 端點，前端 SHALL 在應用啟動時呼叫以驗證 token 仍有效。

#### Scenario: Token 有效
- **WHEN** 前端帶有效 token 呼叫 `GET /api/auth/me`
- **THEN** 系統 SHALL 回傳 200 與 user 資料

#### Scenario: Token 無效或過期
- **WHEN** 前端帶無效 token 呼叫 `GET /api/auth/me`
- **THEN** 系統 SHALL 回傳 401
- **AND** 前端 SHALL 清空 auth store 並導向 `/login`

### Requirement: 登出
系統 SHALL 提供登出功能，清空 auth 狀態。當登出 API 在 token 仍有效時收到請求 SHALL 寫入一筆 `logout` activity log。

#### Scenario: 使用者點擊登出
- **WHEN** 使用者點擊頂部導覽列的「登出」
- **THEN** 前端 SHALL 呼叫 `POST /api/auth/logout`（即使失敗也繼續）
- **AND** 前端 SHALL 清空 auth store 與 localStorage 中的 token
- **AND** 前端 SHALL 導向 `/login`
- **AND** 在 token 仍有效的情況下，mock handler SHALL 寫入一筆 `action: "logout"` 的 activity log

#### Scenario: token 已失效時的登出呼叫
- **WHEN** 前端帶過期 / 無效 token 呼叫 `POST /api/auth/logout`
- **THEN** Handler SHALL 回 401 並 SHALL 不寫入 log（無法判別操作者）
- **AND** 前端仍 SHALL 完成本地登出流程

### Requirement: 樣板帳號提示
登入頁面 SHALL 在表單下方顯示 demo 帳號 hint，方便驗收人員使用。

#### Scenario: 顯示 Demo 帳號
- **WHEN** 使用者進入 `/login`
- **THEN** 頁面 SHALL 顯示一個 hint card，內含 `admin / admin123` 與 `user / user123` 兩組樣板帳號
- **AND** hint card SHALL 標注「DEMO ONLY — 僅用於 MVP 驗收」字樣

