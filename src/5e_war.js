/* ---------- the film: the street that Ward dreams of ---------- */
/* The street runs north, towards the enemy. Ward and Ben Whitaker kneel behind a broken wall at z 0. The shell lands at HIT. The same set is used again for what he sees in the helicopter. */
{const{hash,Puffs,Carry,halo,dome,FEAR,HARD,PAIN,CALM}=FILM,HIT=[-3.4,.6,-8.2],WRECK=[3.7,0,-8.8],_v=V3(),SEAT=[-.55,1.0,Math.PI],pi=Math.PI;
/** A house front along the street at x, in bays of 2.6 m, with holes where the shells went in. s: which side the rooms are on */
function ruin(P,x,z0,n,fl,m,s,k,c){for(let i=0;i<n;i++)for(let f=0;f<fl;f++){const z=z0-i*2.6,y=f*3.15,h=hash(i*3.7+f*11.3+k),up=f==0||hash(i*3.7+(f-1)*11.3+k)>(f-1)*.30;if(!up)break;const there=f==0||h>f*.30,w=(a,b,q,d,o={})=>P.w(m,x-.19,x+.19,a,b,z-d,z-q,{c,dirty:1,...o});
  if(!there){/* a jagged edge */for(let j=0;j<5;j++)w(y-.1,y+hash(i*7+j+k)*1.3,j*.52,(j+1)*.52)}else{w(y,y+3.15,0,.62);w(y,y+.95,.62,2.6);w(y+2.4,y+3.15,.62,2.6);P.w('slab',x-.27,x+.27,y+.93,y+1.02,z-2.6,z-.62,{dirty:1});if(h>.62&&f)P.w('wood',x+s*.1,x+s*.16,y+1.0,y+2.4,z-2.55,z-.66,{c:[.5,.45,.4]})}
  if(there||f==0){P.w('concrete',Math.min(x,x+s*4.6),Math.max(x,x+s*4.6),y+3.0,y+3.16,z-2.6,z,{c:[.6,.56,.52]});P.w(m,x+s*4.6-.1,x+s*4.6+.1,y,y+3.1,z-2.6,z,{c:c.map(v=>v*.55)})}}}
FILM.sets.war={o:{far:95,stage:{key:.18,amb:.8,sat:.86,con:1.10,tintS:new T.Color('#c9a184'),tintH:new T.Color('#ffe6c6'),fog:[[.105,.082,.068],[.105,.082,.068],.030,.05,0]}},
async build(P,R,D){const w=(...a)=>P.w(...a),o=D.war,r=(i,a,b)=>a+(b-a)*hash(i);
 w('gravel',-26,26,-.2,0,-62,16,{c:[.80,.70,.60]});ruin(P,-6.6,6,17,3,'concrete',-1,1.3,[.78,.70,.62]);ruin(P,8.2,3,16,3,'brick',1,5.1,[.80,.70,.62]);await FILM.rest();
 /* a tower at the end of the street, with the sky burning behind it */w('concrete',-3.2,1.6,0,15.5,-55,-50,{c:[.5,.44,.4]});w('concrete',-2.6,.2,15.5,19,-54.4,-51,{c:[.5,.44,.4]});w('concrete',-9,-3.2,0,8.6,-56,-50,{c:[.5,.44,.4]});w('concrete',1.6,9,0,5.8,-56,-50,{c:[.5,.44,.4]});
 /* the wall */for(let i=0;i<13;i++){const x=-3.9+i*.40,h=(x>-1.9?.78:.95)+.30*(hash(i*2.3)-.35)+(i<3?.5-i*.12:0);w('brick',x,x+.40,0,h,-.46,-.14,{c:[.86,.74,.66],dirty:1});if(hash(i+.4)>.5)w('brick',x+.06,x+.30,h,h+.07+hash(i)*.05,-.43,-.18,{c:[.8,.7,.62],ry:.3})}
 /* rubble */for(let i=0;i<(LITE?90:210);i++){const side=i%3,x=side==0?r(i,-6.3,-3.6):side==1?r(i,4.6,8):r(i,-6,7),z=r(i+.5,-34,7),s=side==2?r(i+.2,.05,.20):r(i+.2,.12,.62),near=Math.abs(x+.5)<1.6&&z>-1.2&&z<2;if(near)continue;P.w(['brick','concrete','slab'][i%3],x,x+s*1.5,-.04,s*.7,z,z+s,{c:[.75,.66,.58],ry:hash(i+.7)*3,rz:(hash(i+.9)-.5)*.9,dirty:1})}
 for(const[x,z,l,a,b]of[[-5.0,-4.2,4.2,.5,.5],[5.6,-3.4,3.6,-.6,1.2],[-4.4,-15,5,.4,.2],[6.2,-19,4.4,-.5,.9]]){const n=box('wood',x,.9,z,.16,.12,l,{col:false,c:[.45,.40,.36],rx:a,ry:b,snow:0});void n}for(const[x,z,a]of[[-5.4,-9,.10],[6.6,-14,-.16],[-5.2,-26,-.06]]){cyl('steel',x,2.7,z,.07,5.6,{rz:a,c:DARK,snow:0})}
 P.flush();await FILM.rest();for(const[x,z,s,q]of[[-5.4,1.7,.8,.3],[4.7,-1.4,.7,1.7],[-4.9,-11.4,1.1,2.4],[5.9,-9.6,.9,.8],[2.9,3.2,.5,2]])P.put(q>1?'rock_a':'rock_b',x,-.08,z,q,s);P.put('barrier_plain',-4.6,0,-.35,.12);P.put('barrier',2.7,0,-15,1.2);for(const[x,z]of[[4.9,.7],[5.3,1.1]])P.put('barrel_old',x,0,z,x);P.put('tyre',1.9,.12,-6.1,.5).rotation.x=pi/2;
 /* what is left of a car */await P.props('car');{const c=P.put('car',WRECK[0],-.10,WRECK[2],.7,[1,1.12,1]);const burnt=P.mat({color:0x171310,roughness:.95,metalness:.2});c.traverse(m=>{if(m.isMesh)m.material=burnt});c.rotation.z=.05}
 dome(P,{lo:'#4a3429',mid:'#2d2725',top:'#14161b',cl:.85,glow:[[.05,.10,-1],'#ff8640',1.05]});
 /* fires that burn all the time */const F=P.fires=new Puffs();F.blaze([WRECK[0],.55,WRECK[2]],2.0,2.6,LITE?22:40).plume([WRECK[0],1.7,WRECK[2]],1.5,13,LITE?14:26,[.035,.030,.027]).blaze([-7.2,3.4,-11.6],1.5,1.8,14).plume([-7.4,5.0,-12],1.2,11,10,[.04,.034,.03]).blaze([9.2,1.2,-20],2.2,2.4,14).blaze([-1.4,.2,-49],7,7,16).plume([-1.4,6,-49],6,26,16,[.05,.036,.028]).blaze([-2.2,.02,-12.5],.7,.6,8).blaze([1.2,.02,-17],.9,.8,8);
 /* smoke that drifts across the street */for(let i=0;i<(LITE?10:20);i++){const l=9+hash(i)*5;F.emit('smoke',{t:-hash(i+.3)*l-9,every:l,l,p:[r(i+.1,-9,9),r(i+.6,.2,1.6),r(i+.2,-26,-3)],v:[.55+hash(i+.8)*.4,.10,.15],s:[1.6,6.5],k:.26,c:[.30,.20,.14]})}
 /* ash and sparks in the air near the camera */for(let i=0;i<70;i++){const l=3+hash(i)*3;F.emit('spark',{t:-hash(i+.3)*l-6,every:l,l,p:[r(i+.1,-4,4),r(i+.6,.2,2.4),r(i+.2,-5,3)],v:[.5,.25+hash(i+.9)*.5,.2],g:.1,s:[.008,.004],k:2.4,c:[1.5,.5,.10]})}
 /* bullets. out: ours, in: theirs */const tr=(t,p,q,k=5)=>{const d=q.map((v,i)=>v-p[i]),l=Math.hypot(...d),v=145;F.emit('spark',{t,l:l/v,p,v:d.map(x=>x/l*v),s:[.030,.022],k,c:k>5?[2.2,.8,.25]:[1.9,1.3,.5]})};for(const b of o.shots)for(let i=0;i<b.n;i++){const t=b.t+i*.095,e=[b.q[0]+(hash(i+b.t)-.5)*b.s,b.q[1]+(hash(i*2+b.t)-.5)*b.s*.5,b.q[2]+(hash(i*3+b.t)-.5)*b.s];tr(t,b.p,e,b.in?7:5);if(!b.in)F.emit('fire',{t,l:.055,p:b.p,v:[0,0,-3],s:[.34,.18],k:3});if(b.in){/* it hits something */const T_=t+Math.hypot(...e.map((v,j)=>v-b.p[j]))/145;for(let j=0;j<5;j++)F.emit('bit',{t:T_,l:.7,p:e,v:[(hash(i+j)-.5)*3,1.5+hash(j+i*3)*2.6,(hash(i*5+j)-.3)*3],g:9.8,s:[.03,.02],c:[.45,.34,.26]});F.emit('smoke',{t:T_,l:.8,p:e,v:[0,.7,.5],s:[.08,.55],k:.5,c:[.42,.32,.24],d:1.5})}}
 F.mesh(P);
 /* the shell */const B=P.blast=new Puffs(),t=o.boom,dir=(i,up=.2)=>{const a=hash(i)*6.283,e=up+hash(i+.5)*(1-up),c=Math.sqrt(1-e*e);return[Math.cos(a)*c,e,Math.sin(a)*c]};
 for(let i=0;i<84;i++){const d=dir(i,.05),v=5+hash(i+.2)*13;B.emit('fire',{t:t+hash(i+.7)*.05,l:1.5+hash(i+.3)*1.9,p:HIT.map((q,e)=>q+d[e]*.5),v:d.map(q=>q*v),d:2.6,g:-2.2,s:[1.6,6.2],k:1.5})}for(let i=0;i<46;i++){const d=dir(i+.4,.15),v=4+hash(i+.2)*9;B.emit('smoke',{t:t+.06+hash(i)*.2,l:5+hash(i+.3)*4,p:HIT.map((q,e)=>q+d[e]),v:d.map(q=>q*v),d:1.6,g:-.35,s:[1.5,7.5],k:.80,c:[.055,.045,.038]})}
 for(let i=0;i<190;i++){const d=dir(i+.9,.02),v=8+hash(i+.2)*26;B.emit('spark',{t,l:.9+hash(i+.3)*1.6,p:HIT,v:d.map(q=>q*v),d:.7,g:9,s:[.035,.018],k:5,c:[2,.8,.22]})}for(let i=0;i<170;i++){const d=dir(i+.6,.12),v=6+hash(i+.2)*19;B.emit('bit',{t,l:1.6+hash(i+.3)*1.8,p:HIT.map((q,e)=>q+d[e]*.8),v:d.map(q=>q*v),d:.25,g:11,s:[.05+hash(i+.8)**3*.34,.04],c:[.30,.23,.18]})}
 for(let i=0;i<34;i++){const a=hash(i+.1)*6.283,v=13+hash(i)*9;B.emit('smoke',{t:t+.03,l:3+hash(i+.3)*3,p:[HIT[0],.5,HIT[2]],v:[Math.cos(a)*v,.8,Math.sin(a)*v],d:1.9,s:[.9,5.2],k:.62,c:[.30,.215,.155]})}B.mesh(P);
 P.lamps({far:26});P.li.sky.color.set(0x8c8a90);P.li.sky.groundColor.set(0x4a3628);P.li.sky.intensity=2.5;P.env('#3a2d26',.9,[[9,4,'#ff9a55',1.5,1.5,1.2,-6],[8,8,'#6a5548',.9,0,6,0,pi/2],[3,3,'#8fa3bf',1.2,-5,3,4,0,pi*.7]]);
 const soot=.75;await P.cast('w','Ward','ward_war',R.w,{soot});P.carry('w',o.gunW);await P.cast('b','Whitaker','ward_war',R.b,{soot:.6});P.carry('b',o.gunB);await P.cast('x','Soldier','ward_war',R.x,{soot});P.carry('x',o.gunX);await P.cast('y','Soldier','ward_war',R.y,{soot});P.carry('y',o.gunY);await P.cast('z','Soldier','ward_war',R.z,{soot});P.carry('z',o.gunZ);P.halo=halo(P,[WRECK[0],1.5,WRECK[2]],9,'#ff7a2a',.16)},
things(t,P,D,cut){const o=D.war,fl=(k,s=9)=>.72+.5*FILM.wob(t*s*2.2,k)+.28*Math.sin(t*s*1.7+k)*FILM.wob(t*s,k+4)*2,x=t-o.boom,bl=x<0?0:Math.exp(-x*2.6)*(1-.25*FILM.wob(t*22,3)),after=x>0?1:0,lit=(n,c,i,p,q,a,s,d)=>P.lit(n,c,i,p,q,a,s,d);
 lit('key',0xffa060,(620+after*380)*fl(1),[WRECK[0]-after*4.6,2.3+after*.6,WRECK[2]+after*1.4],[-.55,.85,.6],.62,.6);{/* a little cold daylight from the side of the camera, so that faces can be read */const F=FILLS[cut.n];F?lit('map',0xb4c4dc,F[0],F.slice(1,4),F.slice(4,7),.6,.8):lit('map',0x93a9cc,190,[-3.5,7.5,10],[0,.4,-3],.85,.8)}lit('rimW',0xff7a30,240*fl(2),[-6.0,3.8,-10.5],[-1,.6,-3],.9,.7);lit('hall',0xff7a30,420*fl(3,7),[8.0,2.4,-19.4],[0,.6,-14],1,.7);lit('wash',0xff8236,900*fl(4,6),[-1.4,6,-46],[-1,2,-30],1.1,.8);
 /* the blast */lit('rimM',0xffb070,bl*24000,[HIT[0],2.6,HIT[2]],[0,.6,1.5],1.2,.4);lit('far',0xff9a50,bl*9000,[HIT[0],2.2,HIT[2]]);
 /* shots light up those who fire */let mz=0;for(const b of o.shots)if(!b.in&&Math.abs(b.p[0]+.55)<2){const k=t-b.t;if(k>0&&k<b.n*.095&&(k/.095)%1<.45)mz=1}lit('bounce',mz?0xffc070:0xff7a30,mz?9:3.2*fl(5),mz?[-.5,1.45,-.2]:[2.0,.5,-3]);
 for(const q of[P.fires.m,P.blast.m]){q.uniforms.uLit.value.setRGB(.42,.27,.19);q.uniforms.uFl.value.set(HIT[0],1.6,HIT[2],bl*60)}P.halo.k.value=.16*fl(1);const eye=cut.n=='eyes'?1:0;P.A.w.fire.value=eye*(1.2+.5*fl(6));P.A.b.fire.value=.1;/* everybody trembles when it hits */}};
/* [strength, from, to] */
const FILLS={ward:[22,-1.7,2.1,-1.0,-.4,.9,.6],ben:[90,-2.6,3.0,1.4,1.2,.9,-.4],benUp:[13,-1.0,1.8,-.2,.5,.95,1],wardUp:[12,.9,1.9,-.4,-.2,.95,.8],eyes:[1.4,-.9,1.4,.0,-.4,.95,.62],over:[7,-.85,.95,1.55,.36,1.0,.5]};
/* ---- cameras ---- */
const quake=o=>t=>.02+(t>o?1.3*Math.exp(-(t-o)*1.5):0);
FILM.shots.war={
 street:{p:[1.75,.62,4.6],l:[-.2,1.05,-8],p2:[1.35,.70,3.5],l2:[-.1,1.15,-8],f:42,d:5,o:[0,1,-5],b:.006,h:2.4},
 ward:{p:[-1.22,1.10,-1.02],l:[-.42,.95,.62],p2:[-1.10,1.08,-.86],f:31,d:4,o:'w',b:.030,h:2.6},
 ben:{p:[-1.62,1.30,2.25],l:[1.9,1.05,-2.6],p2:[-1.50,1.26,2.15],l2:[.50,.96,.95],f:40,d:2.6,ease:1,o:'b',b:.020,h:2.6},
 benUp:{p:[-.46,1.08,.02],l:[.47,.97,1.0],p2:[-.40,1.07,.06],f:30,d:4,o:'b',b:.035,h:2.4},
 wardUp:{p:(t,e)=>[e.w.x+.95,e.w.y+.10,e.w.z-.62],l:(t,e)=>[e.w.x,e.w.y-.03,e.w.z],f:28,d:3,o:'w',b:.035,h:2.4},
 wide:{p:[-.95,1.18,2.7],l:[-.95,1.02,.2],p2:[-1.0,1.14,2.45],f:26,d:1.7,o:'w',b:.045,h:2},
 blast:{p:[1.15,.95,4.3],l:[-1.9,2.3,-7.5],p2:[1.25,1.0,4.8],f:48,d:3,o:[-3,1,-7],b:.004,h:1.5},
 eyes:{p:(t,e)=>[e.w.x-.13,e.w.y+.015,e.w.z-.43],l:(t,e)=>[e.w.x,e.w.y-.004,e.w.z],f:27,f2:8,ease:1,d:7,o:'w',b:.018,h:.5,near:.03},
 /* later, in the helicopter */over:{p:[-.30,.20,1.05],l:[.09,.86,.74],p2:[-.28,.22,1.02],f:46,d:3,o:'b',b:.02,h:3,roll:.16},flames:{p:[1.4,.5,-2.6],l:[3.2,1.5,-8.6],f:34,d:3,b:.006,h:3}};
/** What the war needs to know before it is built: who fires when, and where the rifles are. t0: when it begins */
function war(D,t0,boom){const low=(t=t0-3)=>({t,p:[.10,-.17,.24],yaw:.75,pitch:-.42,roll:.25}),aim=(t,yaw=0,pitch=0)=>({t,p:[.13,.13,.44],yaw,pitch,d:.35}),run_=t=>({t,p:[.08,-.10,.25],yaw:.9,pitch:.10,roll:.2});const o=D.war={boom,shots:[]},R=(k,s,w)=>D.role(k,s,w);
 o.w=R('w',SEAT,'Ward');o.b=R('b',[.85,1.25,pi*1.42],'Whitaker');o.x=R('x',[-4.55,.42,pi],'Soldier');o.y=R('y',[-3,-4,0]);o.z=R('z',[3,-4,0]);o.low=low;o.aim=aim;o.run=run_;
 for(const k of'wbxyz')o[k].clip(t0-3,'crouch',{loop:true,at:hash(k.charCodeAt(0))*2});
 o.gunW=new Carry(o.w,'kestrel',[low()]);o.gunB=new Carry(o.b,'kestrel',[low()]);o.gunX=new Carry(o.x,'kestrel',[aim(t0-3)]);o.gunY=new Carry(o.y,'kestrel',[run_(t0-3)]);o.gunZ=new Carry(o.z,'kestrel',[run_(t0-3)]);return o}
const FAR=[[-1.5,1.6,-34],[2.6,4.6,-30],[-5,4.8,-26],[5.6,5,-24]];
/** Theirs: bullets that come in and hit near q. */
const incoming=(D,o,t,n,k,q,s=.6)=>{o.shots.push({t,n,p:FAR[k],q,s,in:1});D.cue(Math.max(0,t-.05),()=>{SFX.burst(n,.75,.55);SFX.whiz(.35)});D.cue(t+.24,()=>SFX.chip(.45))},outgoing=(D,o,t,n,p,q)=>{o.shots.push({t,n,p,q,s:1.2});D.cue(t,()=>SFX.burst(n,Math.abs(p[0]+.55)<2?.12:.35,Math.abs(p[0]+.55)<2?.8:.5))};
FILM.scenes.war=D=>{D.at('war','war','The street');const t0=D.t,B=t0+15.6,o=war(D,t0,B),W=o.w,N=o.b,cut=(...a)=>D.cut(...a),cue=(...a)=>D.cue(...a),{low,aim}=o;let l;
 D.fades.push({t:t0,d:0,v:1});D.fade(t0+.7,1.5,0);const L0=D.beds.length;D.bed('wind',t0,B,{g:.5,in:1.5});D.bed('war',t0,B+.1,{g:1,in:2.2});D.bed('fire',t0,B+7,{g:.8,in:2});
 cue(t0+.25,()=>SFX.boom(.22));cue(t0+1.5,()=>SFX.burst(6,1,.7));cue(t0+3.9,()=>SFX.boom(.3));cue(t0+6.6,()=>SFX.burst(7,.9,.6));cue(t0+9.4,()=>SFX.boom(.35));cue(t0+11.2,()=>SFX.burst(5,.9,.6));
 /* 1 the street. Two come running back */
 cut('street',t0);o.y.go(t0,'run',[[2.6,-25],[.6,-14],[-1.6,-7.5],[-3.9,-1.2]],8.4,{at:.3});o.z.go(t0+.1,'run',[[5.2,-22],[2.1,-13.5],[1.9,-5],[2.3,2.2],[2.9,7]],9.6);W.look(t0,[0,1.4,-20]);N.only=[t0+7.0,1e9];o.y.look(t0,null);o.z.look(t0,null);o.x.look(t0,[-1,1.5,-30]);
 o.gunW.keys=[aim(t0-3,.05,.02),{...low(t0+3.4),d:.3},{...aim(t0+5.6,.1,.03)},{...low(t0+6.6),d:.3}];W.clip(t0-3,'crouch',{loop:true});W.lean(t0,-.05);for(const t of[1.1,2.5])outgoing(D,o,t0+t,5,[-.62,1.28,-.35],[.6,1.8,-32]);for(const t of[.7,2.0,4.4,6.0,9.0,11.4])outgoing(D,o,t0+t,4,[-4.70,1.32,-.55],[-1.2,1.6,-32]);
 incoming(D,o,t0+1.7,5,0,[1.6,.05,-5.5],2.2);incoming(D,o,t0+2.9,6,1,[-1.6,.85,-.45],1.0);D.t=t0+2.35;D.say('w_contact',.35,{how:'war'});W.lean(t0+3.3,.30,.35);
 /* 2 Ward, behind the wall */
 cut('ward',D.t);incoming(D,o,D.t+.25,5,1,[-.9,1.02,-.46],.7);W.mood(D.t-1,HARD);W.look(D.t+.1,[-4.5,1.7,-.6],{d:.3,h:.95});W.lean(D.t+.1,.02,.4);D.wait(.75);l=D.say('w_low',.45,{how:'war'});W.look(l.t+1.2,[1.5,1.5,-3],{d:.35,h:.9});incoming(D,o,l.t+1.0,4,3,[-1.6,.9,-.45],.6);
 /* 3 Ben */
 const n0=D.t-.2;cut('ben',D.t);N.only=[n0-1,1e9];N.go(n0-1,'run',[[4.4,-9.5],[2.2,-3.4],[1.75,.10],[.95,1.20]],3.3,{ease:.1});N.look(n0-1,[0,1,1]);N.clip(n0+2.3,'crouch',{loop:true,fade:.35,place:[.85,1.25,pi*1.42]});o.gunB.keys=[o.run(t0-3),{...low(n0+2.2),yaw:.5}];W.look(D.t+.2,'b',{d:.4});W.lean(D.t,.12,.6);incoming(D,o,D.t+.9,6,0,[2.6,.1,-1.6],1.4);
 D.wait(2.45);cut('benUp');/* he turns to him */W.clip(D.t,'crouch',{loop:true,fade:0,place:[-.62,.98,pi*.60]});W.look(D.t,'b',{d:.01,h:.95});W.lean(D.t-.01,-.05,.01);N.look(D.t-.3,'w',{d:.25});N.mood(D.t-.4,{...FEAR,wide:.6});l=D.say('w_move',.25,{how:'war'});N.look(l.t+1.0,[1.5,1.3,3],{d:.3});
 cut('wardUp');W.mood(D.t-.2,HARD);l=D.say('w_go',.1,{how:'war'});W.nod(l.t+.2,.10,.4);
 /* 4 something is falling */
 const s0=l.t+l.d+.1;cue(s0-.3,()=>SFX.fall(1.75));D.t=s0;D.say('w_inc',0,{how:'war'});W.clip(s0+.3,'crouch',{loop:true,fade:0,place:[-.62,.98,pi*.86]});W.look(s0+.35,[-2.6,7,-8],{d:.45,h:1});W.mood(s0+.45,FEAR,.35);W.lean(s0+.3,-.10,.5);N.go(s0-.1,'run',[[.90,1.30],[1.5,2.6],[1.7,6.4]],2.2);N.look(s0,null);
 /* 5 */
 const b=s0+1.45;o.boom=b;D.beds[L0].e=b;D.beds[L0+1].e=b+.1;D.beds[L0+2].e=b+8;cut('blast',b-.10,{shake:quake(b)});cue(b,()=>{SFX.boom(1.25);SFX.hit(.7)});cue(b+.05,()=>SFX.ring(7.5,1.2));W.look(b,[-3.4,1.6,-8.2],{h:.9,calm:1});W.lean(b,.16,.25);o.gunW.keys.push({...low(b+.1),p:[.12,-.30,.20],pitch:-.7});
 /* 6 the fire in his eyes, and the screams */
 const e=b+2.35;cut('eyes',e);W.mood(e-.1,{...FEAR,AK_25_JawOpen:.16},.05);W.look(e-.1,[-3.0,1.35,-7.5],{calm:1,h:.95});for(const[t,p,g,s]of[[.2,430,.30,-.5],[1.0,520,.22,.6],[1.9,380,.30,.3],[2.5,610,.16,-.7],[3.4,450,.24,.5],[4.3,560,.20,-.2]])cue(e+t,()=>SFX.cry(g,p,1.0+t*.08,s));for(const t of[.4,1.5,2.6,3.7,4.6,5.4])cue(e+t,()=>SFX.heart(.55));
 D.t=e+1.0;D.say('w_medic',.55,{how:'far'});D.say('w_stay',.5,{how:'far'});D.alarm=D.beds[D.beds.push({n:'alarm',t:D.t-.5,e:D.t+2,vol:t=>clamp((t-D.alarm.t)/2.2,.04,1)})-1];cue(D.t+.5,()=>SFX.suck(1.2,.5));D.t+=1.75};
FILM.war={war,SEAT,HIT,WRECK,ruin};}
