// Tint the big ground layers with distinct flat colours and screenshot, to see which one
// the visible foreground actually is.
// Usage: node colorprobe.cjs <html-file> <label> <x> <z> <yaw> <pitch> [sky]
const p = require('puppeteer-core'), fs = require('fs');
const [file, label='cp', x='14', z='17.6', yaw='-1.5708', pitch='-0.18', sky='day'] = process.argv.slice(2);
(async () => {
  const b = await p.launch({ headless: true, executablePath: '/usr/bin/google-chrome',
    args: ['--no-sandbox', '--enable-unsafe-swiftshader', '--use-gl=angle', '--use-angle=swiftshader'] });
  const pg = await b.newPage();
  await pg.setViewport({ width: 1000, height: 640 });
  const body = fs.readFileSync(file, 'utf8');
  await pg.setRequestInterception(true);
  pg.on('request', r => r.isNavigationRequest() ? r.respond({ status: 200, contentType: 'text/html', body }) : r.continue());
  await pg.goto('https://sunilkumarmehta2002.github.io/virtualcity/?t=cp' + Date.now(), { waitUntil: 'domcontentloaded' });
  await pg.waitForSelector('#enterCity', { timeout: 90000 });
  await pg.click('#enterCity');
  await pg.waitForFunction(() => window.__vc?.scene, { timeout: 90000 });
  if (sky) await pg.evaluate(s => window.__vc.setSky ? window.__vc.setSky(s) : null, sky);
  await pg.click('#walkBtn');
  await pg.evaluate(v => Object.assign(__vc.walk, v), { x:+x, z:+z, yaw:+yaw, pitch:+pitch });
  const tagged = await pg.evaluate(() => {
    const vc = window.__vc, out = [];
    vc.scene.updateMatrixWorld(true);
    vc.scene.traverse(o => {
      if (!o.isMesh || !o.geometry) return;
      if (!o.geometry.boundingBox) o.geometry.computeBoundingBox();
      const bb = o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld);
      const w = bb.max.x - bb.min.x, d = bb.max.z - bb.min.z;
      const g = o.geometry.type;
      let tag = null;
      if (g === 'CircleGeometry' && w > 70 && w < 90) tag = ['plaza-floor-circle', 0xff0000];
      else if (g === 'RingGeometry' && w > 70 && w < 90) tag = ['meadow-ring', 0x0000ff];
      else if (g === 'BufferGeometry' && w > 600) tag = ['terrain-700', 0x00ff00];
      if (!tag) return;
      const mats = Array.isArray(o.material) ? o.material : [o.material];
      for (const m of mats) {
        if (!m || !m.color) continue;
        if (m.map) m.map = null;
        if (m.emissive) { m.emissive.setHex(0x000000); m.emissiveIntensity = 0; }
        m.color.setHex(tag[1]); m.opacity = 1; m.transparent = false; m.needsUpdate = true;
      }
      out.push({ tag: tag[0], geo: g, w: +w.toFixed(1), y: [+bb.min.y.toFixed(2), +bb.max.y.toFixed(2)] });
    });
    return out;
  });
  await new Promise(r => setTimeout(r, 1200));
  const f = '/home/sandbox/vc/repo/dev/out/' + label + '.png';
  await pg.screenshot({ path: f });
  console.log(JSON.stringify({ tagged, file: f }));
  await b.close();
})();
