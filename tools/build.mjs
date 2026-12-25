// Joins src/, three.js and everything in assets/ into one playable file: dist/Cold_Ridge.html
import { readFileSync, writeFileSync, readdirSync, mkdirSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { buildSync } from 'esbuild';
const root = fileURLToPath(new URL('..', import.meta.url));
const read = p => readFileSync(root + p, 'utf8');

/** three.js plus the add-ons the game uses, as one plain script. Bundled once per process. */
let lib;
const bundleLib = () => lib ??= buildSync({
  stdin: { resolveDir: root, contents: `
    import * as THREE from 'three';
    import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
    import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
    import { clone as cloneRig } from 'three/examples/jsm/utils/SkeletonUtils.js';
    window.THREE = THREE; window.LIB = { GLTFLoader, MeshoptDecoder, cloneRig };` },
  bundle: true, minify: true, format: 'iife', legalComments: 'none', write: false,
}).outputFiles[0].text.replaceAll('</script', '<\\/script');

/** Files in assets/ that the game reads. Each becomes a text block in the page, so it still runs from one file with no server. */
export function assetList() {
  const out = [];
  for (const d of readdirSync(root + 'assets', { withFileTypes: true })) if (d.isDirectory())
    for (const f of readdirSync(root + 'assets/' + d.name)) if (/\.(webp|glb|json|m4a|mp3)$/.test(f)) out.push(d.name + '/' + f);
  return out.sort();
}
/** Files in private/ are packed too, if there are any: music that may be played at home, but not published. `npm run build -- --public` leaves them out. */
export const privateList = () => existsSync(root + 'private') && !process.argv.includes('--public') ? readdirSync(root + 'private').filter(f => /\.(mp3|m4a|webp|json)$/.test(f)).map(f => 'private/' + f) : [];

/** The letters of the menus, as part of the style sheet: name_weight.woff2. */
const fonts = () => readdirSync(root + 'assets/font').filter(f => f.endsWith('.woff2')).sort().map(f => { const [n, w] = f.slice(0, -6).split('_'); return `@font-face{font-family:"${n.split('-').map(s => s[0].toUpperCase() + s.slice(1)).join(' ')}";font-weight:${w};src:url(data:font/woff2;base64,${readFileSync(root + 'assets/font/' + f).toString('base64')}) format("woff2")}` }).join('\n');

/** out: where to write the page, dist/Cold_Ridge.html unless told otherwise. */
export function build(out = root + 'dist/Cold_Ridge.html') {
  const files = readdirSync(root + 'src').filter(f => f.endsWith('.js')).sort().map(f => [f, read('src/' + f)]), code = files.map(f => f[1]).join('\n');
  /* the film files keep their names in a block of their own, but a `function` in a block still takes the place of a function of the game with the same name */
  const film = files.filter(([, c]) => /^\{/m.test(c.replace(/\/\*[^]*?\*\//g, '').trimStart().slice(0, 1))), games = files.filter(f => !film.includes(f)); for (const [f, c] of film) for (const [, n] of c.matchAll(/\bfunction\*? ([\w$]+)\(/g)) for (const [g, d] of games) if (new RegExp(`^(async )?function\\*? ${n.replace('$', '\\$')}\\(`, 'm').test(d)) throw new Error(`src/${f} and src/${g} both have a function called ${n}`);
  /* a private song takes the place of the game's own tune */const own = privateList(), pack = [...assetList().filter(f => !own.includes(f.replace('music/', 'private/'))).map(f => [f, 'assets/' + f]), ...own.map(f => [f, f])].map(([n, f]) => `<script type="text/plain" id="a:${n}">${readFileSync(root + f).toString('base64')}</script>`).join('\n');
  const html = read('src/head.html').replace(/\/\*FONTS[^*]*\*\//, () => fonts()) + pack
    + '\n<script>/* three.js r160 and its GLTFLoader, MIT licence, https://threejs.org. meshoptimizer decoder, MIT licence, (c) Arseny Kapoulkine */\n' + bundleLib() + '\n</script>\n'
    + '<script>\n(async()=>{\n' + code + '\n})().catch(e=>{window.bootFailed?.(e);throw e});\n</script>\n</body></html>\n';
  mkdirSync(root + 'dist', { recursive: true });
  writeFileSync(out, html);
  return html;
}
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) { const out = process.argv.slice(2).find(a => !a.startsWith('--')); console.log('Built ' + (out || 'dist/Cold_Ridge.html') + ',', (build(out).length / 1048576).toFixed(1), 'MB'); if (privateList().length) console.log('It contains ' + privateList().join(', ') + ': only for yourself. To publish, build with: npm run build -- --public'); }
