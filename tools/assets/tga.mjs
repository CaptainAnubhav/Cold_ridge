// Minimal TGA reader (types 2 and 10, 24/32 bit) for the Rocketbox textures. Returns raw RGB for sharp, or RGBA with alpha = true. cover() hides parts of such a picture.
export function readTGA(b, alpha = false) {
  const id = b[0], type = b[2], w = b.readUInt16LE(12), h = b.readUInt16LE(14), n = b[16] / 8, top = b[17] & 32; let p = 18 + id;
  const src = type === 2 ? b.subarray(p, p + w * h * n) : (() => { const o = Buffer.alloc(w * h * n); let i = 0; while (i < o.length) { const c = b[p++], k = (c & 127) + 1; if (c & 128) { for (let j = 0; j < k; j++, i += n) b.copy(o, i, p, p + n); p += n } else { b.copy(o, i, p, p + k * n); i += k * n; p += k * n } } return o })();
  const c = alpha ? 4 : 3, out = Buffer.alloc(w * h * c);
  for (let y = 0; y < h; y++) { const sy = top ? y : h - 1 - y; for (let x = 0; x < w; x++) { const s = (sy * w + x) * n, d = (y * w + x) * c; out[d] = src[s + 2]; out[d + 1] = src[s + 1]; out[d + 2] = src[s]; if (alpha) out[d + 3] = n == 4 ? src[s + 3] : 255 } }
  return { data: out, info: { width: w, height: h, channels: c } };
}
/** Covers rectangles with a copy of the cloth next to them, with soft edges. L: list of [x0, y0, x1, y1, copy-from offset x, y] as fractions of the picture. */
export function cover(t, L) { const { width: w, height: h } = t.info, d = t.data, s = Buffer.from(d); for (const [x0, y0, x1, y1, ox, oy] of L || []) { const X0 = x0 * w | 0, X1 = x1 * w | 0, Y0 = y0 * h | 0, Y1 = y1 * h | 0, DX = ox * w | 0, DY = oy * h | 0, f = 14 * w / 2048; for (let y = Y0; y < Y1; y++) for (let x = X0; x < X1; x++) { const k = Math.min(1, Math.min(x - X0, X1 - x, y - Y0, Y1 - y) / f), a = (y * w + x) * 3, b = ((y + DY) * w + x + DX) * 3; for (let c = 0; c < 3; c++) d[a + c] = d[a + c] * (1 - k) + s[b + c] * k } } return t }
