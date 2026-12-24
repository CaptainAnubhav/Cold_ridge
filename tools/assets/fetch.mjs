// Downloads the raw assets listed in manifest.mjs into a cache folder (not committed). Safe to re-run: finished files are skipped.
// Usage: node tools/assets/fetch.mjs [surfaces|skies|land|props|plants|people|motion|cast ...]
import { mkdirSync, existsSync, writeFileSync, renameSync, readFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { SURFACES, TABLE, SKIES, PROPS, PLANTS, PEOPLE, MOTION, CAST, LAND } from './manifest.mjs';
import { CACHE } from './cache.mjs';
import { landTiles } from './land.mjs';
const UA = { 'user-agent': 'game-asset-fetch/1.0' }, jobs = [];
const get = async (url, tries = 3) => { for (let i = 1; ; i++) try { const r = await fetch(url, { headers: UA, signal: AbortSignal.timeout(240000) }); if (!r.ok) throw new Error(r.status + ' ' + url); return Buffer.from(await r.arrayBuffer()) } catch (e) { if (i >= tries) throw e } };
const want = (url, file, size) => { if (!existsSync(CACHE + file)) jobs.push({ url, file, size }) };
const info = async id => { const f = CACHE + 'info/' + id + '.json'; if (!existsSync(f)) { mkdirSync(dirname(f), { recursive: true }); writeFileSync(f, await get('https://api.polyhaven.com/files/' + id)) } return JSON.parse(readFileSync(f)) };
const pick = (o, ...k) => k.reduce((a, b) => a?.[b], o);
const what = process.argv.slice(2), on = k => !what.length || what.includes(k);
if (on('surfaces')) await Promise.all([...Object.values(SURFACES), TABLE].map(async ({ id }) => { const f = await info(id); for (const [m, out] of [['Diffuse', 'color'], ['nor_gl', 'normal'], ['Rough', 'rough'], ['AO', 'ao']]) { const d = pick(f, m, '1k', 'jpg') || pick(f, m, '1k', 'png'); if (d) want(d.url, `surf/${id}/${out}.${d.url.split('.').pop()}`, d.size); else console.log('no', m, id) } }));
if (on('skies')) await Promise.all(Object.values(SKIES).map(async id => { const d = pick(await info(id), 'hdri', '4k', 'hdr'); want(d.url, `sky/${id}.hdr`, d.size) }));
if (on('land')) for (const [x, y] of landTiles(LAND).tiles) want(`https://s3.amazonaws.com/elevation-tiles-prod/terrarium/${LAND.zoom}/${x}/${y}.png`, `land/${LAND.zoom}_${x}_${y}.png`, 1e5);
const model = async (id, res) => { const g = pick(await info(id), 'gltf', res, 'gltf'); want(g.url, `model/${id}/${id}.gltf`, g.size); for (const [p, d] of Object.entries(g.include)) want(d.url, `model/${id}/${p}`, d.size) };
if (on('props')) await Promise.all(Object.values(PROPS).map(p => model(p.id, '1k')));
if (on('plants')) await Promise.all(Object.values(PLANTS).map(id => model(id, '1k')));
if (on('people')) { const R = 'https://raw.githubusercontent.com/microsoft/Microsoft-Rocketbox/master/Assets/Avatars/Professions/'; for (const p of Object.values(PEOPLE)) { want(`${R}${p.id}/Export/${p.id}.fbx`, `people/${p.id}/${p.id}.fbx`, 9e5); for (const t of [...p.color, ...p.normal]) want(`${R}${p.id}/Textures/${p.tag}_${t}.tga`, `people/${p.id}/${p.tag}_${t}.tga`, 12.6e6) } }
if (on('motion')) for (const id of Object.values(MOTION)) want(`https://raw.githubusercontent.com/microsoft/Microsoft-Rocketbox/master/Assets/Animations/all_animations_max_motextr_${id}.max.fbx`, `motion/${id.split('/')[1]}.fbx`, 2e6);
/* the two actors of the opening scene: models with face shapes, and clips that live in three folders */
if (on('cast')) { const R = 'https://raw.githubusercontent.com/microsoft/Microsoft-Rocketbox/master/Assets/', P = 'Avatars/Professions/'; for (const c of Object.values(CAST)) { for (const [id, tag, L] of [[c.head, c.headTag, ['head_color', 'head_normal', 'head_specular']], [c.body, c.bodyTag, [c.bodyColor || 'body_color', 'body_normal', 'body_specular']]]) { want(`${R}${P}${id}/Export/${id}_facial.fbx`, `people/${id}/${id}_facial.fbx`, 8e6); for (const t of L) want(`${R}${P}${id}/Textures/${tag}_${t}.tga`, `people/${id}/${tag}_${t}.tga`, 12.6e6) }
  for (const [f] of Object.values(c.clips)) want(`${R}Animations/all_animations_max_motextr_${/sit_(down|stand)/.test(f) ? 'xyz' : /walk/.test(f) ? 'xy' : 'static'}/${f}.max.fbx`, `motion/${f}.fbx`, 2e6) }
  /* only for the photo in the newspaper, see papers.mjs */const F = 'Military_Female_02'; want(`${R}${P}${F}/Export/${F}_facial.fbx`, `people/${F}/${F}_facial.fbx`, 8e6); for (const t of ['head_color', 'body_color_acu', 'helmet_color_acu', 'equipment_color_acu']) want(`${R}${P}${F}/Textures/sf004_${t}.tga`, `people/${F}/sf004_${t}.tga`, 12.6e6);
  want(`${R}Animations/all_animations_max_motextr_static/m_idle_look_around_01.max.fbx`, 'motion/m_idle_look_around_01.fbx', 2e6) }
console.log(jobs.length, 'files,', Math.round(jobs.reduce((a, j) => a + (j.size || 0), 0) / 1e6), 'MB to download');
let n = 0, bad = 0; const next = async () => { for (let j; (j = jobs.shift());) try { const b = await get(j.url), f = CACHE + j.file; mkdirSync(dirname(f), { recursive: true }); writeFileSync(f + '.part', b); renameSync(f + '.part', f); n++ } catch (e) { bad++; console.log('FAILED', j.file, e.message) } };
await Promise.all(Array.from({ length: 12 }, next)); console.log('done', n, 'ok', bad, 'failed'); process.exit(bad ? 1 : 0);
