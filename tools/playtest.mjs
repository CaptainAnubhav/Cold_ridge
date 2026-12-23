// Proves the game can still be finished. Usage: npm run playtest -- [recruit|soldier|veteran] [path to another build]
// Four bots play the whole campaign at the same time, each in its own browser. A fifth browser draws every mission with full graphics and looks for shader errors or a blank picture.
import { chromium } from 'playwright';
import { readFileSync, mkdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const root = fileURLToPath(new URL('..', import.meta.url)), diff = process.argv[2] || 'soldier', file = resolve(process.argv[3] || root + 'dist/Cold_Ridge.html');
const bot = readFileSync(root + 'tools/bot.js', 'utf8'); mkdirSync(root + 'dist', { recursive: true });

async function play([name, god]) {
  const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined, args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  try {
    const page = await browser.newPage({ viewport: { width: 1280, height: 720 } }), errors = [];
    page.on('pageerror', e => errors.push(e.stack || String(e)));
    await page.addInitScript('window.__bot=1');
    await page.goto(pathToFileURL(file).href);
    await page.waitForFunction(() => window.GAME, null, { timeout: 120000 });
    await page.evaluate(d => { window.AudioContext = window.webkitAudioContext = undefined; window.requestAnimationFrame = () => 0; GAME.G.diff = d }, diff);
    await page.evaluate(bot);
    const r = await page.evaluate(g => playBot(1, g, 900), god), won = r.mode === 'end';
    let text = `${name}: ${won ? 'WON' : r.mode === 'dead' ? 'died' : 'STUCK'} in mission ${r.mission} after ${r.t}s, ${r.stats.kills} enemies down` + (won ? '' : `, left: ${r.left.join(', ')}`);
    if (!won && r.mode !== 'dead') text += '\n  log: ' + JSON.stringify(r.log.slice(-6));
    return { text, errors, ok: won || !god && r.mode === 'dead' };
  } catch (e) { return { text: `${name}: could not run`, errors: [e.stack || String(e)], ok: false }; }
  finally { await browser.close(); }
}
async function draw() {
  const args = ['--enable-gpu', '--ignore-gpu-blocklist', '--mute-audio', ...(process.platform === 'darwin' ? ['--use-angle=metal'] : [])];
  let browser; try { browser = await chromium.launch({ channel: 'chromium', args }) } catch { browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined, args }) }
  try {
    const page = await browser.newPage({ viewport: { width: 1280, height: 720 } }), errors = [];
    page.on('pageerror', e => errors.push(e.stack || String(e))); page.on('console', m => { if (m.type() === 'error' || /^THREE\.|WebGL.*(error|invalid)/i.test(m.text())) errors.push(m.text().slice(0, 900)) });
    await page.addInitScript('window.__bot=1;window.__full=1'); await page.goto(pathToFileURL(file).href);
    await page.waitForFunction(() => window.GAME, null, { timeout: 120000 }); await page.waitForTimeout(300); await page.screenshot({ path: root + 'dist/menu.png', timeout: 60000 });
    const flat = await page.evaluate(() => { window.requestAnimationFrame = () => 0; const A = GAME, gl = A.R3.getContext(), bad = []; for (const m of [1, 2, 3]) { A.startMission(m); for (let i = 0; i < 20; i++) A.step(1 / 60); A.render(); A.render(); const w = gl.drawingBufferWidth, h = gl.drawingBufferHeight, px = new Uint8Array(w * h * 4); gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, px); let s = 0, q = 0, n = 0; for (let i = 0; i < px.length; i += 404) { s += px[i]; q += px[i] ** 2; n++ } if (Math.sqrt(q / n - (s / n) ** 2) < 5) bad.push(m) } return bad });
    if (flat.length) errors.push('blank picture in mission ' + flat.join(', '));
    return { text: 'Draws all missions with full graphics: ' + (errors.length ? 'NO' : 'yes'), errors, ok: !errors.length };
  } catch (e) { return { text: 'Drawing check could not run', errors: [e.stack || String(e)], ok: false }; }
  finally { await browser.close(); }
}
const all = await Promise.all([draw(), ...[['Can be finished (no damage)', true], ['Fair fight 1', false], ['Fair fight 2', false], ['Fair fight 3', false]].map(play)]);
const errors = [...new Set(all.flatMap(r => r.errors))]; for (const r of all) console.log(r.text);
if (errors.length) console.log('PAGE ERRORS\n' + errors.join('\n'));
const ok = all.every(r => r.ok) && !errors.length; console.log(ok ? 'PASS' : 'FAIL'); process.exit(ok ? 0 : 1);
