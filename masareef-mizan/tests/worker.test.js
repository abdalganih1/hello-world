/* node tests/worker.test.js [URL]   صلاحيات العامل: باركود لكل عامل باسمه، دخل ومصروف، جرد العمال، أوفلاين، وإلغاء الباركود */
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
  await m.click('#qrTab [data-qr=worker]'); assert.equal(await m.inputValue('#syncLink'), ''); await shot(m, 'qr-new');
  const make = async n => { await m.fill('#wName', n); await m.click('#wCreate'); await m.waitForFunction(() => $('#syncLink').value.includes('#worker=')); }; await make('أحمد (نهاري)'); const wLink = await m.inputValue('#syncLink'); await shot(m, 'qr-worker');
  const secret = mLink.match(/sync=([^&]+)/)[1]; assert(!wLink.includes(secret) && wLink !== mLink);
  await m.click('#qrTab [data-qr=manager]'); assert.equal(await m.inputValue('#syncLink'), mLink);

  /* العامل: مسح الباركود المرسوم نفسه → صفحة وحدة */
  const w = await device(); await w.evaluate(l => joinQr(new URLSearchParams(l.split('#')[1])), wLink); await w.waitForSelector('body.worker');
  for(const s of ['.bottomnav', '#fab', 'main', '.topbar', '#auth', '#prices', '#quick']) assert.equal(await w.isVisible(s), false, s);
  assert.deepEqual(await w.$$eval('#wPrices button', l => l.map(x => x.textContent)), ['50', '100', '150', '400']);
  assert.doesNotMatch(await w.innerText('#worker'), /حذف|تقارير|إعدادات|تسعيرة/);
  await w.click('#wPrices [data-v="150"]'); await w.fill('#wAmount', '٧٠'); await w.fill('#wNote', 'ميزان'); await w.click('#wAdd');
  /* مصروف مع مين صرف وملاحظة، والملاحظة بتتوقّع المرة الجاية */
  await w.fill('#wAmount', '30'); await w.fill('#wNote', 'قهوة وسكر'); await w.click('#wPeople >> text=عمار'); await w.click('#wOut'); await w.fill('#wNote', 'قهوه'); assert.equal(await w.textContent('#wSugs button'), 'قهوة وسكر'); await w.fill('#wNote', ''); await sent(w);
  assert.equal(await sync(m), 'synced');
  assert.deepEqual(await m.evaluate(() => db.txs.filter(byWorker).map(t => [t.type, t.amount, t.note, t.person && personName(t.person), workerName(byWorker(t))]).sort((a, b) => a[1] - b[1])), [['expense', 30, 'قهوة وسكر', 'عمار', 'أحمد (نهاري)'], ['income', 70, 'ميزان', '', 'أحمد (نهاري)'], ['income', 150, '', '', 'أحمد (نهاري)']]);
  assert.equal(await m.evaluate(() => drawerCash().SYP), 590); await shot(w, 'worker');
  assert.equal(await sync(m), 'synced'); assert.equal(await m.evaluate(() => db.txs.length), 4);        // ما بتتكرر

  /* أوفلاين: فتح من جديد وتسجيل، وبتنبعت لما يرجع النت */
  await w.evaluate(() => navigator.serviceWorker.ready); await w.context().setOffline(true); await w.reload(); await w.waitForSelector('body.worker');
  await w.click('#wPrices [data-v="50"]'); await w.waitForFunction(() => !wBusy); assert.match(await w.textContent('#wStatus'), /بدون نت/);
  await w.context().setOffline(false); await w.evaluate(() => flushWorker()); await sent(w); await sync(m);
  assert.equal(await m.evaluate(() => drawerCash().SYP), 640);

  /* المدير حذف حركة عامل: ما بترجع. وتغيير التسعيرات بيوصل للعامل */
  await m.evaluate(() => { const t = db.txs.find(x => x.amount === 50); openSheet(t); deleteTx(); setPrice('SYP:250', false); }); await sync(m); await sync(m);
  assert.equal(await m.evaluate(() => drawerCash().SYP), 590);
  await w.evaluate(async () => { while(wBusy) await new Promise(r => setTimeout(r, 50)); await flushWorker(); }); assert.equal(await w.locator('#wPrices [data-v="250"]').count(), 1);
  /* الحذف والتعديل عند المدير بينعكسوا عند العامل */
  assert.equal(await w.locator('#wList .tx').count(), 3); assert.doesNotMatch(await w.textContent('#wList'), /50(?!0)(?<!150)/);
  await m.evaluate(() => { openSheet(db.txs.find(x => x.amount === 70)); $('#fAmount').value = '75'; saveTx(); }); await sync(m); await w.evaluate(() => flushWorker()); await w.waitForFunction(() => wk.txs.some(t => t.amount === 75) && !wk.txs.some(t => t.amount === 70));
  await m.evaluate(() => { openSheet(db.txs.find(x => x.amount === 75)); $('#fAmount').value = '70'; saveTx(); }); await sync(m);

  /* محاولات تجاوز من جهاز العامل: سحب من الدرج، سالب، انتحال عامل تاني، قراءة، مسح، إغلاق، وفتح السجل بمفتاحه */
  const hack = await w.evaluate(async () => {
    const d = await syncDerive(wk.w), seal = t => syncSeal(d.key, d.roomId, { txs: [t] }), o = {};
    o.add = (await inboxCall(d.roomId, { op: 'add', items: [
      { id: 'hack-draw', blob: await seal({ type: 'draw', amount: 5, id: 'wk.w1.x', by: 'w1', person: 'nobody', currency: 'USD', date: '1999-01-01', created: 9e15 }) },
      { id: 'hack-negative', blob: await seal({ amount: -500 }) }, { id: 'hack-garbage', blob: 'zzz.zzz' }] })).status;
    o.badId = (await inboxCall(d.roomId, { op: 'add', items: [{ id: 'wk.w1.abc', blob: 'x' }] })).status;
    for(const op of ['pull', 'close', 'open']) o[op] = (await inboxCall(d.roomId, { op, owner: 'guess', profile: 'x' })).status;
    o.ack = (await inboxCall(d.roomId, { op: 'ack', owner: 'guess', ids: [] })).status;
    o.ledger = (await syncRequest(d.roomId, 'GET')).status;
    return o;
  });
  assert.deepEqual(hack, { add: 200, badId: 400, pull: 403, close: 403, open: 403, ack: 403, ledger: 404 });
  /* نسخة قديمة عند المدير ما بتسحب، حتى ما تحسب المصروف دخل */
  assert.deepEqual(await m.evaluate(async () => { await waitIdle(); const k = await workerKeys(sync.cfg.secret, activeWorkers()[0]); return (await inboxCall(k.id, { op: 'pull', owner: k.owner })).json.items; }), []);
  await sync(m); const h = await m.evaluate(() => db.txs.filter(t => t.id.includes('hack')).map(t => [t.type, t.amount, t.currency, t.person, workerName(byWorker(t)), t.date > '2026']));
  assert.deepEqual(h, [['income', 5, 'SYP', '', 'أحمد (نهاري)', true]]); assert.equal(await m.evaluate(() => drawerCash().SYP), 595);

  /* عامل تاني بباركوده، والجرد بيفصل بينهم */
  await m.click('#qrTab [data-qr=worker]'); await m.click('#wChips [data-wid=""]'); assert.equal(await m.inputValue('#syncLink'), ''); await make('سامر (ليلي)'); const nLink = await m.inputValue('#syncLink'); assert.notEqual(nLink, wLink);
  const n = await device(nLink); await n.waitForSelector('body.worker'); assert.match(await n.textContent('#wHi'), /سامر/); await n.click('#wPrices [data-v="250"]'); await n.fill('#wAmount', '40'); await n.click('#wOut'); await sent(n); await sync(m);
  await m.click('.bottomnav [data-view=reports]'); const rep = await m.$$eval('#rWork .pr', l => l.map(x => x.innerText.replace(/\s+/g, ' ')));
  assert.equal(rep.length, 2); assert.match(rep.find(x => /أحمد/.test(x)), /225.*30.*195/); assert.match(rep.find(x => /سامر/.test(x)), /250.*40.*210/);
  await m.click('#rWork .pr >> text=سامر'); assert.equal(await m.locator('#rWork .tx').count(), 2); assert.match(await m.textContent('#rWork .tx-sub'), /سامر/); await m.locator('#workCard').scrollIntoViewIfNeeded(); await shot(m, 'work');
  /* تعديل المدير لحركة العامل ما بيغيّر مين سجّلها، وتغيير الاسم بينعكس عالجرد وعند العامل */
  await m.click('#rWork .tx >> nth=0'); await m.fill('#fNote', 'تعديل'); await m.click('#saveBtn'); assert.equal(await m.locator('#rWork .tx').count(), 2);
  await m.click('.bottomnav [data-view=settings]'); await m.click('#wChips >> text=سامر'); await m.fill('#wName', 'سامر'); await m.press('#wName', 'Enter'); await sync(m); await sync(m);
  await n.evaluate(async () => { while(wBusy) await new Promise(r => setTimeout(r, 50)); await flushWorker(); }); assert.match(await n.textContent('#wHi'), /سامر ·/);
  assert.equal(await m.evaluate(() => drawerCash().SYP), 805);

  /* مدير تاني بيشوف نفس الشي ونفس باركود العامل */
  const m2 = await device(mLink); await m2.waitForFunction(() => sync.cfg && sync.lastOk && !sync.busy); assert.equal(await m2.evaluate(() => drawerCash().SYP), 805);
  await m2.click('.bottomnav [data-view=settings]'); await m2.click('#qrTab [data-qr=worker]'); await m2.click('#wChips >> text=أحمد'); await m2.waitForFunction(l => $('#syncLink').value === l, wLink);
  /* جهاز مدير ما بيتحوّل لعامل بالغلط */
  assert.equal(await m2.evaluate(l => joinQr(new URLSearchParams(l.split('#')[1])), wLink), false); assert.equal(await m2.evaluate(() => !!sync.cfg && !wk), true);

  /* إلغاء الباركود: القديم بيوقف، والجديد بيشتغل */
  await m.click('#wChips >> text=أحمد'); await m.waitForFunction(l => $('#syncLink').value === l, wLink); await m.click('#wRotate'); await m.waitForTimeout(500); await m.click('#wRotate');
  await m.waitForFunction(l => $('#syncLink').value.includes('#worker=') && $('#syncLink').value !== l, wLink); const wLink2 = await m.inputValue('#syncLink');
  await w.evaluate(() => flushWorker()); await w.waitForFunction(() => wk.closed); assert.match(await w.textContent('#wStatus'), /لغى/); assert.equal(await w.isDisabled('#wAdd'), true);
  const x = await device(wLink); await x.waitForSelector('#auth.show'); assert.equal(await x.evaluate(() => wk), null);
  await w.evaluate(l => joinQr(new URLSearchParams(l.split('#')[1])), wLink2); await w.click('#wPrices [data-v="100"]'); await sent(w); await sync(m);
  assert.equal(await m.evaluate(() => drawerCash().SYP), 905);
  /* حذف العامل الليلي: جهازه بيوقف وحركاته بتضل بالجرد */
  await m.click('#wChips >> text=سامر'); await m.click('#wDel'); await m.waitForTimeout(500); await m.click('#wDel'); await m.waitForFunction(() => activeWorkers().length === 1);
  await n.evaluate(() => flushWorker()); await n.waitForFunction(() => wk.closed); assert.equal(await n.isDisabled('#wOut'), true);
  await m.click('.bottomnav [data-view=reports]'); assert.equal(await m.locator('#rWork [data-work]').count(), 2);
  /* حساب من نسخة الباركود الواحد (wk) بيتحوّل لعامل اسمه «العامل» */
  assert.deepEqual(await m.evaluate(() => { const o = normalize({ wk: 3, txs: [] }).workers[0]; return [o.id, o.name, o.n, byWorker({ id: 'w_abc' })]; }), ['w1', 'العامل', 3, 'w1']);

  /* العرض، والخروج */
  await w.setViewportSize({ width: 667, height: 331 }); const r = await w.locator('#wPrices button >> nth=0').boundingBox(); assert(r.y + r.height < 331);
  assert(await w.evaluate(() => document.documentElement.scrollWidth <= innerWidth)); await w.setViewportSize({ width: 844, height: 390 }); await shot(w, 'worker-L');
  await w.click('#wExit'); await w.waitForTimeout(500); await w.click('#wExit'); await w.waitForSelector('#auth.show'); assert.equal(await w.evaluate(() => localStorage.getItem('mizan.worker')), null);

  /* تنظيف حساب التجربة */
  await m.evaluate(async () => { await waitIdle(); const { secret, phone } = sync.cfg; for(const me of activeWorkers()){ const k = await workerKeys(secret, me); await inboxCall(k.id, { op: 'close', owner: k.owner }); }
    const id = b64u((await crypto.subtle.digest('SHA-256', SYNC_TE.encode('mizan-phone:' + phone))).slice(0, 24));
    await acctCall(id, { op: 'delete', owner: await ownerTag(secret) }); await syncRequest((await syncDerive(secret)).roomId, 'DELETE'); });
  assert.deepEqual(errs, []); console.log('worker ok'); await b.close(); if(L.srv) L.srv.close();
})().catch(e => { console.error(String(e.stack || e).slice(0, 1200)); process.exit(1); });
