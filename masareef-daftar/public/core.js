/* مصاريفي الدفتر — النواة المشتركة (بلا واجهة): تشفير، دمج، أرصدة، وفهم الجمل المحكية.
   بيستعملها التطبيق (app.js) وصفحة الزبون (c.js) والاختبارات (node). */
'use strict';
if(!Object.hasOwn) Object.hasOwn = (o, k) => Object.prototype.hasOwnProperty.call(o, k);          // جوالات قديمة
try{
  const t = JSON.parse(localStorage.getItem('daftar.set') || '{}').theme || 'auto';
  document.documentElement.dataset.theme = t === 'dark' || (t === 'auto' && matchMedia('(prefers-color-scheme: dark)').matches) ? 'dark' : 'light';
}catch(e){}

/* ---------- تنسيق ---------- */
const MONTHS = ['كانون الثاني','شباط','آذار','نيسان','أيار','حزيران','تموز','آب','أيلول','تشرين الأول','تشرين الثاني','كانون الأول'];
const DAYS = ['الأحد','الاثنين','الثلاثاء','الأربعاء','الخميس','الجمعة','السبت'];
function esc(s){ return String(s == null ? '' : s).replace(/[&<>"']/g, m => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m])); }
function fmt(n){ return new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 }).format(Math.round((Number(n) || 0) * 100) / 100); }
function money(n){ return '<span class="mn"><bdi>' + (n < 0 ? '−' : '') + fmt(Math.abs(n)) + '</bdi> <small>ل.س</small></span>'; }
function sameDay(a, b){ return new Date(a).toDateString() === new Date(b).toDateString(); }
function fmtDay(ts){
  const d = new Date(ts), now = new Date();
  if(sameDay(d, now)) return 'اليوم';
  if(sameDay(d, new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1))) return 'مبارح';
  return d.getDate() + ' ' + MONTHS[d.getMonth()] + (d.getFullYear() !== now.getFullYear() ? ' ' + d.getFullYear() : '');
}
function fmtTime(ts){ const d = new Date(ts), h = d.getHours(); return (h % 12 || 12) + ':' + String(d.getMinutes()).padStart(2, '0') + (h < 12 ? ' ص' : ' م'); }
function fmtAt(ts){ return fmtDay(ts) + '، ' + fmtTime(ts); }

const P = d => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + '</svg>';
const ICON = {
  home: P('<path d="M4 11l8-7 8 7v8a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1z"/>'),
  debts: P('<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.6-3.6 3.2-5.5 6.500-5.500s5.900 1.900 6.500 5.500"/><path d="M16 4.800a3.500 3.500 0 0 1 0 6.400M18.500 15.300c1.700.9 2.700 2.500 3 4.700"/>'),
  sales: P('<path d="M6 3h12v18l-3-2-3 2-3-2-3 2z"/><path d="M9.500 8h5M9.500 12h5"/>'),
  buys: P('<path d="M3 6h11v10H3zM14 9h4l3 3.500V16h-7z"/><circle cx="7.500" cy="18" r="2"/><circle cx="17.500" cy="18" r="2"/>'),
  prods: P('<path d="M3 5v14M6.500 5v14M10 5v14M12.500 5v14M16 5v14M18 5v14M21 5v14"/>'),
  mic: P('<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>'),
  gear: P('<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>'),
  back: P('<path d="M9 5l7 7-7 7"/>'), next: P('<path d="M15 5l-7 7 7 7"/>'), x: P('<path d="M6 6l12 12M18 6L6 18"/>'), plus: P('<path d="M12 5v14M5 12h14"/>'),
  scan: P('<path d="M4 8V5a1 1 0 0 1 1-1h3M16 4h3a1 1 0 0 1 1 1v3M20 16v3a1 1 0 0 1-1 1h-3M8 20H5a1 1 0 0 1-1-1v-3M8 9v6M11 9v6M13.500 9v6M16 9v6"/>'),
  chat: P('<path d="M4 5h16v11H10l-4.500 4V16H4z"/>'), link: P('<path d="M10 14a4 4 0 0 0 5.700 0l3-3a4 4 0 0 0-5.700-5.700l-1 1"/><path d="M14 10a4 4 0 0 0-5.700 0l-3 3a4 4 0 0 0 5.700 5.700l1-1"/>'),
  share: P('<path d="M12 15V4M8 7.500L12 3.500l4 4M7 11H5.500v9h13v-9H17"/>'),
  calc: P('<rect x="5" y="3" width="14" height="18" rx="2.5"/><path d="M8.5 7.5h7M9 12h.01M12 12h.01M15 12h.01M9 16h.01M12 16h.01M15 16h.01"/>'),
  send: P('<path d="M20 4L3 11l6 3 3 6z"/>'), search: P('<circle cx="11" cy="11" r="6.500"/><path d="M16 16l4.500 4.500"/>')
};

