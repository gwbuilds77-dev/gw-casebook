# GW Casebook 技能清單與使用規則

## 專案共同基準

| 技能 | 用途 |
| --- | --- |
| [modern-web-guidance](skills/modern-web-guidance/SKILL.md) | 前端實作的瀏覽器相容性、效能及無障礙指引。依根目錄 AGENTS.md 固定版本與遙測設定。 |
| [frontend-design](skills/frontend-design/SKILL.md) | 需要新設計方向時，用於版面、字體與視覺層次。 |
| [gw-casebook-design](skills/gw-casebook-design/SKILL.md) | 盤點既有樣式及元件，規劃並驗證 Casebook 的互動。 |

前端工作先讀根目錄的 [AGENTS.md](../AGENTS.md) 和 [README.md](../README.md)。先用 modern-web-guidance 核對實作方式，再用 gw-casebook-design 確認既有設計與驗收條件。新增或重做介面時，按需使用 frontend-design。每項互動交付前檢查手機、桌面、鍵盤焦點與適用的空白或失敗狀態。

## 跨環境使用

| 環境 | 可用來源 |
| --- | --- |
| Codex 本機 | 目前分支的專案技能，加上目前使用者所安裝的技能。 |
| Codex 雲端 | 任務取用分支中的專案技能。外部工具、套件和憑證依雲端環境授權與設定。 |
| ChatGPT 對話 | 透過可用的 GitHub 連接器或附件閱讀文件。腳本、Stitch 等服務取決於對話提供的工具與授權。 |
| GitHub Pages 網站 | 頁面工作流程明確選取發布檔案。技能和本文件留在原始碼儲存庫。 |

## 本機選用技能

以下是交接時的 Windows 使用者技能清單，依實際安裝為準。

- 網頁設計：brand、design、design-system、ui-ux-pro-max、ui-styling、frontend-design、impeccable。
- Stitch：stitch::generate-design、enhance-prompt、stitch::manage-design-system、design-md、stitch::extract-design-md、stitch::code-to-design、stitch::extract-static-html、stitch::upload-to-stitch。
- 素材與文字：banner-design、slides、find-skills、shuorenhua。

Stitch 適合用於產出選用的視覺草案。使用 Stitch 的環境需另外連線與授權。帳號金鑰保留在受授權的環境中。若要讓雲端任務重用設計，可交接匯出成果與確認過的設計規範。

只把專案需要共同使用的技能加入儲存庫。新增第三方技能時保留授權，核對來源、固定版本並檢查腳本與依賴。技能文件及工具屬於開發流程，維持網站現有的靜態部署方式。
