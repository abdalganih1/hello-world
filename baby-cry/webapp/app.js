'use strict';
const $ = (id) => document.getElementById(id);
const SR = 32000, WIN = 5 * SR, HOP = 2.5 * SR;
let cfg, session, busy = false;
ort.env.wasm.wasmPaths = new URL('ort/', location.href).href;   // self-hosted (same origin) — Safari-safe
ort.env.wasm.numThreads = 1;
ort.env.wasm.proxy = false;
const MODEL_URL = 'model.onnx?v=1';
const MB = (n) => (n / 1048576).toFixed(1);

function withTimeout(p, ms) { return Promise.race([p, new Promise((_, rej) => setTimeout(() => rej(new Error('timeout')), ms))]); }

// XHR download: reliable progress on iOS Safari, stall watchdog, retries. Cache Storage is best-effort only.
function xhrGet(url, onProgress) {
  return new Promise((resolve, reject) => {
    const x = new XMLHttpRequest(); let last = Date.now();
    x.open('GET', url, true); x.responseType = 'arraybuffer';
    x.onprogress = (e) => { last = Date.now(); onProgress(e.loaded, e.lengthComputable ? e.total : 0); };
    x.onload = () => { clearInterval(dog); (x.status >= 200 && x.status < 300 && x.response) ? resolve(new Uint8Array(x.response)) : reject(new Error('HTTP ' + x.status)); };
    x.onerror = () => { clearInterval(dog); reject(new Error('انقطع الاتصال')); };
    x.onabort = () => { clearInterval(dog); reject(new Error('توقف التنزيل بدون تقدم')); };
    const dog = setInterval(() => { if (Date.now() - last > 25000) x.abort(); }, 2000);
    x.send();
  });
}

async function getModelBytes(url, onProgress) {
  try {   // cached copy from a previous visit (never block on it)
    const c = await withTimeout(caches.open('cry-model-v2'), 3000);
    const r = await withTimeout(c.match(url), 3000);
    if (r) { const b = new Uint8Array(await withTimeout(r.arrayBuffer(), 15000)); if (b.length > 1e6) return b; }
  } catch {}
  let err;
  for (let k = 0; k < 3; k++) {
    try {
      const bytes = await xhrGet(url + (k ? '&r=' + k : ''), onProgress);
      try { const c = await withTimeout(caches.open('cry-model-v2'), 3000); withTimeout(c.put(url, new Response(bytes.slice(0))), 20000).catch(() => {}); } catch {}
      return bytes;
    } catch (e) { err = e; status(`إعادة محاولة التنزيل (${k + 2}/3)…`, 0); await new Promise((r) => setTimeout(r, 1000 * (k + 1))); }
  }
  throw err;
}

const store = {
  get(k, d) { try { const v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} },
};

function status(t, p) {
  $('status').textContent = t;
  $('prog').style.display = p == null ? 'none' : 'block';
  if (p != null) $('prog').firstElementChild.style.width = Math.round(p * 100) + '%';
}

async function init() {
  let step = 'الإعدادات';
  try {
    if (typeof ort === 'undefined') { step = 'مكتبة التحليل'; throw new Error('ما تحمّلت ملفات المكتبة'); }
    if (typeof WebAssembly !== 'object') { step = 'المتصفح'; throw new Error('المتصفح ما بيدعم WebAssembly — حدّث iOS/المتصفح'); }
    cfg = await (await fetch('config.json?v=2', { cache: 'no-cache' })).json();
    $('ver').textContent = `النموذج: ${cfg.model_name} · ${cfg.version}`;
    for (const c of cfg.classes) { const o = document.createElement('option'); o.value = c; o.textContent = cfg.ar[c]; $('truth').appendChild(o); }
    step = 'تنزيل النموذج (24MB)';
    status('جاري تنزيل النموذج (24MB، مرة وحدة بس)…', 0);
    const bytes = await getModelBytes(MODEL_URL, (got, tot) => status(tot ? `جاري تنزيل النموذج… ${Math.round(100 * got / tot)}% (${MB(got)}/${MB(tot)}MB)` : `جاري تنزيل النموذج… ${MB(got)}MB`, tot ? got / tot : null));
    step = 'مكتبة الأصوات المعروفة'; Known.load().catch((e) => console.warn('known clips', e));
    step = 'تشغيل محرك التحليل';
    status('جاري تجهيز محرك التحليل…', 1);
    session = await ort.InferenceSession.create(bytes, { executionProviders: ['wasm'], graphOptimizationLevel: 'all' });
    status('جاهز. سجّل بكاء أو اختار ملف (يوتيوب منزّل، تسجيل، …).');
  } catch (e) {
    console.error(e);
    status(`تعذّر التحميل بمرحلة «${step}»: ${e && e.message ? e.message : e}. جرّب تحدّث الصفحة على واي فاي، ولو بقيت المشكلة ابعتلي هالرسالة مع نوع الموبايل وإصدار iOS/أندرويد.`);
    const b = document.createElement('button'); b.className = 'ghost'; b.style.marginTop = '8px'; b.textContent = '🔄 إعادة المحاولة'; b.onclick = () => location.reload();
    $('status').after(b);
  }
  $('gkey').value = store.get('gkey', '');
  $('gkey').addEventListener('change', () => store.set('gkey', $('gkey').value.trim()));
  renderLog();
}

