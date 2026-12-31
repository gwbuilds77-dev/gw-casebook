const fs=require('fs'),React=require('react'),{renderToStaticMarkup}=require('react-dom/server'),assert=require('node:assert/strict');
require.extensions['.jsx']=(m,file)=>m._compile(require('esbuild').transformSync(fs.readFileSync(file,'utf8'),{loader:'jsx',format:'cjs'}).code,file);
const {ActionFrame,catalog}=require('./Actions.jsx');
const {createCanvas,loadImage}=require('@napi-rs/canvas');
const render=(props)=>renderToStaticMarkup(React.createElement(ActionFrame,props)).replace('width="100%" height="100%"','width="768" height="480"');
(async()=>{
const canvas=createCanvas(384,240),ctx=canvas.getContext('2d');
const results=[];
for(const [name] of catalog){
 const outputs=new Set();
 for(let f=0;f<180;f++){
  const svg=render({name,t:f/60,prefix:'test-'});
  assert(!/NaN|Infinity|undefined|<image/.test(svg));
  const ids=[...svg.matchAll(/ id="([^"]+)"/g)].map(m=>m[1]);
  assert.equal(new Set(ids).size,ids.length);
  for(const m of svg.matchAll(/url\(#([^)]+)\)/g)) assert(ids.includes(m[1]));
  assert(svg.includes('id="test-'+name+'-mouth"'));
  assert(svg.includes('fill="#AA9F8C"'));
  outputs.add(svg);
  if(f%6!==0&&f!==179)continue;
  ctx.clearRect(0,0,384,240);ctx.drawImage(await loadImage(Buffer.from(svg)),0,0,384,240);
  const p=ctx.getImageData(0,0,384,240).data;
  let count=0;
  for(let j=3;j<p.length;j+=4)if(p[j]>64){
    const i=(j-3)/4;count++;
    assert(i%384>0&&i%384<383&&i>=384&&i<384*239,name+' at '+f);
  }
  assert(count>1500);
 }
 assert(outputs.size>30);
 results.push({name,frames:180,boundsSamples:31,distinct:outputs.size});
}
for(const verdict of ['left','even','right']) assert(render({name:'balance',t:2.7,verdict,mirror:true}).includes('scale(-1 1)'));
for(const name of ['phone','laptop','point','paper'])assert(render({name,content:React.createElement('g',{id:'slot-test'})}).includes('slot-test'));
fs.writeFileSync('qa.json',JSON.stringify(results,null,2));console.log('PASS',results.length,'actions');
})();