/* ---------- أرقام ---------- */
function latin(s){
  return String(s == null ? '' : s).replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[۰-۹]/g, d => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d)).replace(/٫/g, '.').replace(/٬/g, ',');
}
/* نص مكتوب بخانة مبلغ إلى رقم موجب، أو 0 إذا مو صالح */
function num(s){
  const t = latin(s).replace(/[,،\s]/g, '');
  const n = /^\d+(\.\d+)?$|^\.\d+$/.test(t) ? Number(t) : 0;
  return isFinite(n) && n <= 1e13 ? Math.round(n * 100) / 100 : 0;
}

/* حساب جملة الآلة الحاسبة بلا eval: + − × ÷ و%. «1000+10%» = 1100. null إذا ناقصة أو قسمة على صفر */
function calc(e){
  const T = String(e).match(/\d+\.?\d*|\.\d+|[+\-×÷%]/g) || []; if(!T.length) return null;
  while(T.length && /^[+\-×÷]$/.test(T[T.length - 1])) T.pop();
  let i = 0;
  const atom = () => { let s = 1; while(T[i] === '-'){ s = -s; i++; } const n = Number(T[i++]); let p = false; while(T[i] === '%'){ p = true; i++; } return { v: p ? s * n / 100 : s * n, p }; };
  const term = () => { const a = atom(); while(T[i] === '×' || T[i] === '÷'){ const o = T[i++], b = atom(); a.v = o === '×' ? a.v * b.v : a.v / b.v; a.p = false; } return a; };
  let v = term().v;
  while(i < T.length){ const o = T[i++]; if(o !== '+' && o !== '-') return null; const b = term(), x = b.p ? v * b.v : b.v; v = o === '+' ? v + x : v - x; }
  return Number.isFinite(v) ? Number(v.toFixed(6)) : null;
}

/* ---------- نصوص ---------- */
function soft(s){ return latin(s).replace(/[\u064B-\u065F\u0670\u0640\u200e\u200f]/g, '').replace(/[أإآٱ]/g, 'ا').toLowerCase().trim(); }
function norm(s){ return soft(s).replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/ؤ/g, 'و').replace(/ئ/g, 'ي').replace(/\s+/g, ' '); }

/* ---------- السجلات: كل سجل {id,k,u,d?}، والأحدث (u) بيفوز ---------- */
function newer(a, b){ return a.u !== b.u ? a.u > b.u : stable(a) > stable(b); }
function stable(v){
  if(Array.isArray(v)) return '[' + v.map(stable).join(',') + ']';
  if(v && typeof v === 'object') return '{' + Object.keys(v).filter(k => v[k] !== undefined).sort().map(k => JSON.stringify(k) + ':' + stable(v[k])).join(',') + '}';
  return JSON.stringify(v === undefined ? null : v);
}
const KINDS = new Set(['person','prod','debt','pay','sale','buy','spay','shop']);
function cleanRecs(list){
  return (Array.isArray(list) ? list : []).filter(r => r && typeof r === 'object' && typeof r.id === 'string' && r.id.length <= 80 && KINDS.has(r.k) && Number.isFinite(r.u));
}
function mergeRecs(a, b){
  const m = new Map();
  for(const r of cleanRecs(a).concat(cleanRecs(b))){ const o = m.get(r.id); if(!o || newer(r, o)) m.set(r.id, r); }
  return [...m.values()].sort((x, y) => x.id < y.id ? -1 : 1);
}
function canonical(recs){ return stable(mergeRecs(recs, [])); }

/* ---------- أرصدة ----------
   الزبون: بضاعة على الدين + ديون − دفعات. الدائن: مشتريات على الدين − اللي دفعناه. */
function lineSum(lines){ return Math.round((lines || []).reduce((s, l) => s + (Number(l.p) || 0) * (Number(l.q) || 0), 0) * 100) / 100; }
function dueOf(r){
  if(r.k === 'debt') return r.a;
  if(r.k === 'pay' || r.k === 'spay') return -r.a;
  if(r.k === 'sale' || r.k === 'buy') return r.a - (r.paid || 0);
  return 0;
}
/* فهرس: لكل شخص رصيده وحركاته */
function ledger(recs){
  const L = { people: new Map(), due: new Map(), rows: new Map() };
  for(const r of recs) if(!r.d && r.k === 'person') L.people.set(r.id, r);
  for(const r of recs){
    if(r.d || !r.pid || !L.people.has(r.pid)) continue;
    L.due.set(r.pid, Math.round(((L.due.get(r.pid) || 0) + dueOf(r)) * 100) / 100);
    if(!L.rows.has(r.pid)) L.rows.set(r.pid, []);
    L.rows.get(r.pid).push(r);
  }
  return L;
}
function linesText(lines){ return (lines || []).map(l => l.n + (l.q !== 1 ? ' ×' + fmt(l.q) : '')).join('، '); }
function title(r){
  if(r.k === 'debt') return r.note || 'دين';
  if(r.k === 'sale') return linesText(r.lines) || r.note || 'بيع';
  if(r.k === 'buy') return r.note || 'بضاعة';
  return r.note || 'دفعة';
}
/* كشف حساب: من الأقدم للأحدث مع الرصيد بعد كل حركة */
function statement(rows){
  let bal = 0;
  return rows.slice().sort((a, b) => a.at - b.at || (a.id < b.id ? -1 : 1)).map(r => {
    bal = Math.round((bal + dueOf(r)) * 100) / 100;
    return { r, delta: dueOf(r), bal };
  });
}

