// Proves the game can still be finished. Usage: npm run playtest -- [recruit|soldier|veteran]
import { chromium } from 'playwright';
import { readFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
const root = fileURLToPath(new URL('..', import.meta.url)), diff = process.argv[2] || 'soldier';
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined, args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
const errors = []; page.on('pageerror', e => errors.push(e.stack || String(e)));
await page.addInitScript('window.__bot=1');
await page.goto(pathToFileURL(root + 'dist/Cold_Ridge.html').href);
await page.waitForFunction(() => window.GAME, null, { timeout: 60000 });
await page.waitForTimeout(1500);
mkdirSync(root + 'dist', { recursive: true }); await page.screenshot({ path: root + 'dist/menu.png' });
await page.evaluate(d => { window.AudioContext = window.webkitAudioContext = undefined; window.requestAnimationFrame = () => 0; GAME.G.diff = d }, diff);
await page.evaluate(readFileSync(root + 'tools/bot.js', 'utf8'));
let ok = true;
for (const [name, god] of [['Can be finished (no damage)', true], ['Fair fight 1', false], ['Fair fight 2', false], ['Fair fight 3', false]]) {
  const r = await page.evaluate(g => playBot(1, g, 900), god);
  const won = r.mode === 'end'; if (god && !won) ok = false;
  console.log(`${name}: ${won ? 'WON' : r.mode === 'dead' ? 'died' : 'STUCK'} in mission ${r.mission} after ${r.t}s, ${r.stats.kills} enemies down` + (won ? '' : `, left: ${r.left.join(', ')}`));
  if (!won && r.mode !== 'dead') console.log('  log:', JSON.stringify(r.log.slice(-6)));
}
await browser.close();
if (errors.length) { console.log('PAGE ERRORS\n' + errors.join('\n')); ok = false; }
console.log(ok ? 'PASS' : 'FAIL'); process.exit(ok ? 0 : 1);
