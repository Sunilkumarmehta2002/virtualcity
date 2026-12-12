// Boot the published page with a long timeout and report where it gets to.
const p = require('puppeteer-core'), path = require('path');
(async () => {
  const b = await p.launch({ headless: true, executablePath: '/usr/bin/google-chrome',
    args: ['--no-sandbox', '--enable-unsafe-swiftshader', '--use-gl=angle', '--use-angle=swiftshader'] });
  const pg = await b.newPage(), errs = [];
  pg.on('pageerror', e => errs.push(e.message));
  pg.on('requestfailed', r => errs.push('reqfail ' + r.url().slice(-20) + ' ' + (r.failure() && r.failure().errorText)));
  await pg.setViewport({ width: 1000, height: 640 });
  const t0 = Date.now();
  await pg.goto('https://sunilkumarmehta2002.github.io/virtualcity/?t=' + Date.now(), { waitUntil: 'domcontentloaded' });
  let enter = false, scene = false;
  try { await pg.waitForSelector('#enterCity', { timeout: 120000 }); enter = true; } catch (e) { errs.push('no enterCity'); }
  if (enter) {
    await pg.click('#enterCity');
    try { await pg.waitForFunction(() => window.__vc && window.__vc.scene, { timeout: 120000 }); scene = true; } catch (e) { errs.push('no scene'); }
  }
  const ms = Date.now() - t0;
  if (scene) {
    await pg.click('#walkBtn');
    await pg.evaluate(() => Object.assign(__vc.walk, { x: -18, z: -6, yaw: 1.5708, pitch: -0.1 }));
    await new Promise(r => setTimeout(r, 1200));
    await pg.screenshot({ path: '/home/sandbox/vc/repo/dev/out/live343.png' });
  }
  console.log(JSON.stringify({ enter, scene, ms, errs: errs.slice(0, 6) }));
  await b.close();
})();
