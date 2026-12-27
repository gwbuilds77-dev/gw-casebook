# GW Casebook

> No hype, just proof.｜No Hype｜不造神，只看證據

經人工查證的繁體中文真實 AI 案例庫。我們篩除誇大宣傳與雜訊，從每個實作案例與有數據的 AI 動態中，提煉「常見笨做法／誤區」與「更好的做法／我們學到什麼」。

> 本網站為純靜態零成本架構（HTML / CSS / 原生 JavaScript + Python 標準庫驗證腳本），部署於 GitHub Pages。

## 本機預覽

`data/cases.json` 不追蹤於 Git，本機預覽前請先執行驗證並產生索引：

```bash
python3 scripts/validate_cases.py --build
python3 -m http.server 8000
```

接著開啟 `http://localhost:8000`。若要直接開啟單篇案例分享連結，可使用 `http://localhost:8000/?case=<id>`。

## 專案結構

```text
.
├── index.template.html                        # 主頁面（定位、分類切換、搜尋、卡片列表、詳情 <dialog>、電子報佔位）
├── styles.css                        # 暖白編輯雜誌風（黑白紅三色規範、CSS 變數預留深色模式）
├── app.js                            # 原生 ES Module（讀取索引、篩選、搜尋、彈窗與網址同步）
├── data/
│   ├── cases/                        # 一篇一檔案例 JSON（唯一需要提交到 Git 的資料來源）
│   │   └── YYYY-MM-DD-slug.json
│   └── cases.json                    # 由腳本自動產生（已列入 .gitignore，不進 Git）
├── scripts/
│   └── validate_cases.py             # 純 Python 標準庫驗證與索引彙整腳本
└── .github/workflows/
    ├── qc-check.yml                  # PR 檢查（job 名稱固定為 validate，不限 paths）
    └── pages.yml                     # 合併 main 後現場建置 data/cases.json 並部署 GitHub Pages
```

## 新增或更新案例格式

每篇案例獨立存放在 `data/cases/YYYY-MM-DD-slug.json`（檔名日期須與 `date` 欄位一致，且 `slug` 與 `id` 僅限小寫英文、數字與連字號）。

### 必填欄位

- `id`：全站唯一識別碼（用於 `?case=<id>` 分享連結）
- `date`：`YYYY-MM-DD`
- `category`：僅允許 `教育`、`程式與開發`、`AI 新聞`、`其他`
- `title`：案例標題
- `claim_summary`：宣稱或現象摘要（卡片顯示）
- `evidence_quote_and_data`：關鍵證據原句與實測數據
- `dumb_approach`：常見笨做法／誤區
- `smart_takeaway`：更好的做法／從中學到什麼
- `limitations_and_risks`：限制、隱藏成本或翻車風險

### 條件必填與選填欄位

- `source_url`：**除非 `is_example` 為 `true`，否則必填**；僅允許 `http://` 或 `https://`。
- `video_url`（選填）：有值時才顯示「觀看拆解」按鈕；僅允許 `http://` 或 `https://`。
- `source_label`（選填）：易讀的來源名稱（例如論壇或網站名稱）。
- `tools`（選填）：字串陣列，列出案例使用的 AI 工具／模型，也會納入關鍵字搜尋。
- `tags`（正式案例必填）：從 [主題詞庫](scripts/topics.py) 選 1 至 3 個，依重要性排序。投稿先讀 [Muse 選詞與推薦自審](MUSE.md)。
- `entities`（選填）：專名字串陣列，用於搜尋。`legacy_tags` 僅供舊標籤連結及關鍵字搜尋，不進入標籤選單與推薦。
- `verified_date`（選填）：人工查核日期（`YYYY-MM-DD`）。
- `is_example`（選填）：布林值（預設 `false`）。設為 `true` 時頁面會顯示「範例格式」徽章，且允許省略 `source_url`。
- `reader_takeaways`（選填，試行中）：故事後的「讀完，帶走這三件事」，三行必須一起填、不可只填一部分。`proven` 證明了什麼（結論範圍要收在證據內，自報案例標明自報）、`not_proven` 還不能證明什麼、`first_step` 自己能試的第一步（讀者今天就能做的小步驟，寫明哪一步由人接手、個資先遮掉）。另可加 `prompt` 可直接複製的問法，必須同時附 `prompt_tested`（`model` 實測模型、`date` 實測日期），介面小字會標出，介面會標「經 AI 實測至合格」：上架前須先用合成情境實測到合格（見 CLAUDE.md），沒測過的問法不要上架；問法不得要求讀者貼上未遮蔽的個資，也不得指示 AI 自行聯絡第三方或承諾交易。字數上限：前兩行各 220 字、第一步 260 字、問法 500 字，驗證器會擋。

## 內容把關與人工複核規則

- **AI 新聞門檻**：須包含實際評測、公開數據對比或驗證真偽的證據，拒收純官方發布稿。
- **發音標記規範**：若案例出現英語單字或發音，**嚴禁 KK 音標，一律採用美式 IPA**。因 KK 與 IPA 共用部分音標字元，自動化腳本不做硬性 regex 阻擋，請於人工稽核階段複核。
- **禁止編造**：正式資料不得填入假數據、假新聞或假網址。
- **外部連結**：前端渲染的所有外部連結皆加上 `target="_blank" rel="noopener noreferrer"`，且資料欄位一律以純文字（`textContent`）渲染防止 XSS。

