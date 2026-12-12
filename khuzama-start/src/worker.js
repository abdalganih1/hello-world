// خزامى · start.khuzama.cc — shared live ribbon-cutting counter.
// One Durable Object ("main") holds the count and pushes every change to all open devices over WebSocket.
import { DurableObject } from "cloudflare:workers";
import { sendPush } from "./webpush.js";

const MAIN_SITE = "https://khuzama.cc";
const json = (d, s = 200) =>
  new Response(JSON.stringify(d), {
    status: s,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" },
  });

export class Launch extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    ctx.blockConcurrencyWhile(async () => {
      this.s = (await ctx.storage.get("s")) || {
        count: 0,
        target: Number(env.DEFAULT_TARGET || 5),
        opened: false,
        openedAt: 0,
        epoch: 1,
      };
      if (this.s.autoPush === undefined) this.s.autoPush = true;
      const sql = ctx.storage.sql;
      sql.exec(`CREATE TABLE IF NOT EXISTS subs (id TEXT PRIMARY KEY, endpoint TEXT NOT NULL, p256dh TEXT NOT NULL, auth TEXT NOT NULL,
                origin TEXT, created INTEGER, last_ok INTEGER)`);
      sql.exec(`CREATE TABLE IF NOT EXISTS campaigns (id INTEGER PRIMARY KEY AUTOINCREMENT, title TEXT, body TEXT, url TEXT, created INTEGER,
                total INTEGER DEFAULT 0, sent INTEGER DEFAULT 0, failed INTEGER DEFAULT 0, removed INTEGER DEFAULT 0, cursor TEXT DEFAULT '', done INTEGER DEFAULT 0)`);
    });
  }

  viewers(exclude) {
    return this.ctx.getWebSockets().filter((w) => w !== exclude).length;
  }
  snap(exclude) {
    return { ...this.s, viewers: this.viewers(exclude), url: MAIN_SITE };
  }
  broadcast(extra = {}, exclude) {
    const m = JSON.stringify({ type: "state", ...this.snap(exclude), ...extra });
    for (const ws of this.ctx.getWebSockets()) {
      if (ws === exclude) continue;
      try { ws.send(m); } catch {}
    }
  }
  async save() { await this.ctx.storage.put("s", this.s); }
  checkOpen() {
    if (!this.s.opened && this.s.count >= this.s.target) {
      this.s.opened = true;
      this.s.openedAt = Date.now();
      return true;
    }
    return false;
  }

  // ---------- web push ----------
  subCount() { return this.ctx.storage.sql.exec("SELECT COUNT(*) AS n FROM subs").one().n; }
  async queuePush(title, body, url) {
    const total = this.subCount();
    const id = this.ctx.storage.sql.exec("INSERT INTO campaigns (title, body, url, created, total) VALUES (?, ?, ?, ?, ?) RETURNING id",
      title, body, url, Date.now(), total).one().id;
    if (!(await this.ctx.storage.getAlarm())) await this.ctx.storage.setAlarm(Date.now() + 50);
    return { id, total };
  }
  async onOpened() {
    if (!this.s.autoPush || this.s.pushedEpoch === this.s.epoch) return;
    this.s.pushedEpoch = this.s.epoch;
    await this.save();
    await this.queuePush("🎉 افتُتح موقع خزامى!", "شكراً لكل من قصّ الشريط. اضغط هنا وادخل موقع جمعية خزامى الخيرية الجديد.", MAIN_SITE);
  }
  async alarm() {
    const sql = this.ctx.storage.sql;
    const c = sql.exec("SELECT * FROM campaigns WHERE done = 0 ORDER BY id LIMIT 1").toArray()[0];
    if (!c) return;
    const BATCH = 40;
    const subs = sql.exec("SELECT * FROM subs WHERE id > ? ORDER BY id LIMIT ?", c.cursor, BATCH).toArray();
    const payload = { title: c.title, body: c.body, url: c.url || MAIN_SITE, tag: "kz-" + c.id };
    const res = await Promise.allSettled(subs.map((sub) => sendPush(sub, payload, this.env)));
    let sent = 0, failed = 0, removed = 0;
    res.forEach((r, i) => {
      const st = r.status === "fulfilled" ? r.value : 0;
      if (st >= 200 && st < 300) { sent++; sql.exec("UPDATE subs SET last_ok = ? WHERE id = ?", Date.now(), subs[i].id); }
      else if (st === 404 || st === 410) { removed++; sql.exec("DELETE FROM subs WHERE id = ?", subs[i].id); }
      else failed++;
    });
    const done = subs.length < BATCH ? 1 : 0;
    sql.exec("UPDATE campaigns SET sent = sent + ?, failed = failed + ?, removed = removed + ?, cursor = ?, done = ? WHERE id = ?",
      sent, failed, removed, subs.length ? subs[subs.length - 1].id : c.cursor, done, c.id);
    const more = !done || sql.exec("SELECT COUNT(*) AS n FROM campaigns WHERE done = 0").one().n > 0;
    if (more) await this.ctx.storage.setAlarm(Date.now() + 100);
  }
  pushStats() {
    const sql = this.ctx.storage.sql;
    return {
      subs: this.subCount(),
      byOrigin: sql.exec("SELECT origin, COUNT(*) AS n FROM subs GROUP BY origin").toArray(),
      campaigns: sql.exec("SELECT id, title, body, url, created, total, sent, failed, removed, done FROM campaigns ORDER BY id DESC LIMIT 10").toArray(),
      autoPush: this.s.autoPush,
    };
  }

  async fetch(req) {
    const url = new URL(req.url);

    if (url.pathname === "/api/push/subscribe" && req.method === "POST") {
      const b = await req.json().catch(() => ({}));
      const sub = b.sub || {};
      const endpoint = String(sub.endpoint || ""), p256dh = String(sub.keys?.p256dh || ""), auth = String(sub.keys?.auth || "");
      if (!/^https:\/\/[^\s]{10,900}$/.test(endpoint) || !/^[A-Za-z0-9_-]{80,100}$/.test(p256dh) || !/^[A-Za-z0-9_-]{16,30}$/.test(auth))
        return json({ ok: false, error: "bad subscription" }, 400);
      const id = [...new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(endpoint)))].map((x) => x.toString(16).padStart(2, "0")).join("").slice(0, 32);
      const origin = String(b.origin || "").slice(0, 60);
      this.ctx.storage.sql.exec(`INSERT INTO subs (id, endpoint, p256dh, auth, origin, created) VALUES (?, ?, ?, ?, ?, ?)
        ON CONFLICT(id) DO UPDATE SET p256dh = excluded.p256dh, auth = excluded.auth, origin = excluded.origin`, id, endpoint, p256dh, auth, origin, Date.now());
      return json({ ok: true });
    }
    if (url.pathname === "/api/push/unsubscribe" && req.method === "POST") {
      const b = await req.json().catch(() => ({}));
      this.ctx.storage.sql.exec("DELETE FROM subs WHERE endpoint = ?", String(b.endpoint || ""));
      return json({ ok: true });
    }

    if (url.pathname === "/ws") {
      if (req.headers.get("Upgrade") !== "websocket") return new Response("expected websocket", { status: 426 });
      const { 0: client, 1: server } = new WebSocketPair();
      this.ctx.acceptWebSocket(server);
      this.broadcast({}, null);
      server.send(JSON.stringify({ type: "state", ...this.snap() }));
      return new Response(null, { status: 101, webSocket: client });
    }

    if (url.pathname === "/api/state") return json(this.snap());

    if (url.pathname === "/api/cut" && req.method === "POST") {
      const body = await req.json().catch(() => ({}));
      const id = String(body.id || "");
      if (!/^[A-Za-z0-9-]{8,64}$/.test(id)) return json({ ok: false, error: "bad id" }, 400);
      if (this.s.opened) return json({ ok: true, opened: true, ...this.snap() });
      const key = `id:${this.s.epoch}:${id}`;
      const prev = await this.ctx.storage.get(key);
      if (prev) return json({ ok: true, already: true, n: prev, ...this.snap() });
      this.s.count += 1;
      const n = this.s.count;
      await this.ctx.storage.put(key, n);
      const opened = this.checkOpen();
      await this.save();
      this.broadcast({ event: opened ? "open" : "cut", n });
      if (opened) await this.onOpened();
      return json({ ok: true, n, ...this.snap() });
    }

    if (url.pathname === "/api/admin" && req.method === "POST") {
      const { action, value, title, body, link } = await req.json().catch(() => ({}));
      if (action === "pushstats") return json({ ok: true, ...this.snap(), push: this.pushStats() });
      if (action === "push") {
        const t = String(title || "").trim().slice(0, 120), bd = String(body || "").trim().slice(0, 400);
        let u = String(link || "").trim() || MAIN_SITE;
        if (!/^https:\/\//.test(u)) return json({ ok: false, error: "الرابط لازم يبدأ بـ https://" }, 400);
        if (!t) return json({ ok: false, error: "اكتب عنوان الإشعار" }, 400);
        const q = await this.queuePush(t, bd, u);
        return json({ ok: true, queued: q, ...this.snap(), push: this.pushStats() });
      }
      if (action === "autopush") {
        this.s.autoPush = !!value; await this.save();
        return json({ ok: true, ...this.snap(), push: this.pushStats() });
      }
      const v = Math.trunc(Number(value));
      let event = "admin";
      switch (action) {
        case "add":
          if (!Number.isFinite(v)) return json({ ok: false, error: "bad value" }, 400);
          this.s.count = Math.max(0, this.s.count + v);
          break;
        case "set":
          if (!Number.isFinite(v) || v < 0) return json({ ok: false, error: "bad value" }, 400);
          this.s.count = v;
          break;
        case "target":
          if (!Number.isFinite(v) || v < 1 || v > 100000) return json({ ok: false, error: "bad value" }, 400);
          this.s.target = v;
          break;
        case "open":
          this.s.opened = true;
          this.s.openedAt = Date.now();
          event = "open";
          break;
        case "reset": {
          const old = this.s.epoch;
          this.s = { count: 0, target: this.s.target, opened: false, openedAt: 0, epoch: old + 1 };
          // drop the previous round's device ids
          let keys;
          do {
            keys = [...(await this.ctx.storage.list({ prefix: `id:${old}:`, limit: 128 })).keys()];
            if (keys.length) await this.ctx.storage.delete(keys);
          } while (keys.length === 128);
          event = "reset";
          break;
        }
        default:
          return json({ ok: false, error: "unknown action" }, 400);
      }
      if (action !== "open" && action !== "reset" && this.checkOpen()) event = "open";
      await this.save();
      this.broadcast({ event });
      if (event === "open") await this.onOpened();
      return json({ ok: true, ...this.snap(), push: this.pushStats() });
    }

    return json({ ok: false, error: "not found" }, 404);
  }

  webSocketMessage(ws, msg) {
    if (msg === "ping") { try { ws.send("pong"); } catch {} }
  }
  webSocketClose(ws, code) {
    try { ws.close(code === 1005 ? 1000 : code); } catch {}
    this.broadcast({}, ws);
  }
  webSocketError(ws) { this.broadcast({}, ws); }
}

