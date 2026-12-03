'use strict';
// Known-recordings matcher v3 — same algorithm as src/known_clips.py (per-window noise floor, variable window length,
// plus the 'offset lock' for mic re-recordings).
// Exact-sound recognition (like Shazam), NOT generalisation. Works in a page or inside a Web Worker.
const Known = (() => {
  let lib = null, refs = null; const banks = {};
  const N = 512, HALF = 257;
  const rev = new Uint16Array(N), cosT = new Float32Array(N / 2), sinT = new Float32Array(N / 2), hann = new Float32Array(N);
  for (let i = 0, j = 0; i < N; i++) { rev[i] = j; let b = N >> 1; while (j & b) { j ^= b; b >>= 1; } j |= b; }
  for (let i = 0; i < N / 2; i++) { cosT[i] = Math.cos(2 * Math.PI * i / N); sinT[i] = -Math.sin(2 * Math.PI * i / N); }
  for (let i = 0; i < N; i++) hann[i] = 0.5 - 0.5 * Math.cos(2 * Math.PI * i / N);
  const re = new Float32Array(N), im = new Float32Array(N);
  function power(frame, out) {
    for (let i = 0; i < N; i++) { re[rev[i]] = frame[i] * hann[i]; im[rev[i]] = 0; }
    for (let size = 2; size <= N; size <<= 1) {
      const h = size >> 1, step = N / size;
      for (let s = 0; s < N; s += size) for (let k = 0; k < h; k++) {
        const c = cosT[k * step], sn = sinT[k * step], a = s + k, b = a + h;
        const tr = re[b] * c - im[b] * sn, ti = re[b] * sn + im[b] * c;
        re[b] = re[a] - tr; im[b] = im[a] - ti; re[a] += tr; im[a] += ti;
      }
    }
    for (let k = 0; k < HALF; k++) out[k] = re[k] * re[k] + im[k] * im[k];
  }
  function logmel(y8k) {
    const hop = lib.hop, nm = lib.nmel, n = Math.max(0, 1 + Math.floor((y8k.length - N) / hop));
    const M = new Float32Array(n * nm), P = new Float32Array(HALF), fr = new Float32Array(N);
    for (let t = 0; t < n; t++) {
      fr.set(y8k.subarray(t * hop, t * hop + N)); power(fr, P);
      for (let m = 0; m < nm; m++) { const [s0, w] = lib.melfb[m]; let acc = 0; for (let i = 0; i < w.length; i++) acc += w[i] * P[s0 + i]; M[t * nm + m] = Math.log(acc + 1e-6); }
    }
    return { M, n };
  }
  const frameMax = (X, n, nm) => { const f = new Float32Array(n); for (let t = 0; t < n; t++) { let m = -Infinity; for (let b = 0; b < nm; b++) if (X[t * nm + b] > m) m = X[t * nm + b]; f[t] = m; } return f; };

  async function load(base) {
    if (lib) return lib;
    lib = await (await fetch((base || '') + 'known_clips.json?v=5', { cache: 'no-cache' })).json();
    refs = lib.refs.map((r) => {
      const q = Uint8Array.from(atob(r.mel), (c) => c.charCodeAt(0));
      const X = new Float32Array(q.length); for (let i = 0; i < q.length; i++) X[i] = lib.qoff + lib.qscale * q[i];
      const fm = frameMax(X, r.frames, lib.nmel); let mx = -Infinity; for (const v of fm) if (v > mx) mx = v;
      return { id: r.id, source: r.source, X, n: r.frames, fm, fileMax: mx, labels: r.labels };
    });
    return lib;
  }
  function bank(L) {         // query-independent per-offset stats for window length L
    if (banks[L]) return banks[L];
    const nm = lib.nmel;
    banks[L] = refs.map((R) => {
      const nw = R.n - L + 1; if (nw <= 0) return null;
      const isLock = lib.lock && L === lib.lock.L;
      const fl = new Float32Array(nw), norm = new Float32Array(nw), ok = new Uint8Array(nw), normB = isLock ? new Float32Array(nw) : null;
      const s1 = new Float64Array(nm), s2 = new Float64Array(nm), ft = new Float64Array(L);
      for (let j = 0; j < nw; j++) {
        let wm = -Infinity; for (let i = 0; i < L; i++) if (R.fm[j + i] > wm) wm = R.fm[j + i];
        const f = wm - lib.floor; fl[j] = f; let loud = 0;
        for (let i = 0; i < L; i++) if (R.fm[j + i] > f) loud++;
        ok[j] = (loud / L >= lib.loud_min && wm > R.fileMax - lib.silent) ? 1 : 0;
        if (!ok[j] && !isLock) continue;
        s1.fill(0); s2.fill(0); ft.fill(0); const o = j * nm;
        for (let d = 0; d < L * nm; d++) { const v = R.X[o + d] > f ? R.X[o + d] : f; const b = d % nm; s1[b] += v; s2[b] += v * v; ft[(d / nm) | 0] += v; }
        let s = 0, S2 = 0, G = 0, B2 = 0, F2 = 0;
        for (let b = 0; b < nm; b++) { s += s2[b] - s1[b] * s1[b] / L; S2 += s2[b]; G += s1[b]; B2 += s1[b] * s1[b]; }
        norm[j] = Math.sqrt(Math.max(s, 1e-9));
        if (isLock) { for (let i = 0; i < L; i++) F2 += ft[i] * ft[i]; normB[j] = Math.sqrt(Math.max(S2 - B2 / L - F2 / nm + G * G / (L * nm), 1e-9)); }
      }
      return { nw, fl, norm, ok, normB };
    });
    return banks[L];
  }
  // match(y8k, onWindow(win, i, total)) -> wins ; each win {t, L, ncc, tau, ref, labels}
  async function match(y8k, onWindow) {
    await load();
    const nm = lib.nmel, { M, n } = logmel(y8k);
    const lens = lib.lens.filter((L) => L <= n); if (!lens.length) return { n, wins: [] };
    const L = lens[lens.length - 1], D = L * nm, B = bank(L), tau = lib.tau[String(L)];
    const fm = frameMax(M, n, nm); let fileMax = -Infinity; for (const v of fm) if (v > fileMax) fileMax = v;
    const starts = []; for (let s = 0; s + L <= n; s += lib.step) starts.push(s);
    if (starts[starts.length - 1] !== n - L) starts.push(n - L);
    const LK = lib.lock && L === lib.lock.L ? lib.lock : null;
    const qc = new Float32Array(D), mean = new Float32Array(nm), wins = [], fmean = new Float32Array(L);
    for (let wi = 0; wi < starts.length; wi++) {
      const s = starts[wi]; let wm = -Infinity; for (let i = 0; i < L; i++) if (fm[s + i] > wm) wm = fm[s + i];
      const f = wm - lib.floor; let loud = 0; for (let i = 0; i < L; i++) if (fm[s + i] > f) loud++;
      let win = { t: s / 50, L, ncc: 0, tau };
      if (wm >= fileMax - lib.silent && loud / L >= lib.loud_min) {
        mean.fill(0);
        for (let i = 0; i < L; i++) for (let b = 0; b < nm; b++) { const v = M[(s + i) * nm + b]; mean[b] += v > f ? v : f; }
        for (let b = 0; b < nm; b++) mean[b] /= L;
        let qq = 0; for (let i = 0; i < L; i++) for (let b = 0; b < nm; b++) { const v0 = M[(s + i) * nm + b]; const v = (v0 > f ? v0 : f) - mean[b]; qc[i * nm + b] = v; qq += v * v; }
        qq = Math.sqrt(qq) + 1e-9; for (let d = 0; d < D; d++) qc[d] /= qq;
        let qb = null;
        if (LK) {   // double-centred (per-frame + per-band means removed) query for the offset lock
          qb = new Float32Array(D); let q2 = 0;
          for (let i = 0; i < L; i++) { let a = 0; for (let b = 0; b < nm; b++) a += qc[i * nm + b]; fmean[i] = a / nm; }
          for (let i = 0; i < L; i++) for (let b = 0; b < nm; b++) { const v = qc[i * nm + b] - fmean[i]; qb[i * nm + b] = v; q2 += v * v; }
          q2 = Math.sqrt(q2) + 1e-9; for (let d = 0; d < D; d++) qb[d] /= q2;
        }
        let bn = -1, bk = -1, bj = -1, ln = -1, lk = -1, lj = -1;
        for (let k = 0; k < refs.length; k++) {
          const Bk = B[k]; if (!Bk) continue; const X = refs[k].X;
          for (let j = 0; j < Bk.nw; j++) {
            const fl = Bk.fl[j], o = j * nm;
            if (qb) {
              let dot = 0, dotB = 0;
              for (let d = 0; d < D; d++) { let v = X[o + d]; if (v < fl) v = fl; dot += v * qc[d]; dotB += v * qb[d]; }
              const lc = dotB / Bk.normB[j]; if (lc > ln) { ln = lc; lk = k; lj = j; }
              if (!Bk.ok[j]) continue;
              const nc = dot / Bk.norm[j]; if (nc > bn) { bn = nc; bk = k; bj = j; }
            } else {
              if (!Bk.ok[j]) continue; let dot = 0;
              for (let d = 0; d < D; d++) { const v = X[o + d]; dot += (v > fl ? v : fl) * qc[d]; }
              const nc = dot / Bk.norm[j]; if (nc > bn) { bn = nc; bk = k; bj = j; }
            }
          }
        }
        win = bk >= 0 ? { t: s / 50, L, ncc: bn, tau, ref: refs[bk].id, refIdx: bk, labels: refs[bk].labels.slice(bj, bj + L) } : win;
        if (qb) { win.lncc = ln; win.lk = lk; win.lj = lj; }
      }
      wins.push(win);
      if (onWindow) await onWindow(win, wi, starts.length);
    }
    return { n, wins, lockWins: LK ? lockWins(wins, M, n, fileMax) : [] };
  }
  // offset lock: >= smin windows (lock similarity >= tl) agreeing on one (ref, offset) -> read reference labels along it
  // gain-robust similarity of two 1 s blocks (floor at block max - floor, per-frame + per-band means removed)
  const bA = new Float32Array(4096), bB = new Float32Array(4096);
  function dcBlock(X, o, Bl, nm, out) {
    let mx = -Infinity; for (let d = 0; d < Bl * nm; d++) if (X[o + d] > mx) mx = X[o + d];
    const f = mx - lib.floor, bm = new Float32Array(nm); let g = 0;
    for (let i = 0; i < Bl; i++) { let a = 0; for (let b = 0; b < nm; b++) { const v = X[o + i * nm + b] > f ? X[o + i * nm + b] : f; out[i * nm + b] = v; a += v; } a /= nm; for (let b = 0; b < nm; b++) { out[i * nm + b] -= a; bm[b] += out[i * nm + b]; } }
    let q = 0; for (let i = 0; i < Bl; i++) for (let b = 0; b < nm; b++) { const v = out[i * nm + b] - bm[b] / Bl; out[i * nm + b] = v; q += v * v; }
    return Math.sqrt(q) + 1e-9;
  }
  // offset lock: >= smin windows (lock similarity >= tl) agreeing on one (ref, offset); then the offset is verified
  // second by second (1 s blocks, averaged) and the reference labels are read only where it holds.
  function lockWins(wins, M, n, fileMax) {
    const P = lib.lock, nm = lib.nmel, L = P.L, Bl = P.block || 50, st = 10, H = [];
    for (const w of wins) {
      if (!(w.lncc >= P.tl)) continue; const s = Math.round(w.t * 50), d = w.lj - s;
      const h = H.find((h) => h.k === w.lk && Math.abs(h.d - d) <= P.tol);
      if (!h) H.push({ k: w.lk, d, s: [s], best: w.lncc }); else { h.s.push(s); h.best = Math.max(h.best, w.lncc); }
    }
    const fm = frameMax(M, n, nm), out = [];
    for (const h of H) {
      if (h.s.length < P.smin) continue;
      const lo = Math.min(...h.s), hi = Math.max(...h.s), R = refs[h.k];
      const acc = new Float32Array(n), cnt = new Uint16Array(n);
      for (let f = Math.max(0, lo - L); f <= Math.min(n - Bl, hi + 2 * L); f += st) {
        const j = f + h.d; if (j < 0 || j + Bl > R.n) continue;
        let bmax = -Infinity; for (let i = 0; i < Bl; i++) if (fm[f + i] > bmax) bmax = fm[f + i];
        let sim = 0;
        if (bmax >= fileMax - lib.silent) {
          const na = dcBlock(M, f * nm, Bl, nm, bA), nb = dcBlock(R.X, j * nm, Bl, nm, bB); let dot = 0;
          for (let d = 0; d < Bl * nm; d++) dot += bA[d] * bB[d]; sim = dot / (na * nb);
        }
        for (let i = f; i < f + Bl; i++) { acc[i] += sim; cnt[i]++; }
      }
      let labs = '';
      for (let f = 0; f < n; f++) { const j = f + h.d; labs += (cnt[f] && acc[f] / cnt[f] >= P.tb && j >= 0 && j < R.n) ? R.labels[j] : '.'; }
      out.push({ t: 0, L: n, ncc: Math.round(h.best * 1000) / 1000, tau: -1, w: h.s.length, lock: true, ref: R.id, refIdx: h.k, labels: labs });
    }
    return out;
  }
  function segments(wins, n) {   // frame voting -> segments (same as Python summarise)
    const votes = new Float32Array(n * 5), best = new Float32Array(n), lk = new Uint8Array(n), sk = new Uint8Array(n);
    for (const w of wins) {
      if (!(w.ncc >= w.tau)) continue; const a = Math.round(w.t * 50), wt = w.w || w.ncc;
      for (let i = 0; i < w.labels.length; i++) { const ch = w.labels[i]; if (ch !== '.' && a + i < n) { votes[(a + i) * 5 + (+ch)] += wt; if (w.lock) lk[a + i] = 1; else sk[a + i] = 1; if (w.ncc > best[a + i]) best[a + i] = w.ncc; } }
    }
    const segs = [];
    for (let t = 0; t < n; t++) {
      let bl = -1, bv = 0; for (let c = 0; c < 5; c++) if (votes[t * 5 + c] > bv) { bv = votes[t * 5 + c]; bl = c; }
      if (bl < 0) continue; const last = segs[segs.length - 1];
      if (last && last.c === bl && t - last.e <= 25) { last.e = t; last.ncc = Math.max(last.ncc, best[t]); last.lock = last.lock || !!lk[t]; last.strict = last.strict || !!sk[t]; } else segs.push({ c: bl, s: t, e: t, ncc: best[t], lock: !!lk[t], strict: !!sk[t] });
    }
    return segs.filter((g) => g.e - g.s >= 20).map((g) => ({ start: g.s / 50, end: (g.e + 1) / 50, label: lib.classes[g.c], ncc: g.ncc, lock: g.lock && !g.strict }));
  }
  const sourceOf = (id) => (refs.find((r) => r.id === id) || {}).source;
  return { load, match, segments, sourceOf, get lib() { return lib; } };
})();
if (typeof self !== 'undefined' && typeof window === 'undefined') {   // Web Worker mode
  self.onmessage = async (e) => {
    try {
      const { y8 } = e.data;
      const r = await Known.match(y8, (win, i, total) => { self.postMessage({ type: 'win', win, i, total }); });
      self.postMessage({ type: 'done', n: r.n, lockWins: r.lockWins, segments: Known.segments(r.wins.concat(r.lockWins), r.n), lib: { classes: Known.lib.classes } });
    } catch (err) { self.postMessage({ type: 'error', message: String(err && err.message || err) }); }
  };
}
