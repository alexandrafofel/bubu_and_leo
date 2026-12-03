/* ---------- Lola and Câine (1 December 2026) ----------
   Lola is Boon's cat, Câine is Killer's dog. On the first level a Christmas tree waits near the start, with a pair of
   boots of each hero under it and a glowing gift in each pair. A power (✕ or □, as for the monsters) opens a gift:
   the animal jumps out, walks after its hero and defends him on its own:
   - (2 December 2026) both guard a circle around their hero (guard) and kill in one hit everything dangerous in it (petFoes):
     Lola throws kittens (a few at once), Câine runs and pees on it. The diamonds stay for the heroes. The kitten runs back to Lola.
   Once out, they stay for the whole first level. From level 2 (I10, 3 December 2026) a hero calls his own pet with L2 for
   CONFIG.pets.buy.cost crystals (his own); it stays buy.time seconds, then goes, and can be called again (buyPet). The crystals are
   gone, so George (updateGeorge, teamFound) comes only when the team still holds its 15 and 30. CONFIG.pets.keep = true brings back
   the old way: once out of the gifts, they come along on every level (saved as g2.pets).
   The pictures come from the approved Krea pictures (art/krea-ref/caine-3d.jpg, lola-3d.jpg, pui-lola-3d.jpg,
   brad-craciun.jpg, cadouri-*.jpg): pet_dog, pet_lola, pet_kitball0 - 4 and pet_kitleap0 - 4 (2 December 2026, tools/animale/pui.py), xmas_tree, gift_k, gift_b, boots_k, boot_b. */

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
  const L = P.L; P.pets = []; P.kits = []; P.puddles = []; P.drops = []; P.xmas = null; P.petHint = [false, false];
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
  if (sp > (p.anim === 'run' ? A.runAt * 0.8 : A.runAt)) return 'run';
  if (sp > (p.anim === 'walk' || p.anim === 'run' ? A.idleAt * 0.5 : A.idleAt)) return 'walk';
  return p.sayT > 0 ? 'say' + (p.sayV || 0) : 'idle';
}
/* The numbers of a move: frames, and stride or frames per second. 'say0', 'say1'... are the moves with the open mouth. */
function petAnimDef(kind, a) { const K = CONFIG.pets.anim[kind]; return a.charCodeAt(0) === 115 && a.length > 3 ? K.say[+a.slice(3)] || K.say[0] : K[a]; }
/* The frame of the move it shows now. Walking and running go with the ground covered (p.phase), so the feet do not slide. */
function petFrame(p, a) {
  const M = petAnimDef(p.kind, a), n = M.n;
  if (a === 'pee') {                                                     // I6: up (frames up[0] - up[1]), the held leg (there and back), down
    const q = peeParts(p), [u0, u1] = M.up, [d0, d1] = M.down;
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
  const L = P.L; if (!e || e.burn > 0) return false;      // I6: a burning monster is already done for
  if (L.cones.includes(e)) return e.state === 'roll' || e.state === 'stun';
  if (L.birds && L.birds.includes(e)) return e.state === 'fly';
  return e.state !== 'dead' && L.beetles.includes(e);
}
function petFoes() {
  const L = P.L, out = [];
  for (const b of L.beetles) if (b.state !== 'dead') out.push(b);
  for (const c of L.cones) if (c.state === 'roll' || c.state === 'stun') out.push(c);
  if (L.birds) for (const bd of L.birds) if (bd.state === 'fly') out.push(bd);
  return out;
}
/* Already taken: another pet runs to it, or a kitten is on its way to it. */
const petClaimed = (e, p) => P.pets.some(o => o !== p && o.target === e) || P.kits.some(q => q.state === 'fly' && q.target === e);
/* The closest foe inside the circle around the hero (guard), on the hero's side of every band (G4/G5). Lola picks the one closest
   to her hero (the first danger); Câine the one closest to himself (the shortest run). The diamonds stay on the ground. */
function petTarget(p, h) {
  const L = P.L, R = CONFIG.pets.guard, side = bandSide(L, h.x, h.y); let best = null, bd = 1e9;
  for (const e of petFoes()) {
    const dh = dist(e.x, e.y, h.x, h.y); if (dh > R) continue;
    if (bandSide(L, e.x, e.y) !== side || petClaimed(e, p)) continue;
    const d = p.kind === 'dog' ? dist(e.x, e.y, p.x, p.y) : dh; if (d < bd) { bd = d; best = e; }
  }
  return best;
}
/* One hit and it is gone: it leaves its diamonds (hurtSmall), for Boon and Killer to pick up. A bird lets go of a hero first. */
function petKill(e) {
  const L = P.L; if (!petAlive(e)) return false;
  if (L.cones.includes(e)) { rocketKill(e); e.state = 'gone'; e.t = CONFIG.smallEnemy.respawn; }
  else if (L.birds && L.birds.includes(e)) { if (e.grab) dropHero(e); rocketKill(e); e.state = 'gone'; e.t = CONFIG.smallEnemy.respawn; }
  else { rocketKill(e); e.state = 'dead'; e.t = CONFIG.smallEnemy.respawn; }
  burst(e.x, e.y - 30, 10, { speed: 180, life: 0.5, cols: ['#FFF3E0', '#E8D8F0', '#FFE28C'] });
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
  if (tg && (!petAlive(tg) || dist(tg.x, tg.y, h.x, h.y) > C.guard * 1.4)) { p.target = null; p.state = 'follow'; }
  if (p.state === 'follow') {
    petMove(p, h.x - (h.face || 1) * C.follow * (p.k === 0 ? 1 : 0.8), h.y + (p.k === 0 ? 30 : -20), h.run ? Math.max(C.speed, C.runSpeed) : C.speed, dt, true);
    if (!p.moving && (p.nextSay -= dt) <= 0) petSay(p);          // now and then, standing by his hero, he says something
    const busy = p.kind === 'lola' && P.kits.filter(q => q.from === p && q.state === 'fly').length >= C.lola.kits;     // Lola: a few kittens in the air at once
    if (p.cool <= 0 && !busy) { const b = petTarget(p, h); if (b) { p.target = b; p.state = p.kind === 'dog' ? 'run' : 'aim'; } }
  }
  if (p.state === 'aim') {                                            // Lola: a kitten flies to the monster
    const b = p.target; if (!b) { p.state = 'follow'; return; }
    const d = dist(p.x, p.y, b.x, b.y);
    if (d > C.lola.reach) { petMove(p, b.x, b.y, C.speed, dt); return; }
    p.moving = false; p.face = b.x > p.x ? 1 : -1;
    P.kits.push({ k: p.k, from: p, x: p.x, y: p.y - 20, sx: p.x, sy: p.y - 20, tx: b.x, ty: b.y, t: 0, dur: Math.max(0.2, d / C.lola.kitSpeed), z: 0, spin: 0, target: b, state: 'fly', n: Math.random() * 5 | 0, open: 0 });     // n = which of the five kittens (pet_kitball<n>, pet_kitleap<n>)
    petSayCalm(p, 1.12); p.cool = C.lola.cool; p.state = 'follow'; p.target = null;
  }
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
    if (e.state === 'dead' || e.state === 'gone') { e.burn = 0; e.pees = 0; e.wet = 0; continue; }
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
  for (let i = P.kits.length - 1; i >= 0; i--) {                       // Lola's kittens: fly in an arc, then run back to her
    const q = P.kits[i]; q.spin += dt * 14;
    if (q.state === 'fly') {
      q.t += dt; const u = Math.min(1, q.t / q.dur);
      if (petAlive(q.target)) { q.tx = q.target.x; q.ty = q.target.y; }
      q.x = lerp(q.sx, q.tx, u); q.y = lerp(q.sy, q.ty - 20, u); q.z = Math.sin(u * Math.PI) * Math.min(160, q.dur * 260);
      const U = CONFIG.pets.lola.uncurl; q.open = clamp((u - U[0]) / (U[1] - U[0]), 0, 1);       // curled ball at the start, stretched out near the monster
      q.slope = Math.cos(u * Math.PI) * Math.min(160, q.dur * 260) * Math.PI / Math.max(1, Math.hypot(q.tx - q.sx, q.ty - q.sy));   // how steep the arc is now
      if (u >= 1) {
        const b = q.target;
        if (petAlive(b) && dist(b.x, b.y, q.x, q.y) < 90) petKill(b);
        q.state = 'back'; q.z = 0; q.open = 0;                       // curls up again and rolls back to Lola
      }
    } else {
      const to = q.from, dx = to.x - q.x, dy = to.y - q.y, m = Math.hypot(dx, dy);
      if (m < 30 || !P.pets.includes(to)) { P.kits.splice(i, 1); continue; }
      const v = Math.min(m, 520 * dt); q.x += dx / m * v; q.y += dy / m * v; q.z = Math.abs(Math.sin(q.spin * 0.6)) * 10;
      q.roll = (q.roll || 0) + (dx > 0 ? 1 : -1) * v / (CONFIG.pets.lola.kitBall * 0.5);         // a ball that rolls: turns as far as it goes
    }
  }
  for (let i = P.puddles.length - 1; i >= 0; i--) { P.puddles[i].t -= dt; if (P.puddles[i].t <= 0) P.puddles.splice(i, 1); }
  updateBurn(dt);
}

/* ---------- drawing ---------- */
function petsSort(list) {
  if (!P.pets) return;
  for (const q of P.puddles) list.push({ y: q.y - 60, k: 8, o: { what: 'puddle', q } });
  if (P.xmas) { list.push({ y: P.xmas.y, k: 8, o: { what: 'tree', q: P.xmas } }); for (const g of P.xmas.gifts) list.push({ y: g.y, k: 8, o: { what: 'gift', q: g } }); }
  for (const p of P.pets) list.push({ y: p.y, k: 8, o: { what: 'pet', q: p } });
  for (const q of P.kits) list.push({ y: q.y, k: 8, o: { what: 'kit', q } });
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
  if (o.what === 'kit') {
    c.fillStyle = rgba(SHADOW, 0.2); c.beginPath(); c.ellipse(q.x, q.y + 4, 18, 6, 0, 0, TAU); c.fill();
    const K = CONFIG.pets.lola, ball = 'pet_kitball' + q.n, leap = 'pet_kitleap' + q.n, o2 = q.open || 0, fx = q.tx >= q.sx ? 1 : -1;
    c.save(); c.translate(q.x, q.y - 22 - q.z);
    if (A && artOk(ball) && artOk(leap)) {
      if (o2 < 1) {                                                   // the ball: rolls while it flies (and on the way back), shrinks a little as it opens
        c.save(); c.rotate(q.state === 'fly' ? q.spin * fx : q.roll || 0); const s = 1 - 0.25 * o2; c.globalAlpha *= 1 - o2;
        drawArt(c, ball, 0, K.kitBall * 0.5 * s, K.kitBall * s, 0.5); c.restore();
      }
      if (o2 > 0) {                                                   // the leap: grows long from the ball, nose to the monster, tilted along the arc
        c.save(); c.rotate(fx * Math.atan(-(q.slope || 0)) * 0.6); c.scale(fx * (0.55 + 0.45 * o2), 0.8 + 0.2 * o2); c.globalAlpha *= o2;
        drawArt(c, leap, 0, K.kitLeap * 0.5, K.kitLeap, 0.5); c.restore();
      }
    } else { c.fillStyle = '#B89A88'; c.beginPath(); c.ellipse(0, 0, 18 + 14 * o2, 18 - 4 * o2, 0, 0, TAU); c.fill(); }
    c.restore();
    if (q.state === 'fly' && Math.random() < 0.5) part(q.x, q.y - 22 - q.z, { life: 0.4, max: 0.4, size: 6, col: RAINBOW[Math.random() * 7 | 0], kind: 'spark' });
  }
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
