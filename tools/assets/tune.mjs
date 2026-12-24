// VOICE_TOOLS=<folder with lamejs> node tools/assets/tune.mjs
// Plays the game's own little tune for the day in the opening film: strummed strings, a bass, brushes and somebody who whistles.
// Written for this game. 104.75 beats a minute with the first beat at 0.441 s, because the pictures are cut to that.
import { pathToFileURL } from 'node:url';
import { writeFileSync, mkdirSync } from 'node:fs';
const lame = await import(pathToFileURL((process.env.VOICE_TOOLS || '.') + '/node_modules/@breezystack/lamejs/dist/lamejs.js').href);
const HZ = 32000, BEAT = 60 / 104.75, T0 = .441, SEC = 97, mix = new Float32Array(HZ * SEC), hz = m => 440 * 2 ** ((m - 69) / 12);
let seed = 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
/** Beats to seconds. The second half of every beat comes a little late: that is the swing. */
const at = b => { const w = Math.floor(b), f = b - w; return T0 + BEAT * (w + (f < .5 ? f * 1.22 : .61 + (f - .5) * .78)) };
/** A plucked string: noise that runs round in a loop and gets softer. */
function pluck(t, m, g, d = 1.4, soft = .5) {
  const n = Math.round(HZ / hz(m) - .5), L = new Float32Array(n); let s = 0;
  for (let i = 0; i < n; i++) { s += (rnd() * 2 - 1 - s) * (1 - soft * .8); L[i] = s }
  const a = t * HZ | 0, e = Math.min(mix.length, a + d * HZ | 0), k = .5, loss = .9965 - (m - 50) * .00006;
  for (let i = a, j = 0; i < e; i++) { const v = L[j], w = L[(j + 1) % n]; L[j] = (v * k + w * (1 - k)) * loss; j = (j + 1) % n; mix[i] += v * g * Math.min(1, (e - i) / 2000) }
}
/** A bass that is plucked with the thumb. */
function bass(t, m, g, d = .9) { const f = hz(m), a = t * HZ | 0; for (let i = 0; i < d * HZ && a + i < mix.length; i++) { const x = i / HZ, e = Math.min(1, x * 160) * Math.exp(-x * 3.4) * Math.min(1, (d - x) * 30); mix[a + i] += (Math.sin(6.2832 * f * x) + .35 * Math.sin(12.566 * f * x) * Math.exp(-x * 6) + .12 * Math.sin(18.85 * f * x) * Math.exp(-x * 12)) * e * g } }
/** Brushes and fingers. */
function brush(t, g, d, tone) { const a = t * HZ | 0; let l = 0, h = 0; for (let i = 0; i < d * 6 * HZ && a + i < mix.length; i++) { const n = rnd() * 2 - 1; l += (n - l) * tone; h += (l - h) * .25; mix[a + i] += (l - h) * g * Math.min(1, i / 60) * Math.exp(-i / HZ / d) } }
/** Whistling: one voice that glides from note to note. N: [beat, length, note] */
function whistle(N, g) {
  let ph = 0, f = hz(N[0][2]), v = 0, br = 0;
  for (let k = 0, i = at(N[0][0]) * HZ | 0; i < mix.length; i++) {
    const t = i / HZ; while (k < N.length - 1 && t >= at(N[k + 1][0])) k++;
    const [b, len, m] = N[k], s = at(b), e = at(b + len) - .045, on = t >= s && t < e, x = t - s;
    f += (hz(m) - f) * .0011; const vib = 1 + .0052 * Math.sin(t * 34.5) * Math.min(1, Math.max(0, x - .18) * 4), sw = .82 + .18 * Math.sin(Math.min(1, x / .5) * 1.57);
    v += ((on ? sw : 0) - v) * (on ? .0026 : .0042); ph += 6.2832 * f * vib / HZ; br += (rnd() * 2 - 1 - br) * .5;
    mix[i] += (Math.sin(ph) + .055 * Math.sin(ph * 2) + br * .045) * v * g;
    if (k == N.length - 1 && t > e + .5) break;
  }
}
/* the chords: a letter for each bar, sometimes two, as notes on four strings and a bass note */
const C = { D: [[62, 66, 69, 74], 38], Fs: [[61, 66, 69, 76], 42], G: [[62, 67, 71, 74], 43], A: [[61, 67, 69, 76], 45], B: [[62, 66, 69, 78], 47], E: [[62, 67, 71, 76], 40], Gm: [[62, 67, 70, 76], 43], B7: [[63, 66, 69, 78], 47], D6: [[62, 66, 71, 74], 38] };
const A = ['D', 'Fs', 'G', 'A', 'D', 'B', ['E', 'A'], 'D'], M = ['G', 'Gm', 'D', 'B7', 'E', 'A', ['Fs', 'B7'], ['E', 'A']], SONG = ['D', 'D6', ...A, ...A.slice(0, 7), 'D6', ...M, ...A, 'D', 'D6', 'D', 'D'];
/* the melody, beats counted from the start of each part */
const VA = [[1, .5, 69], [1.5, .5, 71], [2, 1.4, 74], [3.5, .5, 71], [4, 1, 69], [5, 1, 66], [6, 1.6, 69], [8.5, .5, 71], [9, .5, 74], [9.5, .5, 76], [10, 1.4, 78], [11.5, .5, 76], [12, .5, 74], [12.5, .5, 76], [13, 1, 73], [14, 1.7, 69], [17, .5, 69], [17.5, .5, 71], [18, 1, 74], [19, 1, 78], [20, 1.4, 81], [21.5, .5, 78], [22, 1, 76], [23, 1, 74], [24, .5, 76], [24.5, .5, 78], [25, .5, 76], [25.5, .5, 71], [26, 1, 73], [27, 1, 76], [28, 2.6, 74]];
const VB = [[0, 1.4, 79], [1.5, .5, 78], [2, 1, 79], [3, 1, 83], [4, 1.4, 82], [5.5, .5, 79], [6, 1.7, 76], [8, 1.4, 78], [9.5, .5, 76], [10, 1, 78], [11, 1, 81], [12, 1, 78], [13, 1, 75], [14, 1.7, 71], [16.5, .5, 76], [17, .5, 79], [17.5, .5, 78], [18, 1, 76], [19, 1, 74], [20, 1, 73], [21, 1, 76], [22, 1.7, 79], [24, 1, 78], [25, 1, 81], [26, .5, 78], [26.5, .5, 75], [27, 1, 78], [28, 1, 76], [29, .5, 79], [29.5, .5, 78], [30, 1, 76], [31, 1, 73]];
/* second time round it answers itself a little differently */
const VA2 = [...VA.slice(0, 15), [16.5, .5, 74], [17, .5, 76], [17.5, .5, 78], [18, 1, 81], [19, 1, 78], [20, 1, 83], [21, .5, 81], [21.5, .5, 78], [22, 1.6, 76], [24, .5, 76], [24.5, .5, 78], [25, 1, 79], [26, .5, 78], [26.5, .5, 76], [27, 1, 73], [28, 2.6, 74]];
SONG.forEach((c, bar) => {
  const b0 = bar * 4, two = Array.isArray(c), ch = q => C[two ? c[q >> 1] : c], last = bar == SONG.length - 1;
  /* down, down up, up, down up */
  for (const [b, dir, g] of last ? [[0, 1, 1.1]] : [[0, 1, 1], [1, 1, .72], [1.5, -1, .5], [2.5, -1, .62], [3, 1, .8], [3.5, -1, .5]]) { const S = [...ch(b)[0]], L = dir > 0 ? S : S.reverse(); L.forEach((m, i) => pluck(at(b0 + b) + i * .013 + rnd() * .004, m + 0, .15 * g * (.85 + rnd() * .3), last ? 3 : .85, dir > 0 ? .55 : .35)) }
  bass(at(b0), ch(0)[1], .30); if (!last) bass(at(b0 + 2), two ? ch(2)[1] : ch(0)[1] + 7 - (ch(0)[1] > 43 ? 12 : 0), .24);
  if (bar > 1 && !last) for (let b = 0; b < 4; b += .5) brush(at(b0 + b), b % 1 ? .11 : .07, .030, .75);
  if (bar > 9 && !last) for (const b of [1, 3]) brush(at(b0 + b), .5, .022, .40);
  /* now and then a drop falls */
  if (bar > 1 && rnd() < .55 && !last) { const b = 1 + Math.floor(rnd() * 6) / 2, m = 86 + [0, 4, 7, 12][rnd() * 4 | 0]; pluck(at(b0 + b), m, .10, .5, .1) }
});
const part = (V, bar) => V.map(([b, l, m]) => [b + bar * 4, l, m]);
whistle([...part(VA, 2), ...part(VA2, 10), ...part(VB, 18), ...part(VA2, 26), [139, .5, 69], [139.5, .5, 71], [140, 1.5, 74], [142, 1.6, 78], [146, 1.6, 81]], .20);
/* a small room */
for (const [ms, g] of [[29.7, .16], [37.1, .14], [41.1, .13], [53.3, .10]]) { const n = ms * HZ / 1000 | 0; let l = 0; for (let i = n; i < mix.length; i++) { l += (mix[i - n] - l) * .45; mix[i] += l * g } }
let top = 0; for (const v of mix) top = Math.max(top, Math.abs(v));
const pcm = Int16Array.from(mix, v => Math.tanh(v / top * 1.35) / Math.tanh(1.35) * 30000), enc = new lame.Mp3Encoder(1, HZ, 72), out = [];
for (let i = 0; i < pcm.length; i += 1152) { const f = enc.encodeBuffer(pcm.subarray(i, i + 1152)); if (f.length) out.push(Buffer.from(f)) } out.push(Buffer.from(enc.flush()));
const to = new URL('../../assets/music/', import.meta.url); mkdirSync(to, { recursive: true }); const all = Buffer.concat(out); writeFileSync(new URL('day.mp3', to), all);
console.log(`assets/music/day.mp3: ${SEC} s, ${(all.length / 1e6).toFixed(2)} MB`);