function safeEqual(a, b) {
  a = String(a || ""); b = String(b || "");
  if (!a || a.length !== b.length) return false;
  let r = 0;
  for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return r === 0;
}

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    const isAdmin = url.hostname.startsWith("admin.");
    const stub = env.LAUNCH.get(env.LAUNCH.idFromName("main"));
    const p = url.pathname;

    if (p === "/ws" || p === "/api/state" || p === "/api/cut") return stub.fetch(req);

    if (p.startsWith("/api/push/")) {
      const origin = req.headers.get("Origin") || "";
      const cors = /^https:\/\/((www|store|start)\.)?khuzama\.cc$/.test(origin)
        ? { "access-control-allow-origin": origin, "access-control-allow-methods": "GET, POST, OPTIONS", "access-control-allow-headers": "content-type", vary: "Origin" }
        : {};
      if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: cors });
      let res = p === "/api/push/key" ? json({ key: env.VAPID_PUBLIC }) : await stub.fetch(req);
      res = new Response(res.body, res);
      for (const [k, v] of Object.entries(cors)) res.headers.set(k, v);
      return res;
    }

    if (p === "/api/admin") {
      if (!isAdmin) return json({ ok: false, error: "not found" }, 404);
      return stub.fetch(req);
    }

    if (p === "/" || p === "/index.html" || p === "/admin" || p === "/admin.html") {
      if (!isAdmin && p.startsWith("/admin")) return new Response("Not found", { status: 404 });
      const page = await env.ASSETS.fetch(new Request(new URL(isAdmin ? "/admin.html" : "/index.html", url), req));
      const res = new Response(page.body, page);
      res.headers.set("cache-control", "no-store");
      if (isAdmin) res.headers.set("x-robots-tag", "noindex, nofollow");
      return res;
    }
    if (!isAdmin && p.startsWith("/admin")) return new Response("Not found", { status: 404 });
    return env.ASSETS.fetch(req);
  },
};
