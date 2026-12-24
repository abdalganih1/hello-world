/* مصاريفي — خادم المزامنة (Cloudflare Pages — وضع _worker.js + Durable Object)
   المبدأ: السيرفر يرى معرّف غرفة مشتق من هاش + نص مشفّر فقط. لا مفتاح، ولا بيانات مقروءة، ولا سجلات محتوى.
   الاختبارات: node --test tests/ */

export const MAX_BLOB = 1500000;                        // حد طول النص المشفّر (محارف base64url)
export const WRITE_LIMIT = 60;                          // كتابة لكل غرفة…
export const WRITE_WINDOW_MS = 60000;                   // …كل دقيقة
export const IDLE_MS = 1095 * 24 * 3600 * 1000;         // سجل بلا كتابة ٣ سنين يُمحى
export const LOGIN_TRIES = 8;                           // محاولات كلمة سر غلط…
export const LOGIN_LOCK_MS = 15 * 60000;                // …وبعدها قفل ربع ساعة
export const TOMB_MS = 90 * 24 * 3600 * 1000;           // شاهد «الحذف السحابي» يعيش ٩٠ يوماً
export const IP_LIMIT = 1500;                           // طلبات لكل عنوان IP…
export const IP_WINDOW_MS = 600000;                     // …كل ١٠ دقائق

const ID_RE = /^[A-Za-z0-9_-]{16,64}$/;

const J = (status, body, extra) => new Response(JSON.stringify(body), {
  status,
  headers: Object.assign({
    'content-type': 'application/json; charset=utf-8',
    'cache-control': 'no-store',
    'x-content-type-options': 'nosniff',
  }, extra || {}),
});
const pub = d => ({ rev: d.rev, blob: d.blob || null, deleted: !!d.deleted, updatedAt: d.updatedAt, bytes: d.bytes || 0 });

const sha = async s => Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s))))
  .map(x => x.toString(16).padStart(2, '0')).join('');

export class SyncRoom {
  constructor(ctx, env) {
    this.ctx = ctx;
    this.writes = [];
  }

  /* حساب رقم الهاتف. السيرفر بيخزّن: هاش مفتاح الدخول + مفتاح السجل ملفوف (مشفّر بكلمة السر).
     لا كلمة السر ولا مفتاح السجل بيوصلوا لهون. owner = إثبات إن الجهاز معه مفتاح السجل أصلاً. */
  async account(b) {
    const s = this.ctx.storage, a = await s.get('acct'), now = Date.now();
    if(b.op === 'register') {
      if(a) return J(409, { error: 'exists' });
      await s.put('acct', { auth: await sha(b.auth), owner: await sha(b.owner), wrapped: b.wrapped, fails: 0, until: 0, createdAt: now });
      return J(200, { ok: true });
    }
    if(b.op === 'login') {
      if(!a) return J(401, { error: 'bad_login' });
      if(a.until > now) return J(429, { error: 'locked', minutes: Math.ceil((a.until - now) / 60000) });
      if(a.auth !== await sha(b.auth)) {
        const fails = a.fails + 1, lock = fails >= LOGIN_TRIES;
        await s.put('acct', Object.assign({}, a, { fails: lock ? 0 : fails, until: lock ? now + LOGIN_LOCK_MS : 0 }));
        return J(401, { error: 'bad_login' });
      }
      if(a.fails || a.until) await s.put('acct', Object.assign({}, a, { fails: 0, until: 0 }));
      return J(200, { wrapped: a.wrapped });
    }
    if(!a || a.owner !== await sha(b.owner)) return J(403, { error: 'forbidden' });
    if(b.op === 'password') {
      await s.put('acct', Object.assign({}, a, { auth: await sha(b.auth), wrapped: b.wrapped, fails: 0, until: 0 }));
      return J(200, { ok: true });
    }
    await s.delete('acct');
    return J(200, { ok: true });
  }

