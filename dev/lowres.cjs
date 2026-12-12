// List the largest meshes whose texture is small (px <= maxPx), with colour, size, centre.
// Usage: node lowres.cjs <file> [maxPx] [rows]
const p = require('puppeteer-core'), fs = require('fs');
const [file, maxPx='256', rows='15'] = process.argv.slice(2);
(async () => {
  const b = await p.launch({ headless: true, executablePath: '/usr/bin/google-chrome',
    args: ['--no-sandbox', '--enable-unsafe-swiftshader', '--use-gl=angle', '--use-angle=swiftshader'] });
  const pg = await b.newPage();
  const body = fs.readFileSync(file, 'utf8');
  await pg.setRequestInterception(true);
  pg.on('request', r => r.isNavigationRequest() ? r.respond({ status: 200, contentType: 'text/html', body }) : r.continue());
  await pg.goto('https://sunilkumarmehta2002.github.io/virtualcity/?t=lr' + Date.now(), { waitUntil: 'domcontentloaded' });
  await pg.waitForSelector('#enterCity', { timeout: 90000 });
  await pg.click('#enterCity');
  await pg.waitForFunction(() => window.__vc?.scene, { timeout: 90000 });
  const out = await pg.evaluate((maxPx, rows) => {
    const vc = window.__vc, list = [];
    vc.scene.updateMatrixWorld(true);
    vc.scene.traverse(o => {
      if (!o.isMesh || !o.geometry) return;
      const ms = Array.isArray(o.material) ? o.material : [o.material];
      const m = ms.find(x => x && x.map && x.map.image && (x.map.image.width || 0) <= maxPx);
      if (!m) return;
      if (!o.geometry.boundingBox) o.geometry.computeBoundingBox();
      const bb = o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld);
      const sx = bb.max.x - bb.min.x, sy = bb.max.y - bb.min.y, sz = bb.max.z - bb.min.z;
      list.push({ geo: o.geometry.type, px: m.map.image.width,
        col: m.color ? '#' + m.color.getHexString() : '-',
        repeat: m.map.repeat ? [m.map.repeat.x, m.map.repeat.y] : null,
        size: [+sx.toFixed(1), +sy.toFixed(1), +sz.toFixed(1)],
        center: [+((bb.min.x+bb.max.x)/2).toFixed(1), +((bb.min.y+bb.max.y)/2).toFixed(1), +((bb.min.z+bb.max.z)/2).toFixed(1)],
        area: +(Math.max(sx, sz) * sy).toFixed(1) });
    });
    return list.sort((a, b) => b.area - a.area).slice(0, +rows);
  }, maxPx, rows);
  out.forEach(r => console.log([r.geo, 'px=' + r.px, r.col, 'size=' + JSON.stringify(r.size), 'center=' + JSON.stringify(r.center), 'repeat=' + JSON.stringify(r.repeat)].join(' | ')));
  await b.close();
})();
