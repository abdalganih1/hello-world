"""Validate the known-recordings matcher (v2): thresholds per window length from 457 unrelated real cries,
then (a) full videos under degradations, (b) short excerpts ('cut clips') of every segment, clean and degraded."""
import json, csv, os, subprocess, numpy as np, pandas as pd, scipy.signal as S
from fingerprint import logmel, load8k
import known_clips as K
from micsim import phone, phone_vp
ROOT = K.ROOT; SR = 8000; rng = np.random.default_rng(0)
lib = json.load(open(K.JSON))
seg = list(csv.DictReader(open(f'{ROOT}/data/known_clips/segments.csv', encoding='utf-8')))
Y = {r['video']: load8k(f"{ROOT}/data/known_clips/{r['file']}") for r in seg}

def reverb(y):
    ir = np.exp(-np.arange(int(0.25 * SR)) / (0.05 * SR)) * rng.standard_normal(int(0.25 * SR)); ir[0] = 1
    return np.convolve(y, ir / np.abs(ir).sum() * 3)[:len(y)]
def degr(y, kind):
    if kind == 'clean': return y
    if kind == 'aac32k':
        enc = subprocess.run(['ffmpeg', '-v', 'error', '-f', 'f32le', '-ar', '8000', '-ac', '1', '-i', '-', '-c:a', 'aac', '-b:a', '32k', '-f', 'adts', '-'], input=y.astype(np.float32).tobytes(), capture_output=True).stdout
        return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-f', 'aac', '-i', '-', '-ac', '1', '-ar', '8000', '-f', 'f32le', '-'], input=enc, capture_output=True).stdout, np.float32)
    if kind == 'quiet_-20dB': return y * 0.1
    if kind.startswith('noise'):
        snr = float(kind.split('_')[1]); return y + rng.standard_normal(len(y)).astype(np.float32) * np.sqrt(np.mean(y ** 2)) / 10 ** (snr / 20)
    if kind == 'speaker_to_mic':
        b, a = S.butter(4, [300, 3400], 'band', fs=SR); z = reverb(S.lfilter(b, a, y)).astype(np.float32)
        return z + rng.standard_normal(len(z)).astype(np.float32) * np.sqrt(np.mean(z ** 2)) / 10 ** (15 / 20)
    if kind.startswith('phone_'):   # phone speaker -> room -> phone mic (+ '_vp': voice processing NS/AGC)
        return (phone_vp if kind.endswith('_vp') else phone)(y, kind.replace('_vp', ''), int(rng.integers(1000)))
    raise ValueError(kind)

# ---- 1) thresholds per window length
df = pd.read_csv(f'{ROOT}/data/splits/metadata.csv')
NEG = [np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f'{ROOT}/{p}', '-ar', '8000', '-f', 'f32le', '-'], capture_output=True).stdout, np.float32)
       for p in df[df.source == 'cleaned'].path]
taus, negstat = {}, {}
for L in K.LENS:
    v = []
    for y in NEG:
        M, e = logmel(y); v += [w['ncc'] for w in K.match(M, e, lib, step=25, L=L) if w['ncc'] > 0]
    v = np.array(v); taus[str(L)] = float(np.ceil((v.max() + 0.05) * 100) / 100)
    negstat[str(L)] = dict(windows=int(len(v)), max=round(float(v.max()), 3), p99=round(float(np.percentile(v, 99)), 3), tau=taus[str(L)])
    print(f'L={L/50:.1f}s  negatives {len(v)} windows, max {v.max():.3f}, p99 {np.percentile(v, 99):.3f} -> tau {taus[str(L)]}', flush=True)
lib['tau'] = taus

# ---- 1b) offset lock: the most windows (similarity >= tl) that agree on one offset in UNRELATED audio.
# 30 s strings of 5 real cries each, clean and through the harshest-but-one phone chain.
order = rng.permutation(len(NEG)); LONG = [np.concatenate([NEG[i] for i in order[a:a + 5]]) for a in range(0, len(NEG), 5)]
negsup = 0
for i, y in enumerate(LONG + [phone_vp(y, 'phone_room', i) for i, y in enumerate(LONG)]):
    M, e = logmel(y.astype(np.float32)); w = K.match(M, e, dict(lib, lock=dict(lib['lock'], smin=10 ** 9)))
    P = lib['lock']; H = []
    for x in w:
        if x.get('lncc', 0) < P['tl']: continue
        s = int(round(x['t'] * 50)); d = x['lj'] - s
        h = next((h for h in H if h[0] == x['lk'] and abs(h[1] - d) <= P['tol']), None)
        if h is None: H.append([x['lk'], d, 1])
        else: h[2] += 1
    negsup = max([negsup] + [h[2] for h in H])
lib['lock']['smin'] = max(5, negsup + 2)
negstat['lock'] = dict(strings=2 * len(LONG), max_support=negsup, smin=lib['lock']['smin'], tl=lib['lock']['tl'])
print('lock: max agreeing windows in unrelated audio', negsup, '-> smin', lib['lock']['smin'], flush=True)

def verdict(x, lib_=lib):
    M, e = logmel(x.astype(np.float32)); sm = K.summarise(K.match(M, e, lib_), len(M), None, lib_)
    return sm
