## ADDED Requirements

### Requirement: 本月生活費與支出紀錄資料模型
系統 MUST 提供清楚且可持續擴充的基本狀態，用來保存本月生活費與支出紀錄。

#### Scenario: 預設狀態
- **WHEN** 使用者第一次開啟應用程式，且瀏覽器尚未儲存任何相關資料
- **THEN** `budget` MUST 為 `0` 或 `null`
- **AND** `expenses` MUST 為空陣列

#### Scenario: 支出紀錄欄位
- **WHEN** 系統建立一筆新的支出紀錄
- **THEN** 每筆支出紀錄 MUST 包含 `id`、`name`、`amount`、`category`

### Requirement: 已花費金額計算
系統 MUST 依照目前所有支出紀錄的金額加總出 `totalSpent`。

#### Scenario: 計算所有支出
- **WHEN** `expenses` 中存在多筆支出紀錄
- **THEN** `totalSpent` MUST 等於所有支出紀錄的 `amount` 總和

#### Scenario: 沒有任何支出
- **WHEN** `expenses` 為空陣列
- **THEN** `totalSpent` MUST 為 `0`

### Requirement: 剩餘金額計算
系統 MUST 依照 `本月可用生活費 - 已花費金額` 計算 `remainingBudget`。

#### Scenario: 一般剩餘金額
- **WHEN** `budget` 有有效數值，且 `totalSpent` 小於 `budget`
- **THEN** `remainingBudget` MUST 等於 `budget - totalSpent`

#### Scenario: 已超過預算
- **WHEN** `totalSpent` 大於或等於 `budget`
- **THEN** `remainingBudget` MUST 反映扣除後的結果，用以呈現預算不足或超支狀態

### Requirement: 本月生活費必須大於 0
系統 MUST 驗證本月生活費為有效正數。

#### Scenario: 新增或更新本月生活費
- **WHEN** 使用者輸入的生活費小於或等於 `0`
- **THEN** 系統 MUST 拒絕寫入，並保留原本的生活費設定

### Requirement: 支出金額必須大於 0
系統 MUST 驗證每筆支出金額為有效正數。

#### Scenario: 新增支出金額為零
- **WHEN** 使用者輸入的支出金額為 `0`
- **THEN** 系統 MUST 拒絕新增該筆支出

#### Scenario: 新增支出金額為負數
- **WHEN** 使用者輸入的支出金額小於 `0`
- **THEN** 系統 MUST 拒絕新增該筆支出

### Requirement: 支出名稱不可為空白
系統 MUST 要求支出名稱為可辨識的文字內容。

#### Scenario: 支出名稱為空白
- **WHEN** 使用者送出支出名稱為空白或只有空白字元
- **THEN** 系統 MUST 拒絕新增該筆支出

### Requirement: 新增支出時必須選擇分類
系統 MUST 要求新增支出時必須指定分類。

#### Scenario: 尚未選擇分類
- **WHEN** 使用者新增支出時未選擇任何分類
- **THEN** 系統 MUST 拒絕新增該筆支出

### Requirement: 設定或更新本月生活費
系統 MUST 提供設定與更新本月生活費的操作，並在變更前進行確認。

#### Scenario: 使用者確認更新
- **WHEN** 使用者觸發更新生活費，並在確認對話框中選擇「確定」
- **THEN** 系統 MUST 寫入新的 `budget`

#### Scenario: 使用者取消更新
- **WHEN** 使用者觸發更新生活費，但在確認對話框中選擇「取消」
- **THEN** 系統 MUST 不變更既有的 `budget`

### Requirement: 新增一筆支出紀錄
系統 MUST 允許使用者新增一筆支出紀錄，並在通過驗證後寫入狀態。

#### Scenario: 支出資料有效
- **WHEN** 使用者提供合法的支出名稱、金額與分類
- **THEN** 系統 MUST 將新支出加入 `expenses`

#### Scenario: 支出資料不合法
- **WHEN** 使用者提供的支出資料未通過任一驗證條件
- **THEN** 系統 MUST 不新增該筆支出