  /* صندوق العامل: العامل بيقدر يضيف بس (add) ويقرا التسعيرات (info).
     القراءة والمسح والإغلاق بدهم owner، وهاد مشتق من مفتاح المدير وما بيوصل للعامل. */
  async inbox(b) {
    const s = this.ctx.storage, x = await s.get('box');
    if(b.op === 'open') {
      if(x && x.owner !== await sha(b.owner)) return J(403, { error: 'forbidden' });
      if(x && x.closed) return J(410, { error: 'closed' });
      await s.put('box', { owner: await sha(b.owner), profile: b.profile, closed: false, items: x ? x.items : [] });
      return J(200, { ok: true });
    }
    if(!x) return J(404, { error: 'not_found' });
    if(b.op === 'info') return x.closed ? J(410, { error: 'closed' }) : J(200, { profile: x.profile });
    if(b.op === 'add') {
      if(x.closed) return J(410, { error: 'closed' });
      if(!this._allowWrite()) return J(429, { error: 'rate_limited' });
      const have = new Set(x.items.map(i => i.id)), at = Date.now();
      const fresh = b.items.filter(i => !have.has(i.id) && have.add(i.id)).map(i => ({ id: i.id, blob: i.blob, at }));
      if(x.items.length + fresh.length > INBOX_MAX) return J(507, { error: 'full' });
      if(fresh.length) await s.put('box', Object.assign({}, x, { items: x.items.concat(fresh) }));
      return J(200, { ok: true });
    }
    if(x.owner !== await sha(b.owner)) return J(403, { error: 'forbidden' });
    if(x.closed) return J(410, { error: 'closed' });
    /* نسخة قديمة عند المدير (بلا v:2) بتحسب المصروف دخل، فمنخلي الحركات ناطرة لحد ما تتحدّث */
    if(b.op === 'pull') return J(200, { items: b.v === 2 ? x.items : [] });
    if(b.op === 'ack') { const ids = new Set(b.ids); await s.put('box', Object.assign({}, x, { items: x.items.filter(i => !ids.has(i.id)) })); return J(200, { ok: true }); }
    await s.put('box', { owner: x.owner, profile: '', closed: true, items: [] });
    return J(200, { ok: true });
  }

  read() { return this.ctx.storage.get('doc'); }

  /* since: إذا النسخة ما تغيّرت منرجّع رقمها بس، بلا المحتوى (توفير نت) */
  async getDoc(since) {
    const d = await this.read();
    if(d && !d.deleted && since && since === String(d.rev)) return { status: 200, body: { rev: d.rev, same: true } };
    return d ? { status: 200, body: pub(d) } : { status: 404, body: { error: 'not_found' } };
  }

  _allowWrite() {
    const now = Date.now();
    this.writes = this.writes.filter(t => now - t < WRITE_WINDOW_MS);
    if (this.writes.length >= WRITE_LIMIT) return false;
    this.writes.push(now);
    return true;
  }

  /* كتابة بشرط مراجعة (compare-and-swap): كل غرفة لها رقم مراجعة، وأي جهاز يكتب فوق نسخة قديمة يُرفض بـ409
     ويعود إليه النسخة الحالية لي merge محلياً ثم يعيد المحاولة — فما تنضيع أي عملية. */
  async putDoc(blob, baseRev) {
    if(!this._allowWrite()) return { status: 429, body: { error: 'rate_limited' } };
    if(typeof blob !== 'string' || !blob) return { status: 400, body: { error: 'bad_request' } };
    if(blob.length > MAX_BLOB) return { status: 413, body: { error: 'too_large' } };
    if(!(baseRev === null || baseRev === undefined || (typeof baseRev === 'number' && Number.isInteger(baseRev) && baseRev >= 0))) {
      return { status: 400, body: { error: 'bad_request' } };
    }
    let out = null;
    await this.ctx.storage.transaction(async txn => {
      const d = await txn.get('doc');
      const cur = d ? d.rev : 0;
      if(d && d.deleted) { out = { status: 409, body: { error: 'room_deleted', doc: pub(d) } }; return; }
      const want = (baseRev === null || baseRev === undefined) ? 0 : baseRev;
      if(want !== cur) { out = { status: 409, body: { error: 'conflict', doc: d ? pub(d) : null } }; return; }
      await txn.put('doc', { rev: cur + 1, blob, deleted: false, updatedAt: Date.now(), bytes: blob.length });
    });
    if(out) return out;
    await this.ctx.storage.setAlarm(Date.now() + IDLE_MS);
    const d = await this.read();
    return { status: 200, body: { rev: d.rev, updatedAt: d.updatedAt, bytes: d.bytes } };
  }

  /* «حذف النسخة السحابية»: يترك شاهد حذف بدل محو الغرفة، حتى لا يعيد أي جهاز مربوط رفع البيانات بصمت. */
  async wipeDoc() {
    if(!this._allowWrite()) return { status: 429, body: { error: 'rate_limited' } };
    let out = null;
    await this.ctx.storage.transaction(async txn => {
      const d = await txn.get('doc');
      if(!d) { out = { status: 404, body: { error: 'not_found' } }; return; }
      if(d.deleted) { out = { status: 200, body: { ok: true, rev: d.rev } }; return; }
      await txn.put('doc', { rev: d.rev + 1, blob: null, deleted: true, updatedAt: Date.now(), bytes: 0 });
      out = { status: 200, body: { ok: true, rev: d.rev + 1 } };
    });
    if(out.status === 200) await this.ctx.storage.setAlarm(Date.now() + TOMB_MS);
    return out;
  }

