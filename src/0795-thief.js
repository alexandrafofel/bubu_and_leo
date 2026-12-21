/* ---------- The gift thief (21 December 2026, docs/10-gameplay.md "Hotul de cadouri") ----------
   An original character made with Krea for levels 1 and 2 (CONFIG.thief). There the monsters drop gifts instead of crystals.
   He walks around near the heroes and stops to breathe. A gift left on the ground for CONFIG.thief.wait seconds: he goes for it
   and puts it in his sack. Every hit of a hero (a spin, a ball, a bone) makes gifts fall out of the sack; the third hit empties it
   and he runs away, to come back CONFIG.thief.back seconds later. He never hurts a hero.
   On level 2 his jackal fetches the gifts for him. One hit, or Lola or Câine catching him, and he drops the gift and runs back.
   Pictures: art/krea/thief*.png, anim_thief_*.png, jackal*.png, anim_jackal_hit.png (cut with tools/hot/magenta.py and
   tools/iarna/albastru.py --fringe, sheets made with tools/iarna/foaie.py). */

/* The levels where the monsters drop gifts (CONFIG.thief.gifts). T() and drawEgg ask before P exists: then false. */
function giftOn() {
  try { return !!(P && P.L && !P.L.boss && isLupta() && CONFIG.thief.gifts.includes(P.L.def.key)); } catch (e) { return false; }
}
function thiefArt() { const F = CONFIG.thief.films; return artOn() && artOk(F.walk.sheet) && artOk(F.idle.sheet) && artOk(F.hit.sheet); }
function thiefOn() { return !!(CONFIG.thief.on && P && P.L && !P.L.boss && CONFIG.thief.levels.includes(P.L.def.key) && thiefArt()); }
function jackalOn() {
  return !!(thiefOn() && CONFIG.thief.jackal.levels.includes(P.L.def.key) && artOk('jackal') && artOk('jackal_side') && artOk(CONFIG.thief.films.jhit.sheet));
}
const THIEF_RAND = (a) => a[0] + Math.random() * (a[1] - a[0]);

/* A place on the path this far from both heroes (or the furthest one there is), on their side of the bands. */
function thiefSpot(minD) {
  const L = P.L, H = P.heroes, side = bandSide(L, H[0].x, H[0].y);
  let best = null, bd = -1;
  for (let i = 0; i < L.path.length; i += 4) {
    const q = L.path[i], d = Math.min(dist(q[0], q[1], H[0].x, H[0].y), dist(q[0], q[1], H[1].x, H[1].y));
    if (bandSide(L, q[0], q[1]) !== side) continue;
    if (d >= minD && d < minD + 500) return { x: q[0], y: q[1] };
    if (d > bd && d < minD + 500) { bd = d; best = { x: q[0], y: q[1] }; }
  }
  return best || { x: L.path[L.path.length >> 1][0], y: L.path[L.path.length >> 1][1] };
}
function thiefStart() {
  P.thief = null; P.jackal = null; P.thiefSeen = false;
  if (!thiefOn()) return;
  const s = thiefSpot(800), C = CONFIG.thief;
  P.thief = { x: s.x, y: s.y, state: 'walk', t: THIEF_RAND(C.walkFor), face: 1, sack: 0, hits: 0, cool: 0, film: 0, walk: 0, hitT: 0,
              tx: s.x, ty: s.y, stuck: 0, fade: 1, sweep: '', kick: -1, gift: null, seed: Math.random() * 9 };
  if (jackalOn()) P.jackal = { x: s.x + 90, y: s.y + 30, state: 'trot', t: 0, face: 1, walk: 0, hitT: 0, carry: false, gift: null, stuck: 0, sweep: '', kick: -1, fade: 1, r: C.jackal.r };
}
function thiefActive() { const q = P.thief; return !!(q && q.state !== 'away' && q.state !== 'flee'); }
function jackalActive() { const j = P.jackal; return !!(j && (j.state === 'trot' || j.state === 'fetch' || j.state === 'carry')); }

