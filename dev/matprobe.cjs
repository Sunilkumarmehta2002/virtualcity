// Give every distinct material a unique hue, screenshot, and print the material list,
// so a surface's colour in the shot identifies its material.
// Usage: node matprobe.cjs <file> <label> <x> <z> <yaw> <pitch> [sky]
const p = require('puppeteer-core'), fs = require('fs');
const [file, label='mp', x='8', z='6', yaw='-2.4', pitch='-0.25', sky='day'] = process.argv.slice(2);
(async () => {
  const b = await p.launch({ headless: true, executablePath: '/usr/bin/google-chrome',
    args: ['--no-sandbox', '--enable-unsafe-swiftshader', '--use-gl=angle', '--use-angle=swiftshader'] });
  const pg = await b.newPage(), errs = [];
  pg.on('pageerror', e => errs.push(e.message));
  await pg.setViewport({ width: 1000, height: 640 });
  const body = fs.readFileSync(file, 'utf8');
  await pg.setRequestInterception(true);
  pg.on('request', r => r.isNavigationRequest() ? r.respond({ status: 200, contentType: 'text/html', body }) : r.continue());
  await pg.goto('https://sunilkumarmehta2002.github.io/virtualcity/?t=mp' + Date.now(), { waitUntil: 'domcontentloaded' });
  await pg.waitForSelector('#enterCity', { timeout: 90000 });
  await pg.click('#enterCity');
  await pg.waitForFunction(() => window.__vc?.scene, { timeout: 90000 });
  await pg.click('#walkBtn');
  if (sky !== 'none') await pg.click(`[data-sky=${sky}]`);
  await pg.evaluate(v => Object.assign(__vc.walk, v), { x:+x, z:+z, yaw:+yaw, pitch:+pitch });
  await new Promise(r => setTimeout(r, 1200));
  const list = await pg.evaluate(() => {
    const vc = window.__vc, mats = [], seen = new Map(), used = new Set();
    vc.scene.updateMatrixWorld(true);
    vc.scene.traverse(o => {
      if (!o.isMesh) return;
      const ms = Array.isArray(o.material) ? o.material : [o.material];
      for (const m of ms) if (m && !seen.has(m.uuid)) seen.set(m.uuid, m);
    });
    let i = 0;
    for (const [uuid, m] of seen) {
      // even hue steps, skipping near-grey; saturation/value fixed so shading still reads
      const hue = (i * 137.508) % 360;
      const h = hue / 360, s = 1, v = 1;
      const k = (n) => (n + h * 6) % 6, f = (n) => v - v * s * Math.max(0, Math.min(k(n), 4 - k(n), 1));
      const r = Math.round(f(5) * 255), g = Math.round(f(3) * 255), bl = Math.round(f(1) * 255);
      const hex = (r << 16) | (g << 8) | bl;
      if (m.color) m.color.setHex(hex);
      if (m.emissive) { m.emissive.setHex(0x000000); m.emissiveIntensity = 0; }
      if (m.map) { m.map = null; }
      m.needsUpdate = true;
      mats.push({ i, hue: Math.round(hue), hex: hex.toString(16).padStart(6, '0'),
        geo: '-', map: !!m.map, rough: m.roughness, metal: m.metalness, type: m.type });
      i++;
    }
    return mats;
  });
  await new Promise(r => setTimeout(r, 1000));
  const f = '/home/sandbox/vc/repo/dev/out/' + label + '.png';
  await pg.screenshot({ path: f });
  console.log(JSON.stringify({ n: list.length, mats: list, errs }));
  await b.close();
})();
