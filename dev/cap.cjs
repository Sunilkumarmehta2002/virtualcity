// Report the renderer's max anisotropy and the floor texture's current anisotropy.
const p = require('puppeteer-core'), fs = require('fs');
const file = process.argv[2] || 'build/b340.html';
(async () => {
  const b = await p.launch({ headless: true, executablePath: '/usr/bin/google-chrome',
    args: ['--no-sandbox', '--enable-unsafe-swiftshader', '--use-gl=angle', '--use-angle=swiftshader'] });
  const pg = await b.newPage();
  const body = fs.readFileSync(file, 'utf8');
  await pg.setRequestInterception(true);
  pg.on('request', r => r.isNavigationRequest() ? r.respond({ status: 200, contentType: 'text/html', body }) : r.continue());
  await pg.goto('https://sunilkumarmehta2002.github.io/virtualcity/?t=cap' + Date.now(), { waitUntil: 'domcontentloaded' });
  await pg.waitForSelector('#enterCity', { timeout: 90000 });
  await pg.click('#enterCity');
  await pg.waitForFunction(() => window.__vc?.scene, { timeout: 90000 });
  console.log(JSON.stringify(await pg.evaluate(() => {
    const vc = window.__vc, out = { max: null, floors: [] };
    try { out.max = vc.renderer.capabilities.getMaxAnisotropy(); } catch (e) { out.max = 'err:' + e.message; }
    vc.scene.updateMatrixWorld(true);
    vc.scene.traverse(o => {
      if (!o.isMesh || !o.geometry) return;
      if (o.geometry.type !== 'CircleGeometry') return;
      if (!o.geometry.boundingBox) o.geometry.computeBoundingBox();
      const bb = o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld);
      if (bb.max.x - bb.min.x < 70) return;
      const m = o.material || {};
      out.floors.push({ aniso: m.map ? m.map.anisotropy : null,
        mapImg: m.map && m.map.image ? (m.map.image.width + 'x' + m.map.image.height) : null,
        mips: m.map ? m.map.generateMipmaps : null, minF: m.map ? m.map.minFilter : null });
    });
    return out;
  })));
  await b.close();
})();
