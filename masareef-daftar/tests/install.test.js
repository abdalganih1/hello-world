/* node tests/install.test.js [URL]: كرت التثبيت وخطواته حسب الجهاز، وجسر تطبيق الأندرويد. SHOTS=مجلد لحفظ صور. */
const { chromium, devices } = require('playwright'), path = require('path'), assert = require('assert'), local = require('./server'), SH = process.env.SHOTS;
(async () => {
  const S = process.argv[2] ? { base: process.argv[2] } : await local(), b = await chromium.launch(), errs = [];
  const open = async (d, init) => { const c = await b.newContext(d), p = await c.newPage(); p.setDefaultTimeout(8000); p.on('pageerror', e => errs.push(e.message)); if(init) await p.addInitScript(init); await p.goto(S.base); return p; };
  const shot = async (p, n) => { if(SH){ await p.waitForTimeout(300); await p.screenshot({ path: path.join(SH, n + '.png') }); } };
  const has = (p, re) => p.waitForFunction(r => new RegExp(r).test(document.querySelector('#sheet').innerText), re.source);
  const ios = devices['iPhone 13'], and = devices['Galaxy S9+'];

  const i = await open(ios); await shot(i, 'i1-home'); await i.click('.inst [data-a=install]'); await has(i, /إضافة إلى الشاشة الرئيسية/); assert.equal(await i.locator('#sheet a[href$=".apk"]').count(), 0); await shot(i, 'i2-ios');
  await i.click('#sheet [data-a=register]'); await i.waitForSelector('#form'); await i.click('[data-a=close]');
  await i.click('[data-a=noInst]'); assert.equal(await i.locator('.inst').count(), 0); await i.reload(); assert.equal(await i.locator('.inst').count(), 0);
  await i.click('[data-a=settings]'); await i.click('[data-a=install]'); await has(i, /زر المشاركة/);

  const a = await open(and); await a.click('.inst [data-a=install]'); await shot(a, 'i3-android'); assert.equal(await a.getAttribute('#sheet a.btn', 'href'), '/daftar.apk');
  const r = await a.evaluate(async () => { const r = await fetch('/daftar.apk'); return [r.status, new Uint8Array(await r.arrayBuffer()).slice(0, 2).join()]; }); assert.deepEqual(r, [200, '80,75']);
  // المتصفح بيقدر يثبّت لحاله: نافذته بتطلع دغري
  await a.click('[data-a=close]'); await a.evaluate(() => { const e = new Event('beforeinstallprompt'); e.prompt = () => { window.asked = 1; }; e.userChoice = Promise.resolve({}); dispatchEvent(e); }); await a.click('.inst [data-a=install]'); assert.equal(await a.evaluate(() => window.asked), 1); assert.equal(await a.locator('#sheet.show').count(), 0);

  // جوّا تطبيق الأندرويد: بلا كرت تثبيت، والصوت والمشاركة والحفظ من الجوال
  const w = await open(and, () => { window.calls = []; delete window.SpeechRecognition; delete window.webkitSpeechRecognition; window.DaftarApp = { hears: () => true, listen: l => { calls.push('listen ' + l); setTimeout(() => daftarHeard(['سجل دين باسم سامر 2000 كيلو رز']), 100); }, save: (n, t) => calls.push('save ' + n + ' ' + JSON.parse(t).app), share: t => calls.push('share ' + t) }; });
  assert.equal(await w.locator('.inst').count(), 0); await w.click('#mic'); await w.waitForSelector('#form [name=name]'); assert.equal(await w.inputValue('#form [name=name]'), 'سامر'); await w.click('#form .btn.p');
  await w.click('[data-a=settings]'); await w.click('[data-a=export]'); await w.evaluate(() => ACT.share('x')); assert.deepEqual((await w.evaluate(() => calls)).map(x => x.split(' ')[0]), ['listen', 'save', 'share']);
  assert.equal(await w.evaluate(async () => (await navigator.serviceWorker.getRegistrations()).length), 0);
  assert.deepEqual(errs, []); console.log('install ok'); await b.close(); if(S.srv) S.srv.close();
})().catch(e => { console.error(e); process.exit(1); });
