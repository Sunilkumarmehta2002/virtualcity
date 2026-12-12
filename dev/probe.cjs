// Raycast from the walking camera through a screen point and report what it hits.
// Usage: node probe.cjs <html-file> <x> <z> <yaw> <pitch> <sx> <sy>
const p = require('puppeteer-core'), fs = require('fs');
const [file, x='10', z='0', yaw='-1.5708', pitch='-0.45', sx='500', sy='520'] = process.argv.slice(2);
(async () => {
  const b = await p.launch({ headless: true, executablePath: '/usr/bin/google-chrome',
    args: ['--no-sandbox', '--enable-unsafe-swiftshader', '--use-gl=angle', '--use-angle=swiftshader'] });
  const pg = await b.newPage();
  const body = fs.readFileSync(file, 'utf8');
  await pg.setRequestInterception(true);
  pg.on('request', r => r.isNavigationRequest() ? r.respond({ status: 200, contentType: 'text/html', body }) : r.continue());
  await pg.goto('https://sunilkumarmehta2002.github.io/virtualcity/?t=pr' + Date.now(), { waitUntil: 'domcontentloaded' });
  await pg.waitForSelector('#enterCity', { timeout: 90000 });
  await pg.click('#enterCity');
  await pg.waitForFunction(() => window.__vc?.scene, { timeout: 90000 });
  await pg.click('#walkBtn');
  await pg.evaluate(v => Object.assign(__vc.walk, v), { x:+x, z:+z, yaw:+yaw, pitch:+pitch });
  await new Promise(r => setTimeout(r, 900));
  const out = await pg.evaluate((px, pz) => {
    const vc = window.__vc, res = [];
    vc.scene.updateMatrixWorld(true);
    vc.scene.traverse(o => {
      if (!o.isMesh || !o.geometry) return;
      if (!o.geometry.boundingBox) o.geometry.computeBoundingBox();
      const bb = o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld);
      if (px < bb.min.x || px > bb.max.x || pz < bb.min.z || pz > bb.max.z) return;
      if (bb.min.y > 0.4 || bb.max.y < -0.05) return;
      const m = o.material || {};
      const sz = { x: +(bb.max.x - bb.min.x).toFixed(1), y: +(bb.max.y - bb.min.y).toFixed(2), z: +(bb.max.z - bb.min.z).toFixed(1) };
      const chain = []; let q = o; while (q) { chain.push(q.name || q.type); q = q.parent; }
      res.push({ name: o.name || '-', geo: o.geometry.type, sz,
        col: m.color ? '#' + m.color.getHexString() : '-', map: !!m.map,
        emis: m.emissive ? '#' + m.emissive.getHexString() : '-', ei: m.emissiveIntensity,
        opacity: m.opacity, chain: chain.slice(0, 3).join(' < ') });
    });
    res.sort((a, b) => (b.sz.x * b.sz.z) - (a.sz.x * a.sz.z));
    return res.slice(0, 8);
  }, +x + 1.0, +z);
  console.log(JSON.stringify(out, null, 1));
  await b.close();
})();
