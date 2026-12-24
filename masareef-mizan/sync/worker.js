/* مصاريفي — خادم المزامنة (Cloudflare Pages — وضع _worker.js + Durable Object)
   المبدأ: السيرفر يرى معرّف غرفة مشتق من هاش + نص مشفّر فقط. لا مفتاح، ولا بيانات مقروءة، ولا سجلات محتوى.
   الاختبارات: node --test tests/ */

export const MAX_BLOB = 1500000;                        // حد طول النص المشفّر (محارف base64url)
export const WRITE_LIMIT = 60;                          // كتابة لكل غرفة…
export const WRITE_WINDOW_MS = 60000;                   // …كل دقيقة
export const IDLE_MS = 180 * 24 * 3600 * 1000;          // غرفة بلا كتابة ١٨٠ يوماً تُمحى
export const TOMB_MS = 90 * 24 * 3600 * 1000;           // شاهد «الحذف السحابي» يعيش ٩٠ يوماً
export const IP_LIMIT = 600;                            // طلبات لكل عنوان IP…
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

export class SyncRoom {
  constructor(ctx, env) {
    this.ctx = ctx;
    this.writes = [];
  }

  read() { return this.ctx.storage.get('doc'); }

  async getDoc() {
    const d = await this.read();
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
    if(url.pathname !== '/doc') return J(404, { error: 'not_found' });
    const method = request.method;
    if(method === 'GET') { const r = await this.getDoc(); return J(r.status, r.body); }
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
  if(request.method === 'GET') return room.fetch(ROOM_URL);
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
