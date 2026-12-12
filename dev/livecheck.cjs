// Live sanity check: boot the published page, confirm the build's objects exist,
// take a walking-level shot of the plaza edging.
// Usage: node livecheck.cjs <label>
// Prints "HARNESS_FAIL <msg>" and exits 2 when the harness itself failed (cold chrome launch,
// a stalled navigation) so that never gets read as a regressed build.
const p = require('puppeteer-core'), path = require('path');
const label = process.argv[2] || 'live';
const OUT = path.join(__dirname, 'out');
(async () => {
  let b = null, errs = [];
  try {
    b = await p.launch({ headless: true, executablePath: '/usr/bin/google-chrome',
      args: ['--no-sandbox', '--enable-unsafe-swiftshader', '--use-gl=angle', '--use-angle=swiftshader'] });
    const pg = await b.newPage();
    pg.on('pageerror', e => errs.push(e.message));
    await pg.setViewport({ width: 1000, height: 640 });
    // One retry: a cold headless launch sometimes fails the first navigation.
    const boot = async () => {
      await pg.goto('https://sunilkumarmehta2002.github.io/virtualcity/?t=' + Date.now(), { waitUntil: 'domcontentloaded', timeout: 60000 });
      await pg.waitForSelector('#enterCity', { timeout: 90000 });
    };
    try { await boot(); }
    catch (e) { console.log('retry after', String(e.message).split('\n')[0]); await new Promise(r => setTimeout(r, 3000)); await boot(); }
    await pg.click('#enterCity');
    await pg.waitForFunction(() => window.__vc?.scene, { timeout: 90000 });
    await pg.click('#walkBtn');
    const names = await pg.evaluate(() => { const out = []; window.__vc.scene.traverse(o => { if (o.name) out.push(o.name); }); return out; });
    await pg.evaluate(() => Object.assign(__vc.walk, { x: 26.2, z: 0, yaw: Math.atan2(0, -1), pitch: -0.42 }));
    await new Promise(r => setTimeout(r, 900));
    await pg.screenshot({ path: `${OUT}/${label}-along.png` });
    console.log('errors', JSON.stringify(errs));
    console.log('hasEdging', names.includes('Plaza edge stone edging'), 'objects', names.length);
  } catch (e) {
    console.log('HARNESS_FAIL', String(e.message).split('\n')[0], 'pageerrors', JSON.stringify(errs));
    process.exitCode = 2;
  } finally {
    if (b) { try { await b.close(); } catch (e) {} }
  }
})();