### Requirement: 刪除一筆指定的支出紀錄
系統 MUST 允許使用者依照 `id` 刪除指定的支出紀錄。

#### Scenario: 刪除已存在的支出
- **WHEN** 使用者指定一筆存在於 `expenses` 中的 `id`
- **THEN** 系統 MUST 移除對應的支出紀錄

#### Scenario: 刪除不存在的支出
- **WHEN** 使用者指定一個不存在的 `id`
- **THEN** 系統 MUST 不變更 `expenses`

### Requirement: 預算使用率計算
系統 MUST 提供 `usageRate`，其計算公式為 `(已花費金額 / 本月可用生活費) * 100`，並以百分比表示。

#### Scenario: 具有有效預算
- **WHEN** `budget` 大於 `0`
- **THEN** `usageRate` MUST 依公式計算百分比

#### Scenario: 預算為零或未設定
- **WHEN** `budget` 為 `0` 或 `null`
- **THEN** `usageRate` MUST 為 `0`

### Requirement: 每日建議可用金額計算
系統 MUST 提供 `dailyAvailable`，其計算公式為 `remainingBudget / 本月剩餘天數`。

#### Scenario: 本月仍有剩餘天數
- **WHEN** 本月剩餘天數大於 `0`
- **THEN** `dailyAvailable` MUST 等於 `remainingBudget / 本月剩餘天數`

#### Scenario: 今天是本月最後一天
- **WHEN** 本月剩餘天數等於 `0`
- **THEN** `dailyAvailable` MUST 直接等於 `remainingBudget`

### Requirement: 取得當月日期資訊的輔助邏輯
系統 MUST 提供日期輔助邏輯，用來計算當月總天數、今天是本月第幾天，以及本月剩餘天數。

#### Scenario: 計算當月總天數
- **WHEN** 系統需要計算 `dailyAvailable`
- **THEN** 系統 MUST 先取得目前月份的總天數

#### Scenario: 計算今天是本月第幾天
- **WHEN** 系統需要計算 `dailyAvailable`
- **THEN** 系統 MUST 取得今天在本月中的日期序號

#### Scenario: 計算本月剩餘天數
- **WHEN** 已知當月總天數與今日日期序號
- **THEN** 系統 MUST 算出本月剩餘天數

### Requirement: 接近超支提醒
系統 MUST 在預算使用率達到 `80%`（含）以上且未達 `100%` 時，觸發警告狀態。

#### Scenario: 使用率達到 80% 以上
- **WHEN** `usageRate` 大於或等於 `80` 且小於 `100`
- **THEN** 系統 MUST 顯示接近超支提醒

### Requirement: 超支提醒
系統 MUST 在預算使用率達到 `100%`（含）以上時，觸發超支警告狀態。

#### Scenario: 使用率達到 100%
- **WHEN** `usageRate` 大於或等於 `100`
- **THEN** 系統 MUST 顯示超支提醒

### Requirement: 頁面載入時讀取本地儲存資料
系統 MUST 在頁面載入時自動從瀏覽器的 `LocalStorage` 讀取 `budget` 與 `expenses`。

#### Scenario: 重新載入頁面
- **WHEN** 應用程式執行掛載流程
- **THEN** 系統 MUST 讀取 `LocalStorage` 中已儲存的 `budget` 與 `expenses`

#### Scenario: 本地沒有任何資料
- **WHEN** `LocalStorage` 中沒有可用的生活費資料
- **THEN** 系統 MUST 保持預設狀態並正常顯示畫面

### Requirement: 變更時同步寫入本地儲存
系統 MUST 在 `budget` 或 `expenses` 任一變動時，立即將最新狀態寫回 `LocalStorage`。

#### Scenario: 更新生活費
- **WHEN** `budget` 發生變動
- **THEN** 系統 MUST 同步更新 `LocalStorage`

#### Scenario: 更新支出列表
- **WHEN** `expenses` 發生變動
- **THEN** 系統 MUST 同步更新 `LocalStorage`

### Requirement: 分類花費統計
系統 MUST 提供 `categoryStats`，將相同分類的支出金額加總成統計資料。

