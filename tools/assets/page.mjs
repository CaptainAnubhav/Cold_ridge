// Opens a real browser page with three.js and its FBX/GLTF loaders, so the converters can read any model format. /raw/ serves the asset cache.
import { build } from 'esbuild';
import { chromium } from 'playwright';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { CACHE } from './cache.mjs';
export async function openPage(extra = {}) {
  const root = fileURLToPath(new URL('../../', import.meta.url));
  const js = await build({ stdin: { resolveDir: root, contents: `import * as T from 'three';import{FBXLoader}from'three/examples/jsm/loaders/FBXLoader.js';import{GLTFLoader}from'three/examples/jsm/loaders/GLTFLoader.js';import{MeshoptDecoder}from'three/examples/jsm/libs/meshopt_decoder.module.js';import*as SU from'three/examples/jsm/utils/SkeletonUtils.js';import{RGBELoader}from'three/examples/jsm/loaders/RGBELoader.js';window.THREE=T;window.X={FBXLoader,GLTFLoader,MeshoptDecoder,SU,RGBELoader};
    X.fbx=u=>new Promise((a,z)=>new FBXLoader().load(u,a,undefined,z));X.gltf=u=>new Promise((a,z)=>new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).load(u,a,undefined,z));
    X.b64=a=>{const b=new Uint8Array(a.buffer,a.byteOffset,a.byteLength);let s='';for(let i=0;i<b.length;i+=32768)s+=String.fromCharCode.apply(null,b.subarray(i,i+32768));return btoa(s)};` }, bundle: true, write: false, format: 'iife', logLevel: 'error' });
  const browser = await chromium.launch({ channel: 'chromium', args: ['--use-angle=metal', '--ignore-gpu-blocklist'] });
  const page = await browser.newPage(extra); page.on('pageerror', e => console.log('PAGE', e.message)); page.on('console', m => m.type() === 'error' && console.log('PAGE', m.text().slice(0, 300)));
  await page.route('http://lab/**', r => { const u = decodeURIComponent(new URL(r.request().url()).pathname); try { if (u === '/') return r.fulfill({ contentType: 'text/html', body: '<!doctype html><body style="margin:0;background:#666"></body>' }); if (u === '/lib.js') return r.fulfill({ contentType: 'text/javascript', body: js.outputFiles[0].text }); return r.fulfill({ body: readFileSync(u.startsWith('/raw/') ? CACHE + u.slice(5) : u.startsWith('/assets/') ? root + u.slice(1) : u.slice(5)) }) } catch { return r.fulfill({ status: 404, body: '' }) } });
  await page.goto('http://lab/'); await page.addScriptTag({ url: 'http://lab/lib.js' }); return { browser, page };
}
export const f32 = s => { const b = Buffer.from(s, 'base64'); return new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength)) };
