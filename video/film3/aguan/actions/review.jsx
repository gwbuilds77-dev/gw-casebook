import React from 'react';
import {registerRoot,Composition,Sequence,AbsoluteFill} from 'remotion';
import {catalog,AguanAction} from './Actions';
function Review(){
 return <AbsoluteFill style={{background:'#FAF5E9'}}>{catalog.map(([name,title],i)=>
 <Sequence key={name} from={i*180} durationInFrames={180}>
 <div style={{position:'absolute',left:64,top:37,font:'bold 24px Microsoft JhengHei',color:'#316978'}}>
 <span style={{color:'#BD3928'}}>{String(i+1).padStart(2,'0')}　</span>{title}</div>
 <div style={{position:'absolute',left:160,width:960,top:78,height:600}}><AguanAction name={name}/></div>
 <div style={{position:'absolute',right:52,top:40,color:'#73695E',font:'20px Consolas'}}>GW CASEBOOK　/　{name}</div>
 </Sequence>)}</AbsoluteFill>
}
registerRoot(()=> <Composition id="Actions" component={Review} durationInFrames={2160} fps={60} width={1280} height={720}/>)
