// Matched frame for the grass decision: same camera, same sky, same settle for both builds.
// Usage: node grassshot.cjs <live|file.html> <label> <x> <z> <yaw> <pitch> [sky] [settleMs]
const p = require('puppeteer-core'), fs = require('fs'), path = require('path');
const [file, label='grass', x='26.2', z='0', yaw='0', pitch='-0.42', sky='day', settleMs='8000'] = process.argv.slice(2);
const OUT = path.join(__dirname,'out'); fs.mkdirSync(OUT,{recursive:true});
(async()=>{
  const b = await p.launch({headless:true, executablePath:'/usr/bin/google-chrome',
    args:['--no-sandbox','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader']});
  const pg = await b.newPage(), errs=[], ext=[];
  pg.on('pageerror', e=>errs.push(e.message));
  pg.on('response', r=>{ const u=r.url(); if(/polyhaven/.test(u)) ext.push(u.split('/').pop()+':'+r.status()); });
  await pg.setViewport({width:1000,height:640});
  if(file!=='live'){
    const body = fs.readFileSync(file,'utf8');
    await pg.setRequestInterception(true);
    pg.on('request', r=> r.isNavigationRequest()? r.respond({status:200,contentType:'text/html',body}) : r.continue());
  }
  await pg.goto('https://sunilkumarmehta2002.github.io/virtualcity/?t='+label+Date.now(), {waitUntil:'domcontentloaded'});
  await pg.waitForSelector('#enterCity',{timeout:90000});
  await pg.click('#enterCity');
  await pg.waitForFunction(()=>window.__vc?.scene,{timeout:90000});
  await pg.click('#walkBtn');
  await pg.click(`[data-sky=${sky}]`);
  await new Promise(r=>setTimeout(r,600));
  await pg.evaluate(v=>Object.assign(__vc.walk,v), {x:+x,z:+z,yaw:+yaw,pitch:+pitch});
  await new Promise(r=>setTimeout(r,+settleMs));
  const probe = await pg.evaluate(()=>{
    let ring=null;
    __vc.scene.traverse(o=>{
      const g=o.geometry;
      if(!ring && o.isMesh && g && g.type==='RingGeometry' && Math.abs((g.parameters&&g.parameters.innerRadius!==undefined?g.parameters.innerRadius:-1)-26)<0.01){
        const m=o.material;
        ring={col:'#'+m.color.getHexString(), map:!!m.map,
          rep:m.map?[m.map.repeat.x,m.map.repeat.y]:null,
          px:(m.map&&m.map.image)?[m.map.image.width,m.map.image.height]:null,
          aniso:m.map?m.map.anisotropy:null,
          src:(m.map&&typeof m.map.image.src==='string')?m.map.image.src.slice(0,34):null};
      }
    });
    return ring;
  });
  await pg.screenshot({path:`${OUT}/${label}.png`});
  console.log(label,'errors',JSON.stringify(errs),'ext',JSON.stringify(ext),'ring',JSON.stringify(probe));
  await b.close();
})();
