import { fileURLToPath } from 'node:url';
/** Raw downloads live here; not committed. */
export const CACHE = (process.env.ASSET_CACHE || fileURLToPath(new URL('../../.cache/assets', import.meta.url))) + '/';
export const OUT = fileURLToPath(new URL('../../assets/', import.meta.url));
