/* node tests/app.test.js [URL]   بدون URL: بيشغّل public مع خادم المزامنة الحقيقي على تخزين وهمي.
   مع URL: نفس الفحص على الموقع المنشور برقم تجريبي عشوائي، وبينحذف حسابه بالآخر. */
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), os = require('os'), path = require('path'), assert = require('assert');
const PUB = path.join(__dirname, '../public'), shots = process.env.SHOTS;
async function localServer(){
  const f = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'mz-')), 'w.mjs');
  fs.copyFileSync(path.join(__dirname, '../sync/worker.js'), f);
  const W = await import(f), rooms = new Map();
  const mk = () => { const m = new Map(), s = { get: async k => m.get(k), put: async (k, v) => { m.set(k, structuredClone(v)); }, delete: async k => m.delete(k), setAlarm: async () => {}, transaction: fn => fn(s) };
    return new W.SyncRoom({ storage: s, blockConcurrencyWhile: fn => fn() }, {}); };
  const env = { ROOM: { getByName: n => { if(!rooms.has(n)) rooms.set(n, mk()); return rooms.get(n); } },
    ASSETS: { fetch: async r => { const u = new URL(r.url).pathname, p = path.join(PUB, u === '/' ? 'index.html' : u);
      if(!fs.existsSync(p)) return new Response('', { status: 404 });
      return new Response(fs.readFileSync(p), { headers: { 'content-type': p.endsWith('.html') ? 'text/html' : p.endsWith('.js') ? 'text/javascript' : 'application/octet-stream' } }); } } };
  const srv = http.createServer(async (q, s) => {
    const ch = []; for await (const c of q) ch.push(c);
    const r = await W.default.fetch(new Request('http://localhost' + q.url, { method: q.method, headers: { 'content-type': 'x' }, body: ch.length ? Buffer.concat(ch) : undefined }), env, {});
    s.writeHead(r.status, Object.fromEntries(r.headers)); s.end(Buffer.from(await r.arrayBuffer()));
  });
  await new Promise(ok => srv.listen(0, ok));
  return { srv, base: 'http://localhost:' + srv.address().port + '/' };
}
(async () => {
  const L = process.argv[2] ? { base: process.argv[2] } : await localServer(), base = L.base, live = !L.srv;
  const b = await chromium.launch(), errs = [];
  let answer = '', yes = true, confirms = 0;
  const wipe = async (p, sel) => { await p.click(sel); await p.waitForTimeout(500); await p.click(sel); };
  const device = async (url = base) => {
    const c = await b.newContext({ viewport:{width:390,height:844}, deviceScaleFactor: 2 }), p = await c.newPage();
    p.setDefaultTimeout(12000);
    p.on('pageerror', e => errs.push(e.message));
    p.on('dialog', d => { if(d.type() === 'confirm') confirms++; });
    p.on('dialog', d => d.type() === 'prompt' ? d.accept(answer) : yes ? d.accept() : d.dismiss());
    await p.goto(url); return p;
  };
  const shot = (p, n) => shots ? p.waitForTimeout(2500).then(() => p.screenshot({ path: path.join(shots, n + '.png') })) : null;
  const count = p => p.evaluate(() => db.txs.length);
  const synced = p => p.waitForFunction(() => sync.cfg && sync.lastOk && !sync.busy && sync.okVer === sync.ver);
  const view = (p, v) => p.click(`.bottomnav [data-view=${v}]`);
  const closed = async p => { await p.waitForSelector('#sheet:not(.show)', { state:'attached' }); await p.waitForTimeout(320); };
  const add = async (p, type, amount, { person, note }={}) => {
    await p.click('#fab'); await p.click(`#typeSeg [data-type=${type}]`); await p.fill('#fAmount', String(amount));
    if(person) await p.click(`#personChips .chip:text-is("${person}")`);
    if(note) await p.fill('#fNote', note);
    await p.click('#saveBtn'); await closed(p);
  };
  const login = async (p, phone, pass, mode) => {
    if(mode === 'register') await p.click('#authSwap');
    await p.fill('#aPhone', phone); await p.fill('#aPass', pass); if(mode === 'register') await p.fill('#aPass2', pass);
    await p.click('#authGo');
  };
  const rnd = () => '999' + String(Math.floor(Math.random() * 1e9)).padStart(9, '0');   // مفتاح دولة غير مستعمل
  const phone1 = rnd(), phone2 = rnd();

  /* بدون حساب: تسعيرات، أسماء اختيارية، توقّع ملاحظة */
  const p = await device();
  await shot(p, 'login'); await p.click('#authSkip');
  assert.deepEqual(await p.$$eval('#prices .price:not(.add)', l => l.map(x => x.textContent)), ['50','100','150','400']);
  answer = '٢٥٠'; await p.click('#prices .add');
  assert.deepEqual(await p.$$eval('#prices .price:not(.add)', l => l.map(x => x.textContent)), ['50','100','150','250','400']);
  assert.deepEqual(await p.$$eval('#quick button', l => l.map(x => x.dataset.type)), ['income','expense']);
  /* كبسة وحدة = دخل محفوظ بيزيد الرصيد، بلا أي نافذة، والحذف من القائمة */
  await p.click('#prices [data-price="SYP:150"]');
  assert.deepEqual(await p.evaluate(() => db.txs.map(t => [t.type, t.amount, t.person])), [['income',150,'']]); assert.equal(await p.evaluate(() => drawerCash().SYP), 150);
  assert.equal(await p.textContent('#toast'), 'انضافت التسعيرة ✅');   // آخر رسالة من إضافة التسعيرة، والكبسة ما طلّعت شي
  await shot(p, 'quick');
  await p.click('#prices [data-price="SYP:150"]'); assert.equal(await p.evaluate(() => drawerCash().SYP), 300);   // كبستين = حركتين
  for(let n = 2; n; n--){ await p.click('#txList .tx'); await p.click('#delBtn'); await closed(p); }
  assert.equal(await count(p), 0);
  /* الحذف كله بلا نوافذ: تسعيرة، اسم، وكل العمليات (كبستين على نفس الزر) */
  await p.click('#priceEdit'); await p.click('#prices [data-price="SYP:250"]'); assert.equal(await p.evaluate(() => activePrices().length), 4); await p.click('#priceEdit');
  await p.evaluate(() => setPrice('SYP:250', false));
  await view(p, 'people'); await p.click('#pList .tx >> nth=3'); await p.click('#pDel'); await closed(p); assert.equal(await p.locator('#pList .tx').count(), 3);
  await p.evaluate(() => { personById('p_alwalid').archived = false; renderAll(); });
  await view(p, 'home'); await p.click('#prices [data-price="SYP:50"]'); await view(p, 'settings');
  await p.click('#clearBtn'); assert.equal(await count(p), 1); assert.match(await p.textContent('#clearBtn'), /كمان مرة/);
  await p.waitForTimeout(500); await p.click('#clearBtn'); assert.equal(await count(p), 0); await view(p, 'home');
  assert.equal(confirms, 0);
  await p.click('#quick [data-type=income]'); assert.deepEqual(await p.$$eval('#typeSeg button', l => l.map(x => x.dataset.type)), ['income','expense']);
  await p.click('#sheetPrices [data-price="SYP:100"]'); await closed(p);
  assert.deepEqual(await p.evaluate(() => db.txs.map(t => [t.type, t.amount])), [['income',100]]);
  await p.click('#txList .tx'); await p.click('#sheetPrices [data-price="SYP:50"]'); assert.equal(await p.isVisible('#sheet.show'), true); await p.click('#sheetPrices [data-price="SYP:100"]');
  assert.deepEqual(await p.$$eval('#personChips .chip:not([data-new])', l => l.map(x => x.textContent)), ['محمد','عمر','عمار','الوالد']);
  assert.equal(await p.isVisible('#catField'), false);
  await p.click('#personChips .chip:text-is("عمر")'); await p.fill('#fNote', 'ميزان سيارة كيا'); await p.click('#saveBtn'); await closed(p);
  await add(p, 'income', 400); await add(p, 'expense', 60, { person:'عمار', note:'قهوة للمحل' });
  await add(p, 'expense', 30, { person:'الوالد' }); await add(p, 'expense', 10);
  assert.deepEqual(await p.evaluate(() => ({ c: drawerCash().SYP, i: sumBy(db.txs,'income','SYP'), e: sumBy(db.txs,'expense','SYP') })), { c:400, i:500, e:100 });
  assert.deepEqual(await p.evaluate(() => ['ميز','كيا','قهوه','قهوا للمحل','xyz'].map(q => suggestNotes(q,'income')[0] || '')), ['ميزان سيارة كيا','ميزان سيارة كيا','قهوة للمحل','قهوة للمحل','']);
  await p.click('#fab'); await p.fill('#fAmount', '20'); await p.fill('#fNote', 'قهو'); await shot(p, 'note'); await p.click('#noteSugs button');
  assert.equal(await p.inputValue('#fNote'), 'قهوة للمحل'); await p.click('#closeSheet'); await closed(p);
  await shot(p, 'home2'); await view(p, 'people'); await shot(p, 'people2'); await p.click('#pList .tx >> nth=1'); await shot(p, 'person'); await p.click('#pClose'); await p.waitForTimeout(320); await view(p, 'reports'); await shot(p, 'reports2');
  assert.match(await p.textContent('#rDraws'), /بدون اسم/);
  /* الفرز حسب الملاحظة: تجميع، تفاصيل، وكل الفترة */
  assert.deepEqual(await p.evaluate(() => { const T = (note, type, amount, date) => ({ id: note + type + amount, type, amount, currency:'SYP', note, date, created:1 });
    return noteGroups([T('قهوة','expense',10,'2026-01-01'), T(' قهوه ','expense',5,'2026-02-01'), T('ميزان','income',50,'2026-01-01'), T('','income',900,'2026-01-01'), T('ميزان','expense',1,'2026-01-02')]).map(g => [g.name.trim(), g.inc, g.out, g.txs.length]); }),
    [['ميزان',50,1,2], ['قهوه',0,15,2], ['بدون ملاحظة',900,0,1]]);
  await p.click('#rNotes [data-note="قهوه للمحل"]'); assert.equal(await p.locator('#rNotes .nt .tx').count(), 1);
  await p.locator('#notesCard').scrollIntoViewIfNeeded(); await shot(p, 'notes');
  await p.evaluate(() => { state.month = shiftMonth(state.month, -1); renderReports(); }); assert.equal(await p.locator('#rNotes .pr').count(), 0);
  await p.click('#noteSpan [data-span=all]'); assert.equal(await p.locator('#rNotes > .pr').count(), 3);
  await p.evaluate(() => { state.month = shiftMonth(state.month, 1); renderAll(); });
  await p.click('#rNotes .nt .tx'); assert.equal(await p.inputValue('#fNote'), 'قهوة للمحل'); await p.click('#closeSheet'); await closed(p);

  /* بلا سعر صرف ولا دولار بالواجهة، وحركة دولار قديمة بتضل محسوبة بسعرها */
  for(const v of ['home','people','reports','settings']){ await view(p, v); assert.doesNotMatch(await p.evaluate(() => document.querySelector('main').innerText + document.querySelector('.topbar').innerText), /\$|دولار|سعر الصرف/, v); }
  assert.equal(await p.evaluate(() => { const keep = db; db = normalize(Object.assign({}, db, { txs: db.txs.concat({ id:'usd', type:'income', amount:2, currency:'USD', date:todayStr(), rate:100 }) })); renderAll();
    const o = sumBy(monthTxs(state.month), 'income', 'SYP'); db = keep; renderAll(); return o; }), 700);

  /* التثبيت: خطوات يدوية، ونافذة المتصفح إذا متوفرة، وبيختفي بعد التثبيت */
  await p.evaluate(() => { installEvt = null; }); await p.click('#instBtn'); assert.equal(await p.locator('#instSteps li').count(), 3); await p.click('#instClose');
  await p.evaluate(() => { const e = new Event('beforeinstallprompt', { cancelable: true }); e.prompt = () => { window.asked = 1; }; e.userChoice = Promise.resolve({ outcome:'dismissed' }); dispatchEvent(e); });
  await p.click('#instBtn'); assert.equal(await p.evaluate(() => window.asked), 1); assert.equal(await p.isVisible('#inst'), false);
  const ios = await b.newContext({ ...require('playwright').devices['iPhone 13'] }), ip = await ios.newPage(); await ip.goto(base); await ip.click('#authSkip');
  await ip.click('#instBarGo'); assert.equal(await ip.locator('#instSteps li').count(), 4); await shot(ip, 'install'); await ip.click('#instClose');
  await ip.click('#instBarX'); await ip.reload(); assert.equal(await ip.isVisible('#instBar'), false); await ios.close();
  await view(p, 'home');

  /* حركات من النسخ الأولى بتضل محسوبة وبتنفتح للتعديل */
  assert.deepEqual(await p.evaluate(() => { const keep = db; db = normalize(Object.assign({}, db, { txs: db.txs.concat({ id:'old', type:'draw', amount:40, currency:'SYP', person:'p_omar', date:todayStr(), rate:1 }) })); renderAll(); openSheet(db.txs.find(t => t.id === 'old'));
    const o = [drawerCash().SYP, $('#cDraw').hidden, $$('#typeSeg button').length]; closeSheet(); db = keep; renderAll(); return o; }), [360, false, 3]); await closed(p);

  /* حساب جديد بيحمل بيانات الجهاز، وجهاز تاني بالرقم وكلمة السر */
  await view(p, 'settings'); await p.click('#authOpen'); await login(p, phone1, 'secret-1', 'register'); await synced(p);
  assert.equal(await count(p), 5); await view(p, 'settings'); await shot(p, 'settings2'); await view(p, 'home');
  const q = await device(); await login(q, phone1, 'غلط-كلمة'); await q.waitForFunction(() => /غلط/.test(document.querySelector('#authErr').textContent));
  await login(q, phone1, 'secret-1'); await synced(q); assert.equal(await count(q), 5);
  assert.equal(await q.evaluate(() => activePrices().length), 5);

  /* QR: الباركود المرسوم نفسه بينقرا بالقارئ، ورابطه بيدخّل جهاز تالت */
  const read = await p.evaluate(async () => { const s = new XMLSerializer().serializeToString(document.querySelector('#syncQr svg')).replace('<svg ', '<svg width="600" height="600" ');
    const i = new Image(); i.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(s); await i.decode();
    const c = document.createElement('canvas'); c.width = c.height = 600; const x = c.getContext('2d'); x.drawImage(i, 0, 0, 600, 600); return jsQR(x.getImageData(0,0,600,600).data, 600, 600).data; });
  assert.equal(read, await p.evaluate(() => syncLink()));
  const z = await device(); await z.evaluate(d => joinQr(new URLSearchParams(d.split('#')[1])), read); await synced(z);
  assert.equal(await count(z), 5); assert.equal(await z.evaluate(() => sync.cfg.phone), phone1);

  /* أوفلاين: فتح البرنامج من جديد بلا نت، تسجيل، ورجوع النت */
  await q.evaluate(() => navigator.serviceWorker.ready); assert(await q.evaluate(async () => !!(await caches.match('./')) && !!(await caches.match('./vendor/jsQR.js'))), 'كاش');
  await q.context().setOffline(true); await q.reload(); assert.equal(await count(q), 5);
  await add(q, 'income', 50, { person:'محمد', note:'أوفلاين' }); assert.equal(await count(q), 6);
  await add(p, 'income', 100);
  await q.context().setOffline(false); await q.evaluate(() => dispatchEvent(new Event('online'))); await synced(q);
  await p.evaluate(() => syncNow('t')); await synced(p); await q.evaluate(() => syncNow('t'));
  assert.equal(await count(p), 7); assert.equal(await count(q), 7);
  assert.equal(await p.evaluate(async () => { const { roomId } = await syncDerive(sync.cfg.secret); return (await syncRequest(roomId, 'GET', null, '?since=' + sync.rev)).json.same; }), true);

  /* رقم تاني = سجل فاضي منفصل، والرجوع للأول بيرجّع سجله */
  await view(z, 'settings'); await z.click('#syncLeave'); await z.waitForSelector('#auth.show'); assert.equal(await count(z), 0);
  assert.equal(await z.evaluate(() => Object.keys(localStorage).filter(k => k.startsWith('mizan.v1.')).length), 0);
  await login(z, phone2, 'secret-2', 'register'); await synced(z); assert.equal(await count(z), 0);
  await z.click('[data-view=home]'); await add(z, 'income', 999); await synced(z);
  await view(z, 'settings'); await z.click('#syncLeave'); await z.waitForSelector('#auth.show');
  await login(z, phone1, 'secret-1'); await synced(z); assert.equal(await count(z), 7);
  assert.equal(await z.evaluate(() => db.txs.some(t => t.amount === 999)), false);

  /* رفض ضم حركات «بدون حساب»: بتضل لحالها */
  const g = await device(); await g.click('#authSkip'); await add(g, 'income', 777); await view(g, 'settings'); await g.click('#authOpen');
  yes = false; await login(g, phone2, 'secret-2'); await synced(g); yes = true;
  assert.deepEqual(await g.evaluate(() => db.txs.map(t => t.amount)), [999]);
  assert.equal(await g.evaluate(() => JSON.parse(localStorage.getItem('mizan.v1')).txs[0].amount), 777);

  /* تغيير كلمة السر، حجز الرقم، القفل */
  await view(p, 'settings'); await p.click('#passBtn');
  await p.fill('#aPass', 'new-pass-9'); await p.fill('#aPass2', 'new-pass-9'); await p.click('#authGo'); await p.waitForSelector('#auth:not(.show)', { state:'attached' });
  const call = (ph, pw, op) => p.evaluate(async ([ph, pw, op]) => { const k = await acctKeys(ph, pw); return (await acctCall(k.id, { op, auth:k.auth, owner:'x', wrapped:'x' })).status; }, [ph, pw, op]);
  assert.equal(await call(phone1, 'secret-1', 'login'), 401); assert.equal(await call(phone1, 'new-pass-9', 'login'), 200);
  assert.equal(await call(phone1, 'hack-hack', 'register'), 409); assert.equal(await call(phone1, 'hack-hack', 'password'), 403); assert.equal(await call(phone1, 'x', 'delete'), 403);
  for(let i = 0; i < 8; i++) assert.equal(await call(phone2, 'bad' + i, 'login'), 401);
  assert.equal(await call(phone2, 'secret-2', 'login'), 429);

  /* سجل كبير بينضغط وبيرجع متل ما هو */
  assert(await p.evaluate(async () => { const { roomId, key } = await syncDerive(sync.cfg.secret); const d = docFromDb();
    d.txs = Array.from({ length: 20000 }, (_, i) => Object.assign({}, d.txs[0], { id: uid() + i, amount: i + 1 }));
    const s = await syncSeal(key, roomId, d); return s.length < 1500000 && canonical(await syncOpen(key, roomId, s)) === canonical(d); }), 'ضغط');
  for(const v of ['home','people','reports','settings']){ await view(p, v); assert(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), v + ' overflow'); }

  /* حذف الحسابين (تنظيف): البيانات بتضل عالجهاز، والأجهزة التانية بتنفصل بدون ما تخسر شي */
  await view(p, 'settings'); await wipe(p, '#syncWipe'); await p.waitForFunction(() => !sync.cfg); assert.equal(await count(p), 7);
  await q.evaluate(() => syncNow('t')); assert.equal(await q.evaluate(() => sync.cfg), null); assert.equal(await count(q), 7);
  await view(g, 'settings'); await wipe(g, '#syncWipe'); await g.waitForFunction(() => !sync.cfg);
  assert.equal(await call(phone1, 'new-pass-9', 'login'), 401);
  assert.deepEqual(errs, []); console.log('ok', live ? 'live' : 'local'); await b.close(); if(L.srv) L.srv.close();
})().catch(e => { console.error(e); process.exit(1); });