/* Walk toward (tx, ty) at sp. Returns the distance left. Stuck a while: false in o.stuck (the caller picks another goal). */
function thiefMove(o, tx, ty, sp, dt, r) {
  const L = P.L, dx = tx - o.x, dy = ty - o.y, m = Math.hypot(dx, dy);
  if (m < 8) return m;
  const v = Math.min(m, sp * dt), ox = o.x, oy = o.y, side = bandSide(L, o.x, o.y);
  o.x += dx / m * v; o.y += dy / m * v; collide(L, o, r, false);
  if (bandSide(L, o.x, o.y) !== side) { o.x = ox; o.y = oy; }        // G4/G5: never across a band
  if (Math.abs(dx) > 6) o.face = dx > 0 ? 1 : -1;
  const moved = Math.hypot(o.x - ox, o.y - oy); o.walk += moved;
  o.stuck = moved < v * 0.3 ? o.stuck + dt : 0;
  return m;
}
/* A gift on the ground that waited long enough, close to (x, y), not already taken by the other one. */
function thiefGift(x, y, see, wait, not) {
  let best = null, bd = see;
  for (const e of P.eggs) {
    if (e.state !== 'idle' || e.delay > 0 || e.big || e.wait > 0 || e.pull || !e.goal || e === not || (e.lie || 0) < wait || e.thiefSkip > 0) continue;
    const d = dist(e.x, e.y, x, y); if (d < bd) { bd = d; best = e; }
  }
  return best;
}
/* A new place to walk to: near the heroes, a straight free line away. */
function thiefRoam(q) {
  const C = CONFIG.thief, L = P.L, H = P.heroes, mx = (H[0].x + H[1].x) / 2, my = (H[0].y + H[1].y) / 2;
  for (let n = 0; n < 14; n++) {
    const a = Math.random() * TAU, d = 220 + Math.random() * C.near;
    const x = clamp(mx + Math.cos(a) * d, 120, L.W - 120), y = clamp(my + Math.sin(a) * d * 0.6, 160, L.H - 120);
    if (dist(x, y, q.x, q.y) < 160) continue;
    if (glideFree(L, q.x, q.y, x, y) && bandSide(L, x, y) === bandSide(L, q.x, q.y)) { q.tx = x; q.ty = y; return; }
  }
  const s = thiefSpot(300); q.tx = s.x; q.ty = s.y;
}
/* The gifts fall out of the sack around (x, y): they fly up and land, for the heroes to take (they count for the quota again). */
function spillGifts(x, y, n, up) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * TAU, d = 50 + Math.random() * 70;
    P.eggs.push(makeEgg(x + Math.cos(a) * d, y + Math.sin(a) * d * 0.6, { state: 'pop', sx: x, sy: y - (up || 140), delay: i * 0.08, req: false, goal: true, wait: 0.7 }));
  }
}
function thiefHit(k) {
  const q = P.thief, C = CONFIG.thief;
  q.hits++; q.cool = C.hitCool; q.state = 'hit'; q.hitT = 0;
  const left = C.hits - q.hits + 1, n = q.hits >= C.hits ? q.sack : Math.ceil(q.sack / Math.max(1, left));      // the last hit: all that is left
  q.sack -= n; spillGifts(q.x, q.y, n, C.h * 0.6);
  Snd.play('stun', 0, k); Input.rumble(k, 0.35, 0.5, 160); burst(q.x, q.y - C.h * 0.55, 10, { speed: 180, life: 0.5, cols: ['#FFF3E0', '#BFE8C8', '#FFE28C'] });
  if (k >= 0) say(k, 'beetleStun');
  if (q.hits >= C.hits && !P.banner) P.banner = { kind: 'thiefGone', t: 3 };
}
function jackalHit(k) {
  const j = P.jackal; if (!jackalActive()) return;
  if (j.carry) { j.carry = false; spillGifts(j.x, j.y, 1, 80); }
  j.state = 'hit'; j.hitT = 0; j.gift = null;
  Snd.play('stun', 0, k >= 0 ? k : undefined); burst(j.x, j.y - 60, 14, { kind: 'dot', cols: ['#E7C48E', '#C98B52', '#F3E2C4'], speed: 220, life: 0.7, g: 200, size: 6 });
  if (k >= 0) { Input.rumble(k, 0.3, 0.4, 140); say(k, 'beetleStun'); }
}
/* A spin (powerSweep) close to the thief or the jackal is a hit. */
function thiefSwing(h, id) {
  const q = P.thief, j = P.jackal, R = abil(h.k, 'spin').radius, C = CONFIG.thief, tag = h.k + ':' + id;
  if (q && (q.state === 'walk' || q.state === 'idle' || q.state === 'steal' || (q.state === 'hit' && q.cool <= 0)) && q.sweep !== tag && dist(q.x, q.y, h.x, h.y) < R + C.r) { q.sweep = tag; thiefHit(h.k); }
  if (j && jackalActive() && j.sweep !== tag && dist(j.x, j.y, h.x, h.y) < R + C.jackal.r) { j.sweep = tag; jackalHit(h.k); }
}
/* A ball or a bone in the air (stepFlyBall): one kick is one hit. */
function thiefBall(b) {
  const q = P.thief, j = P.jackal, C = CONFIG.thief;
  if (q && (q.state === 'walk' || q.state === 'idle' || q.state === 'steal' || (q.state === 'hit' && q.cool <= 0)) && q.kick !== b.kick && dist(q.x, q.y - 40, b.x, b.y) < C.r + b.r + 10) {
    q.kick = b.kick; thiefHit(b.owner); b.vx *= 0.6; b.vy *= 0.6;
  }
  if (j && jackalActive() && j.kick !== b.kick && dist(j.x, j.y - 30, b.x, b.y) < C.jackal.r + b.r + 8) { j.kick = b.kick; jackalHit(b.owner); b.vx *= 0.6; b.vy *= 0.6; }
}