async function decodeToMono(arrayBuffer) {
  const AC = window.AudioContext || window.webkitAudioContext;
  const ac = new AC();
  const buf = await new Promise((res, rej) => { const p = ac.decodeAudioData(arrayBuffer, res, rej); if (p && p.catch) p.catch(rej); });
  ac.close && ac.close();
  // the training corpus (Donate-a-Cry) is 8 kHz telephone-band audio: band-limit the same way (-> 8 kHz -> 32 kHz)
  const render = async (b, rate) => {
    const off = new OfflineAudioContext(1, Math.ceil(b.duration * rate), rate);
    const src = off.createBufferSource(); src.buffer = b; src.connect(off.destination); src.start();
    return off.startRendering();
  };
  const b8 = await render(buf, 8000);
  const r = await render(b8, SR);
  return { y: r.getChannelData(0).slice(), y8: b8.getChannelData(0).slice() };
}

function rmsNormalize(x) {   // same as training: remove DC, -20 dBFS RMS on the analysed window
  let m = 0; for (const v of x) m += v; m /= x.length;
  let s = 0; for (let i = 0; i < x.length; i++) { x[i] -= m; s += x[i] * x[i]; }
  const g = 0.1 / (Math.sqrt(s / x.length) + 1e-9);
  for (let i = 0; i < x.length; i++) x[i] = Math.max(-1, Math.min(1, x[i] * g));
  return x;
}

const HOP_LIVE = SR;   // 1 s hop: finer time resolution for the live indicators
function windows(y) {
  const out = [];
  if (y.length <= WIN) { const w = new Float32Array(WIN); for (let i = 0; i < WIN; i++) w[i] = y[i % y.length]; out.push({ t: 0, w, len: y.length / SR }); return out; }
  for (let s = 0; s + WIN <= y.length; s += HOP_LIVE) out.push({ t: s / SR, w: y.subarray(s, s + WIN), len: 5 });
  const last = y.length - WIN; if (out[out.length - 1].t * SR < last) out.push({ t: last / SR, w: y.subarray(last), len: 5 });
  return out;
}

// ---------------- live state (updated while analysing, read while playing) ----------------
const COLORS = { hungry: '#e76f51', tired: '#7c6cd6', burping: '#2a9d8f', belly_pain: '#d62839', discomfort: '#d9a400' };
let live = null;

function knownWorker(y8) {
  return new Promise((resolve) => {
    let w;
    const onWin = (win, i, total) => { live.known.wins.push(win); live.known.prog = (i + 1) / total; live.dirty = true; };
    try { w = new Worker('known.js?v=6'); } catch (e) { w = null; }
    if (!w) {   // fallback: main thread
      Known.match(y8, async (win, i, total) => { onWin(win, i, total); if (i % 3 === 0) await new Promise((r) => setTimeout(r, 0)); })
        .then((r) => { live.known.wins.push(...r.lockWins); resolve(r.n); }).catch(() => resolve(0));
      return;
    }
    w.onmessage = (e) => {
      const m = e.data;
      if (m.type === 'win') onWin(m.win, m.i, m.total);
      else if (m.type === 'done') { live.known.wins.push(...(m.lockWins || [])); w.terminate(); resolve(m.n); }
      else if (m.type === 'error') { console.warn('worker', m.message); w.terminate(); resolve(0); }
    };
    w.postMessage({ y8 }, [y8.buffer]);
  });
}

