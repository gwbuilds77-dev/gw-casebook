const fs=require('fs'),{createCanvas,loadImage}=require('@napi-rs/canvas');
(async()=>{
const canvas=createCanvas(1440,532),c=canvas.getContext('2d');
c.fillStyle='#FAF5E9';c.fillRect(0,0,1440,532);
for(const [i,name] of ['lens','point','phone'].entries()){
 const svg=fs.readFileSync('svg/'+name+'.svg','utf8'),im=await loadImage(Buffer.from(svg));
 const lines=[...svg.matchAll(/data-bone="26" data-ends="([^"]+)"/g)].slice(-2);
 const [x,y,u,v]=lines[0][1].split(' ').map(Number),[,,X,Y]=lines[1][1].split(' ').map(Number);
 c.save();c.translate(i*480,0);c.beginPath();c.rect(0,0,480,532);c.clip();
 c.translate(i===2?-145:-46,0);c.drawImage(im,0,0);
 c.strokeStyle='#316978';c.lineWidth=1.5;c.setLineDash([4,5]);c.beginPath();c.arc(x,y,52,0,Math.PI*2);c.stroke();c.setLineDash([]);
 c.strokeStyle='#BD3928';c.lineWidth=4;c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.lineTo(X,Y);c.stroke();
 for(let [a,b] of [[x,y],[u,v],[X,Y]]){c.beginPath();c.arc(a,b,6,0,Math.PI*2);c.fillStyle='#FFFCF4';c.fill();c.stroke()}
 c.restore();c.fillStyle='#316978';c.font='bold 18px Arial';c.fillText(name.toUpperCase()+'     /     26 + 26',i*480+28,504);
}
fs.writeFileSync('joints.png',canvas.toBuffer('image/png'));
})();

