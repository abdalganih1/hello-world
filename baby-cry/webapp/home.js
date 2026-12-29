'use strict';
// The unified home: 24 h listening on this device + live state and control of the incubator (Cloudflare Worker API).
const API = 'https://incubator.abdalganih1.workers.dev';
const NAME = { hungry: 'جوع', tired: 'نعاس', burping: 'تجشؤ', belly_pain: 'مغص', discomfort: 'انزعاج' };   // short: the board keeps 40 bytes
const TIP = { 'جوع': 'جرّب الرضاعة.', 'نعاس': 'هدّيه وخفّف الضو والصوت.', 'تجشؤ': 'ارفعه وجشّيه.', 'مغص': 'مسّد بطنه بهدوء.', 'انزعاج': 'شوف الحفاض والحرارة ووضعيته.' };
const ALARM = { sensor: ['حساس الحرارة ما عم يقرا', 'السخان انطفى للأمان. شوف وصلة DHT22.'], over_temp: ['الحرارة عالية', 'السخان انطفى للأمان.'], low_temp: ['الحرارة واطية', 'صار إلها ربع ساعة تحت المطلوب.'] };
// minimum cry score for each sensitivity. Measured on ESC-50: catches 97 / 95 / 82 % of cries, false on 18 / 11 / 3 of 1960 other sounds
const SENS = { high: 0.03, mid: 0.05, low: 0.15 };
// AudioSet classes the same model already scores -> what else is heard right now
const SOUNDS = [['كلام', 0, 1, 2, 3, 4, 5], ['ضحك', 16, 17, 18, 20, 21], ['مناغاة', 6], ['سعال', 47], ['عطسة', 49], ['شخير', 43], ['حازوقة', 59], ['كلب', 74, 75], ['قطة', 81, 83], ['عصافير', 111, 112],
  ['موسيقى', 137], ['دق عالباب', 359], ['تلفون', 389, 390, 391], ['صفير أو إنذار', 388, 395, 396, 481], ['مي', 288, 370], ['مكنسة', 377], ['تصفيق', 63], ['صحون', 364]];

