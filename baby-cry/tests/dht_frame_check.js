// node tests/dht_frame_check.js : every reading survives encode/decode, and any single flipped bit is rejected
const L = require('../webapp/circuit-lab.js'); let n = 0, caught = 0;
for (let t = -400; t <= 800; t += 7) for (let h = 0; h <= 1000; h += 13) { const d = L.decode(L.bitsOf(L.frame(t / 10, h / 10))); if (!d.ok || Math.abs(d.temp - t / 10) > 1e-9 || Math.abs(d.hum - h / 10) > 1e-9) throw new Error([t, h]); n++; }
const f = L.bitsOf(L.frame(36.5, 57)); for (let i = 0; i < 40; i++) { const g = [...f]; g[i] ^= 1; if (!L.decode(g).ok) caught++; }
if (caught !== 40) throw new Error('missed a flipped bit'); console.log('readings', n, 'flipped bits caught', caught);
