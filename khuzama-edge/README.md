# khuzama-edge

Worker on routes `khuzama.cc/*`, `www.khuzama.cc/*`, `store.khuzama.cc/*`, in front of the Pages project
`khuzama-gateway` (direct upload; its source is not in this repo). It edits the HTML on the way out:

- nav button "تبرّع الآن" → "أطايب خزامى" linking to https://store.khuzama.cc (the hero donate button stays)
- every "خزامة" → "خزامى"

When the Pages source gets these edits itself, delete this worker (or its routes) so the edits aren't applied twice.

## Installable app (PWA)

The worker also serves `/manifest.webmanifest`, `/sw.js` and `/pwa/*` icons, and injects the manifest link plus an
install banner (`public/pwa/install.html`) into every page:

- Chrome / Edge / Samsung (Android & desktop): real install button (`beforeinstallprompt`).
- iPhone / iPad: step-by-step "Share → Add to Home Screen" instructions (in-app browsers: open in Safari first).
- Hidden when already running as the installed app; "لاحقاً" hides it for the rest of the browser session.