function thiefUpdate(dt) {
  const q = P.thief; if (!q) return;
  const C = CONFIG.thief, duel = P.duel && !P.duel.over;
  for (const e of P.eggs) { if (e.state === 'idle' && e.delay <= 0) e.lie = (e.lie || 0) + dt; if (e.thiefSkip > 0) e.thiefSkip -= dt; }
  q.cool = Math.max(0, q.cool - dt); q.film += dt;
  if (q.state !== 'away' && q.state !== 'flee' && !P.thiefSeen && P.heroes.some(h => dist(h.x, h.y, q.x, q.y) < 760)) { P.thiefSeen = true; if (!P.banner) P.banner = { kind: 'thief', t: 3.5 }; }
  if (q.state === 'hit') {
    q.hitT += dt;
    if (q.hitT * C.hitFps >= C.films.hit.n) {
      if (q.hits >= C.hits) { q.state = 'flee'; q.t = C.fleeFor; const H = P.heroes, mx = (H[0].x + H[1].x) / 2; q.tx = q.x < mx ? 40 : P.L.W - 40; q.ty = q.y; }
      else { q.state = 'walk'; q.t = THIEF_RAND(C.walkFor); thiefRoam(q); }
    }
  } else if (q.state === 'flee') {
    q.t -= dt; thiefMove(q, q.tx, q.ty, C.fleeSpeed, dt, 34); q.fade = clamp(q.t / 0.6, 0, 1);
    if (q.t <= 0) { q.state = 'away'; q.t = C.back; }
  } else if (q.state === 'away') {
    q.t -= dt;
    if (q.t <= 0) { const s = thiefSpot(900); Object.assign(q, { x: s.x, y: s.y, state: 'walk', hits: 0, fade: 0, t: THIEF_RAND(C.walkFor) }); thiefRoam(q); }
  } else {
    q.fade = Math.min(1, q.fade + dt / 0.6);
    const g = duel ? null : thiefGift(q.x, q.y, C.see, C.wait, P.jackal && P.jackal.gift);
    if (g && q.state !== 'steal') { q.state = 'steal'; q.gift = g; }
    if (q.state === 'steal') {
      const e = q.gift;
      if (!e || P.eggs.indexOf(e) < 0 || e.state !== 'idle' || duel) { q.state = 'walk'; q.gift = null; q.t = THIEF_RAND(C.walkFor); thiefRoam(q); }
      else {
        const m = thiefMove(q, e.x, e.y, C.stealSpeed, dt, 34);
        if (m < 46) { P.eggs.splice(P.eggs.indexOf(e), 1); q.sack++; q.gift = null; Snd.play('pop'); q.state = 'idle'; q.t = 1.2; q.film = 0; }
        else if (q.stuck > 1.2) { e.thiefSkip = 8; q.gift = null; q.state = 'walk'; thiefRoam(q); }
      }
    } else if (q.state === 'walk') {
      q.t -= dt; const m = thiefMove(q, q.tx, q.ty, C.speed, dt, 34);
      if (m < 20 || q.stuck > 0.8) thiefRoam(q);
      if (q.t <= 0 || duel) { q.state = 'idle'; q.t = THIEF_RAND(C.restFor); q.film = 0; }
    } else if (q.state === 'idle') {
      q.t -= dt; if (q.t <= 0 && !duel) { q.state = 'walk'; q.t = THIEF_RAND(C.walkFor); thiefRoam(q); }
    }
  }
  jackalUpdate(dt);
}
function jackalUpdate(dt) {
  const j = P.jackal, q = P.thief; if (!j) return;
  const C = CONFIG.thief, J = C.jackal, duel = P.duel && !P.duel.over;
  if (q.state === 'flee' || q.state === 'away') {                       // the thief runs away: the jackal with him
    if (j.state !== 'away') { if (j.carry) { j.carry = false; spillGifts(j.x, j.y, 1, 80); } j.state = 'flee'; }
    if (q.state === 'away') { j.state = 'away'; j.x = q.x + 90; j.y = q.y + 30; j.fade = 0; return; }
    thiefMove(j, q.x, q.y, J.fleeSpeed, dt, 26); j.fade = q.fade; return;
  }
  j.fade = Math.min(1, j.fade + dt / 0.6);
  if (j.state === 'away') { j.state = 'trot'; j.x = q.x + 90; j.y = q.y + 30; }
  if (j.state === 'hit') {
    j.hitT += dt;
    if (j.hitT * C.hitFps >= C.films.jhit.n) { j.state = 'flee'; j.t = J.rest; }
    return;
  }
  if (j.state === 'flee') {                                             // back to his master after a hit
    const m = thiefMove(j, q.x + 80 * q.face, q.y + 30, J.fleeSpeed, dt, 26);
    if (m < 40 || j.stuck > 1) { j.state = 'trot'; j.t = J.rest; }
    return;
  }
  for (const p of (P.pets || [])) if (p.state !== 'pop' && dist(p.x, p.y, j.x, j.y) < J.petHit) { jackalHit(-1); return; }      // Lola or Câine caught him
  j.t = Math.max(0, j.t - dt);
  if (j.state === 'carry') {
    const m = thiefMove(j, q.x + 60 * q.face, q.y + 20, J.carrySpeed, dt, 26);
    if (m < 60) { j.carry = false; q.sack++; Snd.play('pop'); j.state = 'trot'; j.t = J.rest; }
    return;
  }
  if (j.state === 'fetch') {
    const e = j.gift;
    if (!e || P.eggs.indexOf(e) < 0 || e.state !== 'idle' || duel) { j.state = 'trot'; j.gift = null; return; }
    const m = thiefMove(j, e.x, e.y, J.speed, dt, 26);
    if (m < 40) { P.eggs.splice(P.eggs.indexOf(e), 1); j.gift = null; j.carry = true; j.state = 'carry'; Snd.play('pop'); }
    else if (j.stuck > 1.2) { e.thiefSkip = 8; j.gift = null; j.state = 'trot'; }
    return;
  }
  // trot: stays by his master; goes for a gift once he rested
  const g = j.t <= 0 && !duel ? thiefGift(j.x, j.y, J.see, J.wait, q.gift) : null;
  if (g) { j.state = 'fetch'; j.gift = g; return; }
  const tx = q.x - 90 * q.face, ty = q.y + 30, m = dist(j.x, j.y, tx, ty);
  j.moving = m > 30 && thiefMove(j, tx, ty, m > 200 ? J.speed : C.speed * 1.2, dt, 26) > 0;
}

