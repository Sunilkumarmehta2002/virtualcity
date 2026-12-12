// Tint every material whose base colour matches a hex to red, then screenshot, to identify a surface.
// Usage: node tintcol.cjs <file> <label> <x> <z> <yaw> <pitch> <sky> <hex e.g. e9d8b6>
const p = require('puppeteer-core'), fs = require('fs');
const [file, label='tc', x='8', z='6', yaw='-2.4', pitch='-0.25', sky='day', hex='e9d8b6'] = process.argv.slice(2);
(async () => {
  const b = await p.launch({ headless: true, executablePath: '/usr/bin/google-chrome',
    args: ['--no-sandbox', '--enable-unsafe-swiftshader', '--use-gl=angle', '--use-angle=swiftshader'] });
  const pg = await b.newPage(), errs = [];
  pg.on('pageerror', e => errs.push(e.message));
  await pg.setViewport({ width: 1000, height: 640 });
  const body = fs.readFileSync(file, 'utf8');
  await pg.setRequestInterception(true);
  pg.on('request', r => r.isNavigationRequest() ? r.respond({ status: 200, contentType: 'text/html', body }) : r.continue());
  await pg.goto('https://sunilkumarmehta2002.github.io/virtualcity/?t=tc' + Date.now(), { waitUntil: 'domcontentloaded' });
  await pg.waitForSelector('#enterCity', { timeout: 90000 });
  await pg.click('#enterCity');
  await pg.waitForFunction(() => window.__vc?.scene, { timeout: 90000 });
  await pg.click('#walkBtn');
  if (sky !== 'none') await pg.click(`[data-sky=${sky}]`);
  await pg.evaluate(v => Object.assign(__vc.walk, v), { x:+x, z:+z, yaw:+yaw, pitch:+pitch });
  await new Promise(r => setTimeout(r, 1200));
  const info = await pg.evaluate((hex) => {
    const vc = window.__vc, target = parseInt(hex, 16), hits = [];
    vc.scene.updateMatrixWorld(true);
    vc.scene.traverse(o => {
      if (!o.isMesh) return;
      const mats = Array.isArray(o.material) ? o.material : [o.material];
      for (const m of mats) {
        if (!m || !m.color) continue;
        if (m.color.getHex() !== target) continue;
        hits.push({ geo: o.geometry.type, map: !!m.map, mapImg: m.map && m.map.image ? m.map.image.width : null });
        m.color.setHex(0xff0000); m.needsUpdate = true;
      }
    });
    return hits;
  }, hex);
  await new Promise(r => setTimeout(r, 900));
  const f = '/home/sandbox/vc/repo/dev/out/' + label + '.png';
  await pg.screenshot({ path: f });
  console.log(JSON.stringify({ tinted: info.length, sample: info.slice(0,3), errs }));
  await b.close();
})();
