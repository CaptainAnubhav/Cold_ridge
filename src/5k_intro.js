/* ---------- playing the film: from the dream to the ridge ---------- */
/* The screenplay is one long list of what happens at which second. INTRO.show(200) in the console shows second 200, INTRO.at(200) also builds the set first. */
/** Collects the screenplay. The scenes write into it one after the other. */
class Script{constructor(){Object.assign(this,{t:0,set:null,how:'room',who:{},lines:[],cuts:[],cues:[],caps:[],marks:[],beds:[],roles:{}})}
 /** What follows happens in this set. how: how voices sound there. mark: a name for the scene, "Next scene" jumps from one to the next */
 at(set,how,mark){this.set=set;this.how=how;this.roles[set]||={};if(mark)this.marks.push({t:this.t,n:mark});return this}
 /** The role of a person in this set. key: w Ward, m Marsh, and others */
 role(key,seat,who){const R=this.roles[this.set],r=R[key]||=new FILM.Role(seat);if(who)this.who[who]=r;return r}
 /** Somebody says a line now. gap: the silence after it, in seconds */
 say(id,gap=.5,o={}){const w=LINES[id][0],l={id,w,t:this.t,d:FILM.LIPS[id]?.d||LINELEN[id]||1,how:this.how,...o};this.lines.push(l);if(FILM.LIPS[id]&&!o.off)this.who[w]?.talk.push(l);this.t+=l.d+gap;return l}
 /** The picture changes to a camera of this set. o: changes to it. o.mix: for so many seconds the shot before goes on underneath and melts into this one. There is no black between two scenes */
 cut(n,at=this.t,o){const s=FILM.shots[this.set][n];if(!s)throw new Error('no camera '+n+' in '+this.set);const c={...s,...o,n,set:this.set,t:at};this.cuts.push(c);return c}
 cue(at,f){this.cues.push([at,f])}
 wait(d){return this.t+=d}
 cap(at,d,a,b){this.caps.push({t:at,d,a,b})}
 /** Sound that goes on for a while, by its name in BEDS. */
 bed(n,a,b,o={}){this.beds.push({n,t:a,e:b,...o})}
 done(){this.end=this.t;for(const k of['cuts','marks'])this[k].sort((a,b)=>a.t-b.t);for(const s in this.roles){const C=this.cuts.filter(c=>c.set==s).map(c=>c.t);for(const k in this.roles[s])this.roles[s][k].snap(C)}this.lines.sort((a,b)=>a.t-b.t);this.cues.sort((a,b)=>a[0]-b[0]);return this}
}
/* lines without lip movements have their length here, in seconds: voices on the radio and far away */
const LINELEN={o_t1:.8,o_t2:.8,o_t3:1};
const INTRO=(()=>{
const{wob,last,ev,sets:SETS,shots:SHOT,scenes,LIPS}=FILM,_v=V3(),PLANS={open:['war','house','day','call','road','fort','room','leave','flight']};
/** The whole screenplay of a film: the opening, or the way to the next base, which is a single scene. */
function direct(film='open'){const D=new Script();D.film=film;for(const n of PLANS[film]||[film])if(scenes[n])scenes[n](D);return D.done()}
/* ---- sets: built before they are needed, thrown away after ---- */
let plan=null,run=null;const Q={};
const setAt=t=>plan.cuts[last(plan.cuts,t)]?.set;
/** Draws everything in a set once where nobody sees it, a little at a time. The graphics card needs long for whatever it draws for the first time, and that would stop the film at the cut. */
async function rehearse(P,q){q.reh=true;const eye=new T.PerspectiveCamera(170,1,.01,1e4),L=[],undo=[],put=(o,k,v)=>{if(o[k]!==v){const w=o[k];undo.push(()=>o[k]=w);o[k]=v}},seen=o=>{for(let a=o;a;a=a.parent)if(!a.visible)return false;return true};eye.layers.set(6);
 /* what is hidden now may be needed later. Only the lamps stay as they are: another number of them means other shaders */const lamps=[],dark=[];P.sc.traverse(o=>{if(o.isLight)(seen(o)?lamps:dark).push(o);else if(o.isMesh||o.isPoints||o.isLine||o.isSprite)L.push(o)});for(const o of dark)put(o,'visible',false);for(const o of lamps)o.layers.enable(6);for(const o of L){put(o,'frustumCulled',false);for(let a=o;a;a=a.parent)if(!a.isLight)put(a,'visible',true)}
 /* once for the picture itself, once for each picture that puddles and wet glass need: every kind of picture counts as new *//* new ones of the same kind. Never clones: a clone shares the depth picture with its original, and when the original changes its size meanwhile, the screen stays black */const T_=[RT.main,P.mirror?.rt,P.glass?.rt].filter(Boolean).map(r=>{const{type,format,colorSpace,minFilter,magFilter}=r.texture,t=new T.WebGLRenderTarget(8,8,{type,format,colorSpace,minFilter,magFilter,generateMipmaps:false,samples:r.samples,depthBuffer:r.depthBuffer});if(r.depthTexture)t.depthTexture=new T.DepthTexture(8,8,r.depthTexture.type);return t}),old=new Set();
 for(const rt of T_)for(let i=0;i<L.length&&!q.dead&&!(run&&setAt(run.t)==q.n);){const on=[];for(let fresh=0;i<L.length&&on.length<10&&fresh<1;){const o=L[i++];on.push(o);for(const m of[o.material].flat())if(!old.has(rt.uuid+m.uuid)){old.add(rt.uuid+m.uuid);fresh++}}
  for(const o of on)o.layers.enable(6);R3.setRenderTarget(rt);R3.clear();R3.render(P.sc,eye);R3.setRenderTarget(null);for(const o of on)o.layers.disable(6);await new Promise(r=>setTimeout(r,20))}
 for(const f of undo.reverse())f();for(const o of lamps)o.layers.disable(6);for(const t of T_){t.depthTexture?.dispose();t.dispose()}}
async function make(n,calm){if(Q[n])return Q[n].p;const q=Q[n]={n,ready:false,dead:false};q.p=(async()=>{const s=SETS[n],P=new FILM.Place(n,s.o);q.place=P;try{await s.build(P,plan.roles[n]||{},plan)}catch(e){if(q.dead)return null;throw e}P.done();if(q.dead){P.drop();return null}
  /* shaders and pictures go to the graphics card one by one */R3.setRenderTarget(RT.main);const c=R3.compileAsync(P.sc,cam);R3.setRenderTarget(null);await c;const seen=new Set();P.sc.traverse(o=>{for(const m of o.isMesh?[o.material].flat():[])for(const k of['map','normalMap','roughnessMap','metalnessMap','aoMap','emissiveMap'])if(m[k])seen.add(m[k])});for(const t of seen){if(q.dead)break;R3.initTexture(t);await FILM.rest()}if(calm&&!q.dead)await rehearse(P,q);if(q.dead){P.drop();return null}q.ready=true;return P})();return q.p}
function drop(n){const q=Q[n];if(!q)return;delete Q[n];if(q.ready)q.place.drop();q.dead=true}
function dropAll(){for(const n in Q)drop(n);FILM.forget()}
/* builds what is on now, then what comes next, and frees what is not needed for the next minute */
let busy=null;function supply(t){if(busy)return;const i=last(plan.cuts,t),L=[];for(let k=i;k<plan.cuts.length&&L.length<3;k++)if(!L.includes(plan.cuts[k].set))L.push(plan.cuts[k].set);const soon=new Set(L);for(let k=i;k<plan.cuts.length&&plan.cuts[k].t<t+60;k++)soon.add(plan.cuts[k].set);/* the scene that is still melting away */if(run?.old?.c)soon.add(run.old.c.set);for(const n in Q)if(!soon.has(n))drop(n);
 const n=L.find(n=>!Q[n]?.ready);if(!n)return;FILM.hurry=n==L[0];const r=run;busy=make(n,n!=L[0]).then(()=>{busy=null},e=>{busy=null;/* a story is no reason to keep somebody from playing */console.error(e);if(run===r&&r)stop()})}

/* ---- the picture ---- */
function camera(t,s,e,P){const u=clamp((t-s.t)/s.d,0,1),k=s.ease?u*u*(3-2*u):u,at=x=>typeof x=='function'?x(t,e,s):x,mix=(a,b)=>{a=at(a);return b?a.map((v,i)=>lerp(v,at(b)[i],k)):a},p=mix(s.p,s.p2),l=mix(s.l,s.l2),h=s.h??1;cam.position.set(p[0]+wob(t*1.7,1)*.010*h,p[1]+wob(t*1.9,2)*.010*h,p[2]+wob(t*1.5,3)*.010*h);_v.set(l[0]+wob(t*1.4,4)*.012*h,l[1]+wob(t*1.6,5)*.012*h,l[2]);
  if(s.shake){const a=ev(s.shake,t);cam.position.x+=wob(t*19,7)*a;cam.position.y+=wob(t*23,8)*a;_v.x+=wob(t*21,9)*a*1.4;_v.y+=wob(t*17,10)*a*1.4}
  /* tall screens need a wider lens */const q=clamp(1.5/cam.aspect,1,2.1);cam.fov=2*Math.atan(Math.tan(lerp(s.f,s.f2??s.f,k)*Math.PI/360)*q)*180/Math.PI;cam.near=s.near||.06;cam.far=s.far||P.o.far||30;s.up?cam.up.fromArray(at(s.up)):cam.up.set(Math.sin(s.roll||0),Math.cos(s.roll||0),0);cam.lookAt(_v);cam.updateProjectionMatrix();cam.updateMatrixWorld();
  const w=at(s.o),o=w===undefined?_v.fromArray(l):typeof w=='string'?_v.copy(e[w]||_v.fromArray(l)):_v.fromArray(w),z=o.applyMatrix4(cam.matrixWorldInverse).z;P.stage.focus.set(Math.max(.05,-z),s.b??.03,.017)}
/** The light in the air of a set: the base has its own, and gets it back when the film is over. */
function enter(P){const g=P.stage;if(LOOK.stage===g)return;if(LOOK.stage)LOOK.stage.off?.();LOOK.stage=g;GU.uSnow.value=-1;GU.uAmb.value=g.amb;GU.uL0k.value=0;GU.uFogA.value.setRGB(...g.fog[0]);GU.uFogB.value.setRGB(...g.fog[1]);GU.uFogP.value.set(g.fog[2],g.fog[3],g.fog[4],0);g.before=()=>FILM.before(P)}
/** Puts everybody and everything where they are at second t. False while the set is not built yet. */
function show(t,c=plan.cuts[last(plan.cuts,t)]){const q=Q[c.set];if(!q?.ready)return false;const P=q.place,e={},on=[];/* what people sit on moves before them */SETS[c.set].first?.(t,P,plan,c);
 for(const k in P.A){const a=P.A[k],o=a.s.only;a.root.visible=!o||(o[0].length?o:[o]).some(q=>t>=q[0]&&t<q[1]);if(a.root.visible){on.push(a);a.pose(t,false,true)}}
 /* everybody is in his place: now the arms may ask where somebody else is */for(const a of on)a.stretch(t);/* whoever is not there keeps the place he was seen at last */for(const k in P.A)e[k]=P.A[k].eye.clone();
 const look=(p,t,a)=>{if(typeof p=='function')p=p(t,a);return typeof p=='string'?e[p]:Array.isArray(p)?V3(...p):p};for(const a of on){a.gaze(t,look);a.stretch(t,true);a.reachFor(t);if(P.tops.length)a.clear(P.tops)}for(const a of on){if(a.reachFor(t,true)&&P.tops.length)a.clear(P.tops);a.mien(t)}/* the cameras follow the eyes where they are now */for(const k in P.A)if(P.A[k].root.visible)e[k].copy(P.A[k].see());
 P.shot=c.n;P.cut=c;enter(P);SETS[c.set].things?.(t,P,plan,c);camera(t,c,e,P);for(const f of P.tick)f(t);return true}
/** For the console and the tests: builds what second t needs, and shows it. */
async function at(t,film='open'){if(plan&&plan.film!=film){dropAll();plan=null}plan||=direct(film);if(!keep)keep={near:cam.near,far:cam.far,fov:cam.fov};FILM.hurry=true;const n=setAt(t);for(const k in Q)if(k!=n)drop(k);await make(n);show(t);return Q[n].place}
let keep=null;
/* soft: the last picture is still wanted */
function close(soft){LOOK.stage=null;LOOK.fade=LOOK.mix=LOOK.thaw=0;LOOK.snap=true;if(!plan)return;dropAll();if(keep){Object.assign(cam,keep);keep=null}cam.up.set(0,1,0);cam.updateProjectionMatrix();for(const k of soft?['fin','df','sd']:['fin','df','old','sd'])RT[k]?.setSize(4,4);plan=null}
/** Builds the first set of a film while somebody is still reading the menu, so that it can begin at once. */
function prepare(film='open'){if(run||plan)return;plan=direct(film);plan.early=true;supply(0)}
/** Somebody goes on with a mission instead. */
function forget(){if(!run&&plan?.early)close()}

/* ---- playing it ---- */
const cap=$('cap'),skipB=$('skip'),nextB=$('next');
/** Shows the film, then calls after, with true when most of it was seen. It can be skipped at any moment. from: the second to start at. film: which one */
function play(after,from=0,film='open'){if(run)return;audioInit();AC?.resume?.();hush();closeCard(true);if(plan?.film!=film){dropAll();plan=direct(film)}keep={near:cam.near,far:cam.far,fov:cam.fov};
 /* world: what was on the screen stays there and goes on living until the first set is built */const r=run={t:from,after,world:G.mode=='menu'?'menu':'hold',now:null,old:null,ready:false,cue:0,say:0,on:null,cap:null,bus:null,beds:new Map(),seen:0,held:0},M=$('menu'),was=!M.hidden;G.mode='intro';ui();if(was){M.hidden=false;M.classList.add('going');setTimeout(()=>{M.classList.remove('going');if(G.mode!='menu')M.hidden=true},620)}cap.className='';cool();still();
 if(AC){r.bus=AC.createGain();r.bus.connect(master);SND.to=r.bus;SND.wind?.gain.setTargetAtTime(0,AC.currentTime,.3);for(const l of plan.lines)if(l.t<from+90)vox(l.id,true);FILMSND.load()}
 seek(from);supply(from)}
/* moves on to second t without playing what is in between */
function seek(t){const r=run;for(const l of plan.lines)if(l.s){try{l.s.stop()}catch{/* over already */}l.s=null}r.on=null;r.t=t;r.cue=plan.cues.findIndex(c=>c[0]>=t);if(r.cue<0)r.cue=plan.cues.length;r.say=plan.lines.findIndex(l=>l.t>=t);if(r.say<0)r.say=plan.lines.length}
/** Goes to the next scene. */
function next(){const r=run;if(!r||r.t<.4)return;const m=plan.marks.find(m=>m.t>r.t+.5);if(!m){stop();return}for(const[b,s]of r.beds){s.stop(.15);r.beds.delete(b)}/* the picture stays until the next one is there */if(r.now)r.old={...r.now};seek(m.t);r.ready=false;supply(m.t);cool()}
/** Ends the film, at its end or before. */
function stop(){const r=run;if(!r)return;run=null;const t=AC?.currentTime,end=plan.end,L=plan.lines;if(r.bus){r.bus.gain.setTargetAtTime(0,t,.06);SND.to=null;SND.wind?.gain.setTargetAtTime(1,t,.8);setTimeout(()=>{for(const s of r.beds.values())s.stop(0);for(const l of L)try{l.s?.stop()}catch{/* over already */}r.bus.disconnect()},500)}for(const l of L)VOX.delete(l.id);FILMSND.free();$('sub').replaceChildren();cap.className='';document.body.classList.remove('still');/* the last picture stays on behind the title card, or melts into the game */const soft=plan.back&&!!LOOK.stage;if(soft){LOOK.mix=0;render(RT.old)}else if(LOOK.stage)cardPic();TWARD.leave();close(soft);if(soft)LOOK.thaw=1;r.after(r.seen>end*.55)}
/* the voice sets the time while somebody speaks, so that lips and sound stay together. Music does the same */
function speak(l,r){vox(l.id,true).then(v=>{if(!v||run!==r||!AC||Math.abs(r.t-l.t)>1.5)return;const s=AC.createBufferSource(),late=Math.max(0,r.t-l.t);s.buffer=v;if(l.rate)s.playbackRate.value=l.rate;s.connect(voiceOut(l.how));s.start(AC.currentTime,late);l.s=s;l.at=AC.currentTime-late;if(!l.off)r.on=l})}
/** One picture, d seconds after the last. While the next set is not built the shot before goes on, and so it does underneath a cut that melts. */
function picture(t,d){const r=run,c=plan.cuts[last(plan.cuts,t)],go=q=>{/* not into what happens later in the same set */const n=plan.cuts.find(x=>x.t>q.c.t&&x.t>q.t0&&x.set==q.c.set);q.t=Math.min(q.t+d,q.t0+8,n?Math.max(q.t0,n.t-.3):1e9);return show(q.t,q.c)};LOOK.mix=0;
 if(!Q[c.set]?.ready){if(!r.old&&r.now)r.old={...r.now};if(r.old){r.old.t0??=r.old.t;go(r.old)}return}
 if(r.world||r.old&&!r.old.d||r.now&&r.now.c!==c){/* a new shot */const late=r.world||r.old&&!r.old.d,m=Math.max(c.mix||0,r.world?1.1:late?.6:0);if(r.world){render(RT.old);r.old={still:true};r.world=null;TWARD.leave()}else if(m)r.old=late?r.old:{...r.now};else r.old=null;if(m){r.old.t0??=r.old.t;r.old.from=t;r.old.d=m}}
 const q=r.old;if(q){const k=(t-q.from)/q.d;if(k>=1)r.old=null;else{if(!q.still){go(q);render(RT.old);/* small and slow machines melt a still picture */q.still=LITE||AQ.fx>0}LOOK.mix=1-sst(0,1,k)}}
 show(t,c);r.now={c,t}}
function step(dt){const r=run;if(!r)return;const D=plan,raw=dt;supply(r.t);const n=setAt(r.t),there=!!Q[n]?.ready,l=r.on;
 /* nothing to show yet: the film waits */if(!there){r.held+=dt;dt=0}
 else if(!r.ready){r.ready=true;dt=Math.min(dt,.05)}
 else if(l&&l.at!=null&&AC?.state=='running'){const w=l.t+(AC.currentTime-l.at-(AC.outputLatency||0))*(l.rate||1);if(w>l.t+l.d)r.on=null;else dt=clamp(dt+(w-r.t-dt)*.25,0,.25)}
 else{const m=[...r.beds].find(([b])=>b.sync);if(m&&m[1].at!=null&&AC?.state=='running'){const w=m[0].t+AC.currentTime-m[1].at-(AC.outputLatency||0);dt=clamp(dt+(w-r.t-dt)*.25,0,.25)}}
 GU.uTime.value+=dt;const t=r.t+=dt;r.seen+=dt;while(D.cues[r.cue]?.[0]<=t)D.cues[r.cue++][1]();while(D.lines[r.say]?.t<=t)speak(D.lines[r.say++],r);{const n=D.lines[r.say+6];if(n&&AC)vox(n.id,true)}
 /* sound of the place */if(AC)for(const b of D.beds){const on=t>=b.t&&t<b.e,h=r.beds.get(b);if(on&&!h)r.beds.set(b,BEDS[b.n](b,t-b.t));else if(!on&&h){h.stop(b.out??.6);r.beds.delete(b)}else if(h&&b.vol){h.g?.gain.setTargetAtTime(b.vol(t),AC.currentTime,.12);if(b.tone)h.lp?.frequency.setTargetAtTime(b.tone(t),AC.currentTime,.05)}}
 /* words: what is said, where we are, who that is */const q=D.lines.findLast(l=>t>=l.t&&t<l.t+l.d+.35&&!l.off);if(q!==r.sub){r.sub=q;const b=document.createElement('b');if(q)b.textContent=q.w;$('sub').replaceChildren(...q?[b,document.createTextNode(' '+LINES[q.id][1].replace(/'/g,'’'))]:[])}
 const c=D.caps.find(c=>t>=c.t&&t<c.t+c.d);if(c!==r.cap){r.cap=c;if(c){const b=document.createElement('b'),i=document.createElement('span');b.textContent=c.a;i.textContent=c.b||'';cap.replaceChildren(b,i);cap.className='on'}else cap.classList.remove('on')}
 if(t>=D.end){stop();return}picture(t,raw)}
/* ---- skipping: Esc, Enter, the space bar or the button at once, anything else on the second try. N or the right arrow: next scene ---- */
let hotT=0;function nudge(){if(!run)return;if(hotT){stop();return}skipB.classList.add('hot');skipB.firstChild.textContent='Press again to skip';hotT=setTimeout(cool,2600)}
function cool(){clearTimeout(hotT);hotT=0;skipB.classList.remove('hot');skipB.firstChild.textContent='Skip all'}
const old=()=>run&&run.seen+run.held>.4,skip=()=>{if(old()){cool();stop()}};skipB.onclick=e=>{e.stopPropagation();skip()};nextB.onclick=e=>{e.stopPropagation();next()};
/* the key or click that ends a film must not reach the game after it: it would open the pause menu, close the card or fire a shot */document.addEventListener('pointerdown',e=>{if(!run||skipB.contains(e.target)||nextB.contains(e.target))return;e.preventDefault();if(!old())return;audioInit();nudge()});
addEventListener('keydown',e=>{if(!run||e.repeat||e.ctrlKey||e.metaKey||e.altKey)return;e.stopImmediatePropagation();if(/^(Escape|Enter|NumpadEnter|Space)$/.test(e.code)){e.preventDefault();skip()}else if(e.code=='KeyN'||e.code=='ArrowRight'){e.preventDefault();next()}else if(!/^(Shift|Control|Alt|Meta|Volume|Audio|F\d)/.test(e.code)&&old())nudge()});
/* the cursor hides when it does not move */let stillT=0;function still(){document.body.classList.remove('still');clearTimeout(stillT);stillT=setTimeout(()=>{if(run)document.body.classList.add('still')},1800)}document.addEventListener('pointermove',()=>{if(run)still()});
document.addEventListener('visibilitychange',()=>{if(run)document.hidden?AC?.suspend?.():AC?.resume?.()});
return{direct,at,show,close,play,stop,skip,next,step,make,prepare,forget,get run(){return run},get plan(){return plan},/** What goes on behind the film until its first picture is ready: the title screen (menu) or the end of a mission (hold). */get world(){return run?.world||''},get Q(){return Q},SHOT,FILM}
})();
