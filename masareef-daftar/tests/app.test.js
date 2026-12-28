/* node tests/app.test.js [URL]   بدون رابط: على public مع خادم المزامنة الحقيقي وتخزين وهمي. SHOTS=مجلد لحفظ صور. */
const { chromium } = require('playwright'), path = require('path'), fs = require('fs'), os = require('os'), assert = require('assert');
const { execFileSync } = require('child_process');
const local = require('./server'), SH = process.env.SHOTS;
/* فيديو كاميرا وهمي فيه باركود EAN-13 */
function barcodeVideo(code){
  const A = ['0001101','0011001','0010011','0111101','0100011','0110001','0101111','0111011','0110111','0001011'], PAR = ['LLLLLL','LLGLGG','LLGGLG','LLGGGL','LGLLGG','LGGLLG','LGGGLL','LGLGLG','LGLGGL','LGGLGL'];
  const inv = s => s.replace(/./g, c => c === '1' ? '0' : '1'), G = d => inv(A[d]).split('').reverse().join('');
  const d = [...code].map(Number); let b = '101'; for(let i = 1; i < 7; i++) b += PAR[d[0]][i - 1] === 'L' ? A[d[i]] : G(d[i]); b += '01010'; for(let i = 7; i < 13; i++) b += inv(A[d[i]]); b += '101';
  const W = 640, H = 480, px = Buffer.alloc(W * H, 235), x0 = (W - b.length * 4) >> 1;
  for(let y = 130; y < 350; y++) for(let i = 0; i < b.length; i++) if(b[i] === '1') px.fill(16, y * W + x0 + i * 4, y * W + x0 + i * 4 + 4);
  const f = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'cam-')), 'c.y4m'), uv = Buffer.alloc(W * H / 2, 128);
  fs.writeFileSync(f, Buffer.concat([Buffer.from(`YUV4MPEG2 W${W} H${H} F10:1 Ip A1:1 C420\n`), ...Array(5).fill([Buffer.from('FRAME\n'), px, uv]).flat()])); return f;
}
(async () => {
  const S = process.argv[2] ? { base: process.argv[2] } : await local(), errs = [];
  const b = await chromium.launch({ args: ['--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream', '--use-file-for-fake-video-capture=' + barcodeVideo('6223001234562')] });
  const dev = async (url = S.base, o = {}, cloud) => {
    const c = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: SH ? 2 : 1, permissions: ['camera'], ...o }), p = await c.newPage(); p.setDefaultTimeout(9000);
    p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if(m.type() === 'error' && !/40[1349]|410|DISCONNECTED/.test(m.text())) errs.push(m.text()); }); p.on('dialog', d => { errs.push('dialog'); d.dismiss(); });
    if(!cloud) await p.addInitScript(() => { delete window.MediaRecorder; });
    await p.addInitScript(() => { window.webkitSpeechRecognition = window.SpeechRecognition = class { start(){ setTimeout(() => { if(!window.__say) { this.onerror({ error:'not-allowed' }); return this.onend(); } this.onresult({ results: [[].concat(window.__say).map(transcript => ({ transcript }))] }); this.onend(); }, 150); } abort(){} stop(){} }; });
    await p.goto(url); return p;
  };
  const shot = async (p, n) => { if(SH){ await p.waitForTimeout(350); await p.screenshot({ path: path.join(SH, n + '.png') }); } };
  const nav = (p, v) => p.click(`#nav [data-v=${v}]`), save = p => p.click('#form .btn.p'), txt = (p, s) => p.locator(s).innerText();
  const has = async (p, s, re) => { try{ await p.waitForFunction(([s, r]) => [...document.querySelectorAll(s)].some(e => new RegExp(r).test(e.innerText)), [s, re.source]); }catch(e){ throw new Error(re + ' مو موجود بـ ' + s + ': ' + await p.locator(s).allInnerTexts()); } };
  const p = await dev(); await shot(p, '01-empty');

  // 2: دين بالاسم، دفعة، بحث، فتح الشخص
  await nav(p, 'debts'); await p.click('#fab'); await p.fill('[name=name]', 'محمد'); await p.fill('[name=a]', '٢٠٠٠'); await p.fill('[name=note]', 'كيلو رز'); await shot(p, '02-debt-form'); await save(p);
  await p.click('#fab'); await p.fill('[name=name]', 'سامر الحلبي'); await p.fill('[name=a]', '15000'); await save(p);
  await p.fill('#q', 'محم'); await has(p, '#main .row', /محمد/); assert.equal(await p.locator('#main .row').count(), 1);
  await p.click('#main .row'); await has(p, '.hero', /باقي عليه\s+2,000/); await has(p, '#main .row', /كيلو رز\s+اليوم، \d+:\d\d [صم]/);
  await p.click('[data-a=newPay]'); await p.fill('[name=a]', '500'); await save(p); await has(p, '.hero', /1,500/);
  // حذف مع تراجع
  await p.click('#main .row >> nth=0'); await p.click('#form [data-a=del]'); await has(p, '.hero', /2,000/); await p.click('#toast button'); await has(p, '.hero', /1,500/);
  await shot(p, '03-person');
  // تعديل ما بيغيّر الوقت
  const at = await p.evaluate(() => all('debt').find(r => r.note === 'كيلو رز').at); await p.click('#main .row:has-text("كيلو رز")'); await p.fill('[name=a]', '2500'); await save(p); await has(p, '.hero', /2,000/); assert.equal(await p.evaluate(() => all('debt').find(r => r.note === 'كيلو رز').at), at);
  // عابرين
  await nav(p, 'debts'); await p.click('[data-a=tabDebts][data-v=guest]'); await p.click('#fab'); await p.fill('[name=name]', 'أبو سيارة بيضا'); await p.fill('[name=a]', '3000'); await save(p); await shot(p, '04-guests');
  await p.click('[data-a=guestPaid]'); await has(p, '#main .row', /مسدّد/);

  // 3: مشتريات ودائنين
  await nav(p, 'buys'); await p.click('#fab'); await p.fill('[name=name]', 'أبو أحمد'); await p.fill('[name=note]', 'سكر ورز'); await p.fill('[name=a]', '100000'); await p.click('[data-seg=how][data-v=part]'); await p.fill('[name=paid]', '40000'); await shot(p, '05-buy-form'); await save(p);
  await has(p, '#main .row', /أبو أحمد.*[\s\S]*100,000/); await p.click('[data-a=tabBuys][data-v=supp]'); await has(p, '#main .row', /آخر دفعة 40,000[\s\S]*60,000/);
  await p.click('#main .row'); await p.click('[data-a=newSpay]'); await p.fill('[name=a]', '10000'); await save(p); await has(p, '.hero', /باقي إلو عنا\s+50,000[\s\S]*دفعناله 50,000/); await shot(p, '06-creditor');
  await nav(p, 'buys'); await p.click('[data-a=tabBuys][data-v=buys]'); await p.click('#fab'); await p.fill('[name=a]', '5'); await p.click('[data-seg=how][data-v=debt]'); await save(p); await has(p, '#fErr', /اكتب اسم/); await p.click('[data-a=close]');

  // سجل يومي وأسبوعي وشهري
  await p.evaluate(() => { const n = new Date(), D = (d, a, note) => ({ id:'b' + d, k:'buy', pid: findPerson('أبو أحمد','supp').id, a, paid: a, note, at: new Date(n.getFullYear(), n.getMonth(), n.getDate() - d, 9).getTime() }); put([D(3, 11000, 'شاي'), D(9, 22000, 'طحين')]); });
  await nav(p, 'buys'); await p.click('[data-v="rec,day"]'); await has(p, '.hero', /1 عملية[\s\S]*100,000/); await p.click('[data-a=recStep][data-v="rec,1"]'); await has(p, '.empty', /بهالفترة/);
  await p.click('[data-v="rec,week"]'); await has(p, '.hero', /2 عملية[\s\S]*111,000[\s\S]*دين 60,000/); await shot(p, '06b-week'); await p.click('[data-a=recStep][data-v="rec,1"]'); await has(p, '.hero', /1 عملية[\s\S]*22,000/);
  await p.fill('#q', 'شاي'); await has(p, '#main .row', /شاي/); await p.click('[data-a=tabBuys][data-v=supp]'); await p.click('#main .row'); await p.click('[data-v="supRec,week"]'); await has(p, '#main .day', /اشترينا 111,000\s+دفعنا 61,000/); await shot(p, '06c-supplier'); await p.click('[data-v="supRec,all"]');
  await p.evaluate(() => put(['b3', 'b9'].map(i => Object.assign({}, db.get(i), { d: 1 }))));

  // 4: منتجات، قارئ كمبيوتر (كيبورد عربي)، تعديل السعر
  const scanner = async c => { for(const ch of c) await p.keyboard.press('Digit' + ch); await p.keyboard.press('Enter'); };
  await nav(p, 'prods'); await scanner('5449000000996'); assert.equal(await p.inputValue('[name=code]'), '5449000000996'); await p.fill('[name=name]', 'كولا'); await p.fill('[name=a]', '6000'); await save(p);
  await p.click('#fab'); await p.fill('[name=name]', 'تجربة'); await p.click('#form [data-a=scan]'); await p.waitForFunction(() => document.querySelector('#form [name=code]').value === '6223001234562' && !document.querySelector('#scan.show')); assert.equal(await p.inputValue('[name=name]'), 'تجربة'); await shot(p, '07a-prod-form'); await p.click('#sheet [data-a=close]'); await p.waitForTimeout(300);
  await p.click('.srch .ib'); await p.waitForFunction(() => form && document.querySelector('[name=code]').value === '6223001234562'); await p.fill('[name=name]', 'رز كيلو'); await p.fill('[name=a]', '14000'); await save(p);
  await p.fill('.row:has-text("كولا") .pr', '7500'); await p.keyboard.press('Enter'); await has(p, '#toast', /كولا صار 7,500/); await shot(p, '07-products');
  assert.equal(await p.evaluate(() => all('prod').find(x => x.name === 'كولا').price), 7500);

  // 6: بيع بالقارئ من أي صفحة، وبالكاميرا، ومبلغ حر، وبالدين
  await nav(p, 'sales'); await scanner('5449000000996'); await p.waitForSelector('#cL .row'); await scanner('5449000000996'); assert.equal(await p.inputValue('[data-c=q]'), '2'); await has(p, '#cSum', /15,000/);
  await p.click('#sheet [data-a=scan]'); await has(p, '#cL .row', /رز كيلو/); await p.click('#scanX'); assert.equal(await p.locator('#cL .row').count(), 2);
  await p.fill('#cQ', '1000'); await p.keyboard.press('Enter'); await has(p, '#cSum', /30,000/);
  await p.click('[data-a=cMode][data-v=debt]'); await p.click('#cN .chip:text-is("محمد")'); await p.fill('[data-c=paid]', '10000'); await shot(p, '08-sale'); await p.click('[data-a=cSave]');
  await has(p, '#main .hero', /30,000[\s\S]*كاش 10,000[\s\S]*عالدين 20,000/); await shot(p, '09-sales');
  // باركود مجهول بنص الفاتورة: بيسجّل المنتج وبيرجع لنفس الفاتورة
  await p.click('#fab'); await p.fill('#cQ', '250'); await p.keyboard.press('Enter'); await scanner('111122223333'); await p.fill('[name=name]', 'علكة'); await p.fill('[name=a]', '750'); await save(p); await has(p, '#cSum', /1,000/); await p.click('[data-a=cSave]');

  // آلة حاسبة عائمة: فوق النموذج، والناتج بينحط بالمبلغ، والزر بينسحب
  await nav(p, 'debts'); await p.click('#fab'); await p.fill('[name=name]', 'محمد'); await p.click('[name=a]'); await p.click('#cb'); for(const k of ['1','2','000','×','3','+','5','0','0']) await p.click(`#calc [data-k="${k}"]`); await has(p, '#cRs', /36,500/); await shot(p, '07b-calc'); await p.click('#cUse'); assert.equal(await p.inputValue('[name=a]'), '36,500'); await p.click('#sheet [data-a=close]');
  await p.waitForTimeout(300); const box = await p.locator('#cb').boundingBox(); await p.mouse.move(box.x + 20, box.y + 20); await p.mouse.down(); await p.mouse.move(300, 300, { steps: 5 }); await p.mouse.up(); await p.waitForTimeout(450); assert.ok((await p.locator('#cb').boundingBox()).x > 350); assert.equal(await p.locator('#calc').isHidden(), true);
  await p.click('#cb'); assert.equal(await p.locator('#cUse').isHidden(), true); await p.keyboard.type('10/4', { delay: 80 }); await p.keyboard.press('Enter'); await has(p, '#cRs', /2.5/); await p.click('#calc [data-k=x]');

  // 5: الصوت
  const say = async t => { await p.evaluate(t => { window.__say = t; }, t); await p.click('#mic'); };
  await nav(p, 'debts'); await say('سجل لي دين باسم محمد 2000 ليرة سوري قيمة كيلو رز'); await has(p, '#toast', /دين على محمد 2,000. الباقي 24,000/); await shot(p, '10-voice');
  // القسم المفتوح بيحدد: مبيعات
  await nav(p, 'sales'); const n0 = await p.evaluate(() => all('sale').length); await p.evaluate(() => { window.__say = ['تنين كوله وعلكة', 'تنين كولا وعلكة']; }); await p.click('#mic'); await has(p, '#toast', /انحفظ البيع: كولا ×2، علكة، 15,750/); assert.equal(await p.evaluate(() => all('sale').length), n0 + 1); await shot(p, '10b-voice-sale');
  await p.click('#toast button'); assert.equal(await p.evaluate(() => all('sale').length), n0);
  await say('كيلو رز بالدين باسم محمد'); await has(p, '#toast', /رز كيلو، 14,000، دين على محمد/); await p.click('#toast button');
  await say('لبنة'); await p.waitForSelector('#cL .row'); await has(p, '.sheet', /كمّل الناقص/); await p.click('[data-a=close]');
  await nav(p, 'debts'); await say('اشطب من حساب محمد 2000 ليرة'); await has(p, '#toast', /دفعة من محمد 2,000. الباقي 22,000/);
  await say('محمود 700'); await p.waitForSelector('#form'); await has(p, '[data-sug]', /محمد/); await p.click('[data-a=close]');      // اسم جديد: ما بينحفظ بلا تأكيد
  await nav(p, 'prods'); await say('عدل سعر العلكة 800'); await has(p, '#toast', /سعر علكة صار 800/); await p.click('#toast button'); assert.equal(await p.evaluate(() => all('prod').find(x => x.name === 'علكة').price), 750);
  await nav(p, 'debts'); await p.click('[data-a=tabDebts][data-v=guest]'); await say('أبو قبعة 900 بسكوت'); await has(p, '#main .row', /أبو قبعة[\s\S]*بسكوت/); await p.click('#toast button');
  await nav(p, 'buys'); await p.click('[data-a=tabBuys][data-v=supp]'); await say('أبو أحمد 5000'); await has(p, '#toast', /دفعنا لـ أبو أحمد 5,000. الباقي 45,000/); await p.click('#toast button');
  await p.click('#main .row'); await say('دفعت 3000'); await has(p, '.hero', /47,000/); await p.click('#toast button'); await has(p, '.hero', /50,000/); await nav(p, 'home');
  await say(''); await has(p, '#vMsg', /مايك الكيبورد/); await p.fill('#vText', 'اشتريت خبز من الفرن ب 5000'); await p.click('[data-a=vGo]'); await p.waitForSelector('#form'); await save(p);

  // 7: الداشبورد
  await nav(p, 'home'); await has(p, '.hero', /31,000/); await has(p, '.stat', /عند الناس \(2\)\s+37,000/); await has(p, '.stat', /للدائنين \(1\)\s+50,000/); await shot(p, '11-home');

  // نفس الشخص زبون وتاجر: صفحة وحدة، صافي، وخصم دين من دين
  await nav(p, 'debts'); await p.click('#fab'); await p.fill('[name=name]', 'أستاذ هيثم'); await p.fill('[name=a]', '30000'); await save(p); await p.click('#main .row:has-text("هيثم")'); await p.click('[data-a=newBuy]'); await has(p, '[data-sug]', /زبون وتاجر/);
  await p.fill('[name=note]', 'قرطاسية'); await p.fill('[name=a]', '50000'); await p.click('[data-seg=how][data-v=debt]'); await save(p); await has(p, '.hero', /باقي علينا إلو\s+20,000/); await has(p, '.stat', /عليه إلنا\s+30,000/); await has(p, '.stat.sel', /علينا إلو\s+50,000/); await shot(p, '22-twin');
  await say('اشترينا منه دفاتر 10000 دين'); await has(p, '.stat.sel', /60,000/); await p.click('#toast button'); await has(p, '.stat.sel', /50,000/);
  await p.click('[data-a=offset]'); assert.equal(await p.inputValue('[name=a]'), '30,000'); await p.fill('[name=a]', '31000'); await save(p); await has(p, '#fErr', /30,000/); await p.fill('[name=a]', '25000'); await shot(p, '23-offset'); await save(p); await has(p, '.stat', /عليه إلنا\s+5,000/); await has(p, '.stat', /علينا إلو\s+25,000/); await has(p, '.hero', /20,000/);
  await p.click('[data-a=side] >> nth=0'); await p.click('#main .row:has-text("خصم دين")'); await p.fill('[name=a]', '30000'); await save(p); await has(p, '.stat', /عليه إلنا\s+0/); await has(p, '.stat', /علينا إلو\s+20,000/); await p.click('#main .row:has-text("خصم دين")'); await p.click('#form [data-a=del]'); await has(p, '.stat', /علينا إلو\s+50,000/);
  await nav(p, 'debts'); await p.fill('#q', 'هيثم'); await has(p, '#main .row', /علينا إلو 50,000 · الصافي 20,000 إلو/); await p.fill('#q', 'أبو أحمد'); await has(p, '#main .row', /تاجر[\s\S]*50,000/); await nav(p, 'buys'); await p.click('[data-a=tabBuys][data-v=supp]'); await has(p, '#main .row', /هيثم[\s\S]*عليه إلنا 30,000/); await shot(p, '24-buydebts');
  // رابطه بيعرض الطرفين
  await p.click('#main .row:has-text("هيثم")'); await p.click('[data-a=linkSheet]'); await p.waitForSelector('#lk .qr'); const c2 = await dev(await p.getAttribute('[data-a=share]', 'data-v')); await has(c2, '.hero', /باقي عليك\s+30,000[\s\S]*إلك عند المحل 50,000[\s\S]*20,000 ل.س إلك/); await p.click('[data-a=close]');
  await p.click('[data-a=editPerson]'); await p.fill('[name=name]', 'هيثم'); await save(p); assert.equal(await p.evaluate(() => people('cust').concat(people('supp')).filter(x => x.name === 'هيثم').length), 2);
  await p.evaluate(async () => { const P = all('person').filter(x => x.name === 'هيثم'), k = await linkOf(P.find(x => x.lon)); await api('link/' + k.id, { op:'close', owner: k.owner }); put(P.map(x => Object.assign({}, x, { d: 1, lon: 0 }))); });

  // حساب برقم، وجهاز تاني
  const phone = '999' + String(Math.floor(Math.random() * 1e9)).padStart(9, '0');
  await p.click('[data-a=register]'); await p.fill('[name=phone]', phone); await p.fill('[name=pass]', 'secret1'); await p.fill('[name=pass2]', 'secret1'); await save(p); await has(p, '#toast', /مربوط/);
  assert.equal(await p.evaluate(() => settled()), true);
  const p2 = await dev(); await p2.click('[data-a=login]'); await p2.fill('[name=phone]', phone); await p2.fill('[name=pass]', 'wrong66'); await save(p2); await has(p2, '#fErr', /غلط/); await p2.fill('[name=pass]', 'secret1'); await save(p2); await has(p2, '.stat', /37,000/);
  const eq = async () => { for(const x of [p, p2, p]) await x.evaluate(() => settled()); assert.equal(await p.evaluate(() => canonical([...db.values()])), await p2.evaluate(() => canonical([...db.values()]))); }; await eq();
  // تعديلين بنفس الوقت من جهازين
  await Promise.all([p, p2].map((x, i) => x.evaluate(i => put({ id: 'dual' + i, k:'debt', pid: findPerson('سامر الحلبي','cust').id, a: 100, note:'', at: Date.now() }), i))); await eq(); assert.equal(await p.evaluate(() => due(findPerson('سامر الحلبي','cust').id)), 15200);

  // 8: العميل
  await nav(p, 'debts'); await p.fill('#q', 'محمد'); await p.click('#main .row'); await p.click('[data-a=linkSheet]'); await p.waitForSelector('#lk .qr'); await shot(p, '12-link'); const url = await p.getAttribute('[data-a=share]', 'data-v'); await p.click('[data-a=close]');
  const c = await dev(url); await has(c, '.hero', /محمد، باقي عليك\s+22,000/);
  await c.fill('#compText', 'مرحبا <b>x</b>'); await c.press('#compText', 'Enter'); await has(c, '.bub', /<b>x<\/b>/);
  await c.click('[data-a=inv]'); await has(c, '#toast', /كشف حساب أول/); await c.click('[data-a=stmt]'); await has(c, '.bub', /ناطرة/);
  await c.click('[data-a=pay]'); await c.fill('#pA', '4000'); await c.fill('#pX', 'كاش للمحل'); await shot(c, '13-client-pay'); await c.click('[data-a=sendPay]'); await has(c, '.bub', /دفعت 4,000/);
  assert.equal(await p.evaluate(() => due(findPerson('محمد','cust').id)), 22000);      // بلا موافقة ما بيتغيّر شي
  await p.evaluate(() => pollLinks()); await nav(p, 'home'); await has(p, '#main .row', /محمد[\s\S]*دفعة/); assert.equal(await txt(p, '#nav .badge'), '2'); await shot(p, '14-pending');
  await p.click('#main [data-a=chat]'); await has(p, '.bub', /دفع 4,000/); await shot(p, '15-chat');
  await p.click('.bub:has-text("دفع 4,000") [data-a=ansOk]'); await has(p, '#toast', /18,000/); await p.click('.bub:has-text("طلب كشف") [data-a=ansOk]'); await has(p, '.bub', /بعتنا كشف/);
  await c.evaluate(() => pull()); await has(c, '.hero', /18,000/); await c.click('[data-a=openStmt]'); await has(c, '#sheet', /18,000[\s\S]*دفعة 4,000/); await shot(c, '16-client-stmt'); await c.click('#sheet [data-a=close]');
  await c.click('[data-a=inv]'); await c.click('tr:has-text("كولا") [data-a=ask]'); await c.fill('#iX', 'ما أخدت غير وحدة'); await c.click('[data-a=sendInv]'); await has(c, '.bub', /مراجعة فاتورة/);
  await p.evaluate(() => pullChat(st.pid)); await has(p, '.bub', /ما أخدت غير وحدة/); await shot(p, '17-review'); await p.click('.bub:has-text("ما أخدت") [data-a=ansOk]'); await has(p, '.bub', /تفاصيل الفاتورة/);
  await c.evaluate(() => pull()); await c.click('[data-a=openInv]'); await has(c, '#sheet', /كولا[\s\S]*15,000[\s\S]*30,000/); await shot(c, '18-client-inv'); await c.click('#sheet [data-a=close]');
  await c.click('[data-a=pay]'); await c.fill('#pA', '999'); await c.click('[data-a=sendPay]'); await has(c, '.bub', /دفعت 999/); await p.evaluate(() => pullChat(st.pid)); await p.click('.bub:has-text("دفع 999") [data-a=ansNo]'); await has(p, '.bub', /ما وافقنا/); await c.evaluate(() => pull()); await has(c, '.bub', /ما وافق المحل/);
  // الجهاز التاني بيشوف نفس الدفعة مرة وحدة، والعميل ما بيقدر يوافق عن المحل
  await p2.evaluate(async () => { await settled(); await pollLinks(); }); await eq(); assert.equal(await p2.evaluate(() => all('pay').filter(r => r.id.startsWith('lp_')).length), 1);
  assert.equal(await c.evaluate(async () => { const r = await api('link/' + K.id, { op:'send', owner:'x', nonce:'fakefake1', blob: await seal(K.key, K.id, { t:'ok', ref: 1 }) }); return r.status; }), 403);
  await p.click('[data-a=back]'); await nav(p, 'debts'); await p.click('#main .row:has-text("محمد")'); await p.click('[data-a=linkSheet]'); await p.click('[data-a=revoke]'); await has(p, '#toast', /انلغى/); await c.evaluate(() => pull()); await has(c, '#main', /ما عاد شغّال/);

  // خروج ورجعة، وأوفلاين
  await nav(p, 'home'); await p.click('[data-a=settings]'); await shot(p, '19-settings'); await p.click('[data-a=logout]'); await has(p, '#toast', /طلعت/); assert.equal(await p.evaluate(() => all('person').length), 0);
  await p2.waitForFunction(async () => (await caches.match('/app.js')) && navigator.serviceWorker.controller); await p2.context().setOffline(true); await p2.reload(); await has(p2, '.stat', /33,200/);
  await p2.evaluate(() => { set.theme = 'dark'; theme(); }); await shot(p2, '20-dark');
  await p2.context().setOffline(false);
  if(process.argv[2]) await p2.evaluate(async () => { const o = await tag('owner', led.secret); await api('account/' + await tag('phone', led.phone), { op:'delete', owner: o }); await api('sync/' + await tag('room', led.secret), null, 'DELETE'); });
  // المودل الأقوى: تسجيل حقيقي من مايك وهمي (صفّارة) لدفتر جديد لسا مو على السيرفر
  const v = await dev(S.base, { permissions: ['camera', 'microphone'] }, true); await v.evaluate(() => put({ id:'k', k:'prod', name:'كولا', price: 7500, code:'' })); await nav(v, 'sales');
  const res = v.waitForResponse(r => r.url().includes('/api/voice/') && r.status() !== 404); await v.click('#mic'); await v.waitForSelector('.pulse.live'); await v.waitForTimeout(2500); await v.click('#vBtn'); assert.equal((await res).status(), 200);
  if(S.srv){ await has(v, '#toast', /كولا ×2، 15,000/); assert.ok(local.heard.audio.length > 500 && local.heard.language === 'ar'); }
  else await v.evaluate(async () => { await settled(); await api('sync/' + await tag('room', led.secret), null, 'DELETE'); });
  assert.equal(await v.evaluate(async () => (await fetch('/api/voice/' + 'x'.repeat(32), { method:'POST', body: new Uint8Array(500) })).status), 404);
  const w = await dev(S.base, { viewport: { width: 1280, height: 800 } }); await shot(w, '21-desktop');
  assert.deepEqual(errs, []); console.log('app ok'); await b.close(); if(S.srv) S.srv.close();
})().catch(e => { console.error(e); process.exit(1); });
