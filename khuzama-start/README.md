# start.khuzama.cc · قصّ الشريط

Launch page for khuzama.cc: a blurred preview of the site and a red ribbon. Each device cuts it once with a finger swipe;
the count updates live on every open device (Cloudflare Worker + Durable Object + WebSocket). When the count reaches
the target, every open device celebrates and redirects to https://khuzama.cc.

- `start.khuzama.cc` — the ribbon page (`public/index.html`)
- `admin.khuzama.cc` — emergency panel (`public/admin.html`): +1/+5/set count, change target, open now, reset round.
  Open, no password (owner request: emergency use only).
- Target defaults to 5 (`DEFAULT_TARGET`); change it live from the admin panel.

Deploy: `npx wrangler deploy`.

## Push notifications

- After a device cuts the ribbon, a card offers notifications; the subscription is stored in the Durable Object (SQLite
  table `subs`). The installed khuzama.cc app (via `khuzama-edge`) subscribes to the same list through
  `/api/push/subscribe` (CORS for *.khuzama.cc) — on iPhone this is the only way (iOS allows web push only for installed apps).
- Admin panel: subscriber count by origin, auto "🎉 افتُتح موقع خزامى!" on opening (once per round, toggle), one-tap
  opening notification, custom title/body/link, history of the last 10 sends.
- Sending runs in Durable Object alarms, 40 per batch; 404/410 subscriptions are deleted.
- `src/webpush.js`: RFC 8291 (aes128gcm) + VAPID on WebCrypto, no dependencies. Secret `VAPID_PRIVATE_JWK`, var `VAPID_PUBLIC`.
  Changing the VAPID key pair invalidates every existing subscription.
