/* ---------- Lola and Câine (1 December 2026) ----------
   Lola is Boon's cat, Câine is Killer's dog. On the first level a Christmas tree waits near the start, with a pair of
   boots of each hero under it and a glowing gift in each pair. A power (✕ or □, as for the monsters) opens a gift:
   the animal jumps out, walks after its hero and defends him on its own:
   - (2 December 2026) both guard a circle around their hero (guard) and kill in one hit everything dangerous in it (petFoes):
     Câine runs and pees on it (two pees: wet, then fire, I6). Lola (I5, 3 December 2026) turns her back to it, lifts her tail and
     lets go a green cloud: everything inside the cloud turns to ash, in slow motion (slowMo), and crumbles away. The diamonds stay for the heroes.
   Once out, they stay for the whole first level. From level 2 (I10, 3 December 2026) a hero calls his own pet with L2 for
   CONFIG.pets.buy.cost crystals (his own); it stays buy.time seconds, then goes, and can be called again (buyPet). The crystals are
   gone, so George (updateGeorge, teamFound) comes only when the team still holds its 15 and 30. CONFIG.pets.keep = true brings back
   the old way: once out of the gifts, they come along on every level (saved as g2.pets).
   The pictures come from the approved Krea pictures (art/krea-ref/caine-3d.jpg, lola-3d.jpg, pui-lola-3d.jpg,
   brad-craciun.jpg, cadouri-*.jpg): pet_dog, pet_lola, xmas_tree, gift_k, gift_b, boots_k, boot_b. */

const PET_KIND = ['lola', 'dog'];                 // by hero: Boon (0) gets Lola, Killer (1) gets Câine
function petsOn() { return isLupta() && CONFIG.pets && CONFIG.pets.on; }
function petsSaved() { const sl = Save.slot(); return !!(sl && sl.pets); }
function petFree(L, x, y, r) {
  if (x < 80 || y < L.top + 80 || x > L.W - 80 || y > L.H - 80) return false;
  for (let j = 0; j <= 8; j++) {                                        // the place and a ring around it: no water, no wall
    const a = j * TAU / 8, px = j ? x + Math.cos(a) * r : x, py = j ? y + Math.sin(a) * r * 0.6 : y;
    if (L.grid[L.ci(px, py)] !== 0) return false;
  }
  for (const s of L.solids) if (dist(x, y, s.x, s.y) < s.r + r) return false;
  for (const s of L.stars) if (dist(x, y, s.x, s.y) < 330) return false;
  return true;
}
/* At the start of a level (and again after "Încă o dată!"). */
function petsStart() {
  const L = P.L; P.pets = []; P.clouds = []; P.ashes = []; P.puddles = []; P.drops = []; P.xmas = null; P.petHint = [false, false];
  if (!petsOn() || P.boss) return;
  if (L.def.key === CONFIG.pets.giftLevel) {
    const sx = L.spawn.x, sy = L.spawn.y;
    for (let t = 0; t < 120 && !P.xmas; t++) {                                  // the tree: a free place a few steps from the start, with room for the two gifts
      const a = -1.2 + (t % 10) * 0.25, d = 330 + (t / 10 | 0) * 50, x = sx + Math.cos(a) * d, y = sy + Math.sin(a) * d - 60;
      if ([150, 260].some(u => L.grid[L.ci(x, y - u)] !== 0 || L.stars.some(st => dist(x, y - u, st.x, st.y) < 260))) continue;      // the tree is tall: nothing behind its top either
      if (!petFree(L, x, y, 110) || !petFree(L, x - 170, y + 90, 70) || !petFree(L, x + 170, y + 90, 70) || bandSide(L, x, y) !== 0) continue;
      P.xmas = { x, y, gifts: [{ k: 1, x: x - 170, y: y + 90, open: false, t: 0, sweep: '' }, { k: 0, x: x + 170, y: y + 90, open: false, t: 0, sweep: '' }] };      // Killer's boots on the left, Boon's on the right (as in the picture)
    }
    if (P.xmas) return;
  }
  if (CONFIG.pets.keep && petsSaved()) for (const k of [0, 1]) { const h = P.heroes[k]; addPet(k, h.x - 70, h.y + 30, false); }
}
/* ---------- the filmed movement (CONFIG.pets.anim, art/krea/anim_*) ---------- */
/* Which move a pet shows: running or walking by its real speed, barking or meowing while it says something and stands, else standing and breathing. */
function petAnimOf(p) {
  const A = CONFIG.pets.anim, sp = p.spd || 0;
  if (p.state === 'pop') return 'idle';
  if (p.state === 'pee' && A[p.kind].pee && artOk('anim_' + p.kind + '_pee')) return 'pee';      // I6: the leg goes up, stays, comes down
  if (p.state === 'fart' && A[p.kind].fart && artOk('anim_' + p.kind + '_fart')) return 'fart';   // I5: Lola's tail goes up, stays, comes down
  if (sp > (p.anim === 'run' ? A.runAt * 0.8 : A.runAt)) return 'run';
  if (sp > (p.anim === 'walk' || p.anim === 'run' ? A.idleAt * 0.5 : A.idleAt)) return 'walk';
  return p.sayT > 0 ? 'say' + (p.sayV || 0) : 'idle';
}
/* The numbers of a move: frames, and stride or frames per second. 'say0', 'say1'... are the moves with the open mouth. */
function petAnimDef(kind, a) { const K = CONFIG.pets.anim[kind]; return a.charCodeAt(0) === 115 && a.length > 3 ? K.say[+a.slice(3)] || K.say[0] : K[a]; }
/* The frame of the move it shows now. Walking and running go with the ground covered (p.phase), so the feet do not slide. */
function petFrame(p, a) {
  const M = petAnimDef(p.kind, a), n = M.n;
  if (a === 'pee' || a === 'fart') {                                     // I6, I5: up (frames up[0] - up[1]), held (there and back), down
    const q = a === 'pee' ? peeParts(p) : fartParts(p), [u0, u1] = M.up, [d0, d1] = M.down;
    if (q.leg >= 1) { const m = d0 - u1, i = Math.floor((p.pt - q.t1) * M.fps) % Math.max(1, 2 * m - 2); return u1 + (m < 2 ? 0 : i < m ? i : 2 * m - 2 - i); }
    if ((p.pt || 0) < q.t3) return u0 + Math.round(q.leg * (u1 - u0));
    return d0 + Math.round((1 - q.leg) * (d1 - d0));
  }
  if (M.stride) return Math.floor((p.phase || 0) * n) % n;
  if (a !== 'idle') return Math.min(n - 1, Math.floor((p.animT || 0) * M.fps * (p.sayRate || 1)));      // barking, meowing: once, in step with the sound
  const i = Math.floor((p.animT || 0) * M.fps);
  if (n < 2) return 0;
  const q = i % (2 * n - 2); return q < n ? q : 2 * n - 2 - q;        // idle: there and back, so the breathing has no jump
}
function petAnimStep(p, dt, ox, oy) {
  const A = CONFIG.pets.anim, d = Math.hypot(p.x - ox, p.y - oy);
  p.spd = d > 200 ? 0 : lerp(p.spd || 0, d / dt, Math.min(1, dt * 8));      // a hop back next to the hero is not a run
  if (d <= 200) p.dist = (p.dist || 0) + d;
  const a = petAnimOf(p);
  if (a !== p.anim) { p.prev = p.anim; p.prevF = p.anim ? petFrame(p, p.anim) : 0; p.fadeT = p.anim ? A.fade : 0; p.anim = a; if (!petAnimDef(p.kind, a).stride) p.animT = 0; }
  const M = petAnimDef(p.kind, a);
  if (M.stride && d <= 200) p.phase = ((p.phase || 0) + Math.min(d / M.stride, A.maxHz * dt)) % 1;      // the legs go with the ground covered
  p.animT = (p.animT || 0) + dt; p.fadeT = Math.max(0, (p.fadeT || 0) - dt);
}
/* Câine barks, Lola meows: the recorded sound (or the soft made one), and the move with the open mouth while standing. */
function petSay(p, pitch) {
  const S = CONFIG.pets.anim[p.kind].say, v = Math.random() * S.length | 0, M = S[v], name = p.kind === 'dog' ? 'woof' : 'meow', rate = pitch > 0 ? pitch : 1;
  if (!Snd.pet(name, v, rate, p.k)) Snd.play(name, rate, p.k);      // the recorded sound of this very move; the made one until it is decoded
  p.sayV = v; p.sayRate = rate; p.sayT = M.n / M.fps / rate; if (p.anim === 'say' + v) p.animT = 0;
  p.nextSay = CONFIG.pets.sayEvery[0] + Math.random() * (CONFIG.pets.sayEvery[1] - CONFIG.pets.sayEvery[0]);
}
function addPet(k, x, y, pop) {
  P.pets.push({ k, kind: PET_KIND[k], x, y, face: 1, walk: 0, moving: false, state: pop ? 'pop' : 'follow', t: pop ? 0.7 : 0, cool: 1, target: null, sx: x, sy: y - 40, z: 0, stuck: 0, sayT: 0, anim: '', animT: 0, dist: 0, spd: 0, fadeT: 0, nextSay: CONFIG.pets.sayEvery[0] * (0.5 + Math.random()) });
}
const petOwner = p => P.heroes[isJoined(p.k) ? p.k : 1 - p.k];
const isBird = e => !!(P.L.birds && P.L.birds.includes(e));
/* I10: a level where L2 calls a pet: from level 2 on (not the level with the gifts, not the big fight), with the crystal quota on. */
function petBuyLevel() { const B = CONFIG.pets.buy; return petsOn() && !!B && B.on && !P.boss && P.L.def.key !== CONFIG.pets.giftLevel && quotaOn(); }
/* L2: hero k calls his pet (Boon: Lola, Killer: Câine) for buy.cost of his own crystals. Not while it is still with him.
   Returns true when the pet came. Too few crystals, or the pet is already here: the "no" sound and the number shakes (like L1). */
