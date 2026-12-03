// I6 (3 decembrie 2026): pipi-ul lui Caine. Se opreste departe de monstru, cu spatele la el, ridica un picior (banda
// anim_dog_pee), jetul zboara pana la monstru, curge, se termina, pune piciorul jos. Primul pipi doar uda monstrul (picura,
// semnul cu doua picaturi), al doilea il aprinde: arde cateva secunde, nu loveste pe nimeni, apoi dispare si lasa diamantele.
// Focul arata altfel pentru fiecare fel de monstru. O pasare e prinsa tot dintr-o saritura.
// Scrie "animale-pipi OK" sau "NEREUSIT". Capturi: pipi_secventa.png, foc_feluri.png.
const boot = require('./common.js');
(async () => {
  const { page, done } = await boot();
  const bad = [];
  const check = (name, ok, info) => { console.log((ok ? 'OK        ' : 'NEREUSIT  ') + name + (ok ? '' : '  ' + JSON.stringify(info))); if (!ok) bad.push(name); };
  const r = await page.evaluate(() => {
    const G = __game, C = G.CONFIG, D = C.pets.dog, out = {};
    G.Game.diff = ['normal', 'normal']; joined[0] = joined[1] = true;
    go(chIdx('level', 1)); step(5);
    const P = G.P, L = P.L, h = P.heroes[1], o = P.heroes[0];
    const safe = () => { for (const x of P.heroes) { x.inv = 9999; x.down = false; } };
    let spot = null;
    for (const c of L.reachCells(h.x, h.y, 0, 3000, 0)) { let ok = true; for (const [dx, dy] of [[-320, 0], [320, 0], [0, -130], [0, 130]]) if (L.grid[L.ci(c.x + dx, c.y + dy)] >= 2) ok = false; if (ok && c.x > 700 && c.x < L.W - 700 && c.y > 500) { spot = c; break; } }
    out.spot = !!spot; if (!spot) return out;
    const park = () => { h.x = spot.x - 200; h.y = spot.y; o.x = spot.x - 260; o.y = spot.y + 160; };
    park(); safe(); step(20);
    P.pets = []; P.kits = []; addPet(1, h.x - 60, h.y + 20, false); const dog = P.pets[0]; dog.state = 'follow'; dog.cool = 0.3;
    for (const b of L.beetles) { b.x = b.hx = 50; b.y = b.hy = 50; b.state = 'dead'; b.t = 999; }
    for (const c of L.cones) { c.state = 'gone'; c.t = 999; }
    if (L.birds) for (const bd of L.birds) bd.state = 'gone';
    const b = L.beetles[0]; Object.assign(b, { look: undefined, x: spot.x + 120, y: spot.y + 10, hx: spot.x + 120, hy: spot.y + 10, state: 'sleep', cool: 99, hp: 5, maxHp: 5, pees: 0, wet: 0, burn: 0, _fire: null });
    const run = (cond, max) => { for (let i = 0; i < max; i++) { if (cond()) return i; safe(); park(); step(1); } return -1; };
    // 1. he goes, and stops with his back to the monster, far enough for the stream to be seen
    out.toPee = run(() => dog.state === 'pee', 300);
    out.gap = Math.round(dist(dog.x, dog.y, b.x, b.y)); out.back = dog.face === (b.x > dog.x ? -1 : 1);
    out.stunned = b.state === 'stun';
    // 2. the leg goes up (the strip anim_dog_pee), the stream starts after the leg is up, and the stream reaches the monster
    run(() => dog.pt > D.turn + D.lift * 0.6, 120); out.anim = dog.anim; const f1 = petFrame(dog, 'pee');
    run(() => dog.pt > D.turn + D.lift + 0.05, 120); out.jetEarly = peeParts(dog).head;
    run(() => dog.pt > D.turn + D.lift + D.jet + 0.1, 120); out.jetFull = peeParts(dog).head; out.puddle = P.puddles.length;
    const cv = peeCurve(dog, b); out.from = { dx: Math.round((cv.x0 - dog.x) * dog.face), up: Math.round(dog.y - cv.y0) }; out.to = Math.round(dist(cv.x1, cv.y1, b.x, b.y));
    out.drops = P.drops.length; const f2 = petFrame(dog, 'pee'); out.frames = [f1, f2];
    // 3. the first pee ends: the monster is wet and alive; he puts the leg down; the whole pee is slow
    const t0 = dog.pt; run(() => dog.state !== 'pee', 400);
    out.total = +(t0 + 0).toFixed(2); out.peeLen = +(D.turn + D.lift + D.flow + D.drain + D.lower).toFixed(2);
    out.first = { alive: petAlive(b), wet: b.wet, pees: b.pees, hp: b.hp };
    // 4. the second pee sets it on fire
    out.toSecond = run(() => dog.state === 'pee', 400);
    run(() => b.burn > 0, 400); out.burning = b.burn > 0; out.burnTarget = petAlive(b);
    // a hero inside the fire is not hit, the monster does not move
    const bx = b.x, by = b.y; o.inv = 0; o.x = b.x; o.y = b.y; let hurt = false;
    for (let i = 0; i < 60; i++) { o.x = b.x; o.y = b.y; o.inv = 0; step(1); if (o.down || o.dizzy > 0) hurt = true; }
    out.hurt = hurt; out.moved = Math.round(dist(bx, by, b.x, b.y)); safe();
    // 5. it burns out: gone, with its diamonds on the ground
    const eggs0 = P.eggs.length; run(() => b.state === 'dead', 400);
    out.dead = b.state === 'dead'; out.eggs = P.eggs.length - eggs0; out.reset = !b.pees && !b.wet && !b.burn;
    // 6. a bird: still one jump
    const bd = L.birds && L.birds[0];
    if (bd) { Object.assign(bd, { x: spot.x + 160, y: spot.y - 60, state: 'fly', dir: -1, hp: 2, rest: 99, grab: null }); dog.state = 'follow'; dog.cool = 0; dog.target = null; out.bird = run(() => bd.state !== 'fly', 240) >= 0 && !(bd.burn > 0); }
    else out.bird = true;
    // 7. the fire of every kind of monster is its own: robot, snail, Little George, two children's monsters, a pinecone
    const kinds = [{}, { look: 'snail' }, { look: 'mini' }].concat(C.kids.looks.map(l => ({ look: l })));
    const st = kinds.map(k => { const e = Object.assign({ _fire: null }, k); return fireStyle(e); });
    let cone = L.cones[0]; if (!cone) { cone = { x: 0, y: 0, r: 22, state: 'gone', t: 999, rot: 0, fade: 1, hp: 2, lane: { x: 0, y0: 0, y1: 0 } }; L.cones.push(cone); }      // this level has no pinecones: one for the test
    cone._fire = null; st.push(fireStyle(cone));
    out.hues = st.map(s => s.hue); out.extras = st.map(s => s.extra);
    out.hex = st.every(s => s.sparks.every(c => /^#[0-9A-Fa-f]{6}$/.test(c)) && s.smoke.every(c => /^#[0-9A-Fa-f]{6}$/.test(c)));
    out.sheet = artOk('anim_fire') && !!fireSheet(st[1]) && fireSheet(st[1]).width === ART.anim_fire.naturalWidth;
    return out;
  });
  console.log(JSON.stringify(r));
  const D = await page.evaluate(() => __game.CONFIG.pets.dog);
  check('un loc liber pentru proba', r.spot, r);
  check('Caine ajunge la pipi si monstrul sta pe loc', r.toPee >= 0 && r.stunned, r);
  check('se opreste departe de monstru (jetul se vede), cu spatele la el', r.gap > 90 && r.gap < D.peeAt + 100 && r.back, { gap: r.gap, back: r.back });
  check('ridica piciorul: banda anim_dog_pee, cadrele urca', r.anim === 'pee' && r.frames[1] >= r.frames[0] && r.frames[1] >= 4, { anim: r.anim, frames: r.frames });
  check('jetul pleaca dupa ce piciorul e sus si zboara pana la monstru', r.jetEarly > 0 && r.jetEarly < 1 && r.jetFull === 1 && r.to < 40, r);
  check('jetul iese de sub piciorul ridicat (spate, sus)', r.from.dx < -20 && r.from.up > 30, r.from);
  check('stropi si o balta care creste', r.drops > 0 && r.puddle > 0, r);
  check('tot pipi-ul e lent (peste 3 secunde)', r.peeLen > 3, r.peeLen);
  check('primul pipi: monstrul e doar ud, traieste', r.first.alive && r.first.wet === 1 && r.first.pees === 1, r.first);
  check('al doilea pipi il aprinde', r.toSecond >= 0 && r.burning, r);
  check('un monstru care arde nu mai e tinta si nu loveste', !r.burnTarget && !r.hurt && r.moved < 5, r);
  check('arde, apoi dispare si lasa diamantele', r.dead && r.eggs > 0 && r.reset, r);
  check('o pasare e prinsa tot dintr-o saritura', r.bird, r);
  check('focul are alta culoare pentru fiecare fel de monstru (robot, melc, Micul George, cei zece ai copiilor, con)', new Set(r.hues).size === r.hues.length, r.hues);
  check('si alte lucruri mici (fulgere, bule, stele, confetti, scantei)', new Set(r.extras).size >= 5, r.extras);
  check('culorile focului sunt hex (rgba nu da negru)', r.hex, r);
  check('flacarile Krea sunt colorate o data, intr-o panza a lor', r.sheet, r);

  // the pictures: the whole show in a row, and the fires of every kind
  await page.evaluate(() => {
    const G = __game, P = G.P, L = P.L, h = P.heroes[1], o = P.heroes[0];
    for (const x of P.heroes) x.inv = 9999;
    const cx = h.x + 200, cy = h.y + 40;
    const looks = ['mini'].concat(G.CONFIG.kids.looks);      // Little George and the ten children's monsters, in two rows
    looks.forEach((lk, i) => { const e = L.beetles[i + 1] || L.beetles[0]; const gx = cx - 620 + (i % 6) * 220, gy = cy + 40 + Math.floor(i / 6) * 230; Object.assign(e, { look: lk, wasSnail: false, x: gx, y: gy, hx: gx, hy: gy, state: 'stun', t: 99, burn: 99, burn0: 99.6, _fire: null, hp: 5 }); });
    const cone = L.cones[0]; Object.assign(cone, { lane: { x: cx + 700, y0: cy - 2000, y1: cy + 2000 }, x: cx + 700, y: cy + 270, state: 'stun', t: 99, burn: 99, burn0: 99.6, _fire: null, rot: 0, fade: 1 });
    o.x = cx - 700; o.y = cy - 200; h.x = cx - 640; h.y = cy - 200; P.pets = [];
    step(20);
  });
  await page.screenshot({ path: 'foc_feluri.png' });
  console.log(bad.length ? 'NEREUSIT: ' + bad.join(', ') : 'animale-pipi OK');
  await done();
})();
