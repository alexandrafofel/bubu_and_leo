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
  const L = P.L; P.pets = []; P.kits = []; P.puddles = []; P.xmas = null; P.petHint = [false, false];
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
  if (sp > (p.anim === 'run' ? A.runAt * 0.8 : A.runAt)) return 'run';
  if (sp > (p.anim === 'walk' || p.anim === 'run' ? A.idleAt * 0.5 : A.idleAt)) return 'walk';
  return p.sayT > 0 ? 'say' + (p.sayV || 0) : 'idle';
}
/* The numbers of a move: frames, and stride or frames per second. 'say0', 'say1'... are the moves with the open mouth. */
function petAnimDef(kind, a) { const K = CONFIG.pets.anim[kind]; return a.charCodeAt(0) === 115 && a.length > 3 ? K.say[+a.slice(3)] || K.say[0] : K[a]; }
/* The frame of the move it shows now. Walking and running go with the ground covered (p.phase), so the feet do not slide. */
function petFrame(p, a) {
  const M = petAnimDef(p.kind, a), n = M.n;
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
  const L = P.L; if (!e) return false;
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
    const b = p.target; if (!b) { p.state = 'follow'; return; }
    const d = petMove(p, b.x - (b.x > p.x ? 50 : -50), b.y + 6, C.dog.run, dt);
    if (d < C.dog.reach) {
      p.state = 'pee'; p.t = C.dog.pee; p.face = b.x > p.x ? 1 : -1; p.moving = false; Snd.play('psst', 0, p.k);
      if (P.L.birds && P.L.birds.includes(b)) { petKill(b); p.t = 0.05; }                 // a bird: he jumps at it, no time to pee
      else { b.state = 'stun'; b.t = C.dog.pee + 0.2; }                                    // the monster (or the pinecone) stops while he pees on it
    }
    else if ((p.runT = (p.runT || 0) + dt) > C.dog.giveUp) { p.state = 'follow'; p.target = null; p.runT = 0; }
  }
  if (p.state === 'pee') {
    p.t -= dt; p.moving = false;
    if (p.t <= 0) {
      const b = p.target; p.runT = 0;
      if (petAlive(b)) { P.puddles.push({ x: b.x, y: b.y + 8, t: 3 }); petKill(b); }
      petSayCalm(p); p.state = 'follow'; p.target = null; p.cool = C.dog.cool;
    }
  }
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
}

/* ---------- drawing ---------- */
function petsSort(list) {
  if (!P.pets) return;
  for (const q of P.puddles) list.push({ y: q.y - 60, k: 8, o: { what: 'puddle', q } });
  if (P.xmas) { list.push({ y: P.xmas.y, k: 8, o: { what: 'tree', q: P.xmas } }); for (const g of P.xmas.gifts) list.push({ y: g.y, k: 8, o: { what: 'gift', q: g } }); }
  for (const p of P.pets) list.push({ y: p.y, k: 8, o: { what: 'pet', q: p } });
  for (const q of P.kits) list.push({ y: q.y, k: 8, o: { what: 'kit', q } });
}
function drawPetThing(c, o, t) {
  const q = o.q, A = artOn();
  if (o.what === 'puddle') { const a = Math.min(1, q.t) * 0.55; c.fillStyle = rgba('#F2D45A', a); c.beginPath(); c.ellipse(q.x, q.y, 34, 11, 0, 0, TAU); c.fill(); c.fillStyle = rgba('#FFF4B0', a); c.beginPath(); c.ellipse(q.x - 8, q.y - 3, 12, 4, 0, 0, TAU); c.fill(); return; }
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
    if (p.state === 'pee') {                                            // a short, silly yellow stream (only from the back, at the ground)
      const u = 1 - p.t / C.dog.pee, bx = p.x - p.face * hh * 0.42, by = p.y - hh * 0.25, ex = bx - p.face * 40 + p.face * 120 * Math.min(1, u * 2), ey = p.y + 4;
      c.strokeStyle = rgba('#F2D45A', 0.85); c.lineWidth = 5; c.lineCap = 'round'; c.beginPath(); c.moveTo(bx, by); c.quadraticCurveTo((bx + ex) / 2, by - 30, ex, ey); c.stroke();
      c.fillStyle = rgba('#FFF4B0', 0.9); for (let j = 0; j < 3; j++) { c.beginPath(); c.arc(ex + Math.sin(t * 20 + j) * 10, ey - 4 - j * 5, 3, 0, TAU); c.fill(); }
    }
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
