const fs=require('fs'),React=require('react'),{renderToStaticMarkup}=require('react-dom/server');
fs.writeFileSync('build.cjs',require('esbuild').transformSync(fs.readFileSync('Aguan.jsx','utf8'),{loader:'jsx',format:'cjs'}).code);
const {Rig}=require('./build.cjs');
for(const pose of ['standing','ground','front']){
 const svg=renderToStaticMarkup(React.createElement(Rig,{pose})).replace('width="100%" height="100%"','width="600" height="480"');
 fs.writeFileSync(pose+'.svg',svg);
}

