/* دفتر مصاريفي — تطبيق صاحب المحل */
'use strict';
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const uid = () => Date.now().toString(36) + b64u(crypto.getRandomValues(new Uint8Array(5)));
const store = {
  get(k, d){ try{ const v = JSON.parse(localStorage.getItem(k)); return v === null ? d : v; }catch(e){ return d; } },
  set(k, v){ try{ localStorage.setItem(k, JSON.stringify(v)); return true; }catch(e){ return false; } }
};

/* ================= البيانات ================= */
const set = Object.assign({ theme:'auto' }, store.get('daftar.set', {}));
let led = store.get('daftar.led', null);
if(!led || !SECRET_RE.test(led.secret)){ led = { secret: newSecret(), phone:'' }; store.set('daftar.led', led); }
const dataKey = l => 'daftar.v1.' + l.secret.slice(0, 8);
let db = new Map(), L = null, ver = 0;
function loadDb(){ db = new Map(cleanRecs(store.get(dataKey(led), [])).map(r => [r.id, r])); L = null; }
loadDb();
function persist(){ if(!store.set(dataKey(led), [...db.values()])) toast('ذاكرة الجهاز مليانة، وما انحفظت آخر حركة'); }
function put(list){
  for(const r of [].concat(list)){ const o = db.get(r.id); r.u = Math.max(Date.now(), o ? o.u + 1 : 0); db.set(r.id, r); }
  ver++; L = null; persist(); render(); queueSync();
}
function absorb(recs){ db = new Map(mergeRecs([...db.values()], recs).map(r => [r.id, r])); L = null; persist(); render(); }
const all = k => [...db.values()].filter(r => r.k === k && !r.d);
const led$ = () => L || (L = ledger([...db.values()]));
const due = id => led$().due.get(id) || 0;
const person = id => { const p = db.get(id); return p && p.k === 'person' && !p.d ? p : null; };
const shopName = () => { const s = db.get('shop'); return s && !s.d && s.name || ''; };
function people(role, guest){ return all('person').filter(p => p.role === role && !!p.guest === !!guest); }
function findPerson(name, role){ const n = norm(name); return people(role, false).find(p => norm(p.name) === n) || null; }
/* نفس الاسم بالطرفين = شخص واحد، زبون وتاجر */
function twin(p){ return !p || p.guest ? null : findPerson(p.name, p.role === 'cust' ? 'supp' : 'cust'); }
/* أسماء للاقتراح: أصحاب هالطرف، ومعهم اللي بالطرف التاني بس */
function names(role){ return people(role).concat(people(role === 'cust' ? 'supp' : 'cust').filter(p => !twin(p))); }
/* الاسم المكتوب: موجود منستعمله، جديد منفتحله حساب */
function personFor(name, role, out){
  const p = findPerson(name, role);
  if(p) return p.id;
  const n = { id: uid(), k:'person', role, name: name.trim().replace(/\s+/g, ' '), c: Date.now() };
  out.push(n); return n.id;
}
function lastAt(id){ return (led$().rows.get(id) || []).reduce((m, r) => Math.max(m, r.at), 0); }

/* ================= واجهة عامة ================= */
let toastT;
function toast(msg, undo){
  const el = $('#toast'); el.textContent = msg;
  if(undo){ const b = document.createElement('button'); b.textContent = 'تراجع'; b.onclick = () => { el.classList.remove('show'); undo(); }; el.append(b); }
  el.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove('show'), undo ? 6000 : 2400);
}
/* خصم دين من دين: دفعة عند الطرفين برقم واحد، وبيتعدلوا وبينحذفوا سوا */
function pairOf(r){ return r.off ? ['c', 's'].map(x => db.get('of_' + r.off + '_' + x)).filter(Boolean) : [r]; }
function del(id){
  const r = db.get(id); if(!r) return;
  const l = pairOf(r);
  closeSheet(); put(l.map(r => Object.assign({}, r, { d: 1 })));
  toast('انحذف', () => put(l.map(r => Object.assign({}, db.get(r.id), { d: undefined }))));
}
function theme(){
  const dark = set.theme === 'dark' || (set.theme === 'auto' && matchMedia('(prefers-color-scheme: dark)').matches);
  document.documentElement.dataset.theme = dark ? 'dark' : 'light';
}
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', theme);

const VIEWS = { home:['الرئيسية','home'], debts:['الديون','debts'], sales:['المبيعات','sales'], buys:['المشتريات','buys'], prods:['المنتجات','prods'] };
const st = { v:'home', pid:'', q:'', tab:{ debts:'acc', buys:'buys' }, per:'day', bar:null, rec:{ m:'month', b:0 }, supRec:{ m:'all', b:0 } };
function go(v, pid, back){
  st.v = v; st.pid = pid || ''; st.q = '';
  if(!back) history.pushState({ v, pid: st.pid }, '');
  closeSheet(); render(); scrollTo(0, 0);
  if(v === 'chat'){ pullChat(st.pid).then(() => scrollTo(0, document.body.scrollHeight)); scrollTo(0, document.body.scrollHeight); }
}
history.replaceState({ v:'home', pid:'' }, '');
addEventListener('popstate', e => { if($('#sheet').classList.contains('show')){ closeSheet(); history.pushState({ v: st.v, pid: st.pid }, ''); return; } const s = e.state || { v:'home' }; go(s.v, s.pid, true); });

const empty = t => `<div class="empty">${t}</div>`;
const btn = (a, label, v, cls) => `<button class="btn ${cls || ''}" data-a="${a}" data-v="${esc(v || '')}">${label}</button>`;
const seg = (a, opts, cur) => `<div class="seg">${opts.map(([k, t]) => `<button data-a="${a}" data-v="${k}" class="${k === cur ? 'on' : ''}">${t}</button>`).join('')}</div>`;
const searchBox = (ph, scan) => `<div class="srch"><input id="q" type="search" placeholder="${ph}" aria-label="${ph}" value="${esc(st.q)}" autocomplete="off">${scan ? `<button class="ib" data-a="scan" aria-label="مسح باركود">${ICON.scan}</button>` : ''}</div>`;
function row(a, v, t, s, amt, cls, av, sub){
  return `<button class="row" data-a="${a}" data-v="${esc(v)}">${av ? `<span class="av">${av}</span>` : ''}<span class="m"><span class="t">${esc(t)}</span><span class="s">${s}</span></span><span class="e"><b class="${cls || ''}">${amt}</b>${sub ? `<span class="s mut">${sub}</span>` : ''}</span></button>`;
}
const list = rows => rows.length ? `<div class="list">${rows.join('')}</div>` : '';

function render(){
  const v = st.v, sub = v === 'person' || v === 'chat' || v === 'settings';
  if((v === 'person' || v === 'chat') && !person(st.pid)){ st.v = 'home'; st.pid = ''; return render(); }
  const head = v === 'person' ? person(st.pid).name : v === 'chat' ? 'محادثة ' + person(st.pid).name : v === 'settings' ? 'الإعدادات' : v === 'home' ? (shopName() || 'دفتر مصاريفي') : VIEWS[v][0];
  $('#top').innerHTML = (sub ? `<button class="ib" data-a="back" aria-label="رجوع">${ICON.back}</button>` : '') + `<h1>${esc(head)}</h1>` +
    (v === 'person' ? `<button class="btn s" data-a="editPerson" data-v="${st.pid}">تعديل</button>` : '') +
    (sub ? '' : `<button class="ib" data-a="settings" aria-label="الإعدادات">${ICON.gear}</button>`);
  const wait = pendingAll().length;
  $('#nav').innerHTML = Object.entries(VIEWS).map(([k, [t, i]], n) => (n === 3 ? `<button id="mic" class="mic" data-a="voice" aria-label="تسجيل بالصوت"><i>${ICON.mic}</i></button>` : '') + `<button data-a="nav" data-v="${k}" class="${k === v ? 'on' : ''}">${ICON[i]}${t}${k === 'home' && wait ? `<span class="badge">${wait}</span>` : ''}</button>`).join('');
  $('#nav').hidden = v === 'chat'; $('#comp').hidden = v !== 'chat'; $('#fabs').hidden = v === 'chat' || v === 'settings';
  $('#fab').style.visibility = v === 'home' || v === 'person' ? 'hidden' : '';
  if(!(v === 'settings' && document.activeElement && document.activeElement.closest('#main') && document.activeElement.tagName === 'INPUT')){
    const a = document.activeElement, keep = a && a.id === 'q' ? [a.selectionStart, a.selectionEnd] : null;
    if(a && a.classList.contains('pr') && a.closest('#main')) return;      // عم يعدّل سعر: ما منمسح الخانة من تحت إيده
    $('#main').innerHTML = PAGES[v]();
    if(keep){ const q = $('#q'); if(q){ q.focus(); try{ q.setSelectionRange(...keep); }catch(e){} } }
    if(v === 'settings') drawSync();
  }
}