## 驗證與部署流程

1. **Pull Request**：`.github/workflows/qc-check.yml` 會執行 `validate` job，檢查 `data/cases/*.json` 的欄位、格式與重複 `id`。該 workflow **不限制 `paths`**，避免只修改前端檔案時卡住 PR。
2. **合併 `main`**：`.github/workflows/pages.yml` 會執行 `python3 scripts/validate_cases.py --build` 產生 `data/cases.json`，將靜態網站與索引打包至 `_site/` 後部署到 GitHub Pages，避免多人／多筆 PR 同時衝突於索引檔。

### GitHub Pages 初次啟用設定

1. 前往 Repository 的 **Settings → Pages**。
2. **Build and deployment → Source** 選擇 **GitHub Actions**。
3. 建議於 **Settings → Branches / Rulesets** 保護 `main`，並將 Required status check 設為 `validate`。

## 閱讀與對照

- Muse 上稿時可在單篇 JSON 填入 `evidence_type`，依支撐文章核心結論的主要證據選一種「同儕審查」、「工作論文／預印本」、「第三方評測」、「官方公告」、「媒體報導」或「當事人自述」。未填會顯示「未分類」。例如媒體專訪中由受訪者自行提供的成效數據歸入「當事人自述」。這是來源分類，不代表可信度評分。
- 有 `reader_takeaways` 的案例，故事後（查核卡前）與單篇靜態頁會顯示「證明了什麼／還不能證明什麼／自己能試的第一步」，`prompt` 附複製按鈕；對照表也列第一步。目前先在議價三篇試行，其餘案例不顯示，不必為了湊齊而硬寫。
- 相關案例只取共用主題的正式文章。建置時依共用數、原文主題順序、同證據類型、ID 排序，最多三篇，無符合則隱藏。收藏僅存於目前瀏覽器。先在卡片選兩篇，再按「開始對照」即可複製分享連結，格式為 `?compare=<id>,<id>`。
- 執行 `python3 scripts/validate_cases.py --build` 會一併產生 `assets/articles/<id>.html` 、含靜態索引的 `index.html`、`sitemap.xml`（保留 `assets/sitemap.xml` 相容網址）及 `llms.txt`，由既有 Pages 流程打包。請編輯 `index.template.html`，建置會覆寫首頁。單篇優先列同主題文章，缺額依同類別優先、再依索引順序補為延伸閱讀，最多三篇。單篇含靜態內文、canonical、社群摘要與 Article 結構化資料。RSS 以新頁面為連結，保留原本 GUID。舊版 `?case=<id>` 和 `?case=<id>&view=check` 仍可使用。
- 用 `python3 -m unittest discover -s tests` 檢查建置產物與 RSS。

## 標籤、閱讀紀錄與進度追蹤

- 點文章或卡片上的標籤會開啟同標籤案例。首頁「探索標籤」支援搜尋與全站篇數，合併大小寫、全半形和空白差異。分享 `?tag=獨立遊戲` 只帶標籤。
- 開啟全文即記為已讀，只看查核卡不計。可標回未讀，或在「最近讀過」清空紀錄。收藏、追蹤不會一併刪除。閱讀時間與追蹤存在本機瀏覽器，沒有帳號、跨裝置同步或站外通知。
- 有後續進度時，Muse 查證後在原 JSON 的 `updates` 陣列末端追加一筆，按事件日期由舊到新排列。每筆都要有可點擊的來源。只填已發生的事件，勿將預計日期寫成已完成。保留原 ID，依實際複核情形更新 `verified_date`。範例取自特斯拉案例。

```json
"updates": [
  {
    "date": "2026-12-24",
    "summary": "交通部核定 TAD 國內道路測試計畫，尚未開放一般車主使用。",
    "source_url": "https://www.cna.com.tw/news/ahel/202612240227.aspx"
  }
]
```

- 新增進度或改動最新一筆，曾開啟全文或按下追蹤的讀者下次載入會看到「有新進度」。開啟全文會展開時間軸並清除提示。修正錯字或只改查核日期不觸發。沒有進度資料的案例仍能追蹤。

## 分享圖卡

GitHub Pages 建置時安裝 Pillow 與 fonts-noto-cjk，使用既有品牌圖示輸出 1200 × 630 PNG。圖卡檔名含內容摘要，文章 OG、Twitter、Article 及下載按鈕共用同一張。所有產物都在 assets 內，無須提交。首頁沿用全站分享圖。

一般本機預覽仍可用原指令，缺少繪圖環境會沿用全站圖並隱藏下載。若要在 Ubuntu 重現正式建置，安裝 fonts-noto-cjk 與 Python 套件 `Pillow>=11,<14` 後執行以下指令。

```bash
GW_REQUIRE_CARDS=1 python3 scripts/validate_cases.py --build
GW_REQUIRE_CARDS=1 python3 -m unittest discover -s tests
```