function buyPet(k) {
  const B = CONFIG.pets.buy, h = P.heroes[k];
  if (!petBuyLevel() || P.done || !isJoined(k) || h.down || h.carried) return false;
  if (P.pets.some(p => p.k === k) || P.found[k] < B.cost) { Snd.play('no', 0, k); h.noT = 0.5; return false; }
  P.found[k] -= B.cost; h.numT = 0.3;
  const L = P.L, side = bandSide(L, h.x, h.y);
  let x = h.x - (h.face || 1) * 70, y = h.y + 30;
  if (!petFree(L, x, y, 20) || bandSide(L, x, y) !== side) { x = h.x; y = h.y + 10; }       // never on the other side of a band (G4/G5)
  addPet(k, x, y, true); const p = P.pets[P.pets.length - 1]; p.life = p.life0 = B.time; p.sx = x; p.sy = y - 40;
  Snd.play('gift', 0, k); Input.rumble(k, 0.3, 0.5, 160);
  burst(x, y - 40, 18, { speed: 220, life: 0.8, cols: ['#FFE28C', '#FFF6D0', '#FFB0C8', '#9FE0FF'] });
  P.petHint[k] = true;
  return true;
}
/* The first time on a level a hero holds enough crystals and has no pet: the card at the top tells him which button calls it. */
function updatePetHint() {
  const B = CONFIG.pets.buy;
  if (!B || !B.hint || !petBuyLevel() || P.done || P.banner || (P.duel && !P.duel.over)) return;
  for (let k = 0; k < 2; k++) {
    if (P.petHint[k] || !isJoined(k) || P.found[k] < B.cost || P.pets.some(p => p.k === k)) continue;
    P.petHint[k] = true; P.banner = { kind: 'petBuy', t: 6, k }; return;
  }
}
/* A power close to a gift opens it (powerSweep). */
function giftSwing(h, id) {
  if (!P.xmas || !isJoined(h.k)) return;
  for (const g of P.xmas.gifts) if (!g.open && g.sweep !== h.k + ':' + id && dist(h.x, h.y, g.x, g.y) < abil(h.k, 'spin').radius + 80) { g.sweep = h.k + ':' + id; openGift(g); }
}
function openGift(g) {
  g.open = true; g.t = 0;
  Snd.play('gift', 0, g.k); bigHit(); Input.rumble(g.k, 0.4, 0.6, 220);
  burst(g.x, g.y - 60, 24, { speed: 260, life: 1, cols: ['#FFE28C', '#FFF6D0', '#FFB0C8', '#9FE0FF'] });
  addPet(g.k, g.x, g.y + 10, true);
  if (P.xmas.gifts.every(q => q.open)) { const sl = Save.own(); if (!sl.pets) { sl.pets = true; Save.write(); } }      // remembered (g2.pets); they come along by themselves only with CONFIG.pets.keep
}
/* Everything that can hurt a hero on a level (2 December 2026): every small enemy (robots, snails, the children's monsters,
   George's thrown ones, Little George), asleep or awake, the rolling pinecones and the big birds. George himself is not one:
   he is the heroes' fight. */
function petAlive(e) {
  if (e && e === P.jackal) return jackalActive();                      // the thief's jackal (level 2): Lola and Câine chase him too
  const L = P.L; if (!e || e.burn > 0 || e.ashT > 0) return false;      // I6, I5: a burning monster, or one turning to ash, is already done for
  if (L.cones.includes(e)) return e.state === 'roll' || e.state === 'stun';
  if (L.birds && L.birds.includes(e)) return e.state === 'fly';
  return e.state !== 'dead' && L.beetles.includes(e);
}
function petFoes() {
  const L = P.L, out = [];
  for (const b of L.beetles) if (b.state !== 'dead') out.push(b);
  for (const c of L.cones) if (c.state === 'roll' || c.state === 'stun') out.push(c);
  if (L.birds) for (const bd of L.birds) if (bd.state === 'fly') out.push(bd);
  if (jackalActive()) out.push(P.jackal);
  return out;
}
/* Already taken: another pet runs to it, or Lola's cloud is on its way to it. */
const petClaimed = (e, p) => P.pets.some(o => o !== p && o.target === e) || P.clouds.some(q => !q.hit && q.target === e);
/* The closest foe inside the circle around the hero (guard), on the hero's side of every band (G4/G5). Lola picks the one closest
   to her hero (the first danger); Câine the one closest to himself (the shortest run). The diamonds stay on the ground. */
function petTarget(p, h) {
  const L = P.L, R = petGuard(), side = bandSide(L, h.x, h.y); let best = null, bd = 1e9;      // winter: closer, and later (079-winter.js)
  for (const e of petFoes()) {
    const dh = dist(e.x, e.y, h.x, h.y); if (dh > R || petWinterSkip(e, h)) continue;
    if (bandSide(L, e.x, e.y) !== side || petClaimed(e, p)) continue;
    const d = p.kind === 'dog' ? dist(e.x, e.y, p.x, p.y) : dh; if (d < bd) { bd = d; best = e; }
  }
  return best;
}
/* One hit and it is gone: it leaves its diamonds (hurtSmall), for Boon and Killer to pick up. A bird lets go of a hero first.
   quiet: no puff of sparks (the ash makes its own dust). */