/* ================= الصفحات ================= */
const dayStart = (ts, back) => { const d = new Date(ts); return new Date(d.getFullYear(), d.getMonth(), d.getDate() - (back || 0)).getTime(); };
const sum = (l, f) => l.reduce((s, r) => s + f(r), 0);
const saleLeft = r => r.a - (r.paid || 0);
/* سجل بفترات: يوم، أسبوع (٧ أيام آخرها اليوم)، أو شهر. b = كم فترة لورا */
function period(R){
  const n = new Date(), day = b => new Date(n.getFullYear(), n.getMonth(), n.getDate() - b).getTime(), dm = t => { const d = new Date(t); return d.getDate() + ' ' + MONTHS[d.getMonth()]; };
  if(R.m === 'all') return { from: 0, to: Infinity, t:'' };
  if(R.m === 'day') return { from: day(R.b), to: day(R.b - 1), t: fmtDay(day(R.b)) };
  if(R.m === 'week') return { from: day(R.b * 7 + 6), to: day(R.b * 7 - 1), t: R.b ? dm(day(R.b * 7 + 6)) + ' – ' + dm(day(R.b * 7)) : 'آخر أسبوع' };
  const s = new Date(n.getFullYear(), n.getMonth() - R.b, 1); return { from: s.getTime(), to: new Date(s.getFullYear(), s.getMonth() + 1, 1).getTime(), t: MONTHS[s.getMonth()] + (s.getFullYear() !== n.getFullYear() ? ' ' + s.getFullYear() : '') };
}
const PERIODS = [['day','يومي'],['week','أسبوعي'],['month','شهري']];
const periodBar = (k, R, opts) => seg('recMode', opts.map(([m, t]) => [k + ',' + m, t]), k + ',' + R.m) + (R.m === 'all' ? '' : `<div class="per"><button class="ib" data-a="recStep" data-v="${k},1" aria-label="الفترة اللي قبل">${ICON.back}</button><b>${period(R).t}</b><button class="ib" data-a="recStep" data-v="${k},-1" aria-label="الفترة اللي بعد" ${R.b ? '' : 'disabled'}>${ICON.next}</button></div>`);
const PAGES = {
  home(){
    const now = Date.now(), t0 = dayStart(now), sales = all('sale'), today = sales.filter(r => r.at >= t0);
    const cash = sum(today, r => r.paid || 0), got = sum(all('pay').filter(r => r.at >= t0 && !r.off), r => r.a);
    let owed = 0, owe = 0, cn = 0, sn = 0;
    for(const p of all('person')){ const d = due(p.id); if(d <= 0) continue; if(p.role === 'cust'){ owed += d; cn++; } else { owe += d; sn++; } }
    const top = people('cust').filter(p => due(p.id) > 0).sort((a, b) => due(b.id) - due(a.id)).slice(0, 5);
    const pend = pendingAll(), n = [...db.values()].filter(r => !r.d && r.k !== 'shop').length;
    const days = [6,5,4,3,2,1,0].map(b => { const s = dayStart(now, b), e = dayStart(now, b - 1); return { s, v: sum(sales.filter(r => r.at >= s && r.at < e), r => r.a) }; });
    const max = Math.max(1, ...days.map(d => d.v)), on = st.bar == null ? 6 : st.bar;
    const m0 = new Date(new Date().getFullYear(), new Date().getMonth(), 1).getTime(), best = new Map();
    for(const s of sales) if(s.at >= m0) for(const l of s.lines || []) if(l.n){ const b = best.get(l.n) || [0, 0]; b[0] += l.q; b[1] += l.q * l.p; best.set(l.n, b); }
    const bests = [...best].sort((a, b) => b[1][1] - a[1][1]).slice(0, 5);
    return `<section class="hero"><div>مبيعات اليوم</div><div class="big">${money(sum(today, r => r.a))}</div>
      <div class="sub"><span>كاش ${money(cash)}</span><span>عالدين ${money(sum(today, saleLeft))}</span>${got ? `<span>دفعات وصلت ${money(got)}</span>` : ''}</div></section>
    <div class="two"><button class="stat" data-a="nav" data-v="debts"><span class="l">إلنا عند الناس (${cn})</span><b class="in">${money(owed)}</b></button>
      <button class="stat" data-a="creditors"><span class="l">علينا للدائنين (${sn})</span><b class="out">${money(owe)}</b></button></div>
    <div class="acts"><button data-a="newSale">${ICON.sales}بيع</button><button data-a="newDebt">${ICON.debts}دين</button><button data-a="newPay">${ICON.plus}دفعة</button><button data-a="newBuy">${ICON.buys}شراء</button></div>
    ${!n ? `<div class="card"><h2>أهلاً فيك</h2><p class="hint">ابدا بأول دين أو بيعة من الأزرار فوق، أو اضغط المايك واحكي: «سجّل دين باسم محمد 2000 ليرة قيمة كيلو رز».</p><div class="btns">${btn('login', 'عندي حساب من قبل')}</div></div>` : ''}
    ${n > 3 && !led.phone ? `<div class="note">دفترك محفوظ على هالجهاز بس. اربطه برقمك حتى ما يضيع إذا تغيّر الجوال.<div class="btns">${btn('register', 'اربطه برقمي', '', 'p s')}</div></div>` : ''}
    ${pend.length ? `<div class="day">طلبات بدها موافقتك</div>` + list(pend.map(({ p, m }) => row('chat', p.id, p.name, REQ[m.b.t] + ' · ' + fmtAt(m.at), m.b.t === 'pay' ? money(msgAmount(m.b)) : 'شوف', 'in', ICON.chat))) : ''}
    ${sales.length ? `<div class="card"><h2>مبيعات آخر ٧ أيام</h2><p class="hint" id="barInfo">${fmtDay(days[on].s)}: <b>${money(days[on].v)}</b></p>
      <div class="bars">${days.map((d, i) => `<button data-a="bar" data-v="${i}" class="${i === on ? 'on' : ''}" aria-label="${DAYS[new Date(d.s).getDay()]} ${fmt(d.v)} ليرة"><i style="height:${Math.round(d.v / max * 100)}px"></i>${DAYS[new Date(d.s).getDay()].replace('ال', '')}</button>`).join('')}</div></div>` : ''}
    ${top.length ? `<div class="day">أكتر ناس عليهم</div>` + list(top.map(p => row('person', p.id, p.name, 'آخر حركة ' + fmtDay(lastAt(p.id)), money(due(p.id)), 'out', esc(p.name[0])))) : ''}
    ${bests.length ? `<div class="day">الأكتر مبيعاً هالشهر</div><div class="list">${bests.map(([n, b]) => `<div class="row"><span class="m"><span class="t">${esc(n)}</span><span class="s">${fmt(b[0])} قطعة</span></span><span class="e"><b>${money(b[1])}</b></span></div>`).join('')}</div>` : ''}`;
  },
  debts(){
    const g = st.tab.debts === 'guest', P = people('cust', g), q = norm(st.q);
    const only = g || !q ? [] : people('supp').filter(p => !twin(p) && norm(p.name).includes(q));      // تاجر بس: بيطلع بالبحث
    const hit = P.concat(only).filter(p => !q || norm(p.name).includes(q)).sort((a, b) => (due(b.id) > 0) - (due(a.id) > 0) || lastAt(b.id) - lastAt(a.id));
    const total = sum(P, p => Math.max(0, due(p.id)));
    return seg('tabDebts', [['acc','حسابات جارية'],['guest','عابرين']], st.tab.debts) + searchBox('ابحث بالاسم') +
      `<div class="day"><span>${g ? 'دين العابرين' : 'مجموع الديون'}</span><span class="out">${money(total)}</span></div>` +
      (hit.length ? g ? `<div class="list">${hit.slice(0, 200).map(p => { const r = (led$().rows.get(p.id) || []).find(r => r.k === 'debt'), d = due(p.id);
        return `<div class="row"><button class="m" style="text-align:start" data-a="person" data-v="${p.id}"><span class="t">${esc(p.name)}</span><span class="s">${esc(r && r.note ? r.note + ' · ' : '')}${lastAt(p.id) ? fmtAt(lastAt(p.id)) : ''}</span></button>
        <span class="e"><b class="${d > 0 ? 'out' : 'in'}">${d > 0 ? money(d) : 'مسدّد'}</b></span>${d > 0 ? btn('guestPaid', 'دفع', p.id, 'g s') : ''}</div>`; }).join('')}</div>`
        : list(hit.slice(0, 200).map(p => { const d = due(p.id), w = unread(p.id), t = twin(p), o = t ? due(t.id) : 0; if(p.role === 'supp') return row('person', p.id, p.name, 'تاجر، اشترينا منه', d ? money(Math.abs(d)) : 'مسدّد', '', esc(p.name[0]), d > 0 ? 'علينا إلو' : ''); return row('person', p.id, p.name, o > 0 ? 'علينا إلو ' + fmt(o) + ' · الصافي ' + (d === o ? 'صفر' : fmt(Math.abs(d - o)) + (d > o ? ' عليه' : ' إلو')) : lastAt(p.id) ? 'آخر حركة ' + fmtAt(lastAt(p.id)) : 'ما في حركات', d ? money(Math.abs(d)) : 'مسدّد', d > 0 ? 'out' : 'in', esc(p.name[0]), w ? `<span class="badge">${w}</span>` : d < 0 ? 'إلو معنا' : ''); }))
      : empty(st.q ? 'ما في حدا بهالاسم.' : g ? 'هون دين الناس اللي ما إلهم حساب جاري. اضغط + وسجّل وصف بيذكّرك فيهم.' : 'اضغط + وسجّل أول دين. الاسم الجديد بينفتحله حساب لحاله.'));
  },
  person(){
    const p = person(st.pid), t = twin(p), C = p.role === 'cust' ? p : t, U = p.role === 'supp' ? p : t, d = due(p.id), cust = p.role === 'cust', S = statement(led$().rows.get(p.id) || []).reverse(), w = C ? unread(C.id) : 0;
    const word = d === 0 ? 'الحساب مسدّد' : cust ? (d > 0 ? 'باقي عليه' : 'إلو معنا') : (d > 0 ? 'باقي إلو عنا' : 'إلنا معه');
    const pays = r => r.k === 'pay' || r.k === 'spay', took = sum(S, x => pays(x.r) ? 0 : x.r.a), gave = sum(S, x => pays(x.r) ? x.r.a : x.r.paid || 0);
    const Pd = period(st.supRec), V = cust ? S : S.filter(x => x.r.at >= Pd.from && x.r.at < Pd.to);
    const on = t ? due(C.id) : 0, us = t ? due(U.id) : 0, net = Math.round((on - us) * 100) / 100;
    const links = C && !C.guest ? `<div class="btns">${btn('chat', ICON.chat + 'محادثة' + (w ? ` <span class="badge">${w}</span>` : ''), C.id)}${btn('linkSheet', ICON.link + 'رابط العميل', C.id)}</div>` : '';
    return (t ? `<section class="hero"><div>${net > 0 ? 'الصافي، باقي عليه إلنا' : net < 0 ? 'الصافي، باقي علينا إلو' : 'الصافي، خالصين'}</div><div class="big">${money(Math.abs(net))}</div></section>
    <div class="two">${[[C, 'عليه إلنا', 'هو اشترى منا', on, 'in'], [U, 'علينا إلو', 'نحن اشترينا منه', us, 'out']].map(([x, l, s, v, c]) => `<button class="stat ${x.id === p.id ? 'sel' : ''}" data-a="side" data-v="${x.id}"><span class="l">${l}</span><b class="${c}">${v < 0 ? 'زيادة ' : ''}${money(Math.abs(v))}</b><span class="l">${s}</span></button>`).join('')}</div>
    ${on > 0 && us > 0 ? `<div class="btns">${btn('offset', 'خصم دين من دين', p.id, 'p')}</div>` : ''}
    <div class="btns">${cust ? btn('newDebt', '+ دين عليه', p.id, 'd') + btn('newPay', '+ دفعلنا', p.id, 'g') : btn('newBuy', '+ شراء منه', p.id, 'd') + btn('newSpay', '+ دفعناله', p.id, 'g')}</div>${links}` : `<section class="hero"><div>${word}</div><div class="big">${money(Math.abs(d))}</div><div class="sub"><span>${cust ? 'تديّن' : 'اشترينا'} ${money(took)}</span><span>${cust ? 'دفع' : 'دفعناله'} ${money(gave)}</span></div></section>
    <div class="btns">${cust ? btn('newDebt', '+ دين', p.id, 'd') + btn('newPay', '+ دفعة', p.id, 'g') : btn('newBuy', '+ شراء', p.id, 'd') + btn('newSpay', '+ دفعناله', p.id, 'g')}</div>${p.guest ? `<div class="btns">${btn('toAccount', 'حوّله لحساب جاري', p.id)}</div>` : links + `<div class="btns">${cust ? btn('newBuy', 'اشترينا منه', p.id) : btn('newDebt', 'هو تديّن منا', p.id)}</div>`}`) + `
    ${cust ? `<div class="day">${t ? 'هو اشترى منا' : 'الحركات'}</div>` : periodBar('supRec', st.supRec, [['all','الكل'], ...PERIODS]) + (st.supRec.m === 'all' ? '' : `<div class="day"><span>اشترينا ${fmt(sum(V, x => pays(x.r) ? 0 : x.r.a))}</span><span>دفعنا ${fmt(sum(V, x => pays(x.r) ? x.r.a : x.r.paid || 0))}</span></div>`)}` + (V.length ? list(V.slice(0, 300).map(({ r, delta, bal }) => row('edit', r.id, title(r), fmtAt(r.at) + (r.k === 'sale' ? ' · فاتورة ' + fmt(r.a) + (r.paid ? '، دفع منها ' + fmt(r.paid) : '') : r.k === 'buy' && r.paid ? ' · من أصل ' + fmt(r.a) : ''), !delta ? 'مدفوعة' : (delta < 0 ? 'دفعة ' : '') + money(Math.abs(delta)), delta > 0 ? 'out' : 'in', '', 'الباقي ' + fmt(bal)))) : empty(S.length ? 'ما في حركات بهالفترة.' : 'ما في حركات بعد.'));
  },
  sales(){
    const now = Date.now(), from = { day: dayStart(now), yes: dayStart(now, 1), week: dayStart(now, 6), month: new Date(new Date().getFullYear(), new Date().getMonth(), 1).getTime(), all: 0 }[st.per], to = st.per === 'yes' ? dayStart(now) : Infinity;
    const S = all('sale').filter(r => r.at >= from && r.at < to).sort((a, b) => b.at - a.at);
    let day = '', h = '', open = false;
    for(const r of S.slice(0, 300)){
      const d = fmtDay(r.at);
      if(d !== day){ h += (open ? '</div>' : '') + `<div class="day"><span>${d}</span><span>${money(sum(S.filter(x => sameDay(x.at, r.at)), x => x.a))}</span></div><div class="list">`; day = d; open = true; }
      const p = r.pid && person(r.pid);
      h += row('edit', r.id, title(r), fmtTime(r.at) + (p ? ' · ' + esc(p.name) : ''), money(r.a), '', '', saleLeft(r) > 0 ? 'دين ' + fmt(saleLeft(r)) : 'كاش');
    }
    return `<div class="chips">${[['day','اليوم'],['yes','مبارح'],['week','٧ أيام'],['month','هالشهر'],['all','الكل']].map(([k, t]) => `<button class="chip ${k === st.per ? 'on' : ''}" data-a="per" data-v="${k}">${t}</button>`).join('')}</div>
    <section class="hero"><div>${fmt(S.length)} فاتورة</div><div class="big">${money(sum(S, r => r.a))}</div><div class="sub"><span>كاش ${money(sum(S, r => r.paid || 0))}</span><span>عالدين ${money(sum(S, saleLeft))}</span></div></section>
    <div class="btns">${btn('newSale', ICON.plus + 'بيع جديد', '', 'p')}${btn('scanSale', ICON.scan + 'بيع بالباركود')}</div>` + (h ? h + '</div>' : empty('ما في مبيعات بهالفترة.'));
  },
  buys(){
    const q = norm(st.q), tab = st.tab.buys;
    let h = seg('tabBuys', [['buys','المشتريات'],['supp','ديون المشتريات']], tab) + searchBox(tab === 'supp' ? 'ابحث باسم الدائن' : 'ابحث بالبضاعة أو الاسم');
    if(tab === 'supp'){
      const P = people('supp').filter(p => !q || norm(p.name).includes(q)).sort((a, b) => due(b.id) - due(a.id));
      h += `<div class="day"><span>باقي علينا</span><span class="out">${money(sum(people('supp'), p => Math.max(0, due(p.id))))}</span></div>` +
        (P.length ? list(P.slice(0, 200).map(p => { const R = led$().rows.get(p.id) || [], lp = R.filter(r => r.k === 'spay' && !r.off || r.k === 'buy' && r.paid).sort((a, b) => b.at - a.at)[0], d = due(p.id);
          return row('person', p.id, p.name, lp ? 'آخر دفعة ' + fmt(lp.k === 'buy' ? lp.paid : lp.a) + ' · ' + fmtDay(lp.at) : 'ما دفعناله لسا', d ? money(Math.abs(d)) : 'مسدّد', d > 0 ? 'out' : 'in', esc(p.name[0]), twin(p) && due(twin(p).id) > 0 ? 'عليه إلنا ' + fmt(due(twin(p).id)) : d > 0 ? 'باقي إلو' : ''); })) : empty('لما تشتري بالدين، بيطلع هون مين إلو عنا وقديش باقي إلو.'));
      return h;
    }
    const B = all('buy').map(r => ({ r, p: r.pid && person(r.pid) })).filter(({ r, p }) => !q || norm(r.note || '').includes(q) || p && norm(p.name).includes(q)).sort((a, b) => b.r.at - a.r.at);
    /* البحث بيدوّر بكل السجل، وبلا بحث منعرض الفترة المختارة */
    const Pd = period(st.rec), Bp = q ? B : B.filter(({ r }) => r.at >= Pd.from && r.at < Pd.to), tot = sum(Bp, x => x.r.a), paid = sum(Bp, x => x.r.paid || 0);
    return h + (q ? '' : periodBar('rec', st.rec, PERIODS)) + `<section class="hero"><div>${fmt(Bp.length)} عملية شراء</div><div class="big">${money(tot)}</div><div class="sub"><span>دفعنا ${money(paid)}</span><span>دين ${money(tot - paid)}</span></div></section>` +
      (Bp.length ? list(Bp.slice(0, 300).map(({ r, p }) => row('edit', r.id, title(r), (p ? esc(p.name) + ' · ' : '') + fmtAt(r.at), money(r.a), '', '', saleLeft(r) > 0 ? (r.paid ? 'دفعنا ' + fmt(r.paid) : 'دين') : 'مدفوعة'))) : empty(B.length ? 'ما في مشتريات بهالفترة. ارجع لورا بالسهم.' : 'اضغط + وسجّل شو اشتريت، ممن، وقديش دفعت.'));
  },
  prods(){
    const q = norm(st.q), A = all('prod'), P = A.filter(p => !q || norm(p.name).includes(q) || (p.code || '').includes(q)).sort((a, b) => a.name.localeCompare(b.name, 'ar'));
    return searchBox('ابحث بالاسم أو الباركود', true) + (P.length ? `<div class="day"><span>${fmt(P.length)} منتج</span><span>اضغط السعر وعدّله</span></div><div class="list">${P.slice(0, 120).map(p =>
      `<div class="row"><button class="m" style="text-align:start" data-a="edit" data-v="${p.id}"><span class="t">${esc(p.name)}</span><span class="s"><bdi>${esc(p.code || 'بلا باركود')}</bdi></span></button><input class="pr" inputmode="decimal" enterkeyhint="done" data-price="${p.id}" value="${p.price ? fmt(p.price) : ''}" placeholder="السعر" aria-label="سعر ${esc(p.name)}"></div>`).join('')}</div>${P.length > 120 ? `<p class="hint" style="margin-top:8px">طالع أول ١٢٠ منتج. ابحث لتلاقي الباقي.</p>` : ''}`
      : empty(st.q ? 'ما في منتج بهالاسم.' : 'امسح باركود أول منتج بالكاميرا أو بجهاز القارئ، أو اضغط +.'));
  },
  chat(){
    const p = person(st.pid), c = chatOf(p);
    if(!p.lon) return `<div class="card"><h2>العميل لسا ما معه رابط</h2><p class="hint">ابعتله رابطه الخاص. بيفتحه من جواله بلا تسجيل، وبيقدر يحكي معك، يسجّل دفعة، ويطلب كشف حساب، وما بيتسجّل شي بلا موافقتك.</p><div class="btns">${btn('linkSheet', ICON.link + 'رابط العميل', p.id, 'p')}</div></div>`;
    const T = threadState(c.msgs);
    c.read = c.seq; saveChats();
    return (c.msgs.length ? c.msgs.map(m => bubble(m, T, p)).join('') : empty('ما في رسائل بعد. اللي بتكتبه هون بيوصل للعميل على رابطه.')) + (c.err ? `<p class="err">${c.err}</p>` : '');
  },
  settings(){
    const ios = /iPhone|iPad/.test(navigator.userAgent), inst = navigator.standalone || matchMedia('(display-mode: standalone)').matches;
    return `<div class="card"><h2>اسم المحل</h2><p class="hint">بيطلع للعميل على رابطه.</p><div class="srch"><input id="shopIn" value="${esc(shopName())}" placeholder="مثلاً: ميزان" maxlength="40">${btn('saveShop', 'حفظ')}</div></div>
    <div class="card"><h2>الحساب والأجهزة</h2><p class="hint" id="syncTxt"></p>
      ${led.phone ? `<p style="margin-top:6px">الرقم: <bdi>+${esc(led.phone)}</bdi></p><div class="btns">${btn('device', 'ربط جهاز تاني')}${btn('password', 'تغيير كلمة السر')}</div><div class="btns">${btn('logout', 'خروج من هالجهاز')}</div>`
        : `<div class="btns">${btn('register', 'اربط الدفتر برقمي', '', 'p')}${btn('login', 'عندي حساب')}</div><div class="btns">${btn('device', 'ربط جهاز تاني بباركود')}</div>`}</div>
    <div class="card"><h2>المظهر</h2>${seg('theme', [['light','فاتح'],['auto','تلقائي'],['dark','غامق']], set.theme)}</div>
    <div class="card"><h2>نسخة احتياطية</h2><p class="hint">الاستيراد بيضيف الناقص وما بيمحي شي.</p><div class="btns">${btn('export', 'تنزيل نسخة')}${btn('import', 'استيراد')}</div><input type="file" id="file" accept=".json,application/json" hidden></div>
    ${inst ? '' : `<div class="card"><h2>تثبيت كتطبيق</h2><p class="hint">${ios ? 'من Safari: زر المشاركة، وبعدها «إضافة إلى الشاشة الرئيسية». اربط الدفتر برقمك أول، لأن التطبيق المثبّت عالآيفون بيبدا فاضي وبدّه دخول.' : 'من قائمة المتصفح اختار «تثبيت التطبيق» أو «إضافة إلى الشاشة الرئيسية».'}</p>${installEvt ? `<div class="btns">${btn('install', 'تثبيت', '', 'p')}</div>` : ''}</div>`}
    <p class="hint" style="text-align:center;margin:18px 0">دفتر مصاريفي · نسخة 1.5</p>`;
  }
};
let installEvt = null;
addEventListener('beforeinstallprompt', e => { e.preventDefault(); installEvt = e; });

