# 電話與 LINE 點擊追蹤

此修改使用現有 Google Ads 帳戶的兩個網站轉換動作，分別記錄電話連結與 LINE 連結的點擊。按鈕點擊不代表電話接通或 LINE 訊息已送出。

## 尚待 Google Ads 登入後完成的設定

- 網站電話點擊：來源 Website、類別 Contact、計數 One、次要轉換。
- 網站 LINE 點擊：來源 Website、類別 Contact、計數 One、次要轉換。
- 取得 Google Ads 提供的正式 Google 代碼 ID（AW- 開頭）與兩個不同的轉換標籤，填入 `contact-tracking-config.js`。不可用客戶帳戶 ID 代替 Google 代碼 ID。
- 次要轉換在「所有轉換」查看；先對照真實詢問，再決定是否用於自動出價。

目前設定檔保留空值，追蹤不會啟用；取得並核對正式代碼後才發布到正式網站。

## 驗證

執行 `node --test tests/contact-tracking.test.cjs`。發布前以 Tag Assistant 驗證電話與 LINE 各觸發對應事件，確認主要到達頁與手機聯絡按鈕仍能使用。測試透過直接網址進站，不點擊自己的付費廣告。

以同一份共用腳本處理所有聯絡按鈕。Google 載入受阻時，電話與 LINE 仍會在最多 800 毫秒後繼續原本操作；新視窗和修飾鍵操作維持原行為。
