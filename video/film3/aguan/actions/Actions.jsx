import React from 'react';
import {useCurrentFrame,useVideoConfig} from 'remotion';
import {Rig,Arm} from '../Aguan';

export const catalog=[
 ['laptop','瀏覽留言'],['paper','核對文件'],['lens','放大追查'],['point','指向圖表'],
 ['shake','搖頭否定'],['shrug','攤手存疑'],['nod','點頭確認'],['hold','雙手抱頭'],
 ['rest','伏低趴下'],['phone','滑看社群'],['notes','寫下三行'],['balance','權衡證據']
];
const skin='#E3DED2',shade='#D5CBB6',ink='#30383B',blue='#316978',mint='#86BCB7',
 red='#BD3928',gold='#E3AC50',white='#FFFCF4',gray='#C4D5D1',pale='#E2EEEA';
const ease=x=>(1-Math.cos(Math.PI*Math.max(0,Math.min(1,x))))/2;
const tr=(x,y)=>'translate('+x+' '+y+')';
const rot=(a,x=0,y=0)=>'rotate('+a+' '+x+' '+y+')';
const box=(x,y,w,h,c,r=5)=><rect x={x} y={y} width={w} height={h} fill={c} rx={r}/>;
const dot=(x,y,r,c)=><circle cx={x} cy={y} r={r} fill={c}/>;

const SideArm=props=><Arm originX={-45} {...props}/>;
function Feed({offset,width,id}){
 return <g>
  <clipPath id={id}>{box(0,0,width,144,white,0)}</clipPath>
  <g clipPath={'url(#'+id+')'}><g transform={tr(0,-offset)}>
   {Array.from({length:7},(_,i)=><g key={i} transform={tr(0,i*49)}>
    {dot(12,15,10,[red,blue,gold,mint][i%4])}
    {box(29,7,width-34,7,ink)}{box(29,22,width-44-i%3*6,6,gray)}
    {box(3,39,width-7,2,pale)}
   </g>)}
  </g></g>
 </g>
}
function Scale({degrees}){
 const a=degrees*Math.PI/180;
 return <g transform="translate(565 162)">
  {box(-14,-23,28,301,blue,12)}{box(-69,259,138,20,ink,9)}{box(-47,247,94,15,blue,8)}
  <g transform={rot(degrees)}>{box(-137,-8,274,16,ink,8)}
   {[-122,122].map(i=><g key={i}>{dot(i,0,12,gold)}</g>)}
  </g>
  {dot(0,0,24,blue)}{dot(0,0,13,gold)}{dot(0,0,5,white)}
  {[-122,122].map(i=><g key={i} transform={tr(i*Math.cos(a),i*Math.sin(a))}>
   <path d="M-61 144 L0 5 L61 144" stroke={gold} strokeWidth="5" fill="none"/>
   {box(-33,99,65,47,i<0?mint:'#EAA58A',6)}
   {box(-22,109,36,6,white)}{box(-22,122,43,5,white)}
   <path d="M-69 140 H69 Q59 183 0 183 Q-59 183 -69 140" fill={blue}/>
   {box(-72,136,144,11,gold)}
  </g>)}
 </g>
}

