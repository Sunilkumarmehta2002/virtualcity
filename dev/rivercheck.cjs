// Run from dev/. node rivercheck.cjs base|candidate|live [portrait]
const fs = require('fs');
const p = require('puppeteer-core');
const { performance } = require('perf_hooks');
const [mode='candidate', shape='desktop'] = process.argv.slice(2);
if (!['base','candidate','live'].includes(mode)) throw Error('Unknown mode');
const viewport = shape==='portrait' ? {width:390,height:844,isMobile:true,hasTouch:true} : {width:1000,height:640};
const delay = n => new Promise(resolve => setTimeout(resolve,n));
(async () => {
  const browser = await p.launch({executablePath:'/usr/bin/google-chrome',headless:true,args:['--no-sandbox','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader']});
  try {
    const page = await browser.newPage(), errors=[], parts=new Map();
    await page.setViewport(viewport);
    page.on('pageerror', e=>errors.push(e.message));
    page.on('console', m=>{if(m.type()==='error' && /shader|webgl/i.test(m.text())) errors.push(m.text());});
    page.on('response', r=>{if(/\/b\d+-\d+\.txt$/.test(new URL(r.url()).pathname)) parts.set(new URL(r.url()).pathname.split('/').pop(),r.status());});
    if(mode!=='live') {
      await page.setRequestInterception(true);
      page.on('request', r=>{
        const key=new URL(r.url()).pathname.split('/').pop();
        if(r.isNavigationRequest() && r.frame()===page.mainFrame()) return r.respond({contentType:'text/html',body:fs.readFileSync(mode==='base'?'loader344.html':'build/index348.html')});
        if(/^b(344|348)-\d+\.txt$/.test(key)) return r.respond({contentType:'text/plain',body:fs.readFileSync(key.startsWith('b348-')?'build/'+key:'../'+key)});
        return r.continue();
      });
    }
    await page.goto('https://sunilkumarmehta2002.github.io/virtualcity/?river='+Date.now(),{waitUntil:'domcontentloaded'});
    await page.waitForSelector('#enterCity',{timeout:25000});
    await delay(3500);
    const start=performance.now();
    await page.click('#enterCity');
    await page.waitForFunction(()=>!!window.__vc?.scene,{timeout:40000}).catch(e=>{console.error(JSON.stringify(errors),JSON.stringify([...parts]));throw e;});
    console.log('scene after Enter ms', Math.round(performance.now()-start), 'chunks', parts.size);
    if(parts.size!==20 || [...parts.values()].some(x=>x!==200) || (mode!=='base'&&!parts.has('b348-2.txt'))) throw Error('Unexpected loader parts: '+JSON.stringify([...parts]));
    await page.click('#walkBtn');
    await page.click('[data-sky=day]');
    const views=[['bank',-20,-23,0.95,0.20],['bridge',-22.9,-10,0.19,0.10]];
    for(const [label,x,z,yaw,pitch] of views){
      await page.evaluate(v=>Object.assign(__vc.walk,v),{x,z,yaw,pitch});
      await delay(1400);
      await page.screenshot({path:`out/river-${mode}-${shape}-${label}.png`});
    }
    await page.evaluate(()=>Object.assign(__vc.walk,{x:-19.6,z:-9,yaw:Math.PI/2,pitch:0}));
    await page.evaluate(()=>{const el=document.querySelector('canvas[tabindex]'); (el || document.activeElement)?.blur(); el?.focus();});
    await page.keyboard.down('w');
    try { await page.waitForFunction(()=>__vc.walk.x < -24,{timeout:14000}); } finally { await page.keyboard.up('w'); }
    const state=await page.evaluate(()=>({x:__vc.walk.x,z:__vc.walk.z,landmark:!!__vc.scene.getObjectByName('Dream hill, waterfall and river')}));
    console.log('bridge walk and landmark',JSON.stringify(state),'errors',JSON.stringify(errors));
    if(!state.landmark || state.x>-24 || errors.length) throw Error('Walking or rendering check failed');
  } finally {await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
