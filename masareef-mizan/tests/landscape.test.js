/* node tests/landscape.test.js [URL]   فحص الوضع العرضي على قياسات جوالات، مع صور إذا SHOTS محدد */
const { chromium } = require('playwright'), path = require('path'), assert = require('assert');
const url = process.argv[2] || 'file://' + path.join(__dirname, '../public/index.html');
(async () => {
  const b = await chromium.launch(), errs = [];
  await Promise.all([[667, 331], [844, 390], [932, 430]].map(async ([w, h]) => {
    const p = await (await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: 'block' })).newPage();
    p.setDefaultTimeout(8000); p.on('pageerror', e => errs.push(e.message));
    const shot = async n => { if(process.env.SHOTS && w === 844){ await p.waitForTimeout(400); await p.screenshot({ path: path.join(process.env.SHOTS, 'L-' + n + '.png') }); } };
    const inside = async sel => { const r = await p.locator(sel).boundingBox(); assert(r && r.x >= 0 && r.y >= 0 && r.x + r.width <= w + 1 && r.y + r.height <= h + 1, `${sel} برّا الشاشة ${w}x${h} ${JSON.stringify(r)}`); };
    const noScrollX = async n => assert(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), n + ' overflow ' + w);
    await p.goto(url); await p.setViewportSize({ width: w, height: h });      // تدوير والبرنامج مفتوح
    await inside('#authGo'); await inside('#scanBtn'); await shot('auth');
    await p.click('#authSkip');
    await p.evaluate(() => { localStorage.setItem('mizan.noinst', '1'); renderInstall();
      ['p_omar', 'p_ammar', ''].forEach((x, i) => db.txs.push({ id: 't' + i, type: i % 2 ? 'expense' : 'income', amount: 200 + i, currency: 'SYP', cat: 'x', person: x, date: todayStr(), note: i ? 'قهوة للمحل' : 'ميزان', rate: 1, created: i + 1 })); save(); renderAll(); });
    for(const s of ['#balMain', '#prices [data-price="SYP:50"]', '#prices .add', '#quick [data-type=expense]', '#monthLabel', '.bottomnav [data-view=settings]']) await inside(s);
    await p.click('#prices [data-price="SYP:400"]'); assert.equal(await p.evaluate(() => db.txs.length), 4); await noScrollX('home'); await shot('home');
    await p.click('#quick [data-type=expense]'); await p.waitForTimeout(350);
    for(const s of ['#fAmount', '#fNote', '#saveBtn', '#closeSheet', '#personChips']) await inside(s);
    await shot('sheet'); await p.fill('#fAmount', '70'); await p.click('#saveBtn'); await p.waitForTimeout(350); assert.equal(await p.evaluate(() => db.txs.length), 5);
    for(const v of ['people', 'reports', 'settings']){ await p.click(`.bottomnav [data-view=${v}]`); await noScrollX(v); await shot(v); }
    await p.click('.bottomnav [data-view=people]'); await p.click('#pList .tx >> nth=1'); await p.waitForTimeout(350); await inside('#pSave'); await shot('person'); await p.click('#pClose'); await p.waitForTimeout(350);
    await p.setViewportSize({ width: 390, height: 844 }); assert.equal(await p.isVisible('.topbar'), true); await noScrollX('portrait');
  }));
  assert.deepEqual(errs, []); await b.close(); console.log('landscape ok');
})().catch(e => { console.error(String(e.stack || e).slice(0, 900)); process.exit(1); });
