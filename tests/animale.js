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
    // they leave sleeping monsters alone
    for (const b of L.beetles) { b.state = 'dead'; b.t = 999; }
    Object.assign(m1, { x: p1[0], y: p1[1], state: 'sleep', t: 0, hp: 3 }); step(200); out.sleepAlone = m1.hp === 3 && m1.state === 'sleep';
    // on the next level they come along (saved), without gifts
    go(chIdx('level', 1)); step(5); P = G.P; out.next = !P.xmas && P.pets.length === 2;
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
  check('monstrii care dorm sunt lasati in pace', r.sleepAlone, r);
  check('pe nivelul urmator vin cu eroii, fara cadouri', r.next, r);
  check('fara cadourile deschise, nu vin pe alte niveluri', r.none, r);
  check('un singur jucator: ambele animale merg dupa el', r.solo, r);
  console.log(bad.length ? 'NEREUSIT: ' + bad.join(', ') : 'animale OK');
  await done();
})();
