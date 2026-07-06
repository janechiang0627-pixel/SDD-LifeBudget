## Why

LifeBudget 目前需要先定義最小可用的核心資料模型，才能穩定支撐後續的預算輸入、支出管理與餘額顯示。先把第一版的狀態、計算與驗證規則定清楚，可以避免 UI 與資料邏輯在開發過程中反覆重工。

## What Changes

- 建立本月生活費的核心狀態，允許以 `0` 或 `null` 作為初始值。
- 建立支出紀錄列表，且每筆紀錄固定包含 `id`、`name`、`amount`、`category`。
- 建立核心計算值，包含已花費金額與剩餘金額。
- 定義新增與更新生活費、加入支出、刪除支出的核心動作。
- 建立第一版驗證規則，確保預算與支出資料在進入系統前符合基本限制。

## Capabilities

### New Capabilities
- `budget-management`: LifeBudget 的核心預算資料模型、計算邏輯、驗證規則與基本操作。

### Modified Capabilities

- 

## Impact

- Vue 3 Composition API 的 state/computed/methods 設計。
- 支出與預算相關的表單驗證與資料流。
- 後續列表、總覽與餘額顯示畫面的資料來源。
