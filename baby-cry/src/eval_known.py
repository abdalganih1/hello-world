"""Validate the known-recordings matcher: per-window accuracy on the 3 videos (+ degraded copies, + leave-one-video-out),
and false matches on 457 unrelated Donate-a-Cry cries. Chooses tau and writes it into webapp/known_clips.json."""
import json, csv, os, subprocess, numpy as np, pandas as pd, soundfile as sf
from fingerprint import logmel, load8k
import known_clips as K
ROOT = K.ROOT; SR = 8000; rng = np.random.default_rng(0)
lib = json.load(open(K.JSON))
seg = list(csv.DictReader(open(f'{ROOT}/data/known_clips/segments.csv', encoding='utf-8')))
def truth(vid, t):   # label at window centre
    for r in seg:
        if r['video'] == vid and float(r['start']) <= t + 0.5 < float(r['end']): return r['label']
def reverb(y):
    ir = np.exp(-np.arange(int(0.25 * SR)) / (0.05 * SR)) * rng.standard_normal(int(0.25 * SR)); ir[0] = 1
    return np.convolve(y, ir / np.abs(ir).sum() * 3)[:len(y)]
def degr(y, kind):
    if kind == 'clean': return y
    if kind == 'noise_5': return y + rng.standard_normal(len(y)).astype(np.float32) * np.sqrt(np.mean(y ** 2)) / 10 ** (5 / 20)
    if kind == 'aac32k':
        enc = subprocess.run(['ffmpeg', '-v', 'error', '-f', 'f32le', '-ar', '8000', '-ac', '1', '-i', '-', '-c:a', 'aac', '-b:a', '32k', '-f', 'adts', '-'], input=y.tobytes(), capture_output=True).stdout
        return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-f', 'aac', '-i', '-', '-ac', '1', '-ar', '8000', '-f', 'f32le', '-'], input=enc, capture_output=True).stdout, np.float32)
    if kind == 'quiet_-20dB': return y * 0.1
    if kind.startswith('noise'):
        snr = float(kind.split('_')[1]); n = rng.standard_normal(len(y)).astype(np.float32)
        return y + n * np.sqrt(np.mean(y ** 2)) / 10 ** (snr / 20)
    if kind == 'speaker_to_mic':   # phone speaker -> room -> mic: band-pass, reverb, noise 15 dB
        import scipy.signal as S
        b, a = S.butter(4, [300, 3400], 'band', fs=SR); z = reverb(S.lfilter(b, a, y)).astype(np.float32)
        return z + rng.standard_normal(len(z)).astype(np.float32) * np.sqrt(np.mean(z ** 2)) / 10 ** (15 / 20)
    if kind == 'offset_+0.37s': return np.concatenate([np.zeros(int(0.37 * SR), np.float32), y])
    raise ValueError(kind)

def run(y, lib_):
    M, e = logmel(y.astype(np.float32)); w = K.match(M, e, lib_); return w, len(M)

def score(y, v, lib_, tau, shift=0.0, name=''):
    w, n = run(y, lib_); lab, best = K.frame_labels(w, n, tau, lib_)
    rows = []
    for r in [r for r in seg if r['video'] == v]:
        a, b = int((float(r['start']) + shift) * 50), min(n, int((float(r['end']) + shift) * 50))
        fl = lab[a:b]; got = fl[fl >= 0]
        maj = K.CLASSES[np.bincount(got, minlength=5).argmax()] if len(got) else None
        rows.append(dict(set=name, video=v, segment=f"{r['start']}-{r['end']}", truth=r['label'], predicted=maj,
                         frames_labelled=round(len(got) / max(1, b - a), 3), frames_correct=round(float(np.mean(got == K.CLASSES.index(r['label']))) if len(got) else 0, 3)))
    return rows, w

vids = {r['video']: r['file'] for r in seg}
Y = {v: load8k(f'{ROOT}/data/known_clips/{f}') for v, f in vids.items()}
# 1) negatives first -> tau
df = pd.read_csv(f'{ROOT}/data/splits/metadata.csv'); neg = []
for p in df[df.source == 'cleaned'].path:
    y8 = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f'{ROOT}/{p}', '-ar', '8000', '-f', 'f32le', '-'], capture_output=True).stdout, np.float32)
    neg += [w['ncc'] for w in run(y8, lib)[0] if w['ncc'] > 0]
neg = np.array(neg); tau = float(np.ceil((neg.max() + 0.05) * 100) / 100)
print(f'negatives: {len(neg)} windows from 457 unrelated real cries; max NCC {neg.max():.3f}; 99th pct {np.percentile(neg, 99):.3f} -> tau = {tau}')
rows = []
for kind in ['clean', 'aac32k', 'quiet_-20dB', 'noise_20', 'noise_10', 'noise_5', 'speaker_to_mic', 'offset_+0.37s']:
    for v, y in Y.items():
        r, _ = score(degr(y, kind), v, lib, tau, 0.37 if kind.startswith('offset') else 0.0, kind); rows += r
for v, y in Y.items():
    lo = dict(lib, refs=[r for r in lib['refs'] if r['id'] != v]); r, _ = score(y, v, lo, tau, 0, 'leave_video_out'); rows += r
P = pd.DataFrame(rows); P['ok'] = P.predicted == P.truth
S = P.groupby('set', sort=False).agg(segments=('ok', 'size'), segments_correct=('ok', 'sum'), segments_unmatched=('predicted', lambda s: s.isna().sum()),
                                     mean_frames_labelled=('frames_labelled', 'mean'), mean_frames_correct=('frames_correct', 'mean')).reset_index()
print(S.round(3).to_string(index=False))
print(P[(P.set == 'clean')].to_string(index=False))
bad = P[~P.ok & P.predicted.notna()]
print('WRONG labels (matched but wrong):', len(bad)); print(bad.to_string(index=False) if len(bad) else '')
lib['tau'] = tau; json.dump(lib, open(K.JSON, 'w'), ensure_ascii=False, separators=(',', ':'))
P.to_csv(f'{ROOT}/results/known_clips_eval_segments.csv', index=False); S.to_csv(f'{ROOT}/results/known_clips_eval.csv', index=False)
json.dump(dict(tau=tau, neg_windows=int(len(neg)), neg_max=float(neg.max()), neg_p99=float(np.percentile(neg, 99))), open(f'{ROOT}/results/known_clips_neg.json', 'w'), indent=1)
