const fs=require('fs'),React=require('react'),{renderToStaticMarkup}=require('react-dom/server');
require.extensions['.jsx']=(m,file)=>m._compile(require('esbuild').transformSync(fs.readFileSync(file,'utf8'),{loader:'jsx',format:'cjs'}).code,file);
const {Rig}=require('../Aguan.jsx'),{ActionFrame}=require('./Actions.jsx');
const {loadImage,createCanvas}=require('@napi-rs/canvas');
const svg=(C,p)=>renderToStaticMarkup(React.createElement(C,p)).replace('width="100%" height="100%"',C===Rig?'width="600" height="480"':'width="768" height="480"');
(async()=>{
const canvas=createCanvas(1440,1100),ctx=canvas.getContext('2d');
ctx.fillStyle='#FAF5E9';ctx.fillRect(0,0,1440,1100);
const rows=[
 ['shake',[0,.53,.615,.69,.77,.85,.93,1.02]],
 ['rest',[0,.38,.61,.82,1.06,1.56,2.42,2.9]],
 ['phone',[0,.5,.65,.87,1.23,1.73,1.98,2.46]],
 ['hold',[0,.44,.66,.96,1.31,1.8,2.25,2.7]],
 ['notes',[0,.54,.78,.96,1.45,1.63,1.92,2.12]]
];
for(const [row,[name,times]] of rows.entries()){
 for(const [j,t] of times.entries()){
  const im=await loadImage(Buffer.from(svg(ActionFrame,{t,name})));
  const w=name==='rest'?720:450;
  ctx.drawImage(im,name==='notes'?32:(768-w)/2,0,w,480,j*180,row*220+20,180,180*480/w);
 }
 ctx.fillStyle='#316978';ctx.font='bold 14px Arial';ctx.fillText(name.toUpperCase(),12,16+row*220);
}
fs.writeFileSync('poses.png',canvas.toBuffer('image/png'));
const still=createCanvas(1760,490),g=still.getContext('2d');
g.fillStyle='#FAF5E9';g.fillRect(0,0,1760,490);
for(const [i,im] of [svg(Rig,{pose:'front'}),svg(Rig,{pose:'standing'}),svg(ActionFrame,{name:'lens',t:1.1}),svg(ActionFrame,{name:'phone',t:1.2})].entries()){
 const pic=await loadImage(Buffer.from(im));g.drawImage(pic,[80,80,35,164][i],0,440,480,440*i,5,440,480);
}
fs.writeFileSync('rig-b2.png',still.toBuffer('image/png'));
})();

