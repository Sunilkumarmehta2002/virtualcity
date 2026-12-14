// Phone-width walking check: enter the city, then walk with touch on the joystick.
// node mobilewalk.cjs [live|file.html]
const p = require('puppeteer-core'), fs = require('fs');
const src = process.argv[2] || 'live';
const OUT = 'out';
fs.mkdirSync(OUT, { recursive: true });
const sleep = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const b = await p.launch({ headless: true, executablePath: '/usr/bin/google-chrome',
    args: ['--no-sandbox', '--enable-unsafe-swiftshader', '--use-gl=angle', '--use-angle=swiftshader'] });
  const pg = await b.newPage(), errs = [];
  pg.on('pageerror', e => errs.push(e.message));
  await pg.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
  if (src !== 'live') {
    const body = fs.readFileSync(src, 'utf8');
    await pg.setRequestInterception(true);
    pg.on('request', r => r.isNavigationRequest() ? r.respond({ status: 200, contentType: 'text/html', body }) : r.continue());
  }
  await pg.goto('https://sunilkumarmehta2002.github.io/virtualcity/?mw=' + Date.now(), { waitUntil: 'domcontentloaded', timeout: 30000 });
  await pg.waitForSelector('#enterCity', { timeout: 60000 });
  await pg.waitForFunction(() => { const x = document.getElementById('enterCity'); return x && !x.disabled; }, { timeout: 90000 });
  await pg.tap('#enterCity');
  await pg.waitForFunction(() => window.__vc?.scene, { timeout: 90000 });
  await pg.tap('#walkBtn');
  await sleep(800);
  console.log('mode', JSON.stringify(await pg.evaluate(() => ({ walking: !!(window.__vc && window.__vc.walking), keys: Object.keys(window.__vc || {}) }))));
  const walkers = await pg.evaluate(() => {
    const out = [];
    document.querySelectorAll('*').forEach(el => {
      const idc = (el.id || '') + ' ' + (el.className && el.className.toString ? el.className.toString() : '');
      if (/joy|stick|pad|dpad|walk/i.test(idc)) {
        const r = el.getBoundingClientRect();
        if (r.width > 20 && r.height > 20) out.push({ tag: el.tagName, id: el.id, cls: idc.slice(0, 40), x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height) });
      }
    });
    return out;
  });
  console.log('candidates', JSON.stringify(walkers));
  const pos = () => pg.evaluate(() => ({ x: +__vc.walk.x.toFixed(2), z: +__vc.walk.z.toFixed(2), yaw: +__vc.walk.yaw.toFixed(2) }));
  console.log('start', JSON.stringify(await pos()));
  await pg.screenshot({ path: `${OUT}/mobile-walk-0.png` });
  // Walk with the on-screen joystick: press the knob, push it up, hold, release.
  const joy = walkers.find(w => w.id === 'walkJoy');
  const knob = walkers.find(w => w.id === 'walkKnob');
  const t = pg.touchscreen;
  if (joy && knob) {
    const cx = knob.x + knob.w / 2, cy = knob.y + knob.h / 2;
    for (let i = 0; i < 3; i++) {
      await t.touchStart(cx, cy);
      for (let k = 1; k <= 5; k++) { await t.touchMove(cx, cy - k * 8); await sleep(40); }
      await sleep(900);
      await t.touchEnd();
      await sleep(250);
      console.log('after joystick push ' + i, JSON.stringify(await pos()));
    }
  } else console.log('joystick not found');
  await pg.screenshot({ path: `${OUT}/mobile-walk-1.png` });
  console.log('end', JSON.stringify(await pos()));
  console.log('errors', JSON.stringify(errs));
  await b.close();
})();