/* ================= النماذج ================= */
let form = null;
function openSheet(html){ $('#toast').classList.remove('show'); $('#sheetIn').innerHTML = html; $('#sheet').classList.add('show'); $('#bd').classList.add('show'); $('#sheet').scrollTop = 0; document.body.style.overflow = 'hidden'; }
function closeSheet(){ stopVoice(); form = null; cart = null; $('#sheet').classList.remove('show'); $('#bd').classList.remove('show'); document.body.style.overflow = ''; if(document.activeElement) document.activeElement.blur(); }
const sheetHead = t => `<div class="sh"><h2>${esc(t)}</h2><button class="ib" data-a="close" aria-label="إغلاق">${ICON.x}</button></div>`;
const dtLocal = ts => { const d = new Date(ts); return new Date(ts - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16); };
/* fields: {k,l,type:text|amt|person|at|seg,v,ph,role,opts,when} */
function openForm(o){
  form = o; o.vals = {}; o.at0 = null;
  openSheet(sheetHead(o.t) + (o.lead || '') + `<form id="form">` + o.fields.map(f => {
    o.vals[f.k] = f.v == null ? '' : f.v;
    if(f.type === 'seg') return `<div class="f" data-f="${f.k}"><span>${f.l}</span><div class="seg" style="margin:0">${f.opts.map(([k, t]) => `<button type="button" data-seg="${f.k}" data-v="${k}" class="${k === f.v ? 'on' : ''}">${t}</button>`).join('')}</div></div>`;
    const at = f.type === 'at'; if(at){ o.at0 = [dtLocal(f.v), f.v]; }
    return `<label class="f" data-f="${f.k}"><span>${f.l}</span>${f.scan ? '<span class="inl">' : ''}<input name="${f.k}" data-t="${f.type || 'text'}" ${f.type === 'amt' ? 'inputmode="decimal" class="amt"' : at ? 'type="datetime-local"' : f.mode ? `inputmode="${f.mode}"` : ''} value="${esc(at ? o.at0[0] : f.type === 'amt' ? (f.v ? fmt(f.v) : '') : f.v || '')}" placeholder="${esc(f.ph || '')}" autocomplete="off" maxlength="${f.max || 120}">${f.scan ? `<button type="button" class="btn" data-a="scan">${ICON.scan}مسح</button></span>` : ''}${f.type === 'person' ? '<div class="chips w" data-sug></div>' : ''}</label>`;
  }).join('') + `<div class="err" id="fErr"></div><div class="btns">${o.del ? btn('del', 'حذف', o.del, 'd') : ''}<button class="btn p" style="flex:2">${o.go || 'حفظ'}</button></div></form>`);
  $$('#form button[data-a]').forEach(b => { b.type = 'button'; });
  formState();
  const f = o.focus && $(`#form [name=${o.focus}]`) || $$('#form input').find(i => !i.value && i.offsetParent !== null);
  if(f) f.focus();
}
function formState(){
  if(!form || !$('#form')) return;
  $$('#form input[name]').forEach(i => { form.vals[i.name] = i.value; });
  for(const f of form.fields){
    if(f.when) $(`#form [data-f=${f.k}]`).hidden = !f.when(form.vals);
    if(f.type === 'person'){
      const n = norm(form.vals[f.k]), P = names(f.role), same = P.find(p => norm(p.name) === n), exact = !!same;
      const hits = P.filter(p => !n || norm(p.name) !== n && (norm(p.name).includes(n) || norm(p.name).split(' ').some(w => n.split(' ').some(m => near(w, m))))).sort((a, b) => lastAt(b.id) - lastAt(a.id)).slice(0, 6);
      $(`#form [data-f=${f.k}] [data-sug]`).innerHTML = hits.map(p => `<button type="button" class="chip b" data-pick="${esc(p.name)}">${esc(p.name)}</button>`).join('') + (n && (!exact || same.role !== f.role) ? `<span class="hint" style="align-self:center">${!exact ? 'اسم جديد، بينفتحله حساب' : f.role === 'supp' ? 'هو زبون عندك، وبيصير زبون وتاجر' : 'هو تاجر عندك، وبيصير زبون وتاجر'}</span>` : '');
    }
  }
}
function formAt(){ return !form.at0 || form.vals.at === form.at0[0] || !form.vals.at ? (form.at0 ? form.at0[1] : Date.now()) : new Date(form.vals.at).getTime() || form.at0[1]; }
document.addEventListener('submit', e => {
  e.preventDefault();
  if(e.target.id === 'compForm') return void sendText();
  if(e.target.id !== 'form' || !form) return;
  formState();
  const err = form.save(form.vals);
  if(typeof err === 'string') $('#fErr').textContent = err;
});
/* خانات المبالغ: فواصل الآلاف وهو عم يكتب */
function prettyAmt(i){ const v = latin(i.value).replace(/[^\d.]/g, ''); if(i.selectionStart !== i.value.length) return; const [a, b] = v.split('.'); i.value = a.replace(/\B(?=(\d{3})+(?!\d))/g, ',') + (b !== undefined ? '.' + b.slice(0, 2) : ''); }
document.addEventListener('input', e => {
  const i = e.target;
  if(i.dataset.t === 'amt' || i.classList.contains('pr')) prettyAmt(i);
  if(i.id === 'q'){ st.q = i.value; render(); }
  else if(i.closest('#form')) formState();
  else if(cart && i.closest('#sheet')) cartInput(i);
});
document.addEventListener('change', e => {
  const i = e.target;
  if(i.dataset.price){ const p = db.get(i.dataset.price), v = num(i.value); if(!v){ i.value = p.price ? fmt(p.price) : ''; return; }
    if(v !== p.price){ i.blur(); put(Object.assign({}, p, { price: v })); toast('سعر ' + p.name + ' صار ' + fmt(v), () => put(Object.assign({}, db.get(p.id), { price: p.price }))); } }
  if(i.id === 'file' && i.files[0]) importFile(i.files[0]);
});
document.addEventListener('keydown', e => { if(e.key === 'Enter' && e.target.dataset && e.target.dataset.price) e.target.blur(); if(e.key === 'Escape' && $('#sheet').classList.contains('show')) closeSheet(); });

