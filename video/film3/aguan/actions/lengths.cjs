const assert=require('node:assert/strict'),fs=require('fs'),React=require('react');
const {renderToStaticMarkup}=require('react-dom/server');
require.extensions['.jsx']=(m,file)=>m._compile(require('esbuild').transformSync(fs.readFileSync(file,'utf8'),{loader:'jsx',format:'cjs'}).code,file);
const {Rig,Arm,bones}=require('../Aguan.jsx'),{ActionFrame,catalog}=require('./Actions.jsx');
const draw=(C,p)=>renderToStaticMarkup(React.createElement(C,p));
assert(Object.isFrozen(bones));
assert.deepEqual([bones.arm,bones.palm,bones.frontX,bones.frontY,bones.rest,bones.carryX,bones.carryY,bones.carry],[26,14,36,263,2,84,255,61]);
const front=draw(Rig,{pose:'front'});
for(const s of [-1,1])assert(front.includes('translate('+(300+s*36)+' 263) rotate('+(s*2)+')'));

assert.throws(()=>draw(Arm,{target:[390,251]}),/Outside fixed skeleton/);
const checks={};
function check(name,svg){
 if(name==='shake'||name==='hold'||name==='shrug'||name==='front-idle'){
  for(const x of [264,336])assert(svg.includes('data-pivot="'+x+' 263" data-wrist'));
 }
 if(name==='phone'||name==='paper'){
  for(const x of [300,468])assert(svg.includes('data-pivot="'+x+' 255" data-wrist'));
 }
 const c=checks[name]??={frames:0,maxWrist:0,maxError:0};
 c.frames++;
 let count=0;
 for(const [,size,ends] of svg.matchAll(/data-bone="(\d+)" data-ends="([^"]+)"/g)){
  assert(['26','39'].includes(size));count++;
  const [x,y,X,Y]=ends.split(' ').map(Number);
  const delta=Math.abs(Math.hypot(X-x,Y-y)-Number(size));
  assert(delta<1e-6);
  c.maxError=Math.max(delta,c.maxError);
 }
 assert(count>=2);
 for(const [,a,b] of svg.matchAll(/data-pivot="([^"]+)" data-wrist="([^"]+)"/g)){
  const [x,y,X,Y]=(a+' '+b).split(' ').map(Number);
  const reach=Math.hypot(X-x,Y-y);
  assert(Math.abs(reach-52)<1e-6);
  c.maxWrist=Math.max(c.maxWrist,+reach.toFixed(4));
 }
 for(const [,x,y] of svg.matchAll(/scale\(([-.\d]+) ([-.\d]+)\)/g)){
  if(+x===-1||+x===1&&+y===1)continue;
  const tag=svg.split('scale('+x+' '+y+')')[0].split('<').pop();
  assert(tag.includes('eye'),name+': '+tag);
 }
}
for(const [name] of catalog)for(let f=0;f<180;f++)check(name,draw(ActionFrame,{name,t:f/60}));
for(const [pose,action] of [['ground','walk'],['standing','idle'],['front','idle'],['standing','surprise'],['front','surprise']]){
 for(let f=0;f<180;f++)check(pose+'-'+action,draw(Rig,{pose,action,t:f/60}));
}
console.log(checks);
fs.writeFileSync('lengths.json',JSON.stringify({bones,checks},null,2));
