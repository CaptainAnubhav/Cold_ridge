/* ---------- Sergeant Ben Whitaker in the base: the man from the films, with his own face ---------- */
await loading('Looking for the sergeant',.97);
/** take() brings him: tied to a chair, or on his feet with a pistol. free() cuts him loose, say() moves his lips, step() finishes every step of his body: hands, eyes, face. leave() takes him away. The body itself is moved by Soldier, like that of a guard. */
const BEN=await(async()=>{
const{HARD,PAIN,TIRED}=FILM,JOINT=['Bip01','Pelvis','Spine','Spine1','Spine2','Neck','Head',...['L','R'].flatMap(s=>['Clavicle','UpperArm','Forearm','Hand','Thigh','Calf','Foot','Toe0'].map(n=>s+'_'+n))];
modelTex=LITE?512:0;const[head,...wear]=await Promise.all(['ben_head','ben_rags','ward_war'].map(n=>loadModel('cast/'+n+'.glb',true)));modelTex=LITE?1024:0;
const bodies=[],you=()=>V3(cam.position.x,cam.position.y-.05,cam.position.z);let a=null,s=null,t=0,tied=false,at='',ropes=null,wetT=0,pain=0;
/** w: 0 in rags, as they left him, 1 in a jacket that lay in the truck. Each is made once */
function body(w){if(bodies[w])return bodies[w];const B=FILM.BEN,q=new FILM.Actor('Whitaker',head,wear[w],{animations:[]},new FILM.Role(),{soot:w?.5:B.soot,hurt:w?B.face:B.hurt,hide:w?['helmet','equipment','pistol']:[]});/* the light of the base falls on him, not that of a film set */for(const m of q.own){delete m.defines.STAGE;m.needsUpdate=true}
 q.root.traverse(o=>{if(o.isSkinnedMesh){o.frustumCulled=true;o.boundingSphere=new T.Sphere(V3(0,.95,0),1.5)}});return bodies[w]=q}
function look(k,p,o){if(k==at)return;at=k;const L=a.s.looks;L.push({t,p,d:.55,h:.72,...o});if(L.length>3)L.shift()}
function mood(m,d=.8){const L=a.s.moods;if(L.at(-1)?.m0==m)return;L.push({t,m:FILM.BEN.sore(m),m0:m,d});if(L.length>3)L.shift()}
function take(sits){leave();a=body(BASE.ally?.[2]?1:0);a.root.remove(...a.root.children.filter(o=>o.userData.gun));s=new Soldier('prisoner','wasp',{root:a.root,bones:JOINT.map(n=>a.b[n])});s.gunGrp.userData.gun=true;s.idle='idle';s.limp=1;/* how far his own hand is from his back when he holds his ribs: the jacket is thicker */s.rib=a==bodies[1]?.245:.215;t=0;at='';pain=0;Object.assign(a.s,{looks:[],moods:[],nods:[],talk:[],hands:{L:[],R:[]}});a.wet.value=0;look('none',null,{h:0});mood(TIRED);
 tied=sits;if(sits){s.sit=1;s.slump=1;s.own=s.gun;s.gun=null;s.gunGrp.visible=false;FILM.BEN.tie(a.s,-2,-1.9);if(!ropes){ropes=new T.Mesh(asSurf(merge([...FILM.BEN.rope(1),...FILM.BEN.rope(-1)]),'cloth',[1,1,1],{dirty:.5,snow:0,m:.35}),SURFM);ropes.castShadow=ropes.receiveShadow=true}ropes.position.set(BASE.ally[0],.06,BASE.ally[1]);scene.add(ropes)}
 a.root.visible=true;scene.add(a.root);return s}
function free(){if(!tied)return;tied=false;s.sit=s.slump=0;s.gun=s.own;s.gunGrp.visible=true;a.s.hands={L:[],R:[]};scene.remove(ropes)}
function leave(){if(!a)return;scene.remove(a.root);if(ropes)scene.remove(ropes);a=s=null}
/** He says a line of the story. lead: seconds until it is heard */
function say(id,lead=0){const L=FILM.LIPS[id];if(a&&L)a.s.talk=[{id,t:t+lead,d:L.d}]}
function step(dt,foe){if(!a||!a.root.visible)return;t+=dt;pain-=dt;const r=a.root,d=r.position.distanceTo(cam.position);
 /* rain, wherever there is no roof */if((wetT-=dt)<0){wetT=.5;const p=r.position,wet=GU.uRain.value>.1&&!W.solids.some(q=>p.x>q.x0&&p.x<q.x1&&p.z>q.z0&&p.z<q.z1);a.wet.value=clamp(a.wet.value+(wet?.02:-.004),0,.85)}
 if(d>38)return;r.updateMatrixWorld(true);a.see();const near=d<6.5&&Math.abs(cam.position.y-a.eye.y)<1.4,speaks=a.s.talk[0]&&t<a.s.talk[0].t+a.s.talk[0].d;
 if(s.dead){look('none',null,{h:0});mood(FILM.SHUT,.3)}
 else if(tied){/* he hears somebody, and it takes him a while to lift his head */const here=near&&los(a.eye.clone(),you());look(here?'you':'none',here?you:null,here?{h:.80,d:1.6}:{h:0,d:1.8});mood(here?HARD:TIRED,1);s.slump+=((here?.40:1)-s.slump)*Math.min(1,dt*1.4);a.stretch(t)}
 else if(foe){look('foe',()=>V3(foe.pos.x,foe.pos.y+1.4,foe.pos.z),{h:.8,d:.25});mood(HARD,.3)}
 else{const m=near&&s.sp<.4||speaks&&d<9;look(m?'you':'none',m?you:null,m?{h:.75}:{h:0,d:.7});mood(pain>0?PAIN:HARD,.3)}
 a.gaze(t,(p,t,q)=>typeof p=='function'?p(t,q):p);if(tied)a.reachFor(t);else{const k=s.gun?sst(.2,.9,s.aim):0;a.grip('R',[.55,1.25,.6],1);a.grip('L',[lerp(.22,1.0,k),lerp(.30,1.15,k),lerp(.25,.5,k)],1)}a.mien(t)}
return{take,free,leave,say,step,/** He was hit. */ouch(){pain=1.6;s?.hurt(V3(Math.random()-.5,0,Math.random()-.5))},get actor(){return a},get soldier(){return s},get tied(){return tied}}
})();
