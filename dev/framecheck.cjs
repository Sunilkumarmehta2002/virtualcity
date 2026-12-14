// Desktop entry framing candidates: node framecheck.cjs file1.html [file2.html ...]
const p = require('puppeteer-core'), fs = require('fs'), path = require('path');
const files = process.argv.slice(2);
const OUT = path.join(__dirname, 'out');
(async () => {
  const b = await p.launch({ headless: true, executablePath: '/usr/bin/google-chrome',
    args: ['--no-sandbox', '--enable-unsafe-swiftshader', '--use-gl=angle', '--use-angle=swiftshader'] });
  for (const f of files) {
    const pg = await b.newPage(), errs = [];
    pg.on('pageerror', e => errs.push(e.message));
    await pg.setViewport({ width: 1280, height: 800 });
    const body = fs.readFileSync(f, 'utf8');
    await pg.setRequestInterception(true);
    pg.on('request', r => r.isNavigationRequest() ? r.respond({ status: 200, contentType: 'text/html', body }) : r.continue());
    await pg.goto('https://sunilkumarmehta2002.github.io/virtualcity/?t=' + path.basename(f) + Date.now(), { waitUntil: 'domcontentloaded' });
    await pg.waitForSelector('#enterCity', { timeout: 90000 });
    await pg.waitForFunction(() => { const x = document.getElementById('enterCity'); return x && !x.disabled; }, { timeout: 120000 });
    await pg.click('#enterCity');
    await pg.waitForFunction(() => window.__vc?.scene, { timeout: 90000 });
    for (const sky of (process.env.SKIES || 'day').split(',')) {
      await pg.click(`[data-sky=${sky}]`);
      await new Promise(r => setTimeout(r, 900));
      await pg.screenshot({ path: `${OUT}/frame-${path.basename(f, '.html')}-${sky}.png` });
    }
    console.log(path.basename(f), 'errors', JSON.stringify(errs));
    await pg.close();
  }
  await b.close();
})();
