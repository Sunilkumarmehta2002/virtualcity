const p = require('puppeteer-core'), fs = require('fs');
const file = process.argv[2];
(async () => {
  const b = await p.launch({ headless: true, executablePath: '/usr/bin/google-chrome',
    args: ['--no-sandbox', '--enable-unsafe-swiftshader', '--use-gl=angle', '--use-angle=swiftshader'] });
  const pg = await b.newPage(), errs=[];
  pg.on('pageerror', e => errs.push(e.message));
  pg.on('console', m => { if (m.type()==='error') errs.push('console:'+m.text().slice(0,120)); });
  const body = fs.readFileSync(file, 'utf8');
  await pg.setRequestInterception(true);
  pg.on('request', r => r.isNavigationRequest() ? r.respond({ status: 200, contentType: 'text/html', body }) : r.continue());
  await pg.goto('https://sunilkumarmehta2002.github.io/virtualcity/?t=sc' + Date.now(), { waitUntil: 'domcontentloaded' });
  await new Promise(r => setTimeout(r, 2500));
  const t = await pg.evaluate(() => typeof window.__deferredTex);
  console.log('typeof __deferredTex =', t, 'errs', JSON.stringify(errs.slice(0,4)));
  await b.close();
})();
