# A11y Tutorial

無障礙元件展示站。每個元件有獨立頁面，包含可操作範例、即時的 accessibility
tree（Role / Name / Status）、鍵盤操作、ARIA 屬性、螢幕閱讀器預期行為與對應的
WCAG 條款。

## 開發

```bash
npm install
npm run dev        # http://localhost:3000
npm test           # 單元測試
npm run typecheck  # 型別檢查
npm run build      # 正式建置
```

## 疑難排解

**某個路由在 dev server 上 404，但 `npm run build` 列得出來、測試也都過** ——
dev server 的路由狀態壞掉了，重啟即可：

```bash
pkill -f "next dev" && npm run dev
```

最容易觸發的情境是**在 dev server 執行中切換 git 分支**。`git checkout` 會把目標
分支沒有的檔案刪掉，`git merge` 再建回來；Turbopack 的路由表跟不上這串刪除重建，
該路由就會停在未註冊狀態。`touch` 檔案救不回來，因為壞掉的是 server 內部狀態而
不是檔案監看。切分支前先停掉 dev server，或切完重啟。

同理，不要在 dev server 執行中跑 `npm run build` —— 兩者共用 `.next` 目錄。

## 設計系統

視覺與元件庫移植自 `SSO/center`，tokens 定義在 `app/globals.css` 的 `@theme`
區塊。幾條規則：

- 字級用 `typography-*` 語意 class，不直接寫 `text-*`
- 間距與圓角只用 tokens（`p-16`、`rounded-24`…）
- focus 一律是 `focus-visible:ring-2 focus-visible:ring-orange-PRIMARY`
- `Card` 表面不加陰影

## APG 規則資料

`lib/apg-rules.ts` 由 `data/apg-pattern-rules.csv` 自動產生（`npm run generate:apg-rules`），
收錄 289 條 W3C ARIA APG pattern 規則，涵蓋 20 個元件。

決定交付範圍的是「知識難度」欄：**值為 2 的 119 條規則必須實作到 demo 上**。
每個元件至少有一條，所以 20 個元件都要做。

`mustDemo(slug)` 回傳某元件全部的難度 2 規則。已完成的元件必須在
`components-registry.ts` 的 `coveredRules` 逐條列出，測試會比對兩者是否一致 ——
規則表新增一條難度 2 的規則，對應元件的測試就會紅燈。

那份 CSV 是人工維護的試算表匯出，有兩處陷阱，產生腳本都已處理並有測試釘住：
`APG-TIP-009` 整列欄位左移一格；`知識難度(修)` 為數字時優先於 `知識難度`。

## 新增一個元件頁

1. 先看 `mustDemo("<slug>")` 列出該元件必須涵蓋的難度 2 規則
2. 建立 `app/(component)/<slug>/page.tsx`，用 `DemoPage` 並傳入五個區塊
3. 互動範例與 `A11yTree` 放在同目錄的 client 元件（參考 `dialog/DialogDemo.tsx`）
4. 把 registry 那筆的 `status` 改成 `"done"`，並在 `coveredRules` 逐條列出規則編號
   與它寫在頁面哪一處

`DemoPage` 的 `sections` 同時驅動內容與右側目錄，不需要另外維護目錄。

## Accessibility Tree 面板

面板拆成三層，各自只做一件事：

- `lib/a11y/use-a11y-node.ts` — 觀察。持續算出目標元素的
  `{ role, roleDescription, name, description, status }`
- `components/demo/A11yTreeView.tsx` — 呈現。純函式，吃一個 `A11yNode | null`
- `components/demo/A11yTree.tsx` — 組合上面兩者

拆開的好處是餵給 view 的值可以來自即時觀察、保留下來的舊值，或手寫的宣告值
（用於尚未實作的元件頁，或與實際值並排對照）。

值本身這樣算出來：

- Role 由 `lib/a11y/implicit-roles.ts` 推導（明寫的 `role` 屬性優先）。
  有 `aria-roledescription` 時一併顯示成 `carousel（group）`：前者是螢幕閱讀器
  唸出來的字，後者是決定輔助科技怎麼操作它的角色
- Name 由 `dom-accessibility-api` 依 accname 規範計算
- Description 同樣由 `dom-accessibility-api` 計算，通常來自 `aria-describedby`
- Status 收集 `aria-expanded`、`aria-checked` 等會隨操作改變的屬性，
  每一項寫成「屬性=值」，順序固定
- 四列一律顯示。沒有值時明講「（無）」而不是把整列藏起來 —— 讀者要看見的
  正是「這個元件有名稱但沒有描述」這件事，消失的列說不出這句話
