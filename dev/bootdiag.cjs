const p = require('puppeteer-core');
(async () => {
  const b = await p.launch({ headless: true, executablePath: '/usr/bin/google-chrome',
    args: ['--no-sandbox', '--enable-unsafe-swiftshader', '--use-gl=angle', '--use-angle=swiftshader'] });
  const pg = await b.newPage();
  const parts = [], failed = [], console_ = [], errs = [];
  pg.on('pageerror', e => errs.push(e.message));
  pg.on('console', m => console_.push(m.type() + ':' + m.text().slice(0, 120)));
  pg.on('requestfailed', r => failed.push(r.url().split('/').pop() + ' ' + (r.failure() || {}).errorText));
  const nf = [];
  pg.on('response', r => { const u = r.url(); if (/b344-\d+\.txt/.test(u)) parts.push(r.status()); if (r.status() >= 400) nf.push(r.status() + ' ' + u); });
  await pg.goto('https://sunilkumarmehta2002.github.io/virtualcity/?t=' + Date.now(), { waitUntil: 'domcontentloaded', timeout: 60000 });
  await new Promise(r => setTimeout(r, 25000));
  const st = await pg.evaluate(() => ({ ready: document.readyState, enter: !!document.querySelector('#enterCity'),
    vc: typeof window.__vc, bodyLen: document.body.innerHTML.length, scripts: document.scripts.length }));
  console.log('parts', parts.length, JSON.stringify(parts));
  console.log('failed', JSON.stringify(failed));
  console.log('http>=400', JSON.stringify(nf));
  console.log('errs', JSON.stringify(errs));
  console.log('console', JSON.stringify(console_.slice(0, 12)));
  console.log('state', JSON.stringify(st));
  await b.close();
})();
