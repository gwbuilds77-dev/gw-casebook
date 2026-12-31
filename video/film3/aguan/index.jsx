import React from 'react';
import {registerRoot,Composition,AbsoluteFill,Sequence,useCurrentFrame} from 'remotion';
import {Aguan} from './Aguan';
function Shot({action}){
 const f=useCurrentFrame(),ground=action==='walk';
 return <AbsoluteFill style={{background:'#FAF5E9'}}>
 <div style={{position:'absolute',left:ground?-24+3.6*f:190,top:0,width:900,height:720}}>
 <svg width="900" height="720" style={{position:'absolute'}}><ellipse cx={ground?430:490} cy={ground?650:676} rx={ground?365:270} ry="22" fill="#EFE4CF"/></svg>
 <div style={{position:'absolute',inset:0}}><Aguan pose={ground?'ground':'standing'} action={action}/></div>
 </div></AbsoluteFill>
}
function Reel(){return <>{['idle','walk','surprise'].map((action,i)=><Sequence key={action} from={120*i} durationInFrames={120}><Shot action={action}/></Sequence>)}</>}
registerRoot(()=> <Composition id="Aguan" component={Reel} durationInFrames={360} width={1280} height={720} fps={60}/>);