function petKill(e, quiet) {
  const L = P.L; if (!petAlive(e)) return false;
  if (e === P.jackal) { jackalHit(-1); return true; }                  // caught: he drops the gift and runs back to his master
  if (L.cones.includes(e)) { rocketKill(e, quiet); e.state = 'gone'; e.t = CONFIG.smallEnemy.respawn; }
  else if (L.birds && L.birds.includes(e)) { if (e.grab) dropHero(e); rocketKill(e, quiet); e.state = 'gone'; e.t = CONFIG.smallEnemy.respawn; }
  else { rocketKill(e, quiet); e.state = 'dead'; e.t = CONFIG.smallEnemy.respawn; }
  if (!quiet) burst(e.x, e.y - 30, 10, { speed: 180, life: 0.5, cols: ['#FFF3E0', '#E8D8F0', '#FFE28C'] });
  return true;
}
/* They do not meow or bark at every hit: at most once every quiet seconds. */
function petSayCalm(p, pitch) { if ((p.quiet || 0) <= 0) { petSay(p, pitch); p.quiet = CONFIG.pets.quiet; } }
/* ease: he closes the gap softly (speed = distance x followGain, up to sp): walking behind a walking hero, not darting and stopping. */
function petMove(p, tx, ty, sp, dt, ease) {
  const L = P.L, dx = tx - p.x, dy = ty - p.y, m = Math.hypot(dx, dy);
  p.moving = m > 12;
  if (!p.moving) return m;
  if (ease) sp = Math.min(sp, Math.max(60, m * CONFIG.pets.followGain));
  const v = Math.min(m, sp * dt), ox = p.x, oy = p.y;
  p.x += dx / m * v; p.y += dy / m * v; collide(L, p, 24, false);
  if (Math.abs(dx) > 6) p.face = dx > 0 ? 1 : -1;
  p.walk += dt * 12;
  p.stuck = Math.hypot(p.x - ox, p.y - oy) < v * 0.3 ? p.stuck + dt : 0;
  return m;
}
/* One pet, one frame: out of the gift, behind his hero, or after a monster. */
function petStep(p, dt) {
  const C = CONFIG.pets, L = P.L;
  const h = petOwner(p);
  p.cool = Math.max(0, p.cool - dt); p.sayT = Math.max(0, p.sayT - dt); p.quiet = Math.max(0, (p.quiet || 0) - dt);
  if (p.state === 'pop') {                                            // out of the gift: a jump in an arc, next to the boots
    p.t -= dt; const u = 1 - Math.max(0, p.t) / 0.7;
    p.x = lerp(p.sx, p.sx + (p.k === 0 ? 70 : -70), u); p.y = lerp(p.sy, p.sy + 80, u); p.z = Math.sin(u * Math.PI) * 120;
    if (p.t <= 0) { p.state = 'follow'; p.z = 0; petSay(p); }
    return;
  }
  // far from his hero, or on the other side of a gate: he hops back next to him (never across a band: G4/G5)
  if (dist(p.x, p.y, h.x, h.y) > C.far || bandSide(L, p.x, p.y) !== bandSide(L, h.x, h.y) || p.stuck > 1.5) {
    const nx = h.x - (h.face || 1) * 60, ny = h.y + 30;
    if (petFree(L, nx, ny, 20) && bandSide(L, nx, ny) === bandSide(L, h.x, h.y)) { p.x = nx; p.y = ny; } else { p.x = h.x; p.y = h.y + 10; }
    p.state = 'follow'; p.target = null; p.stuck = 0; burst(p.x, p.y - 30, 6, { speed: 90, life: 0.4 });
  }
  const tg = p.target;
  if (tg && (!petAlive(tg) || dist(tg.x, tg.y, h.x, h.y) > petGuard() * 1.4)) { p.target = null; p.state = 'follow'; }
  if (p.state === 'follow') {
    petMove(p, h.x - (h.face || 1) * C.follow * (p.k === 0 ? 1 : 0.8), h.y + (p.k === 0 ? 30 : -20), h.run ? Math.max(C.speed, C.runSpeed) : C.speed, dt, true);
    if (!p.moving && (p.nextSay -= dt) <= 0) petSay(p);          // now and then, standing by his hero, he says something
    if (p.cool <= 0) { const b = petTarget(p, h); if (b) { p.target = b; p.state = p.kind === 'dog' ? 'run' : 'aim'; p.runT = 0; } }
  }
  if (p.state === 'aim') {                                            // I5: Lola goes to her spot, fartAt from the monster, on the side she comes from
    const b = p.target; if (!b || !petAlive(b)) { p.state = 'follow'; p.target = null; return; }
    const D = C.lola, bird = isBird(b);
    let side = p.x < b.x ? -1 : 1, sx = b.x + side * D.fartAt;
    if (!peeSpotOk(sx, b)) { side = -side; sx = b.x + side * D.fartAt; }
    if (!peeSpotOk(sx, b)) sx = b.x + side * 60;
    const d = petMove(p, sx, b.y + 6, C.speed, dt);
    const db = dist(p.x, p.y, b.x, b.y), near = ((p.runT || 0) > 0.8 || p.stuck > 0.3) && db > 50 && db < D.range;      // her spot is out of reach (a wall, a tree): the cloud flies over it
    if (d < 30 || near) {
      p.state = 'fart'; p.pt = 0; p.moving = false; p.face = b.x > p.x ? -1 : 1; p.runT = 0; p.cloud = null;     // her back (and her tail) to the monster
      if (!bird) { b.state = 'stun'; b.t = fartTotal() + 0.4; }                  // it stands still while she aims (a bird keeps flying: the cloud follows it)
    }
    else if ((p.runT = (p.runT || 0) + dt) > C.dog.giveUp + 1) { p.state = 'follow'; p.target = null; p.runT = 0; }
  }
  if (p.state === 'fart') fartStep(p, dt);
  if (p.state === 'run') {                                            // Câine runs to the monster
    const b = p.target; if (!b || !petAlive(b)) { p.state = 'follow'; p.target = null; return; }
    const D = C.dog, bird = P.L.birds && P.L.birds.includes(b);
    let side = p.x < b.x ? -1 : 1, sx = b.x + side * D.peeAt;            // I6: his spot, peeAt from the monster, on the side he comes from
    if (!bird && !peeSpotOk(sx, b)) { side = -side; sx = b.x + side * D.peeAt; }
    if (!bird && !peeSpotOk(sx, b)) sx = b.x + side * 60;
    const d = bird ? petMove(p, b.x - (b.x > p.x ? 50 : -50), b.y + 6, D.run, dt) : petMove(p, sx, b.y + 6, D.run, dt);
    if (bird && d < 110) { petKill(b); p.state = 'follow'; p.target = null; p.cool = D.cool; p.runT = 0; Snd.play('psst', 0, p.k); return; }      // a bird: he jumps at it, no time to pee
    const db = dist(p.x, p.y, b.x, b.y), near = (p.runT || 0) > 0.8 && db > 70 && db < D.peeAt + 90;      // his spot is out of reach (a wall): close enough is good
    if (!bird && (d < D.reach || near)) {
      p.state = 'pee'; p.pt = 0; p.moving = false; p.face = b.x > p.x ? -1 : 1; p.jetHit = false; p.dropAcc = 0; p.runT = 0;     // his back to the monster
      b.state = 'stun'; b.t = peeTotal() + 0.4;                           // the monster (or the pinecone) stands still while he pees on it
    }
    else if ((p.runT = (p.runT || 0) + dt) > D.giveUp + 1) { p.state = 'follow'; p.target = null; p.runT = 0; }
  }
  if (p.state === 'pee') peeStep(p, dt);
}
/* ---------- I6: the pee, the wet monster and the fire ---------- */
/* A spot for the pee: on ground he can walk on (grass or mud, no water, no wall), on the monster's side of every band (G4/G5). */
function peeSpotOk(x, b) {
  const L = P.L, y = b.y + 6; if (x < 80 || x > L.W - 80) return false;
  for (const dx of [-24, 0, 24]) if (L.grid[L.ci(x + dx, y)] >= 2) return false;
  return bandSide(L, x, y) === bandSide(L, b.x, b.y);
}
const peeTotal = () => { const D = CONFIG.pets.dog; return D.turn + D.lift + D.flow + D.drain + D.lower; };
/* Where the pee is: leg = how high the hind leg is (0 - 1), head / tail = how far the front and the end of the stream have flown (0 - 1). */
function peeParts(p) {
  const D = CONFIG.pets.dog, t = p.pt || 0, t1 = D.turn + D.lift, t2 = t1 + D.flow, t3 = t2 + D.drain, t4 = t3 + D.lower;
  const leg = t < D.turn ? 0 : t < t1 ? (t - D.turn) / D.lift : t < t3 ? 1 : t < t4 ? 1 - (t - t3) / D.lower : 0;
  return { leg, head: clamp((t - t1) / D.jet, 0, 1), tail: clamp((t - t2) / D.drain, 0, 1), on: t >= t1 && t < t3, t1, t2, t3, t4 };
}
/* The stream: from under his lifted leg to the middle of the monster, a curve (x, y at s = 0 - 1). */
function peeCurve(p, b) {
  const D = CONFIG.pets.dog, hh = D.size, f = p.face || 1;
  const x0 = p.x - f * hh * D.jetFrom[0], y0 = p.y - hh * D.jetFrom[1];
  const x1 = b.x, y1 = b.y - (b.r || 24) * 0.8, len = Math.hypot(x1 - x0, y1 - y0), up = 40 + len * D.jetArc;
  return { x0, y0, x1, y1, cx: (x0 + x1) / 2, cy: Math.min(y0, y1) - up, len };
}
const curveAt = (q, s, w) => { const u = 1 - s; return [u * u * q.x0 + 2 * u * s * q.cx + s * s * q.x1, u * u * q.y0 + 2 * u * s * (q.cy + (w || 0)) + s * s * q.y1]; };
function peeStep(p, dt) {
  const D = CONFIG.pets.dog, b = p.target; p.moving = false;
  const was = peeParts(p), t0 = p.pt; p.pt += dt; const q = peeParts(p);
  if (b && petAlive(b)) b.t = Math.max(b.t, q.t4 - p.pt + 0.3);
  else if (p.pt < q.t2) p.pt = q.t2;                                   // the monster went (a hero hit it): the stream stops at once
  if (q.on && !was.on) Snd.play('pee', D.flow + D.drain, p.k);
  if (q.on && q.head >= 1 && b && petAlive(b)) {                      // it hits: splashes, and a puddle that grows under the monster
    if (!p.jetHit) { p.jetHit = true; p.puddle = { x: b.x, y: b.y + 8, t: 5, g: 0 }; P.puddles.push(p.puddle); }
    p.puddle.g = Math.min(1, p.puddle.g + dt / D.flow); p.puddle.t = 5;
    p.dropAcc += dt * 55; const c = peeCurve(p, b);
    while (p.dropAcc >= 1) { p.dropAcc--; const a = -Math.PI / 2 + (Math.random() - 0.5) * 2.4, v = 120 + Math.random() * 170;
      peeDrop(c.x1 + (Math.random() - 0.5) * 14, c.y1 + (Math.random() - 0.5) * 10, Math.cos(a) * v, Math.sin(a) * v, b.y + 8, b); }
  }
  if (t0 < q.t2 && p.pt >= q.t2 && b && petAlive(b) && p.jetHit) peeHit(b, p);      // the stream ends: wet, or the second time, fire
  if (p.pt >= q.t4) { p.runT = 0; petSayCalm(p); p.state = 'follow'; p.target = null; p.cool = D.rest; }
}
function peeDrop(x, y, vx, vy, gy, own) { if (P.drops.length < 260) P.drops.push({ x, y, vx, vy, gy, t: 0, own }); }
/* The monster is peed on: the first time it is wet (it drips), the hits-th time it catches fire. */
function peeHit(b, p) {
  if (b === P.jackal) { jackalHit(-1); return; }                       // nor does Câine set him on fire
  const D = CONFIG.pets.dog; b.pees = (b.pees || 0) + 1;
  if (b.pees < D.hits) { b.wet = 1; b.flash = 0.3; Snd.play('drip', 0, p.k); return; }
  b.burn = b.burn0 = D.burn; b.wet = 0; b.flash = 0.4; b.state = 'stun'; b.t = D.burn + 0.5;
  const st = fireStyle(b); burst(b.x, b.y - 30, 22, { speed: 260, life: 0.7, cols: st.sparks });
  Snd.play('fire', 0, p.k); Input.rumble(p.k, 0.35, 0.6, 220);
}
/* Each burning monster: it stands still and burns, sparks fly, then it is gone with its diamonds (petKill). A monster that went
   another way (a hero's hit) forgets that it was wet. */
