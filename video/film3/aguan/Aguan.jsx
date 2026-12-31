import React from "react";
import {useCurrentFrame,useVideoConfig} from "remotion";

const cream="#E3DED2", shade="#D5CBB6", far="#CEC3AC", dark="#1A1A1E";
const pivot=(id,x,y,r=0,dx=0,dy=0,sx=1,sy=1)=>({
 id,"data-pivot":x+" "+y,
 transform:`translate(${x+dx} ${y+dy}) rotate(${r}) scale(${sx} ${sy}) translate(${-x} ${-y})`
});
const ease=x=>(1-Math.cos(Math.PI*Math.min(1,Math.max(0,x))))/2;

export function Rig({pose="standing",action="idle",t=0,prefix=""}){
 const low=pose==="ground", walk=action==="walk";
 const phase=2*Math.PI*t*1.5;
 const bob=walk?-5*Math.sin(phase)**2:2*Math.sin(Math.PI*t);
 const reaction=action==="surprise"?ease((t-.4)/.15)-ease((t-1.05)/.25):0;
 const blink=action==="idle"?1-.9*ease(1-Math.abs((t%4)-1.2)/.06):1;
 const sway=walk?-4*Math.sin(phase):3*Math.sin(Math.PI*t);
 const part=(name,...args)=>pivot(prefix+name,...args);
 if(pose==="front"){
  // Coordinates follow the supplied 582-unit tall frontal turnaround.
  const sides=[-1,1], rise=bob/.735-5*reaction;
  const curl="M293 979 C229 1000 149 1039 111 1010 Q80 988 117 927 C125 912 138 922 132 938 C121 981 174 964 196 912Z";
  return <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 480" width="100%" height="100%" fill={cream}>
   <g transform="translate(300 454) scale(.735) translate(-282 -1050)">
    <g {...part("tail",220,965,sway)}>
     <clipPath id={prefix+"curl"}><path d={curl}/></clipPath>
     <g clipPath={`url(#${prefix}curl)`}>
      <path d={curl} fill="#CFC4E8"/>
      <path fill="#BDAECD" d="M89 980 Q135 1042 277 975 L300 1040 H89Z"/>
      {[[93,990,12],[135,949,17],[136,981,16],[166,1021,18],[185,977,14],[171,939,14]].map(([cx,cy,r],i)=><circle key={i} {...{cx,cy,r}} fill="#8E2434"/>)}
     </g>
    </g>
    {sides.map(s=><g key={s} transform={s===1?"translate(564 0) scale(-1 1)":undefined}>
     <g {...part(s===1?"leg-front":"leg-back",218,1049,0,0,0,1,1-rise/125)} fill={s===1?far:shade}>
      <path d="M179 920 Q172 985 191 1026 C160 1054 214 1053 247 1048 Q260 1046 258 1035 Q258 1018 276 974 L263 915Z"/>
     </g>
    </g>)}
    <g transform={`translate(0 ${rise})`}>
     {sides.map(s=><g key={s} transform={s===1?"translate(564 0) scale(-1 1)":undefined}>
      <g {...part(s===1?"arm-right":"arm",193,755,18*reaction)} fill={shade}>
       <path d="M177 738 Q135 799 133 877 C120 916 145 917 155 909 Q165 930 184 915 L221 751Z"/>
       <path fill={cream} d="M180 729 Q135 798 133 877 Q147 811 181 778 L202 753Z"/>
      </g>
     </g>)}
     <g {...part("body",282,970)}>
      <path fill={shade} d="M166 868 C158 965 210 1004 282 1003 C354 1004 406 965 398 868Z"/>
      <path d="M181 671 Q181 724 172 748 L155 810 Q163 791 178 781 C145 922 178 971 282 971 C386 971 419 922 386 781 Q401 791 409 810 L392 748 Q383 724 383 671Z"/>
      <path fill={shade} d="M181 670 L383 670 L385 715 Q282 765 179 715Z"/>
     </g>
     <g {...part("head",282,685,0,0,-5*reaction)}>
      <ellipse fill={shade} cx="282" cy="607" rx="162" ry="109"/>
      <path d="M121 581 Q122 542 146 518 C149 474 194 454 227 482 Q282 458 337 482 C370 454 415 474 418 518 Q442 542 443 581 C446 660 374 697 282 697 C190 697 118 660 121 581"/>
      <path fill={shade} d="M227 482 Q198 506 218 475Z M337 482 Q366 506 346 475Z"/>
      <g {...part("eye",282,574,0,0,0,1,blink)}>
       {sides.map(s=><g key={s} {...part(s<0?"eye-left":"eye-right",282+s*111,574,s*6,0,0,1+.05*reaction,1+.05*reaction)}>
        <ellipse cx={282+s*111} cy="574" rx="54" ry="68" fill={dark}/>
        <ellipse cx={282+s*118} cy="561" rx="14.5" ry="18" fill="#FFFAF1"/>
       </g>)}
      </g>
      {sides.map(s=><ellipse key={s} cx={282+s*14} cy="604" rx="4" ry="9" fill="#B03A2E" transform={`rotate(${s*12} ${282+s*14} 604)`}/>)}
      <g {...part("mouth",282,635)}>
       {reaction>.02?<g transform={`translate(282 635) scale(${reaction})`}><circle r="16" fill="#29242A"/><circle r="9" fill="#58494A"/></g>:<><rect x="224" y="632" width="116" height="5" rx="2.5" fill="#AA9F8C"/><ellipse cx="282" cy="649" rx="12" ry="1.5" fill="#AA9F8C"/></>}
      </g>
     </g>
    </g>
   </g>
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
  const stride=walk?24*(u<.5?1-4*u:-1+2*ease(2*u-1)):0;
  const lean=low?(id.includes("hind")?-13:12):0;
  const dx=stride+lean,dy=h-bob-16*lift;
  const angle=-Math.atan2(dx,dy)*180/Math.PI;
  return <g {...part(id,x,y,angle,0,0,1,Math.hypot(dx,dy)/70)} fill={back?far:cream}>
   <g transform={`translate(${x} ${y}) scale(${low?.86:1} 1)`}>
    <path d="M-34 -8 Q-37 22 -28 51 Q-30 62 -19 65 H24 Q36 62 29 49 Q41 15 33 -8Z"/>
    <g transform={`translate(0 58) rotate(${-angle})`} fill={back?far:shade}>
     <path d="M-28 -7 Q-34 6 -22 9 Q3 15 27 9 Q40 6 28 -7 Q2 -1 -28 -7"/>
    </g>
   </g>
  </g>
 }
 return <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 480" width="100%" height="100%" fill={cream}>
 <g transform={`translate(${low?30:100} ${(low?255:25)+bob})`}>
  <g {...part("tail",low?181:168,low?90:362,sway)}>
   <clipPath id={prefix+"mask"}><path d={tail}/></clipPath>
   <g clipPath={`url(#${prefix}mask)`}>
    <path d={tail} fill="#CFC4E8"/>
    <path fill="#BDAECD" d={low?"M0 142 Q130 136 201 92 V152 H0":"M0 405 Q130 402 190 357 V430 H0"}/>
    {spots.map(([cx,cy,r],i)=><circle key={i} {...{cx,cy,r}} fill="#8E2434"/>)}
   </g>
  </g>
  <g {...part("leg-back",low?255:290,low?96:340)}>
   {low?leg("hind-far",260,96,63,-1,true):leg("hind-far",290,337,75,-1,true)}
   {low&&leg("fore-far",411,103,62,1,true)}
  </g>
  {!low&&<g {...part("arm-far",300,210,-38*reaction)} fill={far}><path d="M282 193 Q323 193 343 289 Q350 324 329 310 Q307 323 293 285Z"/></g>}
  <g {...part("body",low?280:243,low?90:345)}>
   <path fill={shade} d={low?"M159 39 Q269 -27 421 32 L441 142 Q331 162 170 125 Q137 81 159 39":"M151 319 Q177 272 199 120 L320 134 C314 224 380 378 180 399 Q143 356 151 319"}/>
   <path d={low?"M161 39 Q250 -28 409 17 L429 125 Q310 139 160 110 Q141 77 161 39":"M151 318 C146 236 196 177 184 114 L319 128 C316 200 360 311 289 350 Q228 385 163 356 Q152 345 151 318"}/>
   {!low&&<path fill={shade} d="M222 150 Q270 181 322 190 L320 144Z"/>}
  </g>
  <g {...part("leg-front",low?205:211,low?104:356)}>
   {low?leg("hind-near",208,107,64,1):leg("hind-near",211,352,76,1)}
  </g>
  {low? <g {...part("arm",330,112)}>{leg("fore-near",329,109,70,-1)}</g>:
   <g {...part("arm",215,226,-49*reaction+(walk?16*Math.sin(phase):0))}>
    <path fill={shade} d="M188 226 Q177 278 198 318 Q206 334 221 323 Q245 326 241 293 Q238 251 247 226Z"/>
    <path d="M188 217 Q184 255 201 309 Q206 324 219 314 Q238 321 235 296 Q232 252 244 222 L234 210Z"/>
   </g>}
  <g transform={low?"translate(337 2) scale(.91 .84)":"translate(174 0)"}>
   <g {...part("head",77,145,-3*reaction)}>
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
   </g>
  </g>
 </g></svg>
}
export function Aguan({pose,action,prefix}){
 const frame=useCurrentFrame(),{fps}=useVideoConfig();
 return <Rig {...{pose,action,prefix}} t={frame/fps}/>;
}


