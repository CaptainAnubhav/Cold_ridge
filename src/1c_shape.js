/* ---------- hard-surface modelling: rounded plates, turned parts, soft lofts, and the material that shows their wear ---------- */
/* SHAPE_HI: fine curves for things held in front of the camera, coarse ones for the same things seen in the world */
let SHAPE_HI=true;
/** Rounds the corners of an outline. pts: [x,y,radius]. Gives points with outward normals, running counter-clockwise. */
function outline(pts,r0){let a=0;const n=pts.length;for(let i=0;i<n;i++){const p=pts[i],q=pts[(i+1)%n];a+=p[0]*q[1]-q[0]*p[1]}if(a<0)pts=[...pts].reverse();const out=[];
  for(let i=0;i<n;i++){const c=pts[i],p=pts[(i+n-1)%n],q=pts[(i+1)%n];let ax=c[0]-p[0],ay=c[1]-p[1],bx=q[0]-c[0],by=q[1]-c[1];const la=Math.hypot(ax,ay),lb=Math.hypot(bx,by);ax/=la;ay/=la;bx/=lb;by/=lb;const th=Math.atan2(ax*by-ay*bx,ax*bx+ay*by),t_=Math.abs(th);
    if(t_<.02){out.push({x:c[0],y:c[1],nx:ay,ny:-ax});continue}let r=c[2]??r0;if(r<1e-7){out.push({x:c[0],y:c[1],nx:ay,ny:-ax},{x:c[0],y:c[1],nx:by,ny:-bx});continue}let t=r*Math.tan(t_/2);const m=.49*Math.min(la,lb);if(t>m){t=m;r=t/Math.tan(t_/2)}
    const s=Math.sign(th),cx=c[0]-ax*t-s*r*ay,cy=c[1]-ay*t+s*r*ax,k=Math.max(1,Math.ceil(t_/(SHAPE_HI?.34:.9)));for(let j=0;j<=k;j++){const f=th*j/k,u=Math.cos(f),v=Math.sin(f),nx=ay*u+ax*v,ny=ay*v-ax*u;out.push({x:cx+s*r*nx,y:cy+s*r*ny,nx,ny})}}
  return out}
/* collects triangles and turns each one so that it faces the way its normals point */
const soup=()=>{const p=[],n=[];return{tri(a,b,c){const ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],vx=c[0]-a[0],vy=c[1]-a[1],vz=c[2]-a[2],x=uy*vz-uz*vy,y=uz*vx-ux*vz,z=ux*vy-uy*vx;if(x*x+y*y+z*z<1e-20)return;if(x*(a[3]+b[3]+c[3])+y*(a[4]+b[4]+c[4])+z*(a[5]+b[5]+c[5])<0)[b,c]=[c,b];for(const v of[a,b,c]){p.push(v[0],v[1],v[2]);n.push(v[3],v[4],v[5])}},quad(a,b,c,d){this.tri(a,b,c);this.tri(a,c,d)},geo(){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3));return g}}};
/** A flat part cut from a side view and given thickness across x. pts and holes: [z,y,radius]. w thickness, b edge rounding, r corner rounding, x centre */
function plate(pts,w,o={}){const b=Math.min(o.b??.0011,w*.48),h=w/2,x0=o.x||0,bs=SHAPE_HI?2:1,S=soup(),fix=L=>outline(L.map(p=>[p[0],p[1],Math.max(p[2]??o.r??.002,b*1.02)]),0),R=[fix(pts),...(o.holes||[]).map(H=>fix(H).map(p=>({x:p.x,y:p.y,nx:-p.nx,ny:-p.ny})).reverse())],Y=[];
  for(let j=bs;j>=0;j--)Y.push([-1,j/bs*Math.PI/2]);for(let j=0;j<=bs;j++)Y.push([1,j/bs*Math.PI/2]);const at=(q,[s,a])=>{const i=b*(1-Math.cos(a)),c=Math.cos(a);return[x0+s*(h-b+b*Math.sin(a)),q.y-q.ny*i,q.x-q.nx*i,s*Math.sin(a),q.ny*c,q.nx*c]};
  for(const L of R)for(let i=0;i<L.length;i++){const p=L[i],q=L[(i+1)%L.length];for(let k=0;k<Y.length-1;k++)S.quad(at(p,Y[k]),at(q,Y[k]),at(q,Y[k+1]),at(p,Y[k+1]))}
  const V=R.map(L=>L.map(q=>new T.Vector2(q.x-q.nx*b,q.y-q.ny*b))),all=V.flat();for(const f of T.ShapeUtils.triangulateShape(V[0],V.slice(1)))for(const s of[-1,1])S.tri(...f.map(i=>[x0+s*h,all[i].y,all[i].x,s,0,0]));return S.geo()}
