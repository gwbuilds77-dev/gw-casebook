import React from "react";
import {useCurrentFrame,useVideoConfig} from "remotion";

const cream="#E3DED2", shade="#D5CBB6", far="#CEC3AC", dark="#1A1A1E";
const pivot=(id,x,y,r=0,dx=0,dy=0,sx=1,sy=1)=>({
 id,"data-pivot":x+" "+y,
 transform:`translate(${x+dx} ${y+dy}) rotate(${r}) scale(${sx} ${sy}) translate(${-x} ${-y})`
});
const ease=x=>(1-Math.cos(Math.PI*Math.min(1,Math.max(0,x))))/2;

// 600 x 480 model space. Shoulder-to-tip 66 = 26 + 26 + 14.
// All action angles use this model. No per-action bone lengths or stretch.
export const bones=Object.freeze({
 arm:26,palm:14,leg:39,sideX:315,sideY:251,frontX:36,frontY:263,carryX:84,carryY:255,rest:2,carry:61,
 frontScale:.735,groundHead:.88,neckX:77,neckY:145,farX:400,farY:235
});
const rad=Math.PI/180;
const offset=(p,a,length)=>[p[0]+length*Math.cos(a*rad),p[1]+length*Math.sin(a*rad)];
function joint(origin,end,size,sign){
 const dx=end[0]-origin[0],dy=end[1]-origin[1],d=Math.hypot(dx,dy);
 if(!d||d>size*2+1e-7)throw Error('Outside fixed skeleton: '+d);
 return Math.atan2(dy,dx)/rad+sign*Math.acos(Math.min(1,d/(2*size)))/rad;
}
function bone(a,b,size,width,color){
 const angle=Math.atan2(b[1]-a[1],b[0]-a[0])/rad;
 if(Math.abs(Math.hypot(b[0]-a[0],b[1]-a[1])-size)>1e-6)throw Error('Bone length changed');
 return <g data-bone={size} data-ends={[...a,...b].join(' ')} transform={'translate('+a.join(' ')+') rotate('+angle+')'}>
  <rect x={-width/2} y={-width/2} width={size+width} height={width} rx={width/2} fill={color}/>
 </g>
}
// Shoulder anchors derive from the actor's placement, never the prop.
// B2 uses a single short silhouette. Rotation is measured from vertical.
export function Arm({originX=0,front=0,carry=false,angle,farSide=false,children,target,shadow=false}){
 if(target)throw Error('Outside fixed skeleton: attach the prop to the wrist callback');
 const base=front?[originX+300+front*(carry?bones.carryX:bones.frontX),carry?bones.carryY:bones.frontY]:
  farSide?[originX+bones.farX,bones.farY]:[originX+bones.sideX,bones.sideY];
 const a=angle??(front?front*(carry?bones.carry:bones.rest):farSide?-24:bones.rest);
 const elbow=offset(base,a+90,bones.arm),hand=offset(elbow,a+90,bones.arm);
 const chest=front&&!carry;
 const outline="M-18 0 C-18 19 -18 41 -14 58 Q-13 66 -6 66 L7 66 Q15 66 15 57 C15 39 18 18 18 0 Q0 -10 -18 0";
 const mid=chest?"M-18 0 Q-17 -12 0 -12 Q18 -12 18 0 C14 20 12 42 11 55 Q13 62 6 62 H-5 Q-12 62 -13 55 C-14 38 -15 19 -18 0":
 "M-18 0 Q-17 -12 0 -12 Q18 -12 18 0 C17 20 14 42 13 55 Q13 62 6 62 H-5 Q-12 62 -13 55 C-16 38 -18 19 -18 0";
 return <g data-pivot={base.join(' ')} data-wrist={hand.join(' ')}>
  <g data-bone={bones.arm} data-ends={[...base,...elbow].join(' ')}/>
  <g data-bone={bones.arm} data-ends={[...elbow,...hand].join(' ')}/>
  {typeof children==='function'?children(...hand):children}
  <g transform={'translate('+base.join(' ')+') rotate('+a+') scale('+(front||1)+' 1)'}>
   {shadow&&<path d={outline} fill={shade} transform="translate(-3 2)"/>}
   <path d={outline} fill={farSide?'#C8BDA6':chest?'#CDBFA7':shade}/>
   <path d={mid} fill={farSide?'#D2C7B0':cream}/>
  </g>
 </g>
}

