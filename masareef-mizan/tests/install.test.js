/* node tests/install.test.js [URL]   شروط التثبيت، وتنزيل تطبيق أندرويد */
const { chromium } = require('playwright'), path = require('path'), assert = require('assert');
(async () => {
  const L = process.argv[2] ? { base: process.argv[2] } : await require('./server')(), b = await chromium.launch(), A = 'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Mobile Safari/537.36';
  const open = async ua => { const c = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, userAgent: ua }), p = await c.newPage(); p.setDefaultTimeout(12000); await p.goto(L.base); return p; };
  const p = await open(A);
  if(process.argv[2]){ await p.evaluate(() => navigator.serviceWorker.ready); const s = await p.context().newCDPSession(p); assert.deepEqual((await s.send('Page.getInstallabilityErrors')).installabilityErrors, []); }
  /* أندرويد: ملف التطبيق مباشرة، حتى لو المتصفح عرض تثبيت */
  await p.click('#authInst'); const href = await p.getAttribute('#instSteps a', 'href'); assert.equal(href, 'masareef.apk');
  const f = await p.request.get(new URL(href, L.base).href); assert.equal(f.status(), 200); assert.match(f.headers()['content-type'], /android\.package-archive/); assert.equal((await f.body()).subarray(0, 2).toString(), 'PK');
  await p.waitForTimeout(400); if(process.env.SHOTS) await p.screenshot({ path: path.join(process.env.SHOTS, 'inst.png') });
  /* جوا التطبيق: بلا أزرار تثبيت، ووضع خفيف، والتصدير من نافذة الحفظ */
  const m = await open(A + ' MasareefApp/1'); assert.equal(await m.isVisible('#authInst'), false); assert.equal(await m.evaluate(() => { document.body.classList.add('worker'); const v = $('#wInst').offsetParent; document.body.classList.remove('worker'); return v; }), null); assert.equal(await m.evaluate(() => document.documentElement.classList.contains('nogap')), false); assert.equal(await m.evaluate(() => document.documentElement.classList.contains('lite')), true);
  assert.equal(await m.evaluate(() => { let n; window.MasareefApp = { save: (a, b) => { n = a + (JSON.parse(b).txs ? '' : '?'); } }; exportData(); return n; }), await m.evaluate(() => 'masareef-mizan-' + todayStr() + '.json'));
  console.log('install ok'); await b.close(); if(L.srv) L.srv.close();
})().catch(e => { console.error(String(e.stack || e).slice(0, 900)); process.exit(1); });
