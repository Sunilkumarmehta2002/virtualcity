// List large flat meshes (ground/water planes): colour, map, size, centre.
// Usage: node flatprobe.cjs <file> [minArea]
const p = require('puppeteer-core'), fs = require('fs');
const [file, minArea='25'] = process.argv.slice(2);
(async () => {
  const b = await p.launch({ headless: true, executablePath: '/usr/bin/google-chrome',
    args: ['--no-sandbox', '--enable-unsafe-swiftshader', '--use-gl=angle', '--use-angle=swiftshader'] });
  const pg = await b.newPage();
  const body = fs.readFileSync(file, 'utf8');
  await pg.setRequestInterception(true);
  pg.on('request', r => r.isNavigationRequest() ? r.respond({ status: 200, contentType: 'text/html', body }) : r.continue());
  await pg.goto('https://sunilkumarmehta2002.github.io/virtualcity/?t=fp' + Date.now(), { waitUntil: 'domcontentloaded' });
  await pg.waitForSelector('#enterCity', { timeout: 90000 });
  await pg.click('#enterCity');
  await pg.waitForFunction(() => window.__vc?.scene, { timeout: 90000 });
  const out = await pg.evaluate((minArea) => {
    const vc = window.__vc, list = [];
    vc.scene.updateMatrixWorld(true);
    vc.scene.traverse(o => {
      if (!o.isMesh || !o.geometry) return;
      if (!o.geometry.boundingBox) o.geometry.computeBoundingBox();
      const bb = o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld);
      const sx = bb.max.x - bb.min.x, sy = bb.max.y - bb.min.y, sz = bb.max.z - bb.min.z;
      if (sy > 0.6) return;
      if (sx * sz < minArea) return;
      const m = (Array.isArray(o.material) ? o.material : [o.material])[0] || {};
      list.push({ geo: o.geometry.type, size: [+sx.toFixed(1), +sy.toFixed(2), +sz.toFixed(1)],
        center: [+((bb.min.x+bb.max.x)/2).toFixed(1), +bb.max.y.toFixed(2), +((bb.min.z+bb.max.z)/2).toFixed(1)],
        col: m.color ? '#' + m.color.getHexString() : '-', map: !!m.map,
        px: m.map && m.map.image ? m.map.image.width : null,
        repeat: m.map && m.map.repeat ? [m.map.repeat.x, m.map.repeat.y] : null,
        rough: m.roughness, metal: m.metalness, opacity: m.opacity, transparent: !!m.transparent,
        normal: !!m.normalMap, uv: !!(o.geometry.attributes && o.geometry.attributes.uv) });
    });
    return list.sort((a, b) => (b.size[0]*b.size[2]) - (a.size[0]*a.size[2])).slice(0, 20);
  }, +minArea);
  out.forEach(r => console.log([r.geo, r.col, 'map=' + r.map, 'px=' + r.px, 'size=' + JSON.stringify(r.size), 'center=' + JSON.stringify(r.center), 'repeat=' + JSON.stringify(r.repeat), 'rough=' + r.rough, 'op=' + r.opacity + (r.transparent ? 'T' : ''), 'nrm=' + r.normal, 'uv=' + r.uv].join(' | ')));
  await b.close();
})();
