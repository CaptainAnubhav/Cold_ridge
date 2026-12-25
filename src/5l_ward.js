/* ---------- Jack Ward on the title screen: the man from the film, standing in front of the base ---------- */
/** enter() brings him in, leave() takes him and his pictures away again, step() moves him. */
const TWARD=(()=>{
let a=null,gun=null,hold=null,job=null,run=0;const ROUND=27,LONG=1800;
/** Where he stands: x, z, and which way he faces. Tall screens have less room beside the words. */
const spot=()=>innerWidth>innerHeight?[-5.50,103.72,-1.92]:[-6.22,103.35,-1.95];
function enter(){if(a||job)return job;return job=(async me=>{FILM.hurry=true;const[h,w,m]=await Promise.all(['ward_head','ward_ops','moves_m'].map(FILM.file));if(me!=run)return;const R=new FILM.Role();R.clip(0,'stand',{loop:true,place:spot});R.lean(0,.02,.1);R.mood(0,FILM.HARD);
  /* he watches the base, the tower, the gate, and now and then who is watching him */const you=()=>cam.position,WOODS=[-40,4.5,95],TOWER=[-30,6,74],GATE=[-14,2.4,69];for(let t=0;t<LONG;t+=ROUND){R.look(t,WOODS,{d:1.1,h:.85});R.look(t+8.5,TOWER,{d:.9,h:.8});R.look(t+13,GATE,{d:1.2,h:.8});R.look(t+18.5,you,{d:.8,h:.9});R.look(t+23.5,WOODS,{d:1.0,h:.85})}
  hold=new FILM.Carry(R,'kestrel',[{t:0,p:[.10,-.17,.24],yaw:.75,pitch:-.42,roll:.25}]);a=new FILM.Actor('Ward',h,w,m,R.sort());/* the light of the base falls on him, not that of a film set */for(const q of a.own){delete q.defines.STAGE;q.needsUpdate=true}
  gun=new T.Mesh(GUNGEO.kestrel,GUNM);gun.castShadow=gun.receiveShadow=true;gun.frustumCulled=false;gun.matrixAutoUpdate=false;scene.add(a.root,gun);step()})(run)}
function leave(){if(!a&&!job)return;run++;job=null;if(a){scene.remove(a.root,gun);a.root.traverse(q=>{if(q.isSkinnedMesh)q.skeleton.dispose()});for(const m of a.own)m.dispose()}a=gun=hold=null;FILM.forget()}
function step(t=G.time%LONG){if(!a)return;a.pose(t);a.gaze(t,(p,t)=>Array.isArray(p)?V3(...p):p(t));a.reachFor(t);a.mien(t);hold.at(t,a);gun.matrix.copy(hold.m);gun.matrixWorldNeedsUpdate=true}
return{enter,leave,step,get on(){return!!a},get actor(){return a},spot}
})();
