// One ground-level shot, same camera maths as groundshots.cjs, optionally tinting one
// big ground layer red to identify what the visible foreground really is.
// Usage: node gshot.cjs <html-file> <label> <angle> [sky] [which:circle|ring|terrain]
const p = require('puppeteer-core'), fs = require('fs'), path = require('path');
const [file, label='g', ang='0.9', sky='day', which=''] = process.argv.slice(2);
const OUT = path.join(__dirname, 'out'); fs.mkdirSync(OUT, { recursive: true });
const rad = 22.5;
(async () => {
  const b = await p.launch({ headless: true, executablePath: '/usr/bin/google-chrome',
    args: ['--no-sandbox', '--enable-unsafe-swiftshader', '--use-gl=angle', '--use-angle=swiftshader'] });
  const pg = await b.newPage(), errs = [];
  pg.on('pageerror', e => errs.push(e.message));
  await pg.setViewport({ width: 1000, height: 640 });
  const body = fs.readFileSync(file, 'utf8');
  await pg.setRequestInterception(true);
  pg.on('request', r => r.isNavigationRequest() ? r.respond({ status: 200, contentType: 'text/html', body }) : r.continue());
  await pg.goto('https://sunilkumarmehta2002.github.io/virtualcity/?t=' + label, { waitUntil: 'domcontentloaded' });
  await pg.waitForSelector('#enterCity', { timeout: 60000 });
  await pg.click('#enterCity');
  await pg.waitForFunction(() => window.__vc?.scene, { timeout: 60000 });
  await pg.click('#walkBtn');
  await pg.click(`[data-sky=${sky}]`);
  const a = parseFloat(ang);
  const x = Math.cos(a) * rad, z = Math.sin(a) * rad;
  await pg.evaluate(v => Object.assign(__vc.walk, v), { x, z, yaw: Math.atan2(-Math.cos(a), -Math.sin(a)), pitch: -0.18 });
  await new Promise(res => setTimeout(res, 900));
  if (which) {
    await pg.evaluate((which) => {
      const vc = window.__vc; vc.scene.updateMatrixWorld(true);
      vc.scene.traverse(o => {
        if (!o.isMesh || !o.geometry) return;
        if (!o.geometry.boundingBox) o.geometry.computeBoundingBox();
        const bb = o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld);
        const w = bb.max.x - bb.min.x, g = o.geometry.type;
        let tag = null;
        if (g === 'CircleGeometry' && w > 70 && w < 90) tag = 'circle';
        else if (g === 'RingGeometry' && w > 70 && w < 90) tag = 'ring';
        else if (g === 'BufferGeometry' && w > 600) tag = 'terrain';
        if (tag !== which) return;
        const mats = Array.isArray(o.material) ? o.material : [o.material];
        for (const m of mats) if (m && m.color) { m.color.setHex(0xff0000); m.needsUpdate = true; }
      });
    }, which);
    await new Promise(res => setTimeout(res, 900));
  }
  const f = `${OUT}/${label}.png`;
  await pg.screenshot({ path: f });
  console.log(label, 'errors', JSON.stringify(errs), f);
  await b.close();
})();
