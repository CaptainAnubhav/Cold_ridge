// The letters of the menus and the display -> assets/font/: Barlow and Barlow Condensed by Jeremy Tribby, SIL Open Font License 1.1, https://github.com/jpt/barlow
// Only the Latin part, as Google Fonts hands it out. The build puts them into the page, so the game starts without the net. Usage: node tools/assets/fonts.mjs
import { mkdirSync, writeFileSync } from 'node:fs';
import { OUT } from './cache.mjs';
const dir = OUT + 'font/', UA = { 'user-agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36' }; mkdirSync(dir, { recursive: true });
const css = await (await fetch('https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@500;600;700&family=Barlow:wght@400;500;600', { headers: UA })).text();
for (const [, rule] of css.matchAll(/\/\* latin \*\/\s*@font-face \{([^}]*)\}/g)) {
  const name = /font-family: '([^']+)'/.exec(rule)[1].toLowerCase().replace(' ', '-') + '_' + /font-weight: (\d+)/.exec(rule)[1] + '.woff2', b = Buffer.from(await (await fetch(/url\(([^)]+)\)/.exec(rule)[1], { headers: UA })).arrayBuffer());
  if (b.toString('latin1', 0, 4) != 'wOF2') throw new Error(name + ' is not a font'); writeFileSync(dir + name, b); console.log(name.padEnd(28), (b.length / 1024).toFixed(1) + ' KB');
}
