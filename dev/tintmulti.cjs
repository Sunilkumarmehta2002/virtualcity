// Tint several materials (by base colour) with distinct colours, then screenshot.
// Usage: node tintmulti.cjs <file> <label> <x> <z> <yaw> <pitch> <sky> <hex:tint,...>
const p = require('puppeteer-core'), fs = require('fs');
const [file, label='tm', x='8', z='6', yaw='-2.4', pitch='-0.25', sky='day', pairs='e9d8b6:ff0000'] = process.argv.slice(2);
const spec = pairs.split(',').map(s => { const [hex, tint] = s.split(':'); return [parseInt(hex, 16), parseInt(tint, 16), hex]; });
(async () => {
  const b = await p.launch({ headless: true, executablePath: '/usr/bin/google-chrome',
    args: ['--no-sandbox', '--enable-unsafe-swiftshader', '--use-gl=angle', '--use-angle=swiftshader'] });
  const pg = await b.newPage(), errs = [];
  pg.on('pageerror', e => errs.push(e.message));
  await pg.setViewport({ width: 1000, height: 640 });
  const body = fs.readFileSync(file, 'utf8');
  await pg.setRequestInterception(true);
  pg.on('request', r => r.isNavigationRequest() ? r.respond({ status: 200, contentType: 'text/html', body }) : r.continue());
  await pg.goto('https://sunilkumarmehta2002.github.io/virtualcity/?t=tm' + Date.now(), { waitUntil: 'domcontentloaded' });
  await pg.waitForSelector('#enterCity', { timeout: 90000 });
  await pg.click('#enterCity');
  await pg.waitForFunction(() => window.__vc?.scene, { timeout: 90000 });
  await pg.click('#walkBtn');
  if (sky !== 'none') await pg.click(`[data-sky=${sky}]`);
  await pg.evaluate(v => Object.assign(__vc.walk, v), { x:+x, z:+z, yaw:+yaw, pitch:+pitch });
  await new Promise(r => setTimeout(r, 1200));
  const counts = await pg.evaluate((spec) => {
    const vc = window.__vc, counts = {};
    vc.scene.updateMatrixWorld(true);
    vc.scene.traverse(o => {
      if (!o.isMesh) return;
      const mats = Array.isArray(o.material) ? o.material : [o.material];
      for (const m of mats) {
        if (!m || !m.color) continue;
        const h = m.color.getHex();
        for (const [src, tint, name] of spec) {
          if (h !== src) continue;
          counts[name] = (counts[name] || 0) + 1;
          m.color.setHex(tint); m.needsUpdate = true;
        }
      }
    });
    return counts;
  }, spec);
  await new Promise(r => setTimeout(r, 900));
  const f = '/home/sandbox/vc/repo/dev/out/' + label + '.png';
  await pg.screenshot({ path: f });
  console.log(JSON.stringify({ counts, errs }));
  await b.close();
})();
