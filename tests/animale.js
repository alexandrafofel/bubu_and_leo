// Lola si Caine (1 decembrie 2026): cadourile de sub brad pe nivelul 1, animalele care ies, merg dupa eroi si ii apara singure.
const boot = require('./common.js');
(async () => {
  const { page, done } = await boot();
  const bad = [];
  const check = (name, ok, info) => { console.log((ok ? 'OK        ' : 'NEREUSIT  ') + name + (ok ? '' : '  ' + JSON.stringify(info))); if (!ok) bad.push(name); };
  const r = await page.evaluate(() => {
    const G = __game, out = {}; G.Game.diff = ['normal', 'normal']; joined[0] = joined[1] = true;
    try { localStorage.removeItem(G.CONFIG.saveKey); } catch (e) {} Save.load();
    go(chIdx('level', 0)); step(5); let P = G.P;
    out.tree = !!P.xmas && P.xmas.gifts.length === 2 && P.pets.length === 0;
    out.treeFree = !!P.xmas && P.xmas.gifts.every(g => P.L.grid[P.L.ci(g.x, g.y)] === 0) && P.L.grid[P.L.ci(P.xmas.x, P.xmas.y)] === 0;
    // a power opens the gift; Killer's gift gives Câine, Boon's gives Lola
    const [gk, gb] = [P.xmas.gifts.find(g => g.k === 1), P.xmas.gifts.find(g => g.k === 0)];
    P.heroes[0].x = gb.x; P.heroes[0].y = gb.y + 60; step(2); giftSwing(P.heroes[0], 7001); step(2);
    out.oneOpen = gb.open && !gk.open && P.pets.length === 1 && P.pets[0].kind === 'lola';
    // a thrown ball opens the other one
    P.flock.push(newBall(gk.x - 40, gk.y - 30, 200, 0, 1, 1, ++P.kickNo, 1, 0, 1, 'ball')); step(3);
    out.twoOpen = gk.open && P.pets.some(p => p.kind === 'dog');
    out.saved = !!(Save.slot() && Save.slot().pets);
    step(60); out.follow = P.pets.every(p => p.state === 'follow');
    // they walk after their hero
    const h0 = P.heroes[0], h1 = P.heroes[1]; for (let f = 0; f < 240; f++) { inp[0] = { x: 1, y: 0 }; inp[1] = { x: 1, y: 0.1 }; step(1); } inp[0] = { x: 0, y: 0 }; inp[1] = { x: 0, y: 0 }; step(90);
    const lola = P.pets.find(p => p.kind === 'lola'), dog = P.pets.find(p => p.kind === 'dog');
    out.near = Math.hypot(lola.x - h0.x, lola.y - h0.y) < 300 && Math.hypot(dog.x - h1.x, dog.y - h1.y) < 300;
    out.dist = [Math.round(Math.hypot(lola.x - h0.x, lola.y - h0.y)), Math.round(Math.hypot(dog.x - h1.x, dog.y - h1.y))];
    // they defend: an awake monster near Boon gets a kitten, one near Killer gets Câine
    const L = P.L; G.CONFIG.lupta.george.on = false;
    const free = (h, dx) => { for (const s of [dx, -dx, 0]) for (const dy of [0, 120, -120]) { const x = h.x + s, y = h.y + dy; if (Math.abs(s) > 100 && L.grid[L.ci(x, y)] === 0) return [x, y]; } return [h.x + dx, h.y]; };
    const m1 = L.beetles.find(b => b.state !== 'dead'), m2 = L.beetles.find(b => b !== m1 && b.state !== 'dead');
    for (const b of L.beetles) if (b !== m1 && b !== m2) { b.state = 'dead'; b.t = 999; }
    const p1 = free(h0, 320), p2 = free(h1, -260);
    Object.assign(m1, { x: p1[0], y: p1[1], state: 'chase', t: 30, hp: 3, maxHp: 3 }); Object.assign(m2, { x: p2[0], y: p2[1], state: 'chase', t: 30, hp: 3, maxHp: 3 });
    h0.inv = h1.inv = 99; let kit = false, pee = false;
    for (let f = 0; f < 300; f++) { step(1); if (P.kits.length) kit = true; if (dog.state === 'pee') pee = true; }
    out.kit = kit; out.pee = pee; out.hurt = [m1.hp, m2.hp]; out.hurtOk = m1.hp < 3 || m1.state === 'dead'; out.hurtOk2 = m2.hp < 3 || m2.state === 'dead';
    // (2 December 2026) a sleeping monster close to the hero is killed too, not left to wake up
    for (const b of L.beetles) { b.state = 'dead'; b.t = 999; }
    Object.assign(m1, { x: p1[0], y: p1[1], state: 'sleep', t: 0, hp: 3, cool: 99 }); step(200); out.sleepKilled = m1.state === 'dead';
    // I10 (3 December 2026): on the next level they do not come by themselves any more, they are called with L2 (tests/animale-l2.js)
    go(chIdx('level', 1)); step(5); P = G.P; out.next = !P.xmas && P.pets.length === 0;
    // a new game without them: level 2 has no pets
    Save.own().pets = false; go(chIdx('level', 1)); step(5); out.none = G.P.pets.length === 0;
    // alone: both gifts can still be opened, both animals walk after the one hero
    Save.own().pets = false; joined[1] = false; go(chIdx('level', 0)); step(5); P = G.P;
    for (const g of P.xmas.gifts) openGift(g); step(90); out.solo = P.pets.length === 2 && P.pets.every(p => petOwner(p) === P.heroes[0]);
    joined[1] = true; G.CONFIG.lupta.george.on = true;
    return out;
  });
  console.log(JSON.stringify(r));
  check('nivelul 1: bradul cu doua cadouri, fara animale la inceput', r.tree, r);
  check('bradul si cadourile stau pe pamant liber', r.treeFree, r);
  check('o putere deschide cadoul lui Boon: iese Lola', r.oneOpen, r);
  check('o minge aruncata deschide cadoul lui Killer: iese Caine', r.twoOpen, r);
  check('animalele raman salvate (g2.pets)', r.saved, r);
  check('animalele merg dupa eroul lor', r.follow && r.near, r.dist);
  check('Lola arunca un pui in monstrul de langa Boon', r.kit && r.hurtOk, [r.kit, r.hurt]);
  check('Caine face pipi pe monstrul de langa Killer', r.pee && r.hurtOk2, [r.pee, r.hurt]);
  check('si monstrii care dorm, langa erou, sunt omorati', r.sleepKilled, r);
  check('pe nivelul 2 nu vin singure: se cheama cu L2 (I10)', r.next, r);
  check('fara cadourile deschise, nu vin pe alte niveluri', r.none, r);
  check('un singur jucator: ambele animale merg dupa el', r.solo, r);
  // ---- the filmed movement (1 December 2026): they walk, run, breathe, bark and meow from Krea clips ----
  await page.waitForTimeout(1500);                                   // the recorded sounds are decoded in the background
  const a = await page.evaluate(() => {
    const G = __game, out = {}, C = G.CONFIG.pets, A = C.anim; G.Game.diff = ['normal', 'normal']; joined[0] = joined[1] = true; G.CONFIG.lupta.george.on = false;
    // every sheet is there, has room for its frames, no frame is empty and none is cut at the edge of its cell
    out.sheets = []; const cv = makeCanvas(400, 300), c = cv.getContext('2d', { willReadFrequently: true });
    for (const kind of ['dog', 'lola']) {
      const K = A[kind], moves = [['idle', K.idle], ['walk', K.walk], ['run', K.run]].concat(K.say.map((m, i) => ['say' + i, m]));
      for (const [name, M] of moves) {
        const n = 'anim_' + kind + '_' + name, im = ART[n]; if (!artOk(n)) { out.sheets.push(n + ' lipseste'); continue; }
        const cols = Math.round(im.naturalWidth / K.cell[0]), rows = Math.round(im.naturalHeight / K.cell[1]);
        if (im.naturalWidth % K.cell[0] || im.naturalHeight % K.cell[1] || cols * rows < M.n || cols * (rows - 1) >= M.n) out.sheets.push(n + ' marime ' + im.naturalWidth + 'x' + im.naturalHeight + ' n ' + M.n);
        if (M.n < 6) out.sheets.push(n + ' prea putine cadre: ' + M.n);
        for (let i = 0; i < M.n; i++) {
          c.clearRect(0, 0, 400, 300); c.drawImage(im, (i % cols) * K.cell[0], Math.floor(i / cols) * K.cell[1], K.cell[0], K.cell[1], 0, 0, K.cell[0], K.cell[1]);
          const d = c.getImageData(0, 0, K.cell[0], K.cell[1]).data, W = K.cell[0], H = K.cell[1]; let fill = 0, edge = 0, bottom = 0;
          for (let y = 0; y < H; y += 2) for (let x = 0; x < W; x += 2) { const al = d[(y * W + x) * 4 + 3]; if (al > 128) { fill++; if (y > bottom) bottom = y; } if ((x < 2 || x > W - 4 || y < 2) && al > 60) edge++; }
          if (fill < 1500) out.sheets.push(n + ' cadrul ' + i + ' e gol');
          if (edge) out.sheets.push(n + ' cadrul ' + i + ' e taiat');
          if (H - K.floor - bottom > 40 && name !== 'run') out.sheets.push(n + ' cadrul ' + i + ' pluteste: ' + (H - K.floor - bottom));       // the feet are on the ground line
        }
      }
    }
    Save.own().pets = false; go(chIdx('level', 0)); step(5); const P = G.P; for (const g of P.xmas.gifts) openGift(g); step(150);
    for (const b of P.L.beetles) { b.state = 'dead'; b.t = 999; } for (const c of P.L.cones) { c.state = 'gone'; c.t = 999; } if (P.L.birds) for (const bd of P.L.birds) { bd.state = 'gone'; bd.t = 999; }      // nothing for them to guard against: they just walk
    const dog = P.pets.find(p => p.kind === 'dog'), lola = P.pets.find(p => p.kind === 'lola'), still = { x: 0, y: 0 };
    // standing: they breathe (the frames of 'idle' go on)
    inp[0] = still; inp[1] = still; step(120); const fr = new Set(); let an = new Set();
    dog.nextSay = lola.nextSay = 99;
    for (let f = 0; f < 90; f++) { step(1); fr.add(petFrame(dog, dog.anim) + ':' + petFrame(lola, lola.anim)); an.add(dog.anim + lola.anim); }
    out.breathe = [fr.size, [...an]];
    // their heroes walk: they walk too, the whole way (no darting and stopping), and the feet follow the ground
    let changes = 0, last = '', walk = 0, tot = 0; let d0 = 0, ph0 = 0;
    for (let f = 0; f < 240; f++) { inp[0] = { x: 1, y: 0 }; inp[1] = { x: 1, y: 0 }; step(1); if (f === 59) { d0 = dog.dist; ph0 = dog.phase; } if (f < 60) continue; const k = dog.anim + '|' + lola.anim; if (k !== last) { changes++; last = k; } tot++; if (dog.anim === 'walk' && lola.anim === 'walk') walk++; }
    out.walk = [walk, tot, changes, Math.round(dog.spd), Math.round(lola.spd)];
    { const want = ((dog.dist - d0) / A.dog.walk.stride) % 1, got = (dog.phase - ph0 + 1) % 1, e = Math.abs(want - got); out.feet = Math.min(e, 1 - e); }      // one cycle of the legs for every stride walked
    // their heroes run: they run
    let run = 0; tot = 0; inp[0].runP = inp[1].runP = true;
    for (let f = 0; f < 75; f++) { inp[0].x = inp[1].x = -1; inp[0].run = inp[1].run = true; step(1); if (f < 35) continue; tot++; if (dog.anim === 'run' && lola.anim === 'run') run++; }      // back over the ground they just walked: nothing in the way
    out.run = [run, tot, Math.round(dog.spd), P.heroes[0].run, P.heroes[1].run]; out.keep = P.pets.every(p => dist(p.x, p.y, petOwner(p).x, petOwner(p).y) < 420);
    // they bark and meow: the recorded sound of the move, and the move with the open mouth while they stand
    inp[0] = still; inp[1] = still; step(120);
    const p0 = G.Snd.petPlayed(); petSay(dog); petSay(lola); step(3);
    out.say = [dog.anim, lola.anim, G.Snd.petCount('woof'), G.Snd.petCount('meow'), G.Snd.petPlayed() - p0, A.dog.say.length, A.lola.say.length];
    step(Math.ceil(Math.max(dog.sayT, lola.sayT) * 60) + 20); out.sayEnd = [dog.anim, lola.anim];
    // now and then they say something by themselves
    dog.state = 'follow'; dog.target = null; dog.cool = 99; dog.nextSay = 0.2; step(30); out.self = dog.sayT > 0 && dog.nextSay >= C.sayEvery[0]; dog.cool = 1;      // standing by his hero (I6: a pee now lasts a few seconds)
    // without the sheets (or with the Krea look off) the one picture is still drawn: nothing breaks
    G.CONFIG.look.art = false; G.draw(); G.CONFIG.look.art = true; out.plain = true;
    G.CONFIG.lupta.george.on = true;
    return out;
  });
  check('foile de cadre: toate exista, niciun cadru gol, taiat sau in aer', a.sheets.length === 0, a.sheets.slice(0, 6));
  check('stau si respira (cadrele merg mai departe)', a.breathe[0] >= 8 && a.breathe[1].length === 1 && a.breathe[1][0] === 'idleidle', a.breathe);
  check('merg cand eroii merg, fara opriri', a.walk[0] >= a.walk[1] * 0.95 && a.walk[2] <= 2, a.walk);
  check('picioarele merg dupa drumul facut', a.feet < 0.02, a.feet);
  check('fug cand eroii fug, si tin pasul cu ei', a.run[0] >= a.run[1] * 0.9 && a.keep, [a.run, a.keep]);
  check('latra si miauna: sunetul inregistrat si miscarea cu gura deschisa', /^say/.test(a.say[0]) && /^say/.test(a.say[1]) && a.say[2] === a.say[5] && a.say[3] === a.say[6] && a.say[4] === 2, a.say);
  check('dupa latrat stau din nou si respira', a.sayEnd[0] === 'idle' && a.sayEnd[1] === 'idle', a.sayEnd);
  check('din cand in cand latra singur', a.self, a);
  check('fara stilul Krea jocul merge mai departe', a.plain);
  // ---- (2 December 2026) they guard a circle around their hero: everything dangerous in it dies in one hit, the diamonds stay ----
  const g = await page.evaluate(() => {
    const G = __game, C = G.CONFIG, out = {}; G.Game.diff = ['normal', 'normal']; joined[0] = joined[1] = true; C.lupta.george.on = false;
    Save.own().pets = true; let n = 0;
    for (n = 1; n < 7; n++) { go(chIdx('level', n)); step(5); if (G.P.L.birds && G.P.L.cones.length) break; }
    { const Q = G.P, cost = C.pets.buy.cost; Q.found[0] = Q.found[1] = cost; buyPet(0); buyPet(1); step(50); Q.found[0] = Q.found[1] = 0; out.called = Q.pets.length; }      // I10: from level 2 they are called with L2
    const P = G.P, L = P.L, [b0, b1] = P.heroes; out.level = n;
    for (const b of L.beetles) { b.state = 'dead'; b.t = 999; } for (const c of L.cones) { c.state = 'gone'; c.t = 999; } for (const bd of L.birds) { bd.state = 'gone'; bd.t = 999; }
    // the two heroes stand together on free ground, the pets next to them
    const free = (x, y) => L.grid[L.ci(x, y)] === 0 && L.reach[L.ci(x, y)], R = C.pets.guard;      // every place below is a part of the circle (I3: the circle can change)
    let cx = 0, cy = 0; for (const c of L.reachCells(b0.x, b0.y, 0, 1600, 0)) { let ok = true; for (const [dx, dy] of [[-0.86 * R, 0], [0.86 * R, 0], [0, -0.5 * R], [0, 0.5 * R], [-0.66 * R, 0.4 * R], [0.62 * R, -0.38 * R], [1.6 * R, 0], [-1.6 * R, 0]]) if (!free(c.x + dx, c.y + dy) || bandSide(L, c.x + dx, c.y + dy) !== bandSide(L, c.x, c.y)) { ok = false; break; } if (ok) { cx = c.x; cy = c.y; break; } }
    out.spot = !!cx; b0.x = cx - 60; b0.y = cy; b1.x = cx + 60; b1.y = cy; b0.inv = b1.inv = 999;
    for (const p of P.pets) { p.x = cx + (p.k ? 90 : -90); p.y = cy + 40; p.state = 'follow'; p.target = null; p.cool = 0; }
    step(2);
    const kid = L.beetles.filter(b => !b.thrown)[0], kidB = L.beetles.filter(b => !b.thrown)[1], far = L.beetles.filter(b => !b.thrown)[2];
    const put = (b, dx, dy, o) => Object.assign(b, { x: cx + dx, y: cy + dy, hx: cx + dx, hy: cy + dy, vx: 0, vy: 0, t: 30, cool: 99 }, o);
    put(kid, 0.8 * R, 0, { state: 'chase', hp: 5, maxHp: 5 });                                  // an awake monster with 5 hearts
    put(kidB, -0.66 * R, 0.4 * R, { state: 'sleep', hp: 3, maxHp: 3 });                              // a sleeping one
    addSnail(cx, cy - 0.46 * R, 0); const snail = L.beetles[L.beetles.length - 1];             // a snail out of a tree
    put(far, 1.6 * R, 0, { state: 'sleep', hp: 3, maxHp: 3 });                                  // far outside the circle: left alone
    const cone = L.cones[0]; Object.assign(cone, { x: cx - 0.46 * R, y: cy - 0.38 * R, state: 'roll', hp: 2, fade: 1, lane: { x: cx - 0.46 * R, y0: cy - 600, y1: cy + 2000 } });
    const bird = L.birds[0]; Object.assign(bird, { x: cx + 0.58 * R, y: cy - 0.31 * R, state: 'fly', dir: -1, hp: 2, rest: 99, grab: null });
    const foes = [kid, kidB, snail, cone, bird], eggs0 = P.eggs.length, found0 = P.found[0] + P.found[1];
    const DD = C.difficulty, pick = {}; for (const d in DD) { pick[d] = DD[d].pickupRadius; DD[d].pickupRadius = 0; }      // the heroes pick nothing up here: only the pets act
    let t = 0; for (; t < 360 && foes.some(e => petAlive(e)); t++) { b0.x = cx - 60; b0.y = cy; b1.x = cx + 60; b1.y = cy; step(1); }
    for (const d in DD) DD[d].pickupRadius = pick[d];
    out.secs = +(t / 60).toFixed(2); out.alive = foes.map(e => petAlive(e)); out.far = far.state;
    out.eggs = P.eggs.length - eggs0; out.found = P.found[0] + P.found[1] - found0;
    out.kits = P.kits.length; C.lupta.george.on = true; return out;
  });
  console.log(JSON.stringify(g));
  check('paza: un loc liber pe un nivel cu conuri si pasari', g.spot, g);
  check('paza: tot ce e periculos in cerc moare (treaz, adormit, melc, con, pasare)', g.alive.every(a => !a) && g.secs < 5, g);
  check('paza: un monstru din afara cercului e lasat in pace', g.far === 'sleep', g);
  check('paza: diamantele raman pe jos, pentru Boon si Killer', g.eggs > 0 && g.found === 0, g);
  // ---- Lola's kittens (2 December 2026): they leave curled up in a ball and stretch out in a leap on the way to the monster ----
  const kitStage = (want) => page.evaluate((want) => {
    const G = __game, P = G.P;
    if (want === 0) {
      G.Game.diff = ['normal', 'normal']; joined[0] = joined[1] = true; G.CONFIG.lupta.george.on = false;
      Save.own().pets = false; go(chIdx('level', 0)); step(5); for (const g of G.P.xmas.gifts) openGift(g); step(150);
      const Q = G.P, L = Q.L, h = Q.heroes[0], lola = Q.pets.find(p => p.kind === 'lola'); h.inv = 99; Q.heroes[1].inv = 99;
      for (const b of L.beetles) { b.state = 'dead'; b.t = 999; } for (const c of L.cones) { c.state = 'gone'; c.t = 999; } if (L.birds) for (const bd of L.birds) { bd.state = 'gone'; bd.t = 999; }
      Q.kits.length = 0; const m = L.beetles.find(b => !b.thrown) || L.beetles[0]; let x = lola.x + 260, y = lola.y;
      outer: for (const dx of [260, 230, 200, -260, -230]) for (const dy of [0, 60, -60]) if (L.grid[L.ci(lola.x + dx, lola.y + dy)] === 0) { x = lola.x + dx; y = lola.y + dy; break outer; }
      Object.assign(m, { x, y, hx: x, hy: y, state: 'sleep', cool: 99, t: 30, hp: 9, maxHp: 9, vx: 0, vy: 0 }); window.__kitM = m;
      window.__kitSp = G.CONFIG.pets.lola.kitSpeed; G.CONFIG.pets.lola.kitSpeed = 300;      // slower only here, so the pictures catch each part of the flight
      const dogP = Q.pets.find(p => p.kind === 'dog'); lola.cool = 0; for (let f = 0; f < 120 && !Q.kits.length; f++) { dogP.cool = 99; step(1); }     // only Lola here: Câine waits
      const files = ['ball', 'leap'].every(k => [0, 1, 2, 3, 4].every(i => artOk('pet_kit' + k + i)));
      return { files, kits: Q.kits.length, m: [Math.round(m.x - h.x), Math.round(m.y - h.y), m.state], lola: [Math.round(lola.x - h.x), Math.round(lola.y - h.y), lola.state, lola.cool] };
    }
    const q = P.kits.find(k => k.target === window.__kitM) || P.kits[0]; if (!q) return { gone: true };
    for (let f = 0; f < 240 && q.state === 'fly' && q.t / q.dur < want; f++) step(1);
    const m = window.__kitM; if (m) { m.x = q.tx; m.y = q.ty; }
    G.draw(); const v = worldView(); return { u: q.t / q.dur, open: q.open, state: q.state, z: q.z, sx: (q.x - v.l) * v.z, sy: (q.y - 22 - q.z - v.tp) * v.z };
  }, want);
  const k0 = await kitStage(0);
  const clip = (k) => ({ x: Math.max(0, Math.min(1920 - 520, k.sx - 200)), y: Math.max(0, Math.min(1080 - 360, k.sy - 140)), width: 520, height: 360 });     // close up, around the kitten
  const k1 = await kitStage(0.06); await page.screenshot({ path: 'animale_pui_ghem.png', clip: clip(k1) });
  const k2 = await kitStage(0.38); await page.screenshot({ path: 'animale_pui_deschide.png', clip: clip(k2) });
  const k2b = await kitStage(0.7); await page.screenshot({ path: 'animale_pui_salt.png', clip: clip(k2b) });
  const k3 = await page.evaluate(() => { const P = __game.P, q = P.kits.find(k => k.target === window.__kitM) || P.kits[0]; for (let f = 0; f < 240 && q && q.state === 'fly'; f++) step(1); __game.CONFIG.lupta.george.on = true; __game.CONFIG.pets.lola.kitSpeed = window.__kitSp; return q ? { state: q.state, open: q.open } : { gone: true }; });
  console.log(JSON.stringify({ k0, k1, k2, k2b, k3 }));
  check('puii: cele zece imagini (ghem si salt) exista', k0.files, k0);
  check('Lola arunca puiul strans ghem', k0.kits === 1 && k1.state === 'fly' && k1.open === 0, k1);
  check('pe drum se deschide, langa monstru e intins in salt', k2.open > 0 && k2b.state === 'fly' && k2b.open === 1, [k2, k2b]);
  check('dupa lovitura se strange iar ghem si se rostogoleste inapoi', k3.gone || (k3.state === 'back' && k3.open === 0), k3);
  console.log(bad.length ? 'NEREUSIT: ' + bad.join(', ') : 'animale OK');
  await done();
})();
