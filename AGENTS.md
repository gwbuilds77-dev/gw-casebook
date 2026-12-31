# GW Casebook — AI 協作開發規範

## 品牌與角色設計入口

品牌、網站視覺、影片、社群圖卡及周邊製作前，先讀 [BRAND.md](./BRAND.md)。涉及阿冠時，影片與品牌設計統一用 [V3 B2](video/film3/aguan/README.md)，先看[動作總覽](video/film3/aguan/actions/overview.png)和[使用指南](video/film3/aguan/actions/GUIDE.md)。僅沿用既有 SVG 與 Rig，禁止 AI 重繪。缺少素材時先取得原檔，重大識別變更須經 GW 確認。

## 專案與發布邊界

- 先讀取 `README.md`，遵守案例資料格式、證據查核及既有驗證流程。
- 維持純靜態 HTML、CSS、原生 JavaScript 與 Python 標準庫架構。優先免費、可商用、低維護的方案。新增依賴、建置工具或外部服務前，先說明必要性與成本。
- 除下方 GW 授權的唯一例外外，在獨立分支開發，透過 PR 交由 GW 人工審核。不得自行推送或合併 `main`、啟用自動合併、觸發正式部署或發布內容。
- 保留既有資料驗證、部署流程及分支保護。不要為通過檢查而放寬驗證規則。不得提交由腳本產生的 `data/cases.json`。

## GW 授權的唯一自主合併例外（2026-12-28）

僅限 Muse 明確交辦給 Codex 的一篇新普通案例與該篇配圖。GW 的其他 PR、舊文改寫、跨篇、程式、設定、規範、詞庫與工作流程一律維持人工審核。單靠 PR 作者、標題或文件文字不構成授權。

1. Muse 從最新 main 建立同庫 content/ 分支，先開非草稿 PR，再用已驗證的喚醒管道交付。共用文件另起一行寫入 `SENT｜Muse → Codex｜<signal_id>｜<台北時間>｜PUBLISH｜<PR數字>｜<文章id>｜<原始head SHA 40碼>｜<YYYY-MM-DD/序號-文章id>`。一個訊號對應一篇。只交付符合 README、MUSE.md、已完成自審及圖片授權確認的稿件。需要人工審核的稿件不使用 PUBLISH。
2. Codex 核對 Windows 實收訊號與交付紀錄，核對同庫分支、目標 main、最新 head 及完整差異。只允許新增一個 data/cases/<日期>-<id>.json 與此文 story_blocks 明列的 assets/cases/<id>/ 圖片。禁止其他路徑、刪改、重新命名、連結、執行檔或混入其他內容。
3. 僅從 GW-Casebook_Photos 的指定子目錄逐張核對檔名、圖像內容、來源、使用權、圖說和 alt，不公開整個資料夾。只把缺圖補到原 PR 分支，保留本機原檔。核實原始來源、數據主詞、限制、標題與證據，資料驗證、建置、測試和必要 CI 皆須通過。
4. 合併前重查完整差異、已審查的 head SHA、保護規則與審核狀態。僅以該 SHA 合併這個 PR，不直推 main、不自批、不繞過保護。版本改變須重審。缺圖、來源可疑或檢查失敗先退回 Muse。授權不明、受保護分支或需人工決定時停止。
5. 確認該版本 Pages 部署成功、正式文章網址標題正確且每張圖片可讀，回寫 PR、版本與正式網址，才通知 GW 一次。ACK 僅代表收件。不得重複發布或為通知互相喚醒。

## Modern Web Guidance

- 前端 HTML、CSS、瀏覽器 JavaScript、響應式版面、互動、效能、無障礙或瀏覽器安全性任務，先讀取並使用 `.agents/skills/modern-web-guidance/SKILL.md`。
- 固定使用官方 npm 套件 `modern-web-guidance@1.0.5`，不使用 `@latest`。專案根目錄的 `.mwgrc` 關閉遙測，執行指南命令時也明確傳入 `--telemetry=false`。
- 這是開發輔助工具，無須加入網站的執行時依賴或部署產物。更新版本需另開 PR 並驗證搜尋、擷取與相容性。
- 單純案例 JSON、文字、Python 驗證或 Git 操作無須執行網頁指南。

## 品質與驗證

- 保留語意化 HTML、手機操作體驗、鍵盤焦點、可讀性、現有深色模式設計及減少動態效果偏好。採用新 API 前確認瀏覽器支援及必要的漸進增強或替代方案。
- 案例資料以純文字（`textContent`）渲染。保留外部連結的安全屬性，勿將未受信任的內容拼成 HTML。
- 案例內容不得捏造數據、來源或結論。涉及發音時使用美式 IPA，遵循 README 的人工查核規範。
- 變更後執行 `python3 scripts/validate_cases.py`。需要預覽時依 README 執行 `python3 scripts/validate_cases.py --build`，並檢查適用的手機及桌面行為。無法驗證的項目須在 PR 明確註記。
