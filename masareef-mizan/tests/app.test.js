/* تشغيل: node tests/app.test.js [URL]   (بدون URL بيشغّل نسخة public محلياً) */
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path'), assert = require('assert');
const PUB = path.join(__dirname, '../public');
const shots = process.env.SHOTS;
(async () => {
  let base = process.argv[2], srv;
  if(!base){
    srv = http.createServer((q, s) => {
      const f = path.join(PUB, q.url === '/' ? 'index.html' : q.url.split('?')[0]);
      if(!fs.existsSync(f)){ s.writeHead(404); return s.end(); }
      s.writeHead(200, {'content-type': f.endsWith('.html') ? 'text/html' : f.endsWith('.js') ? 'text/javascript' : 'application/octet-stream'}); s.end(fs.readFileSync(f));
    }).listen(0);
    base = 'http://localhost:' + srv.address().port + '/';
  }
  const b = await chromium.launch(), errs = [];
  const device = async () => {
    const c = await b.newContext({ viewport:{width:390,height:844}, deviceScaleFactor: 2 });
    const p = await c.newPage();
    p.on('pageerror', e => errs.push(e.message));
    p.on('dialog', d => d.type() === 'prompt' ? d.accept('زبون تجريبي') : d.accept());
    return p;
  };
  const shot = (p, n) => shots ? p.waitForTimeout(350).then(() => p.screenshot({ path: path.join(shots, n + '.png') })) : null;
  const p = await device();
  await p.goto(base);
  const add = async (type, amount, { cur='SYP', person, isNew, cat }={}) => {
    await p.click('#fab'); await p.click(`#typeSeg [data-type=${type}]`);
    await p.fill('#fAmount', String(amount)); await p.click(`#curSeg [data-cur=${cur}]`);
    if(isNew) await p.click('#personChips [data-new]');
    if(person) await p.click(`#personChips .chip:text-is("${person}")`);
    if(cat) await p.click(`#catChips [data-cat=${cat}]`);
    await p.click('#saveBtn'); await p.waitForSelector('#sheet:not(.show)', { state:'attached' }); await p.waitForTimeout(300);
  };
  await add('deposit', 1000000);
  await add('income', 500000);
  await add('income', 100, { cur:'USD' });
  await add('expense', 200000);
  await add('draw', 150000, { person:'عمار' });
  await add('draw', 20, { cur:'USD', person:'محمد' });
  await add('debt', 300000, { isNew:true });
  await add('pay', 100000, { person:'زبون تجريبي' });
  // موظف براتب
  await p.click('[data-view=people]'); await p.click('#pTab [data-tab=employee]'); await p.click('#pAdd');
  await p.fill('#pName', 'موظف تجريبي'); await p.fill('#pSalary', '900000'); await p.selectOption('#pSalaryCur', 'SYP'); await p.click('#pSave');
  await p.waitForTimeout(300); await p.click('[data-view=home]');
  await add('emp', 250000, { person:'موظف تجريبي', cat:'advance' });

  const r = await p.evaluate(() => ({ cash: drawerCash(), due: totalDue(), m: monthTxs(state.month),
    inc: sumBy(monthTxs(state.month),'income','SYP'), out: sumBy(monthTxs(state.month),'expense','SYP'), drw: sumBy(monthTxs(state.month),'draw','SYP'),
    left: salaryLeft(db.people.find(x => x.salary), state.month) }));
  assert.deepEqual(r.cash, { SYP: 1000000, USD: 80 });      // 1000+500−200−150+100−250 ألف
  assert.deepEqual(r.due, { SYP: 200000, USD: 0 });
  assert.equal(r.inc, 500000 + 1200000 + 100000); assert.equal(r.out, 450000); assert.equal(r.drw, 150000 + 240000);
  assert.equal(r.left, 650000);
  await shot(p, 'home');
  await p.click('#fab'); await p.click('#typeSeg [data-type=draw]');
  await p.fill('#fAmount', '5000'); await p.click('#saveBtn');
  assert.equal(await p.evaluate(() => db.txs.length), 9, 'السحب بلا اسم لازم ينرفض'); await shot(p, 'draw');
  await p.click('#closeSheet'); await p.waitForTimeout(300);
  await p.click('[data-view=people]'); await p.click('#pTab [data-tab=draw]'); await shot(p, 'people');
  await p.click('#pTab [data-tab=customer]'); await p.click('#pList .tx'); await shot(p, 'customer');
  await p.click('#pDel'); assert.equal(await p.evaluate(() => db.people.filter(x => x.archived).length), 0, 'عميل عليه دين ما بينحذف');
  await p.click('#pClose'); await p.waitForTimeout(300); await p.click('[data-view=reports]'); await shot(p, 'reports');
  await p.reload(); assert.equal(await p.evaluate(() => db.txs.length), 9);
  for(const v of ['home','people','reports','settings']){ await p.click(`.bottomnav [data-view=${v}]`); assert(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), v + ' overflow'); }
  // دمج الأسماء متناظر
  assert(await p.evaluate(() => { const x = { txs:[], people:[{id:'a',name:'1',updated:5}] }, y = { txs:[], people:[{id:'a',name:'2',updated:5}] };
    return canonical(mergeDocs(x,y)) === canonical(mergeDocs(y,x)); }));

  if(process.argv[2]){                                     // مزامنة حقيقية بين جهازين، وبعدها تنظيف الغرفة
    await p.evaluate(() => { syncStore({ secret: b64u(crypto.getRandomValues(new Uint8Array(32))) }); });
    assert.equal(await p.evaluate(() => syncNow('t')), 'synced');
    const link = await p.evaluate(() => syncLink()); assert(link.startsWith(new URL(base).origin));
    const q = await device(); await q.goto(link); await q.waitForFunction(() => db.txs.length === 9, null, { timeout: 15000 });
    assert.deepEqual(await q.evaluate(() => drawerCash()), r.cash);
    assert.equal(await q.evaluate(() => db.people.filter(x => !x.archived).length), 4);
    await q.evaluate(() => { const x = db.people.find(z => z.id === 'p_ammar'); x.name = 'عمار ٢'; x.updated = Date.now(); save(); return syncNow('t'); });
    await p.waitForTimeout(500); await p.evaluate(() => syncNow('t'));
    assert.equal(await p.evaluate(() => personName('p_ammar')), 'عمار ٢');
    assert.equal(await p.evaluate(async () => (await syncRequest((await syncDerive(sync.cfg.secret)).roomId, 'DELETE')).status), 200);
    console.log('sync ok');
  }
  assert.deepEqual(errs, []); console.log('ok'); await b.close(); if(srv) srv.close();
})().catch(e => { console.error(e); process.exit(1); });
