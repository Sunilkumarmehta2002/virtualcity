// Compare early and app-ready touch entry under a cold mobile browser profile.
// node entrycheck.cjs [early|ready] [live|candidate|broken] [city|mandir|calendar]
const p=require('puppeteer-core');
const {performance}=require('perf_hooks');
const [mode='early',target='live',flow='city']=process.argv.slice(2);
const fs=require('fs');
const gate={city:'#enterCity',mandir:'#enterMandir',calendar:'#showPanchang'}[flow];
if(!gate)throw Error('Unknown entry flow');
(async()=>{
 const b=await p.launch({headless:true,executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader']});
 const t=performance.now(), log=(...a)=>console.log(Math.round(performance.now()-t),...a);
 try{
 const pg=await b.newPage();const [vw,vh]=String(process.env.VP||'390x844').split('x').map(Number);
 await pg.setViewport({width:vw,height:vh,deviceScaleFactor:2,isMobile:vw<700,hasTouch:vw<700});
 const cdp=await pg.target().createCDPSession();await cdp.send('Network.enable');await cdp.send('Network.setCacheDisabled',{cacheDisabled:true});
 await cdp.send('Network.emulateNetworkConditions',{offline:false,latency:150,downloadThroughput:209715,uploadThroughput:96000});
 await cdp.send('Emulation.setCPUThrottlingRate',{rate:4});
 if(target!=='live') {
 await pg.setRequestInterception(true);
 pg.on('request',r=>{
  const u=new URL(r.url());
  if(r.isNavigationRequest()&&r.frame()===pg.mainFrame())return r.respond({contentType:'text/html',body:fs.readFileSync('build/index349.html')});
  if(u.hostname==='sunilkumarmehta2002.github.io'&&/^\/virtualcity\/b349-\d+\.txt$/.test(u.pathname))return r.respond({contentType:'text/plain',body:fs.readFileSync('build/'+u.pathname.split('/').pop())});
  if(target==='broken'&&u.hostname==='unpkg.com')return r.abort();
  return r.continue();
 });
 }
 const resources=new Map();
 pg.on('request',r=>{const u=new URL(r.url());if(['script','fetch'].includes(r.resourceType())&&!/b\d+-\d+\.txt$/.test(u.pathname)){const name=u.hostname+u.pathname;resources.set(r,name);log('start',name);}});
 pg.on('requestfinished',r=>{if(resources.has(r)){log('finished',resources.get(r));resources.delete(r);}});
 pg.on('requestfailed',r=>log('failed',new URL(r.url()).hostname,r.failure()?.errorText));
 pg.on('pageerror',e=>log('pageerror',e.message));
 const state=async()=>{
 const {result}=await cdp.send('Runtime.evaluate',{expression:`(()=>({ready:document.readyState,handler:(getEventListeners(document.querySelector('${gate}')).click||[]).length, disabled:document.querySelector('${gate}').disabled, status:document.querySelector('#entryReadiness:not([hidden])')?.textContent, retry:!!document.querySelector('#entryReload:not([hidden])'), gallery:document.body.classList.contains('in-gallery'), calendar:!!document.querySelector('#panchangPage.visible'), gate:!!document.querySelector('#om-gate.hidden'), app:!!document.querySelector('#app-container.visible'), scene:!!window.__vc?.scene, patch:window.__vcPatch||null, recovery:document.querySelector('#graphicsRecovery')?.hidden===false}))()`,includeCommandLineAPI:true,returnByValue:true});return result.value;};
 const tap=async label=>{log(label+' before',JSON.stringify(await state()));await pg.tap(gate);log(label+' after',JSON.stringify(await state()));};
 await pg.goto('https://sunilkumarmehta2002.github.io/virtualcity/?entrycheck='+Date.now(),{waitUntil:'domcontentloaded',timeout:30000});
 await pg.waitForSelector(gate,{visible:true,timeout:30000});
 const first=await state(); log('first visible',JSON.stringify(first));
 if(target!=='live'&&!first.handler&&(!first.disabled||!first.status))throw Error('Gate looks enabled before handler');
 if(target!=='live'&&!(first.patch&&first.patch.applied))throw Error('Loader patch did not apply: '+JSON.stringify(first.patch));
 if(mode==='early')await tap('early tap');
 if(target==='broken'){
  await pg.waitForSelector('#entryReload:not([hidden])',{visible:true,timeout:25000});
  const end=await state();log('recovery',JSON.stringify(end));
  if(!end.disabled||!end.retry||!end.status||end.app)throw Error('Retry did not remain accessible');
  const hit=await pg.evaluate(()=>{const a=document.getElementById('entryReload');const r=a.getBoundingClientRect();const el=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);return {w:Math.round(r.width),h:Math.round(r.height),top:Math.round(r.top),hit:!!el&&(el===a||a.contains(el)),tag:el?.tagName,id:el?.id};});
  log('retry hit test',JSON.stringify(hit));
  if(!hit.hit||hit.h<28||hit.top<0)throw Error('Retry link not tappable: '+JSON.stringify(hit));
  await pg.screenshot({path:`out/entry-recovery-${vw}.png`});return;
 }
 for(let i=0;i<45;i++){
  const s=await state();
  if(s?.scene||s?.app||s?.calendar){log('entry accepted',JSON.stringify(s));break;}
  if(s?.handler&&!s.disabled){if(target!=='live'&&s.status)throw Error('Loading notice did not clear');await tap('ready tap');break;}
  await new Promise(r=>setTimeout(r,1000));
 }
 await pg.waitForFunction(flow=>flow==='calendar'?!!document.querySelector('#panchangPage.visible'):flow==='mandir'?document.body.classList.contains('in-gallery'):!!window.__vc?.scene,{timeout:35000},flow);
 await pg.screenshot({path:`out/entry-${target}-${flow}.png`});
 log('end',JSON.stringify(await state()),'pending',JSON.stringify([...resources.values()]));
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
