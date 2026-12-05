/* ---------- Winter on level 1 (5 December 2026, CONFIG.winter, docs/10-gameplay.md "Iarna", docs/05-pictura.md) ----------
   Snow falls over the screen and covers the level (the snowy Krea pictures l1w_*, PALS_WINTER in 06-level.js). Footprints stay in
   the snow for a few seconds. Frozen puddles on the paths make a hero slide (he keeps his speed and turns slowly) but never fall.
   George throws snowballs here (snowKind): one that hits a hero dazes him as before; one that hits nobody leaves a round patch of
   fresh ice, which melts after a while. A hero who steps on fresh ice slides, falls and gets up by himself, without losing
   anything (the Krea film fall_<hero>). A monster without skates or skis falls there too and stays dazed. Some monsters skate
   (fast, in wide curves, turning slowly; they fall when they bump into a tree) and some ski (zigzag, slow at each turn): their
   own Krea pictures (kid_*_skate, kid_*_ski) and films (anim_skate_*, anim_ski_*). Nothing here can end the game or block a hero.
   The fixed puddles are P.iceFixed, the fresh ice P.ice, the footprints P.prints. Drawn on the ground (drawWinterGround, in
   drawWorldFlat, so also in 3D) and over the screen (drawSnowfall). */
const winterOn = () => !!(P && P.L && !P.L.boss && isWinter(P.L.def));
const WINTER_FILM = n => { const F = CONFIG.winter.films[n]; return F && artOn() && artOk(n) ? F : null; };

/* At the start of the level: the frozen puddles (on the path, far from the start, the nest and the Christmas tree) and the
   monsters that get skates or skis. Called by startPlay after petsStart (the tree must already stand). */
