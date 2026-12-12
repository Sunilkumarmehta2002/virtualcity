// Tint ONE big ground layer red (keeping its texture map) and screenshot the groundshots view,
// to identify which layer the visible foreground is.
// Usage: node tint.cjs <html-file> <label> <which:circle|ring|terrain|none> <x> <z> <yaw> <pitch> [sky]
const p = require('puppeteer-core'), fs = require('fs');
const [file, label='tint', which='circle', x='14', z='17.6', yaw='-2.4736', pitch='-0.18', sky='day'] = process.argv.slice(2);
(async () => {
  const b = await p.launch({ headless: true, executablePath: '/usr/bin/google-chrome',
    args: ['--no-sandbox', '--enable-unsafe-swiftshader', '--use-gl=angle', '--use-angle=swiftshader'] });
  const pg = await b.newPage();
  await pg.setViewport({ width: 1000, height: 640 });
  const body = fs.readFileSync(file, 'utf8');
  await pg.setRequestInterception(true);
  pg.on('request', r => r.isNavigationRequest() ? r.respond({ status: 200, contentType: 'text/html', body }) : r.continue());
  await pg.goto('https://sunilkumarmehta2002.github.io/virtualcity/?t=tg' + Date.now(), { waitUntil: 'domcontentloaded' });
  await pg.waitForSelector('#enterCity', { timeout: 90000 });
  await pg.click('#enterCity');
  await pg.waitForFunction(() => window.__vc?.scene, { timeout: 90000 });
  await pg.click('#walkBtn');
  await pg.evaluate(v => Object.assign(__vc.walk, v), { x:+x, z:+z, yaw:+yaw, pitch:+pitch });
  const tagged = await pg.evaluate((which) => {
    const vc = window.__vc, out = [];
    vc.scene.updateMatrixWorld(true);
    vc.scene.traverse(o => {
      if (!o.isMesh || !o.geometry) return;
      if (!o.geometry.boundingBox) o.geometry.computeBoundingBox();
      const bb = o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld);
      const w = bb.max.x - bb.min.x, g = o.geometry.type;
      let tag = null;
      if (g === 'CircleGeometry' && w > 70 && w < 90) tag = 'circle';
      else if (g === 'RingGeometry' && w > 70 && w < 90) tag = 'ring';
      else if (g === 'BufferGeometry' && w > 600) tag = 'terrain';
      if (!tag || tag !== which) return;
      const mats = Array.isArray(o.material) ? o.material : [o.material];
      for (const m of mats) { if (m && m.color) { m.color.setHex(0xff0000); m.needsUpdate = true; } }
      out.push({ tag, w: +w.toFixed(1) });
    });
    return out;
  }, which);
  await new Promise(r => setTimeout(r, 1200));
  const f = '/home/sandbox/vc/repo/dev/out/' + label + '.png';
  await pg.screenshot({ path: f });
  console.log(JSON.stringify({ tagged, file: f }));
  await b.close();
})();
