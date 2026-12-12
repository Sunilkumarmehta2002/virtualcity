// One walking-level screenshot from an exact camera. Usage:
// node peek.cjs <html-file> <label> <x> <z> <yaw> <pitch> [sky]
const p = require('puppeteer-core'), fs = require('fs'), path = require('path');
const [file, label = 'peek', x = '10', z = '0', yaw = '0', pitch = '-0.4', sky = 'day'] = process.argv.slice(2);
const OUT = path.join(__dirname, 'out'); fs.mkdirSync(OUT, { recursive: true });
(async () => {
  const b = await p.launch({ headless: true, executablePath: '/usr/bin/google-chrome',
    args: ['--no-sandbox', '--enable-unsafe-swiftshader', '--use-gl=angle', '--use-angle=swiftshader'] });
  const pg = await b.newPage(), errs = [];
  pg.on('pageerror', e => errs.push(e.message));
  await pg.setViewport({ width: 1000, height: 640 });
  if (file !== 'live') {
    const body = fs.readFileSync(file, 'utf8');
    await pg.setRequestInterception(true);
    pg.on('request', r => r.isNavigationRequest() ? r.respond({ status: 200, contentType: 'text/html', body }) : r.continue());
  }
  await pg.goto('https://sunilkumarmehta2002.github.io/virtualcity/?t=' + label + Date.now(), { waitUntil: 'domcontentloaded' });
  await pg.waitForSelector('#enterCity', { timeout: 90000 });
  await pg.click('#enterCity');
  await pg.waitForFunction(() => window.__vc?.scene, { timeout: 90000 });
  await pg.click('#walkBtn');
  await pg.click(`[data-sky=${sky}]`);
  await new Promise(r => setTimeout(r, 600));
  await pg.evaluate(v => Object.assign(__vc.walk, v), { x: +x, z: +z, yaw: +yaw, pitch: +pitch });
  await new Promise(r => setTimeout(r, 1100));
  await pg.screenshot({ path: `${OUT}/${label}.png` });
  console.log(label, 'errors', JSON.stringify(errs));
  await b.close();
})();