function updateBurn(dt) {
  const L = P.L, all = L.beetles.concat(L.cones);
  for (const e of all) {
    if (e.state === 'dead' || e.state === 'gone') { e.burn = 0; e.pees = 0; e.wet = 0; e.ashT = 0; continue; }
    if (e.wet) { e.dripT = (e.dripT || 0) - dt; if (e.dripT <= 0) { e.dripT = 0.25 + Math.random() * 0.35; peeDrop(e.x + (Math.random() - 0.5) * (e.r || 24) * 1.2, e.y - (e.r || 24) * (0.2 + Math.random() * 0.6), 0, 20, e.y + 6, e); } }
    if (!(e.burn > 0)) continue;
    e.burn -= dt; e.state = 'stun'; e.t = Math.max(e.t || 0, 0.3);
    if ((e.sparkT = (e.sparkT || 0) - dt) <= 0) { e.sparkT = 0.12; const st = fireStyle(e); burst(e.x + (Math.random() - 0.5) * 30, e.y - (e.r || 24) * 1.6, 2, { speed: 90, life: 0.8, g: -120, cols: st.sparks }); }
    if (Math.sin(e.burn * 18) > 0.85) e.flash = 0.08;
    if (e.burn <= 0) {
      e.burn = 0; e.pees = 0; e.wet = 0; const st = fireStyle(e);
      petKill(e); burst(e.x, e.y - 30, 26, { kind: 'dust', cols: st.smoke, speed: 170, life: 0.9, size: 20, g: -60, drag: 2 });
    }
  }
  for (let i = P.drops.length - 1; i >= 0; i--) {
    const d = P.drops[i]; d.t += dt; d.vy += 900 * dt; d.x += d.vx * dt; d.y += d.vy * dt;
    if (d.y >= d.gy || d.t > 1.5) P.drops.splice(i, 1);
  }
}
/* I6: the fire is different for every kind of monster: its colour (the Krea flames turned to that hue), its sparks and its smoke. */
const PET_FIRE = {
  cone: { hue: 24, sat: 1.0, sparks: ['#FFD27A', '#FFB060', '#FFF0C0'], smoke: ['#F6E2C8', '#EBC8B8'], extra: 'embers' },      // a pinecone: a real campfire
  robot: { hue: 195, sat: 1.25, sparks: ['#BFF4FF', '#7FD8FF', '#FFFFFF'], smoke: ['#DDF2FA', '#C8E0F4'], extra: 'bolts' },      // the robots: blue electric fire
  snail: { hue: 110, sat: 1.1, sparks: ['#D8FFB0', '#A8F08A', '#FFFFE0'], smoke: ['#E4F4D4', '#D0E8C4'], extra: 'bubbles' },    // the snails: green, with bubbles
  mini: { hue: 275, sat: 1.2, sparks: ['#E8C8FF', '#C89CFF', '#FFF0FF'], smoke: ['#EEDDF8', '#DCC8F0'], extra: 'stars' },       // Little George: violet, with stars
  // the ten monsters drawn by the children (CONFIG.kids.looks): each one burns in its own colour, most with confetti
  kid: { kid_car: [210, 'confetti'], kid_dragon: [10, 'embers'], kid_bird: [295, 'confetti'], kid_cyclops: [135, 'confetti'], kid_frog: [80, 'bubbles'],
         kid_bat: [262, 'stars'], kid_boy: [165, 'confetti'], kid_kite: [330, 'confetti'], kid_penguin: [190, 'bubbles'], kid_king: [45, 'stars'] }
};
/* A colour from hue (degrees), saturation and lightness (0 - 1), as #RRGGBB (rgba() and mix() read only that). */
function hueHex(h, s, l) {
  h = ((h % 360) + 360) % 360; const k = n => (n + h / 30) % 12, a = s * Math.min(l, 1 - l);
  const f = n => Math.round(255 * (l - a * Math.max(-1, Math.min(k(n) - 3, 9 - k(n), 1)))).toString(16).padStart(2, '0');
  return '#' + f(0) + f(8) + f(4);
}
function fireStyle(e) {
  if (e._fire) return e._fire;
  const L = P.L; let st;
  if (L.cones.includes(e)) st = PET_FIRE.cone;
  else if (e.look === 'mini') st = PET_FIRE.mini;
  else if (isKidLook(e.look)) {                                           // first the look: a snail drawn as a child's monster burns as that monster
    let k = PET_FIRE.kid[e.look];
    if (!k) { let n = 0; for (const ch of String(e.look)) n = (n * 31 + ch.charCodeAt(0)) % 9973; k = [(n * 47) % 360, 'confetti']; }      // a new drawing: a colour of its own
    const hue = k[0];
    st = { hue, sat: 1.15, sparks: [hueHex(hue, 0.9, 0.78), hueHex(hue + 35, 0.9, 0.72), '#FFF6E0'], smoke: [hueHex(hue, 0.6, 0.92), '#F6EEE4'], extra: k[1] };
  }
  else if (e.look === 'snail' || e.wasSnail) st = PET_FIRE.snail;
  else st = PET_FIRE.robot;
  e._fire = st; return st;
}
/* The Krea flames (art/krea/anim_fire), turned to one hue: painted once into a canvas of its own, then only copied. */
const _fireSheets = {};
function fireSheet(st) {
  const key = st.hue + ':' + st.sat; if (_fireSheets[key]) return _fireSheets[key];
  const im = ART.anim_fire, cv = makeCanvas(im.naturalWidth, im.naturalHeight), c = cv.getContext('2d');
  const turn = st.hue - 24;                                             // the Krea flames are orange (hue about 24)
  if (turn || st.sat !== 1) c.filter = 'hue-rotate(' + turn + 'deg) saturate(' + st.sat + ')';
  c.drawImage(im, 0, 0); c.filter = 'none';
  return (_fireSheets[key] = cv);
}
/* The lights of the fires (on the levels with light, collectLights). */
function petLights() {
  if (!P.pets) return;
  const L = P.L;
  for (const e of L.beetles.concat(L.cones)) if (e.burn > 0) { const st = fireStyle(e), g = Math.min(1, e.burn0 - e.burn, e.burn * 2); addLight(e.x, e.y - 40, 170, st.sparks[0], 0.6 * Math.max(0, g), true); }
}
function updatePets(dt) {
  if (!P.pets) return;
  const C = CONFIG.pets, L = P.L;
  if (P.xmas) for (const g of P.xmas.gifts) {
    if (g.open) {
      g.t += dt;
      // the boots never hide a hero or a pet standing just behind them: they become see-through (CONFIG.pets.bootSee)
      const behind = P.heroes.concat(P.pets).some(o => o.y < g.y + 4 && g.y - o.y < 150 && Math.abs(o.x - g.x) < 110);
      g.see = lerp(g.see == null ? 1 : g.see, behind ? C.bootSee : 1, Math.min(1, dt * 8));
      continue;
    }
    for (const f of P.flock) if (f.state === 'fly' && isJoined(f.owner) && dist(f.x, f.y, g.x, g.y - 30) < 70) { openGift(g); break; }      // a thrown bone or ball opens it too
  }
  for (let i = P.pets.length - 1; i >= 0; i--) {                       // I10: a called pet stays buy.time seconds, then goes in a little puff
    const p = P.pets[i]; if (p.life == null) continue;
    p.life -= dt; if (p.life > 0) continue;
    burst(p.x, p.y - 40, 14, { speed: 160, life: 0.6, cols: ['#FFF3E0', '#E8D8F0', '#FFE28C'] }); Snd.play('pop', 0, p.k);
    P.pets.splice(i, 1);
  }
  updatePetHint();
  for (const p of P.pets) { const ox = p.x, oy = p.y; petStep(p, dt); petAnimStep(p, dt, ox, oy); }
  updateClouds(dt); updateAshes(dt);
  for (let i = P.puddles.length - 1; i >= 0; i--) { P.puddles[i].t -= dt; if (P.puddles[i].t <= 0) P.puddles.splice(i, 1); }
  updateBurn(dt);
}