- 以 `MutationObserver` 加事件監聽重算，互動時即時更新

用 selector 而非 ref，是因為目標元素可能在關閉時整個離開 DOM。

### latch 模式

`<A11yTree latch />` 會在目標離開無障礙樹後保留最後一次的值。用於 Dialog、
Toast 這類會整個離開 DOM 的元件：開啟時遮罩壓暗面板反而讀不到數值，關閉後
留著值才看得清、也才截得下來。

舊值在畫面上不另外標示文字，只把整組數值調淡。那個狀態透過
`data-stale="true"` 曝露在 DOM 上供測試驗證。

長駐頁面的元件（Button、Checkbox）不要開 latch，維持即時才誠實。

## 目錄結構

- `app/` — 路由。`(component)` 是 route group，不出現在網址中
- `components/` — 自 SSO center 移植的 design system 元件
- `components/demo/` — demo 站專用的展示元件
- `lib/a11y/` — accessibility tree 的計算邏輯（純函式，有完整單元測試）
- `docs/superpowers/` — 設計文件與實作計畫

## WAVE 檢測練習

首頁的「開始檢測練習」可開啟 `/test-demo/`。頁面以「志工服務日」活動介紹與報名為情境，使用既有的 Container、PageHeader、Card、Tag、Field、Input、Button、SearchIcon、Table 與 Link。所有資料與 SVG 海報都在本機，不依賴外部 API。搜尋、名額查詢與模擬報名可以操作，個人資料不會送出或儲存。

學員頁不直接列出解答。下表供講師備課使用，分類與項目 ID 對照 [WAVE 官方文件](https://wave.webaim.org/api/docs?format=html)：

| WAVE 官方分類 | 項目 ID | 頁面位置／程式條件 |
| --- | --- | --- |
| Errors | `alt_missing` | 活動海報 `#wave-poster`，普通 `<img>` 刻意沒有 `alt` |
| Errors | `label_missing` | 報名欄位 `#wave-name`，可見「姓名」未與 Input 關聯，也沒有其他名稱 |
| Errors | `button_empty` | 查詢名額 `#wave-availability`，只有 `aria-hidden` 的 SearchIcon，刻意沒有按鈕名稱 |
| Contrast Errors | `contrast` | 行前通知 `#wave-note`，白底 `#ffffff` 搭配淺灰色 `#b0b0b0` 小字 |
| Alerts | `heading_skipped` | 報名資格 `#wave-eligibility` 使用 h4，前一個標題為「參加資訊」h2 |
| Alerts | `table_layout` | 當日流程 `#wave-schedule table`，共用 Table 明確指定 `headerCellAs="td"`，沒有 `<th>` |
| Features | `alt_null` | 裝飾圖片 `#wave-decoration`，使用 `alt=""`，不以 `aria-hidden` 隱藏檢查對象 |
| Structural Elements | `h1` | 共用 PageHeader 的「志工服務日」h1 |
| ARIA | `aria_label` | 搜尋活動 `#wave-search-button`，使用 `aria-label="搜尋活動"` |

共用 Table 的預設仍是 `<th scope="col">`，只有這個練習頁明確選用 `td`。不要把本頁刻意的缺陷複製到其他正式頁面。

### 驗證方式

1. 開啟 `/test-demo/`，等待圖片載入，使用 Chrome 的 WAVE 擴充套件掃描。
2. 在 Details 中逐一確認上表的項目與位置，並在 Contrast 中確認行前通知。
3. 檢查 Features、Structure 與 ARIA 的標示，不要把這些資訊一律當成錯誤。
4. 搜尋或表單操作使內容改變後，重新執行掃描。

九題代表九個目標範例，不代表 WAVE 結果只會有九個圖示。既有導覽、頁尾、其他表單標籤與標題也會產生正常的資訊標示。DOM 測試與建置驗證不等同實際執行 WAVE；授課前仍應使用預定的 Chrome／WAVE 版本逐項確認。


## Freego 學員檢測練習

`/test-practice/1/`、`2/`、`3/` 已同步為新教學專案的 Freego 版情境，
每頁三種問題，共九種，對應 Freego Dec 19 2025 的 A 級機器檢測碼；
學習單以 AA 等級操作，並已移除思考題。題目、學習單與驗證方式見
[Freego 練習說明](docs/freego-practice.md)。

這三頁仍使用本專案 `components/` 的共用元件。第二頁用自己的 metadata 提供空白網頁標題；第三頁的
缺少網頁語言只在該頁載入後生效，離開時還原。其他示範頁維持原設定，
Freego 需啟用 JavaScript，才能取得第三頁的刻意條件。
