// Inspect tree InstancedMeshes/materials, then re-render with alphaTest off.
const p = require('puppeteer-core'), fs = require('fs');
const file = process.argv[2] || 'build/b344.html';
const label = process.argv[3] || 'tree';
(async () => {
  const b = await p.launch({ headless: true, executablePath: '/usr/bin/google-chrome',
    args: ['--no-sandbox', '--enable-unsafe-swiftshader', '--use-gl=angle', '--use-angle=swiftshader'] });
  const pg = await b.newPage(), errs = [];
  pg.on('pageerror', e => errs.push(e.message));
  await pg.setViewport({ width: 800, height: 600 });
  const body = fs.readFileSync(file, 'utf8');
  await pg.setRequestInterception(true);
  pg.on('request', r => r.isNavigationRequest() ? r.respond({ status: 200, contentType: 'text/html', body }) : r.continue());
  await pg.goto('https://sunilkumarmehta2002.github.io/virtualcity/?t=tr' + Date.now(), { waitUntil: 'domcontentloaded' });
  await pg.waitForSelector('#enterCity', { timeout: 90000 });
  await pg.click('#enterCity');
  await pg.waitForFunction(() => window.__vc?.scene, { timeout: 90000 });
  await new Promise(r => setTimeout(r, 4000));
  const info = await pg.evaluate(() => {
    const vc = window.__vc, out = [];
    vc.scene.traverse(o => {
      if (!o.isInstancedMesh) return;
      const m = o.material || {};
      out.push({ n: o.count, geo: o.geometry.type,
        col: m.color ? '#' + m.color.getHexString() : '-', map: !!m.map,
        px: m.map && m.map.image ? (m.map.image.width + 'x' + m.map.image.height) : null,
        at: m.alphaTest, tr: !!m.transparent, side: m.side, vis: o.visible });
    });
    return out;
  });
  console.log('INSTANCED', JSON.stringify(info));
  await pg.click('#walkBtn');
  await pg.evaluate(() => Object.assign(__vc.walk, { x: -18, z: -6, yaw: 1.5708, pitch: -0.1 }));
  await new Promise(r => setTimeout(r, 1200));
  await pg.screenshot({ path: `/home/sandbox/vc/repo/dev/out/${label}-a.png` });
  await pg.evaluate(() => {
    const vc = window.__vc;
    vc.scene.traverse(o => {
      if (!o.isMesh) return;
      const ms = Array.isArray(o.material) ? o.material : [o.material];
      ms.forEach(m => { if (m && m.alphaTest) { m.alphaTest = 0; m.needsUpdate = true; } });
    });
  });
  await new Promise(r => setTimeout(r, 900));
  await pg.screenshot({ path: `/home/sandbox/vc/repo/dev/out/${label}-b.png` });
  console.log('errs', JSON.stringify(errs.slice(0,3)));
  await b.close();
})();
