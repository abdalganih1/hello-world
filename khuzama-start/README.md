# start.khuzama.cc · قصّ الشريط

Launch page for khuzama.cc: a blurred preview of the site and a red ribbon. Each device cuts it once with a finger swipe;
the count updates live on every open device (Cloudflare Worker + Durable Object + WebSocket). When the count reaches
the target, every open device celebrates and redirects to https://khuzama.cc.

- `start.khuzama.cc` — the ribbon page (`public/index.html`)
- `admin.khuzama.cc` — emergency panel (`public/admin.html`): +1/+5/set count, change target, open now, reset round.
  Protected by the `ADMIN_KEY` Worker secret.
- Target defaults to 5 (`DEFAULT_TARGET`); change it live from the admin panel.

Deploy: `npx wrangler deploy` (then `npx wrangler secret put ADMIN_KEY` once).
