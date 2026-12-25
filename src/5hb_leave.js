/* ---------- the film: the goodbye in the rain ---------- */
/* The yard of 5h at dusk, one day later. The helicopter stands across the yard with its right door towards the building. */
{const{hash,wob,Puffs,Carry,DRY,SAD,WARM,SMIRK,CALM,HARD,TENSE}=FILM,{yard,swing,FRONT,LAMP}=FILM.yard,pi=Math.PI,PAD=[5.2,1.0],HYAW=-pi/2,STOPW=[2.75,-6.9],STOPM=[2.05,-8.35],_v=V3();
/** Where the helicopter is, x seconds after it has left the ground: x, height, z, nose down, roll. */
const rise=x=>x<=0?[PAD[0],0,PAD[1],0,0]:[PAD[0]-.10*x**2.9,.62*x**1.95,PAD[1]-.02*x**2.4,.17*sst(1.4,4,x),.10*sst(2.2,5,x)];
FILM.lifted=rise;
/** Raises a hand, palm to the one who looks. s: which hand */
FILM.wave=(R,s,a,b,o={})=>{const m=s=='R'?-1:1,q={p:(t,A)=>{const y=A.root.rotation.y,c=Math.cos(y),n=Math.sin(y),r=m*(o.r??.30)+m*.045*Math.sin(t*(o.w??7)),f=o.f??.16;return[A.eye.x+c*r+n*f,A.eye.y+(o.h??-.02),A.eye.z-n*r+c*f]},f:(t,A)=>{const y=A.root.rotation.y,k=m*(.12+.30*Math.sin(t*(o.w??7)));return[Math.cos(y)*k,1,-Math.sin(y)*k]},n:(t,A)=>[Math.sin(A.root.rotation.y),.1,Math.cos(A.root.rotation.y)],c:[.04,.08,.05]};R.hand(s,a,a+.7,q);if(b)R.hand(s,b,b+(o.d??1.1),{k:0})};
FILM.sets.pad={o:{far:160,wet:true,stage:{key:.22,amb:.8,sat:.92,con:1.05,tintS:new T.Color('#8fa6c4'),tintH:new T.Color('#fff2e2'),fog:[[.27,.32,.39],[.27,.32,.39],.020,.05,0]}},
async build(P,R,D){await yard(P,true);P.raven=FILM.raven(P,{wet:1});P.raven.g.rotation.order='YXZ';P.raven.open(1,0);
 /* water that the rotor throws around */{const F=P.wash=new Puffs();for(let i=0;i<(LITE?34:90);i++){const a=hash(i)*6.283,l=.75+hash(i+.3)*.6,r=2.6+hash(i+.5)*2,v=7+hash(i+.7)*7;F.emit('smoke',{t:-hash(i+.2)*l-2,every:l,l,p:[PAD[0]+Math.cos(a)*r,.12+hash(i+.9)*.3,PAD[1]+Math.sin(a)*r],v:[Math.cos(a)*v,.5+hash(i+.1)*.8,Math.sin(a)*v],d:.9,s:[.5,2.6],k:.30,c:[1,1,1]})}F.mesh(P)}
 P.env('#5d6b7e',1,[[8,3,'#b9c8dc',2.0,0,5,0,pi/2,0],[1.0,.7,'#ffdba6',16,-2,3.6,-1.5,.9,0],[6,1.2,'#8fa3bd',1.5,0,1.2,-7],[6,1.2,'#8fa3bd',1.5,0,1.2,7,0,pi]]);await P.cast('w','Ward','ward_ops',R.w);P.carry('w',D.leave.gun);await P.cast('m','Marsh','marsh_coat',R.m,{hide:['pistol']})},
things(t,P,D,cut){const o=D.leave,n=cut.n,H=P.raven,x=t-o.up,q=rise(x),F=FILL[n];H.g.position.set(q[0],q[1],q[2]);H.g.rotation.set(q[3],HYAW,q[4]);H.spin(t,.30);H.open(-1,1);H.nh.k.value=.8;const near=clamp(1-q[1]/16,0,1);P.wash.m.uniforms.uKa.value=near;P.wash.m.uniforms.uLit.value.setRGB(.30,.35,.42);P.mist.m.uniforms.uLit.value.setRGB(.30,.35,.42);
 const op=sst(o.open,o.open+.6,t);swing(P,op);const bl=t*.8%1<.18?1:0;P.haloR.k.value=bl*.7;P.lampR.material.color.setRGB(bl*8+.2,bl*.6,bl*.3);P.haloL.k.value=.6;P.beamL.k.value=.05;
 const L={sky:['#b4c4da','#4a4e54',2.5],key:n=='out'?[0xffd2a0,150,[.3,2.35,FRONT-4.5],[.1,.9,FRONT+3],.62,.7]:[0xffdcaa,230,LAMP,[LAMP[0]+1.6,0,LAMP[2]+.6],.92,.75],rimM:[0xffdcaa,120,[LAMP[0]+.3,4.6,LAMP[2]],[1.6,1,-9],1.0,.8],hall:[0xffd2a0,30,[0,2.75,FRONT+.42],[0,0,FRONT+1.6],1.15,.7],rimW:[0xdfe8ff,320,[PAD[0]-3.6+q[0]-PAD[0],.85+q[1],PAD[1]],[-6,0,PAD[1]-1],.5,.8],bounce:[0xffd9ae,3.5*op,[0,2.2,FRONT-2.6]],far:[0xff3a20,.9,[q[0]+.5,q[1]+2.4,q[2]]]};if(F)L.map=[F[0],F[1],F.slice(2,5),F.slice(5,8),.6,.9];if(n=='aloft')L.map=[0xdfe8f6,150,[q[0]-2.4,q[1]+1.5,q[2]-4.6],[q[0]+.4,q[1]+1.7,q[2]-1],.5,.9];P.rigs(L);
 P.rain.lamp(0,[LAMP[0]+.1,3.9,LAMP[2]],4,'#ffdba6');P.rain.lamp(1,[LAMP[0]+.6,1.9,LAMP[2]+.9],4,'#ffdba6');P.rain.lamp(2,[q[0]-4.6,q[1]+.8,q[2]],8,'#e6eeff')}};
/* soft light from the side of the camera: colour, strength, from, to */
const FILL={out:[0xc8d6ec,60,2.2,2.6,-12,0,1.3,-17],marsh:[0xdfe8f6,19,3.6,2.2,-6.6,2.05,1.5,-8.35],ward:[0xdfe8f6,26,.9,2.1,-8.6,2.75,1.6,-6.9],doorW:[0xdfe8f6,60,4.2,2.6,-3.4,5.6,1.7,.2],alone:[0xdfe8f6,10,3.3,2.0,-6.9,2.05,1.5,-8.35],dash:[0xc8d6ec,40,.8,2.6,-9.6,3,1.4,-5]};
FILM.shots.pad={
 out:{p:[.95,.62,-13.4],l:[.05,1.28,-19],p2:[.88,.66,-13.0],f:33,d:6,o:'w',b:.010,h:1.1},
 heli:{p:[-1.05,1.66,-17.4],l:[4.3,1.65,.2],p2:[-.55,1.66,-15.9],f:33,d:4.4,/* first the helicopter, then the two who walk up to it */o:(t,e,s)=>V3(5.2,1.6,1).lerp(e.w.clone().lerp(e.m,.6),sst(s.t+.7,s.t+1.7,t)).toArray(),b:.0038,h:1.3},
 marsh:{p:[3.62,1.60,-6.60],l:[2.18,1.50,-8.30],p2:[3.55,1.60,-6.68],f:26,d:5,o:'m',b:.020,h:1.2},
 ward:{p:[1.24,1.56,-9.21],l:[2.72,1.66,-6.9],p2:[1.28,1.56,-9.14],f:28,d:5,o:'w',b:.016,h:1.2},
 dash:{p:[-.35,1.45,-10.4],l:[3.95,1.38,-3.4],p2:[-.20,1.45,-10.2],f:37,d:5,o:'w',b:.007,h:1.4},
 doorW:{p:[4.35,1.62,-3.0],l:[5.58,1.66,.05],p2:[4.48,1.62,-2.8],f:24,d:4,o:'w',b:.012,h:1.6},
 lift:{p:[-.4,.75,-10.6],l:t=>{const q=rise(t-LV.up);return[lerp(4.2,q[0],.5),1.7+q[1]*.55,-1]},p2:[-.35,.80,-10.4],f:46,d:6,o:'m',b:.004,h:1.6},
 /* beside him in the air, and what he sees below */aloft:{p:t=>{const q=rise(t-LV.up);return[q[0]-1.35,q[1]+1.95,q[2]-3.5]},l:t=>{const q=rise(t-LV.up);return[q[0]+.30,q[1]+1.62,q[2]-.95]},f:33,d:4,o:'w',b:.012,near:.12,h:2.4,shake:.10},
 down:{p:t=>{const q=rise(t-LV.up);return[q[0]+.55,q[1]+2.0,q[2]-1.75]},l:t=>[lerp(STOPM[0],.6,.4),.8,lerp(STOPM[1],-12,.45)],f:44,d:4,o:STOP3(),b:.003,near:.12,h:2.6,shake:.14},
 alone:{p:[3.15,1.50,-6.75],l:[2.08,1.50,-8.35],p2:[3.0,1.50,-6.98],f:26,d:6,o:'m',b:.022,h:.9}};
function STOP3(){return[STOPM[0],1.4,STOPM[1]]}
const LV={up:0};
/* ---- the screenplay ---- */
FILM.scenes.leave=D=>{const o=D.leave={},cut=(...a)=>D.cut(...a),cue=(...a)=>D.cue(...a);D.at('pad','shout','The goodbye');/* the closed door first, while the room melts away */cut('out',D.t,{mix:1.1});const t0=D.t+.95;D.t=t0;let l;const W=D.role('w',[0,-21.4,0],'Ward'),M=D.role('m',[-.7,-23,0],'Marsh');for(const a of[W,M])a.wet(-1,.15);W.wet(t0+1,.9,9);M.wet(t0+2,.95,9);
 D.bed('rain',t0-.1,1e9,{g:.36,in:.6});const rain=D.beds.at(-1);D.bed('rotor',t0-.1,1e9,{g:.30,in:.8,vol:t=>t<o.up?lerp(.22,.42,sst(t0+3,t0+9,t)):.52*Math.exp(-Math.max(0,t-o.up-3)*.30)});const rotor=D.beds.at(-1);
 const low=t=>({t,p:[.10,-.17,.24],yaw:.75,pitch:-.42,roll:.25}),run=t=>({t,p:[.08,-.10,.25],yaw:.9,pitch:.10,roll:.2,d:.3});
 /* 1 out of the door, ready */o.open=t0+.15;D.cap(t0+1.0,3.6,'The next day, 17:10','Two miles of paperwork later');cue(t0+.1,()=>SFX.latch(1));cue(t0+.2,()=>SFX.hit(.55));o.gun=new Carry(W,'kestrel',[low(t0-3)]);
 const p0=[[0,-21.4],[.05,-18.6],[.6,-14.5],[1.9,-9.4],[STOPW[0],STOPW[1]]],a1=t0+13.6;W.go(t0-.1,'walk',p0,a1-t0+.1,{ease:.12,fade:0});W.look(t0-1,[5,1.8,1],{h:.6});W.mood(t0-1,HARD);W.lean(t0-1,.03);M.go(t0-.1,'walk',[[-.35,-23.2],[-.35,-19],[-.3,-15],[.9,-10.4],[STOPM[0],STOPM[1]]],a1-t0+.4,{ease:.12,fade:0});M.look(t0-1,'w',{h:.4});M.mood(t0-1,CALM);for(let i=0;i<19;i++)cue(t0+.9+i*.62,()=>SFX.splash(.13));
 /* 2 the helicopter */cut('heli',t0+5.0);
 /* 3 shouting against the rotor */const W3=a1-.5;cut('marsh',W3);W.clip(a1,'stand',{loop:true,fade:.4,place:[STOPW[0],STOPW[1],pi+.42]});M.clip(a1+.3,'stand',{loop:true,fade:.4,place:[STOPM[0],STOPM[1],.42]});W.look(W3-.6,'m',{d:.6,h:.8});M.look(W3,'w',{h:.8});M.mood(W3,{...DRY,AK_01_BrowDownLeft:.2,AK_02_BrowDownRight:.2},.5);D.t=W3+.65;l=D.say('l_late',.35);M.nod(l.t+.9,.05);cut('ward',D.t);W.mood(D.t-.1,SMIRK,.4);D.wait(.45);l=D.say('l_lose',.45);W.mood(l.t+1.2,{...SMIRK,AK_45_MouthSmileRight:.3},.4);
 /* 4 he runs */const r0=D.t;cut('dash',r0);W.look(r0-.42,[5.6,1.6,.4],{d:.4,h:.8});/* he turns round while she still sees his face */W.go(r0-.34,'run',[[STOPW[0],STOPW[1]],[4.6,-3.2],[5.62,-1.55]],2.57,{fade:.52,ease:.10});o.gun.keys.push(run(r0-.3));W.lean(r0,.10,.4);for(let i=0;i<7;i++)cue(r0+.05+i*.33,()=>SFX.splash(.22));M.look(r0,'w',{h:.7});D.t=r0+1.35;l=D.say('l_home',.35,{});M.lean(l.t-.1,.10,.4);
 /* 5 in the door */const s0=r0+2.75;D.t=Math.max(D.t,s0);const s1=D.t;LV.up=o.up=s1+2.35;cut('doorW',s1);const seat=t=>{const q=rise(t-o.up);return[q[0]+.42+q[3]*.4,q[2]-1.02,pi,q[1]+.42]};W.clip(s1-.05,'chair',{loop:true,fade:0,place:seat});W.lean(s1-.05,.10,.01);W.look(s1-.05,'m',{h:.9});W.mood(s1-.2,{...SMIRK,AK_45_MouthSmileRight:.25},.2);o.gun.keys.push({t:s1-2e-4,p:[.02,-.30,.27],yaw:1.15,pitch:-.12,roll:.35,d:1e-4});D.t=s1+.35;l=D.say('l_hot',.2);cue(l.t+l.d+.15,()=>SFX.clack(.5));cue(l.t+l.d+.38,()=>SFX.clack(.5));
 /* 6 up, up. He waves */const u=o.up;cut('lift',u-.15);FILM.wave(W,'R',u+.7,0,{h:.06,r:.30});FILM.wave(M,'R',u+1.7,u+8.5,{h:.03,r:.27,w:4.5});M.look(u-1,'w',{h:.95});W.look(u+2.6,[-7,3.2,-16],{d:.8,h:.7});M.mood(u,{...WARM},.6);cue(u,()=>SFX.whoosh(.7,3));cue(u+.3,()=>SFX.pad(14,[73.4,110,146.8,220],.040));cut('aloft',u+3.3);cut('down',u+5.5);
 /* 7 she stays behind */const v=u+7.5;cut('alone',v);M.look(v+.2,[-14,15,1],{d:.8,h:.85,calm:1});M.mood(v+1.1,{AK_03_BrowInnerUp:.30,AK_36_MouthPressLeft:.25,AK_37_MouthPressRight:.25,lid:.08},1.2);M.look(v+2.3,[2.6,.7,-7.2],{d:1.0,h:.65,calm:1});D.t=v+4.1;rain.e=rotor.e=D.t+.1};
}