function winterStart() {
  P.ice = []; P.iceFixed = []; P.prints = []; P.flakes = null;
  if (!winterOn()) return;
  const L = P.L, W = CONFIG.winter, I = W.ice, r = rng(L.idx * 97 + 13), keep = [L.spawn, L.nest];
  if (P.xmas) keep.push(P.xmas);
  const pts = L.path.filter(p => keep.every(q => dist(p[0], p[1], q.x, q.y) >= I.keep + 40));      // the part of the path far enough from them
  for (let k = 0; k < I.n; k++) {                        // one puddle in each part of the path, from left to right
    for (let tries = 0; tries < 80; tries++) {
      if (!pts.length) break;
      const u = tries < 40 ? (k + 0.3 + r() * 0.4) / I.n : r(), p = pts[Math.min(pts.length - 1, Math.floor(u * pts.length))];      // in its part of the path; if there is no room there, anywhere on it
      const x = p[0] + (r() - 0.5) * 60, y = p[1] + (r() - 0.5) * 40, rad = lerp(I.r[0], I.r[1], r());
      if (keep.some(q => dist(x, y, q.x, q.y) < I.keep) || !iceRoom(L, x, y, rad)) continue;
      if (P.iceFixed.some(q => dist(x, y, q.x, q.y) < q.r + rad + 200)) continue;
      P.iceFixed.push({ x, y, r: rad, seed: k + 1 }); break;
    }
  }
  gearAssign(L);
}
/* Room for a patch of ice at (x, y): free ground all over it (no water, no wall) and nothing standing on it (a tree, a rock, a flower). */
function iceRoom(L, x, y, rad) {
  for (let a = 0; a < 12; a++) for (const k of [0.4, 1]) { const px = x + Math.cos(a * TAU / 12) * rad * k, py = y + Math.sin(a * TAU / 12) * rad * 0.6 * k, i = L.ci(px, py); if (!L.reach[i] || L.grid[i] !== 0) return false; }
  if (!L.reach[L.ci(x, y)]) return false;
  return !L.solids.some(q => { const dx = (q.x - x) / (rad + q.r + 30), dy = (q.y - y) / ((rad + q.r) * 0.6 + 30); return dx * dx + dy * dy < 1; });
}
/* Skates and skis: the monsters that already look like one of the gear pictures get it, then others become one, in turn. */
function gearAssign(L) {
  const G = CONFIG.winter.gear, bs = L.beetles.filter(b => !b.thrown && isKidLook(b.look));
  let ns = 0, nk = 0;
  for (const b of bs) {
    if (G.skateLooks.includes(b.look) && ns < G.skate) { b.gear = 'skate'; ns++; }
    else if (G.skiLooks.includes(b.look) && nk < G.ski) { b.gear = 'ski'; nk++; }
  }
  for (const b of bs) {
    if (b.gear) continue;
    if (ns < G.skate) { b.look = G.skateLooks[ns % G.skateLooks.length]; b.gear = 'skate'; ns++; }
    else if (nk < G.ski) { b.look = G.skiLooks[nk % G.skiLooks.length]; b.gear = 'ski'; nk++; }
  }
  for (const b of bs) if (b.gear) { b.spd = 0; b.dir = 0; b.zig = 1; b.zigT = 0; b.gearPh = (b.seed || 0) * 50; }
}
/* What lies under (x, y): 2 = fresh ice (George's), 1 = a frozen puddle, 0 = snow. */
function iceAt(x, y) {
  if (!P.ice) return 0;
  for (const q of P.ice) if (q.t < q.melt * 0.92) { const dx = (x - q.x) / q.r, dy = (y - q.y) / (q.r * 0.6); if (dx * dx + dy * dy < 1) return 2; }
  for (const q of P.iceFixed) { const dx = (x - q.x) / q.r, dy = (y - q.y) / (q.r * 0.6); if (dx * dx + dy * dy < 1) return 1; }
  return 0;
}
/* What George throws: snowballs in winter, the usual things elsewhere. */
const snowKind = k => winterOn() ? 'snow' : k;
/* A snowball lands: a puff of snow, and where it hit nobody, a patch of fresh ice (never in the nest, on water or off the level). */
function snowLand(p, hit) {
  const L = P.L, W = CONFIG.winter;
  Snd.play('snowPuff');
  burst(p.tx, p.ty - 12, 16, { kind: 'dust', cols: ['#FFFFFF', '#F2F0FF', '#E2E6FF'], speed: 190, life: 0.7, size: 13, g: 60, drag: 2.4 });
  if (hit || !winterOn()) return;
  const r = W.snowball.ice, ok = L.reach[L.ci(p.tx, p.ty)] && L.grid[L.ci(p.tx, p.ty)] < 2 && dist(p.tx, p.ty, L.nest.x, L.nest.y) > CONFIG.nestSafeRadius + r;
  if (!ok) return;
  P.ice.push({ x: p.tx, y: p.ty, r, t: 0, melt: mechEasy() ? W.snowball.meltEasy : W.snowball.melt, seed: (Math.random() * 1e3) | 0 });
  burst(p.tx, p.ty, 10, { kind: 'spark', cols: ['#FFFFFF', '#D8ECFF'], speed: 120, life: 0.6, size: 6, g: 0, drag: 2 });
}
/* George throws snow: his throwing film starts, and the snowballs leave his hand when it does (the new ones wait a little). */
function georgeSnowThrow(d, from) {
  if (!winterOn() || !d) return;
  const F = CONFIG.winter.throwLead;
  for (let i = from; i < d.proj.length; i++) if (d.proj[i].kind === 'snow') d.proj[i].t -= F;
  d.snowT = 0;
}
/* Every frame: the fresh ice melts, the footprints fade, dazed monsters get up. */
function winterUpdate(dt) {
  if (!P.ice) return;
  for (let i = P.ice.length - 1; i >= 0; i--) { const q = P.ice[i]; q.t += dt; if (q.t >= q.melt) P.ice.splice(i, 1); }
  const life = CONFIG.winter.prints.life;
  for (let i = P.prints.length - 1; i >= 0; i--) { const q = P.prints[i]; q.t += dt; if (q.t >= life) P.prints.splice(i, 1); }
  for (const b of P.L.beetles) if (b.slipT > 0) b.slipT = Math.max(0, b.slipT - dt);
  if (P.duel && P.duel.snowT != null) P.duel.snowT += dt;
}