/* ---------- فهم الكلام ---------- */
const NUMW = { 'صفر':0,'واحد':1,'وحده':1,'اثنين':2,'اتنين':2,'تنين':2,'ثنين':2,'ثلاثه':3,'تلاته':3,'تلات':3,'ثلاث':3,'تلت':3,'اربعه':4,'اربع':4,'خمسه':5,'خمس':5,'سته':6,'ست':6,'سبعه':7,'سبع':7,
  'ثمانيه':8,'تمانيه':8,'تمان':8,'ثمان':8,'تمن':8,'ثماني':8,'تسعه':9,'تسع':9,'عشره':10,'عشر':10,'احدعش':11,'حدعش':11,'اطنعش':12,'اتنعش':12,'طنعش':12,'اثناعشر':12,'تلطعش':13,'اربعطعش':14,'خمسطعش':15,'خمستعش':15,'سطعش':16,'ستعش':16,'سبعطعش':17,'تمنطعش':18,'تسعطعش':19,
  'عشرين':20,'ثلاثين':30,'تلاتين':30,'اربعين':40,'خمسين':50,'ستين':60,'سبعين':70,'ثمانين':80,'تمانين':80,'تسعين':90,
  'ميه':100,'مايه':100,'مييه':100,'ميتين':200,'مييتين':200,'مايتين':200 };