/* ---------- drawing ---------- */
function petsSort(list) {
  if (!P.pets) return;
  for (const q of P.puddles) list.push({ y: q.y - 60, k: 8, o: { what: 'puddle', q } });
  if (P.xmas) { list.push({ y: P.xmas.y, k: 8, o: { what: 'tree', q: P.xmas } }); for (const g of P.xmas.gifts) list.push({ y: g.y, k: 8, o: { what: 'gift', q: g } }); }
  for (const p of P.pets) list.push({ y: p.y, k: 8, o: { what: 'pet', q: p } });
  for (const q of P.clouds) list.push({ y: q.hit ? q.gy - 30 : q.gy + 3, k: 8, o: { what: 'cloud', q } });      // I5: Lola's cloud: in front while it flies, behind the ash once it hits (the statue must be seen)
  for (const q of P.ashes) list.push({ y: q.y + 1, k: 8, o: { what: 'ash', q } });
  for (const p of P.pets) if (p.state === 'pee' && p.target) {          // I6: the stream, in front of whichever of the two is further down
    const b = p.target, c = peeCurve(p, b); list.push({ y: Math.max(p.y, b.y) + 2, k: 8, o: { what: 'jet', q: { x: (c.x0 + c.x1) / 2, p, b } } });
  }
  const L = P.L;
  for (const e of L.beetles.concat(L.cones)) {
    if (e.burn > 0) { list.push({ y: e.y - 1, k: 8, o: { what: 'fireBack', q: e } }); list.push({ y: e.y + 1, k: 8, o: { what: 'fire', q: e } }); }      // flames behind the monster and in front of it: it is in the fire
    else if (e.wet && e.state !== 'dead' && e.state !== 'gone') list.push({ y: e.y + 1, k: 8, o: { what: 'wet', q: e } });
  }
}
function drawPetThing(c, o, t) {
  if (o.what === 'thief' || o.what === 'jackal') { drawThiefThing(c, o, t); return; }      // the gift thief and his jackal (0795-thief.js)
  const q = o.q, A = artOn();
  if (o.what === 'puddle') {                                            // a puddle that grows while he pees (g), shines, and dries up
    const a = Math.min(1, q.t) * 0.6, g = q.g == null ? 1 : 0.25 + 0.75 * q.g, rx = 40 * g, ry = 13 * g;
    c.fillStyle = rgba('#E8B83A', a * 0.55); c.beginPath(); c.ellipse(q.x, q.y + 1, rx + 4, ry + 2, 0, 0, TAU); c.fill();
    c.fillStyle = rgba('#F6D35A', a); c.beginPath(); c.ellipse(q.x, q.y, rx, ry, 0, 0, TAU); c.fill();
    c.fillStyle = rgba('#FFF6C8', a * 0.9); c.beginPath(); c.ellipse(q.x - rx * 0.3, q.y - ry * 0.3, rx * 0.32, ry * 0.3, -0.1, 0, TAU); c.fill();
    if (q.g != null && q.g < 1 && q.t > 4.5) { const u = (t * 2.2) % 1; c.strokeStyle = rgba('#FFF6C8', (1 - u) * 0.7); c.lineWidth = 2; c.beginPath(); c.ellipse(q.x, q.y, rx * (0.3 + u * 0.8), ry * (0.3 + u * 0.8), 0, 0, TAU); c.stroke(); }
    return;
  }
  if (o.what === 'jet') { drawPeeJet(c, q.p, q.b, t); return; }
  if (o.what === 'wet') { drawWet(c, q, t); drawDrops(c, q); return; }
  if (o.what === 'fireBack') { drawFire(c, q, t, true); return; }
  if (o.what === 'fire') { drawFire(c, q, t, false); drawDrops(c, q); return; }
  if (o.what === 'tree') {
    c.fillStyle = rgba(SHADOW, 0.25); c.beginPath(); c.ellipse(q.x, q.y + 6, 90, 22, 0, 0, TAU); c.fill();
    if (A && artOk('xmas_tree')) drawArt(c, 'xmas_tree', q.x, q.y + 10, 340, 0.5);
    else { c.fillStyle = '#2F8A56'; c.beginPath(); c.moveTo(q.x, q.y - 280); c.lineTo(q.x + 100, q.y - 20); c.lineTo(q.x - 100, q.y - 20); c.closePath(); c.fill(); }
    return;
  }
  if (o.what === 'gift') {
    const k = q.k, gl = 0.5 + 0.5 * Math.sin(t * 4 + k);
    c.fillStyle = rgba(SHADOW, 0.25); c.beginPath(); c.ellipse(q.x, q.y + 4, 62, 16, 0, 0, TAU); c.fill();
    if (!q.open) {
      c.strokeStyle = rgba('#FFE28C', 0.35 + 0.4 * gl); c.lineWidth = 6; c.beginPath(); c.ellipse(q.x, q.y + 2, 70 + gl * 14, 20 + gl * 5, 0, 0, TAU); c.stroke();     // "hit me": a golden ring that breathes
      const n = k === 1 ? 'gift_k' : 'gift_b', s = 1 + 0.04 * gl;
      c.save(); c.translate(q.x, q.y + 8); c.scale(s, s);
      if (A && artOk(n)) drawArt(c, n, 0, 0, 150, 0.5); else { c.fillStyle = k === 1 ? '#5A8AE0' : '#3FC8B8'; c.fillRect(-40, -110, 80, 70); }
      c.restore();
      if (Math.sin(t * 6 + k * 2) > 0.6) { c.fillStyle = rgba('#FFF6D0', 0.8); c.beginPath(); c.arc(q.x + Math.sin(t * 3 + k) * 40, q.y - 120 + Math.cos(t * 2) * 10, 5, 0, TAU); c.fill(); }
    } else {
      const bs = CONFIG.pets.bootSize; c.globalAlpha = q.see == null ? 1 : q.see;
      if (k === 1) { if (A && artOk('boots_k')) drawArt(c, 'boots_k', q.x, q.y + 8, bs, 0.5); }
      else if (A && artOk('boot_b')) { drawArt(c, 'boot_b', q.x - 30, q.y + 6, bs, 0.5); drawArt(c, 'boot_b', q.x + 30, q.y + 10, bs, 0.5); }      // I1: with the white fur cuff, as tall as Killer's pair
      c.globalAlpha = 1;
      if (q.t < 1) {                                                    // the lid flies up and the ribbons fall
        const u = q.t; c.globalAlpha = 1 - u; c.fillStyle = k === 1 ? '#5A8AE0' : '#3FC8B8';
        c.save(); c.translate(q.x + (k ? -1 : 1) * u * 60, q.y - 110 - u * 140); c.rotate(u * 3 * (k ? -1 : 1)); c.fillRect(-34, -10, 68, 20); c.fillStyle = k === 1 ? '#E0504A' : '#F2C04A'; c.fillRect(-6, -10, 12, 20); c.restore();
        c.globalAlpha = 1;
      }
      if (q.t < 1.6) { c.globalAlpha = Math.min(1, (1.6 - q.t) * 2); text(c, k === 1 ? T('pet.dog') : T('pet.lola'), q.x, q.y - 150 - q.t * 30, 40, CONFIG.lupta.heroes[k].color, { weight: 'bold' }); c.globalAlpha = 1; }
    }
    return;
  }
  if (o.what === 'pet') {
    const p = q, C = CONFIG.pets, dog = p.kind === 'dog', n = dog ? 'pet_dog' : 'pet_lola', hh = dog ? C.dog.size : C.lola.size;
    c.save();
    c.fillStyle = rgba(SHADOW, 0.25); c.beginPath(); c.ellipse(p.x, p.y + 4, hh * 0.55, hh * 0.14, 0, 0, TAU); c.fill();
    if (p.life != null) {                                               // I10: a called pet: a ring at its feet, in its hero's color, empties with the time left
      const f = clamp(p.life / p.life0, 0, 1), warn = p.life < C.buy.warn;
      c.strokeStyle = rgba(CONFIG.lupta.heroes[p.k].color, warn ? 0.45 + 0.4 * Math.sin(t * 12) : 0.7); c.lineWidth = 5; c.lineCap = 'round';
      c.beginPath(); c.ellipse(p.x, p.y + 4, hh * 0.72, hh * 0.2, 0, -Math.PI / 2, -Math.PI / 2 + TAU * f); c.stroke();
      if (warn) c.globalAlpha *= 0.6 + 0.4 * Math.abs(Math.cos(t * 8));      // the last seconds: it blinks
    }
    const K = C.anim[p.kind], an = p.anim || 'idle', sn = 'anim_' + p.kind + '_' + an;
    if (p.state === 'fart' && an !== 'fart') {                         // I5, no strip yet: she tips forward on her front paws, tail end up, and jolts as it goes
      const q2 = fartParts(p), f = p.face || 1, kick = q2.cloud > 0 && q2.cloud < 0.35 ? Math.sin(q2.cloud / 0.35 * Math.PI) : 0;
      c.translate(p.x + f * hh * 0.32, p.y + 6); c.rotate(f * 0.2 * q2.leg); c.scale(1 + 0.08 * kick, 1 - 0.1 * kick); c.translate(-(p.x + f * hh * 0.32) + f * kick * 6, -(p.y + 6));
    }
    if (A && K && artOk(sn)) {                                          // the filmed movement: one frame of the strip of the move it shows now
      drawArtFrame(c, sn, petFrame(p, an), K.cell[0], K.cell[1], p.x, p.y + 6 - p.z, hh, K.stand, K.floor, p.face);
      const pn = 'anim_' + p.kind + '_' + p.prev;                       // the move before blends out over it
      if (p.fadeT > 0 && p.prev && artOk(pn)) drawArtFrame(c, pn, p.prevF, K.cell[0], K.cell[1], p.x, p.y + 6 - p.z, hh, K.stand, K.floor, p.face, p.fadeT / C.anim.fade);
    }
    else if (A && artOk(n)) drawArtChar(c, n, p.x, p.y + 6, { face: p.face, moving: p.moving, walk: p.walk, t: t + p.k, z: p.z }, hh, 0.5);
    else { c.fillStyle = dog ? '#C8783A' : '#B8A0B8'; c.beginPath(); c.ellipse(p.x, p.y - hh * 0.4 - p.z, hh * 0.5, hh * 0.35, 0, 0, TAU); c.fill(); }
    c.restore();
    return;
  }
  if (o.what === 'cloud') { drawFartCloud(c, q, t); return; }
  if (o.what === 'ash') { drawAsh(c, q, t); return; }
}

