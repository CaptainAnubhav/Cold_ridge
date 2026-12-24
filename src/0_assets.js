/* ---------- files packed into the page: pictures, models, motion, voices ---------- */
/* tools/build.mjs writes every file in assets/ into the page as text. These helpers turn them back into pictures and models. */
const loadEl=document.getElementById('load'),loadT=document.getElementById('loadt'),loadB=document.getElementById('loadb');
/** Shows progress and lets the browser draw it. */
const loadLog=[];
const loading=async(text,done)=>{loadLog.push([Math.round(performance.now()),text]);if(loadT)loadT.textContent=text;if(loadB)loadB.style.width=done*100+'%';await new Promise(r=>setTimeout(r))};
window.bootFailed=e=>{if(!loadEl)return;loadEl.hidden=false;loadEl.classList.remove('off');document.body.classList.add('loading');if(loadT)loadT.textContent='The game could not start: '+(e&&e.message||e)};
const hasFile=n=>!!document.getElementById('a:'+n);
/** The bytes of a packed file. Its text is thrown away afterwards unless keep is set. */
function fileBytes(n,keep){const e=document.getElementById('a:'+n);if(!e)throw new Error('missing file '+n);const s=e.textContent;if(!keep)e.remove();if(Uint8Array.fromBase64)return Uint8Array.fromBase64(s);const b=atob(s),o=new Uint8Array(b.length);for(let i=0;i<b.length;i++)o[i]=b.charCodeAt(i);return o}
const fileJSON=n=>JSON.parse(new TextDecoder().decode(fileBytes(n)));
/** A decoded picture, flipped so that v points up, optionally scaled to size x size. */
const filePic=(n,o={})=>createImageBitmap(new Blob([fileBytes(n,o.keep)],{type:'image/webp'}),{premultiplyAlpha:'none',colorSpaceConversion:'none',...(o.flip===false?{}:{imageOrientation:'flipY'}),...(o.size?{resizeWidth:o.size,resizeHeight:o.size,resizeQuality:'high'}:{})});

/** A picture of the title lettering. The steel letters are on screen while everything else loads. */
const logoPic=n=>createImageBitmap(new Blob([fileBytes(`logo/${n}.webp`)],{type:'image/webp'})),lettersPic=logoPic('letters');lettersPic.then(p=>document.getElementById('logoc').getContext('2d').drawImage(p,0,0)).catch(()=>{});

/* models: geometry is compressed, pictures inside the file are decoded without going through a URL so it works anywhere */
const gltfLoader=new LIB.GLTFLoader().setMeshoptDecoder(LIB.MeshoptDecoder);let modelTex=0;
gltfLoader.register(p=>{p.loadImageSource=async i=>{const d=p.json.images[i],b=await p.getDependency('bufferView',d.bufferView),o={premultiplyAlpha:'none',colorSpaceConversion:'none'};let pic=await createImageBitmap(new Blob([b],{type:d.mimeType}),o);if(modelTex&&pic.width>modelTex)pic=await createImageBitmap(pic,{...o,resizeWidth:modelTex,resizeHeight:Math.round(modelTex*pic.height/pic.width),resizeQuality:'high'});const t=new THREE.Texture(pic);t.flipY=false;t.needsUpdate=true;return t};return{name:'PACKED_PICTURES'}});
const loadModel=(n,keep)=>gltfLoader.parseAsync(fileBytes(n,keep).buffer,'');
