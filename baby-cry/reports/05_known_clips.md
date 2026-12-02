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
log-mel at 8 kHz (32 bands, 20 ms) → clip the noise floor (file max − 26 dB) → 3-second windows every 0.24 s → normalised cross-correlation (with per-band normalisation) against every position in the library → each match passes on the source's label, aligned frame by frame.
The library (`webapp/known_clips.json`, 168 KB) holds only spectral fingerprints, no audio. The videos themselves are not uploaded to the repository.

## Results (`src/eval_known.py`, `results/known_clips_eval*.csv`)
Threshold τ = 0.73, chosen above the highest similarity found among **6,018 windows from 457 real cries** from other babies (max 0.672) → **0 false matches**.

| Test (15 segments) | Segments correct | Frames correct |
|---|---|---|
| Original videos | **15/15** | 100% |
| AAC 32 kbps re-encode | 15/15 | 98.2% |
| 20 dB quieter | 15/15 | 100% |
| White noise SNR 20 / 10 / 5 dB | 15/15 each | 100% |
| Played from a speaker → room (reverb) → mic + noise | 15/15 | 99.8% |
| 0.37 s offset at the start | 15/15 | 99.6% |
| Leave-one-video-out (the library without the video under test) | 13/15 | 82% (the v2 colic clip is a different recording that is not in v1/v3) |

The browser (Chromium, live link): all 3 videos give exactly the segments in the table, in about 2.5 s per video. A version re-recorded through a mic with a 1.3 s offset matched correctly too. The real cries and the cat sound: no match.

## Honesty: what does this 100% mean?
- It means **recognising the same recording**, like Shazam, **not** understanding the cry of a new baby. A new baby will get the general model's result (which is at chance level; see report 04).
- The labels for these clips come from the **Dunstan** method, which has no solid scientific evidence. That they are "correct" here means they match what the source said, not that the reason is medically confirmed.
- The interface states both points next to every match.
