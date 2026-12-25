/* ---------- helpers, noise, geometry tools, collision, terrain height ---------- */
const T = THREE, V3 = (x=0,y=0,z=0)=>new T.Vector3(x,y,z);
const clamp=(x,a,b)=>x<a?a:x>b?b:x, lerp=(a,b,t)=>a+(b-a)*t, sst=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};
const angDiff=(a,b)=>{let d=(b-a)%(Math.PI*2);if(d>Math.PI)d-=Math.PI*2;if(d<-Math.PI)d+=Math.PI*2;return d};
let seed=7;const rnd=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};
const pick=a=>a[Math.floor(Math.random()*a.length)];
const store=(k,v)=>{try{if(v===undefined)return localStorage.getItem('coldridge.'+k);localStorage.setItem('coldridge.'+k,v)}catch(e){return null}};
const TOUCH=matchMedia('(pointer:coarse)').matches&&!matchMedia('(any-pointer:fine)').matches;
/* tileable noise */
const NS=256,NZ=(()=>{const o=new Float32Array(NS*NS);let amp=.5,tot=0;for(let oct=2;oct<8;oct++){const n=1<<oct,g=new Float32Array(n*n).map(rnd);for(let y=0;y<NS;y++)for(let x=0;x<NS;x++){let fx=x*n/NS,fy=y*n/NS;const ix=fx|0,iy=fy|0;fx-=ix;fy-=iy;fx=fx*fx*(3-2*fx);fy=fy*fy*(3-2*fy);const jx=(ix+1)%n,jy=(iy+1)%n;o[y*NS+x]+=amp*lerp(lerp(g[iy*n+ix],g[iy*n+jx],fx),lerp(g[jy*n+ix],g[jy*n+jx],fx),fy)}tot+=amp;amp*=.58}return o.map(v=>v/tot)})();
const nz=(x,y)=>{x*=NS;y*=NS;const ix=Math.floor(x),iy=Math.floor(y),fx=x-ix,fy=y-iy,a=ix&255,b=(ix+1)&255,c=(iy&255)*NS,d=((iy+1)&255)*NS;return lerp(lerp(NZ[c+a],NZ[c+b],fx),lerp(NZ[d+a],NZ[d+b],fx),fy)};
function canvasTex(s,fn,rep=true,srgb=true){const c=document.createElement('canvas');c.width=c.height=s;const g=c.getContext('2d');fn(g,s,c);const t=new T.CanvasTexture(c);if(rep)t.wrapS=t.wrapT=T.RepeatWrapping;if(srgb)t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t}
/* solid things. Everything the player, guards, bullets and light must respect has an entry here */
const COL=[];
function collide(x0,y0,z0,x1,y1,z1,o={}){const c={x0,y0,z0,x1,y1,z1,...o};COL.push(c);return c}
/* rounded box and part merging, for soldiers, guns and vehicles */
function rbox(w,h,d,r=.02,s=3){r=Math.min(r,w/2,h/2,d/2);const g=new T.BoxGeometry(w,h,d,s,s,s).toNonIndexed(),p=g.attributes.position,n=g.attributes.normal;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),a=clamp(x,-w/2+r,w/2-r),b=clamp(y,-h/2+r,h/2-r),c=clamp(z,-d/2+r,d/2-r);let dx=x-a,dy=y-b,dz=z-c;const l=Math.hypot(dx,dy,dz);if(l>1e-6){dx/=l;dy/=l;dz/=l;p.setXYZ(i,a+dx*r,b+dy*r,c+dz*r);n.setXYZ(i,dx,dy,dz)}}return g}
const M4=new T.Matrix4();
const P=(g,c,x=0,y=0,z=0,rx=0,ry=0,rz=0,camo=0)=>({g,c,x,y,z,rx,ry,rz,camo});
const capG=(r,l,n=10)=>new T.CapsuleGeometry(r,l,4,n), cylG=(r,h,r2=r,n=12)=>new T.CylinderGeometry(r2,r,h,n), sphG=(r,sx=1,sy=1,sz=1,n=14)=>new T.SphereGeometry(r,n,Math.ceil(n*.7)).scale(sx,sy,sz);
const cylZ=(r,h,r2=r,n=12)=>new T.CylinderGeometry(r2,r,h,n).rotateX(Math.PI/2);
/* side profile extruded across x. pts are [z,y]; -z is the muzzle end */
function prof(pts,w,bev=.004){const s=new T.Shape(pts.map(p=>new T.Vector2(p[0],p[1])));const g=new T.ExtrudeGeometry(s,{depth:w-2*bev,bevelEnabled:bev>0,bevelThickness:bev,bevelSize:bev*.8,bevelSegments:2,curveSegments:6});g.translate(0,0,-w/2+bev);g.rotateY(-Math.PI/2);return g}
function merge(parts){const L=parts.map(p=>{const g=p.g.index?p.g.toNonIndexed():p.g.clone();M4.makeRotationFromEuler(new T.Euler(p.rx,p.ry,p.rz));M4.setPosition(p.x,p.y,p.z);g.applyMatrix4(M4);return g});let n=0;L.forEach(g=>n+=g.attributes.position.count);const A=new Float32Array(n*3),N=new Float32Array(n*3),C=new Float32Array(n*3),U=new Float32Array(n*2);let o=0;const c=new T.Color();
  L.forEach((g,i)=>{const p=g.attributes.position.array;A.set(p,o*3);N.set(g.attributes.normal.array,o*3);c.set(parts[i].c);const cm=parts[i].camo,k=p.length/3;for(let j=0;j<k;j++){C[(o+j)*3]=c.r;C[(o+j)*3+1]=c.g;C[(o+j)*3+2]=c.b;const x=p[j*3],y=p[j*3+1],z=p[j*3+2];U[(o+j)*2]=cm?.06+((x+z*.8)*1.1%1+1)%1*.88*.5+.0:.01;U[(o+j)*2+1]=cm?.06+((y*1.1+z*.2)%1+1)%1*.88*.5:.01}o+=k});
  const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(A,3));g.setAttribute('normal',new T.BufferAttribute(N,3));g.setAttribute('color',new T.BufferAttribute(C,3));g.setAttribute('uv',new T.BufferAttribute(U,2));return g}
