// Proves the game can still be finished. Usage: npm run playtest -- [recruit|soldier|veteran] [path to another build]
// Four bots play the whole campaign at the same time, each in its own browser. A fifth browser draws every mission with full graphics and looks for shader errors or a blank picture.
// A sixth one checks that aiming and firing answer to mouse, keyboard and touch, and that a guard under the crosshair is hit.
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
async function aim() {
  const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined, args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  try {
    const page = await browser.newPage({ viewport: { width: 1280, height: 720 } }), errors = []; page.on('pageerror', e => errors.push(e.stack || String(e)));
    await page.addInitScript('window.__bot=1'); await page.goto(pathToFileURL(file).href); await page.waitForFunction(() => window.GAME, null, { timeout: 120000 });
    const bad = await page.evaluate(async () => {
      window.AudioContext = window.webkitAudioContext = undefined; window.requestAnimationFrame = () => 0; const A = GAME, G = A.G, P = A.P, bad = [], cv = A.R3.domElement, step = n => { for (let i = 0; i < n; i++) A.step(1 / 60) };
      const mouse = (t, b) => cv.dispatchEvent(new MouseEvent('mouse' + t, { button: b, bubbles: true, clientX: 640, clientY: 360 })), key = (t, c) => dispatchEvent(new KeyboardEvent('key' + t, { code: c, bubbles: true })), touch = (t, a) => document.querySelector(`#touch [data-a=${a}]`).dispatchEvent(new PointerEvent('pointer' + t, { pointerId: 1, bubbles: true })), shots = f => { const n = G.stats.shots; f(); step(22); return G.stats.shots - n };
      A.startMission(1); for (const e of G.enemies) e.sense = () => { }; step(40); mouse('down', 0); mouse('up', 0); await new Promise(r => setTimeout(r, 200)); step(30); P.inv.wasp.mag = 17;
      let n = 0; for (let i = 0; i < 8; i++) n += shots(() => { mouse('down', 0); mouse('up', 0) }); if (n != 8) bad.push(`${n} of 8 quick clicks fired`);
      if (shots(() => { key('down', 'KeyF'); key('up', 'KeyF') }) != 1) bad.push('F does not fire'); if (shots(() => { touch('down', 'fire'); touch('up', 'fire') }) != 1) bad.push('the touch button does not fire');
      for (const [what, on] of [['right click', () => { mouse('down', 2); mouse('up', 2) }], ['Q', () => { key('down', 'KeyQ'); key('up', 'KeyQ') }], ['the touch button', () => touch('down', 'aim')]]) { on(); step(40); if (P.ads < .9) bad.push(`${what} does not raise the sights`); on(); step(40); if (P.ads > .1) bad.push(`${what} does not lower the sights`) } touch('up', 'aim');
      const y0 = P.yaw; key('down', 'ArrowRight'); step(20); key('up', 'ArrowRight'); step(20); if (!(P.yaw < y0 - .05)) bad.push('the arrow keys do not turn the view');
      /* a burst climbs, then the view comes back to where it was */P.inv.kestrel = { mag: 30, res: 90 }; P.cur = 'kestrel'; const p0 = P.pitch; key('down', 'KeyF'); step(45); key('up', 'KeyF'); step(80); if (Math.abs(P.pitch + P.rp - p0) > .003) bad.push('the view does not settle after a burst');
      /* a guard under the crosshair is hit in every posture, without aim help */G.assist = 0; for (const [what, sp, aim, cr] of [['standing', 0, 0, 0], ['walking', 1.35, 0, 0], ['aiming', 0, 1, 0], ['kneeling', 0, 1, 1]]) for (const part of [4, 6]) { let h = 0; for (let i = 0; i < 6; i++) { A.startMission(1); const e = G.enemies.find(q => q.kind == 'guard'); G.enemies.splice(0, 99, e); e.hp = 1e5; e.step = () => { }; P.pos.set(0, 0, 40); const a = i * 1.05; e.pos.set(0, 0, 26); e.sol.root.position.copy(e.pos); e.sol.root.rotation.y = a; for (let k = 0; k < 50; k++) e.sol.update(1 / 60, sp, aim, cr); P.adsWant = true; step(40); const o = A.eye().clone(), j = e.sol.joint(part); if (part == 6) j[1] += .07; P.yaw = Math.atan2(o.x - j[0], o.z - j[2]); P.pitch = Math.atan2(j[1] - o.y, Math.hypot(j[0] - o.x, j[2] - o.z)); step(1); const n = G.stats.hits; mouse('down', 0); mouse('up', 0); step(4); h += G.stats.hits - n } if (h < 6) bad.push(`${what} guard: ${h} of 6 shots at the ${part == 6 ? 'head' : 'chest'} hit`) }
      return bad });
    return { text: 'Aiming and firing answer to mouse, keyboard and touch: ' + (bad.length ? 'NO, ' + bad.join('; ') : 'yes'), errors, ok: !bad.length && !errors.length };
  } catch (e) { return { text: 'Aiming check could not run', errors: [e.stack || String(e)], ok: false }; }
  finally { await browser.close(); }
}
const all = await Promise.all([draw(), aim(), ...[['Can be finished (no damage)', true], ['Fair fight 1', false], ['Fair fight 2', false], ['Fair fight 3', false]].map(play)]);
const errors = [...new Set(all.flatMap(r => r.errors))]; for (const r of all) console.log(r.text);
if (errors.length) console.log('PAGE ERRORS\n' + errors.join('\n'));
const ok = all.every(r => r.ok) && !errors.length; console.log(ok ? 'PASS' : 'FAIL'); process.exit(ok ? 0 : 1);
