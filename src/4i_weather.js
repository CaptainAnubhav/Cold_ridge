/* ---------- the weather while playing: the sound of the rain, lightning and thunder ---------- */
const AIR={k:[],next:9,lit:false,bed:null,roof:null,open:1,t:0};
/** Lightning: one flash, now and then a second one behind it. Never more, fast flickering is bad for some people. far: 0 near, 1 far away */
function strike(far=Math.random()){const g=1-.55*far;AIR.k.push({t:0,g});if(Math.random()<.45)AIR.k.push({t:-.42-Math.random()*.2,g:g*.65});setTimeout(()=>{if(G.mode=='play')SFX.thunder((.85-.5*far)*lerp(.45,1,AIR.open),4.5)},450+far*2600)}
function stepWeather(dt){const m=G.mode,wet=envT&&env.rain>.3&&!JOB&&(m=='play'||m=='dead');let f=0;
 if(wet&&m=='play'&&!(G.card>0)&&(AIR.next-=dt)<=0){AIR.next=15+Math.random()*24;strike()}
 if(AIR.k.length){AIR.k=AIR.k.filter(q=>(q.t+=dt)<1);for(const q of AIR.k)if(q.t>=0)f+=q.g*Math.exp(-q.t*7.5)}W.flash=f;
 /* it lights the whole place for a moment, with shadows */if(f>.004||AIR.lit){AIR.lit=f>.004;sun.intensity=env.si*(1+24*f);GU.uAmb.value=env.amb*(1+2.2*f)}
 if(!AC)return;if(wet&&!AIR.bed){FILMSND.drops();AIR.bed=BEDS.rain({g:.0001,in:.05});AIR.roof=BEDS.roof({g:.0001,in:.05})}else if(!wet&&AIR.bed){AIR.bed.stop(.4);AIR.roof.stop(.4);AIR.bed=AIR.roof=null}
 if(AIR.bed&&(AIR.t-=dt)<=0){/* under a roof the drops are dull, deep in the tunnel they are gone */AIR.t=.12;const p=eye();AIR.open+=(clamp(W.skyAt(p)*1.25,0,1)-AIR.open)*.45;const d=BASE.deep?.(p.x,p.z)?.10:1,t=AC.currentTime;AIR.bed.g.gain.setTargetAtTime(.03+.27*AIR.open,t,.12);AIR.roof.g.gain.setTargetAtTime(.30*(1-AIR.open)*d,t,.12)}}