  /* واجهة fetch() الكلاسيكية: الغرفة تُقاد بطلب HTTP مصطنع (‎/doc).
     مناداة الدوال مباشرة (RPC) مرفوضة للغرف العابرة لحدود Workers ما لم ترث DurableObject. */
  async fetch(input, init) {
    const request = input instanceof Request ? input : new Request(input, init);
    const url = new URL(request.url);
    if(url.pathname === '/inbox') return this.ctx.blockConcurrencyWhile(async () => this.inbox(await request.json()));
    if(url.pathname === '/acct') return this.ctx.blockConcurrencyWhile(async () => this.account(await request.json()));
    if(url.pathname !== '/doc') return J(404, { error: 'not_found' });
    const method = request.method;
    if(method === 'GET') { const r = await this.getDoc(url.searchParams.get('since')); return J(r.status, r.body); }
    if(method === 'DELETE') { const r = await this.wipeDoc(); return J(r.status, r.body); }
    if(method === 'PUT') {
      let data = null;
      try { data = JSON.parse((await request.text()) || 'null'); } catch (e) { return J(400, { error: 'bad_request' }); }
      const r = await this.putDoc(data ? data.blob : undefined, data ? data.baseRev : undefined);
      return J(r.status, r.body);
    }
    return J(405, { error: 'method_not_allowed' }, { allow: 'GET, PUT, DELETE' });
  }

  async alarm() {
    const d = await this.read();
    if(!d) return;
    const ttl = d.deleted ? TOMB_MS : IDLE_MS;
    if(Date.now() - d.updatedAt >= ttl) { await this.ctx.storage.deleteAll(); return; }
    await this.ctx.storage.setAlarm(d.updatedAt + ttl);
  }
}

/* معدّل لكل عنوان IP على مستوى الـisolate — حماية إضافية من حلقات التكرار، وليس ضابطاً دقيقاً. */
const ipHits = new Map();
function ipAllowed(ip) {
  const now = Date.now();
  let a = ipHits.get(ip);
  if(!a) {
    if(ipHits.size > 5000) ipHits.clear();
    a = [];
    ipHits.set(ip, a);
  }
  while(a.length && now - a[0] > IP_WINDOW_MS) a.shift();
  if(a.length >= IP_LIMIT) return false;
  a.push(now);
  return true;
}

/* شكلان للربط بغرفة: النطاق الكلاسيكي (idFromKey/get) — أو الـstub المباشر (getByName)،
   وهو ما يمنحه Pages عند ربطه بغرفة معرّفة داخل Worker تاني. */
function roomStub(env, id) {
  const R = env.ROOM;
  if (!R) throw new Error('ROOM binding missing');
  if (typeof R.idFromKey === 'function') return R.get(R.idFromKey(id));
  if (typeof R.getByName === 'function') return R.getByName(id);
  if (typeof R.getById === 'function') return R.getById(id);
  throw new Error('Unsupported ROOM binding');
}

async function handleSyncInner(request, env) {
  const url = new URL(request.url);
  const m = url.pathname.match(/^\/api\/sync\/([^/]+)$/);
  if(!m) return J(404, { error: 'not_found' });
  const id = m[1];
  if(!ID_RE.test(id)) return J(400, { error: 'bad_id' });
  if(request.method !== 'GET' && request.method !== 'PUT' && request.method !== 'DELETE') {
    return J(405, { error: 'method_not_allowed' }, { allow: 'GET, PUT, DELETE' });
  }
  if(!ipAllowed(request.headers.get('CF-Connecting-IP') || 'unknown')) {
    return J(429, { error: 'rate_limited' }, { 'retry-after': '60' });
  }
  const room = roomStub(env, id);
  const ROOM_URL = 'https://room.internal/doc';   // عنوان مصطنع: الغرفة تقرأ المسار فقط
  if(request.method === 'GET') return room.fetch(ROOM_URL + url.search);
  if(request.method === 'DELETE') return room.fetch(ROOM_URL, { method: 'DELETE' });

  let text;
  try { text = await request.text(); } catch (e) { return J(400, { error: 'bad_request' }); }
  if(text.length > MAX_BLOB + 4096) return J(413, { error: 'too_large' });
  let data;
  try { data = JSON.parse(text); } catch (e) { return J(400, { error: 'bad_request' }); }
  if(!data || typeof data !== 'object' || typeof data.blob !== 'string' || !data.blob) return J(400, { error: 'bad_request' });
  if(data.blob.length > MAX_BLOB) return J(413, { error: 'too_large' });
  return room.fetch(ROOM_URL, {
    method: 'PUT',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ blob: data.blob, baseRev: data.baseRev === undefined ? null : data.baseRev }),
  });
}