function setupPlayer(file, kind) {
  const url = URL.createObjectURL(file);
  const v = $('player'), a = $('aplayer');
  [v, a].forEach((p) => { p.pause(); p.removeAttribute('src'); p.load(); });
  const isVideo = kind === 'video' || (file.type || '').startsWith('video');
  const p = isVideo ? v : a;
  v.classList.toggle('hidden', !isVideo); a.classList.toggle('hidden', isVideo);
  p.src = url; p.currentTime = 0;
  $('live').classList.remove('hidden');
  $('legend').innerHTML = cfg.classes.map((c) => `<span><i style="background:${COLORS[c]}"></i>${cfg.ar[c]}</span>`).join('');
  $('liveBars').innerHTML = cfg.classes.map((c) => `<div class="row" id="lb_${c}"><span>${cfg.ar[c]}</span><span class="track"><i style="width:0%;background:${COLORS[c]}"></i></span><span class="v">–</span></div>`).join('');
  setTimeout(() => $('live').scrollIntoView({ behavior: 'smooth', block: 'start' }), 50);
  const tryPlay = p.play(); if (tryPlay && tryPlay.catch) tryPlay.catch(() => {});
  return p;
}

async function analyse(arrayBuffer, sourceName, file, kind) {
  if (busy || !session) return; busy = true;
  $('result').classList.add('hidden');
  const player = file ? setupPlayer(file, kind) : null;
  live = { player, dur: 0, model: [], known: { wins: [], n: 0, prog: 0, done: false }, modelProg: 0, dirty: true, segs: [] };
  requestAnimationFrame(tick);
  try {
    status('جاري فك الصوت…', 0.05);
    const dec = await decodeToMono(arrayBuffer); const y = dec.y;
    if (y.length < 0.8 * SR) throw new Error('المقطع أقصر من 0.8 ثانية');
    const maxSec = 600; const yy = y.length > maxSec * SR ? y.slice(0, maxSec * SR) : y;
    live.dur = yy.length / SR;
    const y8 = dec.y8.slice(0, Math.min(dec.y8.length, 240 * 8000));   // known-recordings matching: first 4 min
    live.known.n = Math.max(0, 1 + Math.floor((y8.length - 512) / 160));
    const knownP = knownWorker(y8).then((n) => { live.known.done = true; live.dirty = true; });
    const ws = windows(yy); const res = [];
    for (let i = 0; i < ws.length; i++) {
      const w = rmsNormalize(Float32Array.from(ws[i].w));
      const out = await session.run({ wav: new ort.Tensor('float32', w, [1, WIN]) });
      const r = { t: ws[i].t, len: ws[i].len, cry: out.cry.data[0], probs: Array.from(out.probs.data) };
      res.push(r); live.model.push(r); live.modelProg = (i + 1) / ws.length; live.dirty = true;
      status(`جاري التحليل… النموذج ${Math.round(100 * live.modelProg)}% · المطابقة ${Math.round(100 * live.known.prog)}%`, (live.modelProg + live.known.prog) / 2);
      await new Promise((r) => setTimeout(r, 0));
    }
    while (!live.known.done) { status(`جاري التحليل… المطابقة مع التسجيلات المعروفة ${Math.round(100 * live.known.prog)}%`, 0.5 + live.known.prog / 2); await new Promise((r) => setTimeout(r, 150)); }
    await knownP;
    const segs = Known.segments(live.known.wins, live.known.n); live.segs = segs; live.dirty = true;
    const hits = live.known.wins.filter((w) => w.ncc >= w.tau);
    const known = { matched: segs.length > 0, segments: segs, refs: [...new Set(hits.map((w) => w.ref))].map((id) => ({ id, source: Known.sourceOf(id) })),
                    maxNcc: Math.max(0, ...live.known.wins.map((w) => w.ncc)), tau: (live.known.wins[0] || {}).tau || 0 };
    show(res, yy, sourceName, known);
    { const m = incFromResult(res, known); if (m) incSend(m[0], m[1]); }
    status(`تم. مدة المقطع ${(yy.length / SR).toFixed(1)} ثانية — شغّل المقطع لتشوف التحليل لحظة بلحظة.`);
  } catch (e) {
    console.error(e); status('ما قدرت حلّل الملف: ' + (e.message || e) + ' — جرّب صيغة mp3/m4a/wav.');
  } finally { busy = false; }
}