const camoTex=canvasTex(256,(g,s)=>{const im=g.createImageData(s,s);for(let y=0;y<s;y++)for(let x=0;x<s;x++){const u=x/s,v=1-y/s;let k=255;if(!(u<.04&&v<.04)){const a=nz(u*1.6,v*1.6),b=nz(u*2.1+.4,v*2.1+.2),w=((x+y)&3)<1?.93:1;k=255*w*(a>.55?.5:b>.55?.72:b<.42?1.0:.86)}const i=(y*s+x)*4;im.data[i]=im.data[i+1]=im.data[i+2]=k;im.data[i+3]=255}g.putImageData(im,0,0)},false);
const BODY=new T.MeshStandardMaterial({vertexColors:true,map:camoTex,roughness:.85,metalness:.02});
/* rays */
function rayBox(o,d,b,max){let t0=0,t1=max;for(const[a,p,q]of[['x','x0','x1'],['y','y0','y1'],['z','z0','z1']]){const i=1/(d[a]||1e-9);let n=(b[p]-o[a])*i,f=(b[q]-o[a])*i;if(n>f){const t=n;n=f;f=t}if(n>t0)t0=n;if(f<t1)t1=f;if(t0>t1)return Infinity}return t0}
function castWorld(o,d,max,out){let best=max,hit=null;const lx=o.x+d.x*max,lz=o.z+d.z*max,ax=Math.min(o.x,lx),bx=Math.max(o.x,lx),az=Math.min(o.z,lz),bz=Math.max(o.z,lz);for(const b of COL){if(b.see||b.off||b.x1<ax||b.x0>bx||b.z1<az||b.z0>bz)continue;const t=rayBox(o,d,b,best);if(t<best&&t>1e-4){best=t;hit=b}}
  for(let t=2;t<best;t+=Math.max(2,t*.06)){const x=o.x+d.x*t,z=o.z+d.z*t,h=terr(x,z);if(o.y+d.y*t<h){best=t;hit='ground';break}}
  if(hit!=='ground'&&d.y<0){const t=-o.y/d.y;if(t<best&&Math.abs(terr(o.x+d.x*t,o.z+d.z*t))<.05){best=t;hit='ground'}}
  if(out){out.t=best;out.hit=hit;if(hit&&hit!=='ground'){const x=o.x+d.x*best,y=o.y+d.y*best,z=o.z+d.z*best,e=.004;out.n=Math.abs(x-hit.x0)<e?V3(-1,0,0):Math.abs(x-hit.x1)<e?V3(1,0,0):Math.abs(z-hit.z0)<e?V3(0,0,-1):Math.abs(z-hit.z1)<e?V3(0,0,1):Math.abs(y-hit.y1)<e?V3(0,1,0):V3(0,-1,0)}else out.n=V3(0,1,0)}return best}
const _d=V3();function los(a,b){_d.subVectors(b,a);const l=_d.length();_d.multiplyScalar(1/l);return castWorld(a,_d,l)>=l-.05}
/* ---- the bases. BASES holds them all, BASE is the one that is standing. 4bb_load.js puts a base up and takes it down ----
   n name, flat: level ground [x0,x1,z0,z1], hill(x,z,d): height of the ground d metres outside of it, edge: how far out one can walk, build(): walls, props, lamps, spawn: guards, start: where the player begins, labels: words on the tactical map */
const BASES={};let BASE={flat:[]};
const FLAT=[];
/** Metres to the level ground of the base, 0 on it. */
const offMap=(x,z)=>{let m=1e9;for(const r of FLAT){const dx=Math.max(r[0]-x,x-r[1],0),dz=Math.max(r[2]-z,z-r[3],0);m=Math.min(m,Math.hypot(dx,dz))}return m};
const hills=(x,z,d)=>19*sst(0,95,d)*(.4+nz(x*.004+.3,z*.004)*1.1)+sst(0,14,d)*(nz(x*.013,z*.013+.4)*5-1.6)+Math.max(0,d-90)*.12*nz(x*.003,z*.003+.2);
/** Open hatches in the ground, see 3ac_hatch.js. */
const PITS=[];
function terr(x,z){const d=offMap(x,z);if(d<=0){for(const h of PITS)if(h.on&&x>h.r[0]&&x<h.r[2]&&z>h.r[1]&&z<h.r[3])return h.deep(x,z);return 0}return BASE.hill?BASE.hill(x,z,d):BASE.cliff?cliffH(x,z,d):hills(x,z,d)}
