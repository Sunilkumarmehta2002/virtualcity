// VirtualCity test harness. Usage:
//   node harness.cjs <mode> <html-file> [label]
// modes: shots (portrait + desktop screenshots), bench (software frame time), walk (keyboard walk + position), live (load the real Pages URL)
// The HTML file is served in place of the live page via request interception, so no deploy is needed.
// Screenshots go to ./out/<label>-*.png. Needs: npm i puppeteer-core, and Chrome at /usr/bin/google-chrome.
const fs = require('fs'), path = require('path'), p = require('puppeteer-core');
const [mode, file, label = 'test'] = process.argv.slice(2);
const URL = 'https://sunilkumarmehta2002.github.io/virtualcity/';
const OUT = path.join(__dirname, 'out'); fs.mkdirSync(OUT, { recursive: true });
const sleep = ms => new Promise(r => setTimeout(r, ms));
const args = ['--no-sandbox', '--enable-unsafe-swiftshader', '--use-gl=angle', '--use-angle=swiftshader'];
async function open(viewport, html) {
  const b = await p.launch({ headless: true, executablePath: '/usr/bin/google-chrome', args });
  const pg = await b.newPage(), errs = [];
  pg.on('pageerror', e => errs.push(e.message));
  await pg.setViewport(viewport);
  if (html) {
    const body = fs.readFileSync(html, 'utf8');
    await pg.setRequestInterception(true);
    pg.on('request', r => r.isNavigationRequest() ? r.respond({ status: 200, contentType: 'text/html', body }) : r.continue());
  }
  await pg.goto(URL + '?t=' + label, { waitUntil: 'domcontentloaded' });
  await pg.waitForSelector('#enterCity', { timeout: 60000 });
  await pg.click('#enterCity');
  await pg.waitForFunction(() => window.__vc?.scene, { timeout: 60000 });
  await pg.click('[data-sky=day]');
  return { b, pg, errs };
}
const PORTRAIT = { width: 390, height: 844, isMobile: true, hasTouch: true }, DESKTOP = { width: 1280, height: 800 };
const SPOTS = { terrain: [32, 8, -Math.PI / 2, 0], bridge: [-20.8, 12, Math.PI / 2, -0.08], street: null };
(async () => {
  if (mode === 'shots') {
    for (const [name, vp] of [['portrait', PORTRAIT], ['desktop', DESKTOP]]) {
      const { b, pg, errs } = await open(vp, file);
      try {
        await sleep(1000); await pg.screenshot({ path: `${OUT}/${label}-${name}-overview.png` });
        await pg.click('#walkBtn');
        for (const k of ['terrain', 'bridge']) {
          const [x, z, yaw, pitch] = SPOTS[k];
          await pg.evaluate(v => Object.assign(__vc.walk, v), { x, z, yaw, pitch });
          await sleep(800); await pg.screenshot({ path: `${OUT}/${label}-${name}-${k}.png` });
        }
        console.log(name, 'errors', JSON.stringify(errs));
      } finally { b.process().kill('SIGTERM'); }
    }
  } else if (mode === 'bench') {
    const { b, pg } = await open(PORTRAIT, file);
    try {
      await pg.click('#walkBtn');
      await pg.evaluate(() => Object.assign(__vc.walk, { x: -20.8, z: 12, yaw: Math.PI / 2, pitch: -0.08 }));
      const res = await pg.evaluate(() => new Promise(resolve => { let t = [], last; (function f(ts) { if (last) t.push(ts - last); last = ts; if (t.length < 30) requestAnimationFrame(f); else { t.sort((a, b) => a - b); let n = 0, tris = 0; __vc.scene.traverse(o => { if (o.isMesh) { n++; tris += (o.geometry.index?.count || o.geometry.attributes.position.count) / 3 * (o.isInstancedMesh ? o.count : 1); } }); resolve({ median: t[15], p90: t[27], meshes: n, tris }); } })(0); requestAnimationFrame(function g() {}); }));
      console.log(label, JSON.stringify(res), '(software render, NOT phone FPS)');
    } finally { b.process().kill('SIGTERM'); }
  } else if (mode === 'walk') {
    const { b, pg, errs } = await open(DESKTOP, file);
    try {
      await pg.click('#walkBtn'); const res = [];
      for (const [x, z, yaw] of [[-20.8, 12, Math.PI / 2], [32, 8, -Math.PI / 2], [0, -10, 0], [-5, 5, Math.PI]]) {
        await pg.evaluate(v => Object.assign(__vc.walk, v), { x, z, yaw, pitch: 0 });
        await pg.keyboard.down('KeyW'); await sleep(2500); await pg.keyboard.up('KeyW');
        res.push(await pg.evaluate(() => ({ x: +__vc.walk.x.toFixed(2), z: +__vc.walk.z.toFixed(2) })));
      }
      console.log(label, JSON.stringify({ res, errs }));
    } finally { b.process().kill('SIGTERM'); }
  } else if (mode === 'live') {
    const b = await p.launch({ headless: true, executablePath: '/usr/bin/google-chrome', args });
    const pg = await b.newPage(), errs = [];
    pg.on('pageerror', e => errs.push(e.message)); pg.on('requestfailed', r => errs.push('FAIL ' + r.url()));
    await pg.setViewport(PORTRAIT);
    try {
      await pg.goto(URL, { waitUntil: 'domcontentloaded' }); await pg.waitForSelector('#enterCity', { timeout: 60000 });
      await sleep(4000); await pg.click('#enterCity'); await sleep(15000);
      await pg.click('#walkBtn').catch(e => errs.push('walk ' + e.message)); await sleep(2000);
      await pg.screenshot({ path: `${OUT}/${label}-live.png` }); console.log('live errors', JSON.stringify(errs));
    } finally { b.process().kill('SIGTERM'); }
  } else { console.log('modes: shots | bench | walk | live'); }
})().catch(e => { console.error(e); process.exit(1); });
