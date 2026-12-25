// Proves the game can still be finished. Usage: npm run playtest -- [easy|normal|hard] [path to another build]
// Four bots play the whole campaign at the same time, each in its own browser. A fifth browser draws every mission with full graphics and looks for shader errors or a blank picture.
// A sixth one checks that aiming and firing answer to mouse, keyboard and touch, and that a guard under the crosshair is hit.
// A seventh one checks the story: every line has its voice, every piece of evidence can be reached and picked up, and the evidence decides the ending.
// Another one walks through the title screen with real clicks and keys: every page, starting, continuing, quitting.
// Three play the opening film and the two rides between the bases: every cut is drawn, nobody interrupts anybody, all lips have their movements, it ends in the right mission, can be skipped and gives its memory back.
// Three more play each mission like a beginner, on the chosen difficulty: late reactions, rough aim, no cover, straight through the main gate. The game is too hard if they do not get through.
import { chromium } from 'playwright';
import { readFileSync, mkdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const root = fileURLToPath(new URL('..', import.meta.url)), ARGS = process.argv.slice(2), diff = ARGS.find(a => /^(easy|normal|hard)$/.test(a)) || 'normal', file = resolve(ARGS.find(a => a.endsWith('.html')) || root + 'dist/Cold_Ridge.html');
const bot = readFileSync(root + 'tools/bot.js', 'utf8'), beginnerJs = readFileSync(root + 'tools/beginner.js', 'utf8'); mkdirSync(root + 'dist', { recursive: true });

async function play([name, god]) {
  const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined, args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  try {
    const page = await browser.newPage({ viewport: { width: 1280, height: 720 } }), errors = [];
    page.on('pageerror', e => errors.push(e.stack || String(e)));
    await page.addInitScript('window.__bot=1' + (god ? ';window.__card=1' : '')); /* the first bot also sees the title cards */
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
/** Runs in the page. A shape without the data that its material needs vanishes, and nobody complains: this finds such shapes. */
const BARE = `window.bare = (sc, R3) => { const bad = new Set(); sc.traverse(o => { if (!o.isMesh || !o.visible) return; for (const m of [o.material].flat()) { const pr = R3.properties.get(m).currentProgram; if (!pr) continue; const at = pr.getAttributes(); for (const n in at) if (!(n in o.geometry.attributes) && !/^(instance|gl_)/.test(n)) bad.add((m.name || m.customProgramCacheKey?.().slice(0, 24) || m.type) + ' without ' + n) } }); return [...bad] }`;
async function draw() {
  const args = ['--enable-gpu', '--ignore-gpu-blocklist', '--mute-audio', ...(process.platform === 'darwin' ? ['--use-angle=metal'] : [])];
  let browser; try { browser = await chromium.launch({ channel: 'chromium', args }) } catch { browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined, args }) }
  try {
    const page = await browser.newPage({ viewport: { width: 1280, height: 720 } }), errors = [];
    page.on('pageerror', e => errors.push(e.stack || String(e))); page.on('console', m => { if (m.type() === 'error' || /^THREE\.|WebGL.*(error|invalid)/i.test(m.text())) errors.push(m.text().slice(0, 900)) });
    await page.addInitScript('window.__bot=1;window.__full=1;' + BARE); await page.goto(pathToFileURL(file).href);
    await page.waitForFunction(() => window.GAME, null, { timeout: 120000 }); await page.waitForTimeout(300); await page.screenshot({ path: root + 'dist/menu.png', timeout: 60000 });
    const flat = await page.evaluate(() => { window.requestAnimationFrame = () => 0; const A = GAME, gl = A.R3.getContext(), bad = []; for (const m of [1, 2, 3]) { A.startMission(m); for (let i = 0; i < 20; i++) A.step(1 / 60); A.render(); A.render(); for (const q of bare(A.scene, A.R3)) bad.push(m + ': ' + q); const w = gl.drawingBufferWidth, h = gl.drawingBufferHeight, px = new Uint8Array(w * h * 4); gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, px); let s = 0, q = 0, n = 0; for (let i = 0; i < px.length; i += 404) { s += px[i]; q += px[i] ** 2; n++ } if (Math.sqrt(q / n - (s / n) ** 2) < 5) bad.push(m) } return bad });
    const left = await page.evaluate(() => { const A = GAME, mem = A.R3.info.memory, used = []; for (let k = 0; k < 2; k++) for (const m of [1, 2, 3]) { A.startMission(m); A.step(1 / 60); A.render(); used.push([mem.geometries, mem.textures]) } return used }); if ([0, 1, 2].some(i => left[i + 3][0] > left[i][0] + 2 || left[i + 3][1] > left[i][1] + 2)) errors.push('changing bases leaves things in memory: ' + JSON.stringify(left));
    if (flat.length) errors.push('blank picture, or things that cannot be seen, in mission ' + flat.join(', '));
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
async function story() {
  const html = readFileSync(file, 'utf8'), lines = JSON.parse(readFileSync(root + 'assets/voice/lines.json', 'utf8')), mute = Object.keys(lines).filter(k => (k.startsWith('g_') ? [0, 1, 2].map(i => `${k}_${i}`) : [k]).some(n => !html.includes(`a:voice/${n}.mp3`)));
  const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined, args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  try {
    const page = await browser.newPage({ viewport: { width: 1280, height: 720 } }), errors = []; page.on('pageerror', e => errors.push(e.stack || String(e)));
    await page.addInitScript('window.__bot=1'); await page.goto(pathToFileURL(file).href); await page.waitForFunction(() => window.GAME, null, { timeout: 120000 });
    const bad = await page.evaluate(() => {
      window.AudioContext = window.webkitAudioContext = undefined; window.requestAnimationFrame = () => 0; const A = GAME, G = A.G, P = A.P, bad = [], step = n => { for (let i = 0; i < n; i++) A.step(1 / 30) }, begin = m => { A.startMission(m, true); for (const e of G.enemies) e.sense = () => { }; step(2) }, face = q => { const e = A.eye(); P.yaw = Math.atan2(e.x - q.x, e.z - q.z); P.pitch = Math.atan2(q.y - e.y, Math.hypot(q.x - e.x, q.z - e.z)); step(1) };
      /* the gates: under the barrier, over it, or through it once it is raised */for (const [m, x, z, to] of [[1, 0, 71.5, 66], [2, -1, 51.4, 46]]) for (const how of ['duck', 'jump', 'raise']) { begin(m); P.pos.set(x, 0, z); P.yaw = 0; step(2); if (how == 'raise') { if (G.it?.t != 'Raise the barrier') bad.push('no prompt at the barrier of mission ' + m); A.keys.KeyE = true; step(20); A.keys.KeyE = false; step(40) } for (let i = 0; i < 260 && P.pos.z > to; i++) { A.keys.KeyW = true; A.keys.KeyC = how == 'duck'; A.keys.Space = how == 'jump'; step(1) } for (const k in A.keys) A.keys[k] = false; if (P.pos.z > to) bad.push(`cannot ${how} at the gate of mission ${m}`) }
      /* a checkpoint brings back the place, the objectives, the fallen and full health */{ begin(1); P.pos.set(20, 0, 30); step(30); if (!A.objs[0].ok) bad.push('entering the base does not count'); const e = G.enemies.find(e => e.src >= 0), k = e.src, n = G.enemies.length; e.sense = () => { }; G.gone.add(k); A.saveCP(); G.mode = 'dead'; P.hp = 0; A.goCP(); step(1); if (G.mode != 'play' || P.hp < 100 || Math.hypot(P.pos.x - 20, P.pos.z - 30) > 1 || !A.objs[0].ok || A.objs[1].ok || G.enemies.length != n - 1) bad.push('the checkpoint does not work') }
      /* the lamps go out, and stay out after a checkpoint */{ begin(2); const [x, , z] = A.BASES.quarry.at.power, path = A.findPath(P.pos.x, P.pos.z, x, z); if (!path) bad.push('the switch cannot be reached'); else { P.pos.set(path.at(-1)[0], 0, path.at(-1)[1]); step(3); face({ x, y: 1.25, z }); face({ x, y: 1.25, z }); if (G.it?.t != 'Cut the power') bad.push('no prompt at the switch'); else { G.it.f(); step(60); if (!G.dark || A.env.lamp > .1) bad.push('the lamps stay on'); A.goCP(); step(60); if (!G.dark) bad.push('the lamps are on again after a checkpoint') } } }
      G.ev.clear(); for (const [id, m] of [['folder', 1], ['letter', 1], ['tags', 2], ['book', 2], ['log', 3], ['plan', 3]]) {
        begin(m); if (id == 'folder') G.key = true; if (id == 'book') { A.openDoor('block'); A.openDoor('c3') } const v = A.EVID[id];
        if (id == 'plan') { /* up the steps of the radar */P.pos.set(-26, 0, -44); P.yaw = Math.PI / 2; A.keys.KeyW = true; step(75); A.keys.KeyW = false; if (P.pos.y < 1) bad.push('the radar platform cannot be climbed') }
        else { const path = A.findPath(P.pos.x, P.pos.z, v.p.x, v.p.z); if (!path) { bad.push(id + ' cannot be reached'); continue } const [x, z] = path.at(-1); P.pos.set(x, 0, z); step(3) }
        face(v.p); face(v.p); if (G.it?.t != v.act) { bad.push(`${id}: the prompt says ${G.it?.t || 'nothing'}`); continue } const n = G.ev.size; A.keys.KeyE = true; step(25); A.keys.KeyE = false; step(1); if (G.ev.size != n + 1) bad.push(id + ' cannot be picked up'); if (document.getElementById('note').hidden) bad.push(id + ' shows no text') }
      /* the last page, with three and with four pieces */const all = [...G.ev]; for (const [n, want] of [[3, /closed by noon/], [4, /Marsh’s office/]]) { begin(3); G.ev.clear(); all.slice(0, n).forEach(i => G.ev.add(i)); for (const o of A.objs) if (o.id != 'board') o.ok = true; G.heli = { st: 'wait', t: 0 }; P.pos.set(20, 0, -110.2); step(2); face({ x: 20, y: 1.4, z: -114 }); if (G.it?.t != 'Board') { bad.push('cannot board'); continue } G.it.f(); if (G.mode != 'end') bad.push('no last scene'); step(900); if (G.mode != 'win') bad.push('the last scene does not end'); if (!want.test(document.getElementById('winx').textContent)) bad.push(`wrong ending with ${n} pieces of evidence`) }
      return bad });
    if (mute.length) bad.push('no voice for ' + mute.join(', '));
    return { text: 'Voices, evidence, endings, main gate and checkpoints: ' + (bad.length ? 'NO, ' + bad.join('; ') : 'yes'), errors, ok: !bad.length && !errors.length };
  } catch (e) { return { text: 'Story check could not run', errors: [e.stack || String(e)], ok: false }; }
  finally { await browser.close(); }
}
/** The last stand: the ground opens in three places, men of different kinds come up one after another, and a checkpoint shuts everything again. */
async function stand() {
  const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined, args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  try {
    const page = await browser.newPage({ viewport: { width: 1280, height: 720 } }), errors = []; page.on('pageerror', e => errors.push(e.stack || String(e)));
    await page.addInitScript('window.__bot=1'); await page.addInitScript(d => localStorage.setItem('coldridge.diff', d), diff); await page.goto(pathToFileURL(file).href); await page.waitForFunction(() => window.GAME, null, { timeout: 120000 });
    const r = await page.evaluate(diff => {
      window.AudioContext = window.webkitAudioContext = undefined; window.requestAnimationFrame = () => 0; const A = GAME, G = A.G, P = A.P, bad = [], step = n => { for (let i = 0; i < n; i++) A.step(1 / 30) };
      A.startMission(3, true); step(2); const H = A.W.hatch, light = () => A.GU.uVolL.value.image.data.reduce((a, b) => a + b, 0), over = (h, side) => { const q = [h.at(-3.2, 0), h.at(3.2, 0)], p = A.findPath(...q[0], ...q[1]); if (!p) return false; let was = q[0]; return p.some(to => { const from = was; was = to; for (let k = 0; k <= 24; k++) { const [a, b] = h.loc(from[0] + (to[0] - from[0]) * k / 24, from[1] + (to[1] - from[1]) * k / 24); if (Math.abs(a) < .9 && Math.abs(b) < 2.2) return true } }) };
      const lit = light(), shut = when => { if (H.some(h => h.open || h.on || h.col.some(b => !b.off))) bad.push('a hatch is open ' + when); if (H.some(h => Math.abs(A.terr(h.x, h.z)) > .3)) bad.push('a hole in the ground ' + when); if (light() != lit) bad.push('light from below ' + when) }; if (H.length < 3) bad.push('fewer than three hatches'); shut('from the start');
      for (const e of G.enemies) { e.dead = true; e.sol.root.visible = false; if (e.src >= 0) G.gone.add(e.src) } for (const o of A.objs) if (/fuel|radar|gate/.test(o.id)) o.ok = true; A.openDoor('north'); P.pos.set(20, 0, -96); step(2); A.saveCP(); P.pos.set(20, 0, -108);
      const came = []; let t = 0, holes = 0; for (; t < 62 && G.heli?.st != 'wait'; t += 1 / 30) { P.hp = 100; P.pos.set(20, 0, -106); step(1); for (const e of G.enemies) { if (!e.hatch) continue; let c = came.find(c => c.e === e); if (!c) came.push(c = { e, t, h: H.indexOf(e.out.h), wear: e.wear }); if (!e.out) c.up ??= t; if (e.dead) continue; /* he stands on the snow, not in it and not under it */if (c.up && Math.abs(e.pos.y) > .3) holes++; if (c.up && t - c.up > 4) A.damage(e, 999, A.V3(0, 0, 1)) } if (t > 12 && !came.over) { came.over = true; if (H.some(over)) bad.push('soldiers walk across an open hatch') } }
      const min = { easy: 7, normal: 12, hard: 16 }[diff], men = came.filter(c => c.wear != 'royce'), gap = Math.max(...came.slice(1).map((c, i) => c.t - came[i].t));
      if (G.heli?.st != 'wait') bad.push('the helicopter does not come'); if (came.length < min) bad.push(`only ${came.length} soldiers came`); if (new Set(came.map(c => c.h)).size < 3) bad.push('not every hatch is used'); if (men.some((c, i) => i && c.wear == men[i - 1].wear)) bad.push('two alike in a row'); if (new Set(men.map(c => c.wear)).size < 5) bad.push('too few kinds of soldiers'); if (came.some(c => !c.up && !c.e.dead && t - c.t > 9)) bad.push('one is stuck on the stairs'); if (holes) bad.push('soldiers sink into the ground'); if (gap > 9) bad.push(`nobody comes for ${gap.toFixed(0)} s`); if (!came.some(c => c.wear == 'royce')) bad.push('Colonel Royce does not come');
      G.mode = 'dead'; P.hp = 0; A.goCP(); step(2); shut('after a checkpoint'); if (G.enemies.some(e => e.hatch && !e.dead)) bad.push('soldiers are left after a checkpoint'); if (!H.every(over)) bad.push('no way across a shut hatch');
      return { bad, n: came.length, gap } }, diff);
    return { text: `The last stand, ${r.n} soldiers out of the ground, never more than ${r.gap.toFixed(1)} s apart: ` + (r.bad.length ? 'NO, ' + r.bad.join('; ') : 'yes'), errors, ok: !r.bad.length && !errors.length };
  } catch (e) { return { text: 'The last stand could not run', errors: [e.stack || String(e)], ok: false }; }
  finally { await browser.close(); }
}
async function title() {
  const args = ['--enable-gpu', '--ignore-gpu-blocklist', '--mute-audio', ...(process.platform === 'darwin' ? ['--use-angle=metal'] : [])]; let browser; try { browser = await chromium.launch({ channel: 'chromium', args }) } catch { browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined, args }) }
  try {
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 } }), errors = [], bad = [], ok = (name, good) => { if (!good) bad.push(name) };
    const open = async () => { const p = await ctx.newPage(); p.on('pageerror', e => errors.push(e.stack || String(e))); /* one file is the whole game: it must start without the net */p.on('request', r => { if (/^http/.test(r.url())) bad.push('the page asks the net for ' + r.url().slice(0, 80)) }); await p.goto(pathToFileURL(file).href); await p.waitForFunction(() => window.GAME && !document.body.classList.contains('loading'), null, { timeout: 120000 }); return p }, p = await open(), head = () => p.evaluate(() => document.getElementById('page').hidden ? '' : document.getElementById('paget').textContent);
    ok('Continue without a checkpoint', !await p.locator('#m-cont').isVisible()); ok('Jack Ward is not on the title screen', await p.evaluate(() => GAME.TWARD.on && GAME.TWARD.actor.head.parent && GAME.scene.children.includes(GAME.TWARD.actor.root)));
    for (const [i, name] of ['Missions', 'Map of Zone Seven', 'Controls', 'Settings', 'Quit'].entries()) { await p.evaluate(() => document.activeElement.blur()); for (let k = 0; k < i + 2; k++) await p.keyboard.press('ArrowDown'); await p.keyboard.press('Enter'); ok(`the page ${name} does not open from the keyboard`, await head() == name); await p.keyboard.press('Escape'); ok(`Esc does not close ${name}`, await head() == '') }
    await p.locator('#nav [data-page=map]').click(); for (const [i, name] of ['Cold Ridge', 'Harrow Quarry', 'Widow’s Peak'].entries()) { const t = p.locator('#basetabs button').nth(i); ok('no map of ' + name, await t.textContent() == name); await t.click(); ok(`the map of ${name} is blank`, await p.waitForFunction(() => { const c = document.getElementById('photoc'), d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let s = 0, q = 0, n = 0; for (let i = 0; i < d.length; i += 388) { s += d[i]; q += d[i] ** 2; n++ } return Math.sqrt(q / n - (s / n) ** 2) > 10 }, null, { timeout: 5000 }).then(() => true, () => false)); ok(`too few places on the map of ${name}`, await p.locator('.pin').count() > 9 && await p.locator('#places li').count() == await p.locator('.pin').count()) } await p.locator('#basetabs button').first().click(); await p.locator('.pin').nth(6).click(); ok('a pin does not mark its line', await p.locator('#places button.on b').textContent() == 'Radio station');
    await p.locator('#nav [data-page=keys]').click(); ok('keys are missing on the page Controls', await p.locator('#keylist li').count() > 12);
    await p.locator('#nav [data-page=quit]').click(); await p.locator('#quit-yes').click(); await p.locator('#bye-no').click({ timeout: 5000 }); ok('no way back from Quit', await p.locator('#m-start').isVisible());
    await p.locator('#m-start').click(); await p.waitForFunction(() => GAME.INTRO.run?.t > .6, null, { timeout: 10000 }); await p.keyboard.press('Escape'); await p.waitForFunction(() => GAME.G.mode == 'play', null, { timeout: 10000 }); /* the card takes a key only after its first second, so that the key which ended the film does not end it too */await p.waitForFunction(() => GAME.G.cardA > 1.2, null, { timeout: 15000 }); await p.keyboard.press('KeyX'); await p.waitForFunction(() => !(GAME.G.card > 0), null, { timeout: 5000 }); ok('Jack Ward still stands on the road while he is being played', !await p.evaluate(() => GAME.TWARD.on));
    await p.evaluate(() => { for (const e of GAME.G.enemies) e.sense = () => { }; GAME.P.pos.set(20, 0, 30) }); await p.waitForFunction(() => /"in"/.test(localStorage.getItem('coldridge.cp') || ''), null, { timeout: 10000 });
    const q = await open(); ok('no Continue after a checkpoint', await q.locator('#m-cont').isVisible()); await q.locator('#m-start').click(); ok('New game throws a checkpoint away without asking', await q.evaluate(() => GAME.G.mode) == 'menu'); await q.locator('#m-cont').click(); ok('Continue does not go on from the checkpoint', await q.evaluate(() => GAME.G.mode == 'play' && GAME.objs[0].ok && Math.abs(GAME.P.pos.x - 20) < 2));
    return { text: 'Title screen: ' + (bad.length ? 'NO, ' + bad.join('; ') : 'yes'), errors, ok: !bad.length && !errors.length };
  } catch (e) { return { text: 'Title screen check could not run', errors: [e.stack || String(e)], ok: false }; }
  finally { await browser.close(); }
}
async function film(plan) {
  const args = ['--enable-gpu', '--ignore-gpu-blocklist', '--mute-audio', ...(process.platform === 'darwin' ? ['--use-angle=metal'] : [])], lips = JSON.parse(readFileSync(root + 'assets/voice/lips.json', 'utf8')); let browser; try { browser = await chromium.launch({ channel: 'chromium', args }) } catch { browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined, args }) }
  try {
    const page = await browser.newPage({ viewport: { width: 1280, height: 720 } }), errors = []; page.on('pageerror', e => errors.push(e.stack || String(e))); page.on('console', m => { if (m.type() === 'error' || /^THREE\.|WebGL.*(error|invalid)/i.test(m.text())) errors.push(m.text().slice(0, 900)) });
    await page.addInitScript('window.__bot=1;window.__full=1;window.__film=1;window.__card=1;' + BARE); await page.goto(pathToFileURL(file).href); await page.waitForFunction(() => window.GAME, null, { timeout: 120000 });
    const { bad, lines, end, cuts } = await page.evaluate(async ([plan, card]) => {
      window.AudioContext = window.webkitAudioContext = undefined; window.requestAnimationFrame = () => 0; const A = GAME, G = A.G, I = A.INTRO, D = I.direct(plan), gl = A.R3.getContext(), mem = A.R3.info.memory, bad = [], $ = id => document.getElementById(id), key = c => dispatchEvent(new KeyboardEvent('keydown', { code: c })), nap = () => new Promise(r => setTimeout(r, 4));
      /* how bright the picture on the screen is, and how much there is to see in it. Between two scenes it must never be black */const look = () => { A.render(); const w = gl.drawingBufferWidth, h = gl.drawingBufferHeight, px = new Uint8Array(w * h * 4); gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, px); let s = 0, q = 0, n = 0; for (let i = 0; i < px.length; i += 404) { const v = Math.max(px[i], px[i + 1], px[i + 2]); s += v; q += v * v; n++ } return { light: s / n, flat: Math.sqrt(q / n - (s / n) ** 2) < 5 } }, black = when => { const l = look().light; if (l < 5) bad.push(`a black picture ${when} (${l.toFixed(1)})`) };
      /* plays on to second t. The film stands still while a set is being built */const to = async t => { let still = 0; while (I.run && I.run.t < t) { const a = I.run.t; A.step(Math.min(.1, t - a + 1e-4)); if (I.run && I.run.t === a) { if (++still > 6000) throw new Error('the scene does not load at ' + a); await nap() } else still = 0 } };
      D.lines.forEach((l, i) => { const n = D.lines.slice(i + 1).find(n => !n.off); if (n && !l.off && l.t + l.d > n.t + .01) bad.push(`${l.id} and ${n.id} are spoken at the same time`) });
      /* the first one starts from the title screen, the others on the way to the next base, and one in the cell of the second base */const n = { open: 1, ride: 2, haul: 3, free: 2 }[plan]; let freed = 0; if (n == 1) $('m-start').click(); else if (plan == 'free') { A.startMission(2, true); A.step(.01); A.openDoor('cell'); A.freeBen(() => freed++) } else { A.startMission(n - 1, true); A.step(.01); A.travel(n) } if (G.mode != 'intro') bad.push('the film does not start'); black('before the film'); const sunk = [];
      for (let i = 0; i < D.cuts.length; i++) { const c = D.cuts[i], e = D.cuts[i + 1]?.t ?? D.end; for (const u of [.12, .5, .88]) { const t = c.t + (e - c.t) * u; await to(t); if (!I.run) break; const P = I.Q[c.set]?.place; if (!P?.stage) continue; for (const k in P.A) { const a = P.A[k]; if (!a.root.visible) continue; const d = a.sunk(P.tops); if (d > .012) sunk.push(`${k} ${t.toFixed(1)} s ${(d * 100).toFixed(1)} cm`); if (!isFinite(a.eye.x)) bad.push('somebody is nowhere at ' + t.toFixed(1)) } if (u == .5) { if (look().flat) bad.push(`no picture at ${t.toFixed(1)} s (${c.set} ${c.n})`); for (const b of bare(P.sc, A.R3)) { const q = `${c.set}: ${b}`; if (!bad.includes(q)) bad.push(q) } } }
        /* the moment of the cut itself */if (I.run && i + 1 < D.cuts.length) { await to(e + .02); black(`at the cut at ${e.toFixed(1)} s, from ${c.set} to ${D.cuts[i + 1].set}`) } }
      if (sunk.length) bad.push('hands sink into a table: ' + sunk.slice(0, 5).join(', ')); await to(D.end + .2); if (plan == 'free') { if (G.mode != 'play' || freed != 1 || !G.ally.free || A.BEN.tied) bad.push('he is not free after the film'); black('when the film melts into the game'); A.LOOK.thaw = A.LOOK.mix = 0; A.step(.05); black('after the film') } else if (G.mode != 'play' || G.mission != n || $('cardx').textContent != card) bad.push(`the film does not lead into mission ${n}`);
      /* three times more, and out again: with one key it asks, with the second it goes. N jumps to the next scene */const q = D.lines[Math.min(4, D.lines.length - 1)], used = []; for (let i = 0; i < 3; i++) { let after = 0; I.play(() => after++, 0, plan); await to(q.t + .3); A.render(); if ($('sub').textContent.length < 5) bad.push('no words on the screen'); if (D.marks.length > 1) { const m = D.marks.find(m => m.t > I.run.t + .5); key('KeyN'); if (!I.run || Math.abs(I.run.t - m.t) > .01) bad.push('N does not jump to the next scene'); A.step(.02); black('after N'); await to(m.t + .6) } key('KeyW'); if (!I.run || !/again/.test($('skip').textContent)) bad.push('one key is enough to skip'); key('KeyW'); if (I.run || after != 1 || A.LOOK.stage) bad.push('it cannot be skipped'); await nap(); used.push(mem.geometries, mem.textures) } /* the first time also loads things of the game itself */if (used[4] > used[2] || used[5] > used[3]) bad.push('the film leaves things in memory: ' + used.join(', '));
      return { bad, lines: D.lines.map(l => [l.id, l.w]), end: D.end, cuts: D.cuts.length } }, [plan, JSON.parse(readFileSync(root + 'assets/voice/lines.json', 'utf8'))[{ open: 'c0', ride: 'c2', haul: 'c3', free: 'c2' }[plan]][1]]);
    for (const [id, who] of lines) if (who != 'Radio' && !lips[id]?.k?.length) bad.push('no lip movements for ' + id);
    return { text: `${{ open: 'Opening film', ride: 'The ride to the quarry', haul: 'The drive to the peak', free: 'Whitaker is cut loose' }[plan]}, ${Math.round(end)} s, ${cuts} cuts, ${lines.length} lines: ` + (bad.length ? 'NO, ' + bad.join('; ') : 'yes'), errors, ok: !bad.length && !errors.length };
  } catch (e) { return { text: `The film check (${plan}) could not run`, errors: [e.stack || String(e)], ok: false }; }
  finally { await browser.close(); }
}
/* the film in real time, as a player sees it, while the picture changes its size again and again and the next sets are being built. It once stayed black for seconds after that */
async function live() {
  const args = ['--enable-gpu', '--ignore-gpu-blocklist', '--mute-audio', ...(process.platform === 'darwin' ? ['--use-angle=metal'] : [])]; let browser; try { browser = await chromium.launch({ channel: 'chromium', args }) } catch { browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined, args }) }
  try {
    const page = await browser.newPage({ viewport: { width: 1280, height: 720 } }), errors = new Set(); page.on('pageerror', e => errors.add(e.stack || String(e))); page.on('console', m => { if (m.type() === 'error' || /^THREE\.|GL_INVALID|WebGL.*(error|invalid)/i.test(m.text())) errors.add(m.text().replace(/0x\w+/, '').slice(0, 300)) });
    await page.addInitScript('window.__bot=1;window.__full=1;window.__film=1;'); await page.goto(pathToFileURL(file).href); await page.waitForFunction(() => window.GAME && !document.body.classList.contains('loading'), null, { timeout: 120000 });
    const { black, n, t } = await page.evaluate(() => new Promise(ok => {
      const I = GAME.INTRO, c = document.getElementById('view'), s = document.createElement('canvas'), g = s.getContext('2d', { willReadFrequently: true }), black = [], t0 = performance.now(); let n = 0, size = 0; s.width = 16; s.height = 9; I.play(() => { }, 0, 'open');
      const f = () => { g.drawImage(c, 0, 0, 16, 9); const d = g.getImageData(0, 0, 16, 9).data; let m = 0; for (let i = 0; i < d.length; i += 4) m = Math.max(m, d[i], d[i + 1], d[i + 2]); if (m < 6) black.push(I.run.t.toFixed(1)); n++; const k = Math.floor((performance.now() - t0) / 250); if (k != size) { size = k; GAME.pr = [1, .8, 1.2, .9][k % 4] } if (performance.now() - t0 > 9000) ok({ black, n, t: I.run.t }); else requestAnimationFrame(f) }; requestAnimationFrame(f) }));
    return { text: `The film while the picture changes its size, ${n} pictures, ${t.toFixed(1)} s: ` + (black.length ? `NO, ${black.length} black ones, the first at ${black[0]} s` : 'yes'), errors: [...errors], ok: !black.length && !errors.size };
  } catch (e) { return { text: 'The film check in real time could not run', errors: [e.stack || String(e)], ok: false }; }
  finally { await browser.close(); }
}
async function beginner(mission) {
  const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined, args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  try {
    const page = await browser.newPage({ viewport: { width: 640, height: 360 } }), errors = []; page.on('pageerror', e => errors.push(e.stack || String(e)));
    await page.addInitScript('window.__bot=1'); await page.goto(pathToFileURL(file).href); await page.waitForFunction(() => window.GAME, null, { timeout: 120000 });
    await page.evaluate(d => { window.AudioContext = window.webkitAudioContext = undefined; window.requestAnimationFrame = () => 0; GAME.G.diff = d; GAME.G.assist = 1 }, diff); await page.evaluate(beginnerJs);
    const runs = await page.evaluate(m => [1, 2, 3].map(() => playBeginner(m)), mission), won = runs.filter(r => r.won).length, bad = runs.find(r => !r.won);
    return { text: `A beginner in mission ${mission}: finished ${won} of 3, deaths ${runs.map(r => r.deaths).join(', ')}, lowest health ${runs.map(r => r.low).join(', ')}` + (bad ? `, one run ended at ${bad.at} with ${bad.left} left` : ''), errors, ok: won >= 2 || diff == 'hard' };
  } catch (e) { return { text: `Beginner in mission ${mission}: could not run`, errors: [e.stack || String(e)], ok: false }; }
  finally { await browser.close(); }
}
/* `npm run playtest -- film draw` runs only these parts */const PARTS = { draw: [draw], aim: [aim], story: [story, stand], title: [title], film: [...['open', 'ride', 'haul', 'free'].map(n => () => film(n)), live], beginner: [1, 2, 3].map(m => () => beginner(m)), bot: [['Can be finished (no damage)', true], ['Fair fight 1', false], ['Fair fight 2', false], ['Fair fight 3', false]].map(a => () => play(a)) }, some = process.argv.slice(2).filter(a => PARTS[a]);
const all = await Promise.all((some.length ? some : Object.keys(PARTS)).flatMap(n => PARTS[n]).map(async f => { const t = Date.now(), r = await f(); return { ...r, s: Math.round((Date.now() - t) / 1000) } }));
const errors = [...new Set(all.flatMap(r => r.errors))]; for (const r of all) console.log(`${r.text} (${r.s} s)`);
if (errors.length) console.log('PAGE ERRORS\n' + errors.join('\n'));
const ok = all.every(r => r.ok) && !errors.length; console.log(ok ? 'PASS' : 'FAIL'); process.exit(ok ? 0 : 1);
