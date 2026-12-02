"""Build the 'known recordings' fingerprint library (webapp/known_clips.json) from labelled video segments,
and match any file against it. This is exact-recording recognition (memorisation by design), NOT generalisation:
it returns the label the source gave to that exact sound."""
import json, base64, csv, os, sys, numpy as np
from fingerprint import load8k, logmel, _MEL, NMEL, HOP, NFFT, SR
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CLASSES = ['belly_pain', 'burping', 'discomfort', 'hungry', 'tired']
QSCALE, QOFF = 0.1, -16.0          # uint8 quantisation of log-mel: v = QOFF + QSCALE*q  (range -16 .. +9.5)
WIN, STEP = 150, 12                # 3.0 s query windows, every 0.24 s
JSON = f'{ROOT}/webapp/known_clips.json'

def quant(M): return np.clip(np.round((M - QOFF) / QSCALE), 0, 255).astype(np.uint8)
def dequant(q): return (QOFF + QSCALE * q.astype(np.float32))

def build():
    rows = list(csv.DictReader(open(f'{ROOT}/data/known_clips/segments.csv', encoding='utf-8')))
    refs = []
    for vid in dict.fromkeys(r['video'] for r in rows):
        rs = [r for r in rows if r['video'] == vid]
        M, e = logmel(load8k(f'{ROOT}/data/known_clips/{rs[0]["file"]}'))
        lab = np.full(len(M), '.', dtype='<U1')
        for r in rs:
            a, b = int(float(r['start']) * 50), int(float(r['end']) * 50)
            lab[a:b] = str(CLASSES.index(r['label']))
        refs.append(dict(id=vid, source=rs[0]['source'], frames=len(M), mel=base64.b64encode(quant(M).tobytes()).decode(),
                         labels=''.join(lab), segments=[dict(start=float(r['start']), end=float(r['end']), label=r['label'], text=r['on_screen_text']) for r in rs]))
    fb = [[int(np.nonzero(row)[0][0]), [round(float(x), 6) for x in row[np.nonzero(row)[0][0]:np.nonzero(row)[0][-1] + 1]]] for row in _MEL]
    out = dict(version='known-v1', sr=SR, hop=HOP, nfft=NFFT, nmel=NMEL, qscale=QSCALE, qoff=QOFF, win=WIN, step=STEP,
               tau=None, floor=FLOOR, loud_min=LOUD_MIN, classes=CLASSES, melfb=fb, refs=refs)
    return out

FLOOR = 6.0                       # clip log-mel at (file max - 6 nats ~ 26 dB): removes background noise
LOUD_MIN = 0.25                   # a window must have >=25% frames above the floor to be matched

def prep(M):
    """Per-file noise-floor clipping. Returns floored log-mel and per-frame 'loud' flags."""
    fl = M.max() - FLOOR; X = np.maximum(M, fl)
    return X.astype(np.float32), (M.max(1) > fl)

def load_refs(lib):
    R, L, own, loud = [], [], [], []
    for k, r in enumerate(lib['refs']):
        q = np.frombuffer(base64.b64decode(r['mel']), np.uint8).reshape(r['frames'], lib['nmel'])
        X, ld = prep(dequant(q))
        R.append(X); L.append(np.array(list(r['labels']))); own += [k] * r['frames']; loud.append(ld)
    return R, L, own, loud

def ref_stats(X, Lw):
    """Norm of every CMN'd window of length Lw, via cumulative sums (per band)."""
    c1 = np.vstack([np.zeros((1, X.shape[1])), np.cumsum(X, 0)]); c2 = np.vstack([np.zeros((1, X.shape[1])), np.cumsum(X ** 2, 0)])
    s1 = c1[Lw:] - c1[:-Lw]; s2 = c2[Lw:] - c2[:-Lw]
    return np.sqrt(np.maximum((s2 - s1 ** 2 / Lw).sum(1), 1e-9))

def match(M, e, lib, cache=None):
    """Slide 3 s windows (every 0.5 s). Each window -> best NCC over every offset of every reference
    (floor + per-band mean normalisation). Returns per-window results and per-frame label votes."""
    Lw, step = lib['win'], lib['step']
    R, Lab, own, loudR = load_refs(lib)
    stats = [ref_stats(X, Lw) if len(X) >= Lw else None for X in R]
    Q, loudQ = prep(M)
    out = []
    for s in range(0, max(1, len(Q) - Lw + 1), step):
        q = Q[s:s + Lw]
        if len(q) < Lw or loudQ[s:s + Lw].mean() < LOUD_MIN: out.append(dict(t=s / 50, ncc=0.0)); continue
        qc = q - q.mean(0, keepdims=True); qc = qc / (np.linalg.norm(qc) + 1e-9)
        best = (-1, None, None)
        for k, X in enumerate(R):
            if stats[k] is None: continue
            W = np.lib.stride_tricks.sliding_window_view(X, (Lw, X.shape[1]))[:, 0]
            nc = np.einsum('nij,ij->n', W, qc) / stats[k]
            ok = np.convolve(loudR[k].astype(float), np.ones(Lw), 'valid') / Lw >= LOUD_MIN
            nc = np.where(ok, nc, -1); j = int(nc.argmax())
            if nc[j] > best[0]: best = (float(nc[j]), k, j)
        nc, k, j = best
        out.append(dict(t=s / 50, ncc=nc, ref=lib['refs'][k]['id'], ref_t=j / 50, labels=''.join(Lab[k][j:j + Lw])))
    return out

def frame_labels(wins, n_frames, tau, lib):
    """Each matched window votes its aligned reference labels onto the query frames it covers."""
    votes = np.zeros((n_frames, len(CLASSES))); best = np.zeros(n_frames)
    for w in wins:
        if w['ncc'] < tau: continue
        a = int(round(w['t'] * 50))
        for i, ch in enumerate(w['labels']):
            if ch != '.' and a + i < n_frames: votes[a + i, int(ch)] += w['ncc']; best[a + i] = max(best[a + i], w['ncc'])
    lab = np.where(votes.sum(1) > 0, votes.argmax(1), -1)
    return lab, best

def summarise(wins, n_frames, tau, lib):
    lab, best = frame_labels(wins, n_frames, tau, lib)
    segs = []
    for i, l in enumerate(lab):
        if l < 0: continue
        if segs and segs[-1]['label'] == CLASSES[l] and i - segs[-1]['_e'] <= 25: segs[-1]['_e'] = i; segs[-1]['ncc'] = max(segs[-1]['ncc'], best[i])
        else: segs.append(dict(label=CLASSES[l], _s=i, _e=i, ncc=float(best[i])))
    segs = [dict(start=round(s['_s'] / 50, 2), end=round((s['_e'] + 1) / 50, 2), label=s['label'], ncc=round(s['ncc'], 3)) for s in segs if s['_e'] - s['_s'] >= 25]
    hits = [w for w in wins if w['ncc'] >= tau]; tested = [w for w in wins if w['ncc'] > 0]
    return dict(matched=bool(segs), coverage=round(len(hits) / max(1, len(tested)), 3),
                refs=sorted({w['ref'] for w in hits}), segments=segs)

if __name__ == '__main__':
    lib = build(); json.dump(lib, open(JSON, 'w'), ensure_ascii=False, separators=(',', ':'))
    print('wrote', JSON, os.path.getsize(JSON) // 1024, 'KB')
