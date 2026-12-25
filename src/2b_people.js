/* ---------- people: rigged models, motion capture, two-handed aiming, ragdolls ---------- */
await loading('Briefing the guards',.24);
/** Who wears what. body: model files to choose from. uni, kit, hat, boot: dye colours for uniform, vest, helmet, boots. mask: chance of a balaclava */
const OUTFIT={
  guard:{body:['trooper','gunner'],uni:'#5a5e61',kit:'#33363a',hat:'#404447',boot:'#2a2622',mask:.5},
  sniper:{body:['trooper'],uni:'#a9aaa2',kit:'#7d7c70',hat:'#b4b4ac',boot:'#4a443a',mask:1},
  royce:{body:['officer'],uni:'#1d2226',kit:'#16191c',hat:'#6e1f1a',boot:'#0f0d0b',mask:0,big:1.04},
  officer:{body:['officer'],uni:'#3b4038',kit:'#3b4038',hat:'#3b4038',boot:'#16130f',mask:0},
  heavy:{body:['gunner'],uni:'#2e3134',kit:'#1d1f21',hat:'#232527',boot:'#151413',mask:1,big:1.07},
  /* the men from the bunker under the landing pad: whoever was down there grabs a gun */
  snow:{body:['trooper','gunner'],uni:'#b4b8bd',kit:'#5d6266',hat:'#c2c6ca',boot:'#3a3630',mask:.8},
  night:{body:['gunner','trooper'],uni:'#1c2024',kit:'#111315',hat:'#17191c',boot:'#0e0d0c',mask:1},
  olive:{body:['trooper','gunner'],uni:'#514d3b',kit:'#2f2c23',hat:'#474333',boot:'#241f18',mask:.25},
  crew:{body:['sergeant'],uni:'#474a4e',kit:'#474a4e',hat:'#25272a',boot:'#1c1814',mask:0},
  staff:{body:['officer','sergeant'],uni:'#635b47',kit:'#635b47',hat:'#4a4436',boot:'#171410',mask:0},
  /* Whitaker brings his own body: 5m_ben.js */prisoner:{}};
/** Where hands and shoulder touch each gun, in the gun's own space (muzzle towards -z). g grip, f front hand, b butt */
const HOLD={kestrel:{g:[0,-.072,.112],f:[0,.004,-.25],b:[0,-.012,.362]},hammer:{g:[0,-.072,.112],f:[0,.004,-.24],b:[0,-.012,.362]},longbow:{g:[0,-.082,.15],f:[0,-.020,-.18],b:[0,-.030,.438]},wasp:{g:[0,-.066,.086]}};
/** Vector and rotation maths on plain arrays, and the solver that bends an arm or leg to reach a point. Shared by soldiers and the first-person hands. */
const RIG3=(()=>{
/* small vector and quaternion helpers on plain arrays */
const add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],mul=(a,k)=>[a[0]*k,a[1]*k,a[2]*k],dot3=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],crs=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],len=a=>Math.hypot(a[0],a[1],a[2]),nrm=a=>mul(a,1/(len(a)||1)),mix3=(a,b,k)=>[lerp(a[0],b[0],k),lerp(a[1],b[1],k),lerp(a[2],b[2],k)];
const qm=(a,b)=>[a[3]*b[0]+a[0]*b[3]+a[1]*b[2]-a[2]*b[1],a[3]*b[1]-a[0]*b[2]+a[1]*b[3]+a[2]*b[0],a[3]*b[2]+a[0]*b[1]-a[1]*b[0]+a[2]*b[3],a[3]*b[3]-a[0]*b[0]-a[1]*b[1]-a[2]*b[2]],qi=q=>[-q[0],-q[1],-q[2],q[3]];
const qv=(q,v)=>{const x=2*(q[1]*v[2]-q[2]*v[1]),y=2*(q[2]*v[0]-q[0]*v[2]),z=2*(q[0]*v[1]-q[1]*v[0]);return[v[0]+q[3]*x+q[1]*z-q[2]*y,v[1]+q[3]*y+q[2]*x-q[0]*z,v[2]+q[3]*z+q[0]*y-q[1]*x]};
const qa=(v,a)=>{const s=Math.sin(a/2);return[v[0]*s,v[1]*s,v[2]*s,Math.cos(a/2)]},RX=a=>[Math.sin(a/2),0,0,Math.cos(a/2)],RY=a=>[0,Math.sin(a/2),0,Math.cos(a/2)],RZ=a=>[0,0,Math.sin(a/2),Math.cos(a/2)];
const qn=q=>{const l=1/Math.hypot(q[0],q[1],q[2],q[3]);return[q[0]*l,q[1]*l,q[2]*l,q[3]*l]},ql=(a,b,k)=>{const s=a[0]*b[0]+a[1]*b[1]+a[2]*b[2]+a[3]*b[3]<0?-k:k,j=1-k;return qn([a[0]*j+b[0]*s,a[1]*j+b[1]*s,a[2]*j+b[2]*s,a[3]*j+b[3]*s])};
/** Rotation that turns unit vector a onto b by the shortest way. */
const turn=(a,b)=>{const d=dot3(a,b);if(d<-.9999)return qa(nrm(crs(a,Math.abs(a[0])<.8?[1,0,0]:[0,1,0])),Math.PI);const c=crs(a,b);return qn([c[0],c[1],c[2],1+d])};
/** Rotation whose x axis is x and whose z axis is as close to z as possible. */
const face=(x,z)=>{z=nrm(sub(z,mul(x,dot3(x,z))));const y=crs(z,x),m=[x,y,z],t=x[0]+y[1]+z[2];if(t>0){const s=Math.sqrt(t+1)*2;return[(y[2]-z[1])/s,(z[0]-x[2])/s,(x[1]-y[0])/s,s/4]}if(x[0]>y[1]&&x[0]>z[2]){const s=Math.sqrt(1+x[0]-y[1]-z[2])*2;return[s/4,(y[0]+x[1])/s,(z[0]+x[2])/s,(y[2]-z[1])/s]}if(y[1]>z[2]){const s=Math.sqrt(1+y[1]-x[0]-z[2])*2;return[(y[0]+x[1])/s,s/4,(z[1]+y[2])/s,(z[0]-x[2])/s]}const s=Math.sqrt(1+z[2]-x[0]-y[1])*2;void m;return[(z[0]+x[2])/s,(z[1]+y[2])/s,s/4,(x[1]-y[0])/s]};
/* two bones reaching for a point t, bending towards pole. hq: wanted hand rotation */
const reach=(W,X,L,F,t,pole,hq)=>{const[a,b,c]=L,S=X[a];let d=sub(t,S),l=len(d);const mx=(F.l1+F.l2)*.997;if(l>mx){d=mul(d,mx/l);l=mx}l=Math.max(l,.06);const e=mul(d,1/len(d)),x=(F.l1*F.l1-F.l2*F.l2+l*l)/(2*l),h=Math.sqrt(Math.max(F.l1*F.l1-x*x,0)),p=nrm(sub(pole,mul(e,dot3(pole,e)))),K=add(mul(e,x),mul(p,h)),u=nrm(K),f=nrm(sub(mul(e,l),K)),n=crs(p,e);
  W[a]=qm(face(u,n),F.u);W[b]=qm(face(f,n),F.f);X[b]=add(S,K);X[c]=add(S,mul(e,l));if(hq){/* share the wrist twist with the forearm */const q=qm(hq,qi(qm(W[b],F.h))),w=q[3]<0?-1:1,tw=2*Math.atan2(dot3(q,f)*w,q[3]*w);W[b]=qm(qa(f,clamp(tw,-1.9,1.9)*.55),W[b]);W[c]=hq}};
