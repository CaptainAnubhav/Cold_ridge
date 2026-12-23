// A bot that plays the campaign inside the page. Injected by playtest.mjs; not part of the game.
// Timers run on game time so ten minutes of play takes seconds.
window.Q=[];let ST_=0;window.setTimeout=(f,ms=0)=>{Q.push([ST_+ms/1000,f]);return 0};
const tick=dt=>{ST_+=dt;for(let i=Q.length-1;i>=0;i--)if(Q[i][0]<=ST_){const f=Q[i][1];Q.splice(i,1);f()}};
window.playBot=(m,god,maxT)=>{Q.length=0;const A=GAME,G=A.G,P=A.P,log=[];if(m)A.startMission(m);let path=null,pi=0,rep=0,t=0,last='',stuck=0,lp=[0,0],minhp=100;const E=A.eye;const dt=1/30;let fired=0,lastk=0;
 const N=Math.floor(maxT/dt);for(let i=0;i<N;i++){t+=dt;tick(dt);if(god)P.hp=100;minhp=Math.min(minhp,P.hp);if(G.mode!='play')break;const o=A.objs.find(o=>!o.ok&&!(o.id=='board'&&A.objs.some(q=>q.id=='hold'&&!q.ok)));if(o&&o.id!==last){log.push([Math.round(t),'obj',o.id,G.stats.kills]);last=o.id;path=null;rep=0}
  A.keys.KeyE=false;A.keys.KeyW=false;P.fire=false;P.adsWant=false;
  /* fight visible enemies */let tg=null,bd=60;const ey=E().clone();for(const e of G.enemies){if(e.dead)continue;const h=e.sol.joint?A.V3(...e.sol.joint(4)):A.V3(e.pos.x,e.pos.y+1.36-.33*e.sol.cr,e.pos.z);/* the chest, wherever the posture puts it */const d=h.distanceTo(ey);if(d<bd&&A.los(ey,h)){bd=d;tg=h}}
  if(tg){if(P.cur!='kestrel'&&P.inv.kestrel.mag+P.inv.kestrel.res>0)A.swap('kestrel');/* like a player, it corrects for the kick it sees */const dx=tg.x-ey.x,dz=tg.z-ey.z,yaw=Math.atan2(-dx,-dz)-(P.ry||0),pit=Math.atan2(tg.y-ey.y,Math.hypot(dx,dz))-(P.rp||0);const a=A.angDiff(P.yaw,yaw);P.yaw+=Math.max(-.13,Math.min(.13,a));P.pitch+=Math.max(-.13,Math.min(.13,pit-P.pitch));P.adsWant=true;P.crTog=true;if(Math.abs(a)<.025){fired+=dt;if(fired>.25&&i%4==0)P.fire=true}else fired=0;A.step(dt);continue}P.crTog=false;
  if(!o){/* everything done: the story goes on by itself */A.step(dt);continue}const it=G.it;if(it&&it.t!='Take down'){A.keys.KeyE=!P.used;const q=it.p,dx=q.x-ey.x,dz=q.z-ey.z;P.yaw=Math.atan2(-dx,-dz);P.pitch=Math.atan2(q.y-ey.y,Math.hypot(dx,dz));A.step(dt);continue}
  let gx=o.p.x,gz=o.p.z;if(o.id=='in'){gx=70;gz=28}if(o.id=='free'&&A.DOORS.cell.want){gx=46.4;gz=-54}if(o.id=='hold'){gx=26;gz=-108}if(o.id=='board'){gx=23.5;gz=-113}
  rep-=dt;if(!path||rep<0){path=A.findPath(P.pos.x,P.pos.z,gx,gz);pi=0;rep=3;if(!path){log.push([Math.round(t),'NOPATH',o.id,P.pos.x|0,P.pos.z|0]);break}}
  while(pi<path.length&&Math.hypot(path[pi][0]-P.pos.x,path[pi][1]-P.pos.z)<.4)pi++;if(pi<path.length){const dx=path[pi][0]-P.pos.x,dz=path[pi][1]-P.pos.z;P.yaw+=A.angDiff(P.yaw,Math.atan2(-dx,-dz));P.pitch*=.9;A.keys.KeyW=true}else{const dx=o.p.x-P.pos.x,dz=o.p.z-P.pos.z;P.yaw=Math.atan2(-dx,-dz);P.pitch=Math.atan2(o.p.y-ey.y,Math.hypot(dx,dz))}
  if(i%90==0){if(Math.hypot(P.pos.x-lp[0],P.pos.z-lp[1])<.3&&A.keys.KeyW){stuck++;log.push([Math.round(t),'stuck',+P.pos.x.toFixed(1),+P.pos.z.toFixed(1)])}lp=[P.pos.x,P.pos.z];if(stuck>4)break}
  A.step(dt)}
 return{mode:G.mode,t:Math.round(t),mission:G.mission,log,stats:G.stats,minhp:Math.round(minhp),hp:Math.round(P.hp),enemies:G.enemies.filter(e=>!e.dead).length,ammo:JSON.stringify(P.inv),alive:G.ally&&!G.ally.dead,left:A.objs.filter(o=>!o.ok).map(o=>o.id)}}
