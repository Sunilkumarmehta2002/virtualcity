// Live sanity check: boot the published page, confirm the build's objects exist,
// take a walking-level shot of the plaza edging.
// Usage: node livecheck.cjs <label>
// An incomplete check is not proof of a site regression or a healthy boot.
// The phase distinguishes a missing shell from failure to enter the city.
const p = require('puppeteer-core'), path = require('path');
const label = process.argv[2] || 'live';
const OUT = path.join(__dirname, 'out');
const URL = 'https://sunilkumarmehta2002.github.io/virtualcity/?t=';
(async () => {
  let b = null, ok = false, attempt = 0, names = null, errs = [];
  try {
    b = await p.launch({ headless: true, executablePath: '/usr/bin/google-chrome',
      args: ['--no-sandbox', '--enable-unsafe-swiftshader', '--use-gl=angle', '--use-angle=swiftshader'] });
    while (attempt < 2 && !ok) {
      attempt++;
      let pg = null, phase = 'open browser tab';
      try {
        pg = await b.newPage();
        pg.on('pageerror', e => errs.push(e.message));
        await pg.setViewport({ width: 1000, height: 640 });
        phase = 'navigate';
        await pg.goto(URL + Date.now(), { waitUntil: 'domcontentloaded', timeout: 15000 });
        phase = 'wait for Enter';
        await pg.waitForSelector('#enterCity', { timeout: 15000 });
        phase = 'click Enter';
        await pg.click('#enterCity');
        phase = 'wait for city scene';
        await pg.waitForFunction(() => window.__vc?.scene, { timeout: 25000 });
        phase = 'check walking view';
        await pg.click('#walkBtn');
        names = await pg.evaluate(() => { const out = []; window.__vc.scene.traverse(o => { if (o.name) out.push(o.name); }); return out; });
        await pg.evaluate(() => Object.assign(__vc.walk, { x: 26.2, z: 0, yaw: Math.atan2(0, -1), pitch: -0.42 }));
        await new Promise(r => setTimeout(r, 900));
        await pg.screenshot({ path: `${OUT}/${label}-along.png` });
        ok = true;
      } catch (e) {
        console.log('attempt', attempt, 'failed during', phase + ':', String(e.message).split('\n')[0]);
      } finally {
        if (pg && !ok) { try { await pg.close(); } catch (e) {} }
      }
    }
    if (!ok) { console.log('HARNESS_FAIL all', attempt, 'attempts, pageerrors', JSON.stringify(errs)); process.exitCode = 2; }
    else {
      console.log('errors', JSON.stringify(errs));
      console.log('hasEdging', names.includes('Plaza edge stone edging'), 'objects', names.length, 'attempts', attempt);
    }
  } catch (e) {
    console.log('HARNESS_FAIL', String(e.message).split('\n')[0], 'pageerrors', JSON.stringify(errs));
    process.exitCode = 2;
  } finally {
    if (b) { try { await b.close(); } catch (e) {} }
  }
})();
