/* خادم محلي للاختبارات: public + خادم المزامنة الحقيقي على تخزين وهمي */
const http = require('http'), fs = require('fs'), os = require('os'), path = require('path');
const PUB = path.join(__dirname, '../public');
module.exports = async function localServer(){
  const f = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'df-')), 'w.mjs');
  fs.copyFileSync(path.join(__dirname, '../sync/worker.js'), f);
  const W = await import(f), rooms = new Map();
  const mk = () => { const m = new Map(), s = { get: async k => m.get(k), put: async (k, v) => { for(const [a, b] of typeof k === 'object' ? Object.entries(k) : [[k, v]]) m.set(a, structuredClone(b)); }, delete: async k => [].concat(k).forEach(x => m.delete(x)), deleteAll: async () => m.clear(),
    list: async ({ prefix, start = '', limit = 1e9 }) => new Map([...m].filter(([k]) => k.startsWith(prefix) && k >= start).sort((a, b) => a[0] < b[0] ? -1 : 1).slice(0, limit)), setAlarm: async () => {}, transaction: fn => fn(s) };
    let lock = Promise.resolve();
    return new W.SyncRoom({ storage: s, blockConcurrencyWhile: fn => (lock = lock.then(fn, fn)) }, env); };
  const env = { AI: { run: async (m, i) => { module.exports.heard = i; return { text: 'تنين كولا' }; } }, ROOM: { getByName: n => { if(!rooms.has(n)) rooms.set(n, mk()); return rooms.get(n); } },
    ASSETS: { fetch: async r => { const u = new URL(r.url).pathname, p = path.join(PUB, u === '/' ? 'index.html' : u === '/c' ? 'c.html' : u);
      if(!fs.existsSync(p)) return new Response('', { status: 404 });
      return new Response(fs.readFileSync(p), { headers: { 'content-type': p.endsWith('.html') ? 'text/html' : p.endsWith('.js') ? 'text/javascript' : p.endsWith('.css') ? 'text/css' : p.endsWith('.svg') ? 'image/svg+xml' : p.endsWith('.wasm') ? 'application/wasm' : 'application/octet-stream' } }); } } };
  const srv = http.createServer(async (q, s) => {
    const ch = []; for await (const c of q) ch.push(c);
    const r = await W.default.fetch(new Request('http://localhost' + q.url, { method: q.method, headers: { 'content-type': 'x' }, body: ch.length ? Buffer.concat(ch) : undefined }), env, {});
    s.writeHead(r.status, Object.fromEntries(r.headers)); s.end(Buffer.from(await r.arrayBuffer()));
  });
  await new Promise(ok => srv.listen(0, ok));
  return { srv, base: 'http://localhost:' + srv.address().port + '/' };
};