const Home = window.Home = (() => {
  const H = { S: null, online: false, age: null, reach: true, lastCry: null, target: null, targetAt: 0 };   // incubator
  const L = { on: false, starting: false, blocked: false, err: '', level: 0, sound: '', msg: '', prog: null };  // listener
  const C = { on: false, label: '', start: 0, last: 0, sentAt: 0, sentLabel: '', hits: 0 };                    // current cry episode
  const now = () => Date.now();

  // ---------- incubator API ----------
  async function cmd(body, quiet) {
    const key = store.get('incKey', '');
    if (!key) return !quiet && (await askKey()) ? cmd(body) : false;
    try {
      const r = await fetch(API + '/api/cmd', { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Key': key }, body: JSON.stringify(body) });
      if (r.status === 401) { store.set('keyBad', true); draw(); return !quiet && (await askKey('المفتاح غلط، جرّب مرة تانية.')) ? cmd(body) : false; }
      store.set('keyBad', false);
      if (!r.ok) throw 0;
      return true;
    } catch { if (!quiet) toast('ما وصل الأمر للحاضنة. شوف الإنترنت وجرّب مرة تانية.'); return false; }
  }
  let pollT = 0;
  async function poll() {
    clearTimeout(pollT);
    try {
      const r = await (await fetch(API + '/api/status', { cache: 'no-store' })).json();
      H.reach = true; H.S = r.status; H.online = !!r.online; H.age = r.age_s ?? null;
      const seen = [];
      if (r.last_cry && r.last_cry.type) seen.push([r.last_cry.type, r.last_cry.at]);
      if (H.online && H.S.cry && H.S.cry.type && H.S.cry.ago_s != null) seen.push([H.S.cry.type, now() - (H.S.cry.ago_s + (r.age_s || 0)) * 1000]);
      seen.sort((a, b) => b[1] - a[1]);
      H.lastCry = seen[0] ? { type: seen[0][0], at: seen[0][1] } : null;
      if (H.lastCry && !L.on && H.lastCry.type !== 'تجربة') noteRemote(H.lastCry);
      if (H.target != null && (now() - H.targetAt > 15000 || (H.S && Math.abs(H.S.setpoint - H.target) < 0.05))) H.target = null;
    } catch { H.reach = false; H.online = false; }
    draw();
    pollT = setTimeout(poll, document.hidden ? 20000 : 5000);
  }

  // ---------- event log (this device) ----------
  const events = () => store.get('events', []);
  function saveEvent(e) { const a = events(); const i = a.findIndex((x) => x.t === e.t); if (i >= 0) a[i] = e; else a.unshift(e); store.set('events', a.slice(0, 300)); }
  function noteRemote(c) {   // a cry another device reported; reports closer than 90 s are one episode
    const a = events(), p = a[0]; if (p && c.at <= p.t + p.d * 1000 + 2000) return;
    if (p && c.at - (p.t + p.d * 1000) < 90000) saveEvent({ t: p.t, d: Math.round((c.at - p.t) / 1000), type: c.type === 'بكاء' ? p.type : c.type });
    else saveEvent({ t: Math.round(c.at), d: 0, type: c.type });
  }

  // ---------- microphone, all day ----------
  let ac, stream, node, src, down, lock, loop = 0, lastAudio = 0, y8 = new Float32Array(0), peak = 0, scores = [], worker = null, wBusy = 0, hearing = false;
  const KEEP = 12 * 8000;
  function makeDown(rate) {   // streaming resampler to 8 kHz (windowed sinc, 3.7 kHz), the band the model was trained on
    const r = rate / 8000, half = Math.ceil(16 * r), sub = 32, fc = 3700 / rate, tab = new Float32Array(half * sub + 2);
    for (let i = 0; i < tab.length; i++) { const x = i / sub, a = 2 * Math.PI * fc * x; tab[i] = x >= half ? 0 : 2 * fc * (a ? Math.sin(a) / a : 1) * (0.5 + 0.5 * Math.cos(Math.PI * x / half)); }
    let buf = new Float32Array(half), pos = half;       // pos: next output, in input samples from buf[0]
    return (x) => {
      const b = new Float32Array(buf.length + x.length); b.set(buf); b.set(x, buf.length);
      const out = [];
      while (pos + half < b.length) {
        const c = Math.floor(pos); let s = 0;
        for (let i = c - half + 1; i <= c + half; i++) s += b[i] * tab[Math.round(Math.abs(i - pos) * sub)] || 0;
        out.push(s); pos += r;
      }
      const cut = Math.max(0, Math.floor(pos) - half); buf = b.slice(cut); pos -= cut; return out;
    };
  }
  const UP = (() => { const h = new Float32Array(129); for (let i = 0; i < 129; i++) { const x = i - 64, a = Math.PI * x * 0.235; h[i] = 4 * 0.235 * (a ? Math.sin(a) / a : 1) * (0.5 + 0.5 * Math.cos(Math.PI * x / 65)); } return h; })();
  function up4(x) {           // 8 kHz -> 32 kHz
    const y = new Float32Array(x.length * 4);
    for (let n = 0; n < y.length; n++) { let s = 0; for (let k = (n + 64) >> 2, i = n + 64 - 4 * k; i < 129 && k >= 0; k--, i += 4) if (k < x.length) s += h4(i) * x[k]; y[n] = s; }
    return y;
  }
  const h4 = (i) => UP[i];
  function onAudio(x) {
    lastAudio = now(); let p = 0; for (let i = 0; i < x.length; i += 4) { const a = Math.abs(x[i]); if (a > p) p = a; }
    peak = Math.max(p, peak * 0.9);
    const d = down(x), n = Math.min(KEEP, y8.length + d.length), y = new Float32Array(n), keep = n - d.length;
    y.set(y8.subarray(y8.length - keep)); y.set(d, keep); y8 = y;
  }
  async function openMic() {
    stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } });
    if (!ac || ac.state === 'closed') ac = new (window.AudioContext || window.webkitAudioContext)();
    ac.resume().catch(() => {});
    down = makeDown(ac.sampleRate); y8 = new Float32Array(0); scores = [];
    src = ac.createMediaStreamSource(stream);
    const mute = ac.createGain(); mute.gain.value = 0; mute.connect(ac.destination);
    try {
      await ac.audioWorklet.addModule('mic-worklet.js?v=1');
      node = new AudioWorkletNode(ac, 'mic'); node.port.onmessage = (e) => onAudio(e.data);
    } catch { node = ac.createScriptProcessor(4096, 1, 1); node.onaudioprocess = (e) => onAudio(e.inputBuffer.getChannelData(0).slice(0)); }
    src.connect(node); node.connect(mute); lastAudio = now();
  }
  function closeMic() {
    try { stream && stream.getTracks().forEach((t) => t.stop()); src && src.disconnect(); node && node.disconnect(); } catch {}
    stream = src = node = null;
  }
  async function awake() { try { if (store.get('awake', true) && L.on && !document.hidden) { lock = await navigator.wakeLock.request('screen'); } } catch {} }
  async function listen(on) {
    if (!on) { store.set('listen', false); L.on = L.starting = L.blocked = false; clearTimeout(loop); closeMic(); endCry(); if (lock) lock.release().catch(() => {}); lock = null; L.level = 0; L.sound = ''; draw(); return; }
    if (L.on && ac && ac.state === 'suspended') { L.blocked = false; ac.resume().catch(() => {}); draw(); return; }
    if (L.on && L.err) { closeMic(); try { await openMic(); L.err = ''; awake(); hear(); } catch { } draw(); return; }
    if (L.on || L.starting) return;
    L.starting = true; L.err = ''; draw();
    try {
      if (!navigator.mediaDevices) throw new Error('هالمتصفح ما بيسمح بالمايك. افتح الرابط بـ Safari أو Chrome.');
      await openMic(); store.set('listen', true);        // permission first, while the tap still counts
      await ensureModel();
      if (!L.starting) { closeMic(); return; }           // switched off meanwhile
      L.starting = false; L.on = true; awake(); hear();
    } catch (e) {
      closeMic(); L.starting = false;
      L.err = e.name === 'NotAllowedError' ? 'المايك ممنوع. اسمح للموقع بالمايك من إعدادات المتصفح وجرّب مرة تانية.' : e.name === 'NotFoundError' ? 'ما لقيت مايك بهالجهاز.' : (e.message || 'ما اشتغل المايك.');
    }
    draw();
  }
  async function hear() {     // every 2 s: the last 5 s
    clearTimeout(loop); if (!L.on || hearing) return; hearing = true;
    const t0 = now();
    try {
      L.blocked = ac.state === 'suspended';
      if (!L.blocked && now() - lastAudio > 6000 && !document.hidden) { closeMic(); await openMic(); awake(); }   // the phone took the mic away: reopen
      const w = y8.subarray(Math.max(0, y8.length - 40000));
      if (!L.blocked && w.length === 40000 && now() - lastAudio < 3000) {
        let m = 0, s = 0; for (const v of w) m += v; m /= w.length; for (const v of w) s += (v - m) * (v - m);
        const rms = Math.sqrt(s / w.length); let cry = 0; L.sound = '';
        if (rms > 0.0006) {   // about -64 dBFS: below this the room is silent
          const out = await runModel(rmsNormalize(up4(w)));
          cry = out.cry.data[0]; const g = out.tags.data; let best = 0.15;
          for (const [n, ...ix] of SOUNDS) for (const i of ix) if (g[i] > best) { best = g[i]; L.sound = n; }
        }
        judge(cry);
      }
      L.err = '';
    } catch (e) { console.error(e); if (e.name === 'NotAllowedError') L.err = 'المايك انسحب من الموقع. اضغط لتشغيله من جديد.'; }
    hearing = false; draw();
    if (L.on) loop = setTimeout(hear, Math.max(200, 2000 - (now() - t0)));
  }
  function judge(cry) {
    const thr = SENS[store.get('sens', 'mid')] || SENS.mid;
    scores.push(cry); if (scores.length > 5) scores.shift();
    const hit = cry >= thr; C.hits = hit ? C.hits + 1 : 0;
    if (hit && (C.on || C.hits >= 2)) cryNow('');        // two windows in a row, so one bang or meow does not alarm
    else if (C.on && now() - C.last > 8000) endCry();
    if (Math.max(...scores) >= 0.01 && now() > wBusy) known();
  }
  function known() {          // is it one of the recordings we know the reason of?
    if (!worker) { worker = new Worker('known.js?v=6'); worker.onerror = () => { worker = null; wBusy = now() + 60000; };
      worker.onmessage = (e) => { const m = e.data; if (m.type === 'win') return; wBusy = 0; if (m.type !== 'done' || !L.on) return;
        const g = m.segments[m.segments.length - 1]; if (g && g.end >= m.n / 50 - 2.5) cryNow(NAME[g.label]); }; }
    wBusy = now() + 60000; const c = y8.slice(0); worker.postMessage({ y8: c }, [c.buffer]);
  }
  function cryNow(label) {
    const t = now();
    if (!C.on) { Object.assign(C, { on: true, label: '', start: t, sentAt: 0, sentLabel: '' }); }
    C.last = t; if (label) C.label = label;
    saveEvent({ t: C.start, d: Math.round((t - C.start) / 1000), type: C.label || 'بكاء' });
    report(C.label || 'بكاء', Math.max(...scores, 0)); draw();
  }
  function endCry() { C.on = false; C.label = ''; C.hits = 0; }
  function report(type, conf) {   // tell the board on a new episode, on a new reason, then every 30 s; never undo a mute
    const t = now(), again = type === C.sentLabel; if (again && (t - C.sentAt < 30000 || (H.S && H.S.muted) || t < H.quiet)) return;
    if (!again && t - C.sentAt < 4000) return;
    C.sentAt = t; C.sentLabel = type; cmd({ cry: { type, confidence: Math.min(1, +conf.toFixed(2)) } }, true);
  }

  // ---------- screen ----------
  const nf = (n, d = 0) => n.toLocaleString('ar-SY-u-nu-latn', { minimumFractionDigits: d, maximumFractionDigits: d });
  function ago(ms) { const s = Math.max(0, Math.round(ms / 1000)); if (s < 60) return 'قبل أقل من دقيقة'; const m = Math.round(s / 60); if (m < 60) return `قبل ${m} د`; const h = Math.floor(m / 60); return h < 24 ? `قبل ${h} س${m % 60 ? ` و${m % 60} د` : ''}` : `قبل ${Math.floor(h / 24)} يوم`; }
  function dur(s) { return s < 60 ? `${Math.max(s, 1)} ثانية` : `${Math.round(s / 60)} دقيقة`; }
  const set = (id, t) => { const e = $(id); if (e.textContent !== t) e.textContent = t; };
  function draw() {
    const S = H.S, al = H.online && S && ALARM[S.alarm];
    const rc = H.lastCry && H.lastCry.type !== 'تجربة' && now() - H.lastCry.at < 45000 ? H.lastCry : null;   // reported by another device
    const crying = L.on ? C.on : !!rc, type = L.on ? C.label : (rc && rc.type !== 'بكاء' ? rc.type : '');
    let mode, big, sub;
    if (al) { mode = 'alarm'; [big, sub] = al; if (crying) sub = 'وعم يبكي كمان. ' + sub; }
    else if (crying) { mode = 'cry'; big = type ? `عم يبكي: ${type}` : 'عم يبكي'; sub = type ? (TIP[type] || '') : 'السبب مو معروف. جرّب الرضاعة، بعدها التجشؤ والحفاض.'; }
    else if (L.err) { mode = 'off'; big = 'الاستماع واقف'; sub = L.err; }
    else if (L.starting) { mode = 'off'; big = 'عم جهّز الاستماع'; sub = L.msg || 'اسمح بالمايك إذا سألك المتصفح.'; }
    else if (L.on && L.blocked) { mode = 'off'; big = 'الاستماع واقف'; sub = 'المتصفح بدو ضغطة منك ليكمّل.'; }
    else if (L.on) { mode = 'calm'; big = 'هادي'; sub = L.sound ? `سامع: ${L.sound}` : 'عم اسمع. ما في بكاء.'; }
    else { mode = 'off'; big = 'الاستماع مطفي'; sub = 'شغّله على جهاز بيضل جنب الحاضنة وعلى الشاحن.'; }
    document.body.dataset.mode = mode; set('cAlert', big + '. افتح لوحة التحكم'); set('big', big); set('sub', sub);
    const b = $('listenBtn'); b.disabled = L.starting;
    b.textContent = L.starting ? (L.prog != null ? `${Math.round(L.prog * 100)}%` : 'لحظة…') : L.on && !L.blocked && !L.err ? 'وقّف الاستماع' : L.on || L.err ? 'كمّل الاستماع' : 'شغّل الاستماع';
    b.classList.toggle('quiet', L.on && !L.blocked);
    $('muteBtn').hidden = !(H.online && (al || crying) && !S.muted);
    // incubator
    const c = $('conn'); c.dataset.s = H.online ? 'ok' : 'no';
    set('conn', !H.reach ? 'ما في إنترنت' : H.online ? 'الحاضنة متصلة' : S ? 'الحاضنة مفصولة' : 'الحاضنة لسا ما اتصلت');
    const live = H.online && S;
    $('inc').classList.toggle('stale', !live);
    set('temp', S && S.temp != null ? nf(S.temp, 1) : '--');
    set('tempSub', live ? (S.enabled ? 'حرارة الحاضنة هلق' : 'الحاضنة مطفية') : S ? `آخر قراءة ${ago(H.age * 1000)}` : 'بتطلع الحرارة بس يتصل البورد');
    const sp = H.target ?? (S && S.setpoint); set('sp', sp != null ? nf(sp, 1) + '°' : '--');
    $('spWait').hidden = H.target == null;
    $('minus').disabled = !live || sp <= 30; $('plus').disabled = !live || sp >= 37;
    set('hum', S && S.hum != null ? nf(S.hum) + '%' : '--'); set('heat', live ? (S.heater ? 'شغّال' : 'مطفي') : '--'); set('fan', live ? (S.fan ? 'شغّالة' : 'مطفية') : '--');
    $('heat').parentNode.classList.toggle('hot', !!(live && S.heater));
    // key
    const hasKey = !!store.get('incKey', '') && !store.get('keyBad', false);
    $('keyNote').hidden = hasKey; set('keyState', hasKey ? 'المفتاح محفوظ على هالجهاز.' : 'لسا ما في مفتاح شغّال على هالجهاز.');
    $('shareBtn').disabled = !hasKey;
    $('power').disabled = !live; set('power', live && !S.enabled ? 'شغّل الحاضنة' : 'طفّي الحاضنة'); $('power').className = live && !S.enabled ? 'fill' : 'danger';
    // log
    const d0 = new Date(); d0.setHours(0, 0, 0, 0); const day = events().filter((e) => e.t >= +d0), sum = day.reduce((a, e) => a + e.d, 0);
    set('dayN', day.length ? `${day.length === 1 ? 'مرة وحدة' : day.length === 2 ? 'مرتين' : nf(day.length) + (day.length < 11 ? ' مرات' : ' مرة')}${sum >= 60 ? ` · ${dur(sum)} بكاء` : ''}` : 'ولا مرة');
    const sig = JSON.stringify(day.slice(0, 6)) + Math.floor(now() / 60000); if (sig !== draw.sig) { draw.sig = sig; const u = $('events'); u.textContent = '';
      for (const e of day.slice(0, 6)) { const li = document.createElement('li'); for (const [k, v] of [['b', e.type], ['span', e.d ? dur(e.d) : ''], ['time', new Date(e.t).toLocaleTimeString('ar-SY-u-nu-latn', { hour: 'numeric', minute: '2-digit' })]]) { const x = document.createElement(k); x.textContent = v; li.append(x); } u.append(li); }
      const h = $('hours'); h.textContent = ''; for (let i = 0; i < 24; i++) { const n = day.filter((e) => new Date(e.t).getHours() === i).length, x = document.createElement('i'); x.style.height = n ? Math.min(100, 30 + n * 14) + '%' : '3px'; if (n) x.className = 'n'; h.append(x); } }
    dimCheck();
  }
  function meter() {          // ring around the face follows the room's sound
    const v = L.on && !L.blocked ? Math.min(1, Math.max(0, (20 * Math.log10(peak + 1e-6) + 60) / 50)) : 0; peak *= 0.93;
    L.level += (v - L.level) * 0.25; if (!document.hidden) $('face').style.setProperty('--lv', L.level.toFixed(3));
  }

  // ---------- night dimming ----------
  let touched = now();
  function dimCheck() { const d = store.get('dim', true) && L.on && document.body.dataset.mode === 'calm' && now() - touched > 120000 && location.hash !== '#settings'; $('dim').hidden = !d; }

  // ---------- dialogs ----------
  let saved = false;
  function askKey(msg) {   // resolves true once a key was saved, false if the dialog was closed
    saved = false; $('keyIn').value = ''; set('keyMsg', msg || 'المفتاح (USER_KEY) بيسمح لهالجهاز يتحكم بالحاضنة ويبعتلها إنذار البكاء.'); if (!$('keyDlg').open) $('keyDlg').showModal();
    return new Promise((res) => $('keyDlg').addEventListener('close', () => res(saved), { once: true }));
  }
  function sure(msg, yes, fn) { set('sureMsg', msg); set('sureYes', yes); $('sureYes').onclick = () => { $('sureDlg').close(); fn(); }; $('sureDlg').showModal(); }
  let toastT; function toast(m) { set('toast', m); $('toast').hidden = false; clearTimeout(toastT); toastT = setTimeout(() => { $('toast').hidden = true; }, 5000); }

  let spT;
  function nudge(d) {
    if (!store.get('incKey', '')) return askKey();
    const v = H.target ?? H.S.setpoint; H.target = Math.min(37, Math.max(30, Math.round((v + d) * 10) / 10)); H.targetAt = now(); draw();
    clearTimeout(spT); spT = setTimeout(async () => { if (!(await cmd({ setpoint: H.target }))) { H.target = null; draw(); } }, 700);
  }
  function route() { const s = location.hash === '#settings'; $('home').hidden = s; $('settings').hidden = !s; scrollTo(0, 0); touched = now(); }

  function start() {
    const k = /^#k=(.+)$/.exec(location.hash);                       // link made by "another phone": the key travels after #, never to a server
    if (k) { store.set('incKey', decodeURIComponent(k[1])); store.set('keyBad', false); history.replaceState(null, '', location.pathname); }
    $('listenBtn').onclick = () => listen(!(L.on && !L.blocked && !L.err) );
    $('muteBtn').onclick = async () => { if (await cmd({ mute: true })) { H.quiet = now() + 300000; toast('انبعت. بيسكت البازر خلال ثواني.'); } };
    $('minus').onclick = () => nudge(-0.1); $('plus').onclick = () => nudge(0.1);
    // the circuit page lives in a frame next to the dashboard: switching is instant and listening goes on
    let frame = null, inC = false;
    const hold = () => { if (frame) return; frame = document.createElement('iframe'); frame.id = 'cFrame'; frame.title = 'مخطط الدارة'; frame.src = '/circuit'; frame.onload = () => { const w = frame.contentWindow; for (const ev of ['pointerdown', 'keydown']) w.addEventListener(ev, () => { touched = now(); $('dim').hidden = true; }, true); if (inC) view(); }; $('cWrap').prepend(frame); };
    const view = () => { const was = inC; inC = location.pathname.startsWith('/circuit'); if (inC) hold(); $('cWrap').classList.toggle('on', inC); document.documentElement.classList.toggle('inC', inC); for (const m of ['home', 'settings']) if ($(m)) $(m).inert = inC; document.title = inC ? 'مخطط الدارة' : title; const w = frame && frame.contentWindow; if (w && w.circuitShow) w.circuitShow(inC, was || !inC ? null : decodeURIComponent(location.hash.slice(1))); if (was && !inC) $('toCircuit').focus({ preventScroll: true }); };
    const title = document.title;
    window.circuitHost = { home: () => { history.pushState(null, '', '/'); view(); }, hash: (h) => { if (inC) history.replaceState(null, '', '/circuit' + h); } };
    $('toCircuit').onclick = (e) => { if (e.ctrlKey || e.metaKey || e.shiftKey) return; e.preventDefault(); history.pushState(null, '', '/circuit'); view(); };
    $('cAlert').onclick = () => window.circuitHost.home();
    addEventListener('popstate', view);
    const warm = () => setTimeout(() => (window.requestIdleCallback || setTimeout)(hold), 1200); if (document.readyState === 'complete') warm(); else addEventListener('load', warm);
    $('keyBtn').onclick = $('keyNoteBtn').onclick = () => askKey();
    $('keyForm').onsubmit = (e) => { e.preventDefault(); const v = $('keyIn').value.trim(); if (!v) return; store.set('incKey', v); store.set('keyBad', false); saved = true; $('keyDlg').close(); draw(); };
    document.querySelectorAll('dialog [data-close]').forEach((b) => { b.onclick = () => b.closest('dialog').close(); });
    $('tryBtn').onclick = async () => { if (await cmd({ cry: { type: 'تجربة', confidence: 1 } })) toast(H.online ? 'انبعتت التجربة. لازم يزمّر البازر خلال ثواني.' : 'السيرفر قبل المفتاح، بس البورد مو متصل هلق.'); };
    $('shareBtn').onclick = async () => { const u = location.origin + location.pathname + '#k=' + encodeURIComponent(store.get('incKey', '')); try { await navigator.clipboard.writeText(u); toast('انتسخ الرابط. اللي معه الرابط بيقدر يتحكم بالحاضنة.'); } catch { toast('المتصفح ما سمح بالنسخ.'); } };
    $('power').onclick = () => (H.S.enabled ? sure('رح ينطفي السخان والمروحة.', 'طفّي الحاضنة', () => cmd({ enable: false }).then((ok) => ok && toast('انبعت الأمر.'))) : cmd({ enable: true }).then((ok) => ok && toast('انبعت الأمر.')));
    for (const [id, d] of [['awake', true], ['dim', true], ['incOn', false]]) { const e = $('o_' + id); e.checked = store.get(id, d); e.onchange = () => { store.set(id, e.checked); if (id === 'awake') { if (e.checked) awake(); else if (lock) lock.release().catch(() => {}); } }; }
    document.querySelectorAll('[name=sens]').forEach((r) => { r.checked = r.value === store.get('sens', 'mid'); r.onchange = () => store.set('sens', r.value); });
    addEventListener('hashchange', route); route();
    for (const ev of ['pointerdown', 'keydown']) addEventListener(ev, () => { touched = now(); $('dim').hidden = true; }, true);
    document.addEventListener('visibilitychange', () => { if (document.hidden) return; touched = now(); poll(); if (L.on) { awake(); if (ac && ac.state !== 'running') ac.resume().catch(() => {}); hear(); } });
    setInterval(meter, 60); setInterval(draw, 5000);
    boot().catch((e) => console.error(e)); poll(); draw();
    if (store.get('listen', false)) listen(true);
  }
  // from the test tools: optionally pass what the clip says on to the board
  let testL = '', testAt = 0;
  function fromTest(st) {
    if (!store.get('incOn', false)) return;
    const t = st.known ? NAME[st.known.label] : st.model && st.model.cry >= SENS.mid ? 'بكاء' : ''; if (!t || now() - testAt < (t === testL ? 10000 : 3000)) return;
    testL = t; testAt = now(); cmd({ cry: { type: t, confidence: Math.min(1, st.known ? st.known.ncc : st.model.cry) } }, true);
  }
  return { start, fromTest, loading(m, p) { L.msg = m; L.prog = p; if (L.starting) draw(); } };
})();
Home.start();
