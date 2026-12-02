# 05 — "Known recordings": 100% matching on the uploaded videos

**Request:** match the sounds in the 3 videos sent (Instagram) to the model input so the output is 100% correct on them.

## What I found in the videos
- All three use the **same original recordings** (the well-known Dunstan Baby Language clips), cut in a different order. Aligning them with a log-mel fingerprint gives cross-video similarity of 0.90–0.99 for the same segment.
- **Each sound has the same label in every video** (no contradictions), so 100% is possible.
- The segments (by the audio's silence gaps, not the highlight on screen, which lags by up to ~1.5 s): `data/known_clips/segments.csv`.

| Sound | v1 (@nurse_rania_rbb) | v2 | v3 (فكرة طبية) |
|---|---|---|---|
| hungry (Neh) | 0–5.3 | 0–4.4 | 0–5.3 |
| tired (Owh) | 5.3–9.8 | 4.4–8.9 | 5.3–10.0 |
| burping (Eh) | 9.8–12.9 | 18.3–23.0 | 16.5–20.2 |
| belly_pain (Eairh) | 12.9–18.0 | 13.3–18.2 | 20.2–25.6 |
| discomfort (Heh) | 18.0–24.6 | 9.0–13.2 | 10.0–16.5 |

## The method: an acoustic fingerprint, not retraining
Retraining the model on 15 clips would "memorise" them anyway, and it would damage the honest evaluation. So I added a separate layer, `src/known_clips.py` (+ `webapp/known.js`, identical):
log-mel at 8 kHz (32 bands, 20 ms) → windows of 0.8 / 1.5 / 2 / 3 s (the longest that fits the clip) every 0.24 s → clip the noise floor **per window** (window max − 26 dB) → per-band mean normalisation → normalised cross-correlation against every position in the library → each match passes on the source's label, aligned frame by frame, then frame voting → segments.
The library (`webapp/known_clips.json`) holds only spectral fingerprints, no audio. The videos themselves are not uploaded to the repository.

### v2 (fix for cut clips)
The user cut a short clip out of one video and got a different answer. Two causes: (1) v1 used only 3 s windows, so a clip shorter than 3 s produced **no** window and fell back to the general model; (2) the noise floor was taken from the whole file, so a quiet sound cut on its own got a different floor than in the full video. v2 uses variable window lengths and a per-window floor, with a separate threshold per length.

## Results (`src/eval_known.py`, `results/known_clips_eval*.csv`)
Thresholds per window length, each = (highest similarity among windows of **457 real cries** from other babies) + 0.05: 0.8 s → 0.95, 1.5 s → 0.87, 2 s → 0.78, 3 s → 0.72. **0 false matches** on those cries, and **0 wrong labels in every test below**.

Full videos (15 segments): **15/15** clean, AAC 32 kbps, 20 dB quieter, noise SNR 10 and 5 dB, and played from a speaker into a mic.

Cut clips (3 random cuts per segment and length, 45 per cell):

| Cut length | clean | AAC 32k | noise 10 dB | speaker → mic |
|---|---|---|---|---|
| 1.0 s | 44/45 (1 unmatched) | 44/45 | 45/45 | 3/45 (rest unmatched) |
| 1.5 s | 45/45 | 45/45 | 45/45 | 3/45 |
| 2.0 s | 45/45 | 45/45 | 45/45 | 39/45 |
| 3.0 s | 45/45 | 45/45 | 45/45 | 45/45 |
| 4.0 s | 39/39 | 39/39 | 39/39 | 39/39 |
| whole segment | 15/15 | 15/15 | 15/15 | 15/15 |

"Unmatched" means the app falls back to the general model and says so; it never shows a wrong known label.

Browser (live link, headless Chromium): cut clips of 2–3 s from each video and a 9 s clip spanning three sounds all give the right labels; the full videos give exactly the segments in the table; a mic re-recording of v3 matches; real cries and a cat sound do not match.

## Live mode in the web app
After you upload a video or record, it plays in the page and the indicators follow the playback in real time: the big label, the per-class bars, the cry meter, and a coloured timeline of the known segments with a playhead (tap it to seek). Matching runs in a Web Worker and the model runs every 1 s, so results appear while the analysis is still running.

## Honesty: what does this 100% mean?
- It means **recognising the same recording**, like Shazam, **not** understanding the cry of a new baby. A new baby will get the general model's result (which is at chance level; see report 04).
- The labels for these clips come from the **Dunstan** method, which has no solid scientific evidence. That they are "correct" here means they match what the source said, not that the reason is medically confirmed.
- The interface states both points next to every match.
