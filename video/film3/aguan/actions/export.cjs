const fs=require('fs'),React=require('react'),{renderToStaticMarkup}=require('react-dom/server');
require.extensions['.jsx']=(m,file)=>m._compile(require('esbuild').transformSync(fs.readFileSync(file,'utf8'),{loader:'jsx',format:'cjs'}).code,file);
const {ActionFrame,catalog}=require('./Actions.jsx');
const {createCanvas,loadImage}=require('@napi-rs/canvas');
const times=[1.4,1.5,1.25,1.9,1.23,1.3,.91,1.65,1.6,1.2,1.99,1.2];
(async()=>{
fs.mkdirSync('svg',{recursive:true});
const canvas=createCanvas(1152,960),c=canvas.getContext('2d');
c.fillStyle='#FAF5E9';c.fillRect(0,0,1152,960);
for(const [i,[name]] of catalog.entries()){
 const svg=renderToStaticMarkup(React.createElement(ActionFrame,{name,t:times[i]})).replace('width="100%" height="100%"','width="768" height="480"');
 fs.writeFileSync('svg/'+name+'.svg',svg);
 const im=await loadImage(Buffer.from(svg));c.drawImage(im,i%3*384,Math.floor(i/3)*240,384,240);
}
fs.writeFileSync('sheet.png',canvas.toBuffer('image/png'));
})();