// what the analysis says at time t (seconds)
function stateAt(t) {
  const out = { known: null, model: null };
  const K = live.known, f = Math.round(t * 50);
  if (K.wins.length && f < K.n) {
    const votes = new Float32Array(5); let best = 0;
    for (const w of K.wins) {
      if (!(w.ncc >= w.tau)) continue; const a = Math.round(w.t * 50), i = f - a;
      if (i < 0 || i >= w.labels.length) continue; const ch = w.labels[i];
      if (ch !== '.') { votes[+ch] += (w.w || w.ncc); best = Math.max(best, w.ncc); }
    }
    let bl = -1, bv = 0; for (let c = 0; c < 5; c++) if (votes[c] > bv) { bv = votes[c]; bl = c; }
    // stick to the segment label (smooths the short gaps between bursts)
    const seg = (live.segs.length ? live.segs : Known.segments(K.wins, K.n)).find((g) => t >= g.start && t <= g.end);
    if (seg) out.known = { label: seg.label, ncc: seg.ncc, inSeg: true, lock: seg.lock };
    else if (bl >= 0) out.known = { label: cfg.classes[bl], ncc: best };
  }
  const ws = live.model.filter((r) => t >= r.t && t <= r.t + Math.max(r.len, 1));
  if (ws.length) {
    const p = new Array(5).fill(0); let cry = 0, W = 0;
    for (const r of ws) { const c = r.t + r.len / 2, wt = Math.max(0.05, 1 - Math.abs(t - c) / (r.len / 2 + 0.5)); r.probs.forEach((v, j) => p[j] += wt * v); cry += wt * r.cry; W += wt; }
    out.model = { probs: p.map((v) => v / W), cry: cry / W };
  }
  return out;
}

let lastT = -1;
function tick() {
  if (!live) return;
  const p = live.player, t = p ? p.currentTime : 0;
  if (live.dirty || Math.abs(t - lastT) > 0.03) { renderLive(t); lastT = t; live.dirty = false; }
  requestAnimationFrame(tick);
}

function renderLive(t) {
  const dur = live.dur || (live.player && live.player.duration) || 1;
  $('nowTime').textContent = `${t.toFixed(1)} / ${dur.toFixed(1)} s`;
  const st = stateAt(t);
  if (live.player && !live.player.paused) { const m = incFromState(st); if (m) incSend(m[0], m[1]); }
  const setBar = (c, v, txt) => { const r = $('lb_' + c); if (!r) return; r.querySelector('i').style.width = (100 * v).toFixed(1) + '%'; r.querySelector('.v').textContent = txt; r.classList.toggle('on', v > 0 && txt !== '–'); };
  const cryv = st.model ? st.model.cry : 0;
  $('cryBar').style.width = Math.min(100, 100 * Math.min(1, cryv / Math.max(cfg.cry_threshold * 10, 0.1))).toFixed(0) + '%';
  $('cryV').textContent = st.model ? (cryv >= cfg.cry_threshold ? 'في بكاء' : 'هادي') : '…';
  if (st.known) {
    $('nowSrc').textContent = '🎯 تسجيل معروف'; $('nowSrc').className = 'tag ok';
    $('nowLabel').textContent = cfg.ar[st.known.label]; $('nowLabel').style.color = COLORS[st.known.label];
    $('nowSub').textContent = st.known.lock ? 'السبب حسب المصدر · متزامن مع التسجيل (تسجيل مايك)' : `السبب حسب المصدر · تشابه ${(st.known.ncc * 100).toFixed(0)}%`;
    cfg.classes.forEach((c) => setBar(c, c === st.known.label ? st.known.ncc : 0, c === st.known.label ? (st.known.ncc * 100).toFixed(0) + '%' : '0%'));
  } else if (st.model) {
    const pr = st.model.probs, j = pr.indexOf(Math.max(...pr)), crying = st.model.cry >= cfg.cry_threshold;
    $('nowSrc').textContent = 'النموذج العام'; $('nowSrc').className = 'tag unc';
    $('nowLabel').style.color = '';
    $('nowLabel').textContent = !crying ? 'ما في بكاء هلّق' : (pr[j] < cfg.uncertain_threshold ? 'غير متأكد' : cfg.ar[cfg.classes[j]]);
    $('nowSub').textContent = !crying ? '' : (pr[j] < cfg.uncertain_threshold ? `أقرب احتمال: ${cfg.ar[cfg.classes[j]]} · ` : '') + 'صوت غير موجود بالمكتبة — تقدير النموذج العام (دقته قريبة من التخمين)';
    cfg.classes.forEach((c, k) => setBar(c, crying ? pr[k] : pr[k] * 0.25, (pr[k] * 100).toFixed(0) + '%'));
  } else {
    $('nowSrc').textContent = ''; $('nowLabel').style.color = ''; $('nowLabel').textContent = 'جاري التحليل…'; $('nowSub').textContent = '';
    cfg.classes.forEach((c) => setBar(c, 0, '–'));
  }
  // timeline: known segments + cry level + analysed region + playhead
  const segs = live.known.done ? live.segs : Known.segments(live.known.wins, live.known.n);
  $('tlKnown').innerHTML = segs.map((g) => `<b style="left:${(100 * g.start / dur).toFixed(2)}%;width:${(100 * (g.end - g.start) / dur).toFixed(2)}%;background:${COLORS[g.label]}" title="${cfg.ar[g.label]}"></b>`).join('');
  const cv = $('tlCry'), ctx = cv.getContext('2d'); const Wd = cv.clientWidth, Ht = cv.clientHeight;
  if (cv.width !== Wd * 2) { cv.width = Wd * 2; cv.height = Ht * 2; }
  ctx.clearRect(0, 0, cv.width, cv.height); ctx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue('--acc') || '#0f766e';
  for (const r of live.model) { const c = r.t + r.len / 2, x = cv.width * (c - 0.5) / dur, h = cv.height * Math.min(1, r.cry / Math.max(cfg.cry_threshold * 10, 0.1)); ctx.globalAlpha = r.cry >= cfg.cry_threshold ? 0.9 : 0.3; ctx.fillRect(x, cv.height - h, Math.max(2, cv.width / dur * 0.9), h); }
  ctx.globalAlpha = 1;
  const analysed = Math.min(1, live.known.done ? 1 : live.known.prog);
  $('tlDone').style.width = (100 * analysed).toFixed(1) + '%';
  $('playhead').style.left = (100 * Math.min(1, t / dur)).toFixed(2) + '%';
}

