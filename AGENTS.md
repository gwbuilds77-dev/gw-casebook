# GW Casebook — AI 協作開發規範

## 專案與發布邊界

- 先讀取 `README.md`，遵守案例資料格式、證據查核及既有驗證流程。
- 維持純靜態 HTML、CSS、原生 JavaScript 與 Python 標準庫架構。優先免費、可商用、低維護的方案。新增依賴、建置工具或外部服務前，先說明必要性與成本。
- 在獨立分支開發，透過 PR 交由 GW 人工審核。不得自行推送或合併 `main`、啟用自動合併、觸發正式部署或發布內容。
- 保留既有資料驗證、部署流程及分支保護。不要為通過檢查而放寬驗證規則。不得提交由腳本產生的 `data/cases.json`。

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
