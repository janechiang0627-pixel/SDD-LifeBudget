## Why

LifeBudget 已有完整的預算與支出核心，但資料目前只存在於記憶體中，重新整理頁面就會遺失。第三次迭代補上 LocalStorage 持久化、分類花費統計與清除本月資料，讓工具可以真正連續使用一整個月。

## What Changes

- 頁面載入時自動從 LocalStorage 還原 `budget` 與 `expenses`。
- 當 `budget` 或 `expenses` 變動時，自動同步最新狀態到 LocalStorage。
- 新增 `categoryStats`，彙總各分類的支出總額供畫面展示。
- 新增 `clearData`，可重置本月資料並清除 LocalStorage 中的保存內容。
- **不變更** 生活費設定、支出 CRUD、已花費/剩餘金額計算、使用率提醒與每日建議金額邏輯。

## Capabilities

### New Capabilities
- `budget-persistence-and-stats`: LifeBudget 的 LocalStorage 持久化、分類花費統計與清除資料能力。

### Modified Capabilities

- 

## Impact

- Vue 3 Composition API 的 `onMounted` 與 `watch` 副作用處理。
- LocalStorage 序列化與還原流程。
- 預算總覽畫面的分類統計區塊與清除按鈕。
- 單元測試需要覆蓋資料還原、同步、統計與清除行為。
