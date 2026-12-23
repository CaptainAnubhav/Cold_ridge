// Scanned props -> assets/prop/<name>.glb: simplified, recentred on the ground, small WebP textures, compressed geometry.
import { mkdirSync, writeFileSync } from 'node:fs'; import sharp from 'sharp';
import { NodeIO, getBounds } from '@gltf-transform/core'; import { ALL_EXTENSIONS } from '@gltf-transform/extensions'; import { dedup, flatten, join, weld, simplify, prune, textureCompress, meshopt, normals } from '@gltf-transform/functions'; import { MeshoptSimplifier, MeshoptEncoder } from 'meshoptimizer';
import { CACHE, OUT } from './cache.mjs'; import { PROPS } from './manifest.mjs'; await Promise.all([MeshoptSimplifier.ready, MeshoptEncoder.ready]); mkdirSync(OUT + 'prop', { recursive: true });
const pick = process.argv.slice(2), io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.encoder': MeshoptEncoder }), quiet = { debug() { }, info() { }, warn() { }, error: console.error }; let total = 0;
const count = d => d.getRoot().listMeshes().reduce((a, m) => a + m.listPrimitives().reduce((b, p) => b + p.getIndices().getCount() / 3, 0), 0);
await Promise.all(Object.entries(PROPS).filter(([k]) => !pick.length || pick.includes(k)).map(async ([k, p]) => {
  const d = await io.read(CACHE + `model/${p.id}/${p.id}.gltf`); d.setLogger(quiet); if (p.only) for (const n of d.getRoot().listNodes()) if (n.getMesh() && !p.only.test(n.getName())) n.dispose();
  await d.transform(prune(), dedup(), flatten(), join({ keepNamed: false }), weld()); const sc = d.getRoot().listScenes()[0], b = getBounds(sc), c = [(b.min[0] + b.max[0]) / 2, b.min[1], (b.min[2] + b.max[2]) / 2]; for (const n of sc.listChildren()) { const t = n.getTranslation(); n.setTranslation(t.map((v, i) => v - c[i])) }
  /* scans with shredded texture seams cannot be simplified normally: drop the stored normals first and rebuild them after */
  if (p.weld) { for (const m of d.getRoot().listMeshes()) for (const q of m.listPrimitives()) { q.setAttribute('NORMAL', null); q.setAttribute('TANGENT', null) } await d.transform(prune({ keepAttributes: true }), weld()) }
  const n0 = count(d); if (n0 > p.tris) await d.transform(simplify({ simplifier: MeshoptSimplifier, ratio: p.tris / n0, error: p.error || .03 })); if (p.weld) await d.transform(normals({ overwrite: true }), weld());
  const n1 = count(d); await d.transform(textureCompress({ encoder: sharp, targetFormat: 'webp', resize: [p.tex, p.tex], quality: 76, effort: 6 }), meshopt({ encoder: MeshoptEncoder, level: 'high' })); const out = await io.writeBinary(d); writeFileSync(OUT + `prop/${k}.glb`, out); total += out.length;
  console.log(k.padEnd(14), String(Math.round(out.length / 1024)).padStart(4) + ' KB', Math.round(n0) + ' -> ' + Math.round(n1) + ' tris', b.max.map((v, i) => (v - b.min[i]).toFixed(2)).join(' x '));
})); console.log('props', Math.round(total / 1024) + ' KB');
