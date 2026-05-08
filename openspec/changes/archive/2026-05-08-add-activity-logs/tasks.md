## 1. 型別與標籤

- [x] 1.1 在 `apps/web/src/types/index.ts` 新增 `ActivityAction` union 與 `ActivityLog` interface（含 id、userId、username、role、action、targetType、targetId、targetLabel、timestamp）
- [x] 1.2 在 `apps/web/src/lib/labels.ts` 新增 `ACTIVITY_ACTION_LABELS` 與 `ACTIVITY_ACTION_VARIANT` 兩個 record（覆蓋 8 個 action 值）
- [x] 1.3 在 `apps/web/src/lib/labels.ts` 新增 `ACTIVITY_TARGET_LABELS: { vehicle: '車輛', employee: '員工' }`

## 2. Mock 層擴充

- [x] 2.1 修改 `apps/web/src/mocks/db.ts`：在 `Db` interface 與 `db` 物件新增 `activityLogs: ActivityLog[]`，`resetDb()` 同步重置
- [x] 2.2 建立 `apps/web/src/mocks/log.ts`：實作 `recordLog(action, ctx, target?)` helper（產生 uuid + timestamp，push 至 `db.activityLogs`）；export `LogContext`、`LogTarget` 型別
- [x] 2.3 修改 `apps/web/src/mocks/seed.ts`：新增 `seedActivityLogs` 約 15 筆，timestamp 使用 `Date.now() - offsetMinutes` 形式涵蓋過去 7 天，由多個 user 觸發、含 8 種 action（至少各 1 筆）；輸出時依 timestamp 排序確保 seed 為時序狀態
- [x] 2.4 建立 `apps/web/src/mocks/handlers/activity-logs.ts`：實作 `GET /api/activity-logs`（admin only 透過 `authenticate(headers, 'admin')`），回傳 `[...db.activityLogs].sort((a,b) => b.timestamp.localeCompare(a.timestamp))`
- [x] 2.5 在 `apps/web/src/mocks/handlers/index.ts` 註冊 `activityLogHandlers`
- [x] 2.6 修改 `apps/web/src/mocks/handlers/auth.ts`：login 成功時呼叫 `recordLog('login', ctx)`；logout 在 `authenticate` 通過時呼叫 `recordLog('logout', ctx)`
- [x] 2.7 修改 `apps/web/src/mocks/handlers/vehicles.ts`：POST/PUT/DELETE 成功路徑各加 `recordLog('vehicle.create'|'update'|'delete', ctx, { type:'vehicle', id, label })`，label 格式為 `<plateNumber> (<model>)`
- [x] 2.8 修改 `apps/web/src/mocks/handlers/employees.ts`：POST/PUT/DELETE 成功路徑各加 `recordLog('employee.create'|'update'|'delete', ctx, { type:'employee', id, label })`，label 格式為 `<employeeNumber> <name>`；確認 unassign 副作用不額外記 log

## 3. 路由與權限

- [x] 3.1 修改 `apps/web/src/router.tsx`：新增 `/activity-logs` 路由，外層包 `<RoleGuard role="admin">`
- [x] 3.2 修改 `apps/web/src/layouts/AppLayout.tsx`：在 `NAV_BASE` 陣列加入 `{ to: '/activity-logs', label: '使用者紀錄', icon: ScrollText, role: 'admin' }`，user 角色自動隱藏

## 4. 頁面實作

- [x] 4.1 建立 `apps/web/src/pages/ActivityLogsPage.tsx`：頁首標題 + 搜尋框 + Table
- [x] 4.2 useQuery 取 `GET /api/activity-logs`，queryKey `['activity-logs']`
- [x] 4.3 Table 欄位：時間、使用者（姓名 + role Badge）、動作（中文化 Badge with variant）、目標（type 小字 + label）
- [x] 4.4 時間欄使用 `date-fns/formatDistanceToNow` + `<title>` 屬性放完整 ISO timestamp 作為 hover tooltip
- [x] 4.5 搜尋框：state + `useMemo` 過濾，比對 username（直接）、action（中文標籤）、targetLabel
- [x] 4.6 Empty state：列表為空時顯示「尚無紀錄」
- [x] 4.7 載入中顯示 skeleton；錯誤透過 toast 顯示

## 5. 測試

- [x] 5.1 在 `apps/web/src/test/` 新增 `activity-logs.test.ts`：用 MSW node server 直接呼叫 handlers
  - 5.1.1 admin 呼叫 `GET /api/activity-logs` 成功回傳 seed data
  - 5.1.2 user 呼叫同 endpoint 回 403
  - 5.1.3 admin 透過 mock POST `/api/vehicles` 成功後，重新 GET logs 包含對應 `vehicle.create` 紀錄且 `targetLabel` 正確
  - 5.1.4 admin 透過 DELETE `/api/employees/:id`（被指派至車輛者）後，logs 恰好新增 1 筆 `employee.delete`（不含 vehicle.unassign）
- [x] 5.2 確認既有 14 筆測試仍全部通過

## 6. 視覺打磨

- [x] 6.1 為 admin 導覽列新增的「使用者紀錄」連結加 active highlight（沿用既有 `NavLink isActive` 樣式）
- [x] 6.2 確認頁面在 mobile (375px)、tablet (768px)、desktop (1280px) 都能正確顯示（Table 在窄螢幕水平滾動）

## 7. 收尾

- [x] 7.1 在 `apps/web/` 執行 `npm run lint`、`npm test`、`npx tsc --noEmit` 全綠
- [x] 7.2 在 `apps/web/` 執行 `npm run build` 確認 production build 成功
- [ ] 7.3 手動 smoke：admin 登入 → 操作幾個 CRUD → 進入 `/activity-logs` 看到自己剛剛的動作
- [x] 7.4 執行 `openspec validate add-activity-logs`
- [ ] 7.5 執行 `openspec archive add-activity-logs`（待用戶確認再執行）
