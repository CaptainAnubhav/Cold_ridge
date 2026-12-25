/* ---------- voices: the story, and what the guards call out ---------- */
/* assets/voice/lines.json: name -> [speaker, subtitle, spoken text if it differs]. tools/assets/voices.mjs turns every line into an mp3. Guard lines come in three voices */
const LINES=fileJSON('voice/lines.json'),VOX=new Map();
/** The sound of a line, or null when there is none. Browsers only allow sound after the first click. */
function vox(id,keep){if(VOX.has(id))return VOX.get(id);const n=`voice/${id}.mp3`,v=AC&&hasFile(n)?AC.decodeAudioData(fileBytes(n,true).buffer).catch(()=>null):Promise.resolve(null);if(keep&&AC)VOX.set(id,v);return v}
const DRIVE=k=>{const c=new Float32Array(257);for(let i=0;i<257;i++)c[i]=Math.tanh((i/128-1)*k)/Math.tanh(k);return c};
/** How a voice reaches the ear. radio: Marsh and the pilot. pa: the base loudspeakers. self: the player. near: someone standing at p. shout: the same, louder and rougher. room: across a table in a small concrete room. tape: from the speaker of a small recorder */
function voiceOut(how,p){const o=AC.createGain(),f=(type,hz,g=0,q=.7)=>{const b=AC.createBiquadFilter();b.type=type;b.frequency.value=hz;b.Q.value=q;b.gain.value=g;return b},drive=k=>{const s=AC.createWaveShaper();s.curve=DRIVE(k);return s},chain=(...n)=>n.reduce((a,b)=>(a.connect(b),b));
  if(how=='radio')chain(o,f('highpass',360),f('highpass',360),f('peaking',1700,8,.8),drive(3.2),f('lowpass',3300),f('lowpass',3500),out(null,.50,.02));
  else if(how=='pa'){const a=chain(o,f('highpass',430),f('peaking',1300,7),drive(3.6),f('lowpass',3900)),e=out(null,.42,.9);a.connect(e);for(const[t,g]of[[.19,.5],[.43,.26],[.78,.12]]){const d=AC.createDelay(1),v=AC.createGain();d.delayTime.value=t;v.gain.value=g;chain(a,d,f('lowpass',2600),v,e)}}
  else if(how=='self')chain(o,f('lowshelf',230,3),f('highshelf',5200,-3),out(null,1.05,.05));
  else if(how=='shout')chain(o,f('highpass',240),f('peaking',2100,7),drive(2.6),out(p,3.0,.42));
  else if(how=='room'){const e=out(null,1.20,.055);chain(o,f('highpass',85),f('peaking',2900,2.2,.8),e);for(const[t,g]of[[.011,.20],[.019,.15],[.031,.11]]){const d=AC.createDelay(.1),v=AC.createGain();d.delayTime.value=t;v.gain.value=g;chain(o,d,f('lowpass',3000),v,e)}}
  else if(how=='tape')chain(o,f('highpass',330),f('highpass',330),f('peaking',1900,7,.8),drive(2.6),f('lowpass',3500),out(null,.62,.07));
  /* the film. phone: small and thin. rain: close, outdoors. war: shouted down a street. cabin: in a helicopter. pilot: through its headset */
  else if(how=='phone')chain(o,f('highpass',520),f('highpass',420),f('peaking',1500,6,.9),drive(1.8),f('lowpass',3200),out(null,.52,.02));
  else if(how=='rain')chain(o,f('highpass',110),f('peaking',2600,3,.8),out(null,1.30,.03));
  else if(how=='war')chain(o,f('highpass',260),f('peaking',1900,8,.8),drive(3),out(null,.95,.55));
  else if(how=='far')chain(o,f('highpass',300),f('lowpass',1500),drive(3),out(null,.34,1));
  else if(how=='cabin')chain(o,f('highpass',170),f('peaking',2500,5,.8),drive(1.5),out(null,1.15,.06));
  else if(how=='pilot')chain(o,f('highpass',420),f('highpass',380),f('peaking',1800,8,.8),drive(3),f('lowpass',3400),out(null,.60,.03));
  else chain(o,out(p,1.35,.14));
  return o}