/* Drawing: in the sorted list of things that stand (collectStanding), like Lola and Câine (k 8, 3D boxes pet_thief, pet_jackal). */
function thiefSort(list) {
  const q = P.thief, j = P.jackal;
  if (q && q.state !== 'away') list.push({ y: q.y, k: 8, o: { what: 'thief', q } });
  if (j && j.state !== 'away') list.push({ y: j.y, k: 8, o: { what: 'jackal', q: j } });
}
function drawThiefThing(c, o, t) {
  const C = CONFIG.thief, F = C.films, q = o.q;
  c.save(); c.globalAlpha *= q.fade;
  if (o.what === 'thief') {
    c.fillStyle = rgba(SHADOW, 0.22); c.beginPath(); c.ellipse(q.x, q.y + 2, 62, 16, 0, 0, TAU); c.fill();
    if (q.state === 'hit') { const f = F.hit; drawArtFrame(c, f.sheet, Math.min(f.n - 1, Math.floor(q.hitT * C.hitFps)), f.cell[0], f.cell[1], q.x, q.y, C.h, f.stand, f.floor, q.face); }
    else if (q.state === 'idle') { const f = F.idle; drawArtFrame(c, f.sheet, Math.floor(q.film * C.idleFps) % f.n, f.cell[0], f.cell[1], q.x, q.y, C.h, f.stand, f.floor, q.face); }
    else { const f = F.walk; drawArtFrame(c, f.sheet, Math.floor(q.walk / C.stride * f.n) % f.n, f.cell[0], f.cell[1], q.x, q.y, C.h, f.stand, f.floor, q.face); }
    if (q.sack > 0 && q.state !== 'flee') {                             // how many gifts are in his sack
      const bx = q.x, by = q.y - C.h - 34;
      drawGiftBox(c, bx - 22, by + 14, 15, t, 1, 0, 0); text(c, String(q.sack), bx + 14, by, 34, '#C4573D', { halo: 0.2, weight: 'bold' });
    }
  } else {
    const J = C.jackal, f = F.jhit;
    c.fillStyle = rgba(SHADOW, 0.2); c.beginPath(); c.ellipse(q.x, q.y + 2, 46, 12, 0, 0, TAU); c.fill();
    if (q.state === 'hit') drawArtFrame(c, f.sheet, Math.min(f.n - 1, Math.floor(q.hitT * C.hitFps)), f.cell[0], f.cell[1], q.x, q.y, J.h, f.stand, f.floor, q.face);
    else {
      const run = q.state !== 'trot' || q.moving;
      drawArtChar(c, run ? 'jackal_side' : 'jackal', q.x, q.y, { face: q.face, t: t + 3, moving: run, walk: q.walk / 14 }, J.h, 0.5);
      if (q.carry) drawGiftBox(c, q.x + q.face * J.h * 0.42, q.y - J.h * 0.55, 13, t, 2, 0, 3);      // the gift in his teeth
    }
  }
  c.restore();
}

