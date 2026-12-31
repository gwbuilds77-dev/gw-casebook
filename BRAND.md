# GW Casebook 品牌規範

適用於網站、影片、平面設計及所有角色延伸。開始設計前，先讀本頁及本次使用的素材說明。

## 品牌與視覺

GW Casebook 以真實案例說明 AI 能做到什麼、證據的限制，以及讀者能試的第一步。核心標語為「No hype, just proof.」。中文說明為「經查證的真實 AI 案例」。

- 保留已核准的 GW Casebook 字標、W 紅色尾筆、品牌主色和視覺識別。重大變更須先由 GW 確認。
- 沿用暖白紙張、墨黑文字、編輯紅與明體標題。以官網原始 SVG 的手繪雙底線標記關鍵詞，保留一粗一細、長度錯開的筆跡。
- 查核結論須有來源。角色動作、紅勾或示意圖不能代替證據。

## 阿冠的角色定位

阿冠（Aguan）是 GW 原創的守宮吉祥物與核心角色 IP，代表品牌冷靜、一本正經的個性。用肢體反差帶出親和力和幽默，保留專業、理性、可信的調查感。角色可依情境選擇出現，避免過度卡通化。

### 共用版本 V3 B2

新影片與品牌設計統一採用 GW 核准的 V3 B2 短手版。原有核准成品保留。正面自然垂手為腹前雙 U，雙手抱物使用外側握位。兩者共用 26＋26＋14 的連續短手輪廓，不加拳頭、指節或獨立手掌。手搆不到就移道具、改握點或轉身，禁止拉長四肢。

- 品牌設計從[四姿對照](video/film3/aguan/actions/rig-b2.png)和[十二組動作](video/film3/aguan/actions/overview.png)選擇，直接用 [SVG](video/film3/aguan/actions/svg/) 或[透明 APNG](video/film3/aguan/actions/apng/)。
- 影片製作先看[三十六秒試片](video/film3/aguan/actions/review.mp4)，依[動作指南](video/film3/aguan/actions/GUIDE.md)引用同一版 Aguan.jsx 與 actions/Actions.jsx。保留動貼的停頓、轉頭、小碎步及尾巴表演。道具內文僅供示意。
- review-v2.mp4 與 compare.png 僅供版本比對。請勿混用歷史 Rig 或自行發布。

### 原始素材

本專案的共用素材位於 [video/film3/aguan/](video/film3/aguan/)。先讀[角色使用說明](video/film3/aguan/README.md)。網站與影片共用此目錄，勿另行維護分叉版本。渲染需另備 React、Remotion 等製作環境，網站部署不需安裝。

| 檔案 | 用途 |
| --- | --- |
| `README.md` | 先讀使用方式與限制 |
| `preview.png` | 對照角色定稿、比例與五官 |
| [front.svg](video/film3/aguan/front.svg) | 站立正面原稿，排版可直接用 [透明 PNG](video/film3/aguan/front-transparent.png) |
| `front.jsx`、[front.mp4](video/film3/aguan/front.mp4)、[front-check.png](video/film3/aguan/front-check.png) | 正面試片入口、影片與動作對照。使用 `pose="front"` 搭配 `idle` 或 `surprise`，走路沿用 `ground` |
| `standing.svg` | 站立側身的分層向量原稿 |
| `ground.svg` | 四腳落地側面的分層向量原稿 |
| `Aguan.jsx` | Remotion 角色核心元件與動作控制 |
| `index.jsx`、`export.cjs`、`proof.ps1` | 試片入口、靜態輸出與試片拆分腳本 |
| `idle`、`walk`、`surprise` 的 PNG 與 MP4、`check.png` | 姿態及動作比對 |
| `reel.mp4` | 動作、節奏與表演參考 |

製作前確認可讀取對應原檔，核對造型後才排版。靜態延伸以現有 SVG 為基礎，動態延伸沿用分層 Rig 與元件。若缺檔，向 GW 取得原始資料夾、分支或所需 SVG。禁止用 AI 生圖重畫、補畫、改造阿冠，或以其他守宮代替。

### 造型與表演

| 部位 | 色碼 |
| --- | --- |
| 米灰身體 | `#E3DED2` |
| 黑色大眼 | `#1A1A1E` |
| 紅色鼻孔 | `#B03A2E` |
| 淡紫尾巴 | `#CFC4E8` |
| 深紅斑點 | `#8E2434` |

- 純色塊、無外框、扁平向量。保持頭身比例、五官、斑點與尾巴特徵。整體等比縮放，深色模式也不重染角色。
- 永遠面無表情，絕不笑。驚訝時只張小圓嘴。用姿態、身體朝向、停頓與移動節奏傳達情緒。
- 避免描邊、漸層、立體化與誇張表情。遇到低對比背景，先調整背景或位置。

## 應用與交付

- YouTube 頭像、橫幅、縮圖與封面依觀看尺寸安排主次。頻道橫幅以官方 Logo 為主，檢查手機、電腦、電視裁切，確保關鍵文字與阿冠的辨識特徵完整。
- 片頭、片尾、章節轉場可用阿冠的視線或動作引導讀者看向重點。落筆動畫可呼應標語與查核卡。
- 網站與 Casebook 介面、社群貼文、宣傳素材、情境插畫、貼圖與周邊均適用。資訊密集或嚴肅的畫面可省略角色。
- 交付前對照原稿核對色碼、比例、表情、文字可讀性與裁切。列出使用的角色素材及尚未驗證的項目。
