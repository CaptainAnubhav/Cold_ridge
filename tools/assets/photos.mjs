// The three bases from the air, for the map page and for a photo in the briefing -> assets/land/photo_ridge.webp, photo_quarry.webp and photo_peak.webp.
// The game itself takes them, so run this again after changing the layout of a base. Usage: node tools/assets/photos.mjs [ridge|quarry|peak ...]
import { chromium } from 'playwright'; import sharp from 'sharp'; import { mkdtempSync, rmSync, statSync } from 'node:fs'; import { tmpdir } from 'node:os'; import { join } from 'node:path'; import { fileURLToPath, pathToFileURL } from 'node:url';
import { build } from '../build.mjs'; import { OUT } from './cache.mjs';
const W = 800, H = 1048, only = process.argv.slice(2), dir = mkdtempSync(join(tmpdir(), 'photos-')), file = join(dir, 'game.html'); build(file);
/* on a dry, clear morning. snow and sun: what suits each place */
const SHOTS = { ridge: [1, 'dawn', .80], quarry: [2, 'dawn', .92], peak: [3, 'summit', .92] }, args = ['--enable-gpu', '--ignore-gpu-blocklist', '--mute-audio', ...(process.platform === 'darwin' ? ['--use-angle=metal'] : [])], browser = await chromium.launch({ channel: 'chromium', args });
try {
  const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 2 }); page.on('pageerror', e => { throw e }); await page.addInitScript('window.__bot=1;window.__full=1'); await page.goto(pathToFileURL(file).href); await page.waitForFunction(() => window.GAME, null, { timeout: 60000 });
  await page.evaluate(() => { window.requestAnimationFrame = () => 0; document.querySelectorAll('body>*:not(#view)').forEach(e => e.style.display = 'none') }); await page.waitForTimeout(200); /* the last frame of the game itself is over by then */
  for (const id in SHOTS) {
    if (only.length && !only.includes(id)) continue;
    await page.evaluate(([n, time, snow]) => { const A = GAME, c = A.cam, h = 420; A.startMission(n); A.setTime(time, true); for (const e of A.G.enemies) e.sol.root.visible = false; if (A.G.ally) A.G.ally.a.root.visible = A.G.ally.b.root.visible = false; A.G.mode = 'photo'; A.VM.visible = false; A.SNOWF.visible = A.RAINF.drops.visible = A.RAINF.rings.visible = false; A.GU.uSnow.value = snow; A.GU.uWet.value = 0; A.pr = 2; c.near = 5; c.far = 2500; c.fov = 2 * Math.atan(131 / h) * 180 / Math.PI; c.position.set(0, h, -3); c.rotation.set(-Math.PI / 2, 0, 0); c.updateProjectionMatrix(); c.updateMatrixWorld(); for (let i = 0; i < 3; i++) { A.LOOK.snap = true; A.render() } }, SHOTS[id]);
    const out = OUT + `land/photo_${id}.webp`; await sharp(await page.screenshot({ type: 'png' })).resize(W, H).webp({ quality: 74, effort: 6 }).toFile(out); console.log(`photo_${id}.webp`, Math.round(statSync(out).size / 1024) + ' KB');
  }
} finally { await browser.close(); rmSync(dir, { recursive: true }) }