const nameOf = pid => { const p = pid && person(pid); return p ? p.name : ''; };
const F = {
  name: (role, v, l, opt) => ({ k:'name', l: l || 'الاسم', type:'person', role, v, opt, ph:'اكتب الاسم', max: 60 }),
  amt: (v, l) => ({ k:'a', l: l || 'المبلغ (ليرة)', type:'amt', v, ph:'0', max: 18 }),
  note: (v, ph) => ({ k:'note', l:'البيان', v, ph: ph || 'اختياري' }),
  at: v => ({ k:'at', l:'التاريخ والساعة', type:'at', v: v || Date.now() })
};
/* دين / دفعة عميل / دفعة لدائن: نفس الشكل */
const SIMPLE = { debt:{ role:'cust', t:'دين جديد', e:'تعديل الدين', ph:'مثلاً: كيلو رز، باقي حساب' }, pay:{ role:'cust', t:'دفعة وصلت', e:'تعديل الدفعة' }, spay:{ role:'supp', t:'دفعنا لدائن', e:'تعديل الدفعة' } };
function simpleForm(k, r, pre){
  const S = SIMPLE[k], P = r ? person(r.pid) : pre && pre.pid && person(pre.pid), fixed = P && (P.guest || r || pre && pre.lock); pre = pre || {};
  openForm({ t: (r ? S.e : S.t) + (fixed ? ': ' + P.name : ''), del: r && r.id,
    fields: [...(fixed ? [] : [F.name(S.role, P ? P.name : pre.name)]), F.amt(r ? r.a : pre.a), F.note(r ? r.note : pre.note, S.ph), F.at(r && r.at)],
    save(v){
      const a = num(v.a), out = [];
      if(!fixed && !v.name.trim()) return 'اكتب الاسم';
      if(!a) return 'اكتب المبلغ';
      const pid = fixed ? P.id : personFor(v.name, S.role, out), at = formAt();
      out.push(Object.assign({}, r || { id: uid(), k, pid }, { a, note: v.note.trim(), at }));
      closeSheet(); saveHere(out); toast(r ? 'تعدّل' : k === 'debt' ? 'انكتب الدين على ' + nameOf(pid) + '. الباقي ' + fmt(due(pid)) : 'انسجلت الدفعة. الباقي ' + fmt(due(pid)));
    } });
}
function guestForm(pre){
  pre = pre || {};
  openForm({ t:'دين لعابر', fields: [{ k:'name', l:'اسم أو وصف', ph:'مثلاً: أبو سيارة بيضا', v: pre.name, max: 60 }, F.amt(pre.a), F.note(pre.note, 'مثلاً: خبز وجبنة'), F.at()],
    save(v){ const a = num(v.a), at = formAt(); if(!a) return 'اكتب المبلغ';
      const p = { id: uid(), k:'person', role:'cust', guest: true, name: v.name.trim() || 'عابر', c: Date.now() };
      closeSheet(); put([p, { id: uid(), k:'debt', pid: p.id, a, note: v.note.trim(), at }]); toast('انكتب الدين'); } });
}
function buyForm(r, pre){
  pre = pre || {}; const p = r ? person(r.pid) : person(pre.pid);
  openForm({ t: r ? 'تعديل الشراء' : 'شراء جديد', del: r && r.id,
    fields: [F.name('supp', p ? p.name : pre.name, 'ممن اشتريت'), F.note(r ? r.note : pre.note, 'شو اشتريت؟'), F.amt(r ? r.a : pre.a, 'قيمة البضاعة (ليرة)'),
      { k:'how', l:'الدفع', type:'seg', v: r ? (r.paid >= r.a ? 'full' : r.paid ? 'part' : 'debt') : pre.how || 'full', opts:[['full','دفعت كامل'],['part','دفعت جزء'],['debt','كله دين']] },
      { k:'paid', l:'قديش دفعت', type:'amt', v: r ? (r.paid < r.a ? r.paid : 0) : pre.paid, ph:'0', max: 18, when: v => v.how === 'part' }, F.at(r && r.at)],
    save(v){
      const a = num(v.a), paid = v.how === 'full' ? a : v.how === 'part' ? num(v.paid) : 0, out = [];
      if(!a) return 'اكتب قيمة البضاعة';
      if(v.how !== 'full' && !v.name.trim()) return 'اكتب اسم اللي اشتريت منه، حتى نعرف لمين باقي';
      if(v.how === 'part' && (!paid || paid >= a)) return 'المدفوع لازم يكون أقل من القيمة';
      const pid = v.name.trim() ? personFor(v.name, 'supp', out) : '', at = formAt();
      out.push(Object.assign({}, r || { id: uid(), k:'buy' }, { pid, a, paid, note: v.note.trim(), at }));
      closeSheet(); saveHere(out); toast('انحفظ الشراء' + (a > paid ? '. باقي إلو ' + fmt(due(pid)) : ''));
    } });
}
const code = s => latin(s).trim().replace(/\s/g, '').slice(0, 64), sameCode = (a, b) => !!a && a.replace(/^0+/, '') === b.replace(/^0+/, '');
const byCode = c => all('prod').find(p => sameCode(p.code || '', c)) || null;
function prodForm(p, pre, done){
  pre = pre || {};
  openForm({ t: p ? 'تعديل منتج' : 'منتج جديد', del: p && p.id, focus: p ? 'a' : 'name', prod: true,
    fields: [{ k:'name', l:'اسم المنتج', v: p ? p.name : pre.name, max: 80 }, F.amt(p ? p.price : pre.price, 'السعر (ليرة)'), { k:'code', l:'الباركود', v: p ? p.code : pre.code, ph:'امسحه أو اكتبه', scan: true, max: 64 }],
    save(v){
      const name = v.name.trim(), price = num(v.a), c = code(v.code), o = c && byCode(c);
      if(!name) return 'اكتب اسم المنتج'; if(!price) return 'اكتب السعر';
      if(o && (!p || o.id !== p.id)) return 'هالباركود مسجّل لمنتج «' + o.name + '»';
      const r = Object.assign({}, p || { id: uid(), k:'prod' }, { name, price, code: c });
      closeSheet(); put(r); toast('انحفظ ' + name); if(done) done(r);
    } });
}
/* بعد الحفظ من صفحة شخص: منعرض الطرف اللي انكتبت عليه الحركة */
function saveHere(out){
  put(out); if(st.v !== 'person') return;
  const r = out.filter(r => r.pid).pop(), q = r && person(r.pid), p = person(st.pid);
  if(q && p && q.id !== p.id && norm(q.name) === norm(p.name)){ st.pid = q.id; history.replaceState({ v:'person', pid: q.id }, ''); render(); }
}
function sidePre(v, role){ const p = v && person(v), q = p && (p.role === role ? p : twin(p)); return !p ? null : q ? { pid: q.id, lock: true } : { name: p.name }; }
function offsetForm(p, r){
  const t = twin(p), C = p.role === 'cust' ? p : t, U = p.role === 'supp' ? p : t, max = t ? Math.min(due(C.id), due(U.id)) + (r ? r.a : 0) : r.a;
  openForm({ t:'خصم دين من دين: ' + p.name, go: r ? 'حفظ' : 'خصم', del: r && r.id,
    lead: t ? `<p class="hint">عليه إلنا ${fmt(due(C.id))}، وعلينا إلو ${fmt(due(U.id))}. المبلغ بينزل من الطرفين سوا.</p>` : '',
    fields: [F.amt(r ? r.a : max), F.note(r ? r.note : 'خصم دين من دين'), F.at(r && r.at)],
    save(v){
      const a = num(v.a), at = formAt(), note = v.note.trim() || 'خصم دين من دين'; if(!a) return 'اكتب المبلغ'; if(a > max) return 'أكبر مبلغ بينخصم ' + fmt(max);
      const off = r ? r.off : uid(), out = r ? pairOf(r).map(x => Object.assign({}, x, { a, note, at })) : [{ id:'of_' + off + '_c', k:'pay', pid: C.id, off, a, note, at }, { id:'of_' + off + '_s', k:'spay', pid: U.id, off, a, note, at }];
      closeSheet(); put(out); toast(r ? 'تعدّل' : 'انخصم ' + fmt(a) + ' من الطرفين', r ? null : () => put(out.map(x => Object.assign({}, db.get(x.id), { d: 1 }))));
    } });
}
function editPerson(p){
  const t = twin(p);
  openForm({ lead: t ? `<p class="hint">تغيير الاسم بيصير عالطرفين. الحذف بيمحي طرف «${p.role === 'cust' ? 'هو اشترى منا' : 'نحن اشترينا منه'}» بس.</p>` : '', t:'تعديل الاسم', del: p.id, fields: [{ k:'name', l:'الاسم', v: p.name, max: 60 }],
    save(v){ const n = v.name.trim(); if(!n) return 'اكتب الاسم'; const o = findPerson(n, p.role); if(!p.guest && o && o.id !== p.id) return 'في حساب تاني بنفس الاسم'; if(t && norm(n) !== norm(p.name) && findPerson(n, t.role)) return 'في حساب تاني بنفس الاسم'; closeSheet(); put([p, t].filter(Boolean).map(x => Object.assign({}, x, { name: n }))); } });
}
function edit(id){
  const r = db.get(id); if(!r || r.d) return;
  if(r.k === 'prod') prodForm(r); else if(r.k === 'sale') openCart(r); else if(r.k === 'buy') buyForm(r); else if(r.off) offsetForm(person(r.pid), r); else simpleForm(r.k, r);
}

/* ================= فاتورة البيع ================= */
let cart = null;
function openCart(r, pre){
  closeSheet();
  const c = r ? { rec: r, lines: r.lines && r.lines.length ? r.lines.map(l => ({ ...l })) : [{ n: r.note || 'بيع', p: r.a, q: 1 }], mode: saleLeft(r) > 0 ? 'debt' : 'cash', name: nameOf(r.pid), paid: saleLeft(r) > 0 ? r.paid || 0 : 0, at: r.at }
    : Object.assign({ lines: [], mode:'cash', name:'', paid: 0, at: 0 }, pre);
  openSheet(sheetHead(r ? 'فاتورة ' + fmtAt(r.at) : 'بيع جديد') + `<div class="srch"><input id="cQ" placeholder="اسم منتج، باركود، أو مبلغ" autocomplete="off" enterkeyhint="done"><button class="ib" data-a="scan" aria-label="مسح باركود">${ICON.scan}</button></div>
    <div class="chips" id="cS"></div><div class="list cart" id="cL"></div><div id="cT"></div>`);
  cart = c; drawCart(); if(!r && !c.lines.length && !c.quiet) $('#cQ').focus();
}
function sellCount(){ const m = new Map(); for(const s of all('sale')) for(const l of s.lines || []) if(l.i) m.set(l.i, (m.get(l.i) || 0) + 1); return m; }
function drawSug(){
  const q = $('#cQ').value, n = norm(q), a = num(q), m = sellCount();
  const P = all('prod').filter(p => !n || norm(p.name).includes(n) || sameCode(p.code || '', code(q))).sort((x, y) => (m.get(y.id) || 0) - (m.get(x.id) || 0)).slice(0, 10);
  $('#cS').innerHTML = (a ? `<button class="chip on" data-a="cFree" data-v="${a}">أضف مبلغ ${fmt(a)}</button>` : '') + P.map(p => `<button class="chip b" data-a="cAdd" data-v="${p.id}">${esc(p.name)} · ${fmt(p.price)}</button>`).join('');
}
function drawCart(){
  drawSug();
  $('#cL').hidden = !cart.lines.length;
  $('#cL').innerHTML = cart.lines.map((l, i) => `<div class="row"><span class="m"><span class="t">${esc(l.n)}</span></span><input class="pr" inputmode="decimal" data-c="p" data-i="${i}" value="${l.p ? fmt(l.p) : ''}" aria-label="السعر"><span class="q"><button data-a="cQty" data-v="${i},1" aria-label="زيادة">+</button><input inputmode="decimal" data-c="q" data-i="${i}" value="${fmt(l.q)}" aria-label="الكمية"><button data-a="cQty" data-v="${i},-1" aria-label="نقصان">−</button></span></div>`).join('');
  $('#cT').innerHTML = `<div class="tot"><span>المجموع</span><b id="cSum"></b></div><div class="seg">${[['cash','كاش'],['debt','عالدين']].map(([k, t]) => `<button data-a="cMode" data-v="${k}" class="${k === cart.mode ? 'on' : ''}">${t}</button>`).join('')}</div>
    <div ${cart.mode === 'cash' ? 'hidden' : ''}><label class="f"><span>على مين</span><input data-c="name" value="${esc(cart.name)}" placeholder="اكتب الاسم" autocomplete="off" maxlength="60"><div class="chips w" id="cN"></div></label><label class="f"><span>دفع هلق (اختياري)</span><input data-c="paid" data-t="amt" inputmode="decimal" value="${cart.paid ? fmt(cart.paid) : ''}" placeholder="0" autocomplete="off"></label></div>
    <div class="err" id="cErr"></div><div class="btns">${cart.rec ? btn('del', 'حذف', cart.rec.id, 'd') : ''}<button class="btn p" style="flex:2" data-a="cSave">حفظ البيع</button></div>`;
  cartSums();
}
function cartSums(){
  $('#cSum').innerHTML = money(lineSum(cart.lines));
  const n = norm(cart.name); $('#cN').innerHTML = names('cust').filter(p => !n || norm(p.name) !== n && norm(p.name).includes(n)).sort((a, b) => lastAt(b.id) - lastAt(a.id)).slice(0, 6).map(p => `<button type="button" class="chip b" data-a="cPick" data-v="${esc(p.name)}">${esc(p.name)}</button>`).join('');
}
function cartInput(i){
  if(i.id === 'cQ') return drawSug();
  const k = i.dataset.c; if(!k) return;
  if(k === 'p' || k === 'q') cart.lines[i.dataset.i][k] = num(i.value); else cart[k] = k === 'paid' ? num(i.value) : i.value;
  cartSums();
}
function addLine(l){ const o = l.i && cart.lines.find(x => x.i === l.i); if(o) o.q = Math.round((o.q + 1) * 1000) / 1000; else cart.lines.push(l); $('#cQ').value = ''; drawCart(); }
const prodLine = p => ({ i: p.id, n: p.name, p: p.price, q: 1 });
function saveCart(){
  const err = m => { $('#cErr').textContent = m; }, lines = cart.lines.filter(l => l.q > 0), a = lineSum(lines), out = [], debt = cart.mode === 'debt';
  if(!lines.length || !a) return err('ضيف منتج أو مبلغ أول');
  if(lines.some(l => !l.p)) return err('في منتج بلا سعر');
  if(debt && !cart.name.trim()) return err('اكتب الاسم اللي عليه الدين');
  if(debt && cart.paid >= a) return err('المدفوع قد الفاتورة أو أكتر. اختار كاش');
  const r = cart.rec, pid = debt ? personFor(cart.name, 'cust', out) : '';
  out.push(Object.assign({}, r || { id: uid(), k:'sale' }, { lines, a, paid: debt ? cart.paid : a, pid, at: cart.at || Date.now() }));
  closeSheet(); put(out); toast('انحفظ البيع ' + fmt(a) + (debt ? '. الباقي على ' + nameOf(pid) + ' ' + fmt(due(pid)) : ''));
}
document.addEventListener('keydown', e => {
  if(e.key !== 'Enter' || e.target.id !== 'cQ' || e.defaultPrevented) return;
  const q = e.target.value, p = byCode(code(q)) || all('prod').find(p => norm(p.name) === norm(q)); e.preventDefault();
  if(p) addLine(prodLine(p)); else if(/^\d{8,}$/.test(code(q)) && !/,/.test(q)) onScan(code(q)); else if(num(q)) addLine({ n:'متفرقات', p: num(q), q: 1 }); else { const b = $('#cS button'); if(b) b.click(); }
});