function show(res, y, sourceName, known) {
  const thr = cfg.cry_threshold;
  let cryW = res.filter((r) => r.cry >= thr);
  const noCry = cryW.length === 0;
  const agg = new Array(cfg.classes.length).fill(0); let wsum = 0;
  for (const r of (noCry ? res : cryW)) { const w = noCry ? 1 : r.cry; r.probs.forEach((p, j) => agg[j] += w * p); wsum += w; }
  agg.forEach((_, j) => agg[j] /= wsum);
  const order = agg.map((p, j) => [p, j]).sort((a, b) => b[0] - a[0]);
  const top = order[0], cls = cfg.classes[top[1]];
  const uncertain = top[0] < cfg.uncertain_threshold;
  $('result').classList.remove('hidden');
  if (noCry) {
    $('rTitle').textContent = 'النتيجة';
    $('rLabel').textContent = 'ما في بكاء رضيع واضح 🤔';
    $('rConf').innerHTML = `أعلى احتمال بكاء بالمقطع ${(Math.max(...res.map((r) => r.cry)) * 100).toFixed(0)}% (العتبة ${(thr * 100).toFixed(0)}%). الأعمدة تحت للمقطع كامل للاطلاع بس.`;
  } else {
    $('rTitle').textContent = 'السبب المرجّح';
    $('rLabel').innerHTML = (uncertain ? 'غير متأكد' : cfg.ar[cls]) + (uncertain ? `<span class="tag unc">أقرب احتمال: ${cfg.ar[cls]}</span>` : `<span class="tag ok">ثقة ${(top[0] * 100).toFixed(0)}%</span>`);
    $('rConf').textContent = uncertain ? `أعلى ثقة ${(top[0] * 100).toFixed(0)}% أقل من عتبة ${(cfg.uncertain_threshold * 100).toFixed(0)}% — النموذج ما بيقدر يحسم.` :
      `الاحتمال الثاني: ${cfg.ar[cfg.classes[order[1][1]]]} (${(order[1][0] * 100).toFixed(0)}%)`;
  }
  $('bars').innerHTML = order.map(([p, j]) => `<div class="row"><span>${cfg.ar[cfg.classes[j]]}</span><span class="track"><i style="width:${(p * 100).toFixed(1)}%"></i></span><span class="v">${(p * 100).toFixed(0)}%</span></div>`).join('');
  $('timeline').innerHTML = res.map((r) => `<i class="${r.cry >= thr ? '' : 'no'}" title="${r.t.toFixed(1)}s: ${(r.cry * 100).toFixed(0)}%" style="height:${Math.max(6, r.cry * 100)}%"></i>`).join('');
  $('segInfo').textContent = noCry ? '' : `تحلّلت ${cryW.length} من ${res.length} نوافذ فيها بكاء.`;
  renderKnown(known);
  $('barsTitle').textContent = known && known.matched ? 'تقدير النموذج العام للمقطع كامل (للمقارنة بس):' : '';
  if (known && known.matched) {
    const labs = [...new Set(known.segments.map((g) => g.label))];
    $('rTitle').textContent = '🎯 صوت معروف — السبب حسب المصدر';
    $('rLabel').innerHTML = labs.length === 1 ? cfg.ar[labs[0]] + '<span class="tag ok">مطابقة تامة</span>' : `${known.segments.length} أصوات معروفة<span class="tag ok">مطابقة تامة</span>`;
    $('rConf').textContent = 'هاد الصوت مطابق لتسجيل معروف، والتصنيف هو اللي قاله المصدر لكل مقطع:';
  }
  const truth = $('truth').value;
  if (truth) {
    const log = store.get('log', []);
    log.unshift({ date: new Date().toISOString().slice(0, 16).replace('T', ' '), src: $('src').value.trim() || sourceName || '', truth,
      pred: (known && known.matched && new Set(known.segments.map((g) => g.label)).size === 1) ? known.segments[0].label : (noCry ? 'no_cry' : (uncertain ? 'uncertain' : cls)),
      top: (known && known.matched && new Set(known.segments.map((g) => g.label)).size === 1) ? known.segments[0].label : cls, via: known && known.matched ? 'known' : 'model', conf: +top[0].toFixed(3), cry_windows: cryW.length, windows: res.length, model: cfg.version });
    store.set('log', log); renderLog();
  }
  const key = store.get('gkey', '');
  if (key && !noCry) geminiDecision(key, y, cryW.length ? cryW : res);
  else $('gemini').classList.add('hidden');
}

