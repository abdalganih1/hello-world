/* node tests/install.test.js [URL]   شروط التثبيت، ومساعدة شاومي */
const { chromium } = require('playwright'), path = require('path'), assert = require('assert');
(async () => {
  const L = process.argv[2] ? { base: process.argv[2] } : await require('./server')(), b = await chromium.launch(), A = 'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Mobile Safari/537.36';
  const open = async ua => { const c = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, userAgent: ua }), p = await c.newPage(); p.setDefaultTimeout(12000); await p.goto(L.base); return p; };
  const p = await open(A);
  if(process.argv[2]){ await p.evaluate(() => navigator.serviceWorker.ready); const s = await p.context().newCDPSession(p); assert.deepEqual((await s.send('Page.getInstallabilityErrors')).installabilityErrors, []); }
  await p.evaluate(() => { installEvt = null; }); await p.click('#authInst'); assert.match(await p.textContent('#instNote'), /اختصارات الشاشة الرئيسية/); assert.equal(await p.locator('#instSteps a').count(), 0); await p.click('#instClose');
  /* وافق وما وصل خبر التثبيت: منعرض الحل، وشريط التثبيت ما بيختفي */
  await p.clock.install();
  await p.evaluate(() => { const e = new Event('beforeinstallprompt', { cancelable: true }); e.prompt = () => {}; e.userChoice = Promise.resolve({ outcome: 'accepted' }); dispatchEvent(e); });
  await p.click('#authInst'); assert.equal(await p.isVisible('#inst'), false); await p.clock.runFor(26000); assert.match(await p.textContent('#instNote'), /ما وصل تأكيد/); assert.equal(await p.isVisible('#inst'), true);
  assert.equal(await p.evaluate(() => localStorage.getItem('mizan.noinst')), null);
  await p.evaluate(() => dispatchEvent(new Event('appinstalled'))); await p.waitForSelector('#inst', { state: 'hidden' });
  /* متصفح شاومي: زر يفتحه بـ Chrome */
  const m = await open(A + ' XiaoMi/MiuiBrowser/14.1'); await m.evaluate(() => { installEvt = null; }); await m.click('#authInst'); assert.match(await m.getAttribute('#instSteps a', 'href'), /^intent:\/\/.+package=com\.android\.chrome;end$/);
  await m.waitForTimeout(400); if(process.env.SHOTS) await m.screenshot({ path: path.join(process.env.SHOTS, 'inst-mi.png') });
  await m.click('#instClose'); await m.waitForTimeout(400); if(process.env.SHOTS) await m.screenshot({ path: path.join(process.env.SHOTS, 'auth.png') });
  console.log('install ok'); await b.close(); if(L.srv) L.srv.close();
})().catch(e => { console.error(String(e.stack || e).slice(0, 900)); process.exit(1); });