/* ================= الباركود: كاميرا، أو جهاز قارئ (بيكتب متل كيبورد سريع وبيختم بـ Enter) ================= */
let burst = { s:'', t: 0, el: null, val:'' };
addEventListener('keydown', e => {
  if(e.ctrlKey || e.metaKey || e.altKey) return;
  const now = performance.now();
  if(e.key === 'Enter'){
    const b = burst; burst = { s:'', t: 0, el: null, val:'' };
    if(b.s.length < 4 || now - b.t > 100) return;
    e.preventDefault(); e.stopPropagation();
    if(b.el && b.el.name !== 'code'){ b.el.value = b.val; if(b.el.closest('#form')) formState(); if(b.el.id === 'q') st.q = b.val; }
    return onScan(b.s);
  }
  /* e.code بدل e.key: حتى لو الكيبورد عربي، الأرقام والأحرف بتطلع صح */
  const m = /^(?:Digit|Numpad)(\d)$/.exec(e.code) || /^Key([A-Z])$/.exec(e.code), ch = m ? m[1] : e.key.length === 1 && /[\x21-\x7e]/.test(e.key) ? e.key : '';
  if(!ch) return;
  if(now - burst.t > 60 || !burst.s){ const el = e.target.tagName === 'INPUT' ? e.target : null; burst = { s:'', t: now, el, val: el ? el.value : '' }; }
  burst.s += ch; burst.t = now;
}, true);
function onScan(c){
  c = code(c); if(!c) return;
  const p = byCode(c);
  if(cart){
    if(p){ addLine(prodLine(p)); return 'انضاف ' + p.name; }
    const keep = cart; closeScan(); prodForm(null, { code: c }, r => { openCart(keep.rec, Object.assign({}, keep, { quiet: true })); cart.lines = keep.lines; cart.mode = keep.mode; cart.name = keep.name; cart.paid = keep.paid; addLine(prodLine(r)); }); return;
  }
  closeScan();
  if(form && form.prod){
    if(p && p.id !== form.del){ toast('هالباركود مسجّل لمنتج «' + p.name + '»'); if(!form.del && !form.vals.name) prodForm(p); return; }
    $('#form [name=code]').value = c; formState(); const n = $$('#form input').find(i => !i.value); if(n) n.focus(); return;
  }
  if(st.v === 'prods' || !p){ prodForm(p, { code: c }); if(!p) toast('باركود جديد، سجّل اسمه وسعره'); return; }
  openCart(null, { lines: [prodLine(p)] });
}
let cam = null, zx = null;
function loadZx(){
  return zx || (zx = new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'vendor/zxing.js'; s.onload = ok; s.onerror = no; document.head.append(s); }).then(() => {
    ZXingWASM.prepareZXingModule({ overrides: { locateFile: f => '/vendor/' + f } }); return ZXingWASM; }).catch(e => { zx = null; throw e; }));
}
async function openScan(){
  if(cam) return;
  $('#scan').classList.add('show'); $('#scanMsg').textContent = 'لحظة…';
  const me = cam = { on: true };
  try{
    const [s, Z] = await Promise.all([navigator.mediaDevices.getUserMedia({ video:{ facingMode:'environment', width:{ ideal: 1280 } }, audio: false }).then(s => { me.s = s; if(!me.on) s.getTracks().forEach(t => t.stop()); return s; }), loadZx()]);
    if(!me.on) return;
    const v = $('#scanV'), c = document.createElement('canvas'), x = c.getContext('2d', { willReadFrequently: true });
    v.srcObject = s; await v.play(); $('#scanMsg').textContent = 'حط الباركود جوّا الإطار';
    let last = '', lastT = 0;
    while(me.on){
      if(v.videoWidth){
        const k = Math.min(1, 960 / v.videoWidth); c.width = v.videoWidth * k; c.height = v.videoHeight * k; x.drawImage(v, 0, 0, c.width, c.height);
        const hit = (await Z.readBarcodes(x.getImageData(0, 0, c.width, c.height), { maxNumberOfSymbols: 1 })).find(r => r.isValid && r.text);
        if(!me.on) return;
        if(hit && (hit.text !== last || Date.now() - lastT > 2000)){
          last = hit.text; lastT = Date.now(); if(navigator.vibrate) navigator.vibrate(60);
          const msg = onScan(hit.text); if(msg) $('#scanMsg').textContent = msg + ' · كمّل اللي بعده';
        }else if(hit) lastT = Date.now();
      }
      await new Promise(ok => setTimeout(ok, 90));
    }
  }catch(e){ if(!me.on) return; closeScan(); toast(e && e.name === 'NotAllowedError' ? 'اسمح للكاميرا من إعدادات المتصفح' : 'ما قدرنا نفتح الكاميرا. اكتب الباركود بإيدك'); }
}
function closeScan(){ if(cam){ cam.on = false; if(cam.s) cam.s.getTracks().forEach(t => t.stop()); cam = null; } $('#scanV').srcObject = null; $('#scan').classList.remove('show'); }

/* ================= الصوت ================= */
let rec = null;
function stopVoice(){ if(rec){ const r = rec; rec = null; try{ r.abort(); }catch(e){} } }
/* القسم المفتوح بيحدد شو بينكتب. من الرئيسية بينعرف من الكلام نفسه */
const VOICE = {
  home: ['احكي شو بدك تسجّل', ['سجّل دين باسم محمد 2000 ليرة قيمة كيلو رز', 'اشطب من حساب محمد 2000', 'بعت تنين كولا']],
  sales: ['احكي البيعة', ['2 كيلو رز ب 28000 وتنين كولا', 'كولا بالدين باسم محمد', 'خمسة آلاف ليرة']],
  debts: ['احكي الدين أو الدفعة', ['محمد 2000 كيلو رز', 'دفع محمد ألفين']],
  guest: ['احكي دين العابر', ['أبو سيارة بيضا 3000 خبز وجبنة']],
  person: ['احكي الدين أو الدفعة', ['كيلو رز 2000', 'دفع 5000']],
  buys: ['احكي الشراء', ['سكر من أبو أحمد مية ألف', 'رز من أبو أحمد ب 300 ألف، دفعت منها 100 ألف']],
  creditors: ['احكي الدفعة لدائن', ['أبو أحمد 50 ألف', 'اشتريت من أبو أحمد سكر ب 100 ألف دين']],
  supplier: ['احكي الشراء أو الدفعة', ['سكر ورز مية ألف دين', 'دفعت 50 ألف']],
  prods: ['احكي المنتج وسعره', ['كولا 8000', 'عدّل سعر الرز 15000']]
};
function voiceSec(){
  if(st.v === 'person') return person(st.pid).role === 'cust' ? 'person' : 'supplier';
  if(st.v === 'debts') return st.tab.debts === 'guest' ? 'guest' : 'debts';
  if(st.v === 'buys') return st.tab.buys === 'supp' ? 'creditors' : 'buys';
  return VOICE[st.v] ? st.v : 'home';
}
const speechOpt = () => { const sec = voiceSec(); return { sec: sec === 'home' ? '' : sec, prods: all('prod'), fixed: st.v === 'person', twin: st.v === 'person' && !!twin(person(st.pid)) }; };
function voiceSheet(){
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition, [t, ex] = VOICE[voiceSec()];
  closeSheet();
  const can = SR || cloudOk(); openSheet(sheetHead(t) + `<div class="voice">${can ? `<button class="pulse" id="vBtn" data-a="listen" aria-label="تسجيل">${ICON.mic}</button>` : ''}<p id="vMsg" class="hint">${can ? '' : 'هالمتصفح ما بيسمع مباشرة. اضغط بالخانة واستعمل مايك الكيبورد.'}</p></div>
    <input id="vText" placeholder="أو اكتبها هون" autocomplete="off" enterkeyhint="done"><div class="btns">${btn('vGo', 'تابع', '', 'p')}</div>
    <p class="hint" style="margin-top:12px">مثلاً: ${ex.map(x => '«' + x + '»').join('، ')}.</p>`);
  if(can) startVoice();
}
/* المودل الأقوى (Whisper على السيرفر) أول. إذا ما في نت أو خلص الحد اليومي: سمع المتصفح */
let cloudOff = 0;
const cloudOk = () => navigator.onLine && Date.now() > cloudOff && typeof MediaRecorder === 'function' && !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia);
function startVoice(){ return cloudOk() ? record() : window.SpeechRecognition || window.webkitSpeechRecognition ? listen() : void 0; }
async function record(){
  stopVoice();
  const AC = window.AudioContext || window.webkitAudioContext, ac = AC ? new AC() : null;      // لازم ينفتح مع كبسة الإصبع
  const say = t => { const m = $('#vMsg'); if(m) m.textContent = t; }, live = on => { const b = $('#vBtn'); if(b) b.classList.toggle('live', on); };
  let s = null, mr = null, tick = 0, spoke = false, dead = false;
  const free = () => { clearInterval(tick); if(s) s.getTracks().forEach(t => t.stop()); if(ac && ac.state !== 'closed') ac.close().catch(() => {}); live(false); };
  const me = rec = { abort(){ dead = true; free(); if(mr && mr.state !== 'inactive') mr.stop(); }, stopNow(){ if(mr && mr.state === 'recording') mr.stop(); } };
  say('لحظة…');
  try{ s = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true, channelCount: 1 } }); }
  catch(e){ if(dead) return; rec = null; free(); return say(e && e.name === 'NotAllowedError' ? 'اسمح للمايك من إعدادات المتصفح، أو اكتبها.' : 'ما قدرنا نفتح المايك. اكتبها، أو استعمل مايك الكيبورد.'); }
  if(dead) return free();
  const type = ['audio/webm;codecs=opus', 'audio/mp4', 'audio/ogg;codecs=opus'].find(t => MediaRecorder.isTypeSupported(t)), parts = [];
  try{ mr = new MediaRecorder(s, Object.assign({ audioBitsPerSecond: 48000 }, type ? { mimeType: type } : {})); }catch(e){ rec = null; free(); cloudOff = Infinity; return startVoice(); }
  mr.ondataavailable = e => { if(e.data.size) parts.push(e.data); };
  mr.onstop = async () => {
    free(); if(dead) return;
    if(ac && !spoke){ rec = null; return say('ما سمعت شي. اضغط المايك وجرّب'); }
    say('عم حوّل كلامك…'); let text = '', fail = false;
    try{ text = await transcribe(new Blob(parts, { type: mr.mimeType || type })); }catch(e){ fail = true; }
    if(rec !== me) return; rec = null;
    if(fail){ cloudOff = Date.now() + 10 * 60000; return say('ما زبط التحويل هالمرة. اضغط المايك وعيدها، أو اكتبها.'); }
    if(!text) return say('ما فهمت الكلام. اضغط المايك وعيدها');
    applySpeech(text);
  };
  /* بيوقف لحاله بعد سكتة: منقارن الصوت بضجة المكان */
  const t0 = Date.now(); let last = t0, floor = .02, an = null, buf = null;
  if(ac){ try{ await ac.resume(); }catch(e){} an = ac.createAnalyser(); an.fftSize = 1024; buf = new Uint8Array(an.fftSize); ac.createMediaStreamSource(s).connect(an); }
  if(dead) return;
  if(!ac || ac.state !== 'running') spoke = true;
  mr.start(); live(true); say('عم اسمعك… اضغط المايك لما تخلص');
  tick = setInterval(() => {
    const now = Date.now();
    if(an && ac.state === 'running'){
      an.getByteTimeDomainData(buf); let q = 0; for(const v of buf) q += (v - 128) * (v - 128); const lv = Math.sqrt(q / buf.length) / 128;
      floor = lv < floor ? lv * .3 + floor * .7 : Math.min(.05, floor * 1.002);
      if(lv > Math.max(.012, floor * 2.2)){ spoke = true; last = now; }
      if(spoke ? now - last > 1700 : now - t0 > 7000) return me.stopNow();
    }
    if(now - t0 > 25000) me.stopNow();
  }, 80);
}
async function transcribe(blob){
  const id = await tag('room', led.secret);
  for(let i = 0; i < 2; i++){
    const ctl = new AbortController(), t = setTimeout(() => ctl.abort(), 20000); let r;
    try{ r = await fetch('/api/voice/' + id, { method:'POST', cache:'no-store', signal: ctl.signal, headers: { 'Content-Type':'application/octet-stream' }, body: blob }); }finally{ clearTimeout(t); }
    if(r.status === 200) return (await r.json()).text || '';
    if(r.status !== 404 || i) throw new Error('HTTP ' + r.status);
    led.joined = true; store.set('daftar.led', led); await settled();                        // دفتر جديد لسا ما انرفع
  }
}
/* كل الاحتمالات للجملة: الأولى متل ما انسمعت، وبعدها تبديل قطعة وحدة باحتمالها التاني */
function heardTexts(results){
  let segs = [...results].map(x => [...x].map(a => a.transcript.trim()).filter(Boolean)).filter(x => x.length);
  segs = segs.filter((x, i) => !segs[i + 1] || !segs[i + 1][0].startsWith(x[0]));          // متصفحات بتعيد الجملة كاملة مع كل قطعة
  const top = segs.map(x => x[0]);
  return [top.join(' ')].concat(segs.flatMap((x, i) => x.slice(1).map(a => top.map((t, j) => j === i ? a : t).join(' '))));
}
function listen(lang){
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition, ua = navigator.userAgent;
  stopVoice();
  const r = rec = new SR(); let texts = [], failed = false, quiet = 0, cap = 0;
  r.lang = lang || (/iPhone|iPad|Macintosh/.test(ua) ? 'ar-SA' : 'ar-SY'); r.interimResults = true; r.maxAlternatives = 5;
  r.continuous = !/Android/.test(ua);                                                       // أندرويد بيكرر الكلام مع continuous
  const live = on => { const b = $('#vBtn'); if(b) b.classList.toggle('live', on); }, msg = t => { const m = $('#vMsg'); if(m) m.textContent = t; };
  const finish = () => { if(rec !== r) return; clearTimeout(quiet); clearTimeout(cap); rec = null; live(false); if(texts[0]) applySpeech(texts); else if(!failed) msg('ما سمعت شي. اضغط المايك وجرّب'); };
  const stop = () => { if(rec !== r) return; try{ r.stop(); }catch(e){} setTimeout(finish, 1500); };
  r.onresult = e => { if(rec !== r) return; texts = heardTexts(e.results); const i = $('#vText'); if(i) i.value = texts[0] || ''; clearTimeout(quiet); quiet = setTimeout(stop, 1800); };
  r.onerror = e => {
    if(rec !== r) return;
    if(e.error === 'language-not-supported' && r.lang !== 'ar-SA'){ rec = null; return listen('ar-SA'); }
    if(texts[0]) return; failed = true;
    msg(e.error === 'no-speech' ? 'ما سمعت شي. اضغط المايك وجرّب' : e.error === 'network' ? 'السمع بدّه نت. اكتبها، أو استعمل مايك الكيبورد.' : 'المايك مو شغّال هون. اضغط بالخانة واستعمل مايك الكيبورد، أو اكتبها.');
  };
  r.onend = finish; r.stopNow = stop;
  try{ r.start(); live(true); msg('عم اسمعك… اضغط المايك لما تخلص'); cap = setTimeout(stop, 25000); }catch(e){ rec = null; live(false); msg('المايك مو شغّال هون. اكتبها تحت.'); }
}
/* حفظ فوري مع تراجع */
function quickSave(recs, msg, undo){ closeSheet(); saveHere(recs); toast(typeof msg === 'function' ? msg() : msg, undo || (() => put(recs.map(r => Object.assign({}, db.get(r.id), { d: 1 }))))); }
const spoken = () => all('person').concat(['cust', 'supp'].flatMap(role => names(role).filter(p => p.role !== role).map(p => ({ id:'~', name: p.name, role }))));
/* واضح وكامل: بينحفظ دغري ومعه تراجع. ناقص أو اسم جديد: بيفتح النموذج معبّى */
function applySpeech(texts){
  const { x, t: text } = bestSpeech([].concat(texts), spoken(), speechOpt()) || { x: {}, t:'' }, at = Date.now();
  if(!x.type){ stopVoice(); $('#vText').value = text; $('#vMsg').textContent = 'ما فهمت شو بدك تسجّل. قول دين، دفعة، بيع، أو شراء.'; return; }
  /* الطرف المناسب للحركة: إذا الشخص معروف بالطرف التاني بس، منفتحله هالطرف مع أول حركة */
  const role = x.type === 'buy' || x.type === 'spay' ? 'supp' : 'cust', born = [];
  if(st.v === 'person'){ const p = person(st.pid); x.name = p.name; x.pid = p.role === role ? p.id : (twin(p) || { id:'~' }).id; }
  if(x.pid === '~') x.pid = x.amount ? personFor(x.name, role, born) : null;
  const pre = { pid: born.length ? null : x.pid, name: x.name, a: x.amount, note: x.note, lock: st.v === 'person' && !born.length && !!x.pid };
  if(x.type === 'sale'){
    const lines = x.lines, a = x.amount;
    if(a && lines.every(l => l.p) && x.paid < a && (!x.debt || x.pid))
      return quickSave([...(x.debt ? born : []), { id: uid(), k:'sale', lines, a, paid: x.debt ? x.paid : a, pid: x.debt ? x.pid : '', at }], () => 'انحفظ البيع: ' + linesText(lines) + '، ' + fmt(a) + (x.debt ? '، دين على ' + x.name : ''));
    openCart(null, { quiet: true, lines, mode: x.debt ? 'debt' : 'cash', name: x.name, paid: x.paid });
  }else if(x.type === 'buy'){
    const part = x.paid && x.paid < x.amount;
    if(x.amount && x.pid && x.note && (x.debt || part || x.paid === x.amount))
      return quickSave([...born, { id: uid(), k:'buy', pid: x.pid, a: x.amount, paid: x.paid || 0, note: x.note, at }], () => 'انحفظ الشراء من ' + x.name + ' ' + fmt(x.amount) + (x.paid ? '، دفعنا ' + fmt(x.paid) : '، دين'));
    buyForm(null, Object.assign(pre, { how: part ? 'part' : x.debt ? 'debt' : 'full', paid: x.paid }));
  }else if(x.type === 'prod'){
    const p = x.pid && db.get(x.pid);
    if(p && x.amount){ const old = p.price; return quickSave([Object.assign({}, p, { price: x.amount })], 'سعر ' + p.name + ' صار ' + fmt(x.amount), () => put(Object.assign({}, db.get(p.id), { price: old }))); }
    prodForm(p || null, { name: x.name, price: x.amount });
  }else if(x.type === 'guest'){
    if(x.amount && x.name){ const p = { id: uid(), k:'person', role:'cust', guest: true, name: x.name, c: at }; return quickSave([p, { id: uid(), k:'debt', pid: p.id, a: x.amount, note: x.note, at }], 'انكتب على ' + x.name + ' ' + fmt(x.amount)); }
    guestForm(pre);
  }else{
    if(x.amount && x.pid) return quickSave([...born, { id: uid(), k: x.type, pid: x.pid, a: x.amount, note: x.note, at }], () => (x.type === 'debt' ? 'دين على ' + x.name : x.type === 'pay' ? 'دفعة من ' + x.name : 'دفعنا لـ ' + x.name) + ' ' + fmt(x.amount) + '. الباقي ' + fmt(due(x.pid)));
    simpleForm(x.type, null, pre);
  }
  const h = document.createElement('p'); h.className = 'hint'; h.textContent = 'سمعت: «' + text + '». كمّل الناقص واحفظ.'; $('.sheet .sh').after(h);
}