export const INBOX_MAX = 3000;                          // حركات ناطرة المدير بالصندوق (كل وحدة لحد ٦٠٠ حرف)
const isStr = (v, n) => typeof v === 'string' && v.length > 0 && v.length <= n;
const ITEM_RE = /^[A-Za-z0-9_-]{6,40}$/;
const INBOX_OPS = {
  open: b => isStr(b.owner, 128) && isStr(b.profile, 20000),
  info: () => true,
  add: b => Array.isArray(b.items) && b.items.length > 0 && b.items.length <= 50 && b.items.every(i => i && isStr(i.id, 40) && ITEM_RE.test(i.id) && isStr(i.blob, 600)),
  pull: b => isStr(b.owner, 128),
  ack: b => isStr(b.owner, 128) && Array.isArray(b.ids) && b.ids.length <= INBOX_MAX && b.ids.every(i => isStr(i, 40)),
  close: b => isStr(b.owner, 128),
};
async function handleInbox(request, env) {
  const m = new URL(request.url).pathname.match(/^\/api\/inbox\/([^/]+)$/);
  if(!m || !ID_RE.test(m[1])) return J(400, { error: 'bad_id' });
  if(request.method !== 'POST') return J(405, { error: 'method_not_allowed' }, { allow: 'POST' });
  if(!ipAllowed(request.headers.get('CF-Connecting-IP') || 'unknown')) return J(429, { error: 'rate_limited' }, { 'retry-after': '60' });
  let b;
  try { const t = await request.text(); if(t.length > 200000) return J(413, { error: 'too_large' }); b = JSON.parse(t); } catch (e) { return J(400, { error: 'bad_request' }); }
  if(!b || !Object.hasOwn(INBOX_OPS, b.op) || !INBOX_OPS[b.op](b)) return J(400, { error: 'bad_request' });
  try { return await roomStub(env, 'inbox:' + m[1]).fetch('https://room.internal/inbox', { method: 'POST', body: JSON.stringify(b) }); }
  catch (e) { console.error('inbox error:', (e && e.message) || e); return J(500, { error: 'internal' }); }
}

const ACCT_FIELDS = { register: ['auth','owner','wrapped'], login: ['auth'], password: ['auth','owner','wrapped'], delete: ['owner'] };
async function handleAccount(request, env) {
  const m = new URL(request.url).pathname.match(/^\/api\/account\/([^/]+)$/);
  if(!m || !ID_RE.test(m[1])) return J(400, { error: 'bad_id' });
  if(request.method !== 'POST') return J(405, { error: 'method_not_allowed' }, { allow: 'POST' });
  if(!ipAllowed(request.headers.get('CF-Connecting-IP') || 'unknown')) return J(429, { error: 'rate_limited' }, { 'retry-after': '60' });
  let b;
  try { b = JSON.parse((await request.text()).slice(0, 4096)); } catch (e) { return J(400, { error: 'bad_request' }); }
  const need = b && Object.hasOwn(ACCT_FIELDS, b.op) ? ACCT_FIELDS[b.op] : null;
  if(!need || need.some(k => typeof b[k] !== 'string' || !b[k] || b[k].length > 512)) return J(400, { error: 'bad_request' });
  try { return await roomStub(env, 'acct:' + m[1]).fetch('https://room.internal/acct', { method: 'POST', body: JSON.stringify(b) }); }
  catch (e) { console.error('account error:', (e && e.message) || e); return J(500, { error: 'internal' }); }
}

/* عمود النص: أي خطأ داخلي يُسجَّل فقط، ولا تُكشف تفاصيله للعلن. */
export async function handleSync(request, env) {
  try { return await handleSyncInner(request, env); }
  catch (e) {
    console.error('masareef sync room error:', (e && e.message) || e);
    return J(500, { error: 'internal' });
  }
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    if(url.pathname.startsWith('/api/inbox/')) return handleInbox(request, env);
    if(url.pathname.startsWith('/api/account/')) return handleAccount(request, env);
    if(url.pathname.startsWith('/api/')) {
      return url.pathname.startsWith('/api/sync') ? handleSync(request, env) : J(404, { error: 'not_found' });
    }
    const res = await env.ASSETS.fetch(request);
    const ct = res.headers.get('content-type') || '';
    // مع _worker.js يردّ Pages بصفحة التطبيق لأي مسار مجهول (SPA fallback) — نرجع 404 صريح لكل شيء عدا الجذر.
    if(res.status === 200 && ct.includes('text/html') && url.pathname !== '/') {
      return new Response('404 Not Found', { status: 404, headers: { 'content-type': 'text/plain; charset=utf-8', 'cache-control': 'no-store' } });
    }
    if(res.status === 200 && ct.includes('text/html')) {
      const h = new Headers(res.headers);
      h.set('x-frame-options', 'DENY');
      h.set('referrer-policy', 'no-referrer');
      h.set('x-content-type-options', 'nosniff');
      return new Response(res.body, { status: res.status, statusText: res.statusText, headers: h });
    }
    return res;
  },
};