/* ---------- The heroes on snow and ice ---------- */
/* How fast hero h can change his speed this frame (12 = as always). On ice: little (he slides). Fresh ice: he falls. */
function winterHero(h, s, dt) {
  if (!winterOn()) return 12;
  const W = CONFIG.winter, S = W.slip;
  if (h.slipT > 0) {
    h.slipT = Math.max(0, h.slipT - dt);
    const u = 1 - h.slipT / h.slipDur;
    return u < S.slide / h.slipDur ? 1.2 : 7;                 // first he still slides, then he lies still
  }
  if (h.down || h.carried || h.z > 0) return 12;
  const ice = iceAt(h.x, h.y);
  if (ice === 2 && s.joined && h.dizzy <= 0 && h.inv <= 0 && !h.safe && h.boost <= 0) { heroSlip(h); return 1.2; }
  if (ice) {
    if (!h.onIce && Math.hypot(h.vx, h.vy) > 120 && s.joined) Snd.play('slide', 0, h.k);
    h.onIce = true; return h.run ? W.ice.gripRun : W.ice.grip;
  }
  h.onIce = false; return 12;
}
/* A hero slips on fresh ice: he slides, falls on his back and gets up by himself. He loses nothing; afterwards he is safe a while. */
function heroSlip(h) {
  const S = CONFIG.winter.slip, dur = mechEasy() ? S.timeEasy : S.time;
  h.slipT = h.slipDur = dur; h.dizzy = Math.max(h.dizzy, dur); h.inv = Math.max(h.inv, dur + S.safe);
  h.charging = false; h.charge = 0; h.spinT = -1; h.stompT = -1; stopRun(h); h.onIce = true;
  faceEvent(h, 'scared', dur);
  Snd.play('slip', 0, h.k); say(h.k, 'hurt'); Input.rumble(h.k, 0.4, 0.3, 200);
  burst(h.x, h.y - 6, 12, { kind: 'dust', cols: ['#FFFFFF', '#EEF0FF'], speed: 150, life: 0.6, size: 12, g: 40, drag: 2.4 });
}
/* A footprint (one foot) in the snow, a little to the side of the way he walks. */
function footPrint(h, foot) {
  if (!P.prints || h.onIce) return;
  const v = Math.hypot(h.vx, h.vy) || 1, nx = -h.vy / v, ny = h.vx / v, o = foot ? 9 : -9;
  P.prints.push({ x: h.x + nx * o, y: h.y + 4 + ny * o * 0.6, t: 0, k: h.k });
  if (P.prints.length > CONFIG.winter.prints.max) P.prints.shift();
}

/* ---------- The monsters on skates and skis ---------- */
/* Moves a monster with skates or skis towards (tx, ty). Skaters glide in wide curves; skiers zigzag and slow down at every turn. */
function gearMove(b, tx, ty, dt, mul) {
  const G = CONFIG.winter.gear, want = Math.atan2(ty - b.y, tx - b.x);
  let top, dir;
  if (b.gear === 'skate') {
    top = G.skateSpeed * mul * (iceAt(b.x, b.y) ? G.iceBoost : 1);
    let dd = want - b.dir; dd = Math.atan2(Math.sin(dd), Math.cos(dd));
    if (b.spd < 20) b.dir = want; else b.dir += clamp(dd, -G.skateTurn * dt, G.skateTurn * dt);
    dir = b.dir; b.spd += (top - b.spd) * Math.min(1, dt * 1.4);
  } else {
    top = G.skiSpeed * mul;
    b.zigT -= dt; if (b.zigT <= 0) { b.zigT = G.skiZig; b.zig = -b.zig; b.spd *= G.skiSlow; }
    dir = want + b.zig * G.skiAngle; b.dir = dir; b.spd += (top - b.spd) * Math.min(1, dt * 1.8);
    if (Math.floor((b.gearPh + b.spd * dt) / 46) !== Math.floor(b.gearPh / 46) && P.prints) {      // two lines in the snow behind the skis
      const nx = -Math.sin(dir), ny = Math.cos(dir);
      for (const o of [-8, 8]) P.prints.push({ x: b.x + nx * o, y: b.y + 2 + ny * o * 0.6, t: 0, k: 2 });
      if (P.prints.length > CONFIG.winter.prints.max) P.prints.splice(0, 2);
    }
  }
  b.vx = Math.cos(dir) * b.spd; b.vy = Math.sin(dir) * b.spd * 0.8;
  b.x += b.vx * dt; b.y += b.vy * dt; b.gearPh += b.spd * dt;
  if (Math.abs(b.vx) > 12) b.face = b.vx > 0 ? 1 : -1;
}
/* After a monster moved (cx0, cy0 = where collide found it): a skater that bumped into something fast falls; a monster without
   gear that steps on fresh ice falls too. Both stay dazed a while (state 'stun': they do not move and do not hit). */