/* ================= المزامنة: جلب، دمج، رفع. السيرفر بيشوف نص مشفّر بس ================= */
const sync = { busy: false, again: false, t: 0, ok: 0, err:'', rev: 0, ver: -1 };
function queueSync(){ clearTimeout(sync.t); sync.t = setTimeout(syncNow, 1200); }
async function syncNow(){
  if(sync.busy){ sync.again = true; return false; }
  if(!db.size && !led.phone && !led.joined) return true;
  const me = led; let done = false; sync.busy = true; drawSync();
  try{
    const id = await tag('room', me.secret), key = await hkdf(me.secret, 'sync'), clean = sync.rev && sync.ver === ver;
    let g = await api('sync/' + id + (clean ? '?since=' + sync.rev : '')), remote = null;
    if(led !== me) return false;
    if(!(g.status === 200 && g.json.same)){
      if(g.status === 200) remote = g.json; else if(g.status !== 404) throw new Error('HTTP ' + g.status);
      for(let i = 0; ; i++){
        const far = remote ? await unseal(key, id, remote.blob) : null;            // ما انفتح = منوقف، وما منرفع فوقه
        if(led !== me) return false;
        const v0 = ver, mine = [...db.values()], m = mergeRecs(mine, far ? far.recs : []);
        if(canonical(m) !== canonical(mine)) absorb(m);
        if(far && canonical(far.recs) === canonical(m)){ sync.rev = remote.rev; sync.ver = v0; break; }
        const p = await api('sync/' + id, { blob: await seal(key, id, { v: 1, recs: m }), baseRev: remote ? remote.rev : null }, 'PUT');
        if(led !== me) return false;
        if(p.status === 200){ sync.rev = p.json.rev; sync.ver = v0; break; }
        if(p.status !== 409 || !p.json.doc || i > 3) throw new Error('HTTP ' + p.status);
        remote = p.json.doc;
      }
    }
    sync.ok = Date.now(); sync.err = ''; done = sync.ver === ver;
  }catch(e){ sync.err = String(e && e.message || e); }
  finally{ sync.busy = false; if(sync.again){ sync.again = false; queueSync(); } drawSync(); }
  if(done) pollLinks().catch(() => {});
  return done;
}
function drawSync(){
  const el = $('#syncTxt'); if(!el) return;
  el.textContent = sync.err ? (navigator.onLine ? 'ما زبطت المزامنة، رح نجرّب لحالنا. بياناتك محفوظة عالجهاز.' : 'بلا نت هلق. كل شي محفوظ عالجهاز وبيترفع لما يرجع النت.') : sync.ok ? 'متزامن، آخر مرة ' + fmtTime(sync.ok) + '. النسخة على السيرفر مشفّرة.' : 'الدفتر بيشتغل بدون نت، وبيتزامن مشفّر لما يكون في نت.';
}
async function settled(){ for(let i = 0; i < 100; i++){ if(!sync.busy && await syncNow()) return true; if(sync.err && !sync.busy) return false; await new Promise(ok => setTimeout(ok, 200)); } return false; }
/* فتح دفتر تاني على هالجهاز. إذا الحالي ما إلو حساب، حركاته بتنضاف عالجديد. إذا إلو حساب، لازم تكون كلها مرفوعة. */
async function enterLedger(secret, phone){
  if(secret === led.secret){ if(phone) led.phone = phone; store.set('daftar.led', led); closeSheet(); render(); return ''; }
  if(led.phone && !await settled()) return 'لازم نت حتى نرفع حركات الحساب الحالي قبل ما نبدّل';
  const old = led, carry = old.phone ? [] : [...db.values()].filter(r => r.k !== 'shop');
  led = { secret, phone: phone || '', joined: true };
  Object.assign(sync, { rev: 0, ver: -1, ok: 0, err:'' }); loadDb();
  for(const r of carry) if(r.lon) r.lon = 0;                                      // روابط العملاء مشتقة من الدفتر القديم
  if(carry.length) absorb(carry);
  store.set('daftar.led', led); persist(); localStorage.removeItem(dataKey(old)); localStorage.removeItem('daftar.chat.' + old.secret.slice(0, 8)); loadChats();
  closeSheet(); go('home'); toast('أهلاً، عم نجيب دفترك…'); ver++;
  if(await settled()) toast('دفترك جاهز'); return '';
}
function normPhone(s){
  let d = latin(s).replace(/\D/g, ''); if(d.startsWith('00')) d = d.slice(2);
  if(/^09\d{8}$/.test(d)) d = '963' + d.slice(1); else if(/^9\d{8}$/.test(d)) d = '963' + d; else if(/^96309\d{8}$/.test(d)) d = '963' + d.slice(4);
  return /^[1-9]\d{7,14}$/.test(d) ? d : '';
}
/* كلمة السر ما بتطلع من الجهاز: منها مفتاح دخول للسيرفر ومفتاح تغليف بيضل هون */
async function acctKeys(phone, pass){
  const pk = await crypto.subtle.importKey('raw', TE.encode(pass.normalize('NFKC')), 'PBKDF2', false, ['deriveBits']);
  const bits = b64u(await crypto.subtle.deriveBits({ name:'PBKDF2', hash:'SHA-256', salt: TE.encode('daftar-acct:' + phone), iterations: 600000 }, pk, 256));
  return { id: await tag('phone', phone), auth: await tag('auth', bits), wrap: await hkdf(bits, 'wrap') };
}
function authForm(mode){
  const pw = mode !== 'login';
  openForm({ t: { login:'دخول', register:'ربط الدفتر برقمك', password:'كلمة سر جديدة' }[mode], go: { login:'دخول', register:'ربط', password:'حفظ' }[mode],
    lead: `<p class="hint">${mode === 'register' ? 'ما في رسالة SMS، فاحفظ كلمة السر. فيك تغيّرها من أي جهاز داخل.' : mode === 'login' && !led.phone && db.size ? 'الحركات المسجلة على هالجهاز بتنضاف على حسابك.' : ''}</p>`,
    fields: [...(mode === 'password' ? [] : [{ k:'phone', l:'رقم الهاتف', ph:'09xxxxxxxx', mode:'tel', max: 20 }]), { k:'pass', l: pw ? 'كلمة السر (٦ أحرف أو أكتر)' : 'كلمة السر' }, ...(pw ? [{ k:'pass2', l:'كلمة السر مرة تانية' }] : [])],
    save(v){
      const phone = mode === 'password' ? led.phone : normPhone(v.phone);
      if(!phone) return 'اكتب رقم الهاتف صح، مثلاً 09xxxxxxxx'; if(!v.pass) return 'اكتب كلمة السر';
      if(pw && v.pass.length < 6) return 'كلمة السر لازم ٦ أحرف عالأقل'; if(pw && v.pass !== v.pass2) return 'كلمتين السر مو متل بعض';
      doAuth(mode, phone, v.pass);
    } });
  $$('#form [name=pass],#form [name=pass2]').forEach(i => { i.type = 'password'; i.autocomplete = pw ? 'new-password' : 'current-password'; });
}
async function doAuth(mode, phone, pass){
  const b = $('#form .btn.p'), err = m => { const e = $('#fErr'); if(e) e.textContent = m; }, txt = b.textContent; b.disabled = true; b.textContent = 'لحظة…'; err('');
  try{
    const k = await acctKeys(phone, pass);
    if(mode === 'login'){
      const r = await api('account/' + k.id, { op:'login', auth: k.auth });
      if(r.status === 429) return err(r.json.minutes ? 'محاولات غلط كتير. جرّب بعد ' + r.json.minutes + ' دقيقة' : 'طلبات كتير، جرّب بعد شوي');
      if(r.status === 401) return err('الرقم أو كلمة السر غلط'); if(r.status !== 200) return err('صار خطأ، جرّب بعد شوي');
      const s = (await unseal(k.wrap, k.id, r.json.wrapped)).s; if(!SECRET_RE.test(s)) return err('صار خطأ، جرّب بعد شوي');
      return err(await enterLedger(s, phone));
    }
    const r = await api('account/' + k.id, { op: mode, auth: k.auth, owner: await tag('owner', led.secret), wrapped: await seal(k.wrap, k.id, { s: led.secret }) });
    if(r.status === 409) return err('هالرقم إلو حساب من قبل. اختار «عندي حساب»'); if(r.status !== 200) return err('ما زبطت، جرّب بعد شوي');
    led.phone = phone; store.set('daftar.led', led); closeSheet(); render(); toast(mode === 'password' ? 'تغيّرت كلمة السر' : 'دفترك مربوط برقمك'); syncNow();
  }catch(e){ err(navigator.onLine ? 'ما قدرنا نوصل للسيرفر، جرّب مرة تانية' : 'هالخطوة بدها نت'); }
  finally{ b.disabled = false; b.textContent = txt; }
}
function qrSvg(text){
  const q = qrcode(0, 'M'); q.addData(text); q.make(); const n = q.getModuleCount(); let d = '';
  for(let r = 0; r < n; r++) for(let c = 0; c < n; c++) if(q.isDark(r, c)) d += `M${c + 3} ${r + 3}h1v1h-1z`;
  return `<div class="qr"><svg viewBox="0 0 ${n + 6} ${n + 6}" shape-rendering="crispEdges" role="img" aria-label="باركود الرابط"><path d="${d}" fill="#000"/></svg></div>`;
}
function exportFile(){
  const a = document.createElement('a'), d = new Date(); a.href = URL.createObjectURL(new Blob([JSON.stringify({ app:'daftar', v: 1, recs: [...db.values()] })], { type:'application/json' }));
  a.download = `daftar-${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}.json`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}