function renderKnown(k) {
  const box = $('known');
  if (!k || !k.matched) { box.innerHTML = k ? `<div class="small">🎯 ما في تطابق مع التسجيلات المعروفة (أعلى تشابه ${(k.maxNcc * 100).toFixed(0)}%، العتبة ${(k.tau * 100).toFixed(0)}%) — النتيجة من النموذج العام.</div>` : ''; return; }
  const fmt = (t) => t.toFixed(1);
  box.innerHTML = '<h2 style="font-size:.95rem;margin:0 0 6px">🎯 تطابق مع تسجيل معروف</h2>' +
    '<table><tr><th>الوقت (ث)</th><th>السبب حسب المصدر</th><th>التشابه</th></tr>' +
    k.segments.map((g) => `<tr><td><span dir="ltr">${fmt(g.start)} → ${fmt(g.end)}</span></td><td><b>${cfg.ar[g.label]}</b></td><td>${g.lock ? 'متزامن 🎙️' : (g.ncc * 100).toFixed(0) + '%'}</td></tr>`).join('') + '</table>' +
    `<div class="small" style="margin-top:6px">المصدر: ${k.refs.map((r) => esc(r.source || r.id)).join(' · ')}. هي <b>مطابقة لنفس التسجيل</b> (بصمة صوتية)، مو فهم لصوت طفل جديد. تسميات هالمقاطع من طريقة Dunstan، وهي طريقة غير مثبتة علمياً.</div>`;
}

function renderLog() {
  const log = store.get('log', []);
  const name = (c) => (cfg && cfg.ar[c]) || ({ no_cry: 'ما في بكاء', uncertain: 'غير متأكد' })[c] || c;
  const scored = log.filter((r) => r.pred !== 'no_cry');
  const hit = scored.filter((r) => r.top === r.truth).length;
  $('tally').textContent = log.length ? `عدد الاختبارات ${log.length} · صح (أعلى احتمال) ${hit}/${scored.length}` + (scored.length ? ` = ${(100 * hit / scored.length).toFixed(0)}% (التخمين العشوائي ≈ 20%)` : '') : 'ما في اختبارات محفوظة بعد.';
  $('log').innerHTML = log.length ? '<tr><th>المصدر</th><th>الحقيقي</th><th>المتوقع</th><th></th></tr>' + log.slice(0, 50).map((r) =>
    `<tr><td>${esc(r.src).slice(0, 28)}</td><td>${name(r.truth)}</td><td>${name(r.top)} ${(r.conf * 100).toFixed(0)}%</td><td class="${r.top === r.truth ? 'yes' : 'no'}">${r.top === r.truth ? '✓' : '✗'}</td></tr>`).join('') : '';
}
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

$('exportBtn').onclick = () => {
  const log = store.get('log', []); if (!log.length) return;
  const keys = Object.keys(log[0]);
  const csv = [keys.join(','), ...log.map((r) => keys.map((k) => `"${String(r[k]).replace(/"/g, '""')}"`).join(','))].join('\n');
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['﻿' + csv], { type: 'text/csv' })); a.download = 'cry_tests.csv'; a.click();
};
$('clearBtn').onclick = () => { if (confirm('مسح كل الاختبارات المحفوظة؟')) { store.set('log', []); renderLog(); } };

$('file').addEventListener('change', async (e) => {
  const f = e.target.files[0]; if (!f) return;
  e.target.value = '';
  analyse(await f.arrayBuffer(), f.name, f);
});