export function ActionFrame({name,t=0,prefix='gw-',content,verdict='even',mirror=false}){
 if(!catalog.some(([id])=>id===name))throw Error('Unknown action '+name);
 const at=(start,d=.35)=>ease((t-start)/d);
 const active=at(.16,.55)-at(2.32,.56), look=at(.24,.42)-at(2.38,.44);
 const blink=1-.94*ease(1-Math.abs(t-2.19)/.079);
 const pulse=(a,b,d=.16)=>at(a,d)-at(b,d);
 const motion={bob:0,blink,sway:0};
 let pose='standing',actor=tr(-45,0),props=null,behind=null;
 const id=prefix+name;
 const face=()=>{actor=tr(84,0);pose='front';};
 const pair=(a,b=a)=><>{[-1,1].map(s=><Arm key={s} front={s} carry originX={84} angle={s*(s<0?a:b)}/>)}</>;
 if(['shake','shrug','hold'].includes(name)){
  face();
  if(name==='shake'){
   // Real deny: eight held poses, hands still.
   const f=Math.floor((t-.42)/.079);
   motion.yaw=f>=0&&f<16?[0,.56,1,.56,0,-.56,-1,-.56][f%8]:0;
   motion.sway=6*pulse(1.68,2.2,.3);motion.blink=1-.93*pulse(2.18,2.34,.08);
  }else if(name==='shrug'){
   motion.raise=111*pulse(.49,1.96,.3);
   motion.turn=-5*pulse(.18,2.31,.26);
   motion.sway=8*pulse(.72,1.35,.26);
  }else{
   const up=pulse(.39,2.18,.35);
   motion.raise=153*up;
   motion.drop=31*pulse(.58,2.01,.33);
   motion.blink=1-.95*pulse(1.12,1.48,.12);
  }
 }else if(name==='phone'){
  face();motion.hideArm=true;
  const swipe=a=>pulse(a,a+.25,.17);
  const slide=swipe(.46)+swipe(1.51);
  motion.drop=6*look;motion.sway=5*pulse(1.9,2.37,.21);
  props=<g>
   <g transform={tr(341,211-3*slide)}>
    {box(0,0,86,138,'#263B41',15)}{box(0,0,86,133,blue,15)}
    {box(8,8,36,24,'#244D57',9)}{dot(20,20,8,'#15252C')}{dot(18,18,2.7,'#ADDBD6')}{dot(35,20,3.5,'#FAE2A8')}{dot(43,73,9,'#598B91')}
   </g>
   {pair(61,61+26*slide)}
   {content&&<g transform="translate(554 114)">{content}</g>}
  </g>
 }else if(name==='paper'){
  face();motion.hideArm=true;
  const lift=pulse(.24,2.35,.42),compare=pulse(1.14,1.92,.29);
  motion.turn=-4*compare;motion.drop=6*lift;
  props=<g><g transform={tr(384,297-25*lift)+rot(-5+11*compare)}>
    {box(-66,-58,162,166,mint,8)}{box(-77,-64,156,171,'#DCCEB6',6)}{box(-78,-71,156,173,white,6)}
    <path d="M48 -71 L78 -41 H48Z" fill={gray}/>{box(-58,-50,68,10,blue)}
    <g transform="translate(-58 -22)">{content??[0,1,2,3,4].map(i=><g key={i}>
     {box(0,i*21,i===4?70:116,7,(compare>.5?3:1)===i?red:gray)}
    </g>)}</g>
   </g>{pair(31+26*lift-7*compare,31+26*lift+7*compare)}</g>
 }else if(name==='laptop'||name==='rest'){
  pose='ground';
  if(name==='rest'){
   const sink=at(.34,.63)-at(2.22,.65);
   motion.lift=.73+.22*Math.sin(t*4.6);motion.bob=26*sink;motion.drop=7*sink;motion.turn=8*sink;motion.blink=1-.94*(at(.72,.17)-at(2.22,.16));
   actor=tr(83,0);
  }else{
   actor=tr(-18,25)+' scale(.957)';motion.turn=4*look-7*at(1.05)+4*at(1.9);motion.lift=.18+.44*pulse(.8,1.75,.35);
   const scroll=49*(at(.62,.39)+at(1.55,.42));
   props=<g transform="translate(565 210)">
    {box(-95,201,282,17,ink,8)}{box(-89,194,254,10,'#779496')}
    <g transform="skewX(-7)">
     {box(0,0,201,203,ink,13)}{box(10,11,181,179,white,6)}
     {box(10,11,181,26,blue,4)}{dot(25,24,5,'#F48165')}{dot(42,24,5,gold)}{dot(59,24,5,mint)}
     <g transform="translate(19 41)">{content??<Feed width={162} offset={scroll} id={id+'feed'}/>}</g>
    </g>
   </g>
  }
 }else if(name==='nod'){
  actor=tr(0,0);motion.turn=10*(at(.38,.28)-at(.74,.4))+5*(at(1.35,.24)-at(1.65,.32));
  motion.drop=motion.turn*.6;motion.sway=8*pulse(.73,.98,.19);motion.blink=1-.94*pulse(.57,.72,.08);
 }else if(name==='balance'){
  actor='translate(-58 65) scale(.83)';
  const goal=verdict==='left'?-11:verdict==='right'?11:0;
  const deg=-11*at(.18,.53)+19*at(.8,.52)-11*at(1.38,.34)+(3+goal)*at(1.78,.51);
  motion.turn=deg*.63;motion.sway=10*pulse(1.96,2.32,.26);props=<Scale degrees={deg}/>;
 }else{
  motion.hideArm=true;
  if(name==='lens'){
   const up=pulse(.29,2.29,.42);
   motion.turn=3*pulse(.6,2.12,.26);
   motion.sway=10*pulse(.8,1.48,.22);
   props=<SideArm angle={-33-97*up} shadow>
    {(x,y)=><g transform={tr(x,y)+rot(41-40*up)+' translate(0 -114)'}>
     {box(-12,65,24,107,'#30383B',10)}{box(-13,81,26,10,'#DFA953',3)}
     <circle r="70" fill="#A8DEEE" fillOpacity=".32" stroke="#344349" strokeWidth="14"/>
     <circle r="68" fill="none" stroke="#849DA0" strokeWidth="8"/>
     <path fill="#FFFDF4" d="M-52 -13 Q-40 -56 7 -54 Q17 -50 5 -45 Q-24 -44 -43 -10 Q-51 -3 -52 -13"/>
    </g>}
   </SideArm>
  }else if(name==='point'){
   const k=at(1.17,.53)-at(2.32,.43);
   motion.turn=-5*k;
   behind=<g transform="translate(471 64)">
    {box(0,6,274,234,blue,18)}{box(0,0,274,232,pale,18)}
    {box(19,18,87,10,blue)}{dot(247,23,6,red)}
    <g transform="translate(20 44)">{content??<>
     {[62,87,56,132].map((h,i)=><g key={i}>{box(18+54*i,155-h,35,h,(k>.5?i===3:i===0)?red:mint,6)}</g>)}
     {box(4,155,230,6,blue)}
    </>}</g>
   </g>;
   motion.sway=6*pulse(1.69,1.98);
   props=<SideArm angle={-21-42*active-31*k}>{(x,y)=>{
    const angle=Math.atan2(213-70*k-y,526+162*k-x)*180/Math.PI+48*(1-active);
    const len=Math.hypot(526+162*k-x,213-70*k-y)*active+116*(1-active);
    return <g transform={tr(x,y)+rot(angle)}>
     {box(-24,-5,len+24,10,ink)}{box(-29,-9,58,18,red)}{dot(len,0,10,gold)}
    </g>
   }}</SideArm>
  }else if(name==='notes'){
   const lines=[0,1,2].map(i=>at(.29+i*.67,.49));
   const row=at(.78,.18)+at(1.45,.18);
   
   const dx=lines.reduce((a,b)=>a+b,0)-row;
   // Write in short arcs. Slide the pad under the nib as each line advances.
   const tilt=32+21*dx;
   motion.turn=8*look+row;motion.hideFar=true;
   props=<SideArm angle={-76-18*dx+7*row} shadow>{(x,y)=>{
    const tipX=x+75*Math.sin(tilt*Math.PI/180),tipY=y+75*Math.cos(tilt*Math.PI/180);
    const lift=8*Math.sin(Math.PI*row);
    return <g><g transform={tr(tipX-24-65*dx,tipY-26-row*21+lift)}>
     {box(-4,4,128,99,blue,10)}{box(0,0,119,97,white,7)}
     {[0,1,2,3,4].map(i=><g key={i}>{box(15+21*i,-6,6,14,ink)}</g>)}
     {lines.map((l,i)=><g key={i}>{box(24,23+i*21,l*65,6,i===2?red:blue)}</g>)}
    </g><g transform={tr(tipX,tipY)+rot(-tilt)}>
     {box(-7,-117,14,100,red,3)}{box(-7,-108,14,7,gold,0)}
     <path d="M-7 -18 H7 L0 0Z" fill="#D9B174"/><path d="M-3 -8 H3 L0 0Z" fill={ink}/>
    </g></g>
   }}</SideArm>
  }
 }
 return <svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%" viewBox="0 0 768 480">
  <g transform={mirror?'translate(768 0) scale(-1 1)':undefined}>
   {behind}<g transform={actor}><svg width="600" height="480" overflow="visible"><Rig pose={pose} motion={motion} t={t} prefix={id+'-'}/></svg></g>{props}
  </g>
 </svg>
}

export function AguanAction({duration=3,...args}){
 const f=useCurrentFrame(),{fps}=useVideoConfig();
 return <ActionFrame {...args} t={Math.min(3,3*f/(fps*duration))}/>;
}