/** A part turned around the z axis. pts: [z,radius,corner]. ring: the outline is closed, for tubes. rib: [count,depth,min radius] cuts grooves for grip */
function turn(pts,o={}){const n0=o.n||28,n=o.rib?o.rib[0]*2:SHAPE_HI?n0:Math.max(7,Math.round(n0*.36)),S=soup(),L=outline(o.ring?pts:[[pts[0][0],0,0],...pts,[pts[pts.length-1][0],0,0]],o.r??.0006),at=(p,k)=>{const a=k/n*6.28318530718+(o.a||0),c=Math.cos(a),s=Math.sin(a),r=o.rib&&p.y>o.rib[2]&&k&1?p.y-o.rib[1]:p.y;return[c*r,s*r,p.x,c*p.ny,s*p.ny,p.nx]};
  for(let i=0;i<L.length;i++){const p=L[i],q=L[(i+1)%L.length];if(p.y<1e-7&&q.y<1e-7)continue;for(let k=0;k<n;k++)S.quad(at(p,k),at(q,k),at(q,k+1),at(p,k+1))}const g=S.geo();if(o.rib)g.computeVertexNormals();return g}
/** A box with rounded edges and flat faces. */
function brick(w,h,d,b=.0008){b=Math.min(b,w*.49,h*.49,d*.49);const S=soup(),H=[w/2,h/2,d/2],v=(s,f)=>{const p=[0,1,2].map(i=>s[i]*(H[i]-(i==f?0:b))),n=[0,0,0];n[f]=s[f];return[...p,...n]};
  for(let f=0;f<3;f++){const a=(f+1)%3,c=(f+2)%3,mk=(x,y,z)=>{const s=[0,0,0];s[f]=x;s[a]=y;s[c]=z;return s};for(const s of[-1,1])S.quad(v(mk(s,-1,-1),f),v(mk(s,1,-1),f),v(mk(s,1,1),f),v(mk(s,-1,1),f));for(const s of[-1,1])for(const t of[-1,1])S.quad(v(mk(-1,s,t),a),v(mk(1,s,t),a),v(mk(1,s,t),c),v(mk(-1,s,t),c))}
  for(const x of[-1,1])for(const y of[-1,1])for(const z of[-1,1]){const s=[x,y,z];S.tri(v(s,0),v(s,1),v(s,2))}return S.geo()}