async function importFile(f){
  try{ const j = JSON.parse(await f.text()); if(j.app !== 'daftar') throw 0; const n = db.size; absorb(j.recs); ver++; queueSync(); toast('انضاف ' + fmt(db.size - n) + ' سجل'); }catch(e){ toast('هالملف مو نسخة من دفتر مصاريفي'); }
}

/* ================= رابط العميل والمحادثة ================= */
let chats = {};
const chatKey = () => 'daftar.chat.' + led.secret.slice(0, 8);
function loadChats(){ chats = store.get(chatKey(), {}); } loadChats();
function saveChats(){ store.set(chatKey(), chats); }
function chatOf(p){ const c = chats[p.id]; return c && c.n === (p.ln || 1) ? c : (chats[p.id] = { n: p.ln || 1, seq: 0, read: 0, msgs: [], sig:'' }); }
/* سر الرابط مشتق من سر الدفتر، فكل أجهزة المحل بتعرفه بلا ما ينحفظ */
async function linkOf(p){
  const h = await crypto.subtle.sign('HMAC', await crypto.subtle.importKey('raw', unb64u(led.secret), { name:'HMAC', hash:'SHA-256' }, false, ['sign']), TE.encode('daftar-link:' + p.id + ':' + (p.ln || 1)));
  const c = b64u(h), k = await linkKeys(c); return { c, id: k.id, key: k.key, owner: await tag('lowner', led.secret + c), url: location.origin + '/c#' + c };
}
const hubId = () => tag('hub', led.secret);
const oweTo = p => { const t = twin(p); return t ? due(t.id) : 0; };
async function openLink(p){
  const k = await linkOf(p), info = { shop: shopName() || 'المحل', name: p.name, due: due(p.id), owe: oweTo(p), at: Date.now() };
  const r = await api('link/' + k.id, { op:'open', owner: k.owner, hub: await hubId(), info: await seal(k.key, k.id, info) });
  if(r.status !== 200) throw new Error('HTTP ' + r.status);
  chatOf(p).sig = stable([info.shop, info.name, info.due, info.owe]); saveChats(); return k;
}
async function linkSheet(p){
  openSheet(sheetHead('رابط ' + p.name) + `<div id="lk"><p class="hint">لحظة…</p></div>`);
  try{
    const k = await openLink(p); if(!p.lon) put(Object.assign({}, p, { lon: 1, ln: p.ln || 1 }));
    if(!$('#lk')) return;
    $('#lk').innerHTML = `<p class="hint">خاص بـ${esc(p.name)} وحده. بيشوف رصيده وبيحكي معك، وأي دفعة أو كشف حساب أو مراجعة فاتورة بدها موافقتك.</p>${qrSvg(k.url)}<div class="btns">${btn('share', 'إرسال الرابط', k.url, 'p')}${btn('copy', 'نسخ', k.url)}</div><div class="btns">${btn('revoke', 'إلغاء هالرابط', p.id, 'd')}</div>`;
  }catch(e){ if($('#lk')) $('#lk').innerHTML = `<p class="err">إنشاء الرابط بدّه نت. جرّب بعد شوي.</p>`; }
}
async function revoke(p){
  try{ const k = await linkOf(p), r = await api('link/' + k.id, { op:'close', owner: k.owner }); if(r.status !== 200 && r.status !== 404) throw 0;
    delete chats[p.id]; saveChats(); closeSheet(); put(Object.assign({}, p, { lon: 0, ln: (p.ln || 1) + 1 })); toast('انلغى الرابط، والقديم ما عاد يفتح'); }
  catch(e){ toast('الإلغاء بدّه نت. جرّب بعد شوي'); }
}
async function pullChat(pid){
  const p = person(pid); if(!p || !p.lon) return;
  const c = chatOf(p);
  if(c.job) return c.job;
  const run = (async () => {
    const k = await linkOf(p); let got = false;
    for(;;){
      const r = await api('link/' + k.id, { op:'get', after: c.seq }); if(r.status !== 200) return;
      for(const m of r.json.msgs){ if(m.seq <= c.seq) continue; let b = null; try{ b = await unseal(k.key, k.id, m.blob); }catch(e){} if(b && typeof b === 'object') c.msgs.push({ seq: m.seq, from: m.from, at: m.at, b }); c.seq = m.seq; got = true; }
      if(!r.json.more) break;
    }
    c.msgs = c.msgs.slice(-300);
    if(got){ settlePays(p, c); saveChats(); render(); if(st.v === 'chat' && st.pid === pid) scrollTo(0, document.body.scrollHeight); }
  })().catch(() => {}).finally(() => { Object.defineProperty(c, 'job', { value: null, enumerable: false, configurable: true, writable: true }); });
  Object.defineProperty(c, 'job', { value: run, enumerable: false, configurable: true, writable: true });
  return run;
}
/* دفعة انقبلت (من أي جهاز): بتتسجّل مرة وحدة برقم ثابت */
function settlePays(p, c){
  const T = threadState(c.msgs), out = [];
  for(const m of c.msgs){ const ans = T.res.get(m.seq); if(m.from !== 'c' || m.b.t !== 'pay' || !ans || ans.b.t !== 'ok') continue;
    const id = 'lp_' + p.id + '_' + c.n + '_' + m.seq, a = msgAmount(m.b); if(a && !db.has(id)) out.push({ id, k:'pay', pid: p.id, a, note: String(m.b.x || '').slice(0, 120) || 'دفعة من رابط العميل', at: m.at }); }
  if(out.length) put(out);
}
function pendingAll(){ return all('person').filter(p => p.lon && chats[p.id]).flatMap(p => threadState(chatOf(p).msgs).open.map(m => ({ p, m }))).sort((a, b) => a.m.at - b.m.at); }
function unread(pid){ const p = person(pid); if(!p || !p.lon || !chats[pid]) return 0; const c = chatOf(p); return c.msgs.filter(m => m.from === 'c' && m.seq > c.read).length; }
async function pollLinks(){
  const P = [...db.values()].filter(r => r.k === 'person' && r.lon); if(!P.length) return;
  const h = await api('hub/' + await hubId()), seqs = h.json.links || {};
  for(const p of P){
    if(p.d){ if(Date.now() - p.u > 20000){ const k = await linkOf(p), r = await api('link/' + k.id, { op:'close', owner: k.owner }); if(r.status === 200 || r.status === 404) put(Object.assign({}, p, { lon: 0, ln: (p.ln || 1) + 1 })); } continue; }
    const c = chatOf(p);
    if(c.sig !== stable([shopName() || 'المحل', p.name, due(p.id), oweTo(p)])) await openLink(p).catch(() => {});
    const k = await linkOf(p); if((seqs[k.id] || 0) > c.seq) await pullChat(p.id);
  }
}
async function sendMsg(p, b, nonce){
  const k = await linkOf(p), r = await api('link/' + k.id, { op:'send', owner: k.owner, nonce: nonce || uid(), blob: await seal(k.key, k.id, b) });
  if(r.status !== 200) throw new Error('HTTP ' + r.status);
  await (chatOf(p).job || 0); await pullChat(p.id); scrollTo(0, document.body.scrollHeight);
}
async function sendText(){
  const i = $('#compText'), x = i.value.trim(), p = person(st.pid); if(!x || !p) return;
  if(!p.lon) return toast('أول شي ابعتله الرابط');
  i.value = ''; try{ await sendMsg(p, { t:'msg', x }); }catch(e){ i.value = x; toast('ما انبعتت. تأكد من النت'); }
}
function bubble(m, T, p){
  const b = m.b, me = m.from === 'o', x = v => esc(String(v == null ? '' : v).slice(0, 1500)), when = `<div class="s">${fmtAt(m.at)}</div>`;
  if(me) return `<div class="bub me">${b.t === 'ok' ? (b.stmt ? 'بعتنا كشف الحساب' : b.inv ? 'بعتنا تفاصيل الفاتورة' : 'وافقنا على الدفعة') : b.t === 'no' ? 'ما وافقنا على الطلب' : `<div class="x">${x(b.x)}</div>`}${when}</div>`;
  if(!REQ[b.t]) return `<div class="bub"><div class="x">${x(b.x)}</div>${when}</div>`;
  const ans = T.res.get(m.seq), inv = b.t === 'inv' && db.get(String(b.e));
  const own = inv && !inv.d && inv.pid === p.id;
  return `<div class="bub req"><b>${b.t === 'pay' ? 'دفع ' + money(msgAmount(b)) : REQ[b.t]}</b>${own ? `<div>${esc(title(inv))} · ${fmt(dueOf(inv))} · ${fmtDay(inv.at)}</div>` : b.l ? `<div>${x(b.l)}</div>` : ''}${b.x ? `<div class="x">${x(b.x)}</div>` : ''}${when}
    ${ans ? `<div class="s">${ans.b.t === 'ok' ? 'تمت الموافقة' : 'مرفوض'}</div>` : `<div class="btns">${own ? btn('edit', 'افتحها', inv.id, 's') : ''}${btn('ansOk', b.t === 'pay' ? 'وصلت، سجّلها' : 'موافق، ابعت', m.seq, 'p s')}${btn('ansNo', 'رفض', m.seq, 's')}</div>`}</div>`;
}
const invOf = r => ({ id: r.id, k: r.k, at: r.at, x: title(r), a: r.a, paid: r.paid || 0, lines: (r.lines || []).slice(0, 100).map(l => ({ n: l.n, p: l.p, q: l.q })) });
async function answer(seq, ok, b){
  const p = person(st.pid), c = chatOf(p), m = c.msgs.find(m => m.seq === seq); if(!m) return;
  const out = { t: ok ? 'ok' : 'no', ref: seq };
  if(ok && m.b.t === 'pay' && !msgAmount(m.b)) return toast('المبلغ مو صالح');
  const rowsOf = id => statement(led$().rows.get(id) || []).slice(-150).map(({ r, delta, bal }) => ({ id: r.id, k: r.k, at: r.at, x: title(r).slice(0, 160), d: delta, b: bal })), t = twin(p);
  if(ok && m.b.t === 'stmt') out.stmt = Object.assign({ due: due(p.id), rows: rowsOf(p.id) }, t ? { owe: due(t.id), sup: rowsOf(t.id).slice(-100) } : {});
  if(ok && m.b.t === 'inv'){ const r = db.get(String(m.b.e)); if(!r || r.d || r.pid !== p.id) return toast('هالحركة ما عادت موجودة. جاوبه برسالة'); out.inv = invOf(r); }
  b.disabled = true;
  try{ await sendMsg(p, out, 'ans-' + c.n + '-' + String(seq).padStart(6, '0') + (ok ? '-ok' : '-no')); if(ok && m.b.t === 'pay') toast('انسجلت الدفعة. الباقي ' + fmt(due(p.id))); pollLinks().catch(() => {}); }
  catch(e){ b.disabled = false; toast('ما انبعت الرد. تأكد من النت'); }
}

