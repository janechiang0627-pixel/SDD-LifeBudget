## Why

LifeBudget 的資料與計算已經穩定，但介面仍偏樸素，且更改預算與清除資料缺少確認防呆。第四次迭代要提升整體可讀性與操作安全性，讓使用者在本機日常使用時更直覺、更不容易誤操作。

## What Changes

- 全面改用 Tailwind CSS Utility Classes 建構 UI 外觀，並透過 CDN 引入，不新增額外編譯設定。
- 重整卡片、按鈕、輸入框與狀態提示的視覺層級，提升整齊度與可掃描性。
- 將 80% 警告與 100% 超支提醒改以更直觀的 Tailwind 顏色類別呈現。
- 為「更改本月預算」加入確認對話框防呆。
- 為「清除本月資料」加入確認對話框防呆。
- **不變更** LocalStorage、資料模型、計算邏輯與提醒門檻。

## Capabilities

### New Capabilities
- `ui-tailwind-confirmation`: LifeBudget 的 Tailwind UI 外觀優化與高風險動作確認防呆。

### Modified Capabilities

- 

## Impact

- Vue 3 / Vite 入口頁與 App shell 的視覺實作。
- Tailwind CDN 引入與無編譯設定的樣式使用方式。
- 預算更新與資料清除的動作流程。
- 使用者操作時的確認互動與狀態呈現。
