// List large vertical, untextured meshes (candidate blank walls) with colour and world position.
// Usage: node wallprobe.cjs <html-file>
const p = require('puppeteer-core'), fs = require('fs');
const file = process.argv[2] || 'build/b339.html';
(async () => {
  const b = await p.launch({ headless: true, executablePath: '/usr/bin/google-chrome',
    args: ['--no-sandbox', '--enable-unsafe-swiftshader', '--use-gl=angle', '--use-angle=swiftshader'] });
  const pg = await b.newPage();
  const body = fs.readFileSync(file, 'utf8');
  await pg.setRequestInterception(true);
  pg.on('request', r => r.isNavigationRequest() ? r.respond({ status: 200, contentType: 'text/html', body }) : r.continue());
  await pg.goto('https://sunilkumarmehta2002.github.io/virtualcity/?t=wp' + Date.now(), { waitUntil: 'domcontentloaded' });
  await pg.waitForSelector('#enterCity', { timeout: 90000 });
  await pg.click('#enterCity');
  await pg.waitForFunction(() => window.__vc?.scene, { timeout: 90000 });
  const rows = await pg.evaluate(() => {
    const vc = window.__vc, out = [];
    vc.scene.updateMatrixWorld(true);
    vc.scene.traverse(o => {
      if (!o.isMesh || !o.geometry) return;
      if (!o.geometry.boundingBox) o.geometry.computeBoundingBox();
      const bb = o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld);
      const w = bb.max.x - bb.min.x, h = bb.max.y - bb.min.y, d = bb.max.z - bb.min.z;
      const m = o.material || {};
      if (m.map) return;              // textured already
      if (h < 1.5) return;            // vertical surfaces only
      if (w < 1.5 && d < 1.5) return; // skip thin posts
      const at = o.geometry.attributes || {};
      out.push({ hasUV: !!at.uv, hasNormal: !!at.normal, geo: o.geometry.type, w: +w.toFixed(1), h: +h.toFixed(1), d: +d.toFixed(1),
        col: m.color ? '#' + m.color.getHexString() : '-', rough: m.roughness,
        vc: !!m.vertexColors, inst: !!o.isInstancedMesh,
        pos: [+o.position.x.toFixed(1), +o.position.y.toFixed(1), +o.position.z.toFixed(1)],
        count: o.isInstancedMesh ? o.count : 1 });
    });
    return out.sort((a, b) => (b.w * b.d) - (a.w * a.d)).slice(0, 25);
  });
  for (const r of rows) console.log([r.geo, 'w=' + r.w, 'h=' + r.h, 'd=' + r.d, 'col=' + r.col, 'rough=' + r.rough, 'vc=' + r.vc, 'inst=' + r.inst, 'uv=' + r.hasUV, 'n=' + r.count, 'pos=' + JSON.stringify(r.pos)].join(' | '));
  await b.close();
})();
