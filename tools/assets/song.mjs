// node tools/assets/song.mjs <song.mp3> [seconds]
// Cuts the beginning of an mp3 without loss, for the day in the opening film, and puts it into private/ (which git ignores).
// `npm run build` then packs it instead of the game's own tune. `npm run build -- --public` leaves it out:
// a song that belongs to somebody else needs a licence before the game may be given to others.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
const [src, secs = 96] = process.argv.slice(2);
if (!src) { console.log('node tools/assets/song.mjs <song.mp3> [seconds]'); process.exit(1) }
const b = readFileSync(src), KBPS = [0, 32, 40, 48, 56, 64, 80, 96, 112, 128, 160, 192, 224, 256, 320], HZ = [44100, 48000, 32000];
let i = b.toString('latin1', 0, 3) == 'ID3' ? 10 + ((b[6] & 127) << 21 | (b[7] & 127) << 14 | (b[8] & 127) << 7 | b[9] & 127) : 0, t = 0, n = 0;
const first = i;
while (t < secs && i < b.length - 4) {
  const h = b.readUInt32BE(i);
  if (h >>> 21 != 0x7ff || (h >> 19 & 3) != 3 || (h >> 17 & 3) != 1) break; // only MPEG-1 layer 3, which is what music comes in
  const hz = HZ[h >> 10 & 3]; i += (144000 * KBPS[h >> 12 & 15] / hz | 0) + (h >> 9 & 1); t += 1152 / hz; n++;
}
if (n < 100) throw new Error('This does not look like an MPEG-1 layer 3 file.');
const out = Buffer.from(b.subarray(first, i)), x = out.subarray(0, 200).indexOf('Xing');
// the first frame says how long the file is
if (x > 0) { const f = out.readUInt32BE(x + 4); let p = x + 8; if (f & 1) { out.writeUInt32BE(n - 1, p); p += 4 } if (f & 2) out.writeUInt32BE(out.length, p) }
const to = new URL('../../private/', import.meta.url); mkdirSync(to, { recursive: true }); writeFileSync(new URL('day.mp3', to), out);
console.log(`private/day.mp3: ${t.toFixed(1)} s, ${(out.length / 1e6).toFixed(2)} MB`);
