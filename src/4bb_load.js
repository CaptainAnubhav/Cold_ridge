/* ---------- putting a base up, and taking it down again ---------- */
let BASE_OBJ=[],baseNow='',baseOld=null;
/** Takes away everything that belongs to the base which is standing. */
function tearDown(){/* a base that was never finished goes too */if(baseOld)BASE_OBJ=scene.children.filter(o=>!baseOld.has(o));baseOld=null;mapBase=null;for(const o of BASE_OBJ){scene.remove(o);o.traverse(m=>{if(!m.geometry)return;m.geometry.dispose();if(m.isInstancedMesh)m.dispose();for(const q of[m.material].flat())if(q.userData.own){q.map?.dispose();q.dispose()}})}BASE_OBJ=[];COL.length=0;for(const k in DOORS)delete DOORS[k];for(const k of['lamps','barrels','cams','med','solids','roads','decor','hatch','pits'])W[k].length=0;PITS.length=0;W.boom=W.radar=W.flag=null;W.spin.length=0;baseNow=''}
/** Puts a base up in small steps. Each yield says how far it is, 0 to 1. */
function* putUp(id){tearDown();const B=BASE=BASES[id];baseOld=new Set(scene.children);FLAT.splice(0,99,...B.flat);seed=B.seed||7;GU.uSea.value=B.sea??-999;yield 0;
 B.build();for(const f of baseParts)f(B);cliffWalls();yield .1;shapeLand();growCliffs();W.fitHills();yield .16;growTrees();yield .22;growGrass();yield .26;growRocks();flushProps();yield .3;W.meshes=flushBatches(scene);navBuild();lampGlow();yield .36;
 for(const k of bakeLight())yield .36+.6*k;makeZones(B.spawn.filter(q=>q.e[1].length>1).map(q=>[...q.e[1],q.e[1][0]]));BASE_OBJ=scene.children.filter(o=>!baseOld.has(o));baseOld=null;baseNow=id;sunFar.shadow.needsUpdate=true;for(const f of baseUp)f(B);yield 1}
/* baseParts: adds things to every base while it is being built. baseUp: runs when a base stands */
const baseParts=[],baseUp=[armHatches];
/** The base is there when this returns. For the tests, and wherever nobody is looking. */
const putUpNow=id=>{if(baseNow!=id)for(const k of putUp(id))void k};
/* a base that is being put up while something else is on the screen: a few milliseconds in every picture */
let JOB=null;const putUpSoon=(id,then)=>{if(baseNow==id&&!JOB){then?.();return}if(window.__bot&&!window.__slow){JOB=null;putUpNow(id);then?.();return}JOB={id,it:putUp(id),k:0,then}};
/** One slice of that work, ms long. */
function stepJob(ms=9){const j=JOB;if(!j)return;const t=performance.now();while(performance.now()-t<ms){const r=j.it.next();if(r.done){JOB=null;j.then?.();return}j.k=r.value}}
