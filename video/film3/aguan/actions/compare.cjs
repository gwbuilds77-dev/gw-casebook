const {execFileSync}=require('child_process'),fs=require('fs'),{createCanvas,loadImage}=require('@napi-rs/canvas');
const ff=__dirname+'/../../../../node_modules/@ffmpeg-installer/win32-x64/ffmpeg.exe';
(async()=>{
const can=createCanvas(1200,930),c=can.getContext('2d');
c.fillStyle='#FAF5E9';c.fillRect(0,0,1200,930);
for(const version of [1,2]){
 const data=execFileSync(ff,['-hide_banner','-loglevel','error','-i',version===1?'review-v2.mp4':'review.mp4','-vf',"select='eq(n,435)+eq(n,654)+eq(n,1692)',crop=960:600:160:78,scale=480:300,tile=1x3",'-frames:v','1','-f','image2pipe','-vcodec','png','-']);
 const im=await loadImage(data);
 for(let i=0;i<3;i++){
  const x=120+(version-1)*532;
  c.drawImage(im,0,i*300,480,300,x,30+300*i,480,300);
 }
 c.font='bold 19px Arial';c.fillStyle=version===1?'#877C70':'#316978';
 c.fillText(version===1?'V2   /   BEFORE':'V3   /   B2',260+(version-1)*532,29);
}
c.font='bold 18px Arial';c.fillStyle='#AE3525';
['03   LENS','04   POINT','10   PHONE'].forEach((s,i)=>c.fillText(s,20,184+300*i));
c.fillStyle='#DFD6C5';for(let y of [331,631])c.fillRect(20,y,1160,1);
fs.writeFileSync('compare.png',can.toBuffer('image/png'));
})();

