/* دفتر مصاريفي — خادم المزامنة ومحادثة الزبون (Cloudflare Pages — وضع _worker.js + Durable Object)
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
    this.env = env;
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

  /* رابط الزبون: محادثة وطلبات مشفّرة بين صاحب المحل والزبون.
     اللي معه الرابط بيقدر يقرا ويبعت كزبون. الكتابة كصاحب محل، وتحديث البطاقة، والإغلاق بدهم owner. */
  async link(b, id) {
    const s = this.ctx.storage, x = await s.get('link');
    const mine = async () => !!x && typeof b.owner === 'string' && x.owner === await sha(b.owner);
    if(b.op === 'open') {
      if(x && !await mine()) return J(403, { error: 'forbidden' });
      if(x && x.closed) return J(410, { error: 'closed' });
      await s.put('link', { owner: await sha(b.owner), hub: b.hub, info: b.info, seq: x ? x.seq : 0, closed: false });
      await s.setAlarm(Date.now() + IDLE_MS);
      return J(200, { ok: true });
    }
    if(!x) return J(404, { error: 'not_found' });
    if(b.op === 'close') {
      if(!await mine()) return J(403, { error: 'forbidden' });
      await s.deleteAll();
      await s.put('link', { owner: x.owner, hub: '', info: '', seq: x.seq, closed: true });
      await s.setAlarm(Date.now() + IDLE_MS);
      return J(200, { ok: true });
    }
    if(x.closed) return J(410, { error: 'closed' });
    if(b.op === 'get') {
      const all = await s.list({ prefix: 'm:', start: 'm:' + String((b.after || 0) + 1).padStart(8, '0'), limit: 60 });
      const msgs = [...all.values()];
      return J(200, { info: x.info, seq: x.seq, msgs, more: msgs.length === 60 });
    }
    const from = b.owner ? 'o' : 'c';
    if(from === 'o' && !await mine()) return J(403, { error: 'forbidden' });
    /* إعادة إرسال نفس الرسالة (نت مقطوع) ما بتكررها، بس بتعيد تنبيه صاحب المحل */
    let seq = await s.get('n:' + b.nonce);
    if(!seq) {
      if(!this._allowWrite()) return J(429, { error: 'rate_limited' });
      seq = x.seq + 1;
      const old = seq - LINK_KEEP, puts = { link: Object.assign({}, x, { seq }), ['n:' + b.nonce]: seq };
      puts['m:' + String(seq).padStart(8, '0')] = { seq, from, at: Date.now(), nonce: b.nonce, blob: b.blob };
      await s.put(puts);
      if(old > 0) {
        const k = 'm:' + String(old).padStart(8, '0'), o = await s.get(k);
        if(o) await s.delete([k, 'n:' + o.nonce]);
      }
      await s.setAlarm(Date.now() + IDLE_MS);
    }
    if(from === 'c') {
      const r = await roomStub(this.env, 'hub:' + x.hub).fetch('https://room.internal/hub', { method: 'POST', body: JSON.stringify({ link: id, seq }) });
      if(!r.ok) return J(500, { error: 'internal' });
    }
    return J(200, { ok: true, seq });
  }

  /* عدّاد التسجيلات الصوتية باليوم. doc: لازم يكون الدفتر موجود على السيرفر */
  async voice(b) {
    const s = this.ctx.storage, day = new Date().toISOString().slice(0, 10), v = await s.get('voice');
    if(b.doc) { const d = await this.read(); if(!d || d.deleted) return J(404, { error: 'not_found' }); }
    const n = v && v.day === day ? v.n : 0;
    if(n >= b.max) return J(429, { error: 'voice_limit' });
    await s.put('voice', { day, n: n + 1 });
    return J(200, { ok: true });
  }

  /* لوحة تنبيه لكل دفتر: آخر رقم رسالة من كل زبون، حتى يسأل الجهاز سؤال واحد بدل ما يسأل عن كل زبون */
  async hub(b) {
    const s = this.ctx.storage;
    if(!b) return J(200, { links: Object.fromEntries([...(await s.list({ prefix: 'l:' }))].map(([k, v]) => [k.slice(2), v])) });
    const k = 'l:' + b.link;
    if(b.seq > (await s.get(k) || 0)) await s.put(k, b.seq);
    await s.setAlarm(Date.now() + IDLE_MS);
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
    if(url.pathname === '/link') return this.ctx.blockConcurrencyWhile(async () => this.link(await request.json(), url.searchParams.get('id')));
    if(url.pathname === '/voice') return this.ctx.blockConcurrencyWhile(async () => this.voice(await request.json()));
    if(url.pathname === '/hub') return request.method === 'POST' ? this.hub(await request.json()) : this.hub(null);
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
    if(!d) {   // رابط زبون أو لوحة تنبيه: كل كتابة بتأجّل المنبّه، فوصوله معناه ما حدا استعمله
      if(!await this.ctx.storage.get('acct')) await this.ctx.storage.deleteAll();
      return;
    }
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

export const LINK_KEEP = 500;                           // آخر رسائل بتضل بكل محادثة
const isStr = (v, n) => typeof v === 'string' && v.length > 0 && v.length <= n;
const LINK_OPS = {
  open: b => isStr(b.owner, 128) && isStr(b.hub, 64) && ID_RE.test(b.hub) && isStr(b.info, 4000),
  get: b => b.after === undefined || (Number.isInteger(b.after) && b.after >= 0 && b.after < 1e8),
  send: b => isStr(b.blob, 90000) && isStr(b.nonce, 40) && /^[A-Za-z0-9_-]{8,40}$/.test(b.nonce) && (b.owner === undefined || isStr(b.owner, 128)),
  close: b => isStr(b.owner, 128),
};
async function handleLink(request, env) {
  const m = new URL(request.url).pathname.match(/^\/api\/(link|hub)\/([^/]+)$/);
  if(!m || !ID_RE.test(m[2])) return J(400, { error: 'bad_id' });
  if(!ipAllowed(request.headers.get('CF-Connecting-IP') || 'unknown')) return J(429, { error: 'rate_limited' }, { 'retry-after': '60' });
  try {
    if(m[1] === 'hub') {
      if(request.method !== 'GET') return J(405, { error: 'method_not_allowed' }, { allow: 'GET' });
      return await roomStub(env, 'hub:' + m[2]).fetch('https://room.internal/hub');
    }
    if(request.method !== 'POST') return J(405, { error: 'method_not_allowed' }, { allow: 'POST' });
    let b;
    try { const t = await request.text(); if(t.length > 100000) return J(413, { error: 'too_large' }); b = JSON.parse(t); } catch (e) { return J(400, { error: 'bad_request' }); }
    if(!b || !Object.hasOwn(LINK_OPS, b.op) || !LINK_OPS[b.op](b)) return J(400, { error: 'bad_request' });
    return await roomStub(env, 'link:' + m[2]).fetch('https://room.internal/link?id=' + m[2], { method: 'POST', body: JSON.stringify(b) });
  } catch (e) { console.error('link error:', (e && e.message) || e); return J(500, { error: 'internal' }); }
}

/* الصوت إلى نص: Whisper على Workers AI. بس لدفتر موجود، وبحد يومي للدفتر وللتطبيق كله (الاستعمال على حساب صاحب التطبيق).
   المقطع ما بينحفظ، ونصه بيرجع للجهاز بس. */
export const VOICE_BYTES = 900000, VOICE_LEDGER = 200, VOICE_TOTAL = 1000;
const VOICE_PROMPT = 'دفتر محل بالليرة السورية: سجّل دين، اشطب من حساب، دفعة، بعت، اشتريت، كيلو رز، ألفين ليرة، خمسة آلاف.';
async function handleVoice(request, env) {
  const m = new URL(request.url).pathname.match(/^\/api\/voice\/([^/]+)$/);
  if(!m || !ID_RE.test(m[1])) return J(400, { error: 'bad_id' });
  if(request.method !== 'POST') return J(405, { error: 'method_not_allowed' }, { allow: 'POST' });
  if(!env.AI) return J(503, { error: 'unavailable' });
  if(!ipAllowed(request.headers.get('CF-Connecting-IP') || 'unknown')) return J(429, { error: 'rate_limited' }, { 'retry-after': '60' });
  if(Number(request.headers.get('content-length')) > VOICE_BYTES) return J(413, { error: 'too_large' });
  try {
    const u = new Uint8Array(await request.arrayBuffer());
    if(u.length > VOICE_BYTES) return J(413, { error: 'too_large' });
    if(u.length < 200) return J(400, { error: 'bad_request' });
    for(const [room, b] of [[m[1], { doc: true, max: VOICE_LEDGER }], ['voice:total', { max: VOICE_TOTAL }]]) {
      const r = await roomStub(env, room).fetch('https://room.internal/voice', { method: 'POST', body: JSON.stringify(b) });
      if(!r.ok) return r;
    }
    let s = ''; for(let i = 0; i < u.length; i += 8192) s += String.fromCharCode(...u.subarray(i, i + 8192));
    const out = await env.AI.run('@cf/openai/whisper-large-v3-turbo', { audio: btoa(s), task: 'transcribe', language: 'ar', vad_filter: true, initial_prompt: VOICE_PROMPT });
    return J(200, { text: String(out && out.text || '').trim().slice(0, 1000) });
  } catch (e) { console.error('voice error:', (e && e.message) || e); return J(502, { error: 'voice_failed' }); }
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
    if(url.pathname.startsWith('/api/link/') || url.pathname.startsWith('/api/hub/')) return handleLink(request, env);
    if(url.pathname.startsWith('/api/voice/')) return handleVoice(request, env);
    if(url.pathname.startsWith('/api/account/')) return handleAccount(request, env);
    if(url.pathname.startsWith('/api/')) {
      return url.pathname.startsWith('/api/sync') ? handleSync(request, env) : J(404, { error: 'not_found' });
    }
    const res = await env.ASSETS.fetch(request);
    const ct = res.headers.get('content-type') || '';
    // مع _worker.js يردّ Pages بصفحة التطبيق لأي مسار مجهول (SPA fallback) — نرجع 404 صريح لكل شيء عدا الجذر.
    if(res.status === 200 && ct.includes('text/html') && url.pathname !== '/' && url.pathname !== '/c') {
      return new Response('404 Not Found', { status: 404, headers: { 'content-type': 'text/plain; charset=utf-8', 'cache-control': 'no-store' } });
    }
    if(res.status === 200 && ct.includes('text/html')) {
      const h = new Headers(res.headers);
      h.set('x-frame-options', 'DENY');
      h.set('referrer-policy', 'no-referrer');
      h.set('x-content-type-options', 'nosniff');
      h.set('content-security-policy', "default-src 'self'; script-src 'self' 'wasm-unsafe-eval'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; media-src 'self' blob:; frame-ancestors 'none'; base-uri 'none'; form-action 'none'");
      return new Response(res.body, { status: res.status, statusText: res.statusText, headers: h });
    }
    return res;
  },
};