/* ---- story lines wait in a queue; the subtitle stays as long as the voice speaks ---- */
const CHAN={Marsh:'radio',Cole:'radio','Flight 212':'radio',Royce:'pa',Ward:'self',Whitaker:'near'},says=[];let curSay=null,lastHow='';
/** Queues story lines by name. A number is a pause in seconds, a function runs when its turn comes. */
const line=q=>typeof q=='number'?{d:q,gap:1}:typeof q=='function'?{f:q}:{id:q,w:LINES[q][0],t:LINES[q][1].replace(/'/g,'’'),d:Math.max(1.5,LINES[q][1].split(' ').length*.34+.6)};
function talk(...q){says.push(...q.map(line))}
/** The same, but drops what is still waiting: for things that must be heard now. */
function talkNow(...q){says.length=0;talk(...q)}
/** Puts lines in front of what is still waiting. */
function talkNext(...q){says.unshift(...q.map(line))}
/** Silence, for a new mission, the menu or the end of a life. */
function hush(){says.length=0;barkT=mustT=0;try{curSay?.s?.stop()}catch{/* it never started */}curSay=null;$('sub').replaceChildren()}
const talking=()=>!!(curSay||says.length);
function stepSay(dt){if(curSay&&(curSay.d-=dt)<=0){curSay=null;$('sub').replaceChildren()}while(!curSay&&says[0]?.f)says.shift().f();if(curSay||!says.length)return;
  const q=curSay=says.shift();if(q.gap)return;const how=G.mode=='end'?'radio':CHAN[q.w],b=document.createElement('b');b.textContent=q.w;$('sub').replaceChildren(b,document.createTextNode(' '+q.t));const nx=says.find(o=>o.id);if(nx)vox(nx.id,true);const lead=how=='radio'&&lastHow!='radio'?.24:.04;if(lead>.1)S.radio();lastHow=how;
  vox(q.id).then(v=>{VOX.delete(q.id);if(!v||curSay!==q||!AC)return;const s=AC.createBufferSource(),A=how=='near'&&G.ally;s.buffer=v;s.connect(voiceOut(how,A?V3(A.pos.x,1.6,A.pos.z):null));s.start(AC.currentTime+lead);if(q.w=='Whitaker')BEN.say(q.id,lead);q.s=s;q.d=v.duration+lead+.22;if(how=='radio')hiss(lead,v.duration)})}
/* the faint noise of an open radio channel, and the click when it closes */
function hiss(at,d){const t=AC.currentTime+at,n=AC.createBufferSource(),b=AC.createBiquadFilter(),g=AC.createGain();n.buffer=nbuf;n.loop=true;b.type='bandpass';b.frequency.value=2300;b.Q.value=.5;g.gain.setValueAtTime(.016,t);g.gain.setValueAtTime(.016,t+d);g.gain.linearRampToValueAtTime(.07,t+d+.03);g.gain.linearRampToValueAtTime(0,t+d+.11);n.connect(b);b.connect(g);g.connect(master);n.start(t);n.stop(t+d+.13)}
/* ---- guards ---- */
const BARKS={};for(const k in LINES){const m=/^g_([a-z]+)\d+$/.exec(k);if(m)(BARKS[m[1]]??=[]).push(k)}const LOUD={see:1,body:1,fight:1,hit:1},told=new Set();let barkT=0,mustT=0;
/** A guard calls out. what: hear, body, see, fight, hit, lost, calm, talk. Not everybody at once, and nobody far away. */
function bark(e,what){if(!AC||e.dead||G.mode!='play')return;const now=G.time,must=what=='see'||what=='body';if(now<(must?mustT:Math.max(barkT,e.barkT||0))||e.pos.distanceTo(P_.pos)>(LOUD[what]?60:26))return;if(must)mustT=now+.7;
  const L=what=='talk'?BARKS.talk.filter(k=>!told.has(k)&&!(k=='g_talk3'&&(G.mission>2||G.ally?.free))&&!(k=='g_talk1'&&G.fires.length)&&!(/[24]$/.test(k)&&G.mission==2)&&!(/[356]$/.test(k)&&G.mission!=2)):BARKS[what];if(!L.length)return;const k=pick(L);if(what=='talk')told.add(k);barkT=now+(what=='talk'?14:1.5);e.barkT=now+(what=='fight'?6:3);
  vox(k+'_'+e.id%3,true).then(v=>{if(e.dead||G.mode!='play')return;const p=V3(e.pos.x,e.pos.y+1.6,e.pos.z);if(!v){if(must)S.shout(p);return}try{e.voice?.stop()}catch{/* already over */}const s=AC.createBufferSource();s.buffer=v;s.playbackRate.value=(LOUD[what]?1.05:.97)+(e.id*37%10-4.5)/90;s.connect(voiceOut(LOUD[what]?'shout':'near',p));s.start();e.voice=s})}
