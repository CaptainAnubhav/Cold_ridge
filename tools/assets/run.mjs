// `npm run assets`: downloads every outside asset in manifest.mjs, then converts them into the small files in assets/.
// Only needed after changing the manifest; the converted files are committed.
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
const run = f => new Promise((ok, no) => spawn(process.execPath, [fileURLToPath(new URL(f, import.meta.url))], { stdio: 'inherit' }).on('exit', c => c ? no(new Error(f + ' failed')) : ok()));
await run('fetch.mjs');
await Promise.all(['surfaces.mjs', 'skies.mjs', 'land.mjs', 'props.mjs', 'plants.mjs', 'people.mjs', 'cast.mjs', 'car.mjs', 'fonts.mjs'].map(run));
await run('papers.mjs');
await run('photos.mjs');