#### Scenario: 依分類加總
- **WHEN** `expenses` 中存在多筆不同分類的支出
- **THEN** `categoryStats` MUST 回傳每個分類名稱與該分類總花費的統計結果

#### Scenario: 分類相同的支出合併
- **WHEN** 多筆支出屬於相同分類
- **THEN** `categoryStats` MUST 將該分類的金額加總在一起

#### Scenario: 沒有任何支出
- **WHEN** `expenses` 為空陣列
- **THEN** `categoryStats` MUST 為空陣列

### Requirement: 清除本月資料
系統 MUST 提供 `clearData`，讓使用者重置本月生活費與支出資料，並同步清除 `LocalStorage` 內容。

#### Scenario: 使用者確認清除
- **WHEN** 使用者觸發 `clearData`，並在確認對話框中選擇「確定」
- **THEN** 系統 MUST 將 `budget` 歸零、清空 `expenses`，並移除 `LocalStorage` 中的相關資料

#### Scenario: 使用者取消清除
- **WHEN** 使用者觸發 `clearData`，但在確認對話框中選擇「取消」
- **THEN** 系統 MUST 保持目前資料不變

### Requirement: 使用 Tailwind CSS 建構介面
系統 MUST 透過 CDN 引入 Tailwind CSS，並以 Utility Classes 建構主要 UI。

#### Scenario: 介面使用 Tailwind
- **WHEN** 使用者開啟頁面
- **THEN** 介面 MUST 主要由 Tailwind Utility Classes 組成

#### Scenario: 不使用額外編譯設定
- **WHEN** 專案啟動與執行
- **THEN** 系統 MUST 不依賴額外的 Tailwind 編譯流程

### Requirement: 卡片式排版、按鈕狀態與輸入框樣式
系統 MUST 使用清楚的卡片式排版、可辨識的按鈕狀態與一致的輸入框樣式，提升可讀性與操作感。

#### Scenario: 資訊區塊呈現
- **WHEN** 頁面顯示生活費、統計與紀錄區塊
- **THEN** UI MUST 使用卡片式排版呈現

#### Scenario: 按鈕互動
- **WHEN** 使用者將滑鼠移入或按下按鈕
- **THEN** 按鈕 MUST 顯示對應的 Hover 與 Active 狀態

#### Scenario: 表單輸入
- **WHEN** 使用者操作表單欄位
- **THEN** 輸入框 MUST 具有一致且清楚的視覺樣式

### Requirement: 視覺化提醒狀態
系統 MUST 以 Tailwind 顏色類別清楚呈現接近超支與超支狀態。

#### Scenario: 接近超支
- **WHEN** `usageRate` 介於 `80%` 到 `99%`
- **THEN** UI MUST 使用偏黃的警告樣式呈現

#### Scenario: 超支
- **WHEN** `usageRate` 大於或等於 `100%`
- **THEN** UI MUST 使用偏紅的警示樣式呈現

### Requirement: 更改本月預算前必須確認
系統 MUST 在使用者更改本月預算時先跳出確認對話框，並且只在確認後才執行覆寫。

#### Scenario: 使用者確認更改
- **WHEN** 使用者觸發更改預算，並在 `window.confirm()` 中選擇「確定」
- **THEN** 系統 MUST 執行實際的預算覆寫

#### Scenario: 使用者取消更改
- **WHEN** 使用者觸發更改預算，但在 `window.confirm()` 中選擇「取消」
- **THEN** 系統 MUST 中斷動作且不變更預算

### Requirement: 清除本月資料前必須確認
系統 MUST 在使用者清除本月資料前先跳出確認對話框，並且只在確認後才執行清除。

#### Scenario: 使用者確認清除
- **WHEN** 使用者觸發清除本月資料，並在 `window.confirm()` 中選擇「確定」
- **THEN** 系統 MUST 執行實際的資料清除

#### Scenario: 使用者取消清除
- **WHEN** 使用者觸發清除本月資料，但在 `window.confirm()` 中選擇「取消」
- **THEN** 系統 MUST 中斷動作且不清除任何資料
