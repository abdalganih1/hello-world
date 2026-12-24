/* node tests/worker.test.js [URL]   صلاحيات العامل: باركودين، دخل بس، أوفلاين، وإلغاء الباركود */
const { chromium } = require('playwright'), path = require('path'), assert = require('assert');
(async () => {
  const L = process.argv[2] ? { base: process.argv[2] } : await require('./server')(), base = L.base;
  const b = await chromium.launch(), errs = [];
  const device = async (url = base) => {
    const c = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 }), p = await c.newPage();
    p.setDefaultTimeout(12000); p.on('pageerror', e => errs.push(e.message)); p.on('dialog', d => { errs.push('نافذة: ' + d.message()); d.accept(); });
    await p.goto(url); return p;
  };
  const shot = (p, n) => process.env.SHOTS ? p.waitForTimeout(500).then(() => p.screenshot({ path: path.join(process.env.SHOTS, n + '.png') })) : null;
  const sent = p => p.waitForFunction(() => wk && wk.ok && !wBusy && wk.txs.every(t => t.sent));
  const sync = p => p.evaluate(async () => { await waitIdle(); return syncNow('t'); });

  /* المدير: حساب، حركة، وباركودين مختلفين */
  const m = await device(); await m.click('#authSwap');
  await m.fill('#aPhone', '999' + String(Math.floor(Math.random() * 1e9)).padStart(9, '0')); await m.fill('#aPass', 'secret-1'); await m.fill('#aPass2', 'secret-1'); await m.click('#authGo');
  await m.waitForFunction(() => sync.cfg && sync.lastOk && !sync.busy);
  await m.click('#prices [data-price="SYP:400"]');
  await m.click('.bottomnav [data-view=settings]'); const mLink = await m.inputValue('#syncLink');
  await m.click('#qrTab [data-qr=worker]'); await m.waitForFunction(() => $('#syncLink').value.includes('#worker=')); const wLink = await m.inputValue('#syncLink'); await shot(m, 'qr-worker');
  const secret = mLink.match(/sync=([^&]+)/)[1]; assert(!wLink.includes(secret) && wLink !== mLink);
  await m.click('#qrTab [data-qr=manager]'); assert.equal(await m.inputValue('#syncLink'), mLink);

  /* العامل: مسح الباركود المرسوم نفسه → صفحة وحدة */
  const w = await device(); await w.evaluate(l => joinQr(new URLSearchParams(l.split('#')[1])), wLink); await w.waitForSelector('body.worker');
  for(const s of ['.bottomnav', '#fab', 'main', '.topbar', '#auth', '#prices', '#quick']) assert.equal(await w.isVisible(s), false, s);
  assert.deepEqual(await w.$$eval('#wPrices button', l => l.map(x => x.textContent)), ['50', '100', '150', '400']);
  assert.doesNotMatch(await w.innerText('#worker'), /مصروف|حذف|تقارير|إعدادات|تسعيرة/);
  await w.click('#wPrices [data-v="150"]'); await w.fill('#wAmount', '٧٠'); await w.fill('#wNote', 'ميزان'); await w.click('#wAdd'); await sent(w);
  assert.equal(await sync(m), 'synced');
  assert.deepEqual(await m.evaluate(() => db.txs.filter(t => t.id.startsWith('w_')).map(t => [t.type, t.amount, t.note, personName(t.person)]).sort((a, b) => a[1] - b[1])), [['income', 70, 'ميزان', 'العامل'], ['income', 150, '', 'العامل']]);
  assert.equal(await m.evaluate(() => drawerCash().SYP), 620); await shot(w, 'worker');
  assert.equal(await sync(m), 'synced'); assert.equal(await m.evaluate(() => db.txs.length), 3);        // ما بتتكرر

  /* أوفلاين: فتح من جديد وتسجيل، وبتنبعت لما يرجع النت */
  await w.evaluate(() => navigator.serviceWorker.ready); await w.context().setOffline(true); await w.reload(); await w.waitForSelector('body.worker');
  await w.click('#wPrices [data-v="50"]'); await w.waitForFunction(() => !wBusy); assert.match(await w.textContent('#wStatus'), /بدون نت/);
  await w.context().setOffline(false); await w.evaluate(() => flushWorker()); await sent(w); await sync(m);
  assert.equal(await m.evaluate(() => drawerCash().SYP), 670);

  /* المدير حذف حركة عامل: ما بترجع. وتغيير التسعيرات بيوصل للعامل */
  await m.evaluate(() => { const t = db.txs.find(x => x.amount === 50); openSheet(t); deleteTx(); setPrice('SYP:250', false); }); await sync(m); await sync(m);
  assert.equal(await m.evaluate(() => drawerCash().SYP), 620);
  await w.evaluate(async () => { while(wBusy) await new Promise(r => setTimeout(r, 50)); await flushWorker(); }); assert.equal(await w.locator('#wPrices [data-v="250"]').count(), 1);

  /* محاولات تجاوز من جهاز العامل: مصروف، سالب، قراءة، مسح، إغلاق، وفتح السجل بمفتاحه */
  const hack = await w.evaluate(async () => {
    const d = await syncDerive(wk.w), seal = t => syncSeal(d.key, d.roomId, { txs: [t] }), o = {};
    o.add = (await inboxCall(d.roomId, { op: 'add', items: [
      { id: 'hack-expense', blob: await seal({ type: 'expense', amount: 5, id: 'x', person: 'p_omar', currency: 'USD', date: '1999-01-01', created: 9e15 }) },
      { id: 'hack-negative', blob: await seal({ amount: -500 }) }, { id: 'hack-garbage', blob: 'zzz.zzz' }] })).status;
    for(const op of ['pull', 'close', 'open']) o[op] = (await inboxCall(d.roomId, { op, owner: 'guess', profile: 'x' })).status;
    o.ack = (await inboxCall(d.roomId, { op: 'ack', owner: 'guess', ids: [] })).status;
    o.ledger = (await syncRequest(d.roomId, 'GET')).status;
    return o;
  });
  assert.deepEqual(hack, { add: 200, pull: 403, close: 403, open: 403, ack: 403, ledger: 404 });
  await sync(m); const h = await m.evaluate(() => db.txs.filter(t => t.id.startsWith('w_hack')));
  assert.equal(h.length, 1); assert.deepEqual([h[0].type, h[0].amount, h[0].currency, h[0].person], ['income', 5, 'SYP', 'p_worker']); assert(h[0].date > '2026');
  assert.equal(await m.evaluate(() => drawerCash().SYP), 625);

  /* مدير تاني بيشوف نفس الشي ونفس باركود العامل */
  const m2 = await device(mLink); await m2.waitForFunction(() => sync.cfg && sync.lastOk && !sync.busy); assert.equal(await m2.evaluate(() => drawerCash().SYP), 625);
  await m2.click('.bottomnav [data-view=settings]'); await m2.click('#qrTab [data-qr=worker]'); await m2.waitForFunction(l => $('#syncLink').value === l, wLink);
  /* جهاز مدير ما بيتحوّل لعامل بالغلط */
  assert.equal(await m2.evaluate(l => joinQr(new URLSearchParams(l.split('#')[1])), wLink), false); assert.equal(await m2.evaluate(() => !!sync.cfg && !wk), true);

  /* إلغاء الباركود: القديم بيوقف، والجديد بيشتغل */
  await m.click('#qrTab [data-qr=worker]'); await m.click('#wRotate'); await m.waitForTimeout(500); await m.click('#wRotate');
  await m.waitForFunction(l => $('#syncLink').value.includes('#worker=') && $('#syncLink').value !== l, wLink); const wLink2 = await m.inputValue('#syncLink');
  await w.evaluate(() => flushWorker()); await w.waitForFunction(() => wk.closed); assert.match(await w.textContent('#wStatus'), /لغى/); assert.equal(await w.isDisabled('#wAdd'), true);
  const x = await device(wLink); await x.waitForSelector('#auth.show'); assert.equal(await x.evaluate(() => wk), null);
  await w.evaluate(l => joinQr(new URLSearchParams(l.split('#')[1])), wLink2); await w.click('#wPrices [data-v="100"]'); await sent(w); await sync(m);
  assert.equal(await m.evaluate(() => drawerCash().SYP), 725);

  /* العرض، والخروج */
  await w.setViewportSize({ width: 667, height: 331 }); const r = await w.locator('#wPrices button >> nth=0').boundingBox(); assert(r.y + r.height < 331);
  assert(await w.evaluate(() => document.documentElement.scrollWidth <= innerWidth)); await w.setViewportSize({ width: 844, height: 390 }); await shot(w, 'worker-L');
  await w.click('#wExit'); await w.waitForTimeout(500); await w.click('#wExit'); await w.waitForSelector('#auth.show'); assert.equal(await w.evaluate(() => localStorage.getItem('mizan.worker')), null);

  /* تنظيف حساب التجربة */
  await m.evaluate(async () => { await waitIdle(); const { secret, phone } = sync.cfg, k = await workerKeys(secret, db.wk); await inboxCall(k.id, { op: 'close', owner: k.owner });
    const id = b64u((await crypto.subtle.digest('SHA-256', SYNC_TE.encode('mizan-phone:' + phone))).slice(0, 24));
    await acctCall(id, { op: 'delete', owner: await ownerTag(secret) }); await syncRequest((await syncDerive(secret)).roomId, 'DELETE'); });
  assert.deepEqual(errs, []); console.log('worker ok'); await b.close(); if(L.srv) L.srv.close();
})().catch(e => { console.error(String(e.stack || e).slice(0, 1200)); process.exit(1); });
