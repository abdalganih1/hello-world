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
    out = dict(version='known-v2', sr=SR, hop=HOP, nfft=NFFT, nmel=NMEL, qscale=QSCALE, qoff=QOFF, win=WIN, step=STEP,
               tau=None, floor=FLOOR, silent=SILENT, loud_min=LOUD_MIN, lens=LENS, classes=CLASSES, melfb=fb, refs=refs)
    return out

FLOOR = 6.0          # per-WINDOW noise floor: window max - 6 nats (~26 dB). Same transform for query and reference windows,
                     # so an excerpt of a recording matches no matter what else was in the file.
SILENT = 9.0         # windows whose max is > 9 nats (~39 dB) below their file's max are silence: skipped
LOUD_MIN = 0.10      # >=10% of frames in a window must reach the floor (short "Eh" bursts)
LENS = [40, 75, 100, 150]   # window lengths (frames @50/s): 0.8, 1.5, 2, 3 s; short clips use the longest that fits

def win_len(n):
    ok = [L for L in LENS if L <= n]; return ok[-1] if ok else None

def load_refs(lib):
    R, Lab = [], []
    for r in lib['refs']:
        q = np.frombuffer(base64.b64decode(r['mel']), np.uint8).reshape(r['frames'], lib['nmel'])
        R.append(dequant(q)); Lab.append(np.array(list(r['labels'])))
    return R, Lab

def ref_bank(lib, L, _cache={}):
    """Query-independent, per offset: floored + CMN'd + L2-normalised reference windows (flattened)."""
    key = (lib['version'], id(lib['refs']), L)
    if key in _cache: return _cache[key]
    R, Lab = load_refs(lib); banks = []
    for k, X in enumerate(R):
        if len(X) < L: banks.append(None); continue
        W = np.lib.stride_tricks.sliding_window_view(X, (L, X.shape[1]))[:, 0]           # (N, L, nmel)
        wmax = W.max((1, 2)); fl = wmax - FLOOR
        Wf = np.maximum(W, fl[:, None, None])
        loud = (W.max(2) > fl[:, None]).mean(1) >= LOUD_MIN
        ok = loud & (wmax > X.max() - SILENT)
        Wc = Wf - Wf.mean(1, keepdims=True); Wc = Wc.reshape(len(W), -1)
        Wc /= (np.linalg.norm(Wc, axis=1, keepdims=True) + 1e-9)
        banks.append((Wc.astype(np.float32), ok, Lab[k]))
    _cache[key] = banks; return banks

def qvec(q):
    fl = q.max() - FLOOR; f = np.maximum(q, fl); loud = (q.max(1) > fl).mean()
    c = f - f.mean(0, keepdims=True); c = c.ravel(); return c / (np.linalg.norm(c) + 1e-9), loud

def tau_for(lib, L):
    return lib['tau'][str(L)] if isinstance(lib['tau'], dict) else lib['tau']

def match(M, e, lib, cache=None, step=None, L=None):
    """Slide windows (len = longest of LENS that fits, every 0.24 s). Each -> best NCC over every reference offset."""
    n = len(M); L = L or win_len(n); out = []
    if L is None or n < L: return out
    step = step or lib['step']; banks = ref_bank(lib, L); fmax = M.max()
    starts = list(range(0, n - L + 1, step))
    if starts[-1] != n - L: starts.append(n - L)          # always cover the end of the clip
    for s in starts:
        q = M[s:s + L]
        if q.max() < fmax - SILENT: out.append(dict(t=s / 50, L=L, ncc=0.0)); continue
        v, loud = qvec(q)
        if loud < LOUD_MIN: out.append(dict(t=s / 50, L=L, ncc=0.0)); continue
        best = (-1, None, None)
        for k, bk in enumerate(banks):
            if bk is None: continue
            nc = bk[0] @ v; nc[~bk[1]] = -1; j = int(nc.argmax())
            if nc[j] > best[0]: best = (float(nc[j]), k, j)
        nc, k, j = best
        out.append(dict(t=s / 50, L=L, ncc=nc, ref=lib['refs'][k]['id'], ref_t=j / 50, labels=''.join(banks[k][2][j:j + L])))
    return out

def frame_labels(wins, n_frames, tau, lib):
    votes = np.zeros((n_frames, len(CLASSES))); best = np.zeros(n_frames)
    for w in wins:
        if w['ncc'] < tau_for(lib, w['L']): continue
        a = int(round(w['t'] * 50))
        for i, ch in enumerate(w['labels']):
            if ch != '.' and a + i < n_frames: votes[a + i, int(ch)] += w['ncc']; best[a + i] = max(best[a + i], w['ncc'])
    return np.where(votes.sum(1) > 0, votes.argmax(1), -1), best

def summarise(wins, n_frames, tau, lib):
    lab, best = frame_labels(wins, n_frames, tau, lib)
    segs = []
    for i, l in enumerate(lab):
        if l < 0: continue
        if segs and segs[-1]['label'] == CLASSES[l] and i - segs[-1]['_e'] <= 25: segs[-1]['_e'] = i; segs[-1]['ncc'] = max(segs[-1]['ncc'], best[i])
        else: segs.append(dict(label=CLASSES[l], _s=i, _e=i, ncc=float(best[i])))
    segs = [dict(start=round(s['_s'] / 50, 2), end=round((s['_e'] + 1) / 50, 2), label=s['label'], ncc=round(s['ncc'], 3)) for s in segs if s['_e'] - s['_s'] >= 20]
    hits = [w for w in wins if w['ncc'] >= tau_for(lib, w['L'])]
    return dict(matched=bool(segs), refs=sorted({w['ref'] for w in hits}), segments=segs)

if __name__ == '__main__':
    lib = build(); json.dump(lib, open(JSON, 'w'), ensure_ascii=False, separators=(',', ':'))
    print('wrote', JSON, os.path.getsize(JSON) // 1024, 'KB')
