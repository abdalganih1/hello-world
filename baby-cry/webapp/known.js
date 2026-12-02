'use strict';
// Known-recordings matcher (same algorithm as src/known_clips.py): exact-sound recognition, not generalisation.
const Known = (() => {
  let lib = null, refs = null;
  const N = 512, HALF = 257;
  // ---- radix-2 real FFT power spectrum ----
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
  function logmel(y8k) {     // -> {M: Float32Array(frames*nmel), n}
    const hop = lib.hop, nm = lib.nmel, n = Math.max(0, 1 + Math.floor((y8k.length - N) / hop));
    const M = new Float32Array(n * nm), P = new Float32Array(HALF), fr = new Float32Array(N);
    for (let t = 0; t < n; t++) {
      fr.set(y8k.subarray(t * hop, t * hop + N)); power(fr, P);
      for (let m = 0; m < nm; m++) { const [s0, w] = lib.melfb[m]; let acc = 0; for (let i = 0; i < w.length; i++) acc += w[i] * P[s0 + i]; M[t * nm + m] = Math.log(acc + 1e-6); }
    }
    return { M, n };
  }
  function prep(M, n) {    // floor at file max - FLOOR; loud flag per frame
    const nm = lib.nmel; let mx = -Infinity; for (const v of M) if (v > mx) mx = v;
    const fl = mx - lib.floor, X = new Float32Array(M.length), loud = new Uint8Array(n);
    for (let t = 0; t < n; t++) { let fm = -Infinity; for (let b = 0; b < nm; b++) { const v = M[t * nm + b]; X[t * nm + b] = v > fl ? v : fl; if (v > fm) fm = v; } loud[t] = fm > fl ? 1 : 0; }
    return { X, loud, n };
  }
  async function load() {
    if (lib) return lib;
    lib = await (await fetch('known_clips.json?v=2', { cache: 'no-cache' })).json();
    const L = lib.win, nm = lib.nmel;
    refs = lib.refs.map((r) => {
      const q = Uint8Array.from(atob(r.mel), (c) => c.charCodeAt(0));
      const M = new Float32Array(q.length); for (let i = 0; i < q.length; i++) M[i] = lib.qoff + lib.qscale * q[i];
      const { X, loud, n } = prep(M, r.frames);
      const nw = n - L + 1, norm = new Float32Array(Math.max(0, nw)), ok = new Uint8Array(Math.max(0, nw));
      const s1 = new Float64Array(nm), s2 = new Float64Array(nm); let lc = 0;
      for (let t = 0; t < n; t++) {
        for (let b = 0; b < nm; b++) { const v = X[t * nm + b]; s1[b] += v; s2[b] += v * v; } lc += loud[t];
        if (t >= L) { for (let b = 0; b < nm; b++) { const v = X[(t - L) * nm + b]; s1[b] -= v; s2[b] -= v * v; } lc -= loud[t - L]; }
        if (t >= L - 1) { let s = 0; for (let b = 0; b < nm; b++) s += s2[b] - s1[b] * s1[b] / L; norm[t - L + 1] = Math.sqrt(Math.max(s, 1e-9)); ok[t - L + 1] = lc / L >= lib.loud_min ? 1 : 0; }
      }
      return { id: r.id, source: r.source, X, norm, ok, nw, labels: r.labels, segments: r.segments };
    });
    return lib;
  }
  async function match(y8k, onProgress) {
    await load();
    const L = lib.win, nm = lib.nmel, D = L * nm;
    const { M, n } = logmel(y8k); const { X: Q, loud } = prep(M, n);
    const votes = new Float32Array(n * 5), best = new Float32Array(n), wins = [];
    const qc = new Float32Array(D), mean = new Float32Array(nm);
    const starts = []; for (let s = 0; s + L <= n; s += lib.step) starts.push(s);
    for (let wi = 0; wi < starts.length; wi++) {
      const s = starts[wi]; let lc = 0; for (let t = s; t < s + L; t++) lc += loud[t];
      if (lc / L < lib.loud_min) { wins.push({ t: s / 50, ncc: 0 }); continue; }
      mean.fill(0); for (let i = 0; i < L; i++) for (let b = 0; b < nm; b++) mean[b] += Q[(s + i) * nm + b];
      for (let b = 0; b < nm; b++) mean[b] /= L;
      let qq = 0; for (let i = 0; i < L; i++) for (let b = 0; b < nm; b++) { const v = Q[(s + i) * nm + b] - mean[b]; qc[i * nm + b] = v; qq += v * v; }
      qq = Math.sqrt(qq) + 1e-9; for (let d = 0; d < D; d++) qc[d] /= qq;
      let bn = -1, bk = -1, bj = -1;
      for (let k = 0; k < refs.length; k++) {
        const R = refs[k], X = R.X;
        for (let j = 0; j < R.nw; j++) {
          if (!R.ok[j]) continue;
          let dot = 0; const o = j * nm; for (let d = 0; d < D; d++) dot += X[o + d] * qc[d];
          const nc = dot / R.norm[j]; if (nc > bn) { bn = nc; bk = k; bj = j; }
        }
      }
      wins.push({ t: s / 50, ncc: bn, ref: refs[bk].id, ref_t: bj / 50 });
      if (bn >= lib.tau) {
        const labs = refs[bk].labels;
        for (let i = 0; i < L; i++) { const ch = labs[bj + i]; if (ch && ch !== '.') { votes[(s + i) * 5 + (+ch)] += bn; if (bn > best[s + i]) best[s + i] = bn; } }
      }
      if (onProgress && wi % 4 === 0) { onProgress((wi + 1) / starts.length); await new Promise((r) => setTimeout(r, 0)); }
    }
    // frames -> segments
    const segs = [];
    for (let t = 0; t < n; t++) {
      let bl = -1, bv = 0; for (let c = 0; c < 5; c++) if (votes[t * 5 + c] > bv) { bv = votes[t * 5 + c]; bl = c; }
      if (bl < 0) continue;
      const last = segs[segs.length - 1];
      if (last && last.c === bl && t - last.e <= 25) { last.e = t; last.ncc = Math.max(last.ncc, best[t]); }
      else segs.push({ c: bl, s: t, e: t, ncc: best[t] });
    }
    const out = segs.filter((g) => g.e - g.s >= 25).map((g) => ({ start: g.s / 50, end: (g.e + 1) / 50, label: lib.classes[g.c], ncc: g.ncc }));
    const hits = wins.filter((w) => w.ncc >= lib.tau);
    return { matched: out.length > 0, segments: out, refs: [...new Set(hits.map((w) => w.ref))].map((id) => refs.find((r) => r.id === id)),
             maxNcc: Math.max(0, ...wins.map((w) => w.ncc)), tau: lib.tau };
  }
  return { load, match };
})();
