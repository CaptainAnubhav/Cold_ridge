/* ---------- helpers, textures, geometry tools ---------- */
const T = THREE, V3 = (x=0,y=0,z=0)=>new T.Vector3(x,y,z);
const clamp=(x,a,b)=>x<a?a:x>b?b:x, lerp=(a,b,t)=>a+(b-a)*t, sst=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};
const angDiff=(a,b)=>{let d=(b-a)%(Math.PI*2);if(d>Math.PI)d-=Math.PI*2;if(d<-Math.PI)d+=Math.PI*2;return d};
let seed=7;const rnd=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};
const pick=a=>a[Math.floor(Math.random()*a.length)];
const TOUCH=matchMedia('(pointer:coarse)').matches&&!matchMedia('(any-pointer:fine)').matches;
/* tileable noise */
const NS=256,NZ=(()=>{const o=new Float32Array(NS*NS);let amp=.5,tot=0;for(let oct=2;oct<8;oct++){const n=1<<oct,g=new Float32Array(n*n).map(rnd);for(let y=0;y<NS;y++)for(let x=0;x<NS;x++){let fx=x*n/NS,fy=y*n/NS;const ix=fx|0,iy=fy|0;fx-=ix;fy-=iy;fx=fx*fx*(3-2*fx);fy=fy*fy*(3-2*fy);const jx=(ix+1)%n,jy=(iy+1)%n;o[y*NS+x]+=amp*lerp(lerp(g[iy*n+ix],g[iy*n+jx],fx),lerp(g[jy*n+ix],g[jy*n+jx],fx),fy)}tot+=amp;amp*=.58}return o.map(v=>v/tot)})();
const nz=(x,y)=>{x*=NS;y*=NS;const ix=Math.floor(x),iy=Math.floor(y),fx=x-ix,fy=y-iy,a=ix&255,b=(ix+1)&255,c=(iy&255)*NS,d=((iy+1)&255)*NS;return lerp(lerp(NZ[c+a],NZ[c+b],fx),lerp(NZ[d+a],NZ[d+b],fx),fy)};
function canvasTex(s,fn,rep=true,srgb=true){const c=document.createElement('canvas');c.width=c.height=s;const g=c.getContext('2d');fn(g,s,c);const t=new T.CanvasTexture(c);if(rep)t.wrapS=t.wrapT=T.RepeatWrapping;if(srgb)t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t}
/* pixel painter: f(u,v) -> [r,g,b,height]; returns colour and bump maps */
function surface(s,f){const hc=document.createElement('canvas');hc.width=hc.height=s;const hg=hc.getContext('2d'),hi=hg.createImageData(s,s);
  const map=canvasTex(s,g=>{const im=g.createImageData(s,s);for(let y=0;y<s;y++)for(let x=0;x<s;x++){const c=f(x/s,y/s),i=(y*s+x)*4;im.data[i]=c[0];im.data[i+1]=c[1];im.data[i+2]=c[2];im.data[i+3]=255;hi.data[i]=hi.data[i+1]=hi.data[i+2]=c[3]*255;hi.data[i+3]=255}g.putImageData(im,0,0)});
  hg.putImageData(hi,0,0);const bump=new T.CanvasTexture(hc);bump.wrapS=bump.wrapT=T.RepeatWrapping;bump.anisotropy=4;return{map,bumpMap:bump}}
