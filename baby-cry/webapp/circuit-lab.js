// Simulations inside a part's panel. They run in the page only and never send anything to the board.
// LAB[partId] = { title, mount(root, onState) -> dispose }
const LAB = (() => {
  const S = (d, c = '#54646a', w = 3, e = '') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${e}/>`;
  const T = (x, y, s, z = 14, c = '#12292d', e = '') => `<text x="${x}" y="${y}" font-size="${z}" text-anchor="middle" fill="${c}" ${e}>${s}</text>`;
  const ltr = (s) => `<bdi dir="ltr">${s}</bdi>`;

  // ---------------------------------------------------------------- relay board: one channel's schematic
  const V33 = '#1ba6c4', V5 = '#f28c28', V12 = '#d9263f', SIG = '#2f6fd8', NEG = '#222', LOAD = '#b5179e';
  const num = (x, y, n) => `<circle cx="${x}" cy="${y}" r="12" fill="#17606a"/>` + T(x, y + 5, n, 14, '#fff', 'font-weight="700"');
  const led = (x, y) => `<path class="k1f" d="M${x - 9} ${y - 9}h18l-9 16z" fill="#fff" stroke="#54646a" stroke-width="2.5"/>` + S(`M${x - 10} ${y + 8}h20`, '#54646a', 2.5);
  const flow = (k, d) => `<path class="flow ${k}" d="${d}"/>`;
  const loop1 = 'M16 48H40l5 -7 8 14 8 -14 8 14 8 -14 5 7H150V122H16', loop2 = 'M324 34H204V68M204 100V196H214l5 -7 8 14 8 -14 8 14 5 -7H258', loop3 = 'M324 34H278V84c16 0 16 14 0 14c16 0 16 14 0 14c16 0 16 14 0 14V172L260 188M260 204L278 218V240', loop4a = 'M16 318H40M106 318H170', loop4b = 'M290 342H322V372';
  const schematic = `<svg viewBox="0 0 340 400" role="img" aria-label="مخطط قناة واحدة من لوحة الريليه">
    ${S('M176 12V60M176 112V236', '#9aa9ad', 2, 'stroke-dasharray="4 6"')}
    ${S(loop1, V33, 3, 'class="p33"')}${S('M16 122H150V100', SIG)}${led(108, 48).replace('<path', '<path transform="rotate(-90 108 48)"').replace(/<path d="M98 56h20"/, '<path transform="rotate(-90 108 48)" d="M98 56h20"')}
    <rect x="130" y="58" width="92" height="54" rx="7" fill="#fff" fill-opacity=".9" stroke="#54646a" stroke-width="2.5"/>${S('M150 58V112', V33)}${led(150, 82)}
    ${S('M166 78l12 5M166 88l12 5', '#e08a00', 2.5, 'class="k1l"')}${S('M190 70V100M190 78L204 68V58M190 92L204 102V112', '#54646a', 3)}
    <g class="p5">${S('M204 34V58', V5)}${S('M204 34H324M278 34V84', V5)}</g>${S('M204 112V196H214l5 -7 8 14 8 -14 8 14 5 -7H258')}
    <path d="M278 84c16 0 16 14 0 14c16 0 16 14 0 14c16 0 16 14 0 14" fill="none" stroke="#b5651d" stroke-width="5"/>${S('M278 126V172L260 188M260 204L278 218V240', '#54646a')}${S('M260 180V212', '#12292d', 5)}${S('M270 217l8 1 -3 -8', '#54646a', 2.5)}
    ${S('M278 56H316V146H278', '#54646a', 2.5)}<path d="M307 108h18l-9 -16z" fill="#54646a"/>${S('M306 91h20', '#54646a', 3)}
    ${S('M264 240H292M269 246H287M274 252H282', NEG)}
    ${S('M262 105H238V170M238 226V320', '#17606a', 2.5, 'stroke-dasharray="3 6" class="k3l"')}
    ${S('M16 318H40', V12, 3, 'class="p12"')}<rect x="40" y="298" width="66" height="40" rx="8" class="k4b" fill="#fff" stroke="#54646a" stroke-width="2.5"/><text id="rLoad" x="73" y="323" font-size="15" text-anchor="middle" fill="#12292d" font-weight="700"></text>
    ${S('M106 318H170', LOAD)}${S('M170 366H146', '#9aa9ad')}<circle cx="172" cy="318" r="6" fill="#c98b2b"/><circle cx="172" cy="366" r="6" fill="#c98b2b"/>
    ${S('M290 342H322V372', NEG)}${S('M308 372H336M313 378H331M318 384H326', NEG)}
    <path class="rarm" d="M290 342L178 342" stroke="#3d4b50" stroke-width="7" stroke-linecap="round"/><circle cx="290" cy="342" r="7" fill="#c98b2b"/>
    ${flow('k1', loop1)}${flow('k2', loop2)}${flow('k3', loop3)}${flow('k4', loop4a)}${flow('k4', loop4b)}
    ${T(28, 34, 'VCC')}${T(62, 30, '1kΩ')}${T(108, 30, 'ليد')}<text id="rIn" x="8" y="142" font-size="14" fill="#1f55b5" font-weight="700"></text>
    ${T(286, 22, 'JD-VCC 5V')}${T(133, 141, 'عازل ضوئي')}${T(226, 218, 'ترانزستور')}${T(257, 98, 'ملف')}${T(312, 168, 'دايود')}
    ${T(28, 288, '12V+')}<text x="146" y="306" font-size="14" text-anchor="middle" fill="#12292d" id="rNO"></text><text x="128" y="371" font-size="14" text-anchor="middle" fill="#5f6f73" id="rNC"></text><text x="296" y="324" font-size="14" text-anchor="middle" fill="#12292d" id="rCOM"></text>
    ${num(16, 86, 1)}${num(158, 172, 2)}${num(258, 126, 3)}${num(208, 288, 4)}<text id="rT" x="12" y="262" font-size="16" fill="#17606a" font-weight="700"></text></svg>`;
  const CH = { 1: ['السخان', 'سالب السخان'], 2: ['المروحة', 'سالب المروحة'] };
  function relay(root, onState) {
    const st = { in1: false, in2: false, vcc: true, jd: true, v12: true }; let ch = 1;      // in = driven LOW
    const b = (k, on, off) => `<button data-k="${k}" data-on="${on}" data-off="${off}"></button>`;
    root.innerHTML = `<p>شغّل المداخل وأطفئها، وراقب المخارج. هذه محاكاة ولا ترسل أي أمر إلى الحاضنة.</p><h4>المداخل</h4><div class="try">${b('in1', 'IN1 = LOW', 'IN1 = HIGH')}${b('in2', 'IN2 = LOW', 'IN2 = HIGH')}</div>
      <h4>التغذية</h4><div class="try">${b('vcc', '3.3V على VCC', 'VCC مفصول')}${b('jd', '5V على JD-VCC', 'JD-VCC مفصول')}${b('v12', '12V واصلة', '12V مفصولة')}</div>
      <h4>المخارج</h4><table class="out"><thead><tr><th>القناة</th><th>الملف</th><th>COM موصول مع</th><th>الحمل</th></tr></thead><tbody></tbody></table>
      <div class="try seg" role="group" aria-label="القناة المرسومة"><button data-ch="1">سكيما القناة 1</button><button data-ch="2">سكيما القناة 2</button></div><div class="view" id="rS">${schematic}</div><ol class="steps" aria-live="polite"></ol>
      <p class="mut">المخطط نموذجي لهذا النوع من اللوحات، وقد تختلف قيم المقاومات على لوحتك. الأرضي مشترك هنا، لذلك يحمي العازل رجل المتحكم لكنه لا يفصل الدارتين تماماً.</p>`;
    const q = (s) => root.querySelector(s), calc = (n) => { const o = st.vcc && st['in' + n], c = o && st.jd; return { opto: o, coil: c, load: c && st.v12 }; };
    function draw() {
      for (const e of root.querySelectorAll('[data-k]')) { const on = st[e.dataset.k]; e.textContent = on ? e.dataset.on : e.dataset.off; e.setAttribute('aria-pressed', on); e.classList.toggle('fill', on); }
      for (const e of root.querySelectorAll('[data-ch]')) { const on = +e.dataset.ch === ch; e.setAttribute('aria-pressed', on); e.classList.toggle('fill', on); }
      q('.out tbody').innerHTML = [1, 2].map((n) => { const c = calc(n); return `<tr><td>${n}: ${CH[n][0]}</td><td>${c.coil ? 'مغناطيس' : 'مطفأ'}</td><td>${ltr(c.coil ? 'NO' + n : 'NC' + n)}</td><td class="${c.load ? 'yes' : ''}">${c.load ? 'يعمل' : 'متوقف'}</td></tr>`; }).join('');
      const c = calc(ch), low = st['in' + ch], v = q('#rS svg'); v.classList.toggle('s1', c.opto); v.classList.toggle('s2', c.coil); v.classList.toggle('s4', c.load); v.classList.toggle('n33', !st.vcc); v.classList.toggle('n5', !st.jd); v.classList.toggle('n12', !st.v12);
      const set = (i, t) => { v.querySelector('#' + i).textContent = t; }; set('rLoad', CH[ch][0]); set('rIn', `IN${ch} = ${low ? 'LOW' : 'HIGH'}`); set('rNO', 'NO' + ch); set('rNC', 'NC' + ch); set('rCOM', 'COM' + ch); set('rT', `القناة ${ch}`);
      q('.steps').innerHTML = [
        !st.vcc ? 'لا جهد على VCC، فلا يضيء ليد العازل مهما كانت حالة المدخل.' : low ? `المدخل LOW: يمر تيار صغير من VCC عبر الليدين إلى ${ltr('IN' + ch)}، فيضيء ليد العازل.` : 'المدخل HIGH: الجهد 3.3V على الطرفين، فلا يمر تيار.',
        !c.opto ? 'العازل مظلم، والترانزستور مفتوح.' : st.jd ? 'الضوء يفتح مسار العازل، فيصل تيار إلى قاعدة الترانزستور ويوصل.' : 'العازل مضاء، لكن لا جهد على JD-VCC، فالترانزستور لا يجد ما يمرره.',
        c.coil ? 'يمر تيار 5V في الملف فيصبح مغناطيساً ويسحب الذراع. تسمع طقة.' : 'لا تيار في الملف، والنابض يعيد الذراع إلى NC. الدايود يمتص نبضة الجهد لحظة الإطفاء.',
        c.coil ? (c.load ? `COM موصول مع NO: السالب يصل إلى ${CH[ch][0]}، فتكتمل الدارة ويعمل.` : `COM موصول مع NO، لكن 12V مفصولة، فلا يعمل ${ch === 1 ? 'السخان' : 'شيء'}.`) : `COM موصول مع NC الفارغ: ${CH[ch][1]} مقطوع، فالحمل متوقف${st.v12 ? '، مع أن 12V باقية على موجبه' : ''}.`].map((t) => `<li>${t}</li>`).join('');
    }
    root.onclick = (e) => { const k = e.target.dataset.k, c = e.target.dataset.ch; if (k) { st[k] = !st[k]; if (k === 'in1') ch = 1; if (k === 'in2') ch = 2; } else if (c) ch = +c; else return; draw(); if (k) onState('sim' + (calc(1).coil ? ' heater' : '') + (calc(2).coil ? ' fan' : '')); };
    draw(); return () => {};
  }

  // ---------------------------------------------------------------- DHT22: the frame on the data line
  const HOST = '#2f6fd8', SENS = '#d9730d', BY = ['#1f7fa3', '#1f7fa3', '#c2410c', '#c2410c', '#5b4bb7'], BN = ['رطوبة (أعلى)', 'رطوبة (أدنى)', 'حرارة (أعلى)', 'حرارة (أدنى)', 'مجموع التحقق'];
  function frame(temp, hum) { const h = Math.round(hum * 10), t = Math.round(Math.abs(temp) * 10) | (temp < 0 ? 0x8000 : 0), b = [h >> 8, h & 255, t >> 8, t & 255]; b.push((b[0] + b[1] + b[2] + b[3]) & 255); return b; }
  const bitsOf = (b) => b.flatMap((v) => [7, 6, 5, 4, 3, 2, 1, 0].map((i) => (v >> i) & 1));
  function decode(bits) { const b = [0, 1, 2, 3, 4].map((i) => bits.slice(i * 8, i * 8 + 8).reduce((a, x) => a * 2 + x, 0)), t = (((b[2] & 127) << 8) | b[3]) / 10; return { b, hum: ((b[0] << 8) | b[1]) / 10, temp: b[2] & 128 ? -t : t, sum: (b[0] + b[1] + b[2] + b[3]) & 255, ok: ((b[0] + b[1] + b[2] + b[3]) & 255) === b[4] }; }
  const HI = 52, LO = 112, LOWW = 24, W0 = 17, W1 = 42;
  function wave(bits) {                                  // returns the svg text and, per bit, [x start, x end]
    let x = 10, s = '', at = []; const seg = (w, y, c) => { s += S(`M${x} ${y}h${w}`, c, 4); x += w; }, edge = (c) => { s += S(`M${x} ${HI}V${LO}`, c, 4); };
    seg(34, HI, '#8a979b'); edge(HOST); const a = x; seg(96, LO, HOST); s += `<path d="M${a + 44} ${LO - 9}l-5 18h9l5 -18z" fill="#f4f8f8"/>` + T(a + 48, LO + 26, '≥ 1ms', 14, HOST); edge(HOST); seg(62, HI, HOST); s += T(x - 31, HI - 10, '20–40µs', 14, HOST) + T(a + 79, 18, 'المتحكم: أريد قراءة', 14, HOST, 'font-weight="700"');
    const r = x; edge(SENS); seg(62, LO, SENS); s += T(x - 31, LO + 26, '80µs', 14, SENS); edge(SENS); seg(62, HI, SENS); s += T(x - 31, HI - 10, '80µs', 14, SENS) + T(r + 62, 18, 'الحساس: جاهز', 14, SENS, 'font-weight="700"'); const head = x;
    bits.forEach((v, i) => { const c = BY[i >> 3], x0 = x; if (i % 8 === 0) s += `<rect x="${x + 1}" y="26" width="${bits.slice(i, i + 8).reduce((q, z) => q + LOWW + (z ? W1 : W0), 0) - 2}" height="126" rx="8" fill="${c}" opacity=".09"/>` + `<text x="${x + 6}" y="18" font-size="14" fill="${c}" font-weight="700">${BN[i >> 3]}</text>`; edge(c); seg(LOWW, LO, c); edge(c); seg(v ? W1 : W0, HI, c); s += T(x - (v ? W1 : W0) / 2, LO + 28, v, 17, c, `font-weight="700" class="bt" data-i="${i}"`); at.push([x0, x]); });
    edge('#8a979b'); seg(24, LO, '#8a979b'); edge('#8a979b'); seg(60, HI, '#8a979b'); s += T(x - 24, HI - 10, 'راحة', 14, '#5f6f73');
    return { s: `<svg width="${x + 10}" height="164" viewBox="0 0 ${x + 10} 164" role="img" aria-label="إشارة خط DATA">${s}<path id="cur" d="M0 24V152" stroke="#12292d" stroke-width="2.5" visibility="hidden"/></svg>`, at, head, w: x };
  }
  const pair = `<div class="view"><svg viewBox="0 0 340 128" role="img" aria-label="الفرق بين الصفر والواحد">${[[14, 40, '0', '26–28µs'], [164, 96, '1', '70µs']].map(([x, w, n, t]) => S(`M${x} 38h8V84h56V38h${w}V84h10`, '#d9730d', 4) + T(x + 36, 104, '50µs', 14) + T(x + 64 + w / 2, 28, t, 14) + T(x + 64 + w / 2, 68, n, 26, '#12292d', 'font-weight="700"')).join('')}${T(170, 124, 'مدة HIGH وحدها تحدد البت', 14, '#12292d', 'direction="rtl"')}</svg></div>`;
  function dht(root) {
    let temp = 36.5, hum = 57, flip = false, timer = 0, W = null, bits = [];
    root.innerHTML = `<p>البروتوكول اسمه <b>Single-Bus</b>: سلك بيانات واحد للاتجاهين، خاص بعائلة DHT. ليس I2C ولا SPI، ولا يتوافق مع 1-Wire الخاص بـ Dallas.</p>
      <h4>جرّب قراءة</h4><label class="rng"><span>الحرارة <b id="oT"></b></span><input type="range" id="sT" min="-10" max="60" step="0.1" value="${temp}"></label><label class="rng"><span>الرطوبة <b id="oH"></b></span><input type="range" id="sH" min="0" max="100" step="0.1" value="${hum}"></label>
      <div class="try"><button id="play" class="fill">شغّل الإرسال</button><button id="flip" aria-pressed="false">اقلب بتاً أثناء الإرسال</button></div>
      <div class="view wv" tabindex="0" aria-label="الإشارة، مرّر أفقياً"></div><p class="mut">مرّر الإشارة أفقياً. ${`<span style="color:${HOST};font-weight:700">الأزرق</span>`} يرسله المتحكم، والباقي يرسله الحساس. العرض تقريبي، والإرسال الحقيقي ينتهي في نحو 5 أجزاء من الألف من الثانية.</p>
      <h4>كيف يُقرأ البت</h4>${pair}
      <h4>البايتات الخمسة (40 بت)</h4><div class="bytes"></div><div class="res" aria-live="polite"></div>
      <h4>تسلسل القراءة</h4><ol class="steps"><li>الخط في الراحة HIGH بفعل مقاومة رفع (4.7k إلى 10kΩ).</li><li>المتحكم يسحب الخط LOW مدة 1ms أو أكثر، ثم يتركه.</li><li>الحساس يرد: 80µs LOW ثم 80µs HIGH.</li><li>يرسل 40 بتاً، والبت الأعلى أولاً: 16 للرطوبة، 16 للحرارة، 8 للتحقق.</li><li>المتحكم يجمع البايتات الأربعة الأولى ويقارنها بالخامس. إذا اختلفا رفض القراءة.</li></ol>
      <p class="mut">القيمة تُرسل مضروبة بعشرة، فـ 36.5 تصبح 365. وفي الحرارة تحت الصفر يصبح أول بت 1. أقل فاصل بين قراءتين ثانيتان، والحاضنة تقرأ كل 2.5 ثانية. مقاومة الرفع موجودة على أغلب لوحات الحساس الجاهزة، أما الحساس المجرّد فيحتاج إضافتها بين DATA و VCC.</p>`;
    const q = (s) => root.querySelector(s), hex = (v) => '0x' + v.toString(16).toUpperCase().padStart(2, '0');
    function shown(n) {                                   // n = bits received so far
      q('.bytes').innerHTML = [0, 1, 2, 3, 4].map((k) => { const got = bits.slice(k * 8, k * 8 + 8), full = n >= k * 8 + 8; return `<div style="--c:${BY[k]}"><span>${BN[k]}</span><code dir="ltr">${got.map((v, i) => (k * 8 + i < n ? v : '·')).join('')}</code><code dir="ltr">${full ? hex(got.reduce((a, x) => a * 2 + x, 0)) : ''}</code></div>`; }).join('');
      if (n < 40) { q('.res').textContent = n ? `وصل ${n} من 40 بتاً` : 'المتحكم يطلب، والحساس يرد…'; q('.res').className = 'res'; return; }
      const d = decode(bits), neg = d.b[2] & 128;
      q('.res').className = 'res ' + (d.ok ? 'good' : 'bad');
      q('.res').innerHTML = `<div>الرطوبة: ${ltr(`${d.b[0]} × 256 + ${d.b[1]} = ${d.b[0] * 256 + d.b[1]}`)}، ثم ${ltr(`÷ 10 = <b>${d.hum.toFixed(1)}%</b>`)}</div><div>الحرارة: ${ltr(`${d.b[2] & 127} × 256 + ${d.b[3]} = ${(d.b[2] & 127) * 256 + d.b[3]}`)}، ثم ${ltr(`÷ 10 = <b>${(neg ? '−' : '') + Math.abs(d.temp).toFixed(1)}°C</b>`)}${neg ? ' (بت الإشارة 1)' : ''}</div><div>التحقق: ${ltr(`(${d.b.slice(0, 4).join(' + ')}) mod 256 = ${d.sum}`)}، والواصل ${d.b[4]}: <b>${d.ok ? 'القراءة سليمة' : 'مرفوضة، يعيد المتحكم المحاولة'}</b></div>`;
    }
    function stop() { clearTimeout(timer); timer = 0; q('#play').textContent = 'شغّل الإرسال'; const c = q('#cur'); if (c) c.setAttribute('visibility', 'hidden'); for (const e of root.querySelectorAll('.bt')) e.classList.remove('now'); }
    function build() { stop(); q('#oT').innerHTML = ltr(temp.toFixed(1).replace('-', '−') + '°C'); q('#oH').innerHTML = ltr(hum.toFixed(1) + '%'); bits = bitsOf(frame(temp, hum)); if (flip) bits[30] ^= 1; W = wave(bits); const v = q('.wv'), x = v.scrollLeft; v.innerHTML = W.s; v.scrollLeft = x; const f = q('#flip'); f.setAttribute('aria-pressed', flip); f.classList.toggle('fill', flip); f.textContent = flip ? 'أزل الخطأ' : 'اقلب بتاً أثناء الإرسال'; shown(40); }
    function play() {
      if (timer) { stop(); return shown(40); }
      const v = q('.wv'), c = q('#cur'), stops = [[44, 0], [140, 0], [202, 0], [264, 0], [W.head, 0], ...W.at.map((a, i) => [a[1], i + 1])]; let i = 0; v.scrollLeft = 0; q('#play').textContent = 'أوقف'; c.setAttribute('visibility', 'visible');
      const tick = () => { if (i >= stops.length) { stop(); return; } const [x, n] = stops[i++]; c.setAttribute('transform', `translate(${x} 0)`); v.scrollLeft = x - v.clientWidth * 0.6; for (const e of root.querySelectorAll('.bt')) e.classList.toggle('now', +e.dataset.i === n - 1); shown(n); timer = setTimeout(tick, n ? 190 : 500); }; tick();
    }
    q('#sT').oninput = (e) => { temp = +e.target.value; build(); }; q('#sH').oninput = (e) => { hum = +e.target.value; build(); }; q('#play').onclick = play; q('#flip').onclick = () => { flip = !flip; build(); };
    build(); return () => clearTimeout(timer);
  }
  return { relay: { title: 'السكيما والمحاكاة', mount: relay }, dht: { title: 'كيف يرسل الحساس القراءة', mount: dht }, frame, bitsOf, decode };
})();
if (typeof module !== 'undefined') module.exports = LAB;
