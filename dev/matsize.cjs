// Inventory small-texture materials: image size, colour, mesh count.
// Usage: node matsize.cjs <file> [maxPx]
const p = require('puppeteer-core'), fs = require('fs');
const [file, maxPx='256'] = process.argv.slice(2);
(async () => {
  const b = await p.launch({ headless: true, executablePath: '/usr/bin/google-chrome',
    args: ['--no-sandbox', '--enable-unsafe-swiftshader', '--use-gl=angle', '--use-angle=swiftshader'] });
  const pg = await b.newPage();
  const body = fs.readFileSync(file, 'utf8');
  await pg.setRequestInterception(true);
  pg.on('request', r => r.isNavigationRequest() ? r.respond({ status: 200, contentType: 'text/html', body }) : r.continue());
  await pg.goto('https://sunilkumarmehta2002.github.io/virtualcity/?t=ms' + Date.now(), { waitUntil: 'domcontentloaded' });
  await pg.waitForSelector('#enterCity', { timeout: 90000 });
  await pg.click('#enterCity');
  await pg.waitForFunction(() => window.__vc?.scene, { timeout: 90000 });
  const rows = await pg.evaluate((maxPx) => {
    const vc = window.__vc, acc = new Map();
    vc.scene.updateMatrixWorld(true);
    vc.scene.traverse(o => {
      if (!o.isMesh) return;
      const ms = Array.isArray(o.material) ? o.material : [o.material];
      for (const m of ms) {
        if (!m || !m.map || !m.map.image) continue;
        const w = m.map.image.width || 0;
        if (w > maxPx) continue;
        const key = m.color ? m.color.getHexString() : 'none';
        const e = acc.get(key) || { col: key, px: w, n: 0, repeat: m.map.repeat ? [m.map.repeat.x, m.map.repeat.y] : null, rough: m.roughness };
        e.n++;
        acc.set(key, e);
      }
    });
    return [...acc.values()].sort((a, b) => b.n - a.n);
  }, +maxPx);
  for (const r of rows) console.log([ 'col=' + r.col, 'px=' + r.px, 'n=' + r.n, 'repeat=' + JSON.stringify(r.repeat), 'rough=' + r.rough ].join(' | '));
  await b.close();
})();