const shade=(c,k)=>[c[0]*k,c[1]*k,c[2]*k],mix3=(a,b,t)=>[lerp(a[0],b[0],t),lerp(a[1],b[1],t),lerp(a[2],b[2],t)];
const SURF={
  concrete:surface(256,(u,v)=>{const n=nz(u,v),f=nz(u*4+.3,v*4),j=(v*2%1<.012||u<.006)?1:0,st=sst(.52,.72,nz(u*2+.1,v*.35+.6));let c=shade([150,149,143],.62+.5*n+.14*f);c=mix3(c,[86,82,72],st*.55);if(j)c=shade(c,.5);const hole=((u*4%1-.5)**2+(v*2%1-.12)**2)<.0009;if(hole)c=shade(c,.5);return[...c,j||hole?.1:.45+.3*f+.2*n]}),
  metal:surface(256,(u,v)=>{const r=.5+.5*Math.sin(u*Math.PI*2*12),n=nz(u,v*.5),rs=sst(.55,.7,nz(u*2,v*.6+.2)*.7+nz(u*6,v*6)*.3);let c=shade([128,136,134],.5+.38*r+.25*n);c=mix3(c,[112,62,36],rs*.75);return[...c,r]}),
  brick:surface(256,(u,v)=>{const row=Math.floor(v*12),bx=(u*6+(row&1)*.5)%1,by=v*12%1,m=bx<.05||by<.11,k=nz((Math.floor(u*6+(row&1)*.5)%6)*.17+.03,row*.13+.07);let c=m?[118,112,102]:mix3([116,62,46],[150,92,66],k);c=shade(c,.62+.6*nz(u*3,v*3));return[...c,m?.15:.6+.25*nz(u*6,v*6)]}),
  wood:surface(256,(u,v)=>{const p=Math.floor(u*6),e=u*6%1<.05,g=nz(u*8+p*.3,v*.5+p*.17);let c=shade([134,103,66],.5+.75*g);if(e)c=shade(c,.35);return[...c,e?0:.4+.5*g]}),
  asphalt:surface(256,(u,v)=>{const n=nz(u,v),f=nz(u*7,v*7),cr=Math.abs(nz(u+.2,v)-.5)<.0035;let c=shade([82,82,80],.6+.4*n+.3*f);c=shade(c,1.15);if(cr)c=shade(c,.62);return[...c,cr?.25:.4+.6*nz(u*15,v*15)]}),
  ground:surface(512,(u,v)=>{const n=nz(u,v),f=nz(u*5,v*5),g=nz(u*9+.4,v*9);const h=nz(u*17+.7,v*17+.2);let c=mix3([128,112,82],[98,106,62],sst(.40,.62,n*.6+f*.4));c=shade(c,.42+.45*f+.35*g+.4*h);return[...c,.2*n+.4*f+.25*g+.25*h]}),
  floor:surface(256,(u,v)=>{const e=u*4%1<.025||v*4%1<.025,k=((Math.floor(u*4)+Math.floor(v*4))&1)?1:.86;let c=shade([124,122,112],k*(.65+.5*nz(u*2,v*2)));if(e)c=shade(c,.5);return[...c,e?0:.6]}),
  plain:surface(128,(u,v)=>{const n=nz(u,v),f=nz(u*4,v*4);const s=sst(.6,.72,f*.5+n*.5);let c=shade([225,225,222],.72+.4*n);c=mix3(c,[120,92,70],s*.5);return[...c,.5+.3*f]}),
};
const MAT={};for(const k in SURF)MAT[k]=new T.MeshStandardMaterial({...SURF[k],bumpScale:k=='ground'?2.2:k=='metal'?2:1.2,roughness:k=='metal'?.55:k=='floor'?.6:.92,metalness:k=='metal'?.35:0,vertexColors:true});
MAT.fence=new T.MeshStandardMaterial({map:canvasTex(128,(g,s)=>{g.clearRect(0,0,s,s);g.strokeStyle='#a9aea9';g.lineWidth=5;for(let i=-1;i<3;i++){g.beginPath();g.moveTo(i*64,0);g.lineTo(i*64+128,128);g.moveTo(i*64+128,0);g.lineTo(i*64,128);g.stroke()}}),alphaTest:.35,side:T.DoubleSide,roughness:.5,metalness:.4,vertexColors:true});
MAT.glow=new T.MeshBasicMaterial({vertexColors:true,toneMapped:false});
MAT.glass=new T.MeshStandardMaterial({color:0x32444a,roughness:.12,metalness:.6,transparent:true,opacity:.55});
/* static batching: boxes with world-scale texture coordinates */
const BATCH={};
function pushGeo(mat,geo,col=[1,1,1],uvs=.25,grime=0){(BATCH[mat]??=[]).push({geo,col,uvs,grime})}
const COL=[];
function collide(x0,y0,z0,x1,y1,z1,o={}){const c={x0,y0,z0,x1,y1,z1,...o};COL.push(c);return c}
function box(mat,x,y,z,w,h,d,o={}){/* x,z centre; y bottom */const g=new T.BoxGeometry(w,h,d);if(o.rz)g.rotateZ(o.rz);if(o.rx)g.rotateX(o.rx);if(o.ry)g.rotateY(o.ry);g.translate(x,y+h/2,z);pushGeo(mat,g,o.c||[1,1,1],o.uv||.25,o.grime??(y<.1&&h>1?.32:0));if(o.col!==false)return collide(x-w/2,y,z-d/2,x+w/2,y+h,z+d/2,o.see?{see:true}:{})}
function cyl(mat,x,y,z,r,h,o={}){const g=new T.CylinderGeometry(o.r2??r,r,h,o.n||14,1,!!o.open);if(o.rx)g.rotateX(o.rx);if(o.rz)g.rotateZ(o.rz);g.translate(x,y+(o.rx||o.rz?0:h/2),z);pushGeo(mat,g,o.c||[1,1,1],o.uv||.3,0);if(o.col)collide(x-r,y,z-r,x+r,y+h,z+r,o.see?{see:true}:{})}
function flushBatches(scene){const out=[];for(const m in BATCH){let n=0;const L=BATCH[m].map(b=>{const g=b.geo.index?b.geo.toNonIndexed():b.geo;n+=g.attributes.position.count;return{...b,g}});const P=new Float32Array(n*3),N=new Float32Array(n*3),U=new Float32Array(n*2),C=new Float32Array(n*3);let o=0;
    for(const b of L){const p=b.g.attributes.position.array,q=b.g.attributes.normal.array,c=p.length/3;P.set(p,o*3);N.set(q,o*3);const keep=m=='fence'&&b.g.attributes.uv;for(let i=0;i<c;i++){const x=p[i*3],y=p[i*3+1],z=p[i*3+2],nx=Math.abs(q[i*3]),ny=Math.abs(q[i*3+1]),nzz=Math.abs(q[i*3+2]);let u,v;if(ny>nx&&ny>nzz){u=x;v=z}else if(nx>nzz){u=z;v=y}else{u=x;v=y}U[(o+i)*2]=u*b.uvs;U[(o+i)*2+1]=v*b.uvs;const k=b.grime?1-b.grime*(1-clamp(y/2.2,0,1)):1;C[(o+i)*3]=b.col[0]*k;C[(o+i)*3+1]=b.col[1]*k;C[(o+i)*3+2]=b.col[2]*k}o+=c}
    const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('normal',new T.BufferAttribute(N,3));g.setAttribute('uv',new T.BufferAttribute(U,2));g.setAttribute('color',new T.BufferAttribute(C,3));const me=new T.Mesh(g,MAT[m]);me.castShadow=m!='glow';me.receiveShadow=m!='glow';scene.add(me);out.push(me);delete BATCH[m]}return out}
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
const BODY=new T.MeshStandardMaterial({vertexColors:true,map:camoTex,roughness:.85,metalness:.02}),GUNM=new T.MeshStandardMaterial({vertexColors:true,roughness:.46,metalness:.28});
/* rays */
function rayBox(o,d,b,max){let t0=0,t1=max;for(const[a,p,q]of[['x','x0','x1'],['y','y0','y1'],['z','z0','z1']]){const i=1/(d[a]||1e-9);let n=(b[p]-o[a])*i,f=(b[q]-o[a])*i;if(n>f){const t=n;n=f;f=t}if(n>t0)t0=n;if(f<t1)t1=f;if(t0>t1)return Infinity}return t0}
function castWorld(o,d,max,out){let best=max,hit=null;const lx=o.x+d.x*max,lz=o.z+d.z*max,ax=Math.min(o.x,lx),bx=Math.max(o.x,lx),az=Math.min(o.z,lz),bz=Math.max(o.z,lz);for(const b of COL){if(b.see||b.off||b.x1<ax||b.x0>bx||b.z1<az||b.z0>bz)continue;const t=rayBox(o,d,b,best);if(t<best&&t>1e-4){best=t;hit=b}}
  for(let t=2;t<best;t+=Math.max(2,t*.06)){const x=o.x+d.x*t,z=o.z+d.z*t,h=terr(x,z);if(o.y+d.y*t<h){best=t;hit='ground';break}}
  if(hit!=='ground'&&d.y<0){const t=-o.y/d.y;if(t<best&&terr(o.x+d.x*t,o.z+d.z*t)<.05){best=t;hit='ground'}}
  if(out){out.t=best;out.hit=hit;if(hit&&hit!=='ground'){const x=o.x+d.x*best,y=o.y+d.y*best,z=o.z+d.z*best,e=.004;out.n=Math.abs(x-hit.x0)<e?V3(-1,0,0):Math.abs(x-hit.x1)<e?V3(1,0,0):Math.abs(z-hit.z0)<e?V3(0,0,-1):Math.abs(z-hit.z1)<e?V3(0,0,1):Math.abs(y-hit.y1)<e?V3(0,1,0):V3(0,-1,0)}else out.n=V3(0,1,0)}return best}
const _d=V3();function los(a,b){_d.subVectors(b,a);const l=_d.length();_d.multiplyScalar(1/l);return castWorld(a,_d,l)>=l-.05}
/* terrain */
const FLAT=[[-88,88,-86,78],[-24,24,70,124],[-4,44,-130,-80]];
const offMap=(x,z)=>{let m=1e9;for(const r of FLAT){const dx=Math.max(r[0]-x,x-r[1],0),dz=Math.max(r[2]-z,z-r[3],0);m=Math.min(m,Math.hypot(dx,dz))}return m};
function terr(x,z){const d=offMap(x,z);if(d<=0)return 0;return 26*sst(0,95,d)*(.5+nz(x*.004+.3,z*.004))+sst(0,14,d)*(nz(x*.013,z*.013+.4)*5-1.6)+Math.max(0,d-90)*.35*nz(x*.003,z*.003+.2)}
