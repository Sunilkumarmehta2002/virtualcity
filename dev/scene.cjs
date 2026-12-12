// Dump the scene's mesh inventory: geometry, size, colour, texture presence.
// Usage: node scene.cjs <html-file> [maxY]
const p = require('puppeteer-core'), fs = require('fs');
const file = process.argv[2];
(async () => {
  const b = await p.launch({ headless: true, executablePath: '/usr/bin/google-chrome',
    args: ['--no-sandbox', '--enable-unsafe-swiftshader', '--use-gl=angle', '--use-angle=swiftshader'] });
  const pg = await b.newPage();
  const body = fs.readFileSync(file, 'utf8');
  await pg.setRequestInterception(true);
  pg.on('request', r => r.isNavigationRequest() ? r.respond({ status: 200, contentType: 'text/html', body }) : r.continue());
  await pg.goto('https://sunilkumarmehta2002.github.io/virtualcity/?t=s' + Date.now(), { waitUntil: 'domcontentloaded' });
  await pg.waitForSelector('#enterCity', { timeout: 90000 });
  await pg.click('#enterCity');
  await pg.waitForFunction(() => window.__vc?.scene, { timeout: 90000 });
  const rows = await pg.evaluate(() => {
    const out = [];
    window.__vc.scene.traverse(o => {
      if (!o.isMesh) return;
      const g = o.geometry, pr = g.parameters || {};
      const m = o.material || {};
      const col = m.color ? '#' + m.color.getHexString() : '-';
      out.push({pos:[+o.position.x.toFixed(1),+o.position.z.toFixed(1)],
        name: o.name || '', type: g.type,
        r: pr.radius ?? pr.outerRadius ?? null, h: pr.height ?? null,
        w: pr.width ?? null, d: pr.depth ?? null,
        col, map: !!m.map, inst: o.isInstancedMesh ? o.count : 0,
        y: +o.position.y.toFixed(2),
      });
    });
    return out;
  });
  const big = rows.filter(r => (r.y < 0.6) && r.map === false && ((r.w && r.w > 1.5) || (r.r && r.r > 1.5)) );
  for (const r of big) console.log([r.name||'-',r.type,'r='+r.r,'w='+r.w,'col='+r.col,'map='+r.map,'inst='+r.inst,'y='+r.y,'pos='+JSON.stringify(r.pos)].join(' | '));
  await b.close();
})();
