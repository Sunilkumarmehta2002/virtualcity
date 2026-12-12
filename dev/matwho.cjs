// List the meshes that use a material with a given base colour: geometry, size, world centre.
// Usage: node matwho.cjs <file> <hex> [maxRows]
const p = require('puppeteer-core'), fs = require('fs');
const [file, hex='b9bcaf', maxRows='12'] = process.argv.slice(2);
(async () => {
  const b = await p.launch({ headless: true, executablePath: '/usr/bin/google-chrome',
    args: ['--no-sandbox', '--enable-unsafe-swiftshader', '--use-gl=angle', '--use-angle=swiftshader'] });
  const pg = await b.newPage();
  const body = fs.readFileSync(file, 'utf8');
  await pg.setRequestInterception(true);
  pg.on('request', r => r.isNavigationRequest() ? r.respond({ status: 200, contentType: 'text/html', body }) : r.continue());
  await pg.goto('https://sunilkumarmehta2002.github.io/virtualcity/?t=mw' + Date.now(), { waitUntil: 'domcontentloaded' });
  await pg.waitForSelector('#enterCity', { timeout: 90000 });
  await pg.click('#enterCity');
  await pg.waitForFunction(() => window.__vc?.scene, { timeout: 90000 });
  const rows = await pg.evaluate((hex, maxRows) => {
    const vc = window.__vc, target = parseInt(hex, 16), out = [];
    vc.scene.updateMatrixWorld(true);
    vc.scene.traverse(o => {
      if (!o.isMesh || !o.geometry) return;
      const ms = Array.isArray(o.material) ? o.material : [o.material];
      if (!ms.some(m => m && m.color && m.color.getHex() === target)) return;
      if (!o.geometry.boundingBox) o.geometry.computeBoundingBox();
      const bb = o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld);
      const m = ms.find(x => x && x.color && x.color.getHex() === target);
      out.push({ geo: o.geometry.type,
        size: [+(bb.max.x-bb.min.x).toFixed(1), +(bb.max.y-bb.min.y).toFixed(1), +(bb.max.z-bb.min.z).toFixed(1)],
        center: [+((bb.min.x+bb.max.x)/2).toFixed(1), +((bb.min.y+bb.max.y)/2).toFixed(1), +((bb.min.z+bb.max.z)/2).toFixed(1)],
        mapPx: m.map && m.map.image ? m.map.image.width : null,
        repeat: m.map && m.map.repeat ? [m.map.repeat.x, m.map.repeat.y] : null });
    });
    return out.sort((a, b) => (b.size[0]*b.size[2]) - (a.size[0]*a.size[2])).slice(0, +maxRows);
  }, hex, maxRows);
  rows.forEach(r => console.log([r.geo, 'size=' + JSON.stringify(r.size), 'center=' + JSON.stringify(r.center), 'px=' + r.mapPx, 'repeat=' + JSON.stringify(r.repeat)].join(' | ')));
  await b.close();
})();
