// Tight close-ups of the plaza edge stones, to judge whether they read as
// seated on the lawn. Usage: node edgeclose.cjs <html-file> <label> [sky]
const p = require('puppeteer-core'), fs = require('fs'), path = require('path');
const [file, label = 'edge', sky = 'day'] = process.argv.slice(2);
const OUT = path.join(__dirname, 'out'); fs.mkdirSync(OUT, { recursive: true });
const views = [
  { n: 'along', x: 26.2, z: 0, yaw: Math.atan2(0, -1), pitch: -0.42 },
  { n: 'out', x: 24.6, z: 0, yaw: Math.atan2(-1, 0), pitch: -0.55 },
  { n: 'in', x: 27.8, z: 0, yaw: Math.atan2(1, 0), pitch: -0.62 },
  { n: 'tight', x: 25.1, z: 0, yaw: Math.atan2(-1, 0), pitch: -0.8 },
];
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
  for (const v of views) {
    await pg.evaluate(o => Object.assign(__vc.walk, o), v);
    await new Promise(r => setTimeout(r, 900));
    await pg.screenshot({ path: `${OUT}/${label}-${v.n}.png` });
  }
  console.log(label, 'errors', JSON.stringify(errs));
  await b.close();
})();