def seg_truth(v, t0, t1):     # dominant true label inside [t0,t1]
    best, lab = 0, None
    for r in seg:
        if r['video'] != v: continue
        ov = min(t1, float(r['end'])) - max(t0, float(r['start']))
        if ov > best: best, lab = ov, r['label']
    return lab

rows = []
# ---- 2) full videos: segment-level majority label
for kind in ['clean', 'aac32k', 'quiet_-20dB', 'noise_10', 'noise_5', 'speaker_to_mic', 'phone_near', 'phone_room', 'phone_far', 'phone_near_vp', 'phone_room_vp', 'phone_far_vp']:
    for v, y in Y.items():
        x = degr(y, kind); M, e = logmel(x.astype(np.float32)); w = K.match(M, e, lib)
        lab, _ = K.frame_labels(w, len(M), None, lib)
        for r in [r for r in seg if r['video'] == v]:
            a, b = int(float(r['start']) * 50), min(len(M), int(float(r['end']) * 50)); got = lab[a:b][lab[a:b] >= 0]
            pred = K.CLASSES[np.bincount(got, minlength=5).argmax()] if len(got) else None
            rows.append(dict(test='full_video', cond=kind, dur='full', video=v, truth=r['label'], pred=pred))
# ---- 3) excerpts: random cuts fully inside one segment (+ whole segment), predicted = dominant matched label
for kind in ['clean', 'aac32k', 'noise_10', 'speaker_to_mic']:
    for r in seg:
        v = r['video']; a, b = float(r['start']), float(r['end'])
        for dur in [1.0, 1.5, 2.0, 3.0, 4.0, 'segment']:
            for rep in range(1 if dur == 'segment' else 3):
                if dur == 'segment': s0, s1 = a, b
                else:
                    if dur > b - a: continue
                    s0 = a + rng.uniform(0, (b - a) - dur); s1 = s0 + dur
                x = degr(Y[v][int(s0 * SR):int(s1 * SR)].copy(), kind)
                sm = verdict(x)
                labs = [g['label'] for g in sm['segments']]
                durs = {}
                for g in sm['segments']: durs[g['label']] = durs.get(g['label'], 0) + g['end'] - g['start']
                pred = max(durs, key=durs.get) if durs else None
                rows.append(dict(test='excerpt', cond=kind, dur=str(dur), video=v, truth=r['label'], pred=pred, extra_labels=len(set(labs)) > 1))
# ---- 4) mic re-recordings of PARTS of a video (5/8/12 s random cuts through the phone chains); every true segment
# overlapping the cut by >= 1.5 s is scored by its dominant label
for kind in ['phone_near_vp', 'phone_room_vp', 'phone_far_vp']:
    for v, y in Y.items():
        for dur in [5, 8, 12]:
            for rep in range(6):
                s0 = rng.uniform(0, len(y) / SR - dur); x = degr(y[int(s0 * SR):int((s0 + dur) * SR)].copy(), kind)
                M, e = logmel(x.astype(np.float32)); lab, _ = K.frame_labels(K.match(M, e, lib), len(M), None, lib)
                for r in [r for r in seg if r['video'] == v]:
                    a, b = max(float(r['start']), s0) - s0, min(float(r['end']), s0 + dur) - s0
                    if b - a < 1.5: continue
                    got = lab[int(a * 50):int(b * 50)]; got = got[got >= 0]
                    pred = K.CLASSES[np.bincount(got, minlength=5).argmax()] if len(got) else None
                    rows.append(dict(test='mic_excerpt', cond=kind, dur=str(dur), video=v, truth=r['label'], pred=pred))
# ---- 5) a known video followed by unrelated cries: how much of the unrelated tail gets a label (should be ~0)
tail = []
for i, (v, y) in enumerate(Y.items()):
    for kind in ['clean', 'phone_room_vp']:
        x = degr(np.concatenate([y[:10 * SR], np.concatenate(NEG[i * 4:i * 4 + 4])[:15 * SR]]), kind)
        M, e = logmel(x.astype(np.float32)); lab, _ = K.frame_labels(K.match(M, e, lib), len(M), None, lib)
        tail.append(dict(video=v, cond=kind, labelled_s_in_unrelated_tail=round(float((lab[10 * 50:] >= 0).sum()) / 50, 2)))
print(pd.DataFrame(tail).to_string(index=False)); negstat['unrelated_tail'] = tail
P = pd.DataFrame(rows); P['ok'] = P.pred == P.truth; P['unmatched'] = P.pred.isna(); P['wrong'] = P.pred.notna() & ~P.ok
S_ = P.groupby(['test', 'cond', 'dur'], sort=False).agg(n=('ok', 'size'), correct=('ok', 'sum'), unmatched=('unmatched', 'sum'), wrong=('wrong', 'sum')).reset_index()
pd.set_option('display.width', 200); print(S_.to_string(index=False))
print('WRONG:'); print(P[P.wrong].to_string(index=False))
json.dump(lib, open(K.JSON, 'w'), ensure_ascii=False, separators=(',', ':'))
S_.to_csv(f'{ROOT}/results/known_clips_eval.csv', index=False); P.to_csv(f'{ROOT}/results/known_clips_eval_detail.csv', index=False)
json.dump(negstat, open(f'{ROOT}/results/known_clips_neg.json', 'w'), indent=1)
