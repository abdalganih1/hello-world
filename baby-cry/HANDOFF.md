# Baby Cry Analyzer: handoff / session context

> ملخص بالعربي: مشروع "محلل بكاء الرضيع". فيه بحث كامل (نماذج تصنيف سبب البكاء، كلها قريبة من التخمين)،
> وكاشف بكاء موثوق، وويب آب منشور ع Cloudflare بيشتغل ع الموبايل (التحليل ع الجهاز)،
> وطبقة "تسجيلات معروفة" (بصمة صوتية) بتطابق ١٠٠٪ أصوات ٣ فيديوهات Dunstan: كاملة، مقصوصة، وحتى مسجّلة بالمايك.
> آخر شي اشتغلناه: التعرّف ع الفيديو لما ينسجّل بالمايك من موبايل لموبايل (offset lock). ناطرين تجربة ع موبايل حقيقي.

Last updated: 2026-12-15. Branch: `claude/beautiful-gates-gsy0x1` of `abdalganih1/hello-world` (last commit `f30aef2`).
Live app: **https://baby-cry-analyzer.pages.dev** (Cloudflare Pages project `baby-cry-analyzer`, branch `main`).

## 1. What the user asked for, in order
1. Run the full "Baby Cry Classification" research plan: verify models/APIs and datasets, a YouTube expert test set,
   compare approaches A–G, final CLI `classify.py`, reports 00–04. Then deploy as a web app on Cloudflare to test from phones.
2. Fix "Load failed" on iPhone, then the model download stuck at "جاري تنزيل النموذج…".
3. User uploaded 3 Instagram videos (Dunstan "baby language" demos): match the sounds so the output is 100% right on them.
4. Show the analysis live while the uploaded video plays (indicators move in real time); a clip cut from the videos gave a wrong result.
5. Latest: it worked on uploaded files but not when the video was **played from one phone into another phone's mic**. "Same accuracy from the mic?"
   Done (in simulation + headless browser). **Waiting for the user to test on a real phone**; if it fails they can use the
   new "⬇️ احفظ التسجيل" button and send the recording.

## 2. Ground rules (from CLAUDE.md and the user)
- Answer in **Syrian Arabic**. Deliver finished work; decide, don't stall on questions.
- Commit and push every deliverable to the branch above. `node_modules`, `build/`, downloaded media stay untracked
  (`baby-cry/.gitignore`). Don't redistribute downloaded videos. No PRs unless asked.
- Commit trailer: `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>` + `Claude-Session: https://claude.ai/code/session_01LrFppamCBV3YxLNMydL3J6`.
- Repo is **public**: never commit the user's email, keys or private data.
- Project skill `.claude/skills/reels-video/` is for video/reel requests (not used by the baby-cry work).

## 3. Research results (reports/00–04)
- Data: Donate-a-Cry corpus (8 kHz, 457 cleaned clips, grouped by app uuid), StratifiedGroupKFold by baby, temperature calibration,
  macro-F1, bootstrap by baby.
- **Cry reason (5 classes) is at chance level for every approach** (CNN on mels, PANNs/CLAP/AST/HuBERT embeddings + LR, HF fine-tuned
  models, etc.) once leakage is removed. HF "babycry" models only look good because of leakage.
- **Cry detection is reliable**: PANNs MobileNetV1 AudioSet class 23, AUC 0.98.
- Gemini via OpenRouter: blocked by 402 (no balance). YouTube download from the cloud: blocked (429/bot check), so the app has a
  "test log" to run the YouTube expert test on the phone.
- Final model exported to `webapp/model.onnx` (24 MB fp32; int8 broke outputs). Input `wav` [1,160000] @32 kHz, outputs `cry`, `probs`.
  The app band-limits audio to 8 kHz first (OfflineAudioContext 8k then 32k) to match training.

## 4. Known-recordings layer (report 05): the part that is "100%"
Exact-recording recognition (like Shazam), NOT understanding a new baby. Labels = what the source videos said (Dunstan method, no solid evidence).
- Reference segments: `data/known_clips/segments.csv` (v1/v2/v3; videos themselves gitignored as `data/known_clips/*.mp4`).
  The three videos reuse the same recordings in different orders; labels never conflict.
- Features: log-mel 8 kHz, NFFT 512, hop 160 (50 fps), 32 mel bands; refs stored as uint8 in `webapp/known_clips.json` (no audio).
- **v2 (cut clips):** window lengths 0.8/1.5/2/3 s (longest that fits), step 0.24 s, per-window floor (max − 6 nats), per-band mean
  normalisation, NCC; per-length thresholds tau {40:0.95, 75:0.87, 100:0.78, 150:0.72} = max over 457 unrelated cries + 0.05.
  Frame voting → segments (≥20 frames, merge gaps ≤25).
- **v3 (mic re-recordings, "offset lock"):** 3 s windows also scored with a gain-robust feature (floor, then per-frame AND per-band
  means removed). ≥5 windows with similarity ≥0.55 agreeing on one (ref, offset ±4 frames) → locked (unrelated audio never exceeded 3).
  Then verified second by second (1 s blocks, mean similarity ≥0.30) and ref labels read only there (needed because the videos share
  sounds in different orders). Params in `known_clips.json` → `lock` {L:150, tl:0.55, smin:5, tol:4, block:50, tb:0.30}.
