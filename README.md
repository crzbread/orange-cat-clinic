# 🐱 橘貓人格診斷所 · 三個 AI 版本比較

> 同一份「人生故障 16 型」的橘貓人格測驗,交給**三個不同的 AI** 各自實作。
> 概念一樣、做法完全不同——這個專案把三個版本收在一起,並用一個首頁讓你**並排比較**。

這是一個**純前端靜態網站**(只有 HTML / CSS / JavaScript,沒有後端、沒有資料庫),
可以直接部署到 [Vercel](https://vercel.com/)。

---

## 📖 這個專案在做什麼?

- 主題:由一隻慵懶又毒舌的「橘貓院長」替你的人生故障看診。
- 三個版本都做同一件事:**12 道題 → 算出 16 種「故障人格」其中一型 → 顯示診斷書**,而且都支援中英雙語。
- 但三個 AI 各自設計了**不同的診斷軸、題目、結果文案,以及完全不同的介面風格**——這正是拿來比較的趣味所在。

| 版本資料夾 | 代稱 | 視覺風格 | 程式特色 |
|---|---|---|---|
| `agv-version/` | Antigravity | 深色玻璃擬態、霓虹光暈 | 單頁狀態機、載入動畫 |
| `codex-version/` | Codex | 極簡留白 | ES module、計分邏輯獨立 |
| `orange-cat-clinic/` | Orange Cat | 臨床診療單、故障型號印章 | IIFE、無障礙最完整、驗證最嚴謹 |

> 💡 表格中的「代稱」只是方便辨識,你可以隨意改名。三個版本彼此獨立,改一個不會動到另一個。

---

## 🗂 專案結構

```text
.
├── index.html              # 🏠 比較首頁(本專案新增的「大門」)
├── assets/                 # 首頁專用的樣式與程式
│   ├── home.css            #   └ 首頁樣式(暖奶油 + 橘色,自成一格)
│   └── home.js             #   └ 首頁互動(中英切換、平滑捲動)
│
├── agv-version/            # 版本一:Antigravity
│   ├── public/             #   └ 網站根目錄(index.html、css、js)
│   ├── data/               #   └ YAML 原始資料(題目、結果、UI 字串)
│   └── scripts/            #   └ 驗證 / 編譯 / 測試腳本
│
├── codex-version/          # 版本二:Codex
│   ├── index.html
│   ├── src/                #   └ app.js、scoring.js、styles.css、產生的資料檔
│   ├── data/               #   └ YAML 原始資料
│   └── scripts/            #   └ 產生資料 / 情境測試腳本
│
├── orange-cat-clinic/      # 版本三:Orange Cat
│   ├── index.html
│   ├── assets/             #   └ app.js、styles.css、產生的 data.js
│   ├── data/               #   └ YAML 原始資料
│   └── tools/              #   └ build.js(驗證並產生資料)、simulate.js
│
├── package.json            # 根層設定(yarn workspaces,一次管理三版)
├── yarn.lock               # 依賴鎖定(用 yarn,不是 npm)
├── vercel.json             # Vercel 部署設定(純靜態)
├── .gitignore
└── README.md               # 你正在看的這份
```

每個版本的「題目/結果/介面文字」都先寫在 `data/*.yaml`,再由各自的建置腳本**產生**成瀏覽器可直接讀的資料檔(例如 `data.js`)。產生出來的資料檔已經一起 commit 進版本庫,所以**部署時不需要重新建置**。

> 三個版本的所有原始碼都已加上**繁體中文註解**,方便逐行閱讀理解。

---

## 🚀 本機開發

本專案改用 **yarn**(不要用 npm)。第一次請先安裝依賴:

```bash
yarn install
```

### 啟動本機預覽(從首頁逛進三個版本)

```bash
yarn dev
```

會在 [http://localhost:3000](http://localhost:3000) 啟動靜態伺服器並自動開啟瀏覽器。
從首頁可以一路點進三個版本互相比較。

### 重新產生前端資料(改過題目/結果之後才需要)

```bash
yarn build          # 三個版本一起重新從 YAML 產生資料檔
yarn validate       # 只檢查三版的 YAML 格式,不輸出檔案
```

也可以只建單一版本:

```bash
yarn build:agv      # 只建 Antigravity 版
yarn build:codex    # 只建 Codex 版
yarn build:orange   # 只建 Orange Cat 版
```

---

## ✏️ 我想改題目 / 結果文案

1. 打開該版本的 `data/` 資料夾,編輯對應的 YAML:
   - `questions.yaml`:題目與選項
   - `results.yaml`:16 型的診斷內容
   - `ui.yaml`:介面上的按鈕、標題等字串
2. 存檔後執行 `yarn build`(或只建該版本),把改動編譯進前端資料檔。
3. `yarn dev` 預覽確認。

> ⚠️ 注意:`data.js`、`data.generated.js` 這類檔案是**自動產生**的,請不要手動改它們——改了也會在下次 `yarn build` 時被覆蓋。要改內容請改 `data/*.yaml`。

---

## ☁️ 部署到 Vercel

這是純靜態網站,部署超簡單。

### 方法 A:用網頁介面(推薦,最直覺)

1. 把這個 repo 推上 GitHub。
2. 到 [vercel.com](https://vercel.com/) → **Add New… → Project** → 匯入這個 repo。
3. Framework Preset 選 **Other**;其餘設定保持預設即可(`vercel.json` 已經幫你設定好)。
4. 按 **Deploy**。完成後:
   - 首頁:`https://你的網址/`
   - 三個版本:從首頁卡片點進去,或直接開
     `https://你的網址/agv-version/public/`、
     `https://你的網址/codex-version/`、
     `https://你的網址/orange-cat-clinic/`

### 方法 B:用 Vercel CLI

```bash
npx vercel        # 第一次會引導你登入與設定
npx vercel --prod # 部署到正式環境
```

> `npx vercel` 只是「一次性執行」Vercel 官方 CLI,不會把套件安裝進專案,也不影響本專案以 yarn 管理依賴的原則。

> `vercel.json` 已設定為「不安裝、不建置、直接服務整個資料夾」,因為資料檔早就 build 好且 commit 進去了,部署最不容易出錯。
> 之後若改了 YAML,記得先在本機 `yarn build` 再 commit,線上才會更新。

---

## 🧩 技術重點(給想深入的人)

- **純前端**:三個版本都是靜態網站,放上任何靜態主機即可。用 `yarn dev` 在本機開最保險;其中 codex 版採用 ES Module,直接以 `file://` 雙擊開檔會被瀏覽器 CORS 擋住,請透過本機伺服器或 Vercel 開啟。
- **資料驅動**:畫面文字都來自 YAML,經建置腳本轉成 JS 物件供前端讀取。
- **雙語**:每段文字都有 `zh` / `en` 兩份,前端依使用者選擇即時切換,並記在 `localStorage`。
- **計分**:12 題分屬 4 個診斷軸,每軸比較兩端分數高低,組成 4 個字母的「故障型號」,對應 16 型結果之一(平手時各版本有自己的預設規則)。

---

## ⚠️ 免責聲明

本測驗純屬娛樂,並非任何醫療、心理或專業診斷。如果覺得「被說中了」,那只是剛好而已。
