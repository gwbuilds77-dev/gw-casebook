# 阿冠常用動作 V3 B2

預覽請開同層 index.html 或 review.mp4。影片中的標題和底色只供挑動作。透明角色用 Actions.jsx，靜態用 svg/。每張 SVG 都有獨立色塊、可選取群組和原角色 pivot。

## 固定比例

以三視圖與既有角色原稿為準，製作座標 600×480。頭與軀幹在 Rig 的三個投影各用固定輪廓。每隻角色僅能整體等比縮放。角色的頭、身體和肢體不可在各動作自行拉寬、壓扁或延長。眼睛眨動與嘴型沿用既有表演。

- 核准 B2 的站姿手臂由兩段各 26 單位的共線骨與 14 單位的圓角手端組成。總長 66，腕點半徑 52。外型由一條連續輪廓包住，沒有獨立手掌、手指或手肘接縫。
- 正面垂手起點 (264,263)、(336,263)，朝腹部內收 2°。正面抱物使用 carry，起點 (216,255)、(384,255)，預設內轉 61°。側面前手 (315,251)、後手 (400,235)。位置均為 600×480 角色座標。起點已寫入 bones，勿在道具程式自行調整。
- 新道具透過 Arm 的 children 回呼讀取腕點 (x,y)，位置隨手轉動。originX 須等於整隻角色的水平位移。target 已禁用。手碰不到時，移道具、轉身或讓頭靠近。新增動作用 ActionFrame 預覽，再置入時間軸。
- 四腳姿勢採固定投影，每節腿骨 39，依足底位置解膝角。站姿腳掌鎖地。靜態與動態都讀同一個 Aguan.jsx。
- 每次加動作一併更新 catalog，再執行 node lengths.cjs 及 node verify.cjs。前者量測每格關節端點與超距保護，後者檢查 SVG 及邊界。lengths.json 的 maxWrist 為肩至腕距離，四腳姿勢未使用站姿手腕，欄值為 0。

## 在 Remotion 使用

從 video/film3 下的場景引用。保留 aguan/Aguan.jsx 與 aguan/actions 的相對位置。這次的 Aguan.jsx 增加可選的 motion 控制，請一起使用。舊版三種姿勢與預設動作不變。

```jsx
import {Sequence, useVideoConfig} from 'remotion';
import {Aguan} from './aguan/Aguan';
import {AguanAction, ActionFrame} from './aguan/actions/Actions';

export function Cut(){
  const {fps}=useVideoConfig();
  return <>
    <Sequence durationInFrames={2*fps}>
      <div style={{width:600,height:480}}>
        <Aguan pose="front" action="idle" prefix="intro-"/>
      </div>
    </Sequence>
    <Sequence from={2*fps} durationInFrames={3*fps}>
      <div style={{width:768,height:480}}>
        <AguanAction name="paper" prefix="audit-" duration={3}/>
      </div>
    </Sequence>
  </>;
}
```

每段在自己的 Sequence 起算，duration 單位秒，預設 3 秒，超時維持末格。容器等比縮放。原 Rig 為 600×480，含道具動作為 768×480。相同動作同框務必給不同 prefix。mirror 會連同圖文左右翻轉，只用於無文字的動作。要精確對齊口播，可用 ActionFrame 的 t 指定 0 到 3 秒內的時間或停格，例如 `<ActionFrame name="lens" t={1.3}/>`。短鏡頭可從手已就位處切入，不用每次播完。

## 選動作與對齊聲音

| 試片起點 | name | 建議畫面落點（段內秒數） |
|---|---|---|
| 00:00 | laptop | 四腳看筆電，0.62、1.55 開始捲動。接原留言。 |
| 00:03 | paper | 0.66 抬到胸前，1.14 換角度，切原文件紅線處。 |
| 00:06 | lens | 0.71 鏡片就位，2.29 放下。接查證細節特寫。 |
| 00:09 | point | 0.71 指第一欄，1.70 指第四欄。先說基準再說變化。 |
| 00:12 | shake | 0.42 起交替轉頭兩次，手保持腹前。只在證據足以否定時使用。 |
| 00:15 | shrug | 0.79 攤手停住。查無資料時保留未知。 |
| 00:18 | nod | 0.66 主點頭，1.59 輕點。放在已驗證的結論。 |
| 00:21 | hold | 0.91 低頭碰到雙手，2.18 放下。表情不變。 |
| 00:24 | rest | 0.97 趴低閉眼，2.22 起身。適合失敗後的短停頓。 |
| 00:27 | phone | 0.46、1.51 右側短手滑動。接真實社群資料。 |
| 00:30 | notes | 0.29、0.96、1.63 起筆，第三行紅色，2.12 寫完。 |
| 00:33 | balance | 先左再右，2.29 定案。verdict 預設 even，left 或 right 讓指定側下沉。 |

## 更換畫面

content 接受 SVG 子節點，會替換內部示意內容。插入真實素材時保留來源、時間與必要的上下文。下列座標是內容區的本地單位。自訂內容自行控制捲動和裁切。

| 動作 | 可用寬×高 | 說明 |
|---|---|---|
| laptop | 162×144 | 筆電螢幕內 |
| phone | 180×250 | 機背朝觀眾，自訂貼文放在角色右側 (554,114)，請自行裁切 |
| paper | 116×105 | 紙張內文區 |
| point | 230×161 | 指示棒落點約 (35,105)、(197,35) |

```jsx
<AguanAction name="paper" content={<image href={sourceUrl} width={116} height={105} preserveAspectRatio="xMidYMid meet"/>}/>
<AguanAction name="balance" verdict="left"/>
```

資料圖形只供示意。需要觀眾讀字或查核時切全尺寸原件。放大鏡是透明鏡片表演，沒有替原文做光學放大。搖頭以 Real deny 的八個拍點做正面、斜面、側面切換。趴下參考 Idle，走路參考 Sneaking 2。只沿用動作語言。

## 透明動貼

apng/ 提供 12 個獨立透明動畫，副檔名為 .png，768×480、30 fps、每段 90 格、無限循環。部分檢視器只顯示首格，可在支援 APNG 的瀏覽器播放。段尾接回第一格時，筆記、捲動和判定等敘事動作會重新開始。剪片時建議用 AguanAction 控制時長。執行 node apng.cjs 重新匯出，需要專案根目錄的 @ffmpeg-installer/win32-x64。

## 重建及檢查

- 在 aguan/actions 執行 `node export.cjs` 更新透明 SVG 和 sheet.png，執行 `node verify.cjs` 檢查所有時間格、ID、內容插槽、畫面邊界並輸出 qa.json。需現有 React、Remotion、esbuild、@napi-rs/canvas。
- 在 video/film3 執行 `node_modules/.bin/remotion.cmd render aguan/actions/review.jsx Actions aguan/actions/review.mp4 --browser-executable="C:/Program Files/Google/Chrome/Application/chrome.exe" --concurrency=5 --crf=14 --image-format=png`。
- 每段三秒，原速 60 fps。試片無聲，未配特定影片的口播。