- Results (`results/known_clips_eval*.csv`, `src/eval_known.py`): full videos 15/15 under clean, AAC, quiet, noise, and every phone chain
  (near/room/far, with and without voice processing), 0 wrong. Cut files ≥1.5 s: 100%. Mic recordings of parts: 12 s near/room 100%,
  far 40/53 (rest unmatched); 5 s far: 1 wrong out of 22. Spill into unrelated audio after a known video: ~0.2 s via mic, ≤1.6 s clean.
- Phone chain simulation: `src/micsim.py` (speaker EQ + clipping, room IR, pink noise, AAC/Opus, optional NS + AGC "voice processing").

## 5. Code map
| Path | What |
|---|---|
| `classify.py` | CLI: `python classify.py --input file [--json] [--out csv]` → cry detection, model probs, known-recording segments |
| `src/fingerprint.py` | `load8k`, `logmel` (shared features) |
| `src/known_clips.py` | build library (`python src/known_clips.py`, keeps tau/lock), `match`, `lock`, `frame_labels`, `summarise` |
| `src/eval_known.py` | recalibrates taus + lock smin and runs every test (~15 min); writes JSON + results |
| `src/micsim.py` | phone speaker → room → mic simulation |
| `webapp/index.html` | Arabic RTL UI: record/upload, live card (player, big label, bars, cry meter, timeline), result card, test log, Gemini key |
| `webapp/app.js` | ort-web model (self-hosted `ort/`, XHR download + stall watchdog + Cache Storage), live playback mode, recording, CSV log |
| `webapp/known.js` | JS port of the matcher (v3), runs in a Web Worker (`new Worker('known.js?v=6')`) |
| `reports/00–05`, `README.md` | write-ups |

Cache-busting versions to bump on change: `index.html` loads `known.js?v=6`, `app.js?v=9`; `known.js` fetches `known_clips.json?v=5`.

## 6. How to run / test / deploy
- Local: `cd baby-cry && python3 -m http.server 8766 -d webapp`.
- Browser tests: headless Chromium via Playwright (`NODE_PATH=$(npm root -g) node test.js`). Mic path tested with
  `--use-fake-device-for-media-stream --use-file-for-fake-audio-capture=file.wav` (48 kHz 16-bit WAV).
- Deploy: `npx wrangler pages deploy baby-cry/webapp --project-name baby-cry-analyzer --branch main --commit-dirty=true`
  (wrangler was installed in the session scratchpad; Cloudflare auth comes from the environment).
- After `python src/known_clips.py`, run `python src/eval_known.py` so taus/lock are calibrated in the JSON.

## 6b. Unified site (2026-12-29)
The owner asked for one link: incubator dashboard + 24 h listening on the home screen, test tools under Settings.
`index.html` + `app.css` (UI), `home.js` (listener, incubator API, screen), `app.js` (model loading + test tools), `mic-worklet.js`.
Tested in headless Chromium with a fake microphone and a mocked Worker. Not tested: a real phone, a real board, a real `USER_KEY`, a full 24 h run.
The Worker is unchanged and still serves its own older dashboard at `/`.

## 6c. Circuit page `/circuit`
`circuit.html/.css/.js`, `circuit-data.js` (parts, pins, wires, texts: edit here), `circuit-layout.js` (positions + automatic wire router), `circuit-art.js` (the "how it works" drawings).
Read only; polls `/api/status` every 3 s. Pins match the firmware. `node tests/circuit_check.js` checks that every wire is routed pin to pin, over no part.
To add the recommended fuses later: add the part and its wires to the data, one position line to the layout (`fuse` / `thermal` drawings exist), and remove the heater `note`.
Deployed. Confirmed by the owner: JD-VCC jumper removed (VCC on 3V3, JD-VCC on the 5V buck output), 220 ohm resistors on 3V3, 12V 3A adapter. The buzzer + is on 5V as built (drawn that way, with a warning recommending 3V3).
Update: the relays switch the NEGATIVE side: 12V goes from the switch straight to heater + and fan +; GND goes to COM1/COM2; NO1/NO2 go to heater - / fan -. The heater is the bare inner coil of a 24V soldering iron (no tip, no metal sleeve) run on 12V. The adapter plugs into a female DC jack (own part `jack`).
The part pictures and the 3D views come from `models3d/` (three.js, one file per part, all procedural). Rebuild with `node models3d/bundle.mjs` (see `models3d/README.md`): writes `webapp/circuit3d.js`, `webapp/parts/*.webp`, `webapp/circuit-parts.js`. After a rebuild raise the `?v=` numbers in `circuit.html` / `circuit.js`. The 3D file loads only when a part is opened; without WebGL the picture stays.
`circuit-lab.js` holds the simulations: relay schematic with switchable inputs and supplies, and the DHT22 frame on the data line. They run in the page only and send nothing. `node tests/dht_frame_check.js` checks the frame maths.
Switching pages: the dashboard keeps `/circuit` ready in a frame (`home.js`, `window.circuitHost`; `circuit.js`, `window.circuitShow`), so there is no reload and listening goes on. Opened directly, `/circuit` is a normal page. Scripts and pictures are cached (`_headers`), so raise the `?v=` numbers with every change.
Board layouts (relay, buck, small parts on the NodeMCU) are typical ones, not traced from the owner's boards.

## 7. Open items / next steps
- Real-phone test of mic recording (play video on phone A, record on phone B, ≥10 s, close, loud). If wrong: get the saved recording and tune.
- Optional: mic matching for <5 s recordings is weak in far/noisy conditions (honest limitation, shown as "general model").
- Report 05 numbers are from simulation; replace with real-phone numbers when available.
