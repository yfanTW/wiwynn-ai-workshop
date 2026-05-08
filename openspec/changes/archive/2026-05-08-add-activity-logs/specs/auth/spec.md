## MODIFIED Requirements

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
