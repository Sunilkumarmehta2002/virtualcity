// Main-view screenshots (entry camera, no walking) at desktop and phone sizes.
// node mainviews.cjs [live|file.html] [sky...]
const p = require('puppeteer-core'), fs = require('fs'), path = require('path');
const [src = 'live', ...skies] = process.argv.slice(2);
const OUT = path.join(__dirname, 'out'); fs.mkdirSync(OUT, { recursive: true });
const vps = [[1280, 800, 'desktop'], [390, 844, 'portrait']];
(async () => {
  const b = await p.launch({ headless: true, executablePath: '/usr/bin/google-chrome',
    args: ['--no-sandbox', '--enable-unsafe-swiftshader', '--use-gl=angle', '--use-angle=swiftshader'] });
  for (const [w, h, name] of vps) {
    const pg = await b.newPage(), errs = [];
    pg.on('pageerror', e => errs.push(e.message));
    await pg.setViewport({ width: w, height: h });
    if (src !== 'live') {
      const body = fs.readFileSync(src, 'utf8');
      await pg.setRequestInterception(true);
      pg.on('request', r => r.isNavigationRequest() ? r.respond({ status: 200, contentType: 'text/html', body }) : r.continue());
    }
    await pg.goto('https://sunilkumarmehta2002.github.io/virtualcity/?t=' + name + Date.now(), { waitUntil: 'domcontentloaded' });
    await pg.waitForSelector('#enterCity', { timeout: 90000 });
    await pg.click('#enterCity');
    await pg.waitForFunction(() => { const b = document.getElementById('enterCity'); return b && !b.disabled; }, { timeout: 120000 });
    await pg.waitForFunction(() => window.__vc?.scene, { timeout: 90000 });
    for (const sky of (skies.length ? skies : ['day'])) {
      await pg.click(`[data-sky=${sky}]`);
      await new Promise(r => setTimeout(r, 900));
      await pg.screenshot({ path: `${OUT}/main-${name}-${sky}.png` });
    }
    console.log(name, 'errors', JSON.stringify(errs));
    await pg.close();
  }
  await b.close();
})();
