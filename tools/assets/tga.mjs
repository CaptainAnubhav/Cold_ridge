// Minimal TGA reader (types 2 and 10, 24/32 bit) for the Rocketbox textures. Returns raw RGB for sharp.
export function readTGA(b) {
  const id = b[0], type = b[2], w = b.readUInt16LE(12), h = b.readUInt16LE(14), n = b[16] / 8, top = b[17] & 32; let p = 18 + id;
  const src = type === 2 ? b.subarray(p, p + w * h * n) : (() => { const o = Buffer.alloc(w * h * n); let i = 0; while (i < o.length) { const c = b[p++], k = (c & 127) + 1; if (c & 128) { for (let j = 0; j < k; j++, i += n) b.copy(o, i, p, p + n); p += n } else { b.copy(o, i, p, p + k * n); i += k * n; p += k * n } } return o })();
  const out = Buffer.alloc(w * h * 3);
  for (let y = 0; y < h; y++) { const sy = top ? y : h - 1 - y; for (let x = 0; x < w; x++) { const s = (sy * w + x) * n, d = (y * w + x) * 3; out[d] = src[s + 2]; out[d + 1] = src[s + 1]; out[d + 2] = src[s] } }
  return { data: out, info: { width: w, height: h, channels: 3 } };
}