/** A soft shape pulled through cross-sections: [y,z,width,depth,tilt,squareness]. cap: rounding of the two ends */
function loft(secs,o={}){const sub=SHAPE_HI?o.sub||4:1,n=SHAPE_HI?o.n||26:10,cap=o.cap??.003,S=soup(),Q=[],cr=(a,b,c,d,t)=>.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t*t*t),m=secs.length;
  for(let i=0;i<m-1;i++)for(let j=0;j<sub;j++)Q.push(secs[i].map((_,k)=>cr((secs[i-1]||secs[i])[k],secs[i][k],secs[i+1][k],(secs[i+2]||secs[i+1])[k],j/sub)));Q.push(secs[m-1]);
  const end=(s,q)=>{const d=[s[0]-q[0],s[1]-q[1]],l=Math.hypot(...d),st=SHAPE_HI?3:1,L=[];for(let j=1;j<=st;j++){const a=j/st*Math.PI/2,t=cap*Math.sin(a)/l,c=2*cap*(1-Math.cos(a));L.push([s[0]+d[0]*t,s[1]+d[1]*t,s[2]-c,s[3]-c,s[4],s[5]])}return L},A=end(Q[0],Q[1]).reverse(),Z=end(Q[Q.length-1],Q[Q.length-2]),G=[...A,...Q,...Z];
  const pt=(s,k)=>{const a=k/n*6.28318530718,c=Math.cos(a),u=Math.sin(a),e=2/s[5],x=s[2]/2*Math.sign(c)*Math.abs(c)**e,d=s[3]/2*Math.sign(u)*Math.abs(u)**e;return[x+(o.x||0),s[0]+d*Math.sin(s[4]),s[1]+d*Math.cos(s[4])]},g=G.map(s=>Array.from({length:n},(_,k)=>pt(s,k))),N=g.map((r,i)=>r.map((p,k)=>{const a=g[Math.min(i+1,g.length-1)][k],b=g[Math.max(i-1,0)][k],c=r[(k+1)%n],d=r[(k+n-1)%n],u=[a[0]-b[0],a[1]-b[1],a[2]-b[2]],v=[c[0]-d[0],c[1]-d[1],c[2]-d[2]];let q=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];const C=[o.x||0,G[i][0],G[i][1]],l=Math.hypot(...q)||1,f=(q[0]*(p[0]-C[0])+q[1]*(p[1]-C[1])+q[2]*(p[2]-C[2]))<0?-1/l:1/l;return[q[0]*f,q[1]*f,q[2]*f]}));
  for(let i=0;i<g.length-1;i++)for(let k=0;k<n;k++){const j=(k+1)%n,v=(a,b)=>[...g[a][b],...N[a][b]];S.quad(v(i,k),v(i+1,k),v(i+1,j),v(i,j))}
  for(const[i,q]of[[0,1],[g.length-1,g.length-2]]){const a=G[i],b=G[q],d=[a[0]-b[0],a[1]-b[1]],l=Math.hypot(...d)||1,nn=[0,d[0]/l,d[1]/l],c=[o.x||0,a[0],a[1],...nn];for(let k=0;k<n;k++)S.tri(c,[...g[i][k],...nn],[...g[i][(k+1)%n],...nn])}return S.geo()}
/** Joins pieces [shape, material, x,y,z, rx,ry,rz, mirrored] into one mesh. */
function forge(L){let n=0;const G=L.map(([g,m,x=0,y=0,z=0,rx=0,ry=0,rz=0,mir])=>{g=flatGeo(g).clone();M4.makeRotationFromEuler(new T.Euler(rx,ry,rz));M4.setPosition(x,y,z);g.applyMatrix4(M4);if(mir){const p=g.attributes.position.array,q=g.attributes.normal.array;for(let i=0;i<p.length;i+=9){for(const a of[p,q]){for(let k=0;k<9;k+=3)a[i+k]*=-1;for(let k=0;k<3;k++){const t=a[i+3+k];a[i+3+k]=a[i+6+k];a[i+6+k]=t}}}}n+=g.attributes.position.count;return[g,GMAT[m]]});
  const A=new Float32Array(n*3),N=new Float32Array(n*3),C=new Uint8Array(n*4),X=new Uint8Array(n*4),c=new T.Color();let o=0;for(const[g,m]of G){A.set(g.attributes.position.array,o*3);N.set(g.attributes.normal.array,o*3);c.set(m[0]);const k=g.attributes.position.count,q=[c.r,c.g,c.b].map(v=>Math.round(255*Math.sqrt(v))),a=m.slice(1,5).map(v=>Math.round(v*255));for(let i=o;i<o+k;i++){C.set(q,i*4);C[i*4+3]=255;X.set(a,i*4)}o+=k}
  const r=new T.BufferGeometry();r.setAttribute('position',new T.BufferAttribute(A,3));r.setAttribute('normal',new T.BufferAttribute(N,3));r.setAttribute('color',new T.BufferAttribute(C,4,true));r.setAttribute('aG',new T.BufferAttribute(X,4,true));return r}