/* a limb's own frame: bone lengths and how its two bones sit relative to bone direction and hinge axis */
const frame3=(W,X,[a,c,e],n)=>{const u=nrm(sub(X[c],X[a])),f=nrm(sub(X[e],X[c]));n=n||nrm(crs(u,f));return{l1:len(sub(X[c],X[a])),l2:len(sub(X[e],X[c])),u:qm(qi(face(u,n)),W[a]),f:qm(qi(face(f,n)),W[c]),h:qm(qi(W[c]),W[e])}};
return{add,sub,mul,dot3,crs,len,nrm,mix3,qm,qi,qv,qa,RX,RY,RZ,qn,ql,turn,face,reach,frame3}})();
const Soldier=await(async()=>{
/* bones, parents first: 0 root 1 pelvis 2-4 spine 5 neck 6 head, 7 collar 8 arm 9 forearm 10 hand 11 thigh 12 calf 13 foot 14 toe on the left (+x), 15-22 the same on the right */
const PAR=[-1,0,1,2,3,4,5,5,7,8,9,2,11,12,13,5,15,16,17,2,19,20,21],NB=23,LIMB={al:[8,9,10],ar:[16,17,18],ll:[11,12,13],lr:[19,20,21]};
const{add,sub,mul,dot3,crs,len,nrm,mix3,qm,qi,qv,qa,RX,RY,RZ,qn,ql,turn,face,reach,frame3}=RIG3;
/* ---- models ---- */
modelTex=LITE?1024:0;const MODEL={};await Promise.all([...new Set(Object.values(OUTFIT).flatMap(o=>o.body||[]))].map(async n=>{const s=(await loadModel(`people/${n}.glb`)).scene;s.updateMatrixWorld(true);let sk;s.traverse(m=>{if(m.isSkinnedMesh&&m.name.startsWith('lod0'))sk=m});
  const b=sk.skeleton.bones,off=b.map(q=>q.position.toArray()),lq=b.map(q=>q.quaternion.toArray()),W=[],X=[];for(let i=0;i<NB;i++){const p=PAR[i];W[i]=p<0?lq[i]:qm(W[p],lq[i]);X[i]=p<0?off[i]:add(X[p],qv(W[p],off[i]))}
  const F={};for(const k in LIMB)F[k]=frame3(W,X,LIMB[k],k[0]=='l'?[1,0,0]:null);
  const mat=sk.material,D=b[0].matrixWorld.clone().multiply(sk.skeleton.boneInverses[0]);MODEL[n]={scene:s,off,lq,W,X,F,D,map:mat.map,nor:mat.normalMap}}));modelTex=LITE?1024:0;
/* one material per outfit: dyes the cloth, keeps the printed pattern as light and dark, can pull a balaclava over the face */
const CLOTHES={};function clothes(body,kind,mask){const k=body+kind+mask;if(CLOTHES[k])return CLOTHES[k];const o=OUTFIT[kind],M=MODEL[body],c=v=>({value:new T.Color(v)}),kit=body=='trooper'||body=='gunner',m=new T.MeshStandardMaterial({map:M.map,normalMap:M.nor,roughness:1,metalness:0});M.map.anisotropy=M.nor.anisotropy=4;
  return CLOTHES[k]=patch(m,'people',s=>{Object.assign(s.uniforms,{uUni:c(o.uni),uKit:c(o.kit),uHat:c(o.hat),uBoot:c(o.boot),uOpt:{value:new T.Vector4(kit?1:0,mask?1:0,.008/V3().setFromMatrixScale(M.D).x,0)},uBind:{value:M.D}});
   s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nuniform mat4 uBind;uniform vec4 uOpt;varying vec3 vB;varying float vHood;').replace('#include <begin_vertex>','#include <begin_vertex>\nvB=(uBind*vec4(position,1.)).xyz;{/* balaclava: a layer of cloth over the face, open at the eyes */float hr=uOpt.x>.5?step(.5,uv.x)*step(uv.x,.75)*step(.5,uv.y):step(.5,uv.x);vHood=uOpt.y*hr*smoothstep(1.44,1.46,vB.y)*step(abs(vB.x),.115);transformed+=normal*uOpt.z*vHood*(1.-smoothstep(.045,.02,abs(vB.y-1.700))*step(.05,vB.z));}');
   s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform vec3 uUni,uKit,uHat,uBoot;uniform vec4 uOpt;varying vec3 vB;varying float vHood;').replace('#include <map_fragment>',`vec4 px=texture2D(map,vMapUv);vec2 q=vMapUv;float cl=smoothstep(.62,.95,px.a),lt=smoothstep(.22,.42,px.a)*(1.-cl),sk=1.-smoothstep(.05,.3,px.a);/* leather is only on the feet: single dark dots of the printed pattern further up belong to the cloth */{float up=smoothstep(.34,.40,vB.y);cl=max(cl,lt*up);lt*=1.-up;}
     float gear=step(.5,q.x)*step(q.y,.5)*uOpt.x,hatR=step(.75,q.x)*step(.5,q.y)*uOpt.x,headR=uOpt.x>.5?step(.5,q.x)*step(q.x,.75)*step(.5,q.y):step(.5,q.x),lum=dot(px.rgb,vec3(.3,.6,.1));
     vec3 dye=mix(mix(uUni,uKit,gear),uHat,hatR);vec3 col=mix(px.rgb,dye*(.42+.58*clamp(lum/.19,0.,2.6)),cl*(headR>.5&&uOpt.x>.5?0.:1.));col=mix(col,uBoot*clamp(lum/.32,.35,1.7),lt);float rgh=mix(mix(.90,.62,lt),.52,sk);
     /* bare forearms get a thermal sleeve; it is winter */float arm=sk*(1.-headR)*step(q.x,.5)*uOpt.x;col=mix(col,uKit*(.55+.8*lum),arm);rgh=mix(rgh,.95,arm);
     float eyes=(1.-smoothstep(.017,.021,abs(vB.y-1.7015)+.10*max(abs(vB.x)-.055,0.)))*step(.04,vB.z),hood=step(.5,vHood)*(1.-eyes);float rib=.5+.5*sin(atan(vB.x,vB.z)*150.),row=.5+.5*sin(vB.y*1500.);col=mix(col,vec3(.040,.043,.046)*(.55+.45*rib)*(.75+.25*row)*(.8+.5*texture2D(uNz,vB.xy*3.).r),hood);rgh=mix(rgh,.97,hood);
     float mud=smoothstep(.42,.02,vB.y)*(.35+.65*texture2D(uNz,vB.xy*vec2(1.3,.9)+vB.z).r);col=mix(col,vec3(.085,.066,.048),mud*.55);diffuseColor.rgb=col;`).replace('#include <roughnessmap_fragment>','float roughnessFactor=rgh;').replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\nnormal=normalize(mix(normal,nonPerturbedNormal,hood*.92));')})}
/* ---- motion capture ---- */
const MO=fileJSON('people/motion.json'),raw=new Int16Array(Uint8Array.from(atob(MO.data),c=>c.charCodeAt(0)).buffer),CLIP={};for(const k in MO.clips){const c=MO.clips[k],f=[];for(let i=0;i<c.n;i++){const r=[];for(let b=0;b<NB;b++){const o=c.at/2+(i*NB+b)*4;r.push(qn([raw[o],raw[o+1],raw[o+2],raw[o+3]]))}f.push(r)}CLIP[k]={f,n:c.n,d:c.d,h:c.h,go:c.go,v:c.go/c.d,at:0}}
/** Pose p (0-1) of a clip. swing plays it there and back, which hides the seam of clips that do not loop. */
const pose=(c,p,swing)=>{let x=swing?(1-Math.abs(((p%1+1)%1)*2-1))*(c.n-1):(((p+c.at)%1+1)%1)*c.n;const i=Math.min(Math.floor(x),c.n-1),j=swing?Math.min(i+1,c.n-1):(i+1)%c.n,k=x-i;return{q:c.f[i].map((a,b)=>ql(a,c.f[j][b],k)),h:lerp(c.h[i],c.h[j],k)}};
const blend=(A,B,k)=>k<=.001?A:k>=.999?B:{q:A.q.map((a,i)=>ql(a,B.q[i],k)),h:lerp(A.h,B.h,k)};
/* line the walks up so that 0 is always the left foot reaching forward */
const GAIT=['stroll','walk','walkfast','jog','run'].map(k=>CLIP[k]);for(const c of[...GAIT,CLIP.hurt,CLIP.limp]){const M=MODEL.trooper;let best=-9;for(let i=0;i<c.n;i++){const W=[],X=[];for(const b of[0,1,2,11,12,13,19,20,21]){const p=PAR[b];W[b]=p<0?c.f[i][b]:qm(W[p],c.f[i][b]);X[b]=p<0?[0,0,0]:add(X[p],qv(W[p],M.off[b]))}const z=X[13][2]-X[21][2];if(z>best){best=z;c.at=i/c.n}}}
/* hands: finger direction and palm direction in the rest pose, then on a gun whose muzzle points to +z */
const HA={l:{f:nrm([.058,-.069,.030]),n:nrm([-.776,-.629,.054])},r:{f:nrm([-.058,-.069,.030]),n:nrm([.776,-.629,.054])}},handOn=(s,f,n)=>{f=nrm(f);n=nrm(sub(n,mul(f,dot3(f,n))));const q=qm(qm(face(f,n),qi(face(HA[s].f,HA[s].n))),MODEL.trooper.W[s=='l'?10:18]);return{q,o:add(mul(f,.084),mul(n,.034))}};
const GRIP={r:handOn('r',[.10,-.22,.97],[1,.06,0]),lf:handOn('l',[-.72,-.24,.65],[-.30,.95,0]),lp:handOn('l',[-.12,-.20,.97],[-1,0,-.1]),/* on his own ribs */rib:handOn('l',[-1,.10,-.28],[.28,-.05,-1])};
/* ragdoll: 15 points joined by sticks */
const DOLL=[0,5,6,8,9,10,16,17,18,11,12,13,19,20,21],STICK=[[0,1,1],[1,2,1],[3,6,1],[1,3,1],[1,6,1],[2,3,.35],[2,6,.35],[9,12,1],[0,9,1],[0,12,1],[9,3,.5],[12,6,.5],[9,6,.35],[12,3,.35],[3,4,1],[4,5,1],[6,7,1],[7,8,1],[9,10,1],[10,11,1],[12,13,1],[13,14,1]];
const UP=[0,1,0];
return class Soldier{
  /** rig: a body of his own, {root, bones}, for somebody whose face is known */
  constructor(kind,gun,rig){const o=OUTFIT[kind],body=rig?'trooper':pick(o.body),M=this.M=MODEL[body];this.kind=kind;this.root=rig?rig.root:new T.Group();this.size=rig?1:(o.big||1)*(.97+Math.random()*.05);this.root.scale.setScalar(this.size);this.lod=[];if(rig)this.bones=rig.bones;else{const fig=LIB.cloneRig(M.scene),mat=clothes(body,kind,Math.random()<o.mask);
    fig.traverse(m=>{if(!m.isSkinnedMesh)return;m.material=mat;m.castShadow=m.receiveShadow=true;m.boundingSphere=new T.Sphere(V3(0,.95,0),1.5);m.visible=false;this.lod[+m.name[3]]=m});this.lod[1].visible=true;this.bones=this.lod[0].skeleton.bones;for(const b of this.bones)b.matrixAutoUpdate=true;this.root.add(fig)}
    this.gunGrp=new T.Group();this.root.add(this.gunGrp);this.gunName=gun;if(gun){this.gun=new T.Mesh(GUNGEO[gun],GUNM);this.gun.rotation.y=Math.PI;this.gun.castShadow=true;this.gunGrp.add(this.gun);this.H=HOLD[gun]}
    this.ph=Math.random();this.t=Math.random()*60;this.aim=this.cr=this.mv=this.dead=this.pitch=this.kick=this.sit=this.look=this.lookS=this.hipY=this.flinch=this.slump=this.hitch=0;this.idle=pick(['idle','look','nervous','idle']);this.sp=0;this.old=null;this.W=M.W.map(q=>q);this.X=M.X.map(q=>q);this.flin=[0,0]}
  /** Chooses the detail level from the distance to the camera. */
  detail(d){const k=LITE?(d<12?1:2):d<11?0:d<34?1:2;if(k!==this.lk){this.lk=k;this.lod.forEach((m,i)=>m.visible=i==k)}}
  update(dt,sp,aim,crouch){this.t+=dt;const r=this.root,rp=r.position;if(cam)this.detail(Math.hypot(rp.x-cam.position.x,rp.z-cam.position.z)*(cam.fov<40?.35:1));if(this.dead)return this.fall(dt);
    const M=this.M,ease=k=>Math.min(1,dt*k);this.aim+=(aim-this.aim)*ease(9);this.cr+=(crouch-this.cr)*ease(7);this.sp+=(sp-this.sp)*ease(10);this.kick*=Math.exp(-dt*14);this.lookS+=(this.look-this.lookS)*ease(5);this.flin[0]*=Math.exp(-dt*7);this.flin[1]*=Math.exp(-dt*7);
    const A=this.aim,C=this.cr,s=this.sp,rifle=this.H&&this.H.b,go=sst(.05,.6,s);
    /* which way the feet really travel compared with where the body faces: turn the hips there, or walk backwards */
    let want=0;if(this.old&&s>.15){const dx=rp.x-this.old[0],dz=rp.z-this.old[1];if(dx*dx+dz*dz>1e-7){let a=Math.atan2(dx,dz)-r.rotation.y;a=Math.atan2(Math.sin(a),Math.cos(a));if(Math.abs(a)>(this.back?1.35:1.85)){this.back=true;a=Math.atan2(Math.sin(a+Math.PI),Math.cos(a+Math.PI))}else this.back=false;want=clamp(a,-1.15,1.15)}}this.old=[rp.x,rp.z];
    const chest=A*(rifle?-.52:-.06);this.hipY+=(lerp(chest*.95,want,go)-this.hipY)*ease(8);const hipY=this.hipY;
    /* legs: blend neighbouring walks by speed */
    let P=null;if(this.sit>.5)P=pose(CLIP.sit,this.t/10,true);else{P=pose(CLIP[A>.4||C>.4?'idle':this.idle],this.t/CLIP[this.idle].d/2,true);this.hitch*=1-ease(6);if(s>.03){let i=0;while(i<GAIT.length-2&&s>GAIT[i+1].v)i++;const c=GAIT[i],g=GAIT[i+1],k=clamp((s-c.v)/(g.v-c.v),0,1),on=(ph,l)=>ph+(this.back?-1:1)*dt*Math.max(s,.35)/l*(1+.25*C);this.ph=on(this.ph,lerp(c.go,g.go,k)*Math.max(1,Math.sqrt(s/g.v)));let ph=this.ph;
      /* somebody who is hurt: slow steps as they were recorded; faster ones with a hitch whenever the right foot has to carry him, and a short stay on it; and a run that hurts */const H=this.limp?this.hob||={k:[1,0,0],l:0,r:0}:null;if(H){const w=s<1.05?0:s<3.2?1:2,b=(ph-.75)*6.2832;H.k=H.k.map((v,j)=>v+((j==w)-v)*ease(6));H.l=on(H.l,CLIP.limp.go*Math.max(1,Math.sqrt(s/CLIP.limp.v)));H.r=on(H.r,CLIP.hurt.go*Math.max(1,Math.sqrt(s/CLIP.hurt.v)));this.hitch=(.5+.5*Math.cos(b))**2*H.k[1]*go;ph+=.05*Math.sin(b)*H.k[1]}
      let Q=blend(pose(c,ph),pose(g,ph),k);if(H){Q=blend(Q,pose(CLIP.limp,H.l),H.k[0]/(H.k[0]+H.k[1]+1e-6));Q=blend(Q,pose(CLIP.hurt,H.r),H.k[2])}P=blend(P,Q,go)}}
    const W=[],X=[],Q=P.q,Off=M.off,drop=this.sit>.5?0:.37*C+.045*this.hitch,br=Math.sin(this.t*1.5)*.004,F=M.F;
    const fk=(i,p=PAR[i],w=W[p],x=X[p])=>{W[i]=qm(w,Q[i]);X[i]=add(x,qv(w,Off[i]))};
    W[0]=qm(RY(hipY),Q[0]);X[0]=[0,P.h,0];fk(1);fk(2);const W2=W[2],X2=X[2];/* thighs hang off the untwisted spine */for(const b of[11,12,13,14,19,20,21,22]){const p=PAR[b];fk(b,p,p==2?W2:W[p],p==2?X2:X[p])}
    /* spine: undo the hip turn, blade the shoulders behind the rifle, lean, follow the target up and down */
    const pitch=this.pitch*A,twist=chest-hipY,lean=(.10*A*(rifle?1:.4)+.34*C*(.5+.5*go)+this.flin[0]-this.kick*.03+(this.limp?.08*(1-A)+.10*this.hitch:0))*(this.sit>.5?0:1)+.17*this.slump,step1=qm(RY(twist/3),qm(RX(lean/3-pitch*.16),RZ((this.flin[1]-.12*this.hitch)/3)));
    W[2]=qm(step1,W2);for(const i of[3,4]){fk(i);W[i]=qm(step1,W[i])}fk(5);const W5=W[5],X5=X[5];
    /* head keeps looking ahead (or where told), and dips to the stock when aiming a rifle */
    const hy=(this.lookS*(1-A)-chest)*.5,hp=-pitch*.24-lean*.45+(rifle?.10*A:0)+.62*this.slump,hs=qm(RY(hy),RX(hp));W[5]=qm(hs,W5);fk(6);W[6]=qm(qm(hs,RZ(rifle?-.10*A:0)),W[6]);
    fk(7,5,W5,X5);fk(15,5,W5,X5);
    /* crouch and stance: lower the hips, keep the feet where they were */
    if(drop>.002){const st=C*(1-go),fl=X[13],fr=X[21],fy=[Math.sin(hipY),0,Math.cos(hipY)],sx=[fy[2],0,-fy[0]];const tl=add(add(fl,mul(fy,.17*st)),mul(sx,.05*st)),tr=add(add(fr,mul(fy,-.24*st)),mul(sx,-.03*st));tr[1]+=.07*st;for(let i=0;i<=10;i++)if(X[i])X[i]=[X[i][0],X[i][1]-drop,X[i][2]];X5[1]-=X5===X[5]?0:drop;for(const i of[15])X[i]=[X[i][0],X[i][1]-drop,X[i][2]];X[11]=[X[11][0],X[11][1]-drop,X[11][2]];X[19]=[X[19][0],X[19][1]-drop,X[19][2]];
      const wl=W[13],wr=qm(qa(sx,.75*st),W[21]);reach(W,X,LIMB.ll,F.ll,tl,add(fy,mul(sx,.25)),wl);reach(W,X,LIMB.lr,F.lr,tr,add(fy,mul(sx,-.30)),wr);fk(14);fk(22)}
    const S1=qv(W[7],Off[8]),S2=qv(W[15],Off[16]);X[8]=add(X[7],S1);X[16]=add(X[15],S2);
    /* the gun, then both hands on it */
    if(this.gun){const H=this.H,cy=chest+(1-A)*(twist+hipY)*.5,run=sst(2.2,3.6,s)*(1-A),nk=[X[4][0]*.3+X5[0]*.7,X5[1],X[4][2]*.3+X5[2]*.7],kk=this.kick;let ga,oa,gl,ol;
      if(rifle){const pocket=add(mix3(X[16],nk,.30),[Math.sin(chest)*.095,.012,Math.cos(chest)*.095]);ga=qm(qm(RX(-pitch-kk*.035),RY(0)),RZ(.03));oa=sub(pocket,qv(ga,[0,H.b[1],-H.b[2]]));oa=add(oa,qv(ga,[0,0,-kk*.022]));
        const wob=Math.sin(this.ph*6.283*2)*.012*go,gy=lerp(.80,1.05,run),gd=lerp(.60,-.45,run);gl=qm(qm(RY(cy+gy+hipY*.2),RX(gd+C*.1)),RZ(lerp(-.12,.25,run)));ol=add(add(nk,qv(RY(cy),[lerp(-.055,.02,run),lerp(-.315,-.285,run)+wob,lerp(.215,.255,run)])),[0,br,0])}
      else{ga=RX(-pitch-kk*.10);oa=add(add(nk,[.0-.035,-.045+pitch*.02,.47-Math.abs(pitch)*.05]),[0,Math.sin(pitch)*.40,-kk*.03]);if(this.limp){/* in one hand, beside his leg */const sw=Math.sin(this.ph*6.283)*.05*go;gl=qm(RY(cy+.10),RX(1.32-sw*3));ol=add(nk,qv(RY(cy),[-.255,-.585+br,.085+sw]))}else{gl=qm(RY(cy+.18),RX(1.0));ol=add(nk,qv(RY(cy),[-.015,-.40+br,.24]))}}
      const q=ql(gl,ga,A),o=mix3(ol,oa,A),gp=this.gunGrp;gp.position.set(...o);gp.quaternion.set(...q);const at=(p,g)=>sub(add(o,qv(q,[-p[0],p[1],-p[2]])),qv(q,g.o));
      reach(W,X,LIMB.ar,F.ar,at(H.g,GRIP.r),[-.75,-1,-.25],qm(q,GRIP.r.q));if(rifle)reach(W,X,LIMB.al,F.al,at(H.f,GRIP.lf),[.55,-1,.05],qm(q,GRIP.lf.q));else{let p=at([.012,H.g[1]-.012,H.g[2]-.012],GRIP.lp),h=qm(q,GRIP.lp.q),el=[.8,-1,-.1];/* the other hand holds his ribs while it is not needed */if(this.limp&&A<.995){const d=qm(W[4],qi(M.W[4])),k=A*A*(3-2*A);p=mix3(add(X[4],qv(d,[.055,-.170,this.rib||.215])),p,k);h=ql(qm(d,GRIP.rib.q),h,k);el=mix3(qv(d,[1,-.55,.10]),el,k)}reach(W,X,LIMB.al,F.al,p,el,h)}}
    else if(this.tied){const b=X[1],z=qv(W[1],[0,0,1]);void z;for(const[k,sg]of[['ar',-1],['al',1]])reach(W,X,LIMB[k],F[k],[b[0]+sg*.05,b[1]+.13,b[2]-.21],[sg*1,-.2,-.9],null),fk(LIMB[k][2])}
    else for(const i of[8,9,10,16,17,18]){fk(i)}
    this.W=W;this.X=X;this.write()}
  /** Hands the finished pose to the bones. */
  write(){const W=this.W,X=this.X,B=this.bones;for(let i=0;i<NB;i++){const p=PAR[i],b=B[i];if(p<0){b.quaternion.set(...W[0]);b.position.set(...X[0])}else{const q=qi(W[p]);b.quaternion.set(...qm(q,W[i]));b.position.set(...qv(q,sub(X[i],X[p])))}}}
  /** Where a joint is in the world, as [x,y,z]. */
  joint(i){const r=this.root,a=r.rotation.y,c=Math.cos(a),s=Math.sin(a),p=this.X[i],k=this.size,o=r.position;return[o.x+(p[0]*c+p[2]*s)*k,o.y+p[1]*k,o.z+(p[2]*c-p[0]*s)*k]}
  /** A bullet that does not kill: the body jerks away from it. dir is a world direction. */
  hurt(dir){const a=Math.atan2(dir.x,dir.z)-this.root.rotation.y;this.flin[0]=clamp(this.flin[0]+Math.cos(a)*.34,-.5,.5);this.flin[1]=clamp(this.flin[1]-Math.sin(a)*.34,-.5,.5);this.kick=1}
  /** Turns the body into a ragdoll. dir: world direction of the blow, head: hit in the head, force: 1 for a bullet, more for explosions. */
  kill(dir,head=false,force=1){if(this.dead)return;this.dead=.001;const r=this.root,y=r.rotation.y,q=RY(y),s=this.size,o=r.position.toArray(),v=mul(qv(RY(y+this.hipY),[0,0,this.back?-1:1]),this.sp*.8),d=[dir.x,dir.y,dir.z],w=(i,k)=>k*(.8+Math.random()*.4);this.oq=q;this.oo=o;
    const push={0:1.0,1:head?1.6:2.5,2:head?4.6:1.2,3:head?1.2:2.2,6:head?1.2:2.2,4:1,5:1,7:1,8:1,9:.6,12:.6,10:0,13:0,11:0,14:0},fw=qv(q,[0,0,1]);
    this.pt=DOLL.map((b,i)=>{const p=add(o,mul(qv(q,this.X[b]),s)),k=w(i,push[i]*force*.95),a=[v[0]+d[0]*k,v[1]+d[1]*k*.6+(force>1.5?force*.9:0),v[2]+d[2]*k];if(i==10||i==13){const b_=.9*(.5+Math.random());a[0]+=fw[0]*b_;a[2]+=fw[2]*b_}return{p,o:sub(p,mul(a,1/60))}});
    this.st=STICK.map(([a,b,k])=>[a,b,len(sub(this.pt[a].p,this.pt[b].p)),k]);this.box=COL.filter(b=>!b.off&&!b.see&&!b.steps&&b.x1>o[0]-2.6&&b.x0<o[0]+2.6&&b.z1>o[2]-2.6&&b.z0<o[2]+2.6&&b.y1>o[1]-.6&&b.y0<o[1]+2.4);
    this.W0=this.W.map(q=>q);const X=this.X,D=(a,b)=>nrm(sub(X[b],X[a]));this.f0=face(D(19,11),crs(D(19,11),D(0,5)));this.c0=face(D(16,8),crs(D(16,8),D(0,5)));this.dir={};for(const k in LIMB){const[a,b,c]=LIMB[k];this.dir[a]=D(a,b);this.dir[b]=D(b,c)}this.hd=D(5,6);this.acc=0;this.still=0;
    if(this.gun){const g=this.gunGrp;this.gv=[(Math.random()-.5)*1.2,.6+Math.random()*.6,.6+Math.random()*.5];const f=new T.Vector3(0,0,1).applyQuaternion(g.quaternion);this.gq=new T.Quaternion().setFromEuler(new T.Euler(0,Math.atan2(f.x,f.z)+(Math.random()-.5)*1.5,Math.PI/2*.96,'YXZ'))}}
  fall(dt){if(this.dead>=1)return;const T_=this.pt;this.acc=Math.min(this.acc+dt,.07);let moved=0;while(this.acc>=1/60){this.acc-=1/60;this.age=(this.age||0)+1/60;
      for(const a of T_){const p=a.p,o=a.o,n=[p[0]+(p[0]-o[0])*.986,p[1]+(p[1]-o[1])*.99-9.8/3600,p[2]+(p[2]-o[2])*.986];moved=Math.max(moved,Math.abs(n[0]-p[0])+Math.abs(n[1]-p[1])+Math.abs(n[2]-p[2]));a.o=p;a.p=n}
      for(let it=0;it<9;it++){for(const[a,b,l,k]of this.st){const A=T_[a].p,B=T_[b].p,x=B[0]-A[0],y=B[1]-A[1],z=B[2]-A[2],d=Math.sqrt(x*x+y*y+z*z)||1e-6,f=(d-l)/d*.5*k;A[0]+=x*f;A[1]+=y*f;A[2]+=z*f;B[0]-=x*f;B[1]-=y*f;B[2]-=z*f}
        /* knees and elbows bend one way only, and never fold flat */
        const far=(a,b,m)=>{const A=T_[a].p,B=T_[b].p,d=sub(B,A),l=len(d);if(l<m){const f=mul(d,(m-l)/(l||1)*.5);T_[a].p=sub(A,f);T_[b].p=add(B,f)}};far(9,11,.44);far(12,14,.44);far(3,5,.22);far(6,8,.22);far(2,0,.50);
        const lat=sub(T_[9].p,T_[12].p),front=nrm(crs(lat,sub(T_[1].p,T_[0].p)));for(const[h,k,f]of[[9,10,11],[12,13,14]]){const m=mul(add(T_[h].p,T_[f].p),.5),e=dot3(sub(T_[k].p,m),front);if(e<.02)T_[k].p=add(T_[k].p,mul(front,(.02-e)*.6))}
        if(it%3==2)for(let i=0;i<15;i++){const a=T_[i],p=a.p,R=i==2?.10:i<2?.12:i==11||i==14?.07:.06;for(const b of this.box){if(p[0]>b.x0-R&&p[0]<b.x1+R&&p[1]>b.y0-R&&p[1]<b.y1+R&&p[2]>b.z0-R&&p[2]<b.z1+R){const e=[p[0]-b.x0+R,b.x1+R-p[0],p[1]-b.y0+R,b.y1+R-p[1],p[2]-b.z0+R,b.z1+R-p[2]],m=Math.min(...e),j=e.indexOf(m);p[j>>1]+=j&1?m:-m;if(j==3){a.o[0]=lerp(a.o[0],p[0],.4);a.o[2]=lerp(a.o[2],p[2],.4);/* lifted onto it, not thrown up */a.o[1]=Math.max(a.o[1],p[1]-.002)}}}/* after the walls, or beside a hatch the ground above would pull them up */const g=terr(p[0],p[2])+(this.floor||0)+R;if(p[1]<g){p[1]=g;a.o[0]=lerp(a.o[0],p[0],.38);a.o[2]=lerp(a.o[2],p[2],.38);a.o[1]=Math.max(a.o[1],g-.002)}}}}
    this.still=moved<.0025?this.still+1:0;if(this.still>16||this.age>4.5)this.dead=1;
    /* points back to bones */const iq=qi(this.oq),X=[],W=[],pt=DOLL.reduce((m,b,i)=>(m[b]=mul(qv(iq,sub(T_[i].p,this.oo)),1/this.size),m),{}),D=(a,b)=>nrm(sub(pt[b],pt[a])),lat=D(19,11),up=D(0,5),dp=qm(face(lat,crs(lat,up)),qi(this.f0)),lc=D(16,8),dc=qm(face(lc,crs(lc,up)),qi(this.c0)),Off=this.M.off,W0=this.W0;
    const put=(i,d)=>{W[i]=qm(d,W0[i]);const p=PAR[i];X[i]=p<0?pt[0]:add(X[p],qv(W[p],this.lo[i]))};if(!this.lo)this.lo=this.X.map((x,i)=>PAR[i]<0?x:qv(qi(this.W[PAR[i]]),sub(x,this.X[PAR[i]])));void Off;
    put(0,dp);put(1,dp);put(2,ql(dp,dc,.3));put(3,ql(dp,dc,.65));put(4,dc);put(5,dc);const hd=qv(dc,this.hd),hn=D(5,6),hs=ql([0,0,0,1],turn(hd,hn),.8);put(6,qm(hs,dc));put(7,dc);put(15,dc);
    for(const k in LIMB){const[a,b,c]=LIMB[k];for(const[i,j]of[[a,b],[b,c]]){const n=D(i,j),q=turn(this.dir[i],n);this.dir[i]=n;W0[i]=qm(q,W0[i]);W[i]=W0[i]}X[a]=add(X[PAR[a]],qv(W[PAR[a]],this.lo[a]));X[b]=add(X[a],qv(W[a],this.lo[b]));const h=qm(qi(this.W[b]),this.W[c]);X[c]=add(X[b],qv(W[b],this.lo[c]));W[c]=qm(W[b],h);if(c==13||c==21){const t=c+1;W[t]=qm(W[c],qm(qi(this.W[c]),this.W[t]));X[t]=add(X[c],qv(W[c],this.lo[t]))}}
    this.W=W;this.X=X;this.write();
    if(this.gun&&this.gv){const g=this.gunGrp,v=this.gv;v[1]-=9.8*dt;g.position.x+=v[0]*dt;g.position.y+=v[1]*dt;g.position.z+=v[2]*dt;g.quaternion.slerp(this.gq,Math.min(1,dt*7));if(g.position.y<.035){g.position.y=.035;v[1]*=-.22;v[0]*=.5;v[2]*=.5;if(Math.abs(v[1])<.25&&this.age>.8){g.quaternion.copy(this.gq);this.gv=null}}}}
}})();
