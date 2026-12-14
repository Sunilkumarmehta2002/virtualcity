// List scene meshes that could be the cascade: bright or translucent, high or on the hill.
const p = require('puppeteer-core'), fs = require('fs');
(async () => {
  const b = await p.launch({ headless: true, executablePath: '/usr/bin/google-chrome',
    args: ['--no-sandbox', '--enable-unsafe-swiftshader', '--use-gl=angle', '--use-angle=swiftshader'] });
  const pg = await b.newPage();
  await pg.setViewport({ width: 1000, height: 640 });
  await pg.goto('https://sunilkumarmehta2002.github.io/virtualcity/?t=wf' + Date.now(), { waitUntil: 'domcontentloaded' });
  await pg.waitForSelector('#enterCity', { timeout: 90000 });
  await pg.waitForFunction(() => { const x = document.getElementById('enterCity'); return x && !x.disabled; }, { timeout: 120000 });
  await pg.click('#enterCity');
  await pg.waitForFunction(() => window.__vc?.scene, { timeout: 90000 });
  await pg.click('[data-sky=day]');
  await new Promise(r => setTimeout(r, 1200));
  const rows = await pg.evaluate(() => {
    const out = [];
    window.__vc.scene.traverse(o => {
      if (!o.isMesh || !o.material) return;
      const m = o.material;
      const mats = Array.isArray(m) ? m : [m];
      for (const mm of mats) {
        const c = mm.color ? mm.color.getHexString() : '';
        const lum = mm.color ? (mm.color.r + mm.color.g + mm.color.b) / 3 : 0;
        const translucent = mm.opacity !== undefined && mm.opacity < 1;
        if (!translucent && lum < 0.9) continue;
        o.updateWorldMatrix(true, false);
        const wp = new (o.position.constructor)();
        o.getWorldPosition(wp);
        if (wp.y < 4 && !translucent) continue;
        out.push({ name: o.name || '(unnamed)', parent: o.parent?.name || '', mat: mm.type, color: c, opacity: mm.opacity, transparent: !!mm.transparent, y: +wp.y.toFixed(1), x: +wp.x.toFixed(1), z: +wp.z.toFixed(1), verts: o.geometry?.attributes?.position?.count || 0 });
      }
    });
    return out;
  });
  for (const r of rows) console.log(JSON.stringify(r));
  await b.close();
})();