/* materials: colour, metalness, roughness, grain (0 polished, 1 coarse plastic), wear (how much bare metal shows on the edges) */
const GMAT={ano:['#3a3d40',.60,.42,.22,.75],dark:['#26282a',.55,.46,.25,.55],steel:['#54575a',.92,.34,.12,.35],bare:['#b4b5b4',1,.27,.05,0],poly:['#242627',0,.60,.95,0],polyG:['#3f4336',0,.62,.95,0],cera:['#565a43',.12,.52,.40,.85],rub:['#161717',0,.88,.7,0],void:['#08090a',0,.9,0,0],brass:['#c39a4e',1,.26,.1,0],copper:['#b56f45',1,.30,.1,0],glow:['#dff2d2',0,.4,0,0],white:['#d8d8d2',0,.6,.2,0],red:['#a32a1c',0,.55,.2,0],box:['#4d523c',.05,.66,.6,.5],hot:['#4a4440',.85,.40,.25,.25]};
/** How solid the space around a shape is, as a small 3D picture. r: narrow blur, shows edges and blocks light. g: wide blur, for soft shading in corners. */
function solidField(geo,h=.0026){geo.computeBoundingBox();const pad=h*8,b=geo.boundingBox,o=[b.min.x-pad,b.min.y-pad,b.min.z-pad],D=[b.max.x,b.max.y,b.max.z].map((v,i)=>Math.ceil((v+pad-o[i])/h)),[nx,ny,nz_]=D,F=new Float32Array(nx*ny*nz_),p=geo.attributes.position.array,at=(x,y,z)=>x+nx*(y+ny*z);
  /* every triangle marks where a line along x enters or leaves the solid */
  for(let i=0;i<p.length;i+=9){const y0=(p[i+1]-o[1])/h-.4871,z0=(p[i+2]-o[2])/h-.4933,y1=(p[i+4]-o[1])/h-.4871,z1=(p[i+5]-o[2])/h-.4933,y2=(p[i+7]-o[1])/h-.4871,z2=(p[i+8]-o[2])/h-.4933,ar=(y1-y0)*(z2-z0)-(y2-y0)*(z1-z0);if(Math.abs(ar)<1e-9)continue;const s=ar>0?-1:1;
    for(let z=Math.max(0,Math.ceil(Math.min(z0,z1,z2))),ze=Math.max(z0,z1,z2);z<=ze;z++)for(let y=Math.max(0,Math.ceil(Math.min(y0,y1,y2))),ye=Math.max(y0,y1,y2);y<=ye;y++){const w1=((y-y0)*(z2-z0)-(y2-y0)*(z-z0))/ar,w2=((y1-y0)*(z-z0)-(y-y0)*(z1-z0))/ar;if(w1<0||w2<0||w1+w2>1)continue;const x=((p[i]*(1-w1-w2)+p[i+3]*w1+p[i+6]*w2)-o[0])/h,k=Math.floor(x),f=x-k;F[at(k,y,z)]+=s*(1-f);F[at(k+1,y,z)]+=s*f}}
  for(let i=0;i<F.length;i+=nx){let a=0;for(let x=0;x<nx;x++){a+=F[i+x];F[i+x]=clamp(a,0,1)}}
  const blur=(A,r)=>{for(const[st,n,s1,n1,s2,n2]of[[1,nx,nx,ny,nx*ny,nz_],[nx,ny,1,nx,nx*ny,nz_],[nx*ny,nz_,1,nx,nx,ny]]){const L=new Float32Array(n+2*r+1),w=1/(2*r+1);for(let a=0;a<n1;a++)for(let c=0;c<n2;c++){const q=a*s1+c*s2;for(let i=0;i<n;i++)L[i+r+1]=L[i+r]+A[q+i*st];for(let i=n+r+1;i<L.length;i++)L[i]=L[n+r];for(let i=0;i<n;i++)A[q+i*st]=(L[Math.min(i+2*r+1,L.length-1)]-L[i])*w}}return A};
  const fine=blur(F,1),wide=blur(blur(Float32Array.from(fine),3),3),O=new Uint8Array(F.length*2);for(let i=0;i<F.length;i++){O[i*2]=fine[i]*255;O[i*2+1]=wide[i]*255}
  const t=new T.Data3DTexture(O,nx,ny,nz_);t.format=T.RGFormat;t.type=T.UnsignedByteType;t.minFilter=t.magFilter=T.LinearFilter;t.unpackAlignment=1;t.needsUpdate=true;return{uFld:{value:t},uFO:{value:V3(...o)},uFR:{value:V3(1/(nx*h),1/(ny*h),1/(nz_*h))}}}
