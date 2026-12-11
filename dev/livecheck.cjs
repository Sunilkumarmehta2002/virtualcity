// Live sanity check: boot the published page, confirm the build's objects exist,
// take a walking-level shot of the plaza edging.
// Usage: node livecheck.cjs <label>
const p = require('puppeteer-core'), path = require('path');
const label = process.argv[2] || 'live';
const OUT = path.join(__dirname, 'out');
(async () => {
  const b = await p.launch({ headless: true, executablePath: '/usr/bin/google-chrome',
    args: ['--no-sandbox', '--enable-unsafe-swiftshader', '--use-gl=angle', '--use-angle=swiftshader'] });
  const pg = await b.newPage(), errs = [];
  pg.on('pageerror', e => errs.push(e.message));
  await pg.setViewport({ width: 1000, height: 640 });
  await pg.goto('https://sunilkumarmehta2002.github.io/virtualcity/?t=' + Date.now(), { waitUntil: 'domcontentloaded' });
  await pg.waitForSelector('#enterCity', { timeout: 90000 });
  await pg.click('#enterCity');
  await pg.waitForFunction(() => window.__vc?.scene, { timeout: 90000 });
  await pg.click('#walkBtn');
  const names = await pg.evaluate(() => { const out = []; window.__vc.scene.traverse(o => { if (o.name) out.push(o.name); }); return out; });
  await pg.evaluate(() => Object.assign(__vc.walk, { x: 26.2, z: 0, yaw: Math.atan2(0, -1), pitch: -0.42 }));
  await new Promise(r => setTimeout(r, 900));
  await pg.screenshot({ path: `${OUT}/${label}-along.png` });
  console.log('errors', JSON.stringify(errs));
  console.log('hasEdging', names.includes('Plaza edge stone edging'), 'objects', names.length);
  await b.close();
})();
