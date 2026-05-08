## Context

`apps/web/` 目前的 mock 後端只儲存 vehicles 與 employees 兩種資源，所有 mutation 都是「事後狀態」(state)，無「過程記錄」(events)。本 change 是首次在系統中導入 **事件 / append-only 紀錄** 概念。

雖然只是前端 + mock，但仍要求設計能反映真實後端的審計日誌契約：log 是 side effect、不可由使用者直接建立或編輯、查詢只開放有權限角色。確保未來換成真實後端時，前端契約不需重寫。

## Goals / Non-Goals

**Goals:**
- 在所有 mutation handler 的 **成功路徑** 統一寫入 log，避免每個 handler 重新實作
- log 對應 mutation 為 1:1（一次成功 mutation = 一筆 log），失敗 mutation 不留痕跡
- admin 開啟頁面即可看到歷史，且時間順序明確（最近在上）
- 所有現有測試（14 筆 vitest）繼續通過；新增至少 1 筆覆蓋寫入邏輯的測試

**Non-Goals:**
- 不做時間範圍篩選、不做分頁、不做匯出 CSV
- 不記錄查詢類請求（GET）— 只記 mutation 與 auth
- 不記錄失敗操作（403 / 409 / 400 / 401）— MVP 不追蹤未遂事件
- 不記錄 IP / User-Agent / device fingerprint
- 不持久化（in-memory，重新整理重置為 seed）
- 不做 log 的 user-facing 編輯 / 刪除 / 標記
- 不串接 Sentry / Datadog 等外部 logging service

## Decisions

### D1. 寫入時機 — handler 內顯式呼叫，而非攔截
**選擇：** 在每個 mutation handler 的成功路徑最後一行（return response 前）顯式呼叫 `recordLog(action, ctx, target)`。

**Why：** MSW v2 沒有原生 middleware 概念；要實作中介層需要包一層自製 wrapper，會把 handler 簽名複雜化。顯式呼叫雖然每處要寫一行，但**易讀、易刪、易測**，符合 MVP 原則。每個 handler 已經有 `if (!auth.ok) return ...` 保護，再加一行 `recordLog` 對複雜度的邊際影響極小。

**Alternatives：**
- 在 `auth.ts authenticate()` 內自動記 — 會把查詢 GET 也記下來，違反需求
- 包裝 `withLogging()` HOC — 增加抽象層成本，handler 簽名失真

### D2. recordLog 的契約
```ts
type ActivityAction =
  | 'login' | 'logout'
  | 'vehicle.create' | 'vehicle.update' | 'vehicle.delete'
  | 'employee.create' | 'employee.update' | 'employee.delete';

interface LogContext {
  userId: string;
  username: string;
  role: Role;
}

interface LogTarget {
  type: 'vehicle' | 'employee';
  id: string;
  label: string; // e.g. "ABC-1234 (Toyota Camry)" or "E001 王大明"
}

function recordLog(action: ActivityAction, ctx: LogContext, target?: LogTarget): void;
```

**Why：** 將「操作者」與「目標」明確分離，未來若要做「特定目標的歷史」這類查詢能立即支援；`label` 預先 freeze 在事件中，即便目標日後被刪除（vehicle / employee）log 仍可讀。

### D3. 寫入位置選用 `db` 而非獨立模組
**選擇：** 把 `activityLogs: ActivityLog[]` 直接掛在 `mocks/db.ts` 既有的 `db` 物件上。

**Why：** 與 `vehicles` / `employees` / `users` 一致，`resetDb()` 自然涵蓋；測試 `setup.ts` 已 `resetDb()` 後不需額外清理 logs；避免多檔案散落 in-memory state。

### D4. 寫入順序：先 mutate 再 log
**選擇：** handler 內順序為「驗證 → mutate db → recordLog → return response」。

**Why：** 若驗證失敗（plate 重複等）已經先 return，不會走到 recordLog。對失敗 mutation 不記 log 的需求自動成立。

### D5. 員工刪除觸發車輛 unassign 是否額外記 log？
**選擇：** 不額外記。整個事件只產生一筆 `employee.delete` log，描述「刪除員工 X」。受波及的車輛 unassign 視為該事件的副作用，不獨立 log。

