# 阿冠｜角色試作
在 video/film3 下使用既有 React 與 Remotion 環境。Aguan.jsx 輸出透明背景，陰影與底色只在 index.jsx 示範場景。
`<Aguan pose="standing" action="idle" prefix="a-"/>`
`<Aguan pose="ground" action="walk" prefix="b-"/>`
`<Aguan pose="standing" action="surprise" prefix="c-"/>`
同畫面多隻請指定不同 prefix。動作從所屬 Sequence 開頭計時。走路為原地步態，向右位移每秒 144 × 顯示寬度 / 600 像素，搭配等比 600 × 480 容器。待機每四秒眨眼一次，第一個眨眼在 1.2 秒。驚訝只觸發一次。
在 film3 執行 node_modules/.bin/remotion.cmd render aguan/index.jsx Aguan aguan/reel.mp4 --browser-executable="C:/Program Files/Google/Chrome/Application/chrome.exe" --concurrency=3 --crf=13 --image-format=png
在 aguan 執行 node export.cjs 可重新輸出兩份靜態 SVG。data-pivot 使用父層座標。proof.ps1 由試片切出各段和截圖。