/* ---------- I6: drawing the stream, the wet monster and the fire (no gradients, no shadows: tests/stil-grafic.js) ---------- */
/* The stream: a soft golden glow, the body, a bright core, and a dashed shine that runs along it, so it is seen to flow. Beads fly off it. */
function drawPeeJet(c, p, b, t) {
  const q = peeParts(p); if (!q.on && q.tail >= 1) return; if (q.head <= 0) return;
  const cv = peeCurve(p, b), w = Math.sin(t * 16) * 5 + Math.sin(t * 9.3) * 4, s0 = q.tail, s1 = q.head, N = 26;
  c.save(); c.lineCap = 'round'; c.lineJoin = 'round';
  const path = () => { c.beginPath(); for (let i = 0; i <= N; i++) { const pt = curveAt(cv, s0 + (s1 - s0) * i / N, w); i ? c.lineTo(pt[0], pt[1]) : c.moveTo(pt[0], pt[1]); } };
  const thin = 0.55 + 0.45 * Math.min(1, (q.t3 - p.pt) / 0.3);         // it thins out as it runs dry
  path(); c.strokeStyle = rgba('#FFE27A', 0.25); c.lineWidth = 18 * thin; c.stroke();
  path(); c.strokeStyle = rgba('#EDB93A', 0.92); c.lineWidth = 9 * thin; c.stroke();
  path(); c.strokeStyle = rgba('#FFE79A', 0.95); c.lineWidth = 4.2 * thin; c.stroke();
  path(); c.setLineDash([7, 15]); c.lineDashOffset = -t * 320; c.strokeStyle = rgba('#FFFDF0', 0.95); c.lineWidth = 1.8; c.stroke(); c.setLineDash([]);
  for (let j = 0; j < 7; j++) {                                          // beads that leave the stream
    const s = s0 + (s1 - s0) * ((t * 1.6 + j / 7) % 1), pt = curveAt(cv, s, w), off = Math.sin(j * 2.7 + t * 5) * 9;
    c.fillStyle = rgba('#F6CD4E', 0.9); c.beginPath(); c.arc(pt[0] + off * 0.4, pt[1] + off, 2.6, 0, TAU); c.fill();
    c.fillStyle = rgba('#FFFBE6', 0.95); c.beginPath(); c.arc(pt[0] + off * 0.4 - 0.8, pt[1] + off - 0.8, 0.9, 0, TAU); c.fill();
  }
  const hd = curveAt(cv, s1, w);
  if (s1 < 1) { c.fillStyle = rgba('#F2C445', 0.95); c.beginPath(); c.arc(hd[0], hd[1], 5.5, 0, TAU); c.fill(); }
  else if (q.on) {                                                       // the splash on the monster: a crown of short strokes
    c.strokeStyle = rgba('#FFE79A', 0.9); c.lineWidth = 3;
    for (let j = 0; j < 7; j++) { const a = -Math.PI / 2 + (j - 3) * 0.42 + Math.sin(t * 13 + j) * 0.12, l = 10 + 8 * Math.abs(Math.sin(t * 11 + j * 1.7));
      c.beginPath(); c.moveTo(hd[0] + Math.cos(a) * 6, hd[1] + Math.sin(a) * 6); c.lineTo(hd[0] + Math.cos(a) * (6 + l), hd[1] + Math.sin(a) * (6 + l)); c.stroke(); }
  }
  c.restore();
  if (!(b.wet || b.burn > 0)) drawDrops(c, b);
}
/* The drops that belong to one monster: the splashes of the stream, and the drips of a wet monster. */
function drawDrops(c, e) {
  for (const d of P.drops || []) {
    if (d.own !== e) continue;
    const r = d.vx ? 3 : 2.4, st = Math.min(2.2, 1 + Math.abs(d.vy) / 500);
    c.fillStyle = rgba('#F2C445', 0.9); c.beginPath(); c.ellipse(d.x, d.y, r, r * st, 0, 0, TAU); c.fill();
    c.fillStyle = rgba('#FFFBE6', 0.95); c.beginPath(); c.arc(d.x - r * 0.35, d.y - r * 0.5, r * 0.35, 0, TAU); c.fill();
  }
}
/* A wet monster: shiny golden drops slide down it, one more pee and it burns. */
function drawWet(c, e, t) {
  const r = Math.max(20, e.r || 24);
  c.fillStyle = rgba('#F2C445', 0.35); c.beginPath(); c.ellipse(e.x, e.y + 6, r * 1.3, r * 0.4, 0, 0, TAU); c.fill();      // it stands in its own little puddle
  for (let j = 0; j < 5; j++) {                                          // golden drops slide down it
    const u = (t * 0.5 + j * 0.21) % 1, x = e.x + (j - 2) * r * 0.45 + Math.sin(j * 3.1) * 4, y = e.y - r * (1.9 - u * 1.6), a = Math.min(1, u * 5, (1 - u) * 4);
    peeBead(c, x, y, 9, a);
  }
  // the sign above it: one golden drop filled, the next one empty - one more pee and it burns
  const D = CONFIG.pets.dog, n = D.hits, y0 = e.y - r * 2.6 - 34 + Math.sin(t * 3) * 3, b = 1 + 0.12 * Math.max(0, Math.sin(t * 6));
  for (let j = 0; j < n; j++) {
    const x = e.x + (j - (n - 1) / 2) * 34;
    if (j < (e.pees || 0)) peeBead(c, x, y0, 17 * b, 1);
    else { c.fillStyle = rgba('#FFF3C4', 0.35); peeDropPath(c, x, y0, 17 * b); c.fill(); c.strokeStyle = rgba('#FFF3C4', 0.95); c.lineWidth = 3; c.setLineDash([5, 4]); peeDropPath(c, x, y0, 17 * b); c.stroke(); c.setLineDash([]); }
  }
}
/* A drop: round at the bottom, pointed at the top. s = its height. */
function peeDropPath(c, x, y, s) { c.beginPath(); c.moveTo(x, y - s); c.quadraticCurveTo(x + s * 0.75, y - s * 0.05, x, y + s * 0.55); c.quadraticCurveTo(x - s * 0.75, y - s * 0.05, x, y - s); }
function peeBead(c, x, y, s, a) {
  if (a <= 0) return;
  c.fillStyle = rgba('#E9B637', a); peeDropPath(c, x, y + 1, s); c.fill();
  c.fillStyle = rgba('#FFD95E', a); peeDropPath(c, x - 0.5, y, s * 0.82); c.fill();
  c.fillStyle = rgba('#FFFBE6', a); c.beginPath(); c.ellipse(x - s * 0.22, y - s * 0.15, s * 0.14, s * 0.24, -0.3, 0, TAU); c.fill();
}
/* A burning monster: three Krea flames in its colour, flickering out of step, and the little things of its kind (bolts, bubbles, stars, confetti, embers). */
function drawFire(c, e, t, back) {
  const st = fireStyle(e), r = Math.max(20, e.r || 24), age = (e.burn0 || 1) - e.burn;
  const grow = age < 0.35 ? easeBack(clamp(age / 0.35, 0, 1)) : 1, end = clamp(e.burn / 0.45, 0, 1), s = grow * end;
  if (s <= 0.01) return;
  const fl = back ? [{ dx: -r * 0.75, h: 5.2, ph: 2 }, { dx: r * 0.8, h: 5.5, ph: 6 }, { dx: 0, h: 7.0, ph: 0 }]          // behind: the big flames
                  : [{ dx: -r * 1.0, h: 3.0, ph: 4 }, { dx: r * 1.0, h: 3.2, ph: 1 }, { dx: r * 0.1, h: 2.3, ph: 7 }];    // in front: low tongues over its feet
  if (back) {                                                            // the light it throws on the ground flickers
    const fk = 0.8 + 0.2 * Math.sin(t * 17) * Math.sin(t * 7.3);
    c.fillStyle = rgba(st.sparks[1], 0.22 * s * fk); c.beginPath(); c.ellipse(e.x, e.y + 6, r * 3, r * 0.9, 0, 0, TAU); c.fill();
    c.fillStyle = rgba(st.sparks[0], 0.3 * s * fk); c.beginPath(); c.ellipse(e.x, e.y + 6, r * 1.7, r * 0.5, 0, 0, TAU); c.fill();
  }
  if (artOn() && artOk('anim_fire')) {
    const sh = fireSheet(st), cw = sh.width / 8, ch = sh.height;
    for (const f of fl) { const fr = Math.floor(t * 12 + f.ph) % 8, hh = r * f.h * s, ww = hh * cw / ch;
      c.drawImage(sh, fr * cw, 0, cw, ch, e.x + f.dx * s - ww / 2, e.y + 6 - hh, ww, hh); }
  } else for (const f of fl) {                                             // no picture: a painted flame in the same colours
    const hh = r * f.h * s * (0.9 + 0.1 * Math.sin(t * 14 + f.ph)), x = e.x + f.dx * s, y = e.y + 4;
    c.fillStyle = rgba(st.sparks[1], 0.85); c.beginPath(); c.moveTo(x, y - hh); c.quadraticCurveTo(x + hh * 0.42, y - hh * 0.35, x, y); c.quadraticCurveTo(x - hh * 0.42, y - hh * 0.35, x, y - hh); c.fill();
    c.fillStyle = rgba(st.sparks[2], 0.9); c.beginPath(); c.moveTo(x, y - hh * 0.55); c.quadraticCurveTo(x + hh * 0.2, y - hh * 0.2, x, y); c.quadraticCurveTo(x - hh * 0.2, y - hh * 0.2, x, y - hh * 0.55); c.fill();
  }
  if (back) return;
  c.save();
  for (let j = 0; j < 6; j++) {
    const u = (t * 0.9 + j / 6) % 1, x = e.x + Math.sin(j * 2.3 + t * 2) * r * 1.1, y = e.y - r * (1.6 + u * 3.4) * s, a = (1 - u) * s;
    if (st.extra === 'bolts') { c.strokeStyle = rgba(st.sparks[0], a); c.lineWidth = 2.5; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 6, y + 7); c.lineTo(x - 2, y + 10); c.lineTo(x + 5, y + 18); c.stroke(); }
    else if (st.extra === 'bubbles') { c.strokeStyle = rgba(st.sparks[0], a); c.lineWidth = 2; c.beginPath(); c.arc(x, y, 3 + u * 5, 0, TAU); c.stroke(); }
    else if (st.extra === 'stars') drawStarSpark(c, x, y, 6 + 4 * (1 - u), a);
    else if (st.extra === 'confetti') { c.save(); c.translate(x, y); c.rotate(t * 6 + j); c.fillStyle = rgba(st.sparks[j % 2], a); c.fillRect(-4, -2, 8, 4); c.restore(); }
    else { c.fillStyle = rgba(st.sparks[j % 3], a); c.beginPath(); c.arc(x, y, 2.4, 0, TAU); c.fill(); }
  }
  c.restore();
}

/* ---------- I5 (3 December 2026): Lola's fart, the green cloud and the ash ---------- */
const fartTotal = () => { const D = CONFIG.pets.lola; return D.turn + D.lift + D.blast + D.hold + D.lower; };
/* Where she is: leg = how high the tail end is (0 - 1, as the dog's leg), cloud = how far the cloud has flown (0 - 1). */
function fartParts(p) {
  const D = CONFIG.pets.lola, t = p.pt || 0, t1 = D.turn + D.lift, t2 = t1 + D.blast, t3 = t2 + D.hold, t4 = t3 + D.lower;
  const leg = t < D.turn ? 0 : t < t1 ? (t - D.turn) / D.lift : t < t3 ? 1 : t < t4 ? 1 - (t - t3) / D.lower : 0;
  return { leg, cloud: clamp((t - t1) / D.blast, 0, 1), t1, t2, t3, t4 };
}
/* The point the cloud flies to: the middle of the monster (a bird: up where it flies). */
function fartAim(b) { return isBird(b) ? { gx: b.x, gy: b.y, z: 170 } : { gx: b.x, gy: b.y, z: (b.r || 24) * 0.9 }; }
function fartStep(p, dt) {
  const D = CONFIG.pets.lola, b = p.target; p.moving = false;
  const was = fartParts(p); p.pt += dt; const q = fartParts(p), alive = b && petAlive(b);
  if (alive && !isBird(b)) { b.state = 'stun'; b.t = Math.max(b.t, q.t2 - p.pt + 0.3); }
  if (q.cloud > 0 && was.cloud <= 0) {                                       // she lets go: the cloud leaves from under her tail
    const hh = D.size, f = p.face || 1, a = b ? fartAim(b) : { gx: p.x - f * 200, gy: p.y, z: 30 };
    p.cloud = { k: p.k, from: p, target: b, x0: p.x - f * hh * 0.5, y0: p.y - hh * 0.38, gx: a.gx, gy: a.gy, z: a.z, t: 0, dur: D.blast, hit: false, seed: Math.random() * 9 };
    P.clouds.push(p.cloud); Snd.play('fart', 0, p.k); Input.rumble(p.k, 0.25, 0.4, 180);
  }
  if (p.cloud && !p.cloud.hit && alive) { const a = fartAim(b); p.cloud.gx = a.gx; p.cloud.gy = a.gy; p.cloud.z = a.z; }      // the cloud follows a bird that flies on
  if (p.pt >= q.t4) { p.runT = 0; petSayCalm(p, 0.9); p.state = 'follow'; p.target = null; p.cool = D.rest; p.cloud = null; }
}
/* The clouds: they fly to the monster in dur seconds, then hang there, swell and fade (linger). */
const CLOUD_LINGER = 1.8;
function updateClouds(dt) {
  for (let i = P.clouds.length - 1; i >= 0; i--) {
    const q = P.clouds[i]; q.t += dt;
    if (!q.hit && q.t >= q.dur) { q.hit = true; fartHit(q); }
    if (q.t > q.dur + CLOUD_LINGER) P.clouds.splice(i, 1);
  }
}
/* The cloud has arrived: every foe inside it (cloudR around the point on the ground, on the same side of every band) turns to ash.
   One slow motion for all of them. */
