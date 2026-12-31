const {chromium}=require('playwright-core'),assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
 try{
 const p=await browser.newPage({viewport:{width:1200,height:900}});
 await p.goto(require('url').pathToFileURL(__dirname+'/index.html').href);
 await p.waitForFunction(()=>document.querySelector('video').readyState>=2);
 const buttons=p.locator('nav button');
 assert.equal(await buttons.count(),12);
 for(let i=0;i<12;i++){
  await buttons.nth(i).click();
  await p.waitForFunction(i=>{const v=document.querySelector('video');return !v.paused&&!v.seeking&&v.currentTime>=3*i&&v.currentTime<3*i+3&&v.readyState>=2},i,{timeout:4000});
  const name=(await p.locator('code').textContent()).split('"')[1];
  assert.equal(await p.locator('#animated').getAttribute('href'),'apng/'+name+'.png');
  assert.equal(await p.locator('#raw').getAttribute('href'),'svg/'+name+'.svg');
  assert(require('fs').existsSync(__dirname+'/svg/'+name+'.svg'));
 }
 await p.waitForTimeout(3300);
 const state=await p.locator('video').evaluate(v=>[v.duration,v.currentTime,v.paused]);
 assert(state[0]===36&&state[1]>=33&&state[1]<35&&!state[2]);
 console.log('PASS all 12 jumps, SVG links and loop',state);
 }finally{await browser.close()}
})();
