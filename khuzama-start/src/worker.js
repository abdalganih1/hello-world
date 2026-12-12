// خزامى · start.khuzama.cc — shared live ribbon-cutting counter.
// One Durable Object ("main") holds the count and pushes every change to all open devices over WebSocket.
import { DurableObject } from "cloudflare:workers";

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

  async fetch(req) {
    const url = new URL(req.url);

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
      return json({ ok: true, n, ...this.snap() });
    }

    if (url.pathname === "/api/admin" && req.method === "POST") {
      const { action, value } = await req.json().catch(() => ({}));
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
      return json({ ok: true, ...this.snap() });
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

    if (p === "/api/admin") {
      if (!isAdmin) return json({ ok: false, error: "not found" }, 404);
      if (!safeEqual(req.headers.get("x-admin-key"), env.ADMIN_KEY)) return json({ ok: false, error: "unauthorized" }, 401);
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