/* shader text shared by guns and hands: reads the field, shades corners, lets the gun shadow itself and the hands */
const FIELD_GLSL=`uniform highp sampler3D uFld;uniform vec3 uFO,uFR;uniform vec4 uPalm[2];varying vec3 vGP,vGN,vGL;
vec2 fld(vec3 p){return texture(uFld,(p-uFO)*uFR).rg;}
float sunLeft(vec3 p,vec3 n,vec3 l){float s=1.,t=.0045;p+=n*.0035;for(int i=0;i<8;i++){s=min(s,1.-smoothstep(.30,.72,fld(p+l*t).r));t*=1.55;}return s;}
float palmAO(vec3 p){float a=1.;for(int i=0;i<2;i++)a*=1.-uPalm[i].w*(1.-smoothstep(.030,.072,distance(p,uPalm[i].xyz)));return a;}\n`;
const FIELD_VERT=s=>s.replace('#include <common>','#include <common>\nuniform vec3 uSunD;varying vec3 vGP,vGN,vGL;');
/* the eye adapts to what is close: a little more sky light on gun and hands than the bright snow would allow */
const HELD_FILL='reflectedLight.indirectDiffuse*=1.9;';
const FIELD_AO='reflectedLight.indirectDiffuse*=gAO;reflectedLight.indirectSpecular*=mix(gAO,1.,.15)*gAO;reflectedLight.directDiffuse*=mix(1.,gAO,.30);';
/** The gun material: metal, plastic and rubber in one, with worn edges and dirt in the corners. f: field from solidField. held_: drawn with the first-person lens */
function gunMat(f,held_,mark){const m=new T.MeshStandardMaterial({vertexColors:true});m.defines={...m.defines,SELFSH:'',...(f?{FIELD:''}:{}),...(held_?{VIEWMODEL:''}:{})};return patch(m,'gun'+(f?1:0)+(held_?1:0),s=>{Object.assign(s.uniforms,f||{});s.uniforms.uPalm=held_?PALM:PALM0;if(held_){s.uniforms.uMrk={value:mark.t};s.uniforms.uMk={value:mark.b}}
  s.vertexShader=FIELD_VERT(s.vertexShader).replace('varying vec3 vGP','attribute vec4 aG;varying vec4 vG;varying vec3 vGP').replace('#include <begin_vertex>','#include <begin_vertex>\nvG=aG;vGP=position;vGN=normal;vGL=transpose(mat3(modelMatrix))*uSunD;');
  s.fragmentShader=s.fragmentShader.replace('#include <fog_pars_fragment>','#include <fog_pars_fragment>\nvarying vec4 vG;uniform sampler2D uGr;\n'+(held_?'uniform sampler2D uMrk;uniform vec4 uMk;\n':'')+(f?FIELD_GLSL:'varying vec3 vGP,vGN,vGL;\n')).replace('#include <map_fragment>',`vec3 gN=normalize(vGN),w3=gN*gN;
#define TRI(m,s,o) (texture2D(m,vGP.zy*s+o)*w3.x+texture2D(m,vGP.zx*s+o)*w3.y+texture2D(m,vGP.xy*s+o)*w3.z)
    vec4 nL=vec4(TRI(uNz,4.,.0).r,TRI(uNz,6.,.37).r,TRI(uNz,9.,.61).r,1.),nM=vec4(TRI(uNz,19.,.13).r,TRI(uNz,27.,.71).r,0.,1.),nF=TRI(uGr,14.,.0);float gAO=1.,gSelf=1.,wear=0.,cav=0.;
#ifdef FIELD
    float edge=.5-fld(vGP).r;float occ=fld(vGP+gN*.0085).g;wear=smoothstep(.245,.33,edge+(nM.r-.5)*.30+(nL.g-.5)*.22)*vG.w;cav=smoothstep(.22,.55,occ);gAO=(1.-.86*smoothstep(.03,.60,occ))*palmAO(vGP);gSelf=sunLeft(vGP,gN,normalize(vGL));
#endif`).replace('#include <color_fragment>',`vec3 gc=vColor.rgb*vColor.rgb*(.80+.40*nL.r)*(.90+.20*nF.g);
    float line=smoothstep(.66,.74,texture2D(uNz,vec2(vGP.z*1.7+vGP.y*.9,(vGP.y+vGP.x-vGP.z*.05)*9.)).r)*smoothstep(.50,.62,nL.b)*vG.w*.22;wear=max(wear,line);
    gc=mix(gc,vec3(.080,.072,.060),(cav*.22+.05*nL.g)*(1.-vG.w*.4));gc=mix(gc,vec3(.33,.33,.325)*(.8+.4*nF.r),wear);
#ifdef VIEWMODEL
    {/* lettering etched into the left side */vec2 mk=(vGP.zy-uMk.xy)/uMk.zw;if(gN.x<-.8&&mk.x>0.&&mk.x<1.&&mk.y>0.&&mk.y<1.){float t=texture2D(uMrk,mk).r*smoothstep(.20,.52,nM.r+nL.g*.35);gc=mix(gc,vec3(.36,.365,.35),t*.62);}}
#endif
    diffuseColor.rgb=gc;`)
   .replace('#include <roughnessmap_fragment>','float roughnessFactor=clamp(mix(vG.y+(nL.b-.5)*.34+(nM.g-.5)*.10+cav*.2,.34+.2*nM.g,wear),.06,1.);').replace('#include <metalnessmap_fragment>','float metalnessFactor=mix(vG.x*(1.-cav*.4),.95,wear);')
   .replace('#include <normal_fragment_maps>','normal=normalize(normal+(nF.rgb-.5)*(.03+.30*vG.z)*(1.-wear*.6)*(1.-smoothstep(.6,2.5,length(vViewPosition)))+vec3(nM.r-.5,nM.g-.5,0.)*.03);').replace('#include <aomap_fragment>',FIELD_AO+(held_?HELD_FILL:''))})}
/* where the palms touch the gun, in its own space: x,y,z and how dark the contact is */
const PALM={value:[new T.Vector4(0,-9,0,0),new T.Vector4(0,-9,0,0)]},PALM0={value:[new T.Vector4(0,-9,0,0),new T.Vector4(0,-9,0,0)]};
/** Lettering for the side of a gun. box: z, y, width and height in metres */
function etching(box,draw){const c=document.createElement('canvas');c.width=1024;c.height=128;const x=c.getContext('2d');x.fillStyle='#000';x.fillRect(0,0,1024,128);x.fillStyle=x.strokeStyle='#fff';x.textBaseline='middle';const say=(t,X,Y,h,w=700,sp=2)=>{x.font=`${w} ${h}px "Barlow Condensed","Arial Narrow",sans-serif`;x.letterSpacing=sp+'px';x.fillText(t,X,Y);return X+x.measureText(t).width};draw(x,say);const t=new T.CanvasTexture(c);t.anisotropy=8;return{t,b:new T.Vector4(...box)}}
