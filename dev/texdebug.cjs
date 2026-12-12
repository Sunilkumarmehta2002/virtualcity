// Report whether the deferred leaf/bark textures resolved.
const p = require('puppeteer-core'), fs = require('fs');
const file = process.argv[2] || 'build/b345.html';
(async () => {
  const b = await p.launch({ headless: true, executablePath: '/usr/bin/google-chrome',
    args: ['--no-sandbox', '--enable-unsafe-swiftshader', '--use-gl=angle', '--use-angle=swiftshader'] });
  const pg = await b.newPage(); const errs=[]; pg.on('pageerror', e=>errs.push(e.message));
  const body = fs.readFileSync(file, 'utf8');
  await pg.setRequestInterception(true);
  pg.on('request', r => r.isNavigationRequest() ? r.respond({ status: 200, contentType: 'text/html', body }) : r.continue());
  await pg.goto('https://sunilkumarmehta2002.github.io/virtualcity/?t=td' + Date.now(), { waitUntil: 'domcontentloaded' });
  await pg.waitForSelector('#enterCity', { timeout: 90000 });
  await pg.click('#enterCity');
  await pg.waitForFunction(() => window.__vc?.scene, { timeout: 90000 });
  await new Promise(r => setTimeout(r, 5000));
  const out = await pg.evaluate(() => {
    const vc = window.__vc, sizes = {};
    vc.scene.traverse(o => {
      if (!o.isMesh) return;
      const ms = Array.isArray(o.material) ? o.material : [o.material];
      for (const m of ms) {
        if (!m || !m.map || !m.map.image) continue;
        const im = m.map.image;
        const k = (im.width||0) + 'x' + (im.height||0) + (im.src ? ':' + (im.src.startsWith('data:') ? 'data' : im.src.split('/').pop().slice(0,20)) : '');
        sizes[k] = (sizes[k]||0)+1;
      }
    });
    return sizes;
  });
  await pg.click('#walkBtn');
  await pg.evaluate(() => Object.assign(__vc.walk, { x: -18, z: -6, yaw: 1.5708, pitch: -0.1 }));
  await new Promise(r => setTimeout(r, 1200));
  await pg.screenshot({ path: '/home/sandbox/vc/repo/dev/out/v345late.png' });
  console.log(JSON.stringify({ sizes: out, errs: errs.slice(0,3) }));
  await b.close();
})();
