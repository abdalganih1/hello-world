/* مصاريفي الدفتر — النواة المشتركة (بلا واجهة): تشفير، دمج، أرصدة، وفهم الجمل المحكية.
   بيستعملها التطبيق (app.js) وصفحة الزبون (c.js) والاختبارات (node). */
'use strict';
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
const FILL = new Set(['لي','لو','له','الي','انو','يا','بقيمه','مبلغ','بمبلغ','حساب','حسابو','حسابه','من','على','ع','عا','باسم','بالاسم','بالإسم','اسم','ب','ل','و','في','دين','الدين','بالدين','ديون','دفعه','دفعة','كاش','نقدي','هلق','اليوم','بس','ما','كمان']);
const VERBS = {
  buy: ['اشتريت','شريت','شراء','مشتريات','جبت','اشترينا','شرينا'],
  spay: ['دفعت','دفعنا','سددت','سددنا','عطيت'],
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
/* people: [{id,name,role,guest}]. النتيجة: {type, amount, name, pid, note} */
function parseSpeech(text, people){
  const raw = latin(text).replace(/(\d)[.,](?=\d{3}(?!\d))/g, '$1').replace(/ل\.س\.?/g, 'ليرة').replace(/[،؛,;:!?؟"'()]/g, ' ').replace(/\.(?!\d)/g, ' ')
    .replace(/(\d)([^\d.\s])/g, '$1 $2').split(/\s+/).filter(Boolean);
  const S = raw.map(soft), W = raw.map(norm), used = new Array(W.length).fill('');
  const has = l => W.findIndex(w => l.includes(w));
  let type = null, vi = -1;
  for(const k of ['buy','spay','pay','sale','debt']){ const i = has(VERBS[k]); if(i >= 0){ type = k; vi = i; break; } }
  const onDebt = W.some(w => w === 'بالدين' || w === 'عالدين');
  if(type === 'sale' && onDebt) type = 'debt';
  W.forEach((w, i) => { if(Object.values(VERBS).some(l => l.includes(w))) used[i] = 'verb'; });

  /* المبلغ: اللي جنبو «ليرة»، وإلا «بـ ٢٠٠٠»، وإلا أكبر رقم مو كمية */
  const runs = numberRuns(W);
  const after = r => W[r.to + 1] || '';
  let run = runs.find(r => CUR.has(after(r))) || runs.find(r => r.ba || W[r.from - 1] === 'ب' || W[r.from - 1] === 'مبلغ' || W[r.from - 1] === 'بمبلغ')
    || runs.filter(r => !UNIT.has(after(r))).sort((a, b) => b.v - a.v)[0] || null;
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
  let name = '', pid = null;
  const stop = i => i >= W.length || used[i] || NOTE_MARK.has(W[i]) || FILL.has(S[i]) || FILL.has(W[i]) || UNIT.has(W[i]) || isNumWord(W[i]) || CUR.has(W[i]);
  const take = (i, max) => { const o = []; while(o.length < max && !stop(i)){ used[i] = 'name'; o.push(raw[i++]); } return o; };
  if(best){
    name = best.p.name; pid = best.p.id;
    for(let i = best.from; i <= best.to; i++) used[i] = 'name';
  }else{
    let i = S.findIndex((w, k) => ['باسم','بالاسم','بإسم','اسم'].includes(w) && !stop(k + 1));
    if(i < 0) i = S.findIndex((w, k) => ['حساب'].includes(w) && !stop(k + 1));
    if(i < 0) i = S.findIndex((w, k) => (w === 'على' || w === 'ع' || w === 'من') && !stop(k + 1));
    if(i >= 0) name = take(i + 1, 4).join(' ');
    if(!name){                                                       // «لمحمد» ملزوقة
      const k = S.findIndex((w, k) => !used[k] && /^ل.{2,}/.test(w) && !stop(k) && (type !== 'debt' || k > 0));
      if(k >= 0 && k > vi){ used[k] = 'name'; name = [raw[k].slice(1)].concat(take(k + 1, 2)).join(' '); }
    }
    if(!name && (type === 'pay' || type === 'debt' || !type)){ const k = W.findIndex((w, k) => k > vi && !stop(k)); if(k >= 0) name = take(k, type ? 1 : 2).join(' '); }
  }

  /* البيان: اللي بعد «قيمة / حق / عن»، أو «باقي حساب»، أو باقي الكلام */
  let note = '';
  const m = W.findIndex((w, i) => !used[i] && NOTE_MARK.has(w));
  const rest = from => raw.filter((x, i) => i >= from && !used[i] && !(i > from ? false : FILL.has(W[i]))).join(' ');
  if(m >= 0) note = rest(m + 1);
  const bi = W.findIndex((w, i) => w === 'باقي' && /^حساب/.test(W[i + 1] || ''));
  if(!note && bi >= 0) note = 'باقي حساب';
  if(!note) note = raw.filter((x, i) => !used[i] && !FILL.has(W[i]) && !FILL.has(S[i]) && !NOTE_MARK.has(W[i])).join(' ');
  return { type: type || (name && run ? 'debt' : null), amount: run ? run.v : 0, name: name.trim(), pid, note: note.trim() };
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

if(typeof module !== 'undefined') module.exports = { parseSpeech, numberRuns, norm, mergeRecs, canonical, ledger, statement, lineSum, num, threadState };
