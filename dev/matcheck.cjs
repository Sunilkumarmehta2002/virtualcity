const p = require('puppeteer-core'), fs = require('fs');
const file = process.argv[2];
(async () => {
  const b = await p.launch({ headless: true, executablePath: '/usr/bin/google-chrome',
    args: ['--no-sandbox', '--enable-unsafe-swiftshader', '--use-gl=angle', '--use-angle=swiftshader'] });
  const pg = await b.newPage();
  const body = fs.readFileSync(file, 'utf8');
  await pg.setRequestInterception(true);
  pg.on('request', r => r.isNavigationRequest() ? r.respond({ status: 200, contentType: 'text/html', body }) : r.continue());
  await pg.goto('https://sunilkumarmehta2002.github.io/virtualcity/?t=mc' + Date.now(), { waitUntil: 'domcontentloaded' });
  await pg.waitForSelector('#enterCity', { timeout: 90000 });
  await pg.click('#enterCity');
  await pg.waitForFunction(() => window.__vc?.scene, { timeout: 90000 });
  await new Promise(r => setTimeout(r, 4000));
  const out = await pg.evaluate(() => {
    const vc = window.__vc, seen = new Set(), rows = [];
    vc.scene.traverse(o => {
      if (!o.isMesh) return;
      const ms = Array.isArray(o.material) ? o.material : [o.material];
      for (const m of ms) {
        if (!m || !m.alphaTest) continue;
        if (seen.has(m.uuid)) continue; seen.add(m.uuid);
        rows.push({ col: m.color ? '#' + m.color.getHexString() : '-', at: m.alphaTest,
          map: !!m.map, px: m.map && m.map.image ? (m.map.image.width + 'x' + m.map.image.height) : null,
          src: m.map && m.map.image && m.map.image.src ? m.map.image.src.slice(0, 30) : null });
      }
    });
    return rows;
  });
  console.log(JSON.stringify(out).slice(0, 700));
  await b.close();
})();