// A chain of fixed-length chords gives the tail a delayed, independent tip.
function TailLift({amount,id}){
 let p=[188,82],left=[],right=[],spots=[];
 for(let i=0;i<=30;i++){
  const u=i/30,a=(164+amount*(65+90*u*u))*rad,w=43*(1-u)+4;
  const side=k=>[p[0]-Math.sin(a)*k,p[1]+Math.cos(a)*k];
  left.push(side(w));right.push(side(-w));
  if(i%5===2)spots.push([...side((i%2?1:-1)*w*.59),Math.min(14,w*.68)]);
  p=[p[0]+6*Math.cos(a),p[1]+6*Math.sin(a)];
 }
 const d='M'+left.concat(right.reverse()).map(pt=>pt.join(' ')).join('L')+'Z';
 return <g><clipPath id={id}><path d={d}/></clipPath>
  <path d={d} fill="#CFC4E8"/><circle cx={(left[30][0]+right[0][0])/2} cy={(left[30][1]+right[0][1])/2} r="4" fill="#CFC4E8"/><g clipPath={'url(#'+id+')'}>{spots.map(([cx,cy,r],i)=><circle key={i} {...{cx,cy,r}} fill="#8E2434"/>)}</g>
 </g>
}

export function Rig({pose="standing",action="idle",t=0,prefix="",motion={}}){
 const low=pose==="ground", walk=action==="walk";
 const phase=2*Math.PI*t*2.25;
 const bob=motion.bob??(walk?-2*Math.sin(phase)**2:2*Math.sin(Math.PI*t));
 const reaction=action==="surprise"?ease((t-.4)/.15)-ease((t-1.05)/.25):0;
 const blink=motion.blink??(action==="idle"?1-.9*ease(1-Math.abs((t%4)-1.2)/.06):1);
 const sway=motion.sway??(walk?-4*Math.sin(phase):3*Math.sin(Math.PI*t));
 const part=(name,...args)=>pivot(prefix+name,...args);
 const profile=()=> <>
    <ellipse cx="141" cy="44" rx="41" ry="44" fill={shade}/>
    <path fill={shade} d="M13 143 Q-14 93 26 43 L221 113 Q193 171 78 175 L32 153 L11 151Z"/>
    <path d="M32 33 Q61 -10 110 11 C166 14 235 56 225 108 C219 147 139 168 75 165 Q43 165 26 143 Q-26 85 32 33"/>
    <g {...part("eye",84,81,0,0,0,1+.05*reaction,blink*(1+.05*reaction))}>
     <circle cx="84" cy="81" r="54" fill={dark}/>
     <ellipse cx="103" cy="76" rx="13" ry="15.5" fill="#FFFAF1"/>
    </g>
    <g fill="#B03A2E"><ellipse cx="196" cy="96" rx="4" ry="7" transform="rotate(-23 196 96)"/><ellipse cx="213" cy="95" rx="3.5" ry="7"/></g>
    <g {...part("mouth",183,124)}>
     {reaction>.02?<g transform={`translate(183 124) scale(${reaction})`}><circle r="13" fill="#29242A"/><circle r="7.5" fill="#58494A"/></g>:
      <rect x="130" y="121" width="88" height="5" rx="2.5" fill="#AA9F8C"/>}
    </g>
 </>;
 if(pose==="front"){
  // Coordinates follow the supplied 582-unit tall frontal turnaround.
  const sides=[-1,1], rise=bob/bones.frontScale-5*reaction;
  const yaw=motion.yaw||0;
  const curl="M293 979 C229 1000 149 1039 111 1010 Q80 988 117 927 C125 912 138 922 132 938 C121 981 174 964 196 912Z";
  return <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 480" width="100%" height="100%" fill={cream}>
   <g transform={'translate(300 454) scale('+bones.frontScale+') translate(-282 -1050)'}>
    <g {...part("tail",220,965,sway)}>
     <clipPath id={prefix+"curl"}><path d={curl}/></clipPath>
     <g clipPath={`url(#${prefix}curl)`}>
      <path d={curl} fill="#CFC4E8"/>
      <path fill="#BDAECD" d="M89 980 Q135 1042 277 975 L300 1040 H89Z"/>
      {[[93,990,12],[135,949,17],[136,981,16],[166,1021,18],[185,977,14],[171,939,14]].map(([cx,cy,r],i)=><circle key={i} {...{cx,cy,r}} fill="#8E2434"/>)}
     </g>
    </g>
    {sides.map(s=><g key={s} transform={s===1?"translate(564 0) scale(-1 1)":undefined}>
     <g {...part(s===1?"leg-front":"leg-back",218,1049,0)} fill={s===1?far:shade}>
      <path d="M179 920 Q172 985 191 1026 C160 1054 214 1053 247 1048 Q260 1046 258 1035 Q258 1018 276 974 L263 915Z"/>
     </g>
    </g>)}
    <g transform={`translate(0 ${rise})`}>
     <g {...part("body",282,970)}>
      <path fill={shade} d="M166 868 C158 965 210 1004 282 1003 C354 1004 406 965 398 868Z"/>
      <path d="M181 671 Q181 724 172 748 C141 909 178 971 282 971 C386 971 423 909 392 748 Q383 724 383 671Z"/>
      <path fill={shade} d="M181 670 L383 670 L385 715 Q282 765 179 715Z"/>
     </g>
     <g {...part("head",282,685,motion.turn||0,motion.shift||0,-5*reaction+(motion.drop||0))}>
      {Math.abs(motion.yaw||0)>.72?<g transform={'translate(282 470) scale('+(motion.yaw<0?-1:1)+' 1) translate(-122 0) scale(1.32)'}>{profile()}</g>:<>
      <ellipse fill={shade} cx="282" cy="607" rx="162" ry="109"/>
      <path d="M121 581 Q122 542 146 518 C149 474 194 454 227 482 Q282 458 337 482 C370 454 415 474 418 518 Q442 542 443 581 C446 660 374 697 282 697 C190 697 118 660 121 581"/>
      <path fill={shade} d="M227 482 Q198 506 218 475Z M337 482 Q366 506 346 475Z"/>
      <g {...part("eye",282,574,0,0,0,1,blink)}>
       {sides.map(s=><g key={s} {...part(s<0?"eye-left":"eye-right",282+s*111,574,s*6,yaw*(s*yaw>0?55:112),0,(s*yaw>0?.51:1)+.05*reaction,1+.05*reaction)}>
        <ellipse cx={282+s*111} cy="574" rx="54" ry="68" fill={dark}/>
        <ellipse cx={282+s*118} cy="561" rx="14.5" ry="18" fill="#FFFAF1"/>
       </g>)}
      </g>
      <g transform={"translate("+(yaw*106)+" 0)"}>{sides.map(s=><ellipse key={s} cx={282+s*14} cy="604" rx="4" ry="9" fill="#B03A2E" transform={`rotate(${s*12} ${282+s*14} 604)`}/>)}
      <g {...part("mouth",282,635)}>
       {reaction>.02?<g transform={`translate(282 635) scale(${reaction})`}><circle r="16" fill="#29242A"/><circle r="9" fill="#58494A"/></g>:<><rect x="224" y="632" width="116" height="5" rx="2.5" fill="#AA9F8C"/><ellipse cx="282" cy="649" rx="12" ry="1.5" fill="#AA9F8C"/></>}
      </g>
      </g></>}
     </g>
    </g>
   </g>
   {!motion.hideArm&&sides.map(s=><g key={s} {...part(s===1?"arm-right":"arm",300+s*bones.frontX,bones.frontY,0,0,rise*bones.frontScale)}>
    <Arm front={s} angle={s*(bones.rest-20*reaction-(motion.raise||0))}/>
   </g>)}
  </svg>
 }
 const tail=low?"M203 33 C143 44 125 98 24 127 Q-21 141 31 141 C94 142 150 127 207 126Z":
 "M182 304 C110 385 15 380 3 396 Q-4 404 27 405 Q140 417 205 388Z";
 const spots=low?[[26,139,10],[58,139,14],[82,101,14],[116,128,14],[133,94,14],[127,57,15]]:
 [[25,404,9],[60,405,13],[85,374,14],[118,403,14],[136,368,12],[128,337,15]];
 function leg(id,x,y,h,sign,back=false){
  const a=phase+(sign<0?Math.PI:0);
  const u=(a/(2*Math.PI))%1;
  const lift=walk&&u>.5?Math.sin((u-.5)*2*Math.PI):0;
  const stride=walk?16*(u<.5?1-4*u:-1+2*ease(2*u-1)):0;
  const lean=low?(id.includes("hind")?-13:12):0;
  if(!low){
   // Standing feet stay planted while the torso bobs over the hip.
   return <g {...part(id,x,y,0,0,-bob)} fill={back?far:cream}>
    <g transform={'translate('+x+' '+y+')'}>
     <path d="M-34 -8 Q-37 22 -28 51 Q-30 62 -19 65 H24 Q36 62 29 49 Q41 15 33 -8Z"/>
     <path transform="translate(0 61)" fill={back?far:shade} d="M-28 -7 Q-34 6 -22 9 Q3 15 27 9 Q40 6 28 -7 Q2 -1 -28 -7"/>
    </g>
   </g>
  }
  const hip=[x,y-7],foot=[x+lean+stride,y+h-bob-9*lift-20];
  const knee=offset(hip,joint(hip,foot,bones.leg,id.includes('hind')?-1:1),bones.leg);
  const tone=back?far:cream;
  return <g {...part(id,x,y-7)}>
   {bone(hip,knee,bones.leg,low?50:64,tone)}
   {bone(knee,foot,bones.leg,low?44:55,tone)}
   <g transform={'translate('+foot.join(' ')+') translate(0 10)'} fill={back?far:shade}>
    <path d={low?'M-22 1 Q-29 12 -15 14 Q3 18 23 13 Q31 10 21 0 Q0 6 -22 1':'M-27 1 Q-34 13 -22 16 Q3 21 27 16 Q40 12 26 1 Q2 7 -27 1'}/>
   </g>
  </g>
 }
 return <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 480" width="100%" height="100%" fill={cream}>
 <g transform={`translate(${low?30:100} ${(low?255:25)+bob})`}>
  <g {...part("tail",low?181:168,low?90:362,sway)}>
   {low&&(motion.lift!=null||walk)?<TailLift id={prefix+"curve"} amount={motion.lift??(.79+.05*Math.sin(phase))}/>:<>
   <clipPath id={prefix+"mask"}><path d={tail}/></clipPath>
   <g clipPath={`url(#${prefix}mask)`}>
    <path d={tail} fill="#CFC4E8"/>
    <path fill="#BDAECD" d={low?"M0 142 Q130 136 201 92 V152 H0":"M0 405 Q130 402 190 357 V430 H0"}/>
    {spots.map(([cx,cy,r],i)=><circle key={i} {...{cx,cy,r}} fill="#8E2434"/>)}
   </g>
   </>}
  </g>
  <g {...part("leg-back",low?255:290,low?96:340)}>
   {low?leg("hind-far",260,96,63,-1,true):leg("hind-far",290,337,75,-1,true)}
   {low&&leg("fore-far",411,103,62,1,true)}
  </g>
  {!low&&!motion.hideFar&&<g {...part("arm-far",300,210,-38*reaction)}>
   <g transform="translate(-100 -25)"><Arm farSide/></g>
  </g>}
  <g {...part("body",low?280:243,low?90:345)}>
   <path fill={shade} d={low?"M159 39 Q269 -27 421 32 L441 142 Q331 162 170 125 Q137 81 159 39":"M151 319 Q177 272 199 120 L320 134 C314 224 380 378 180 399 Q143 356 151 319"}/>
   <path d={low?"M161 39 Q250 -28 409 17 L429 125 Q310 139 160 110 Q141 77 161 39":"M151 318 C146 236 196 177 184 114 L319 128 C316 200 360 311 289 350 Q228 385 163 356 Q152 345 151 318"}/>
   {!low&&<path fill={shade} d="M222 150 Q270 181 322 190 L320 144Z"/>}
  </g>
  <g {...part("leg-front",low?205:211,low?104:356)}>
   {low?leg("hind-near",208,107,64,1):leg("hind-near",211,352,76,1)}
  </g>
  {motion.hideArm?null:low? <g {...part("arm",330,112)}>{leg("fore-near",329,109,70,-1)}</g>:
   <g {...part("arm",215,226,-49*reaction+(walk?16*Math.sin(phase):0))}>
    <g transform="translate(-100 -25)"><Arm/></g>
   </g>}
  <g transform={low?'translate(337 2) scale('+bones.groundHead+')':"translate(174 0)"}>
   <g {...part("head",bones.neckX,bones.neckY,-3*reaction+(motion.turn||0),0,motion.drop||0)}>
    {profile()}
   </g>
  </g>
 </g></svg>
}
export function Aguan({pose,action,prefix}){
 const frame=useCurrentFrame(),{fps}=useVideoConfig();
 return <Rig {...{pose,action,prefix}} t={frame/fps}/>;
}


