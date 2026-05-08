# dashboard Specification

## Purpose
TBD - created by archiving change add-vehicle-mgmt-system. Update Purpose after archive.
## Requirements
### Requirement: KPI 卡片
首頁儀表板 SHALL 在頁面上方以卡片網格呈現關鍵數據，至少包含：車輛總數、可用車輛、維修中車輛、員工總數。

#### Scenario: 載入儀表板
- **WHEN** 已登入使用者導覽至 `/dashboard`
- **THEN** 前端 SHALL 呼叫 `GET /api/dashboard/summary`
- **AND** 頁面 SHALL 以 4 張卡片並排呈現上述四項數據
- **AND** 每張卡片 SHALL 顯示數字 (使用 Magic UI NumberTicker 動畫)、標題、icon

#### Scenario: 一般使用者看到的員工總數
- **WHEN** 角色為 `user` 的使用者進入 `/dashboard`
- **THEN** 後端 SHALL 仍回傳 `totalEmployees` 欄位
- **AND** 前端 SHALL 仍顯示員工總數卡片（角色限制只在 `/employees` 頁面而非聚合數字）

#### Scenario: 載入失敗
- **WHEN** API 回傳非 2xx
- **THEN** 前端 SHALL 在卡片區顯示 skeleton/error placeholder
- **AND** SHALL 顯示 toast「無法載入儀表板資料」

### Requirement: 資料圖表
首頁儀表板 SHALL 在 KPI 卡片下方呈現至少兩張圖表：車輛狀態分佈（圓餅圖或環圈圖）、車輛類型統計（長條圖）。

#### Scenario: 圖表資料載入
- **WHEN** 已登入使用者進入 `/dashboard`
- **THEN** 前端 SHALL 呼叫 `GET /api/dashboard/charts`
- **AND** 頁面 SHALL 渲染兩張 shadcn chart 元件圖表
- **AND** 圖表 SHALL 支援 hover tooltip 顯示具體數字

#### Scenario: 無資料情況
- **WHEN** 圖表資料為空陣列
- **THEN** 圖表區 SHALL 顯示「目前沒有資料」訊息

### Requirement: 響應式版面
儀表板 SHALL 在桌機（≥1024px）顯示 4 欄卡片並排；平板（≥640px）顯示 2 欄；手機顯示單欄。

#### Scenario: 桌機檢視
- **WHEN** viewport 寬度 ≥ 1024px
- **THEN** KPI 卡片 SHALL 一列 4 張並排
- **AND** 圖表 SHALL 一列 2 張並排

#### Scenario: 手機檢視
- **WHEN** viewport 寬度 < 640px
- **THEN** KPI 卡片與圖表 SHALL 全部堆疊為單欄

