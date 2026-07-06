## Why

`npm run dev` 目前會回 404，因為專案只有模組程式碼，缺少 Vite 可服務的頁面入口。先補上最小可用的瀏覽器入口，才能在本機直接驗證 LifeBudget 的現有功能。

## What Changes

- 新增 Vite 可載入的首頁入口，讓 `/` 不再回 404。
- 新增應用程式外殼與啟動點，將現有核心預算模組掛到瀏覽器頁面上。
- 新增基本 UI，用於顯示預算、支出與總覽資訊。
- 補齊 Vite 開發所需的設定與依賴。
- **不變更** 核心預算資料模型、支出規則與計算邏輯。

## Capabilities

### New Capabilities
- `dev-entrypoint`: LifeBudget 的瀏覽器首頁入口、Vite 啟動設定與最小 UI 外殼。

### Modified Capabilities

- 

## Impact

- Vite dev server 的首頁載入流程。
- Vue 3 應用啟動點與 UI shell。
- `package.json` 的開發依賴與 scripts。