[['تلت',3],['ثلاث',3],['تلات',3],['اربع',4],['خمس',5],['ست',6],['سبع',7],['تمن',8],['ثمان',8],['ثماني',8],['تمان',8],['تسع',9]].forEach(([w, n]) => ['ميه','مايه','مييه'].forEach(h => { NUMW[w + h] = n * 100; }));
const MULT = { 'الف':1000,'الاف':1000,'تلاف':1000,'مليون':1e6,'ملايين':1e6 };
const DUAL = { 'الفين':2000,'مليونين':2e6 };
const CUR = new Set(['ليره','ليرات','ليرا','ل.س','سوري','سوريه','لس']);
const UNIT = new Set(['كيلو','كيلوات','كغ','غرام','غ','كيس','اكياس','علبه','علب','حبه','حبات','قطعه','قطع','لتر','ليتر','كرتونه','كراتين','ربطه','ربطات','صندوق','صناديق','طن','متر','شوال','وقيه']);
const NOTE_MARK = new Set(['قيمه','قيمة','حق','تمن','ثمن','عن','مقابل','سعر']);
const FILL = new Set(['لي','لو','له','الي','انو','يا','بقيمه','مبلغ','بمبلغ','حساب','حسابو','حسابه','من','على','ع','عا','باسم','بالاسم','بالإسم','اسم','ب','ل','و','في','دين','الدين','بالدين','ديون','دفعه','دفعة','كاش','نقدي','هلق','اليوم','بس','ما','كمان','منه','منو','عليه','الو','اله']);
const VERBS = {
  buy: ['اشتريت','شريت','شراء','مشتريات','جبت','اشترينا','شرينا'],
  spay: ['دفعت','دفعنا','سددت','سددنا','عطيت','دفعناله','دفعنالو','دفعتله','دفعتلو','عطيناه','عطيته','عطيتو'],
  pay: ['اشطب','شطب','شطبلي','اشطبلي','اشطوب','نزل','نزلي','نزللي','سدد','سددلي','وفي','وفى','قبضت','قبضنا','استلمت','اخصم','خصم','دفع','دفعلي','دفعه','وصلني'],
  sale: ['بعت','بعنا','بيع','مبيع','بيعه'],
  debt: ['دين','بالدين','الدين','تدين','اتدين','استدان','دينت','ديّن','سجل','سجلي','سجللي','حط','ضيف','زيد','باقي']
};
function numTok(w){ return /^\d+(\.\d+)?$/.test(w) ? Number(w) : Object.hasOwn(NUMW, w) ? NUMW[w] : null; }
function isNumWord(w){ return numTok(w) !== null || Object.hasOwn(MULT, w) || Object.hasOwn(DUAL, w); }
/* كل الأعداد بالجملة: [{v, from, to, ba}] */
function numberRuns(W){
  const runs = [];
  for(let i = 0; i < W.length;){
    let w = W[i], ba = false;
    if(w === 'نص' && Object.hasOwn(MULT, W[i + 1])){ runs.push({ v: MULT[W[i + 1]] / 2, from: i, to: i + 1, ba }); i += 2; continue; }
    if(!isNumWord(w) && w[0] === 'ب' && isNumWord(w.slice(1))){ w = w.slice(1); ba = true; }
    if(!isNumWord(w)){ i++; continue; }
    let total = 0, cur = 0, last = 0, j = i, prevDigit = false;
    for(; j < W.length; j++){
      let x = j === i ? w : W[j], and = false;
      if(j > i && x === 'و' && j + 1 < W.length && isNumWord(W[j + 1])) continue;
      if(j > i && !isNumWord(x) && x[0] === 'و' && (isNumWord(x.slice(1)) || x === 'ونص')){ x = x.slice(1); and = true; }
      if(x === 'نص' && and && last){ total += last / 2; j++; break; }
      const dig = /^\d/.test(x);
      if(dig && prevDigit) break;                                   // «2 2000» عددين مو عدد
      if(Object.hasOwn(MULT, x)){ total += (cur || 1) * MULT[x]; cur = 0; last = MULT[x]; prevDigit = false; continue; }
      if(Object.hasOwn(DUAL, x)){ total += DUAL[x]; last = DUAL[x] / 2; prevDigit = false; continue; }
      const n = numTok(x);
      if(n === null) break;
      if(j > i && cur && n >= 100 && !and && !dig && cur < 10 && n === 100) cur *= 100;   // «خمس ميه»
      else cur += n;
      prevDigit = dig;
    }
    runs.push({ v: total + cur, from: i, to: j - 1, ba });
    i = j;
  }
  return runs;
}
/* تشابه كلمتين: «الحلبي/حلبي»، وحرف واحد فرق بالكلمات الطويلة (السمع بيغلط بحرف) */
const bare = w => w.length > 4 && w.startsWith('ال') ? w.slice(2) : w;
function near(a, b){
  a = bare(a); b = bare(b); if(a === b) return true;
  if(Math.min(a.length, b.length) < 4 || Math.abs(a.length - b.length) > 1 || a[0] !== b[0]) return false;
  let i = 0; while(i < a.length && a[i] === b[i]) i++;
  return a.slice(i + 1) === b.slice(i + 1) || a.slice(i) === b.slice(i + 1) || a.slice(i + 1) === b.slice(i);
}
const FRAC = { 'نص':.5,'نصف':.5,'ربع':.25 };
const DUALU = { 'كيلوين':'كيلو','علبتين':'علبة','حبتين':'حبة','كيسين':'كيس','ربطتين':'ربطة','قطعتين':'قطعة','كرتونتين':'كرتونة','صندوقين':'صندوق','لترين':'لتر' };
/* أي منتج محفوظ هو المقصود؟ لازم يكون واضح، وإلا null */
function matchProd(words, unit, prods, strict){
  const C = words.map(norm).filter(w => !UNIT.has(w)); if(!C.length) return null;
  for(const eq of [(a, b) => bare(a) === bare(b), near]){
    let best = null, tie = false;
    for(const p of prods || []){
      const N = norm(p.name).split(' '), T = N.filter(w => !UNIT.has(w)), U = N.filter(w => UNIT.has(w)); if(!T.length) continue;
      const all = T.every(t => C.some(c => eq(c, t))), inv = C.every(c => T.some(t => eq(c, t)));
      if(strict ? !(all && inv) : !(all || inv)) continue;
      const sc = (all && inv ? 100 : all ? 50 + T.length : 10) + (unit && U.includes(norm(unit)) ? 5 : 0);
      if(!best || sc > best.sc){ best = { sc, p }; tie = false; } else if(sc === best.sc) tie = true;
    }
    if(best) return tie ? null : best.p;
  }
  return null;
}
/* أصناف البيعة: «2 كيلو رز ب 28000 وتنين كولا» ← سطرين. السعر المحكي هو للكمية كلها، وإذا ما انحكى مناخد سعر المنتج */
const LINE_SKIP = new Set(['لي','لو','له','يا','مبلغ','بمبلغ','ب','و','بسعر','سعر','بقيمه','قيمه','حق','كاش','نقدي','بس','كمان','هلق','اليوم','من','على','ع','حساب','باسم','دين','الدين','بالدين','عالدين','في','كل','منهم','منها']);
function saleLines(tokens, prods){
  const known = new Set((prods || []).flatMap(p => norm(p.name).split(' ').map(bare)));
  const R = [];
  tokens.forEach((t, i) => {
    const w = norm(t), r = w.slice(1), prev = R.length ? norm(R[R.length - 1]) : '', nx = tokens[i + 1] ? norm(tokens[i + 1]) : '';
    if(w[0] === 'و' && r.length > 1){
      const numy = isNumWord(r), pn = isNumWord(prev) || prev[0] === 'ب' && isNumWord(prev.slice(1));
      const small = numy && numTok(r) !== null && numTok(r) < 100 && nx && !CUR.has(nx) && !isNumWord(nx) && nx[0] !== 'و' && (Number(prev.replace(/^ب/, '')) >= 1000 || Object.hasOwn(MULT, prev) || Object.hasOwn(DUAL, prev.replace(/^ب/, '')));
      if(numy ? !pn || small : UNIT.has(r) || Object.hasOwn(DUALU, r) || known.has(bare(r)) || Object.hasOwn(FRAC, r) && (UNIT.has(nx) || known.has(bare(nx)))){ R.push('|', t.slice(1)); return; }
    }
    R.push(t);
  });
  const W = R.map(norm), at = new Map(numberRuns(W).map(r => [r.from, r])), out = [];
  let c = { q: 0, w: [], u:'' }, held = 0;                                // «2000 ليرة قيمة كيلو رز»: السعر قبل الصنف
  const close = (price, each) => {
    if(!price && c.w.length && held){ price = held; held = 0; }
    if(!c.w.length && !price){ c = { q: 0, w: [], u:'' }; return; }
    const pr = matchProd(c.w, c.u, prods), q = c.q || 1, l = { n: pr ? pr.name : ((c.u ? c.u + ' ' : '') + c.w.join(' ')).trim() || 'متفرقات', p: pr ? pr.price : 0, q };
    if(pr) l.i = pr.id;
    if(price){ l.p = each ? price : Math.round(price / q * 100) / 100; if(!each && Math.abs(l.p * q - price) > .001){ l.n += ' ×' + q; l.p = price; l.q = 1; } }
    out.push(l); c = { q: 0, w: [], u:'' };
  };
  for(let i = 0; i < W.length; i++){
    const w = W[i], r = at.get(i);
    if(w === '|'){ if(c.w.length) close(0); continue; }
    if(r && !(w === 'نص' && r.v < 1000)){
      const nx = W[r.to + 1] || '', price = r.ba || CUR.has(nx) || W[i - 1] === 'ب';
      const before = !c.w.length && r.v < 1000 && nx && nx !== '|' && nx !== 'ب' && !at.has(r.to + 1);          // «3 كولا»
      const after = c.w.length && !c.q && r.v < 100 && (nx === 'ب' || at.get(r.to + 1) || !nx && matchProd(c.w, c.u, prods));   // «كولا 3 ب 5000»
      if(!price && UNIT.has(nx) && r.v < 1000){ if(c.w.length) close(0); c.q = r.v; }
      else if(!price && (before || after)) c.q = r.v;
      else if(!c.w.length && W.slice(r.to + 1).find(x => !CUR.has(x)) && NOTE_MARK.has(W.slice(r.to + 1).find(x => !CUR.has(x)))) held = r.v;
      else { const e = W.slice(r.to + 1, r.to + 4).filter(x => !CUR.has(x))[0] || ''; close(r.v, /^(ال|لل|عال)(واحد|وحده|كيلو|حبه|قطعه|علبه)$/.test(e)); if(/^(ال|لل|عال)(واحد|وحده|كيلو|حبه|قطعه|علبه)$/.test(e)){ i = W.indexOf(e, r.to); continue; } }
      i = r.to; continue;
    }
    if(CUR.has(w) || LINE_SKIP.has(w)) continue;
    if(Object.hasOwn(FRAC, w) && !c.w.length){ c.q += FRAC[w]; continue; }
    if((w === 'ونص' || w === 'وربع') && c.u && !c.w.length){ c.q = (c.q || 1) + FRAC[w.slice(1)]; continue; }
    if(Object.hasOwn(DUALU, w) && !c.w.length){ c.q = 2; c.u = DUALU[w]; continue; }
    if(UNIT.has(w) && !c.w.length){ c.u = R[i]; continue; }
    c.w.push(R[i]);
  }
  if(c.w.length) close(0);
  if(held) close(held);
  return out;
}
/* القسم المفتوح بيحدد شو بينكتب: كل قسم إلو أنواعه، والافتراضي أول واحد */
const SECTION = { sales:['sale'], debts:['debt','pay'], person:['debt','pay'], buys:['buy','spay'], creditors:['spay','buy'], supplier:['buy','spay'], prods:['prod'], guest:['guest'] };
const PROD_FILL = new Set(['سعر','السعر','سعره','سعرو','سعرها','صار','صارت','عدل','عدلي','غير','غيرلي','خلي','منتج','المنتج','صنف','الصنف','جديد','ضيف','ضيفلي','سجل','سجلي','سجللي','حط','ب','لي','على','ل','ارفع','نزل','اسمه','اسمو']);
const PAID = ['دفع','دفعلي','دفعت','دفعنا','دفعتله','دفعتلو','واصل','وصل','عطاني','عطيته','عطيتو','سدد'];
/* people: [{id,name,role,guest}]، opt: {sec القسم المفتوح, prods}. النتيجة: {type, amount, name, pid, note, lines, paid, debt} */
function parseSpeech(text, people, opt){
  opt = opt || {}; const sec = SECTION[opt.sec] || null;
  const raw = latin(text).replace(/(\d)[.,](?=\d{3}(?!\d))/g, '$1').replace(/ل\.س\.?/g, 'ليرة').replace(/[،؛,;:!?؟"'()]/g, ' ').replace(/\.(?!\d)/g, ' ')
    .replace(/(\d)([^\d.\s])/g, '$1 $2').split(/\s+/).filter(Boolean);
  const S = raw.map(soft), W = raw.map(norm), used = new Array(W.length).fill('');
  const has = l => W.findIndex(w => l.includes(w));
  let type = null, vi = -1;
  for(const k of ['buy','spay','pay','sale','debt']){ const i = has(VERBS[k]); if(i >= 0){ type = k; vi = i; break; } }
  const onDebt = W.some(w => w === 'بالدين' || w === 'عالدين');
  if(sec){
    /* صفحة شخص: «اشترينا منه» شراء ولو كان زبون، وإذا هو زبون وتاجر الفعل بيحدد الطرف */
    const free = opt.fixed && (type === 'buy' || type === 'spay' && /^(دفع|عطي).*[هو]$/.test(W[vi]) || opt.twin && (type === 'pay' || type === 'spay'));
    if(!free && !sec.includes(type)) type = sec.includes('pay') && (type === 'spay' || type === 'pay') ? 'pay' : sec.includes('spay') && type === 'pay' ? 'spay' : sec[0];
  }else if(type === 'sale' && onDebt) type = 'debt';
  /* «سكر من النور مية ألف، دفعت منها خمسين»: شراء فيه دفعة، مو دفعة لحالها */
  if(type === 'spay' && sec && sec.includes('buy')){ const R = numberRuns(W); if(R.length > 1 && R[0].from < vi) type = 'buy'; }
  const debt = onDebt || W.some(w => w === 'دين' || w === 'الدين');
  W.forEach((w, i) => { if(Object.values(VERBS).some(l => l.includes(w))) used[i] = 'verb'; });

  /* المبلغ: اللي جنبو «ليرة»، وإلا «بـ ٢٠٠٠»، وإلا أكبر رقم مو كمية */
  const runs = numberRuns(W);
  const after = r => W[r.to + 1] || '';
  if(type === 'prod'){
    const R = runs.filter(r => !UNIT.has(after(r))), r = R.find(r => CUR.has(after(r)) || r.ba) || R[R.length - 1] || null;
    const words = raw.filter((x, i) => !(r && i >= r.from && i <= r.to) && !CUR.has(W[i]) && !PROD_FILL.has(W[i])), edits = W.some(w => /^(عدل|غير|سعر|السعر|صار|ارفع|نزل|خلي)/.test(w));
    const pr = matchProd(words, '', opt.prods, true) || (edits ? matchProd(words, '', opt.prods) : null);
    return { type, amount: r ? r.v : 0, name: pr ? pr.name : words.join(' '), pid: pr ? pr.id : null, note:'' };
  }
  if(type === 'guest'){
    const r = runs.find(r => CUR.has(after(r)) || r.ba) || runs.filter(r => !UNIT.has(after(r))).sort((a, b) => b.v - a.v)[0] || null, end = r ? r.from : W.length;
    const pick = (a, b) => raw.slice(a, b).filter((x, i) => !used[a + i] && !FILL.has(W[a + i]) && !CUR.has(W[a + i]) && !NOTE_MARK.has(W[a + i])).join(' ');
    return { type, amount: r ? r.v : 0, name: pick(0, end), pid: null, note: r ? pick(r.to + 1, W.length) : '' };
  }
  /* «دفع منها 5000» ببيعة أو شراء: مدفوع جزئي مو المبلغ */
  let paid = 0;
  if(type === 'sale' || type === 'buy') for(const r of runs){
    if(paid || runs.length < 2 && !(type === 'sale' && /^من(ها|هم)$/.test(W[r.from - 1] || ''))) break;
    for(let i = r.from - 1; i >= 0 && i >= r.from - 3 && !(i !== r.from - 1 && isNumWord(W[i])); i--) if(PAID.includes(W[i]) || PAID.includes(W[i].replace(/^و/, ''))){
      paid = r.v; for(let j = i; j <= r.to || CUR.has(W[j]); j++) used[j] = 'paid'; r.gone = true; break; }
  }
  for(let i = runs.length - 1; i >= 0; i--) if(runs[i].gone) runs.splice(i, 1);
  let run = runs.find(r => CUR.has(after(r))) || runs.find(r => r.ba || W[r.from - 1] === 'ب' || W[r.from - 1] === 'مبلغ' || W[r.from - 1] === 'بمبلغ')
    || runs.filter(r => !UNIT.has(after(r))).sort((a, b) => b.v - a.v)[0] || runs.find(r => r.v >= 500) || null;
  if(run){ for(let i = run.from; i <= run.to; i++) used[i] = 'amt'; for(let i = run.to + 1; CUR.has(W[i]); i++) used[i] = 'amt'; }

  /* الاسم: أول شي من الأسماء المحفوظة، وبعدها الكلمة اللي بعد «باسم / حساب / على / من / لـ» */
  const role = type === 'buy' || type === 'spay' ? 'supp' : 'cust';
  const strip = w => /^(ل|ع|و|ب)./.test(w) ? w.slice(1) : w;
  let best = null;
  for(const p of people || []){
    if(p.role !== role || p.guest) continue;
    const N = norm(p.name).split(' ');
    for(let i = 0; i + N.length <= W.length; i++){
      if(used[i] || S[i] === 'على' && W[i + 1]) continue;
      const first = W[i] === N[0] ? 2 : strip(W[i]) === N[0] ? 1 : 0;
      if(first && N.every((n, j) => !j || (W[i + j] === n && !used[i + j]))){
        const score = N.length * 10 + first;
        if(!best || score > best.score) best = { score, p, from: i, to: i + N.length - 1 };
      }
    }
  }
  {                                                                   // اسم من كلمتين وأكتر انسمع بفرق بسيط
    const hits = [];
    for(const p of people || []){
      if(p.role !== role || p.guest) continue;
      const N = norm(p.name).split(' '); if(N.length < 2 || best && best.to - best.from + 1 >= N.length) continue;
      for(let i = 0; i + N.length <= W.length; i++) if(N.every((n, j) => !used[i + j] && near(j ? W[i + j] : W[i] === n ? n : strip(W[i]).length > 2 && near(strip(W[i]), n) ? n : W[i], n)) && N.some((n, j) => W[i + j] === n || strip(W[i + j]) === n)){ hits.push({ p, from: i, to: i + N.length - 1 }); break; }
    }
    if(hits.length === 1) best = hits[0];
  }
  let name = '', pid = null;
  const stop = i => i >= W.length || used[i] || NOTE_MARK.has(W[i]) || FILL.has(S[i]) || FILL.has(W[i]) || UNIT.has(W[i]) || isNumWord(W[i]) || CUR.has(W[i]);
  const take = (i, max) => { const o = []; while(o.length < max && !stop(i)){ used[i] = 'name'; o.push(raw[i++]); } return o; };
  if(best){
    name = best.p.name; pid = best.p.id;
    for(let i = best.from; i <= best.to; i++) used[i] = 'name';
  }else if(!opt.fixed && !(type === 'sale' && !debt)){
    let i = S.findIndex((w, k) => ['باسم','بالاسم','بإسم','اسم'].includes(w) && !stop(k + 1));
    if(i < 0) i = S.findIndex((w, k) => ['حساب'].includes(w) && !stop(k + 1));
    if(i < 0) i = S.findIndex((w, k) => (w === 'على' || w === 'ع' || w === 'من' && type !== 'sale') && !stop(k + 1));
    if(i >= 0) name = take(i + 1, 4).join(' ');
    if(!name && type !== 'sale' && type !== 'buy'){                   // «لمحمد» ملزوقة (بالشراء لأ: «لبن»، «ليمون»)
      const k = S.findIndex((w, k) => !used[k] && /^ل.{2,}/.test(w) && !stop(k) && (type !== 'debt' || k > 0));
      if(k >= 0 && k > vi){ used[k] = 'name'; name = [raw[k].slice(1)].concat(take(k + 1, 2)).join(' '); }
    }
    if(!name && (type === 'pay' || type === 'debt' || !type)){ const k = W.findIndex((w, k) => k > vi && !stop(k)); if(k >= 0) name = take(k, type ? 1 : 2).join(' '); }
  }

  if(type === 'sale'){
    const lines = saleLines(raw.filter((x, i) => !used[i] || used[i] === 'amt'), opt.prods);
    return { type, amount: lineSum(lines), name: name.trim(), pid, note: linesText(lines), lines, paid, debt: debt || paid > 0 };
  }

  /* البيان: اللي بعد «قيمة / حق / عن»، أو «باقي حساب»، أو باقي الكلام */
  let note = '';
  const m = W.findIndex((w, i) => !used[i] && NOTE_MARK.has(w));
  const rest = from => raw.filter((x, i) => i >= from && !used[i] && !(i > from ? false : FILL.has(W[i]))).join(' ');
  if(m >= 0) note = rest(m + 1);
  const bi = W.findIndex((w, i) => w === 'باقي' && /^حساب/.test(W[i + 1] || ''));
  if(!note && bi >= 0) note = 'باقي حساب';
  if(!note) note = raw.filter((x, i) => !used[i] && !FILL.has(W[i]) && !FILL.has(S[i]) && !NOTE_MARK.has(W[i])).join(' ');
  return { type: type || (name && run ? 'debt' : null), amount: run ? run.v : 0, name: name.trim(), pid, note: note.trim(), paid, debt };
}

/* السمع بيعطي كذا احتمال: مناخد اللي أسماؤه ومنتجاته ومبلغه معروفين أكتر، وعند التعادل الأول */
function bestSpeech(texts, people, opt){
  let best = null;
  for(const t of new Set(texts.filter(Boolean))){
    const x = parseSpeech(t, people, opt), sc = (x.pid ? 4 : 0) + (x.amount ? 3 : 0) + (x.type ? 1 : 0) + (x.lines || []).reduce((s, l) => s + (l.i ? 2 : 0) - (l.p ? 0 : 1), 0);
    if(!best || sc > best.sc) best = { sc, x, t };
  }
  return best;
}

/* ---------- تشفير ---------- */
const TE = new TextEncoder();
function b64u(buf){ const u = buf instanceof Uint8Array ? buf : new Uint8Array(buf); let s = ''; for(let i = 0; i < u.length; i++) s += String.fromCharCode(u[i]); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }
function unb64u(s){ let b = String(s).replace(/-/g, '+').replace(/_/g, '/'); while(b.length % 4) b += '='; const bin = atob(b), o = new Uint8Array(bin.length); for(let i = 0; i < bin.length; i++) o[i] = bin.charCodeAt(i); return o; }
async function sha256(s){ return new Uint8Array(await crypto.subtle.digest('SHA-256', TE.encode(s))); }
async function tag(label, secret){ return b64u((await sha256('daftar-' + label + ':' + secret)).slice(0, 24)); }
function newSecret(){ return b64u(crypto.getRandomValues(new Uint8Array(32))); }
const SECRET_RE = /^[A-Za-z0-9_-]{43}$/;
async function hkdf(secret, info){ const km = await crypto.subtle.importKey('raw', unb64u(secret), 'HKDF', false, ['deriveKey']);
  return crypto.subtle.deriveKey({ name:'HKDF', hash:'SHA-256', salt: TE.encode('daftar-v1'), info: TE.encode(info) }, km, { name:'AES-GCM', length:256 }, false, ['encrypt','decrypt']); }
async function pipe(u8, tr){ return new Uint8Array(await new Response(new Blob([u8]).stream().pipeThrough(tr)).arrayBuffer()); }
async function seal(key, aad, obj){
  let u8 = TE.encode(JSON.stringify(obj));
  if(u8.length > 200000 && typeof CompressionStream === 'function') u8 = await pipe(u8, new CompressionStream('gzip'));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  return b64u(iv) + '.' + b64u(await crypto.subtle.encrypt({ name:'AES-GCM', iv, additionalData: TE.encode(aad) }, key, u8));
}
async function unseal(key, aad, blob){
  const [iv, ct] = String(blob).split('.');
  let u8 = new Uint8Array(await crypto.subtle.decrypt({ name:'AES-GCM', iv: unb64u(iv), additionalData: TE.encode(aad) }, key, unb64u(ct)));
  if(u8[0] === 0x1f && u8[1] === 0x8b) u8 = await pipe(u8, new DecompressionStream('gzip'));
  return JSON.parse(new TextDecoder().decode(u8));
}
async function linkKeys(c){ return { id: await tag('link', c), key: await hkdf(c, 'link') }; }
async function api(path, body, method){
  const ctl = new AbortController(), t = setTimeout(() => ctl.abort(), 20000);
  try{
    const r = await fetch('/api/' + path, { method: method || (body ? 'POST' : 'GET'), cache:'no-store', signal: ctl.signal,
      headers: body ? { 'Content-Type':'application/json' } : {}, body: body ? JSON.stringify(body) : undefined });
    let j = null; try{ j = await r.json(); }catch(e){}
    return { status: r.status, json: j || {} };
  }finally{ clearTimeout(t); }
}

/* ---------- محادثة الزبون ----------
   الطلبات: pay (دفعة) / stmt (كشف) / inv (مراجعة فاتورة). أول رد من صاحب المحل هو المعتمد. */
const REQ = { pay:'دفعة', stmt:'طلب كشف حساب', inv:'مراجعة فاتورة' };
function threadState(msgs){
  const res = new Map();
  for(const m of msgs) if(m.from === 'o' && m.b && (m.b.t === 'ok' || m.b.t === 'no') && !res.has(m.b.ref)) res.set(m.b.ref, m);
  const reqs = msgs.filter(m => m.from === 'c' && m.b && REQ[m.b.t]);
  return { res, open: reqs.filter(m => !res.has(m.seq)) };
}
function msgAmount(b){ const n = Number(b && b.a); return Number.isFinite(n) && n > 0 && n <= 1e13 ? Math.round(n * 100) / 100 : 0; }

if(typeof module !== 'undefined') module.exports = { calc, parseSpeech, bestSpeech, numberRuns, norm, mergeRecs, canonical, ledger, statement, lineSum, num, threadState };