**Why：** MVP 不追蹤系統自動產生的副作用；若需要稽核「車輛變為未指派」可由 `employee.delete` log 推斷。獨立 log 易產生雜訊且需要新的 `vehicle.unassign` action enum 值。

### D6. 寫入由 mock handler 負責，但前端在 store 也同步推一筆？
**選擇：** 不在前端 store 推。寫入只在 mock handler 內發生。

**Why：** 真實後端上線時前端不該假定後端有沒有寫成功；MVP 也應遵循該契約。否則切換時要回頭撕掉前端的同步邏輯。

### D7. 登出 log 的特殊處理
登出 API 即便失敗，前端仍會清空 session。為了讓 log 真實反映「登出意圖」，登出 handler 在 token 仍有效時必記 log；若 token 已失效（清 session 後再呼叫）就不記。

**Why：** Logout 一律靠 `authenticate()` 取得 ctx；token 過期則 ctx 不存在，無法記。這是合理且一致的行為，前端不需額外處理。

### D8. 客戶端搜尋 vs 後端搜尋
**選擇：** client-side filter（對 `username`、`action`（中文化後）、`targetLabel` 模糊比對）。

**Why：** MVP，logs 數量為十~百筆等級，client filter 無效能問題。日後資料量上來再加 query string 參數（`?q=`、`?from=`、`?to=`）。

### D9. 中文化映射放在 `lib/labels.ts`
新增 `ACTIVITY_ACTION_LABELS: Record<ActivityAction, string>` 與 `ACTIVITY_ACTION_VARIANT: Record<ActivityAction, BadgeVariant>`。

| action | label | variant |
|---|---|---|
| `login` | 登入 | `success` |
| `logout` | 登出 | `secondary` |
| `vehicle.create` | 新增車輛 | `info` |
| `vehicle.update` | 編輯車輛 | `default` |
| `vehicle.delete` | 刪除車輛 | `destructive` |
| `employee.create` | 新增員工 | `info` |
| `employee.update` | 編輯員工 | `default` |
| `employee.delete` | 刪除員工 | `destructive` |

**Why：** 與既有 `VEHICLE_STATUS_LABELS` 等慣例一致，所有人類可讀文案集中管理。

### D10. 時間呈現：相對 + 絕對
列表時間欄使用 `date-fns/formatDistanceToNow`（已是專案依賴）顯示「3 分鐘前」，hover 顯示完整 ISO 時間。

### D11. schemas/index.ts 不變更
ActivityLog 不接受外部輸入，純 server-side 產生 → **不需要 zod schema**。`schemas/index.ts` 維持單一事實來源原則的契約不變。

## Risks / Trade-offs

- **[in-memory，重新整理 reset]** → Mitigation：MVP 已接受；seed 提供 ~15 筆涵蓋多 user / 多 action 的歷史紀錄，使頁面打開即有可看內容
- **[handler 內忘記呼叫 recordLog]** → Mitigation：在 PR 加 specs scenarios 明確列出每個 action 必須對應的 log；review 時對照 spec 驗證；補一個跨 handler 的整合測試（建立車輛後 GET logs 看到該筆）
- **[`label` 在事件當下 freeze，目標被改名後與目前資料不一致]** → 這正是審計需求的設計：log 記錄「事件當下」的狀態，不應隨後續變更而改變。Mitigation：UI 在 hover 或 detail tooltip 補上「目標可能已被刪除或修改」提示（MVP 不做，但 spec 中為 future scenario 留位）
- **[seed log 的 timestamp 隨機，每次刷新位置改變]** → Mitigation：seed 使用相對於「現在」的固定 offset（`now - 30min`、`now - 2h` 等），雖然絕對時間每次不同，相對順序穩定
- **[admin 看到自己的登入 log 後馬上又登入測試會產生新 log]** → 這是預期行為，非 risk

## Migration Plan

純新功能，無舊資料遷移。

**Rollout：** 直接 merge；不需 feature flag。

**Rollback：** 移除 `/activity-logs` 路由 + 導覽項，刪除 `recordLog` 的所有呼叫點與 helper 即可，handler 主邏輯不受影響。

## Open Questions

- 未來上線真實後端時，是否要把 logs 寫入獨立 service / DB table？（不在 MVP 範圍）
- log 保留期限政策（7 天 / 30 天 / 永久）？（MVP 不需；in-memory 重啟即清空）