function fartHit(q) {
  const D = CONFIG.pets.lola, L = P.L, side = bandSide(L, q.gx, q.gy); let n = 0;
  for (const e of petFoes()) {
    if (!petAlive(e) || bandSide(L, e.x, e.y) !== side) continue;
    if (dist(e.x, (e.y - q.gy) * 1.6 + q.gy, q.gx, q.gy) > D.cloudR && e !== q.target) continue;      // the cloud is flatter than it is wide
    ashStart(e, q); n++;
  }
  burst(q.gx, q.gy - q.z, 14, { kind: 'dust', cols: FART_COLS.slice(0, 3), speed: 210, life: 0.8, size: 22, g: -40, drag: 2.5 });
  if (n) { slowMo(); Snd.play('ash', n, q.k); Input.rumble(q.k, 0.35, 0.7, 300); }
}
/* ---------- the ash: the monster goes the colour of its ash, cracks, and crumbles into the wind ---------- */
/* The colours of the ash of one kind of monster: the hue of its fire (PET_FIRE), soft and pale, never grey. */
function ashStyle(e) {
  if (e._ash) return e._ash;
  const st = fireStyle(e), h = st.hue;
  return (e._ash = { hue: h, extra: st.extra, sparks: st.sparks, ash: hueHex(h, 0.36, 0.72), dark: hueHex(h, 0.32, 0.5), light: hueHex(h, 0.5, 0.88), deep: hueHex(h + 10, 0.34, 0.38) });
}
const ASH_K = 1.5;                       // the pictures of the ash are painted this many pixels per world unit (sharp on a big screen)
/* The monster as it looks now, painted once into a canvas of its own; then its ash version, with specks and cracks;
   and the grains it will crumble into (one every ASH_G pixels), with their colour and the moment each one lets go. */
const ASH_G = 5;
function ashMake(e, bird, st) {
  const S = bird ? 420 : 320, ax = S / 2, ay = S - 24, W = Math.round(S * ASH_K), t = P.time;
  const cv = makeCanvas(W, W), c = cv.getContext('2d'); c.scale(ASH_K, ASH_K);
  if (bird) drawBird(c, ax, ay - 190, { t: e.wing || 0, face: e.dir || 1, grab: false });
  else if (P.L.cones.includes(e)) drawRoller(c, e, ax, ay, t);
  else drawSleeper(c, Object.assign({}, e, { x: ax, y: ay, flash: 0, born: 0, dance: 0 }), t);
  const tint = makeCanvas(W, W), g = tint.getContext('2d');
  // the colour of the ash over the light and dark of the monster ('color' keeps its eyes, its shading, its shape), then a wash of ash on top
  g.drawImage(cv, 0, 0); g.globalCompositeOperation = 'color'; g.fillStyle = st.ash; g.fillRect(0, 0, W, W);
  g.globalCompositeOperation = 'destination-in'; g.drawImage(cv, 0, 0); g.globalCompositeOperation = 'source-atop';
  g.fillStyle = rgba(st.ash, 0.38); g.fillRect(0, 0, W, W);
  for (let i = 0; i < 260; i++) { g.fillStyle = rgba(i % 3 ? st.dark : st.light, 0.45); g.beginPath(); g.arc(Math.random() * W, Math.random() * W, (1 + Math.random() * 2.2) * ASH_K, 0, TAU); g.fill(); }
  g.fillStyle = rgba(st.light, 0.35); g.fillRect(0, 0, W, W * 0.45);      // a little lighter on top, where the light falls
  // where the picture is, and its top and bottom (for the cracks and the order the grains let go)
  const im = g.getImageData(0, 0, W, W).data, A = (x, y) => im[(y * W + x) * 4 + 3];
  let top = W, bot = 0, lft = W, rgt = 0;
  for (let y = 0; y < W; y += 3) for (let x = 0; x < W; x += 3) if (A(x, y) > 60) { if (y < top) top = y; if (y > bot) bot = y; if (x < lft) lft = x; if (x > rgt) rgt = x; }
  if (bot <= top) { top = 0; bot = W - 1; lft = 0; rgt = W - 1; }
  const crack = makeCanvas(W, W), k = crack.getContext('2d');
  k.drawImage(tint, 0, 0); k.globalCompositeOperation = 'source-atop'; k.lineCap = 'round'; k.lineJoin = 'round';
  const cx = (lft + rgt) / 2, hgt = bot - top;
  for (let j = 0; j < 4; j++) {                                            // cracks from the top down, that fork
    let x = cx + (Math.random() - 0.5) * (rgt - lft) * 0.6, y = top + hgt * 0.05, a = Math.PI / 2 + (Math.random() - 0.5) * 0.8;
    k.beginPath(); k.moveTo(x, y);
    for (let s = 0; s < 6; s++) { a += (Math.random() - 0.5) * 1.1; x += Math.cos(a) * hgt * 0.13; y += Math.sin(a) * hgt * 0.13; k.lineTo(x, y); }
    k.strokeStyle = rgba(st.deep, 0.75); k.lineWidth = 2.2 * ASH_K; k.stroke();
    k.strokeStyle = rgba(st.light, 0.7); k.lineWidth = 0.9 * ASH_K; k.translate(-ASH_K, -ASH_K); k.stroke(); k.setTransform(1, 0, 0, 1, 0, 0);
  }
  const cd = k.getImageData(0, 0, W, W).data, G = Math.round(ASH_G * ASH_K), rows = [];
  for (let y = 0; y + G <= W; y += G) {
    const row = [];
    for (let x = 0; x + G <= W; x += G) {
      const i = ((y + (G >> 1)) * W + x + (G >> 1)) * 4; if (cd[i + 3] < 70) continue;
      const fy = clamp((y - top) / Math.max(1, hgt), 0, 1);
      row.push({ sx: x, sy: y, col: '#' + [cd[i], cd[i + 1], cd[i + 2]].map(v => v.toString(16).padStart(2, '0')).join(''),
        rel: fy * 0.55 + Math.random() * 0.3, vx: 60 + Math.random() * 190, vy: -(30 + Math.random() * 130), r: 0.35 + Math.random() * 0.4, ph: Math.random() * TAU });
    }
    if (row.length) rows.push(row);
  }
  return { cv, tint, crack, W, ax: ax * ASH_K, ay: ay * ASH_K, rows, top, bot, lft, rgt, G };
}
/* A foe starts to turn to ash. A monster or a pinecone stands still in the meantime (e.ashT) and is drawn only as its ash;
   a bird lets go of a hero, falls out of the sky at once (its diamonds too) and only its ash stays up there. */
function ashStart(e, q) {
  if (e === P.jackal) { jackalHit(-1); return; }                       // Lola's cloud does not burn the jackal: he only drops the gift
  const bird = isBird(e), st = ashStyle(e);
  if (bird && e.grab) dropHero(e);
  const a = Object.assign(ashMake(e, bird, st), { e, x: e.x, y: e.y, t: 0, st, bird, wind: q.gx >= q.x0 ? 1 : -1, killed: false, seed: Math.random() * 9 });
  P.ashes.push(a);
  if (bird) { petKill(e, true); a.killed = true; }
  else { e.ashT = 1; e.state = 'stun'; e.t = 9; e.wet = 0; }
}
function updateAshes(dt) {
  const D = CONFIG.pets.lola, end = D.ashTint + D.ashHold;
  for (let i = P.ashes.length - 1; i >= 0; i--) {
    const a = P.ashes[i]; a.t += dt;
    if (!a.killed) {
      const e = a.e;
      if (e.state === 'dead' || e.state === 'gone') { a.killed = true; e.ashT = 0; }      // a hero hit it in the meantime: it already left its diamonds
      else if (a.t >= end) { e.ashT = 0; petKill(e, true); a.killed = true; }               // it crumbles: the diamonds fall out of the ash
      else { e.state = 'stun'; e.t = Math.max(e.t, 0.5); }
    }
    if (a.t > end + D.ashFall + 2.2) P.ashes.splice(i, 1);
  }
}
/* ---------- the slow motion (I5) ---------- */
/* The whole game slows down for a moment: never more often than once every slow.gap real seconds. */
function slowMo() {
  const S = CONFIG.pets.lola.slow; if (!S || !S.on || P.slowGap > 0) return false;
  P.slow = 0; P.slowGap = S.gap; return true;
}
/* Called every frame with the real time that passed; returns how fast the game runs now (1 = normal, slow.scale = slowest). */
function slowScale(dt) {
  if (!P) return 1;
  if (P.slowGap > 0) P.slowGap -= dt;
  if (P.slow == null) return 1;
  const S = CONFIG.pets.lola.slow, t = (P.slow += dt);
  if (t >= S.time) { P.slow = null; return 1; }
  return lerp(1, S.scale, slowEnv(t, S));
}
const slowEnv = (t, S) => easeOut(clamp(t < S.in ? t / S.in : t > S.time - S.out ? (S.time - t) / S.out : 1, 0, 1));
/* The camera comes a little closer while the game is slow (worldView). */
function slowZoom() { const S = CONFIG.pets.lola.slow; return P && P.slow != null && S ? 1 + S.zoom * slowEnv(P.slow, S) : 1; }

