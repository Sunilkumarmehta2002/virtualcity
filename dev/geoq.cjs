// Find meshes by geometry type + a radius match and print their material and world position.
// Usage: node geoq.cjs <file> <CylinderGeometry> <radiusApprox>
const p = require('puppeteer-core'), fs = require('fs');
const [file, gtype='CylinderGeometry', rad='2.45'] = process.argv.slice(2);
(async () => {
  const b = await p.launch({ headless: true, executablePath: '/usr/bin/google-chrome',
    args: ['--no-sandbox', '--enable-unsafe-swiftshader', '--use-gl=angle', '--use-angle=swiftshader'] });
  const pg = await b.newPage();
  const body = fs.readFileSync(file, 'utf8');
  await pg.setRequestInterception(true);
  pg.on('request', r => r.isNavigationRequest() ? r.respond({ status: 200, contentType: 'text/html', body }) : r.continue());
  await pg.goto('https://sunilkumarmehta2002.github.io/virtualcity/?t=gq' + Date.now(), { waitUntil: 'domcontentloaded' });
  await pg.waitForSelector('#enterCity', { timeout: 90000 });
  await pg.click('#enterCity');
  await pg.waitForFunction(() => window.__vc?.scene, { timeout: 90000 });
  const out = await pg.evaluate((gtype, rad) => {
    const vc = window.__vc, res = [];
    vc.scene.updateMatrixWorld(true);
    vc.scene.traverse(o => {
      if (!o.isMesh || !o.geometry) return;
      if (o.geometry.type !== gtype) return;
      const pr = o.geometry.parameters || {};
      if (Math.abs((pr.radiusTop ?? -99) - rad) > 0.02) return;
      const m = o.material || {};
      const bb = new (o.geometry.boundingBox ? Object.getPrototypeOf(o.geometry.boundingBox).constructor : Object)();
      o.geometry.computeBoundingBox();
      const box = o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld);
      res.push({ params: pr, col: m.color ? '#' + m.color.getHexString() : '-', map: !!m.map,
        mapImg: m.map && m.map.image ? m.map.image.width + 'x' + m.map.image.height : null,
        repeat: m.map && m.map.repeat ? [m.map.repeat.x, m.map.repeat.y] : null,
        mapSrc: m.map && m.map.image && m.map.image.src ? m.map.image.src.slice(-60) : null,
        rough: m.roughness, emis: m.emissive ? '#' + m.emissive.getHexString() : '-',
        center: [+((box.min.x + box.max.x) / 2).toFixed(1), +((box.min.y + box.max.y) / 2).toFixed(1), +((box.min.z + box.max.z) / 2).toFixed(1)],
        size: [+(box.max.x - box.min.x).toFixed(1), +(box.max.y - box.min.y).toFixed(1), +(box.max.z - box.min.z).toFixed(1)] });
    });
    return res;
  }, gtype, +rad);
  console.log(JSON.stringify(out, null, 1));
  await b.close();
})();
