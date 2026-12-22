// Iarna pe nivelul 1 (5 decembrie 2026, src/079-winter.js, CONFIG.winter). Verifica: nivelul 1 e cu zapada (imaginile l1w_*,
// culorile de iarna) si celelalte nu; baltile inghetate (cate, unde) fac eroul sa alunece dar nu sa cada; bulgarii lui George:
// unul care nu nimereste pe nimeni lasa gheata noua (nu in cuib), unul care nimereste un erou nu; gheata noua se topeste
// (mai repede pe "Usor"); un erou pe gheata noua cade, se ridica singur, nu pierde nimic si dupa aceea e ferit putin; un erou
// lovit (asteapta ajutorul) nu cade; monstrii cu patine si schiuri (cati, imaginile si filmele lor), ca nu stau pe loc,
// melcii pe sanie, Lola si Caine care ii lasa sa patineze, George care arunca des in ambele lupte; patinatorul care se
// izbeste de un copac cade, un monstru fara patine cade pe gheata noua; urmele in zapada; filmele lui George si ale eroilor;
// desenul in 2D si in 3D fara erori. Scrie "iarna OK" sau "NEREUSIT". Capturi: iarna.png, iarna_3d.png, iarna_cazatura.png.
const boot = require('./common.js');
(async () => {
  const { page, done, errs } = await boot();
  const bad = [];
  const check = (name, ok, info) => { console.log((ok ? 'OK        ' : 'NEREUSIT  ') + name + (ok ? '' : '  ' + JSON.stringify(info))); if (!ok) bad.push(name); };
  const r = await page.evaluate(() => {
    const G = __game, C = G.CONFIG, W = C.winter, out = {};
    G.Game.diff = ['normal', 'normal']; joined[0] = joined[1] = true; C.pets.on = false; C.lupta.george.minT = 9999;
    go(chIdx('level', 0)); step(5);
    const P = G.P, L = P.L;
    out.winter = winterOn(); out.pal = !!L.pal.winter; out.tree = L.pal.tree;
    out.art = ['l1w_tree1', 'l1w_tree2', 'l1w_spark', 'l1w_rock', 'l1w_bush', 'l1w_flowers'].filter(n => !artOk(n));
    out.fixed = P.iceFixed.length;
    const keep = [L.spawn, L.nest]; if (P.xmas) keep.push(P.xmas);
    out.fixedFar = P.iceFixed.every(q => keep.every(k => Math.hypot(q.x - k.x, q.y - k.y) >= W.ice.keep));
    out.fixedReach = P.iceFixed.every(q => L.reach[L.ci(q.x, q.y)]);
    for (const b of L.beetles) { b.state = 'dead'; b.t = 9999; }
    const h = P.heroes[0], o = P.heroes[1];
    const park = () => { for (const x of P.heroes) { x.inv = 0; x.dizzy = 0; x.slipT = 0; x.vx = x.vy = 0; x.down = false; x.downT = 0; x.downLeft = 0; x.small = 1; x.boost = 0; } h.x = L.spawn.x; h.y = L.spawn.y; o.x = L.nest.x; o.y = L.nest.y; inp[1] = { x: 0, y: 0 }; };
    // sliding: let go of the stick at full speed; on ice the hero goes much farther than on snow
    const glide = (onIce) => {          // walks at full speed, lets go of the stick: on the puddle (just inside it) or on snow
      park(); const q = P.iceFixed[0], spot = onIce ? { x: q.x - q.r * 0.75, y: q.y } : L.reachCells(L.spawn.x, L.spawn.y, 100, 300, 0).find(c2 => !iceAt(c2.x, c2.y) && !iceAt(c2.x + 150, c2.y) && L.reach[L.ci(c2.x + 150, c2.y)]);
      h.x = spot.x - 120; h.y = spot.y; h.vx = CONFIG.heroes[0].speed; inp[0] = { x: 1, y: 0 };
      for (let i = 0; i < 60 && h.x < spot.x; i++) step(1);
      const x0 = h.x, v0 = Math.hypot(h.vx, h.vy); inp[0] = { x: 0, y: 0 }; step(30);
      return { d: Math.round(h.x - x0), v0: Math.round(v0), slip: h.slipT, dz: h.dizzy };
    };
    out.glideIce = glide(true); out.glideSnow = glide(false);
    // walking across a whole puddle, back and forth: never falls
    park(); { const q = P.iceFixed[1] || P.iceFixed[0]; h.x = q.x - q.r - 30; h.y = q.y; let fell = 0; inp[0] = { x: 1, y: 0 }; for (let i = 0; i < 90; i++) { step(1); if (h.slipT > 0 || h.dizzy > 0) fell++; } inp[0] = { x: -1, y: 0 }; for (let i = 0; i < 90; i++) { step(1); if (h.slipT > 0 || h.dizzy > 0) fell++; } out.fixedFell = fell; }
    inp[0] = { x: 0, y: 0 };
    // George's snowballs: kinds, a miss leaves fresh ice, a hit does not, never in the nest
    out.kinds = [snowKind('bone'), snowKind('ball'), snowKind('rock')];
    park(); P.ice.length = 0;
    const far = L.reachCells(L.spawn.x, L.spawn.y, 300, 600, 0).find(c2 => L.grid[L.ci(c2.x, c2.y)] === 0 && !P.iceFixed.some(q => Math.hypot(q.x - c2.x, q.y - c2.y) < q.r + 100));
    h.x = far.x + 400; h.y = far.y; o.x = L.nest.x; o.y = L.nest.y;
    const land = (x, y) => { const list = [{ sx: x, sy: y - 300, tx: x, ty: y, t: 1, dur: 1, rot: 0, kind: 'snow' }]; stepProj(list, 0.01, null); };
    land(far.x, far.y); out.missIce = P.ice.length; out.iceAtMiss = iceAt(far.x, far.y);
    const dz0 = h.dizzy; land(h.x, h.y); out.hitIce = P.ice.length; out.hitDizzy = h.dizzy > dz0;
    land(L.nest.x, L.nest.y); out.nestIce = P.ice.length;
    // fresh ice: the hero falls, gets up by himself, loses nothing, then is safe a while
    park(); P.ice.length = 0; land(far.x, far.y); step(20);
    const found = P.found.slice(); h.x = far.x - 160; h.y = far.y; inp[0] = { x: 1, y: 0 };
    let fellAt = -1; for (let i = 0; i < 80 && fellAt < 0; i++) { step(1); if (h.slipT > 0) fellAt = i; }
    out.fell = fellAt >= 0; out.slipDur = h.slipDur; out.down = h.down; out.inv = h.inv > W.slip.time;
    window.__fallCap = null;
    if (fellAt >= 0) { step(Math.round(W.slip.time * 60 * 0.5)); G.draw(); window.__fallCap = document.getElementById('game').toDataURL('image/jpeg', 0.8); }
    step(Math.round(W.slip.time * 60) + 5); out.upAgain = h.slipT === 0 && !h.down; out.found = P.found.join() === found.join();
    out.safeAfter = h.inv > 0; const xa = h.x; inp[0] = { x: 1, y: 0 }; step(20); out.walksAgain = Math.abs(h.x - xa) > 30;
    inp[0] = { x: 0, y: 0 };
    // a hero who is down (waiting for help) does not slip
    park(); P.ice.length = 0; land(far.x, far.y); step(20); h.x = far.x; h.y = far.y; h.down = true; step(5); out.downSlip = h.slipT > 0; h.down = false; step(2);
    // melting: normal and "Ușor"
    park(); P.ice.length = 0; land(far.x, far.y); out.melt = P.ice[0] && P.ice[0].melt; step(Math.round((W.snowball.melt + 0.5) * 60)); out.melted = P.ice.length === 0;
    G.Game.diff = ['easy', 'normal']; land(far.x, far.y); out.meltEasy = P.ice[0] && P.ice[0].melt;
    park(); P.ice.length = 0; land(far.x, far.y); step(20); h.x = far.x - 160; h.y = far.y; inp[0] = { x: 1, y: 0 }; let dbg = []; for (let i = 0; i < 80 && !(h.slipT > 0); i++) { step(1); if (i % 10 === 0) dbg.push([Math.round(h.x - far.x), iceAt(h.x, h.y), +h.inv.toFixed(2), +h.dizzy.toFixed(2), h.safe, h.boost]); } out.slipEasy = h.slipDur; out.dbgEasy = dbg; inp[0] = { x: 0, y: 0 };
    G.Game.diff = ['normal', 'normal'];
    // the monsters on skates and skis
    const gear = L.beetles.filter(b => b.gear);
    out.skaters = gear.filter(b => b.gear === 'skate').length; out.skiers = gear.filter(b => b.gear === 'ski').length;
    out.gearLooks = gear.every(b => (b.gear === 'skate' ? W.gear.skateLooks : W.gear.skiLooks).includes(b.look));
    out.gearArt = [...new Set(gear.map(b => b.look + '_' + b.gear))].filter(n => !artOk(n));
    out.films = Object.entries(W.films).map(([n, F]) => { const im = ART[n]; if (!im || !artOk(n)) return n + ': lipseste'; return Math.round(im.naturalWidth / F.cell[0]) === F.n && im.naturalHeight === F.cell[1] ? '' : n + ': ' + [im.naturalWidth, im.naturalHeight]; }).filter(Boolean);
    out.filmNames = Object.keys(W.films);
    // a skater into a tree: falls (stun) and is dazed
    park(); P.ice.length = 0; for (const x of P.heroes) x.inv = 9999;
    const sk = gear.find(b => b.gear === 'skate'), tr = L.trees.find(t => !t.dyn && L.reach[L.ci(t.x - 140, t.y)]) || L.trees[0];
    if (sk) { sk.state = 'chase'; sk.t = 99; sk.x = tr.x - 140; sk.y = tr.y; sk.dir = 0; sk.spd = W.gear.skateSpeed; h.x = tr.x + 200; h.y = tr.y; h.inv = 9999;
      let st = ''; for (let i = 0; i < 90; i++) { step(1); if (sk.state === 'stun') { st = 'stun'; break; } } out.crash = st; out.crashSlip = sk.slipT > 0; sk.state = 'dead'; sk.t = 9999; }
    // a skier zigzags: its direction changes side
    const ski = gear.find(b => b.gear === 'ski');
    if (ski) { ski.state = 'chase'; ski.t = 99; ski.x = far.x - 400; ski.y = far.y; ski.spd = 0; h.x = far.x + 600; h.y = far.y; const zz = new Set(); for (let i = 0; i < 150; i++) { step(1); zz.add(ski.zig); } out.zig = zz.size; out.skiMoved = Math.round(ski.x - (far.x - 400)); ski.state = 'dead'; ski.t = 9999; }
    // a monster without gear on fresh ice: falls
    L.beetles.push({ hx: far.x, hy: far.y, x: far.x - 120, y: far.y, vx: 0, vy: 0, state: 'chase', t: 9, face: 1, seed: 1, r: 28, thrown: true, follow: true, hp: 2, maxHp: 2, cool: 0, look: 'kid_frog' });
    const plain = L.beetles[L.beetles.length - 1];      // one of George's thrown monsters: no gear
    if (plain) { land(far.x, far.y); step(15); plain.state = 'chase'; plain.t = 99; plain.x = far.x - 120; plain.y = far.y; h.x = far.x + 300; h.y = far.y; let s2 = false; for (let i = 0; i < 80; i++) { step(1); if (plain.slipT > 0) { s2 = true; break; } } out.plainSlip = s2; plain.state = 'dead'; plain.t = 9999; }
    for (const x of P.heroes) x.inv = 0;
    plain.state = 'dead'; plain.t = 9999;
    // the snails of the glowing trees come on sleds
    addSnail(far.x, far.y, 0); const sn = L.beetles[L.beetles.length - 1]; out.snail = [sn.look, sn.gear, artOk('melc_sled')]; sn.state = 'dead'; sn.t = 9999;
    // the gear monsters never stand still: away from the heroes, each one moves every second, at different speeds
    park(); h.x = L.nest.x; h.y = L.nest.y; for (const x of P.heroes) x.inv = 9999;
    for (const b of gear) { b.state = 'roam'; b.x = b.hx; b.y = b.hy; b.slipT = 0; b.cool = 0; b.rx = null; }
    let still = 0, sec = 0; const paces = new Set(), states = new Set();
    for (let k = 0; k < 8; k++) { const p0 = gear.map(b => [b.x, b.y]), fell = new Set(), run = gear.map(() => 0);      // the way it glided in one second (not where it ended: it may turn back)
      for (let j = 0; j < 60; j++) { const q0 = gear.map(b => [b.x, b.y]); step(1); gear.forEach((b, i) => { run[i] += Math.hypot(b.x - q0[i][0], b.y - q0[i][1]); if (b.slipT > 0 || b.state === 'stun') fell.add(b); }); } sec++; gear.forEach((b, i) => { if (!fell.has(b) && run[i] < 40) { still++; (out.stillWho = out.stillWho || []).push([b.look, b.gear, b.state, Math.round(b.x), Math.round(b.y), Math.round(b.spd), +b.pace.toFixed(2), b.rx && Math.round(b.rx), b.ry && Math.round(b.ry), b.stuck]); } paces.add(b.pace.toFixed(2)); states.add(b.state); }); }
    out.still = still; out.paces = paces.size; out.roamStates = [...states];
    for (const x of P.heroes) x.inv = 0;
    // Lola and Câine (11 December 2026): a little time for the skaters, then they defend. Nobody in the first seconds; a skater that only
    // swarms around once it comes close; one after the hero after a moment; one that fell at once.
    { const g0 = gear[0], t0 = P.time, W = CONFIG.winter.pets, tg = () => petTarget({ kind: 'dog', x: h.x, y: h.y }, h) === g0; g0.slipT = 0; out.petGuard = petGuard();
      const others = P.L.beetles.filter(b => b !== g0 && b.state !== 'dead').map(b => [b, b.state]); others.forEach(([b]) => { b.state = 'dead'; });      // only g0 is near (another skater close by made it random)
      P.time = W.startCalm + 5; h.x = g0.x + W.roamNear + 50; h.y = g0.y; g0.state = 'roam'; out.petRoamFar = tg();
      h.x = g0.x + 120; out.petRoam = tg();
      g0.state = 'chase'; g0.chaseT = 3; P.time = 1; out.petStart = tg(); P.time = W.startCalm + 5;
      g0.chaseT = W.grace * 0.4; out.petEarly = tg();
      g0.chaseT = CONFIG.winter.pets.grace + 0.1; out.petLate = petTarget({ kind: 'dog', x: h.x, y: h.y }, h) === g0;
      g0.state = 'stun'; out.petFallen = petTarget({ kind: 'dog', x: h.x, y: h.y }, h) === g0; g0.state = 'roam'; P.time = t0; others.forEach(([b, st]) => { b.state = st; }); }
    // George throws snowballs often, in the middle fight and in the nest fight, and they make ice
    for (const kind of ['mid', 'nest']) {
      park(); P.ice.length = 0; for (const x of P.heroes) x.inv = 9999; for (const b of L.beetles) { b.state = 'dead'; b.t = 9999; }
      startDuel(kind); const d = P.duel; let snow = 0, seen = new Set();
      for (let k = 0; k < 900; k++) { step(1); for (const p of d.proj) if (p.kind === 'snow' && !seen.has(p)) { seen.add(p); snow++; } if (d.state === 'tired' || d.state === 'stag' || d.state === 'dizzy') d.state = 'move'; }
      out['volley_' + kind] = [snow, P.ice.length]; P.duel = null;
    }
    for (const x of P.heroes) x.inv = 0;
    // footprints while walking on snow
    park(); P.prints.length = 0; P.ice.length = 0; h.x = L.spawn.x; h.y = L.spawn.y; inp[0] = { x: 1, y: 0.2 }; const hx0 = h.x; step(90); out.prints = P.prints.filter(q => q.k === 0).length; out.printDbg = [Math.round(h.x - hx0), h.dizzy, h.slipT, h.down, P.prints.length]; inp[0] = { x: 0, y: 0 };
    // George's throwing film starts with a throw
    out.throwFilm = !!W.films.throw_george;
    // snowfall: drawn with sprites, in 2D and in 3D
    G.draw(); out.flakes = P.flakes ? P.flakes.length : 0;
    // another level: summer
    go(chIdx('level', 1)); step(5);
    out.other = { winter: winterOn(), pal: !!G.P.L.pal.winter, ice: G.P.ice.length + G.P.iceFixed.length, kind: snowKind('bone'), gear: G.P.L.beetles.filter(b => b.gear).length };
    return out;
  });
  check('nivelul 1 e iarna', r.winter && r.pal && String(r.tree).indexOf('l1w_') === 0, r);
  check('imaginile de iarna sunt in joc', r.art.length === 0, r.art);
  check('baltile inghetate: ' + r.fixed, r.fixed === 4 && r.fixedFar && r.fixedReach, r);
  check('pe gheata alunecă mai departe', r.glideIce.d > r.glideSnow.d * 3 && r.glideIce.d > 60, [r.glideIce, r.glideSnow]);
  check('pe balta nu cade', r.fixedFell === 0 && r.glideIce.slip === 0, r.fixedFell);
  check('George arunca bulgari', r.kinds.every(k => k === 'snow'), r.kinds);
  check('bulgarele care nu nimereste lasa gheata', r.missIce === 1 && r.iceAtMiss === 2, r);
  check('bulgarele care nimereste un erou nu lasa gheata', r.hitIce === 1 && r.hitDizzy, r);
  check('in cuib nu se face gheata', r.nestIce === 1, r.nestIce);
  check('pe gheata noua cade', r.fell && !r.down && Math.abs(r.slipDur - 1.1) < 1e-6 && r.inv, r);
  check('se ridica singur si nu pierde nimic', r.upAgain && r.found && r.safeAfter && r.walksAgain, r);
  check('un erou lovit nu cade pe gheata', !r.downSlip, r.downSlip);
  check('gheata se topeste', r.melt === 20 && r.melted && r.meltEasy === 12, r);
  check('pe Usor cazatura e mai scurta', Math.abs(r.slipEasy - 0.75) < 1e-6, [r.slipEasy, r.dbgEasy]);
  check('3 patinatori si 3 schiori', r.skaters === 3 && r.skiers === 3 && r.gearLooks, r);
  check('imaginile cu patine si schiuri', r.gearArt.length === 0, r.gearArt);
  check('filmele Krea: ' + r.filmNames.join(', '), r.films.length === 0 && r.filmNames.length === 8, r.films);
  check('melcii vin pe sanie', r.snail[0] === 'snail' && r.snail[1] === 'sled' && r.snail[2], r.snail);
  check('monstrii nu stau pe loc', r.still === 0 && r.paces > 4 && r.roamStates.indexOf('sleep') < 0, [r.still, r.paces, r.roamStates, r.stillWho]);
  check('Lola si Caine: putin timp pentru patinatori, apoi apara', r.petGuard === 300 && !r.petRoamFar && r.petRoam && !r.petStart && !r.petEarly && r.petLate && r.petFallen, r);
  check('George arunca des, in lupta de la jumatate', r.volley_mid[0] >= 12 && r.volley_mid[1] >= 3, r.volley_mid);
  check('George arunca des, in lupta de la cuib', r.volley_nest[0] >= 12 && r.volley_nest[1] >= 3, r.volley_nest);
  check('patinatorul care intra in copac cade', r.crash === 'stun' && r.crashSlip, r);
  check('schiorul merge in zigzag', r.zig === 2 && r.skiMoved > 100, r);
  check('monstrul fara patine cade pe gheata noua', r.plainSlip, r.plainSlip);
  check('urme in zapada', r.prints >= 4, [r.prints, r.printDbg]);
  check('ninge', r.flakes === 150, r.flakes);
  check('celelalte niveluri sunt vara', !r.other.winter && !r.other.pal && r.other.ice === 0 && r.other.kind === 'bone' && r.other.gear === 0, r.other);
  // captures: 2D and 3D, and the fall
  const cap = await page.evaluate(() => document.getElementById('game') && window.__fallCap);
  if (cap) require('fs').writeFileSync('iarna_cazatura.jpg', Buffer.from(cap.split(',')[1], 'base64'));
  for (const v3 of [false, true]) {
    await page.evaluate((v3) => { const G = __game; G.Opt.view3d = v3; go(chIdx('level', 0)); step(5); const P = G.P, L = P.L;
      for (const h of P.heroes) { h.x = P.iceFixed[0].x - 60 + h.k * 140; h.y = P.iceFixed[0].y - 40; } step(60); }, v3);
    await page.waitForTimeout(300); await page.screenshot({ path: v3 ? 'iarna_3d.png' : 'iarna.png' });
  }
  check('fara erori in pagina', errs.length === 0, errs.slice(0, 3));
  console.log(bad.length ? 'NEREUSIT: ' + bad.join(', ') : 'iarna OK');
  await done();
})();