let rec = null, recTimer = null;
$('recBtn').onclick = async () => {
  if (rec) { rec.stop(); return; }
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } });
    const chunks = []; rec = new MediaRecorder(stream);
    rec.ondataavailable = (e) => e.data.size && chunks.push(e.data);
    rec.onstop = async () => {
      stream.getTracks().forEach((t) => t.stop()); clearInterval(recTimer);
      $('recBtn').className = 'primary'; $('recBtn').textContent = '🎙️ سجّل من المايك'; rec = null;
      const blob = new Blob(chunks, { type: chunks[0] && chunks[0].type });
      const dl = $('recDl'); if (dl) { if (dl.href) URL.revokeObjectURL(dl.href); dl.href = URL.createObjectURL(blob); dl.download = 'mic-recording.' + ((blob.type || '').includes('mp4') ? 'm4a' : 'webm'); dl.classList.remove('hidden'); }
      analyse(await blob.arrayBuffer(), 'تسجيل مايك', blob, 'audio');
    };
    rec.start(); let s = 0;
    $('recBtn').className = 'rec'; $('recBtn').textContent = '⏹️ وقّف (0 ث)';
    recTimer = setInterval(() => { s++; $('recBtn').textContent = `⏹️ وقّف (${s} ث)`; if (s >= 30) rec && rec.stop(); }, 1000);
  } catch (e) { status('ما في صلاحية للمايك: ' + e.message); }
};

