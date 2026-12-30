import React from "react";
import {Composition, registerRoot, AbsoluteFill, Sequence} from "remotion";
import {Aguan} from "./Aguan";
function Front(){
 return <AbsoluteFill style={{background:"#FAF5E9"}}>
 <div style={{position:"absolute",left:369,top:654,width:222,height:42,borderRadius:"50%",background:"#EFE4CF"}}/>
 {["idle","surprise"].map((action,i)=><Sequence key={action} from={120*i} durationInFrames={120}><Aguan pose="front" action={action}/></Sequence>)}
 </AbsoluteFill>
}
registerRoot(()=> <Composition id="Front" component={Front} width={960} height={720} durationInFrames={240} fps={60}/>);
