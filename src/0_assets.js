/* ---------- files packed into the page: pictures, models, motion, voices ---------- */
/* tools/build.mjs writes every file in assets/ into the page as text. These helpers turn them back into pictures and models. */
const loadEl=document.getElementById('load'),loadT=document.getElementById('loadt'),loadB=document.getElementById('loadb');
/** Shows progress and lets the browser draw it. */
const loading=async(text,done)=>{if(loadT)loadT.textContent=text;if(loadB)loadB.style.width=done*100+'%';await new Promise(r=>setTimeout(r))};
window.bootFailed=e=>{if(!loadEl)return;loadEl.hidden=false;if(loadT)loadT.textContent='The game could not start: '+(e&&e.message||e)};
const hasFile=n=>!!document.getElementById('a:'+n);
function fileBytes(n){const e=document.getElementById('a:'+n);if(!e)throw new Error('missing file '+n);const s=e.textContent;e.remove();if(Uint8Array.fromBase64)return Uint8Array.fromBase64(s);const b=atob(s),o=new Uint8Array(b.length);for(let i=0;i<b.length;i++)o[i]=b.charCodeAt(i);return o}
const fileJSON=n=>JSON.parse(new TextDecoder().decode(fileBytes(n)));
/** A decoded picture, flipped so that v points up, optionally scaled to size x size. */
const filePic=(n,o={})=>createImageBitmap(new Blob([fileBytes(n)],{type:'image/webp'}),{premultiplyAlpha:'none',colorSpaceConversion:'none',...(o.flip===false?{}:{imageOrientation:'flipY'}),...(o.size?{resizeWidth:o.size,resizeHeight:o.size,resizeQuality:'high'}:{})});
