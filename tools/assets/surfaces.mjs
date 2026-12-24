// Photo-scanned surfaces -> assets/surf/<name>_c.webp (colour, with soft shading baked in) and <name>_n.webp (red/green = surface direction, blue = roughness).
import sharp from 'sharp'; import { existsSync, mkdirSync, statSync } from 'node:fs';
import { CACHE, OUT } from './cache.mjs'; import { SURFACES, TABLE } from './manifest.mjs';
for (const d of ['surf', 'scene']) mkdirSync(OUT + d, { recursive: true }); let total = 0;
const only = process.argv.slice(2);
await Promise.all([...Object.entries(SURFACES).map(([k, v]) => ['surf/' + k, v]), ['scene/table', TABLE]].filter(([k]) => !only.length || only.includes(k.split('/')[1])).map(async ([k, { id, size, q = 74 }]) => {
  const d = CACHE + 'surf/' + id + '/', f = n => ['jpg', 'png'].map(e => d + n + '.' + e).find(existsSync), rd = async (n, ch) => { const p = f(n); if (!p) return null; let q = sharp(p).resize(size, size, { kernel: 'lanczos3' }).toColourspace('srgb').removeAlpha(); if (ch === 1) q = q.extractChannel(0); return q.raw().toBuffer() };
  const [c, n, r, a] = await Promise.all([rd('color', 3), rd('normal', 3), rd('rough', 1), rd('ao', 1)]), o = Buffer.alloc(size * size * 3), m = Buffer.alloc(size * size * 3);
  for (let i = 0; i < size * size; i++) { const k2 = a ? .45 + .55 * a[i] / 255 : 1; for (let e = 0; e < 3; e++) o[i * 3 + e] = c[i * 3 + e] * k2; m[i * 3] = n[i * 3]; m[i * 3 + 1] = n[i * 3 + 1]; m[i * 3 + 2] = r ? r[i] : 200 }
  const raw = { raw: { width: size, height: size, channels: 3 } }; await sharp(o, raw).webp({ quality: q, effort: 6 }).toFile(OUT + k + '_c.webp'); await sharp(m, raw).webp({ quality: q, effort: 6, smartSubsample: true }).toFile(OUT + k + '_n.webp');
  const s = ['c', 'n'].map(e => statSync(OUT + `${k}_${e}.webp`).size); total += s[0] + s[1]; const av = await sharp(o, raw).resize(1, 1).raw().toBuffer(); console.log(k.padEnd(14), s.map(x => Math.round(x / 1024) + 'KB').join(' '), 'average', [...av].join(','));
})); console.log('surfaces', Math.round(total / 1024) + ' KB');