// ---- optional: Gemini Decision 1 (user's own key, audio goes to Google) ----
function wav16k(y32, segs) {
  const parts = []; let total = 0;
  for (const s of segs) { const a = Math.floor(s.t * SR), b = Math.min(y32.length, a + WIN); if (total + (b - a) > 30 * SR) break; parts.push(y32.subarray(a, b)); total += b - a; }
  const n = Math.floor(total / 2), buf = new ArrayBuffer(44 + n * 2), v = new DataView(buf);
  const W = (o, s) => [...s].forEach((c, i) => v.setUint8(o + i, c.charCodeAt(0)));
  W(0, 'RIFF'); v.setUint32(4, 36 + n * 2, true); W(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
  v.setUint32(24, 16000, true); v.setUint32(28, 32000, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); W(36, 'data'); v.setUint32(40, n * 2, true);
  let k = 0; const flat = new Float32Array(total); let o = 0; for (const p of parts) { flat.set(p, o); o += p.length; }
  for (let i = 0; i < n; i++) { const x = Math.max(-1, Math.min(1, flat[i * 2])); v.setInt16(44 + i * 2, x * 32767, true); }
  let bin = ''; const bytes = new Uint8Array(buf); for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
  return btoa(bin);
}

async function geminiDecision(key, y, segs) {
  const box = $('gemini'); box.classList.remove('hidden'); box.innerHTML = '<div class="small">Gemini Decision 1: جاري الإرسال…</div>';
  const criteria = {}; cfg.classes.forEach((c) => criteria[c] = cfg.en[c]);
  try {
    const t0 = performance.now();
    const r = await fetch('https://generativelanguage.googleapis.com/v1beta/decisions', {
      method: 'POST', headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
      body: JSON.stringify({ model: 'gemini-decision-1', input: [{ type: 'audio', data: wav16k(y, segs), mime_type: 'audio/wav' }],
        questions: { reason: { type: 'choice', instructions: 'The audio is an infant crying. Based only on the acoustic characteristics of the cry, what is the most likely reason the baby is crying?', criteria } } }),
    });
    const d = await r.json(); if (!r.ok) throw new Error((d.error && d.error.message) || r.status);
    const pr = d.answers.reason.probabilities; const ms = Math.round(performance.now() - t0);
    const ord = cfg.classes.map((c) => [pr[c] || 0, c]).sort((a, b) => b[0] - a[0]);
    box.innerHTML = `<h2 style="font-size:.95rem;margin:0 0 6px">Gemini Decision 1 (أونلاين · ${ms}ms)</h2><div class="bars">` +
      ord.map(([p, c]) => `<div class="row"><span>${cfg.ar[c]}</span><span class="track"><i style="width:${(p * 100).toFixed(1)}%;background:var(--warn)"></i></span><span class="v">${(p * 100).toFixed(0)}%</span></div>`).join('') + '</div>';
  } catch (e) { box.innerHTML = `<div class="small">Gemini Decision 1: فشل الطلب — ${esc(e.message || e)}</div>`; }
}

init();

// timeline click / drag -> seek
(() => {
  const tl = $('tl'); if (!tl) return;
  const seek = (e) => { if (!live || !live.player) return; const r = tl.getBoundingClientRect(); const x = ((e.touches ? e.touches[0].clientX : e.clientX) - r.left) / r.width; live.player.currentTime = Math.max(0, Math.min(1, x)) * (live.dur || live.player.duration || 0); live.dirty = true; };
  tl.addEventListener('pointerdown', (e) => { seek(e); tl.setPointerCapture && tl.setPointerCapture(e.pointerId); tl.onpointermove = seek; });
  tl.addEventListener('pointerup', () => { tl.onpointermove = null; });
})();


// ---------------- link with the smart incubator (Cloudflare Worker -> ESP8266) ----------------
const INC_DEFAULT = 'https://incubator.abdalganih1.workers.dev';
const INC_SHORT = { hungry: 'جوع', tired: 'نعاس', burping: 'تجشؤ', belly_pain: 'مغص', discomfort: 'انزعاج' };   // short: the board keeps 40 bytes
const inc = { last: '', lastAt: 0, anyAt: 0 };
const incUrl = () => (store.get('incUrl', '') || INC_DEFAULT).replace(/\/+$/, '');
function incStatus(t, bad) { const e = $('incSt'); if (e) { e.textContent = t; e.style.color = bad ? '#c0392b' : ''; } }
async function incSend(type, conf, force) {
  if (!force && !store.get('incOn', false)) return;
  const key = store.get('incKey', ''); if (!key) { incStatus('حط مفتاح الاستخدام لتنبعت النتائج للحاضنة.', true); return; }
  const now = Date.now();
  if (!force && ((type === inc.last && now - inc.lastAt < 10000) || now - inc.anyAt < 3000)) return;
  inc.last = type; inc.lastAt = inc.anyAt = now;
  try {
    const r = await fetch(incUrl() + '/api/cmd', { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Key': key },
      body: JSON.stringify({ cry: { type, confidence: Math.max(0, Math.min(1, +conf || 0)) } }) });
    if (r.status === 401) incStatus('المفتاح غلط (USER_KEY).', true);
    else if (!r.ok) incStatus('السيرفر رجّع خطأ ' + r.status, true);
    else incStatus(`انبعت للحاضنة: ${type} · ${new Date().toLocaleTimeString('ar')} (بيوصل للبورد خلال ~4 ثواني)`);
  } catch (e) { incStatus('ما قدرت أوصل لسيرفر الحاضنة.', true); }
}
// what to send for the current moment of playback, and for a finished analysis
function incFromState(st) {
  if (st.known) return [INC_SHORT[st.known.label] || st.known.label, st.known.ncc];
  if (st.model && st.model.cry >= cfg.cry_threshold) return ['بكاء', Math.min(1, st.model.cry)];
  return null;
}
function incFromResult(res, known) {
  if (known && known.matched && known.segments.length) {
    const d = {}; for (const g of known.segments) d[g.label] = (d[g.label] || 0) + g.end - g.start;
    const lab = Object.keys(d).sort((a, b) => d[b] - d[a])[0];
    return [INC_SHORT[lab], Math.max(...known.segments.filter((g) => g.label === lab).map((g) => g.ncc))];
  }
  const mx = Math.max(0, ...res.map((r) => r.cry));
  return mx >= cfg.cry_threshold ? ['بكاء', Math.min(1, mx)] : null;
}
(() => {
  if (!$('incUrl')) return;
  $('incUrl').value = store.get('incUrl', '') || INC_DEFAULT; $('incKey').value = store.get('incKey', ''); $('incOn').checked = store.get('incOn', false);
  $('incOpen').href = incUrl();
  $('incUrl').addEventListener('change', () => { store.set('incUrl', $('incUrl').value.trim()); $('incOpen').href = incUrl(); });
  $('incKey').addEventListener('change', () => store.set('incKey', $('incKey').value.trim()));
  $('incOn').addEventListener('change', () => store.set('incOn', $('incOn').checked));
  $('incTest').onclick = async () => {
    store.set('incUrl', $('incUrl').value.trim()); store.set('incKey', $('incKey').value.trim());
    try {
      const s = await (await fetch(incUrl() + '/api/status')).json();
      const dev = !s.status ? 'السيرفر شغّال، بس البورد لسا ما بعت بيانات.' : (s.online ? `البورد متصل · الحرارة ${s.status.temp ?? '--'}°C` : `البورد غير متصل (آخر تحديث قبل ${s.age_s} ث)`);
      incStatus(dev);
      if ($('incKey').value.trim()) await incSend('تجربة', 1, true);
    } catch (e) { incStatus('ما قدرت أوصل لسيرفر الحاضنة. تأكد من الرابط.', true); }
  };
})();
