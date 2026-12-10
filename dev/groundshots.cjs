// Ground-level screenshots around the plaza edge, for judging near-ground detail
// the way a visitor sees it. The overview shot hides defects like build 329's curb.
// Usage: node groundshots.cjs <html-file> <label> [radius] [skies]
// Writes out/<label>-<sky>-<angle>.png for angles 0, 0.9, 1.8, 2.7, 3.6, 4.5 rad.
// skies is a comma list from day,dusk,night (default day).
// Needs: npm i puppeteer-core, Chrome at /usr/bin/google-chrome.
const p = require('puppeteer-core'), fs = require('fs'), path = require('path');
const [file, label = 'ground', rad = '22.5', skies = 'day'] = process.argv.slice(2);
const OUT = path.join(__dirname, 'out'); fs.mkdirSync(OUT, { recursive: true });
(async () => {
  const b = await p.launch({ headless: true, executablePath: '/usr/bin/google-chrome',
    args: ['--no-sandbox', '--enable-unsafe-swiftshader', '--use-gl=angle', '--use-angle=swiftshader'] });
  const pg = await b.newPage(), errs = [];
  pg.on('pageerror', e => errs.push(e.message));
  await pg.setViewport({ width: 1000, height: 640 });
  const body = fs.readFileSync(file, 'utf8');
  await pg.setRequestInterception(true);
  pg.on('request', r => r.isNavigationRequest() ? r.respond({ status: 200, contentType: 'text/html', body }) : r.continue());
  await pg.goto('https://sunilkumarmehta2002.github.io/virtualcity/?t=' + label, { waitUntil: 'domcontentloaded' });
  await pg.waitForSelector('#enterCity', { timeout: 60000 });
  await pg.click('#enterCity');
  await pg.waitForFunction(() => window.__vc?.scene, { timeout: 60000 });
  await pg.click('#walkBtn');
  const r = parseFloat(rad);
  for (const sky of skies.split(',')) {
    await pg.click(`[data-sky=${sky.trim()}]`);
    for (const a of [0, 0.9, 1.8, 2.7, 3.6, 4.5]) {
      const x = Math.cos(a) * r, z = Math.sin(a) * r;
      // look outward, away from the plaza centre
      await pg.evaluate(v => Object.assign(__vc.walk, v), { x, z, yaw: Math.atan2(-Math.cos(a), -Math.sin(a)), pitch: -0.18 });
      await new Promise(res => setTimeout(res, 900));
      await pg.screenshot({ path: `${OUT}/${label}-${sky.trim()}-${a.toFixed(1)}.png` });
    }
  }
  console.log(label, 'errors', JSON.stringify(errs));
  await b.close();
})();
