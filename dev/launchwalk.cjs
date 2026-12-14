// Live launch smoke test: all house styles, Sky Mandir buttons, and protected niches.
// node launchwalk.cjs [street|darshan|stairs|direct] [desktop|portrait]
const p=require('puppeteer-core'),fs=require('fs');
const [flow='street',device='desktop']=process.argv.slice(2);
const pause=ms=>new Promise(r=>setTimeout(r,ms));
const url='https://sunilkumarmehta2002.github.io/virtualcity/';
fs.mkdirSync('out',{recursive:true});
(async()=>{
 const b=await p.launch({headless:true,executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader']});
 const errors=[],failed=[];
 try{
  const pg=await b.newPage();
  pg.on('pageerror',e=>errors.push(e.message));
  pg.on('requestfailed',r=>failed.push(new URL(r.url()).hostname+':'+r.failure()?.errorText));
  await pg.setViewport(device==='portrait'?{width:390,height:844,isMobile:true,hasTouch:true}:{width:1000,height:640});
  const click=selector=>device==='portrait'?pg.tap(selector):pg.click(selector);
  const shot=(name)=>pg.screenshot({path:`out/launch-${flow}-${device}-${name}.png`});
  await pg.goto(url+'?launch='+Date.now(),{waitUntil:'domcontentloaded',timeout:20000});
  const entry=flow==='direct'?'#enterMandir':'#enterCity';
  await pg.waitForSelector(entry,{visible:true,timeout:25000});
  await pause(3500);
  await click(entry);
  await pg.waitForFunction(()=>!!window.__vc?.scene,{timeout:45000});
  if(flow==='street'){
   await click('#walkBtn'); await click('[data-sky=day]');
   const houses=await pg.evaluate(()=>{const rows=[];__vc.scene.traverse(o=>{if(o.userData.house)rows.push({...o.userData.house,x:o.position.x,z:o.position.z,yaw:o.rotation.y});}); return rows;});
   console.log('house inventory',JSON.stringify(houses));
   if(new Set(houses.map(h=>h.type)).size!==6)throw Error('Six house styles not found');
   for(let i=0;i<6;i++){
    const h=houses.find(o=>o.index===i), side=6.3;
    const v={x:h.x+side*Math.sin(h.yaw),z:h.z+side*Math.cos(h.yaw),yaw:h.yaw,pitch:0.15};
    await pg.evaluate(v=>Object.assign(__vc.walk,v),v); await pause(700);
    await shot(String(i+1));
   }
   await pg.evaluate(()=>{Object.assign(__vc.walk,{x:0,z:5,yaw:0,pitch:0}); document.activeElement?.blur();document.querySelector('canvas[tabindex]')?.focus()});
   if(device==='desktop'){
    await pg.keyboard.down('w'); try{await pg.waitForFunction(()=>__vc.walk.z<4.4,{timeout:9500});} finally{await pg.keyboard.up('w');}
   }
  } else {
   if(flow==='darshan'||flow==='stairs'){
    await click('#galBtn'); await pg.waitForSelector('#skyGuide',{visible:true,timeout:12000}); await shot('scenic');
    await click('#skyWalk'); await pg.waitForFunction(()=>__vc.walk.approach&&!__vc.walk.skyScenic,{timeout:8000}); await shot('stairs');
    if(flow==='stairs'){
     if(device!=='desktop') throw Error('Use desktop for the keyboard stair test');
     await pg.evaluate(()=>{document.activeElement?.blur();document.querySelector('canvas[tabindex]')?.focus()});
     await pg.keyboard.down('w');
     try{await pg.waitForFunction(()=>__vc.walk.hall,{timeout:48000});}
     finally{await pg.keyboard.up('w');}
    } else await click('#skyDirect');
   }
   await pg.waitForFunction(()=>document.body.classList.contains('in-gallery')&&__vc.walk.hall,{timeout:15000});
   const statues=await pg.evaluate(()=>Array.from(document.querySelector('#gallerySelect').options).map(o=>o.value));
   for(const id of ['ganesh','shiv','ram','krishna','durga','kali']) if(!statues.includes(id))throw Error('Missing protected niche '+id);
   await shot('hall');
   for(const id of ['ganesh','shiv','ram','krishna','durga','kali']){
    await pg.select('#gallerySelect',id);
    await pg.waitForFunction(()=>!/^Loading/i.test(document.getElementById('galleryStatus').textContent),{timeout:8500}).catch(()=>{});
    const status=await pg.$eval('#galleryStatus',o=>o.textContent);
    console.log('niche',id,status);
    if(!/CC0|CC BY/i.test(status)) throw Error('Protected niche did not finish loading: '+id);
    if(['ram','durga','kali'].includes(id)) await shot(id);
   }
   await click('#galleryExit'); await pg.waitForFunction(()=>!document.body.classList.contains('in-gallery')&&!__vc.walk.hall,{timeout:8000});
  }
 } finally {
  console.log('page errors',JSON.stringify(errors),'failed requests',JSON.stringify(failed));
  await b.close();
 }
 if(errors.length)process.exitCode=2;
})().catch(e=>{console.error(e);process.exitCode=1;});
