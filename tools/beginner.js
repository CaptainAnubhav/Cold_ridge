// A beginner who plays one mission inside the page: walks upright, reacts late, aims roughly, takes no cover. Injected by playtest.mjs; not part of the game.
// The bot in bot.js proves that the game can be finished. This one proves that it is not too hard.
window.playBeginner = (mission, maxT = 480) => {
  const A = GAME, G = A.G, P = A.P, R = Math.random, dt = 1 / 30, turn = A.angDiff, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), yawTo = (e, q) => Math.atan2(-(q.x - e.x), -(q.z - e.z));
  const late = .7 + R() * .7, shaky = .016 + R() * .022, wob = [R() * 9, R() * 9], seen = new Map();
  let T = 0, deaths = 0, low = 100, foe = null, off = [0, 0], shotT = 0, hp = 100, heard = null, quiet = 9, side = 0, path = null, still = 0, lp = [0, 0], stuck = ''; A.startMission(mission, true);
  let way = mission == 1 ? [[-1, 90], [0, 74], [0, 60], [0, 44]] : []; /* straight through the main gate */
  while (T < maxT) {
    if (G.mode == 'dead') { if (++deaths > 5) break; A.goCP(); foe = heard = path = null; seen.clear(); hp = 100; way = way.filter(q => q[1] < P.pos.z - 2) }
    if (G.mission > mission || G.mode == 'end') return { won: true, deaths, low: Math.round(low), T: Math.round(T) }; if (G.mode != 'play') break;
    T += dt; low = Math.min(low, P.hp); if (Math.hypot(P.pos.x - lp[0], P.pos.z - lp[1]) > .6) { lp = [P.pos.x, P.pos.z]; still = 0 } else if (!foe && (still += dt) > 20 && A.objs.some(o => !o.ok && o.id != 'hold')) { still = 0; stuck = `${P.pos.x.toFixed(0)},${P.pos.z.toFixed(0)}` }
    const e0 = A.eye().clone(); let best = null, bd = 1e9; for (const e of G.enemies) { if (e.dead) continue; const d = Math.hypot(e.pos.x - e0.x, e.pos.z - e0.z); if (d > (e.state == 'combat' ? 75 : 38) || Math.abs(turn(P.yaw, yawTo(e0, e.pos))) > .75) continue; if (!A.los(e0, A.V3(e.pos.x, e.pos.y + 1.4, e.pos.z))) { seen.delete(e.id); continue } if (!seen.has(e.id)) seen.set(e.id, T); if (T - seen.get(e.id) > late && d < bd) { bd = d; best = e } }
    if (best && best !== foe) off = [(R() - .5) * .18, (R() - .5) * .09]; if (!foe || foe.dead || best) foe = best;
    if (P.hp < hp - .5 && !foe) { const c = G.enemies.filter(e => !e.dead && e.state == 'combat' && e.see).sort((a, b) => a.pos.distanceTo(P.pos) - b.pos.distanceTo(P.pos))[0]; if (c) heard = { a: yawTo(e0, c.pos), at: T + .5 + R() * .4 } } hp = P.hp;
    for (const k in A.keys) A.keys[k] = false; P.fire = false; const it = G.it, o = A.objs.find(o => !o.ok && !(o.id == 'board' && A.objs.some(q => q.id == 'hold' && !q.ok)));
    if (foe) { quiet = 0; const h = foe.sol.joint(4), q = { x: h[0], z: h[2] }, f = Math.exp(-dt / .42); off = off.map(v => v * f); const y = yawTo(e0, q), ty = y + off[0] + Math.sin(T * 2.1 + wob[0]) * shaky + Math.sin(T * 5.3 + wob[1]) * shaky * .5, tp = Math.atan2(h[1] - e0.y, Math.hypot(q.x - e0.x, q.z - e0.z)) + off[1] + Math.sin(T * 1.7 + wob[1]) * shaky * .7;
      P.yaw += clamp(turn(P.yaw, ty), -3.2 * dt, 3.2 * dt); P.pitch += clamp(tp - P.pitch, -2 * dt, 2 * dt); shotT -= dt; if (shotT < 0 && Math.abs(turn(P.yaw, y)) < .09) { P.tap = .1; shotT = .26 + R() * .16 } if (R() < dt * .6) side = [0, 0, 1, -1][R() * 4 | 0]; A.keys.KeyD = side > 0; A.keys.KeyA = side < 0 }
    else if ((quiet += dt) && heard && T > heard.at) { quiet = 0; P.yaw += clamp(turn(P.yaw, heard.a), -3 * dt, 3 * dt); if (Math.abs(turn(P.yaw, heard.a)) < .05) heard = null }
    else if (it && !/Take down|Longbow|tags|log|folder|letter|notebook|plan|third/.test(it.t)) { P.yaw = yawTo(e0, it.p); P.pitch = Math.atan2(it.p.y - e0.y, Math.hypot(it.p.x - e0.x, it.p.z - e0.z)); A.keys.KeyE = !P.used }
    else if (quiet > 1.2 && (way[0] || o)) { let g = way[0]; if (g && Math.hypot(g[0] - P.pos.x, g[1] - P.pos.z) < 1.6) { way.shift(); g = null }
      else if (!g) { let q = o.id == 'free' && A.DOORS.cell.want ? [46.4, -54] : o.id == 'hold' ? [26, -108] : o.id == 'board' ? [23.5, -113] : [o.p.x, o.p.z]; if (!path?.length || T % 3 < dt) path = A.findPath(P.pos.x, P.pos.z, ...q) || []; while (path.length && Math.hypot(path[0][0] - P.pos.x, path[0][1] - P.pos.z) < .6) path.shift(); g = path[0]; if (!g) { P.yaw = yawTo(e0, o.p); P.pitch = Math.atan2(o.p.y - e0.y, Math.hypot(o.p.x - e0.x, o.p.z - e0.z)) } }
      if (g) { const y = Math.atan2(-(g[0] - P.pos.x), -(g[1] - P.pos.z)); P.yaw += clamp(turn(P.yaw, y + Math.sin(T * .8 + wob[0]) * (way[0] ? .35 : .14)), -2.6 * dt, 2.6 * dt); P.pitch *= .9; const m = turn(P.yaw, y); A.keys.KeyW = Math.abs(m) < 1; A.keys.KeyA = m > .25; A.keys.KeyD = m < -.25 } }
    A.step(dt) }
  return { won: false, deaths, low: Math.round(low), T: Math.round(T), stuck, at: `${P.pos.x.toFixed(0)},${P.pos.z.toFixed(0)}`, left: A.objs.filter(o => !o.ok).map(o => o.id).join() } };