/* ================= الأزرار ================= */
const ACT = {
  voice: voiceSheet, nav(v){ st.tab = { debts:'acc', buys:'buys' }; go(v); }, back: () => history.back(), settings: () => go('settings'), close: closeSheet, del,
  person: v => go('person', v), chat: v => go('chat', v), edit, creditors(){ st.tab.buys = 'supp'; go('buys'); },
  tabDebts(v){ st.tab.debts = v; st.q = ''; render(); }, tabBuys(v){ st.tab.buys = v; st.q = ''; render(); }, per(v){ st.per = v; render(); }, recMode(v){ const [k, m] = v.split(','); st[k] = { m, b: 0 }; render(); }, recStep(v){ const [k, d] = v.split(','); st[k].b = Math.max(0, st[k].b + +d); render(); }, bar(v){ st.bar = +v; render(); },
  newSale: () => openCart(), scanSale(){ openCart(null, { quiet: true }); openScan(); }, scan: () => openScan(),
  newDebt: v => simpleForm('debt', null, sidePre(v, 'cust')), newPay: v => simpleForm('pay', null, sidePre(v, 'cust')), newSpay: v => simpleForm('spay', null, sidePre(v, 'supp')), newBuy: v => buyForm(null, sidePre(v, 'supp')),
  side(v){ st.pid = v; history.replaceState({ v:'person', pid: v }, ''); render(); }, offset: v => offsetForm(person(v)),
  guestPaid(v){ const r = { id: uid(), k:'pay', pid: v, a: due(v), note:'', at: Date.now() }; if(r.a <= 0) return; put(r); toast('سدّد ' + nameOf(v) + ' ' + fmt(r.a), () => put(Object.assign({}, r, { d: 1 }))); },
  toAccount(v){ const p = person(v); if(findPerson(p.name, 'cust')) return toast('في حساب بنفس الاسم. عدّل الاسم أول'); put(Object.assign({}, p, { guest: false })); toast('صار إلو حساب جاري'); },
  editPerson: v => editPerson(person(v)),
  cAdd: v => addLine(prodLine(db.get(v))), cFree: v => addLine({ n:'متفرقات', p: +v, q: 1 }), cMode(v){ cart.mode = v; drawCart(); }, cPick(v){ cart.name = v; drawCart(); }, cSave: saveCart,
  cQty(v){ const [i, d] = v.split(',').map(Number), l = cart.lines[i]; l.q = Math.round((l.q + d) * 1000) / 1000; if(l.q <= 0) cart.lines.splice(i, 1); drawCart(); },
  listen: () => rec ? rec.stopNow() : startVoice(), vGo(){ const t = $('#vText').value.trim(); if(t) applySpeech(t); },
  theme(v){ set.theme = v; store.set('daftar.set', set); theme(); render(); },
  saveShop(){ const name = $('#shopIn').value.trim(); $('#shopIn').blur(); put(Object.assign({}, db.get('shop') || { id:'shop', k:'shop' }, { name, d: undefined })); toast('انحفظ الاسم'); },
  login: () => authForm('login'), register: () => authForm('register'), password: () => authForm('password'),
  device(){ const u = location.origin + '/#sync=' + led.secret; openSheet(sheetHead('ربط جهاز تاني') + `<p class="hint">امسحه بكاميرا الجهاز التاني. اللي معه هالباركود بيشوف كل الدفتر، فلا تبعته لحدا غريب.</p>${qrSvg(u)}<div class="btns">${btn('copy', 'نسخ الرابط', u)}</div>`); led.joined = true; store.set('daftar.led', led); syncNow(); },
  async logout(_, b){ b.disabled = true; if(!await settled()){ b.disabled = false; return toast('في حركات ما انرفعت لسا. بدها نت قبل الخروج'); }
    localStorage.removeItem(dataKey(led)); localStorage.removeItem(chatKey()); led = { secret: newSecret(), phone:'' }; store.set('daftar.led', led); Object.assign(sync, { rev: 0, ver: -1, ok: 0, err:'' }); loadDb(); loadChats(); go('home'); toast('طلعت من الحساب. دفترك محفوظ على رقمك'); },
  export: exportFile, import: () => $('#file').click(), async install(){ if(installEvt){ installEvt.prompt(); await installEvt.userChoice; installEvt = null; render(); } },
  linkSheet: v => linkSheet(person(v)), revoke: v => revoke(person(v)), ansOk: (v, b) => answer(+v, true, b), ansNo: (v, b) => answer(+v, false, b),
  async copy(v){ try{ await navigator.clipboard.writeText(v); toast('انتسخ الرابط'); }catch(e){ toast('ما قدرنا ننسخ. جرّب «إرسال الرابط»'); } },
  async share(v){ if(navigator.share){ try{ await navigator.share({ text: 'حسابك عند ' + (shopName() || 'المحل') + ': ' + v }); }catch(e){} } else open('https://wa.me/?text=' + encodeURIComponent('حسابك عند ' + (shopName() || 'المحل') + ': ' + v), '_blank', 'noopener'); }
};
document.addEventListener('click', e => {
  const s = e.target.closest('[data-seg]'); if(s){ form.vals[s.dataset.seg] = s.dataset.v; [...s.parentNode.children].forEach(b => b.classList.toggle('on', b === s)); return formState(); }
  const k = e.target.closest('[data-pick]'); if(k){ e.preventDefault(); const i = k.closest('.f').querySelector('input'); i.value = k.dataset.pick; formState(); const n = $$('#form input').find(i => !i.value && i.offsetParent !== null); if(n) n.focus(); return; }
  const b = e.target.closest('[data-a]'); if(b && ACT[b.dataset.a]){ e.preventDefault(); ACT[b.dataset.a](b.dataset.v || '', b); }
});
$('#bd').onclick = closeSheet; $('#scanX').onclick = closeScan;
$('#fab').innerHTML = ICON.plus; $('#compForm button').innerHTML = ICON.send;
$('#fab').onclick = () => ({ debts: () => st.tab.debts === 'guest' ? guestForm() : simpleForm('debt'), sales: () => openCart(), buys: () => buyForm(), prods: () => prodForm() }[st.v] || (() => {}))();

/* ================= آلة حاسبة عائمة: زر بينسحب لوين ما بدك وبيلزق عالطرف ================= */
const cb = $('#cb'), cal = { e:'', done: false, to: null };
cb.innerHTML = ICON.calc;
$('#calc').innerHTML = `<div class="scr"><div class="ex" id="cEx"></div><div class="rs" id="cRs">0</div></div><div class="ks">${['C','⌫','%','÷','7','8','9','×','4','5','6','-','1','2','3','+','000','0','.','='].map(k => `<button data-k="${k}" class="${k === '=' ? 'eq' : /[C⌫%÷×+-]/.test(k) ? 'o' : ''}" aria-label="${{ C:'مسح الكل', '⌫':'مسح رقم', '÷':'تقسيم', '×':'ضرب', '-':'ناقص', '+':'زائد', '=':'يساوي', '%':'بالمية' }[k] || k}">${k === '-' ? '−' : k}</button>`).join('')}</div><div class="ft"><button class="btn p" data-k="use" id="cUse">استعمل الناتج</button><button class="btn" data-k="copy">نسخ</button><button class="btn" data-k="x">إغلاق</button></div>`;
function cbPlace(p, move){ const w = 48; cb.classList.toggle('mv', !!move); cb.classList.toggle('r', !!p.r); cb.style.left = (p.r ? innerWidth - w / 2 - 4 : 4 - w / 2) + 'px'; cb.style.top = Math.min(Math.max(p.y * innerHeight, 64), innerHeight - w - 90) + 'px'; }
let cbPos = store.get('daftar.calc', { r: 0, y: .42 }), drag = null; cbPlace(cbPos);
addEventListener('resize', () => cbPlace(cbPos));
cb.addEventListener('pointerdown', e => { drag = { x: e.clientX, y: e.clientY, l: cb.offsetLeft, t: cb.offsetTop, on: false }; cb.classList.remove('mv'); try{ cb.setPointerCapture(e.pointerId); }catch(x){} });
cb.addEventListener('pointermove', e => { if(!drag) return; const dx = e.clientX - drag.x, dy = e.clientY - drag.y; if(!drag.on && Math.hypot(dx, dy) < 7) return; drag.on = true; cb.classList.add('dr'); cb.style.left = drag.l + dx + 'px'; cb.style.top = drag.t + dy + 'px'; });
const drop = () => { if(drag && drag.on){ cbPos = { r: cb.offsetLeft + 24 > innerWidth / 2 ? 1 : 0, y: cb.offsetTop / innerHeight }; store.set('daftar.calc', cbPos); cbPlace(cbPos, true); cal.skip = Date.now(); } drag = null; cb.classList.remove('dr'); };
cb.addEventListener('pointerup', drop); cb.addEventListener('pointercancel', drop);
cb.addEventListener('click', () => { if(Date.now() - (cal.skip || 0) < 350) return; openCalc($('#calc').hidden); });
/* آخر خانة مبلغ كان واقف عليها: الناتج بينحط فيها */
document.addEventListener('focusin', e => { const i = e.target; if(i.matches && i.matches('[data-t=amt],.pr,#cQ')) cal.to = i; else if(i.tagName === 'INPUT') cal.to = null; });
const calcTo = () => { if(cal.to && cal.to.isConnected && cal.to.offsetParent && getComputedStyle(cal.to).visibility === 'visible') return cal.to; return $('#sheet').classList.contains('show') ? $$('#sheet input[data-t=amt]').find(i => i.offsetParent) || $('#cQ') : null; };
function openCalc(on){ $('#calc').hidden = !on; if(!on) return; const t = calcTo(); if(document.activeElement) document.activeElement.blur(); cal.to = t; if(cal.done) cal.e = ''; cal.done = false; drawCalc(); }
function drawCalc(){
  const v = calc(cal.e), nice = s => s.replace(/\d+(\.\d*)?/g, n => { const [a, b] = n.split('.'); return a.replace(/\B(?=(\d{3})+(?!\d))/g, ',') + (b !== undefined ? '.' + b : ''); }).replace(/-/g, '−');
  $('#cEx').textContent = nice(cal.e); $('#cRs').textContent = v === null ? (cal.e ? '—' : '0') : new Intl.NumberFormat('en-US', { maximumFractionDigits: 6 }).format(v).replace('-', '−'); $('#cUse').hidden = !calcTo();
}
async function calcKey(k){
  const v = calc(cal.e);
  if(k === 'x') return openCalc(false);
  if(k === 'copy'){ if(v !== null) try{ await navigator.clipboard.writeText(String(v)); toast('انتسخ ' + fmt(v)); }catch(e){} return; }
  if(k === 'use'){ const t = calcTo(); if(!t || !(v > 0)) return toast('الناتج لازم يكون أكبر من صفر'); t.value = fmt(v); cal.done = true; openCalc(false); t.dispatchEvent(new Event('input', { bubbles: true })); if(t.dataset.price) t.dispatchEvent(new Event('change', { bubbles: true })); else t.focus(); return; }
  if(k === 'C') cal.e = ''; else if(k === '⌫') cal.e = cal.done ? '' : cal.e.slice(0, -1);
  else if(k === '='){ if(v !== null){ cal.e = String(v); cal.done = true; } return drawCalc(); }
  else if(/[+×÷-]/.test(k)){ if(cal.e || k === '-') cal.e = cal.e.replace(/[+×÷-]+$/, '') + k; if(cal.e === '+' || cal.e === '×' || cal.e === '÷') cal.e = ''; }
  else if(k === '%'){ if(/\d$/.test(cal.e)) cal.e += k; }
  else { if(cal.done) cal.e = ''; if(cal.e.length > 60 || /%$/.test(cal.e) || k === '.' && /\.\d*$/.test(cal.e) || k === '000' && !/\d$/.test(cal.e)) return; cal.e = (cal.e + k).replace(/(^|[+×÷-])0+(?=\d)/, '$1'); }
  cal.done = false; drawCalc();
}
$('#calc').addEventListener('click', e => { const b = e.target.closest('[data-k]'); if(b) calcKey(b.dataset.k); });
addEventListener('keydown', e => { if($('#calc').hidden || /INPUT|TEXTAREA/.test(e.target.tagName) || e.ctrlKey || e.metaKey) return; const k = { Enter:'=', '*':'×', '/':'÷', Backspace:'⌫', Escape:'x', Delete:'C' }[e.key] || e.key; if(/^([\d.+%×÷=⌫xC]|-)$/.test(k)){ e.preventDefault(); e.stopPropagation(); calcKey(k); } });

/* ================= تشغيل ================= */
theme(); render();
const joinSecret = (/^#sync=([A-Za-z0-9_-]{43})$/.exec(location.hash) || [])[1];
if(location.hash) history.replaceState(history.state, '', '/');
if(joinSecret) enterLedger(joinSecret).then(m => { if(m) toast(m); }); else syncNow();
setInterval(() => { if(!document.hidden) syncNow(); }, 15000);
setInterval(() => { if(!document.hidden && st.v === 'chat') pullChat(st.pid); }, 4000);
document.addEventListener('visibilitychange', () => { if(document.hidden) closeScan(); else { syncNow(); if(!$('#sheet').classList.contains('show')) render(); } });
addEventListener('online', syncNow);
addEventListener('storage', e => { if(e.key === dataKey(led) && e.newValue){ db = new Map(mergeRecs([...db.values()], store.get(dataKey(led), [])).map(r => [r.id, r])); L = null; ver++; render(); } if(e.key === 'daftar.led') location.reload(); });
/* نسخة جديدة نزلت: منفتحها دغري، إلا إذا في نموذج مفتوح */
if('serviceWorker' in navigator && navigator.serviceWorker.controller) navigator.serviceWorker.addEventListener('controllerchange', () => { if(!$('#sheet').classList.contains('show') && !sync.busy) location.reload(); });
if('serviceWorker' in navigator) addEventListener('load', () => { navigator.serviceWorker.register('/sw.js').catch(() => {}); setTimeout(() => ['vendor/zxing.js', 'vendor/zxing_reader.wasm'].forEach(u => fetch(u).catch(() => {})), 8000); });