/* A gift box instead of a crystal (giftOn): painted once per colour (sprite), with a ribbon and a bow; it bobs like the crystal. */
const GIFT_PAPER = ['#E25C52', '#4FA36B', '#4A86D8', '#E8B23A', '#9A6BCF', '#2FB3A8', '#E77FA8'];
const GIFT_RIBBON = ['#FFE28C', '#F25D52', '#FFE28C', '#F25D52', '#FFE28C', '#FFF3D6', '#FFF3D6'];
function drawGiftBox(c, x, y, r, t, seed, z, hue) {
  hue = ((hue | 0) % 7 + 7) % 7;
  const bob = Math.sin(t * 2.2 + seed) * 2.5, R = 40, k = r / R;
  c.fillStyle = rgba(SHADOW, 0.26); c.beginPath(); c.ellipse(x - 3, y + r * 0.55, r * 0.9, r * 0.32, 0, 0, TAU); c.fill();
  const sp = sprite('giftbox' + hue, 200, 220, cc => {
    const p = GIFT_PAPER[hue], rb = GIFT_RIBBON[hue];
    cc.translate(100, 130);
    cc.fillStyle = shade(p, -0.25); cc.beginPath(); cc.roundRect(-R, -R * 0.75, R * 2, R * 1.7, R * 0.16); cc.fill();          // the box
    cc.fillStyle = p; cc.beginPath(); cc.roundRect(-R, -R * 0.75, R * 1.45, R * 1.7, R * 0.16); cc.fill();                     // its lit front
    cc.fillStyle = shade(p, 0.25); cc.beginPath(); cc.roundRect(-R * 1.1, -R * 1.05, R * 2.2, R * 0.45, R * 0.12); cc.fill(); // the lid
    cc.fillStyle = rb; cc.fillRect(-R * 0.16, -R * 1.05, R * 0.32, R * 2.0); cc.fillRect(-R, -R * 0.12, R * 2, R * 0.26);      // the ribbon
    for (const s of [-1, 1]) { cc.beginPath(); cc.ellipse(s * R * 0.36, -R * 1.25, R * 0.42, R * 0.26, s * -0.5, 0, TAU); cc.fill(); }   // the bow
    cc.fillStyle = shade(rb, -0.2); cc.beginPath(); cc.arc(0, -R * 1.18, R * 0.16, 0, TAU); cc.fill();
    cc.fillStyle = 'rgba(255,255,250,0.55)'; cc.beginPath(); cc.ellipse(-R * 0.6, -R * 0.45, R * 0.18, R * 0.1, -0.5, 0, TAU); cc.fill();
  });
  c.save(); c.translate(x, y - r * 0.55 - (z || 0) + bob); c.rotate(Math.sin(t * 1.7 + seed * 2) * 0.08);
  c.drawImage(sp, -100 * k, -130 * k, 200 * k, 220 * k);
  c.restore();
}
/* The shape for the band and the progress bar (itemPath): a box with a bow. */
function giftPath(c, r) {
  c.beginPath(); c.roundRect(-0.9 * r, -0.55 * r, 1.8 * r, 1.45 * r, 0.18 * r);
  c.ellipse(-0.36 * r, -0.85 * r, 0.36 * r, 0.24 * r, 0.5, 0, TAU); c.moveTo(0.72 * r, -0.85 * r); c.ellipse(0.36 * r, -0.85 * r, 0.36 * r, 0.24 * r, -0.5, 0, TAU);
}
