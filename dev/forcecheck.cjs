const p = require('puppeteer-core'), fs = require('fs');
const file = process.argv[2]; const label = process.argv[3] || 'force';
(async () => {
  const b = await p.launch({ headless: true, executablePath: '/usr/bin/google-chrome',
    args: ['--no-sandbox', '--enable-unsafe-swiftshader', '--use-gl=angle', '--use-angle=swiftshader'] });
  const pg = await b.newPage();
  await pg.setViewport({ width: 800, height: 600 });
  const body = fs.readFileSync(file, 'utf8');
  await pg.setRequestInterception(true);
  pg.on('request', r => r.isNavigationRequest() ? r.respond({ status: 200, contentType: 'text/html', body }) : r.continue());
  await pg.goto('https://sunilkumarmehta2002.github.io/virtualcity/?t=fc' + Date.now(), { waitUntil: 'domcontentloaded' });
  await pg.waitForSelector('#enterCity', { timeout: 90000 });
  await pg.click('#enterCity');
  await pg.waitForFunction(() => window.__vc?.scene, { timeout: 90000 });
  await pg.click('#walkBtn');
  await pg.evaluate(() => Object.assign(__vc.walk, { x: -18, z: -6, yaw: 1.5708, pitch: -0.1 }));
  await new Promise(r => setTimeout(r, 3000));
  const forced = await pg.evaluate(() => {
    const vc = window.__vc; let n = 0;
    vc.scene.traverse(o => {
      if (!o.isMesh) return;
      const ms = Array.isArray(o.material) ? o.material : [o.material];
      ms.forEach(m => { if (m && m.map) { m.map.needsUpdate = true; m.needsUpdate = true; n++; } });
    });
    return n;
  });
  await new Promise(r => setTimeout(r, 1200));
  await pg.screenshot({ path: `/home/sandbox/vc/repo/dev/out/${label}.png` });
  console.log('forced', forced);
  await b.close();
})();
