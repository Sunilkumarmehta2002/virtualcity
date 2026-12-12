// Throttled load measurement on the live page: mobile viewport, Fast 3G, 4x CPU slowdown.
// Usage: node perf.cjs [url]
const p = require('puppeteer-core');
const url = process.argv[2] || 'https://sunilkumarmehta2002.github.io/virtualcity/';
(async () => {
  const b = await p.launch({ headless: true, executablePath: '/usr/bin/google-chrome',
    args: ['--no-sandbox', '--enable-unsafe-swiftshader', '--use-gl=angle', '--use-angle=swiftshader'] });
  const pg = await b.newPage();
  await pg.setViewport({ width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  const cdp = await pg.target().createCDPSession();
  await cdp.send('Network.enable');
  await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 150,
    downloadThroughput: Math.round(1.6 * 1024 * 1024 / 8), uploadThroughput: Math.round(750 * 1024 / 8) });
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: +(process.argv[3] || 4) });
  let bytes = 0, reqs = 0;
  cdp.on('Network.loadingFinished', e => { bytes += e.encodedDataLength; reqs++; });
  const t0 = Date.now();
  await pg.goto(url + '?t=' + Date.now(), { waitUntil: 'domcontentloaded', timeout: 110000 });
  let tEnter = null, tScene = null;
  try { await pg.waitForSelector('#enterCity', { timeout: 100000 }); tEnter = Date.now() - t0; } catch (e) {}
  if (tEnter !== null) {
    await pg.click('#enterCity');
    try { await pg.waitForFunction(() => window.__vc && window.__vc.scene, { timeout: 60000 }); tScene = Date.now() - t0; } catch (e) {}
  }
  console.log(JSON.stringify({ tEnterMs: tEnter, tSceneMs: tScene, requests: reqs,
    transferredKB: Math.round(bytes / 1024), loadavg: require('fs').readFileSync('/proc/loadavg', 'utf8').split(' ')[0] }));
  await b.close();
})();
