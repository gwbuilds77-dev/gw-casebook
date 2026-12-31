const fs=require('fs'),React=require('react'),{renderToStaticMarkup}=require('react-dom/server');
const {spawn,execFileSync}=require('child_process'),{once}=require('events');
const {createCanvas,loadImage}=require('@napi-rs/canvas');
require.extensions['.jsx']=(m,file)=>m._compile(require('esbuild').transformSync(fs.readFileSync(file,'utf8'),{loader:'jsx',format:'cjs'}).code,file);
const {ActionFrame,catalog}=require('./Actions.jsx');
const ff=__dirname+'/../../../../node_modules/@ffmpeg-installer/win32-x64/ffmpeg.exe';
process.chdir(__dirname);
fs.mkdirSync('apng',{recursive:true});
(async()=>{
 const ctx=createCanvas(768,480).getContext('2d');
 for(const [name] of catalog){
  const file='apng/'+name+'.png';
  const enc=spawn(ff,['-y','-loglevel','error','-f','rawvideo','-pix_fmt','rgba','-s','768x480','-r','30','-i','-','-c:v','apng','-compression_level','4','-plays','0','-f','apng',file],{stdio:['pipe','inherit','inherit'],windowsHide:true});
  const done=once(enc,'close');
  for(let f=0;f<90;f++){
   const svg=renderToStaticMarkup(React.createElement(ActionFrame,{name,t:f/30})).replace('width="100%" height="100%"','width="768" height="480"');
   ctx.clearRect(0,0,768,480);ctx.drawImage(await loadImage(Buffer.from(svg)),0,0);
   const bytes=Buffer.from(ctx.getImageData(0,0,768,480).data);
   if(bytes[3]!==0)throw Error('opaque corner');
   if(!enc.stdin.write(bytes))await once(enc.stdin,'drain');
  }
  enc.stdin.end();if((await done)[0])throw Error(name);
  const b=fs.readFileSync(file);
  if(b.readUInt32BE(b.indexOf('acTL')+4)!==90||b[25]!==6)throw Error(name+' metadata');
  execFileSync(ff,['-loglevel','error','-i',file,'-frames:v','90','-f','null','-']);
  console.log(name,b.length);
 }
})();
