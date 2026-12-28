/* صفحة العميل: رصيده، محادثة، تسجيل دفعة، طلب كشف حساب، ومراجعة فاتورة. الرابط نفسه هو المفتاح. */
'use strict';
const $ = s => document.querySelector(s), secret = location.hash.slice(1), CK = 'daftar.c.' + secret.slice(0, 8);
let c = { seq: 0, msgs: [], info: null }, state = 'load', K = null, busy = null;
try{ c = Object.assign(c, JSON.parse(localStorage.getItem(CK) || '{}')); }catch(e){}
const x = v => esc(String(v == null ? '' : v).slice(0, 1500));
let tt; function toast(m){ const t = $('#toast'); t.textContent = m; t.classList.add('show'); clearTimeout(tt); tt = setTimeout(() => t.classList.remove('show'), 2600); }
const btn = (a, l, v, k) => `<button class="btn ${k || ''}" data-a="${a}" data-v="${esc(v == null ? '' : v)}">${l}</button>`;
function lastStmt(){ return c.msgs.filter(m => m.from === 'o' && m.b.stmt).pop(); }
function render(){
  $('#comp').hidden = state === 'closed' || state === 'bad';
  if(state === 'closed' || state === 'bad'){ $('#main').innerHTML = `<div class="empty">${state === 'bad' ? 'الرابط ناقص. افتحه متل ما وصلك من المحل.' : 'هالرابط ما عاد شغّال. اطلب رابط جديد من المحل.'}</div>`; return; }
  const i = c.info, T = threadState(c.msgs);
  if(i){ $('#shop').textContent = i.shop; document.title = 'حسابي عند ' + i.shop; }
  $('#main').innerHTML = (i ? `<section class="hero"><div>${x(i.name)}، ${i.due > 0 ? 'باقي عليك' : i.due < 0 ? 'إلك مع المحل' : 'حسابك مسدّد'}</div><div class="big">${money(Math.abs(Number(i.due) || 0))}</div>${i.owe ? `<div class="sub"><span>${i.owe > 0 ? 'إلك عند المحل' : 'زيادة وصلتك من المحل'} ${money(Math.abs(i.owe))}</span><span>الصافي ${money(Math.abs(i.due - i.owe))} ${i.due > i.owe ? 'عليك' : i.due < i.owe ? 'إلك' : ''}</span></div>` : ''}</section>
    <div class="btns">${btn('pay', 'دفعت', '', 'g')}${btn('stmt', 'كشف حساب')}${btn('inv', 'مراجعة فاتورة')}</div>` : `<div class="empty">${state === 'off' ? 'ما في نت. رح نجرّب لحالنا.' : 'لحظة…'}</div>`) +
    c.msgs.map(m => {
      const b = m.b, when = `<div class="s">${fmtAt(m.at)}</div>`;
      if(m.from === 'c'){ const a = T.res.get(m.seq); return `<div class="bub me">${b.t === 'pay' ? `<b>دفعت ${money(msgAmount(b))}</b>` : REQ[b.t] ? `<b>${REQ[b.t]}</b>` : ''}${b.l ? `<div>${x(b.l)}</div>` : ''}${b.x ? `<div class="x">${x(b.x)}</div>` : ''}${REQ[b.t] ? `<div class="s">${a ? a.b.t === 'ok' ? 'وافق المحل' : 'ما وافق المحل' : 'ناطرة موافقة المحل'}</div>` : ''}${when}</div>`; }
      if(b.t === 'ok') return `<div class="bub">${b.stmt ? 'كشف حسابك جاهز' + `<div class="btns">${btn('openStmt', 'افتح الكشف', m.seq, 'p s')}</div>` : b.inv ? 'تفاصيل الفاتورة جاهزة' + `<div class="btns">${btn('openInv', 'افتح الفاتورة', m.seq, 'p s')}</div>` : 'وصلت دفعتك وانسجلت'}${when}</div>`;
      return `<div class="bub">${b.t === 'no' ? 'ما وافقنا على هالطلب' : `<div class="x">${x(b.x)}</div>`}${when}</div>`;
    }).join('');
}
function sheet(t, h){ $('#toast').classList.remove('show'); $('#sheetIn').innerHTML = `<div class="sh"><h2>${t}</h2><button class="ib" data-a="close" aria-label="إغلاق">${ICON.x}</button></div>` + h; $('#sheet').classList.add('show'); $('#bd').classList.add('show'); $('#sheet').scrollTop = 0; }
function close(){ $('#sheet').classList.remove('show'); $('#bd').classList.remove('show'); }
function pull(){ return busy || (busy = (async () => {
  try{
    let got = false; const r0 = c.seq;
    for(;;){
      const r = await api('link/' + K.id, { op:'get', after: c.seq });
      if(r.status === 410 || r.status === 404){ state = 'closed'; localStorage.removeItem(CK); close(); return render(); }
      if(r.status !== 200) throw 0;
      const info = await unseal(K.key, K.id, r.json.info).catch(() => null); if(info && stable(info) !== stable(c.info)){ c.info = info; got = true; }
      for(const m of r.json.msgs){ if(m.seq <= c.seq) continue; const b = await unseal(K.key, K.id, m.blob).catch(() => null); if(b && typeof b === 'object') c.msgs.push({ seq: m.seq, from: m.from, at: m.at, b }); c.seq = m.seq; got = true; }
      if(!r.json.more) break;
    }
    c.msgs = c.msgs.slice(-300); const was = state; state = 'ok';
    if(got || was !== 'ok'){ try{ localStorage.setItem(CK, JSON.stringify(c)); }catch(e){} render(); if(r0 !== c.seq || was === 'load') scrollTo(0, document.body.scrollHeight); }
  }catch(e){ if(state === 'load'){ state = 'off'; render(); } }
})().finally(() => { busy = null; })); }
async function send(b){
  const nonce = newSecret().slice(0, 20), body = { op:'send', nonce, blob: await seal(K.key, K.id, b) };
  for(let i = 0; ; i++){ try{ const r = await api('link/' + K.id, body); if(r.status === 200) break; throw 0; }catch(e){ if(i > 1){ toast('ما انبعتت. تأكد من النت'); return false; } await new Promise(ok => setTimeout(ok, 1000)); } }
  await busy; await pull(); scrollTo(0, document.body.scrollHeight); return true;
}
const stmtTable = (S, pick) => `<table><tr><th>البيان</th><th class="n">المبلغ</th><th class="n">الباقي</th></tr>${S.rows.slice().reverse().map(r => `<tr><td>${x(r.x)}<div class="hint">${fmtAt(r.at)}</div>${pick && (r.k === 'sale' || r.k === 'debt') ? btn('ask', 'راجعها', r.id, 's') : ''}</td><td class="n ${r.d < 0 ? 'in' : 'out'}">${r.d < 0 ? 'دفعة ' : ''}${fmt(Math.abs(r.d))}</td><td class="n">${fmt(r.b)}</td></tr>`).join('')}</table>`;
const waiting = t => threadState(c.msgs).open.some(m => m.b.t === t);
const ACT = {
  close,
  pay(){ sheet('سجّل دفعة', `<p class="hint">سلّم المصاري للمحل، وسجّلها هون. بتنخصم من حسابك بعد ما يوافق المحل.</p><label class="f"><span>المبلغ (ليرة)</span><input id="pA" class="amt" inputmode="decimal" placeholder="0" autocomplete="off" maxlength="18"></label><label class="f"><span>ملاحظة</span><input id="pX" placeholder="اختياري" maxlength="120" autocomplete="off"></label><div class="err" id="pE"></div><div class="btns">${btn('sendPay', 'إرسال للموافقة', '', 'p')}</div>`); $('#pA').focus(); },
  async sendPay(_, b){ const a = num($('#pA').value); if(!a){ $('#pE').textContent = 'اكتب المبلغ'; return; } b.disabled = true; if(await send({ t:'pay', a, x: $('#pX').value.trim() })) close(); else b.disabled = false; },
  async stmt(_, b){ if(waiting('stmt')) return toast('طلبك واصل، ناطر موافقة المحل'); b.disabled = true; if(!await send({ t:'stmt' })) b.disabled = false; },
  inv(){ const s = lastStmt(); if(!s) return toast('اطلب كشف حساب أول، ومنه بتختار الفاتورة'); sheet('أي فاتورة بدك تراجع؟', stmtTable(s.b.stmt, true)); },
  ask(id){ const r = lastStmt().b.stmt.rows.find(r => r.id === id); sheet('مراجعة فاتورة', `<p><b>${x(r.x)}</b><br><span class="hint">${fmtAt(r.at)} · ${fmt(r.d)} ليرة</span></p><label class="f"><span>شو الملاحظة؟</span><input id="iX" placeholder="اختياري" maxlength="300" autocomplete="off"></label><div class="btns">${btn('sendInv', 'إرسال الطلب', id, 'p')}</div>`); },
  async sendInv(id, b){ const r = lastStmt().b.stmt.rows.find(r => r.id === id), n = $('#iX').value.trim(); b.disabled = true; if(await send({ t:'inv', e: id, l: r.x + '، ' + fmtDay(r.at), x: n })) close(); else b.disabled = false; },
  openStmt(v){ const m = c.msgs.find(m => m.seq === +v); sheet('كشف حساب ' + fmtDay(m.at), `<div class="tot"><span>الباقي</span><b>${money(m.b.stmt.due)}</b></div>` + stmtTable(m.b.stmt, false) + (m.b.stmt.sup ? `<div class="tot"><span>إلك عند المحل</span><b>${money(m.b.stmt.owe)}</b></div>` + stmtTable({ rows: m.b.stmt.sup }, false) : '')); },
  openInv(v){ const i = c.msgs.find(m => m.seq === +v).b.inv; sheet('فاتورة ' + fmtDay(i.at), `<p class="hint">${fmtAt(i.at)}</p>` + (i.lines.length ? `<table><tr><th>الصنف</th><th class="n">العدد</th><th class="n">السعر</th><th class="n">المجموع</th></tr>${i.lines.map(l => `<tr><td>${x(l.n)}</td><td class="n">${fmt(l.q)}</td><td class="n">${fmt(l.p)}</td><td class="n">${fmt(l.p * l.q)}</td></tr>`).join('')}</table>` : `<p>${x(i.x)}</p>`) + `<div class="tot"><span>المجموع</span><b>${money(i.a)}</b></div>${i.paid ? `<p class="hint">مدفوع منها ${fmt(i.paid)}</p>` : ''}`); }
};
document.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if(b) ACT[b.dataset.a](b.dataset.v, b); });
document.addEventListener('input', e => { if(e.target.id === 'pA'){ const v = latin(e.target.value).replace(/[^\d.]/g, '').split('.'); e.target.value = v[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',') + (v.length > 1 ? '.' + v[1].slice(0, 2) : ''); } });
$('#compForm').addEventListener('submit', async e => { e.preventDefault(); const i = $('#compText'), t = i.value.trim(); if(!t) return; i.value = ''; if(!await send({ t:'msg', x: t })) i.value = t; });
$('#bd').onclick = close; $('#compForm button').innerHTML = ICON.send;
addEventListener('hashchange', () => location.reload());
(async () => {
  if(!SECRET_RE.test(secret)){ state = 'bad'; return render(); }
  render(); K = await linkKeys(secret); await pull();
  setInterval(() => { if(!document.hidden && state !== 'closed') pull(); }, 5000);
  document.addEventListener('visibilitychange', () => { if(!document.hidden && state !== 'closed') pull(); });
})();
if('serviceWorker' in navigator) navigator.serviceWorker.register('/sw.js').catch(() => {});
