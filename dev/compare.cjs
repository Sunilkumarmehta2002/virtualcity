// Shoot two builds with identical camera, viewport, sky and settle time so the
// only difference is the build. Usage: node compare.cjs <label> <live|file.html> <live|file.html>
const p = require('puppeteer-core'), fs = require('fs'), path = require('path');
const [label = 'cmp', srcA = 'live', srcB = 'live', vname = 'along'] = process.argv.slice(2);
const OUT = path.join(__dirname, 'out'); fs.mkdirSync(OUT, { recursive: true });
const views = {
  along: { x: 26.2, z: 0, yaw: Math.atan2(0, -1), pitch: -0.42 },
  plaza: { x: 22.5, z: 0, yaw: Math.atan2(-1, 0), pitch: -0.18 },
  mid: { x: 16, z: 0, yaw: Math.atan2(-1, 0), pitch: -0.22 },
};
const view = views[vname] || views.along;
(async () => {
  const b = await p.launch({ headless: true, executablePath: '/usr/bin/google-chrome',
    args: ['--no-sandbox', '--enable-unsafe-swiftshader', '--use-gl=angle', '--use-angle=swiftshader'] });
  const shoot = async (src, tag) => {
    const pg = await b.newPage(), errs = [];
    pg.on('pageerror', e => errs.push(e.message));
    await pg.setViewport({ width: 1000, height: 640 });
    const local = src !== 'live';
    if (local) {
      const body = fs.readFileSync(src, 'utf8');
      await pg.setRequestInterception(true);
      pg.on('request', r => r.isNavigationRequest() ? r.respond({ status: 200, contentType: 'text/html', body }) : r.continue());
    }
    await pg.goto('https://sunilkumarmehta2002.github.io/virtualcity/?t=' + tag + Date.now(), { waitUntil: 'domcontentloaded' });
    await pg.waitForSelector('#enterCity', { timeout: 90000 });
    await pg.click('#enterCity');
    await pg.waitForFunction(() => window.__vc?.scene, { timeout: 90000 });
    await pg.click('#walkBtn');
    await pg.click('[data-sky=day]');
    await new Promise(r => setTimeout(r, 600));
    await pg.evaluate(o => Object.assign(__vc.walk, o), view);
    await new Promise(r => setTimeout(r, 1200));
    await pg.screenshot({ path: `${OUT}/${label}-${tag}.png` });
    console.log(tag, 'errors', JSON.stringify(errs));
    await pg.close();
  };
  await shoot(srcA, 'A');
  await shoot(srcB, 'B');
  await b.close();
})();
