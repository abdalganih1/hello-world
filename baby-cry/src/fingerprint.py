"""Exact-recording matcher ("known clips"): log-mel fingerprint + normalised cross-correlation.
Identical to webapp/fingerprint logic: 8 kHz band-limit, 32 mel bins (50-3800 Hz), 20 ms hop, per-window z-normalisation."""
import numpy as np, subprocess, librosa
SR = 8000; HOP = 160; NFFT = 512; NMEL = 32
_MEL = librosa.filters.mel(sr=SR, n_fft=NFFT, n_mels=NMEL, fmin=50, fmax=3800, htk=True, norm=None).astype(np.float32)

def load8k(path):
    return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-vn', '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'],
                                        capture_output=True, check=True).stdout, np.float32).copy()

def logmel(y):
    """(frames, NMEL) log-mel at 50 frames/s; also returns frame energy in dB."""
    n = 1 + (len(y) - NFFT) // HOP
    if n <= 0: return np.zeros((0, NMEL), np.float32), np.zeros(0)
    idx = np.arange(NFFT)[None] + HOP * np.arange(n)[:, None]
    win = np.hanning(NFFT + 1)[:-1].astype(np.float32)
    S = np.abs(np.fft.rfft(y[idx] * win, axis=1)) ** 2
    M = S @ _MEL.T
    e = 10 * np.log10(S.sum(1) / NFFT + 1e-10)
    return np.log(M + 1e-6).astype(np.float32), e

def znorm(X):
    X = X - X.mean(); return X / (np.sqrt((X ** 2).sum()) + 1e-9)

def best_match(q, R):
    """q: (L, NMEL) query, R: (N, NMEL) reference; returns (best NCC, offset). Brute-force over all offsets."""
    L = len(q); qn = znorm(q).ravel(); best = (-1, 0)
    if len(R) < L: return best
    W = np.lib.stride_tricks.sliding_window_view(R, (L, NMEL))[:, 0]            # (N-L+1, L, NMEL)
    W = W.reshape(len(W), -1); W = W - W.mean(1, keepdims=True)
    nc = (W @ qn) / (np.linalg.norm(W, axis=1) + 1e-9)
    k = int(nc.argmax()); return float(nc[k]), k
