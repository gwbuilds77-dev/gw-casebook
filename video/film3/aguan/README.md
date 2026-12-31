# 阿冠｜V3 B2 共用角色 Rig

品牌設計與影片製作統一用本目錄。先看[核准四姿](actions/rig-b2.png)、[十二組動作總覽](actions/overview.png)和[完整試片](actions/review.mp4)。靜態用 [SVG](actions/svg/)，透明動貼用 [APNG](actions/apng/)。請保留整個目錄結構，下載後開啟 actions/index.html 逐段預覽。review-v2.mp4 只供比對。

在 video/film3 下使用既有 React 與 Remotion 環境。Aguan.jsx 輸出透明背景，陰影與底色只在 index.jsx 示範場景。
`<Aguan pose="standing" action="idle" prefix="a-"/>`
`<Aguan pose="ground" action="walk" prefix="b-"/>`
`<Aguan pose="standing" action="surprise" prefix="c-"/>`
同畫面多隻請指定不同 prefix。動作從所屬 Sequence 開頭計時。走路為原地小碎步（2.25 週期／秒，單步 32 單位），向右位移每秒 144 × 顯示寬度 / 600 像素，搭配等比 600 × 480 容器。待機每四秒眨眼一次，第一個眨眼在 1.2 秒。驚訝只觸發一次。
在 film3 執行 node_modules/.bin/remotion.cmd render aguan/index.jsx Aguan aguan/reel.mp4 --browser-executable="C:/Program Files/Google/Chrome/Application/chrome.exe" --concurrency=3 --crf=13 --image-format=png
在 aguan 執行 node export.cjs 可重新輸出三份靜態 SVG。data-pivot 使用父層座標。proof.ps1 由試片切出各段和截圖。

## 站立正面
`<Aguan pose="front" action="idle" prefix="front-a-"/>`
`<Aguan pose="front" action="surprise" prefix="front-b-"/>`
基礎元件正面支援待機、驚訝。其他表演用 AguanAction。走路沿用 ground。front.svg 為透明向量，front.jsx 為四秒試片入口。匯出三種姿勢請執行 node export.cjs。


## 常用動作包 V3 B2｜核准短手造型
站立正面、站立側身、四腳側面共用 Aguan.jsx。十二段動作請開 [預覽頁](actions/index.html)，再讀 [動作與口播對照](actions/GUIDE.md)。動作使用 actions/Actions.jsx 的 AguanAction，含道具畫布為 768×480。
