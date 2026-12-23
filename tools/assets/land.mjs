// Public elevation tiles -> assets/land/peaks.webp: a square height picture centred on one valley, already turned to the game's axes.
// Height above the valley floor in half metres = red * 256 + green, where green runs backwards on odd reds (keeps the picture smooth, so it packs well).
import { mkdirSync, statSync } from 'node:fs'; import { fileURLToPath } from 'node:url'; import sharp from 'sharp';
import { CACHE, OUT } from './cache.mjs'; import { LAND } from './manifest.mjs';
/** Tiles that cover the chosen square, plus helpers to go from metres to tile pixels. */
export function landTiles({ lat, lon, zoom, span }) {
  const n = 2 ** zoom, f = lat * Math.PI / 180, cx = (lon + 180) / 360 * n * 256, cy = (1 - Math.asinh(Math.tan(f)) / Math.PI) / 2 * n * 256, mpp = 40075016 * Math.cos(f) / n / 256, r = span * .5 * Math.SQRT2 / mpp + 2, tiles = [];
  for (let y = Math.floor((cy - r) / 256); y <= Math.floor((cy + r) / 256); y++) for (let x = Math.floor((cx - r) / 256); x <= Math.floor((cx + r) / 256); x++) tiles.push([x, y]);
  return { tiles, cx, cy, mpp };
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const { tiles, cx, cy, mpp } = landTiles(LAND), T = new Map();
  await Promise.all(tiles.map(async ([x, y]) => { const { data, info } = await sharp(CACHE + `land/${LAND.zoom}_${x}_${y}.png`).removeAlpha().raw().toBuffer({ resolveWithObject: true }), h = new Float32Array(65536); for (let i = 0; i < 65536; i++) { const k = i * info.channels; h[i] = data[k] * 256 + data[k + 1] + data[k + 2] / 256 - 32768 } T.set(x + ',' + y, h) }));
  const at = (x, y) => T.get((x >> 8) + ',' + (y >> 8))[(y & 255) * 256 + (x & 255)], bil = (x, y) => { x -= .5; y -= .5; const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j; return (at(i, j) * (1 - u) + at(i + 1, j) * u) * (1 - v) + (at(i, j + 1) * (1 - u) + at(i + 1, j + 1) * u) * v };
  const N = LAND.size, a = -LAND.turn * Math.PI / 180, c = Math.cos(a), s = Math.sin(a), base = bil(cx, cy), px = Buffer.alloc(N * N * 3); let top = 0;
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const X = ((i + .5) / N - .5) * LAND.span / mpp, Z = ((j + .5) / N - .5) * LAND.span / mpp, h = Math.max(0, bil(cx + X * c - Z * s, cy + X * s + Z * c) - base); top = Math.max(top, h); const q = Math.round(h * 2), hi = q >> 8, lo = q & 255, k = (j * N + i) * 3; px[k] = hi; px[k + 1] = hi & 1 ? 255 - lo : lo }
  mkdirSync(OUT + 'land', { recursive: true }); await sharp(px, { raw: { width: N, height: N, channels: 3 } }).webp({ lossless: true, effort: 6 }).toFile(OUT + 'land/peaks.webp');
  console.log('peaks', N + 'px', Math.round(statSync(OUT + 'land/peaks.webp').size / 1024) + 'KB', 'highest', Math.round(top) + ' m above the valley');
}