/* ---------- drawing the cloud and the ash (no gradients, no shadows: tests/stil-grafic.js) ---------- */
const FART_COLS = ['#C9E494', '#B2D57A', '#E9F4C4', '#9EC466', '#F2F0B0'];
/* One soft puff, like a dab of watercolour: a darker belly, the body, a light top. With the Krea puffs (anim_fart): one of them. */
function fartPuff(c, x, y, r, a, n) {
  if (a <= 0.01 || r <= 1) return;
  if (artOn() && artOk('anim_fart')) {
    const im = ART.anim_fart, cw = im.naturalWidth / 8, ch = im.naturalHeight, s = r * 2.3 / Math.max(cw, ch);
    c.globalAlpha = a; c.drawImage(im, (Math.abs(n | 0) % 8) * cw, 0, cw, ch, x - cw * s / 2, y - ch * s / 2, cw * s, ch * s); c.globalAlpha = 1; return;
  }
  c.fillStyle = rgba(FART_COLS[3], 0.32 * a); c.beginPath(); c.arc(x + r * 0.08, y + r * 0.16, r * 1.04, 0, TAU); c.fill();
  c.fillStyle = rgba(FART_COLS[0], 0.62 * a); c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill();
  c.fillStyle = rgba(FART_COLS[2], 0.6 * a); c.beginPath(); c.arc(x - r * 0.28, y - r * 0.3, r * 0.48, 0, TAU); c.fill();
}
/* The cloud: a trail of puffs that grows from her tail to the monster, then a big billow over it with wavy smell lines on top. */
function drawFartCloud(c, q, t) {
  const D = CONFIG.pets.lola, tx = q.gx, ty = q.gy - q.z, s = Math.min(1, q.t / q.dur), head = easeOut(s), N = 10;
  const life = q.t > q.dur ? Math.pow(1 - (q.t - q.dur) / CLOUD_LINGER, 1.8) * 0.75 : 1;      // it thins out at once: what happens inside must be seen
  for (let i = 0; i < N; i++) {                                             // the trail: small at her tail, big at the head
    const u = head * (i + 1) / N, x = lerp(q.x0, tx, u), y = lerp(q.y0, ty, u) - Math.sin(u * Math.PI) * 40 + Math.sin(t * 6 + i * 1.7 + q.seed) * 5;
    const r = (9 + 26 * u) * (q.t > q.dur ? 1 + (q.t - q.dur) * 0.5 : 1), fade = q.t > q.dur ? Math.max(0, life * 1.4 - (1 - u) * 0.8) : 1;
    fartPuff(c, x, y - (q.t > q.dur ? (q.t - q.dur) * 18 * (1 - u) : 0), r, 0.9 * fade, i + q.seed);
  }
  if (q.t <= q.dur * 0.6) return;
  const g = clamp((q.t - q.dur * 0.6) / 0.6, 0, 1), R = D.cloudR * (0.4 + 0.5 * easeOut(g)), al = Math.min(1, g * 2) * life;
  for (let j = 0; j < 8; j++) {                                             // the billow over the monster
    const an = j / 8 * TAU + q.seed, rr = R * (0.55 + 0.25 * Math.sin(j * 2.3 + q.seed));
    fartPuff(c, tx + Math.cos(an) * rr, ty + Math.sin(an) * rr * 0.45 - g * 14 + Math.sin(t * 3 + j) * 4, R * (0.38 + 0.1 * Math.sin(j * 1.9)), al * 0.85, j + 3);
  }
  fartPuff(c, tx, ty - g * 10, R * 0.55, al * 0.9, 5);
  c.save(); c.lineCap = 'round'; c.lineWidth = 4;                           // three wavy smell lines rising from it
  for (let j = 0; j < 3; j++) {
    const x0 = tx + (j - 1) * R * 0.45, y0 = ty - R * 0.55 - ((t * 0.6 + j * 0.3) % 1) * 30;
    c.strokeStyle = rgba(FART_COLS[3], 0.75 * al); c.beginPath();
    for (let k = 0; k <= 8; k++) { const yy = y0 - k * 7, xx = x0 + Math.sin(k * 1.1 + t * 7 + j) * 7; k ? c.lineTo(xx, yy) : c.moveTo(xx, yy); }
    c.stroke();
  }
  c.restore();
}
/* The ash of one foe, in four acts: its colour drains into ash (shivering a little), it stands still and cracks, it crumbles from
   the top down into the wind - grain by grain, with the little things of its kind - and a soft heap is left that fades. */
function drawAsh(c, a, t) {
  const D = CONFIG.pets.lola, u = a.t, K = ASH_K, W = a.W / K, x0 = a.x - a.ax / K, y0 = a.y - a.ay / K;
  const t1 = D.ashTint, t2 = t1 + D.ashHold, f = clamp((u - t2) / D.ashFall, 0, 1), st = a.st;
  if (u < t1) {
    const k = easeOut(u / t1), sh = Math.sin(u * 70) * 1.6 * k;
    c.drawImage(a.cv, x0 + sh, y0, W, W); c.globalAlpha = k; c.drawImage(a.tint, x0 + sh, y0, W, W); c.globalAlpha = 1;
    return;
  }
  if (u < t2) { const k = (u - t1) / D.ashHold; c.drawImage(a.tint, x0, y0, W, W); c.globalAlpha = k; c.drawImage(a.crack, x0, y0, W, W); c.globalAlpha = 1; }
  const heap = a.bird ? 0 : easeOut(f) * Math.max(0, 1 - (u - t2 - D.ashFall) / 2);
  if (heap > 0) {                                                            // the heap of ash at its feet
    const hw = (a.rgt - a.lft) / K * 0.42;
    c.fillStyle = rgba(st.dark, 0.5 * heap); c.beginPath(); c.ellipse(a.x, a.y + 4, hw * 1.08, 11 * heap + 3, 0, 0, TAU); c.fill();
    c.fillStyle = rgba(st.ash, 0.95 * heap); c.beginPath(); c.ellipse(a.x, a.y + 1, hw, 9 * heap + 2, 0, Math.PI, TAU); c.ellipse(a.x, a.y + 1, hw, 4, 0, 0, Math.PI); c.fill();
    c.fillStyle = rgba(st.light, 0.8 * heap); c.beginPath(); c.ellipse(a.x - hw * 0.25, a.y - 3 * heap, hw * 0.35, 3 * heap + 1, 0, 0, TAU); c.fill();
  }
  if (u < t2) return;
  const G = a.G, gw = G / K, ft = f * D.ashFall;
  for (const row of a.rows) {                                                // the grains still in place, drawn in runs
    let run = null;
    const flush = () => { if (run) { c.drawImage(a.crack, run.sx, row[0].sy, run.w, G, x0 + run.sx / K, y0 + row[0].sy / K, run.w / K, gw); run = null; } };
    for (const g of row) {
      if (f < g.rel - 0.07) { if (run && run.sx + run.w === g.sx) run.w += G; else { flush(); run = { sx: g.sx, w: G }; } continue; }
      flush();
      if (f < g.rel) {                                                       // about to let go: it loosens, a little lighter and lower (no hard steps at the edge)
        const k = (g.rel - f) / 0.07; c.globalAlpha = 0.35 + 0.65 * k;
        c.drawImage(a.crack, g.sx, g.sy, G, G, x0 + g.sx / K, y0 + g.sy / K + (1 - k) * 2, gw, gw); c.globalAlpha = 1; continue;
      }
      const age = ft - g.rel * D.ashFall, life = 1 - age / 1.1; if (life <= 0) continue;
      const gx = x0 + (g.sx + G / 2) / K + a.wind * g.vx * age + Math.sin(age * 5 + g.ph) * 10 * age;
      const gy = y0 + (g.sy + G / 2) / K + g.vy * age + 150 * age * age;
      c.fillStyle = rgba(g.col, life); c.beginPath(); c.arc(gx, gy, gw * g.r * (0.6 + 0.4 * life) + 0.8, 0, TAU); c.fill();
    }
    flush();
  }
  if (f <= 0 || f >= 1) return;
  const ex = st.extra, cx = a.x, top = y0 + a.top / K, hgt = (a.bot - a.top) / K;
  for (let j = 0; j < 7; j++) {                                              // the little things of its kind come out of the ash
    const v = clamp((f - j * 0.06) / 0.6, 0, 1), al = Math.sin(v * Math.PI); if (al <= 0) continue;
    const sx = cx + Math.sin(j * 2.7 + a.seed) * hgt * 0.35 + a.wind * v * 60;
    if (ex === 'bolts') {                                                    // robots: little nuts fall and bounce
      const yy = Math.min(a.y - 4, top + hgt * 0.3 + v * v * hgt * 1.4) - Math.abs(Math.sin(v * 9)) * 10 * (1 - v);
      c.save(); c.translate(sx, yy); c.rotate(v * 8 + j); c.fillStyle = rgba(st.dark, al); c.beginPath();
      for (let k = 0; k < 6; k++) { const an = k / 6 * TAU; k ? c.lineTo(Math.cos(an) * 6, Math.sin(an) * 6) : c.moveTo(6, 0); } c.closePath(); c.fill();
      c.fillStyle = rgba(st.light, al); c.beginPath(); c.arc(0, 0, 2.2, 0, TAU); c.fill(); c.restore();
    }
    else if (ex === 'bubbles') { c.strokeStyle = rgba(st.light, al); c.lineWidth = 2; c.beginPath(); c.arc(sx, top - v * 90, 3 + v * 6, 0, TAU); c.stroke(); }
    else if (ex === 'stars') drawStarSpark(c, sx, top - v * 100, 6 + 4 * (1 - v), al);
    else if (ex === 'confetti') { c.save(); c.translate(sx + a.wind * v * 40, top + hgt * 0.2 + v * hgt * 0.8); c.rotate(t * 7 + j); c.fillStyle = rgba(st.sparks[j % 2], al); c.fillRect(-5, -2.5, 10, 5); c.restore(); }
    else { c.fillStyle = rgba(st.sparks[j % 3], al); c.beginPath(); c.arc(sx, top - v * 110, 2.6, 0, TAU); c.fill(); }      // embers: a pinecone, the dragon
  }
}