function winterMonster(b, cx0, cy0) {
  if (!winterOn() || b.slipT > 0 || (b.state !== 'chase' && b.state !== 'return' && b.state !== 'wake')) return;
  const G = CONFIG.winter.gear, S = CONFIG.winter.slip;
  const bumped = b.gear === 'skate' && b.spd > G.crash && dist(b.x, b.y, cx0, cy0) > 0.5;
  const slipped = !b.gear && iceAt(b.x, b.y) === 2;
  if (!bumped && !slipped) return;
  b.state = 'stun'; b.t = b.slipT = bumped ? G.crashStun : S.monster; b.spd = 0; b.vx = b.vy = 0;
  Snd.play('stun'); burst(b.x, b.y - 10, 10, { kind: 'dust', cols: ['#FFFFFF', '#EEF0FF'], speed: 140, life: 0.6, size: 12, g: 40, drag: 2.4 });
}

/* ---------- Drawing ---------- */
/* A frame of a winter film (CONFIG.winter.films): the frames are at the scale of the picture `still`, drawn h tall at (x, y). */
function drawFilm(c, name, F, still, i, x, y, h, flip) {
  const im = ART[name], [cw, ch] = F.cell, sc = h / ART[still].naturalHeight;
  c.save(); c.translate(x, y); if (flip === -1) c.scale(-1, 1);
  c.drawImage(im, (i % F.n) * cw, 0, cw, ch, -cw / 2 * sc, -(ch - F.floor) * sc, cw * sc, ch * sc);
  c.restore();
}
/* A monster on skates or skis (inside drawKidEnemy, already moved to its place). false = no picture: the usual one is drawn. */
function drawGearMonster(c, b, f, t) {
  const n = b.look, still = n + '_' + b.gear;
  if (!artOn() || !artOk(still) || !artOk(n)) return false;
  const h = (CONFIG.kids.size[n] || 80) * ART[still].naturalHeight / ART[n].naturalHeight;
  const film = 'anim_' + b.gear + '_' + n.slice(4), F = WINTER_FILM(film), moving = (b.state === 'chase' || b.state === 'return') && b.spd > 25;
  if (moving && F) drawFilm(c, film, F, still, Math.floor(b.gearPh / F.stride * F.n), 0, 0, h, f);
  else drawArt(c, still, 0, 0, h, 0.5, f);
  return true;
}
/* The ice and the footprints, on the ground (drawWorldFlat: under everything that stands, also in the 3D world). */
function drawWinterGround(c) {
  if (!P.ice || !winterOn()) return;
  for (const q of P.iceFixed) c.drawImage(iceSprite(q.r, q.seed, false), q.x - q.r * 1.1, q.y - q.r * 0.66);
  for (const q of P.ice) {
    const a = clamp(Math.min(q.t / 0.25, (q.melt - q.t) / 3), 0, 1), s = 0.6 + 0.4 * Math.min(1, q.t / 0.25);
    c.globalAlpha = a; c.drawImage(iceSprite(q.r, q.seed % 4, true), q.x - q.r * 1.1 * s, q.y - q.r * 0.66 * s, q.r * 2.2 * s, q.r * 1.32 * s);
  }
  const life = CONFIG.winter.prints.life, pr = printSprite();
  for (const q of P.prints) { c.globalAlpha = 0.55 * clamp((life - q.t) / 2, 0, 1); const s = q.k === 2 ? 0.7 : 1; c.drawImage(pr, q.x - 9 * s, q.y - 5 * s, 18 * s, 10 * s); }
  c.globalAlpha = 1;
}
/* A patch of ice, painted once: pale blue, a soft rim, two white glints. Fresh ice has a ring of snow around it. */
function iceSprite(r, seed, fresh) {
  const rr = Math.round(r / 10) * 10;
  return sprite('ice' + rr + '_' + seed + (fresh ? 'f' : ''), rr * 2.2, rr * 1.32, cc => {
    const cx = rr * 1.1, cy = rr * 0.66;
    if (fresh) { blobPath(cc, cx, cy, rr * 1.06, rr * 0.64, seed + 7, 0.12, 18); cc.fillStyle = 'rgba(255,255,255,0.85)'; cc.fill(); }
    blobPath(cc, cx, cy, rr, rr * 0.58, seed + 3, 0.08, 18); cc.fillStyle = 'rgba(170,186,236,0.75)'; cc.fill();
    blobPath(cc, cx, cy, rr * 0.9, rr * 0.5, seed + 4, 0.06, 18); cc.fillStyle = 'rgba(214,228,255,0.92)'; cc.fill();
    blobPath(cc, cx - rr * 0.05, cy - rr * 0.04, rr * 0.7, rr * 0.36, seed + 5, 0.06, 16); cc.fillStyle = 'rgba(236,244,255,0.85)'; cc.fill();
    cc.strokeStyle = 'rgba(255,255,255,0.95)'; cc.lineCap = 'round';
    cc.lineWidth = Math.max(3, rr * 0.05); cc.beginPath(); cc.moveTo(cx - rr * 0.5, cy - rr * 0.12); cc.lineTo(cx - rr * 0.18, cy - rr * 0.3); cc.stroke();
    cc.lineWidth = Math.max(2, rr * 0.03); cc.beginPath(); cc.moveTo(cx + rr * 0.1, cy + rr * 0.2); cc.lineTo(cx + rr * 0.4, cy + rr * 0.05); cc.stroke();
  });
}
/* One footprint: a small lilac hollow in the snow. */
function printSprite() {
  return sprite('snowPrint', 18, 10, cc => { cc.fillStyle = 'rgba(120,108,190,0.7)'; cc.beginPath(); cc.ellipse(9, 5, 8, 4.2, 0, 0, TAU); cc.fill(); cc.fillStyle = 'rgba(150,140,210,0.5)'; cc.beginPath(); cc.ellipse(9, 6, 6, 2.6, 0, 0, TAU); cc.fill(); });
}
/* A snowball in the air (drawProjs). */
function drawSnowball(c, x, y, r) {
  const sp = sprite('snowball', 48, 48, cc => {
    cc.fillStyle = 'rgba(140,128,206,0.5)'; cc.beginPath(); cc.arc(25, 26, 21, 0, TAU); cc.fill();
    cc.fillStyle = '#FFFFFF'; cc.beginPath(); cc.arc(24, 24, 20, 0, TAU); cc.fill();
    cc.fillStyle = 'rgba(206,210,246,0.9)'; cc.beginPath(); cc.arc(28, 29, 13, 0, TAU); cc.fill();
    cc.fillStyle = '#FFFFFF'; cc.beginPath(); cc.arc(20, 19, 9, 0, TAU); cc.fill();
  });
  c.drawImage(sp, x - r * 1.2, y - r * 1.2, r * 2.4, r * 2.4);
}
/* A hero who slipped on fresh ice (inside drawHeroFull): the Krea film of his fall, or his picture tipping over. */
function drawHeroSlip(c, h) {
  const n = h.k === 0 ? 'boon' : 'killer', film = 'fall_' + n, F = WINTER_FILM(film), u = clamp(1 - h.slipT / h.slipDur, 0, 0.999);
  const H = CONFIG.look.artSize[n] * h.small;
  if (F && artOk(n)) { drawFilm(c, film, F, n, Math.floor(u * F.n), h.x, h.y, H, n === 'killer' ? 1 : h.face); return true; }
  const k = u < 0.3 ? u / 0.3 : u > 0.75 ? (1 - u) / 0.25 : 1;              // no film: he tips over backwards and comes back
  c.save(); c.translate(h.x, h.y); c.rotate(-h.face * 1.2 * easeOut(k)); c.translate(-h.x, -h.y);
  drawHero(c, h.k, h.x, h.y, Object.assign(heroOpts(h), { live: true }));
  c.restore(); return true;
}
/* George throwing a snowball (DUEL_PAINT.george): the Krea film, while it lasts. false = draw him as always. */
function drawGeorgeThrow(c, d, scale) {
  const F = WINTER_FILM('throw_george');
  if (!F || d.snowT == null || d.snowT >= F.dur || !artOk('george') || d.state === 'tired' || d.state === 'stag' || d.state === 'hurt' || d.state === 'flee' || d.state === 'enter') return false;      // dazed or hurt: as always
  const H = CONFIG.look.artSize.george * scale;
  drawFilm(c, 'throw_george', F, 'george', Math.floor(d.snowT / F.dur * F.n), 0, 0, H, 1);
  return true;
}
/* The snow falling over the screen: flakes painted once, each a few drawImage. They drift with the wind and with the camera. */
let _flakeCam = null;
function drawSnowfall(c, v) {
  if (!winterOn() || !v) return;
  const W = CONFIG.winter, t = P.time;
  if (!P.flakes) {
    const r = rng(7); P.flakes = [];
    for (let i = 0; i < W.flakes; i++) P.flakes.push({ x: r() * 1920, y: r() * 1080, s: lerp(W.flake[0], W.flake[1], r() * r()), v: lerp(W.fall[0], W.fall[1], r()), ph: r() * TAU });
    _flakeCam = null; P.flakeT = t;
  }
  const dt = clamp(t - (P.flakeT ?? t), 0, 0.1); P.flakeT = t;
  const cx = v.l * v.z, cy = v.tp * v.z, mx = _flakeCam ? cx - _flakeCam[0] : 0, my = _flakeCam ? cy - _flakeCam[1] : 0; _flakeCam = [cx, cy];
  const wind = P.wind && P.wind.power > 0.02 ? P.wind.dir * P.wind.power * 160 : 0, sp = flakeSprite();
  for (const f of P.flakes) {
    const near = f.s / W.flake[1];                                    // big flakes are near: they move more with the camera
    f.x += (wind + Math.sin(t * 0.9 + f.ph) * W.sway * 0.6) * dt * (0.5 + near) - mx * (0.4 + near * 0.6);
    f.y += f.v * dt * (0.6 + near * 0.6) - my * (0.4 + near * 0.6);
    if (f.y > 1090) { f.y -= 1100; f.x = (f.x * 7.31 + 397) % 1920; } else if (f.y < -10) f.y += 1100;
    if (f.x < -10) f.x += 1940; else if (f.x > 1930) f.x -= 1940;
    const s = f.s * 1.6; c.globalAlpha = 0.55 + near * 0.4; c.drawImage(sp, f.x - s, f.y - s, s * 2, s * 2);
  }
  c.globalAlpha = 1;
}
/* One snowflake: a soft round cream dot (three circles, painted once). */
function flakeSprite() {
  return sprite('snowFlake', 20, 20, cc => {
    cc.fillStyle = 'rgba(255,255,255,0.25)'; cc.beginPath(); cc.arc(10, 10, 9.5, 0, TAU); cc.fill();
    cc.fillStyle = 'rgba(255,255,255,0.55)'; cc.beginPath(); cc.arc(10, 10, 6.5, 0, TAU); cc.fill();
    cc.fillStyle = '#FFFFFF'; cc.beginPath(); cc.arc(10, 10, 4, 0, TAU); cc.fill();
  });
}
