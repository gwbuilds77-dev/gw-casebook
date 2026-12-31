const fs=require('fs'),React=require('react'),{renderToStaticMarkup}=require('react-dom/server');
const {spawn}=require('child_process'),{once}=require('events');
const {createCanvas,loadImage}=require('@napi-rs/canvas');
require.extensions['.jsx']=(m,file)=>m._compile(require('esbuild').transformSync(fs.readFileSync(file,'utf8'),{loader:'jsx',format:'cjs'}).code,file);
const {Rig}=require('../Aguan.jsx');
const ff=__dirname+'/../../../../node_modules/@ffmpeg-installer/win32-x64/ffmpeg.exe';
async function preview(front){
 const canvas=createCanvas(front?960:1280,720),ctx=canvas.getContext('2d');
 const ffmpeg=spawn(ff,['-y','-loglevel','error','-f','rawvideo','-pix_fmt','rgba','-s',canvas.width+'x720','-r','60','-i','-','-vcodec','libx264','-threads','2','-preset','veryfast','-crf','14','-pix_fmt','yuv420p',front?'../front-v3b2.mp4':'../reel-v3b2.mp4'],{stdio:['pipe','inherit','inherit'],windowsHide:true});
 const proof=createCanvas(900,front?288:432),pc=proof.getContext('2d');
 const list=front?['idle','surprise']:['idle','walk','surprise'];
 for(let i=0;i<list.length;i++){
  const action=list[i],walk=action==='walk',pose=front?'front':walk?'ground':'standing';
  for(let f=0;f<120;f++){
   const source=renderToStaticMarkup(React.createElement(Rig,{pose,action,t:f/60})).replace('width="100%" height="100%"','width="900" height="720"');
   const im=await loadImage(Buffer.from(source));
   const x=front?30:walk?-24+3.6*f:190;
   if(front&&i===0&&f===0){const c=createCanvas(900,720);c.getContext('2d').drawImage(im,0,0);fs.writeFileSync('../front-transparent.png',c.toBuffer('image/png'))}
   ctx.fillStyle='#FAF5E9';ctx.fillRect(0,0,canvas.width,720);
   ctx.fillStyle='#EFE4CF';ctx.beginPath();ctx.ellipse(x+(walk?430:front?450:490),walk?656:675,walk?365:front?114:270,21,0,0,2*Math.PI);ctx.fill();
   ctx.drawImage(im,x,0);
   if(f===0||f===12||f===27||f===72||f===98){
    pc.drawImage(im,0,0,900,720,[0,12,27,72,98].indexOf(f)*180,i*144,180,144);
   }
   if(!ffmpeg.stdin.write(Buffer.from(ctx.getImageData(0,0,canvas.width,720).data)))await once(ffmpeg.stdin,'drain');
  }
 }
 ffmpeg.stdin.end();if((await once(ffmpeg,'close'))[0])throw Error('encode');
 fs.writeFileSync(front?'front-tests.png':'base-tests.png',proof.toBuffer('image/png'));
}
preview(true).then(()=>preview(false));
