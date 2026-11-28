// pictures of the new things: progress bar, helper arrow, every guardian, level end with medals
// Jocul: variabila JOC (bubu sau lupta). Mai face capturi cu regulile noi: eroul care asteapta ajutor, mingea magica, inamicul lovit o data.
const boot = require('./common.js');
(async () => {
  const { page, shot, done } = await boot();
  const ev = (f, a) => page.evaluate(f, a);
  await ev(() => { go(0); inp[0] = { x: 1, y: -0.2 }; inp[1] = { x: 1, y: 0.2 }; step(150); inp[0] = { x: 0, y: 0 }; inp[1] = { x: 0, y: 0 }; step(30); });
  await shot('p_play0');
  await ev(() => { const P = __game.P; P.eggs.filter(e => e.req).slice(3).forEach(e => { e.req = false; }); P.eggs = P.eggs.filter(e => e.req); P.waveNeed = 20; P.waveGot = 17; step(20); });
  await shot('p_play1');
  for (let lvl = 5; lvl < 6; lvl++) {
    await ev((lvl) => {
      const G = __game; G.Game.diff = ['easy', 'normal']; go(lvl); const P = G.P, L = P.L;
      P.eggs.length = 0; P.wave = L.NW - 1; P.waveGot = P.waveNeed; for (const t of L.trees) if (t.spark) t.spark.done = true;
      P.heroes[0].x = L.nest.x - 60; P.heroes[0].y = L.nest.y + 50; P.heroes[1].x = L.nest.x - 520; P.heroes[1].y = L.nest.y + 120;
      for (const b of L.beetles) { b.state = 'sleep'; b.cool = 999; } L.cones.length = 0;
      inp[0] = {}; inp[1] = {}; step(30); G.startDuel(); step(80);
    }, lvl);
    await shot('p_duel' + lvl + 'a');
    // run until the guardian aims or jumps
    await ev(() => { const P = __game.P, d = P.duel; let n = 0; while (!(d.state === 'aim' && d.t > 0.25) && d.state !== 'jump' && n < 900) { step(1); n++; } step(2); });
    await shot('p_duel' + lvl + 'b');
    await ev(() => { const P = __game.P, d = P.duel; let n = 0; P.heroes[1].inv = 99; while (d.state !== 'tired' && n < 1500) { step(1); n++; } step(25); });
    await shot('p_duel' + lvl + 'c');
    await ev(() => { __game.duelHit(1); step(50); });
    await shot('p_duel' + lvl + 'd');
  }
  await ev(() => { const G = __game, P = G.P; while (P.duel.hp > 0) { G.duelHit(1); step(70); if (P.duel.hp > 0) P.duel.state = 'tired'; } step(140); });
  await shot('p_nest');
  await ev(() => { const G = __game, P = G.P; P.heroes[0].x = P.L.nest.x - 60; P.heroes[1].x = P.L.nest.x + 60; P.heroes[0].y = P.heroes[1].y = P.L.nest.y + 40; P.eggs.length = 0; P.found = [P.q, P.q]; P.wave = P.L.NW - 1; P.midFought = P.nestFought = true; P.nestOpen = true; P.nestOpenT = 20; P.levelEggs = 67; P.levelStars = 3; P.stars.forEach(s => { s.got = true; }); P.hits = 0; step(260); });      // no eggs left lying around: the level ends as soon as both are in the nest
  console.log('state', await ev(() => __game.Game.state + ' ' + JSON.stringify(__game.Game.results[5])));
  await ev(() => step(220)); await shot('p_levelend');
  // the new rules: a hero who waits for the friend, the magic ball on its way, a small enemy that was hit once
  await ev(() => { const G = __game; go(1); const P = G.P, L = P.L, a = P.heroes[0], b = P.heroes[1]; for (const q of L.beetles) { q.cool = 999; } L.cones.length = 0;
    const bt = L.beetles[0]; a.x = bt.x - 150; a.y = bt.y + 40; b.x = a.x + 420; b.y = a.y + 60; step(3); G.hurtSmall(bt); bt.state = 'stun'; bt.t = 9; a.inv = 0; G.hitHero(a, a.x - 60, a.y); step(45); });
  await shot('p_ajutor_asteapta');
  // the game keeps running while the picture is taken, so the ball is slowed down to almost nothing for that moment
  await ev(() => { const R = __game.CONFIG.rescue; inp[1].bP = true; step(12); R.ballSpeed0 = R.ballSpeed; R.ballSpeed = 2; }); await shot('p_ajutor_minge');
  await ev(() => { const R = __game.CONFIG.rescue; R.ballSpeed = R.ballSpeed0; });
  await ev(() => { step(40); const P = __game.P, a = P.heroes[0], b = P.heroes[1]; b.inv = 0; b.dizzy = 0; __game.hitHero(b, b.x + 60, b.y); step(40); a.x = b.x - 120; a.y = b.y; step(4); }); await shot('p_ajutor_aproape');
  await ev(() => { __game.Opt.lang = 'en'; go(1); __game.Game.state = 'intro'; step(3); }); await shot('p_intro_en');
  await ev(() => { __game.Opt.lang = 'ro'; inp.pause = true; __game.Game.state = 'play'; step(3); }); await shot('p_pause');
  // T7.5: nivelul 7 (capitolul 7), Canionul Podurilor de Lumină: inceputul, poarta A, poarta B, lupta cu George, cusca
  await ev(() => { inp.pause = false; __game.Game.paused = false; __game.Input.pause = false; __game.Game.diff = ['normal', 'normal']; go(chIdx('level', 6)); step(30); const P = __game.P; P.L.beetles.forEach(b => { b.state = 'sleep'; b.cool = 999; }); if (P.L.birds) P.L.birds.forEach(b => { b.state = 'gone'; b.t = 999; }); __game.CONFIG.lupta.george.on = false; step(20); });
  await shot('p2_canyon_inceput');
  await ev(() => { const P = __game.P, L = P.L, A = L.gates[0], q = L.inputs[A.inputs[0]], a = P.heroes[0], b = P.heroes[1];
    for (let f = 0; f < 30; f++) { a.x = q.x; a.y = q.y; b.x = A.x - A.w / 2 - 40; b.y = A.y; step(1); } });
  await shot('p2_canyon_poarta_a');
  await ev(() => { const P = __game.P, L = P.L, B = L.gates[1], a = P.heroes[0], b = P.heroes[1]; L.gates[0].state = 'fixed';
    const q0 = L.inputs[B.inputs.find(i => L.inputs[i].who === 0)], q1 = L.inputs[B.inputs.find(i => L.inputs[i].who === 1)];
    for (let f = 0; f < 40; f++) { a.x = q0.x; a.y = q0.y; b.x = q1.x; b.y = q1.y; step(1); } });
  await shot('p2_canyon_poarta_b');
  await ev(() => { const G = __game, P = G.P, L = P.L; L.gates[1].state = 'fixed'; G.CONFIG.lupta.george.on = true; P.heroes.forEach((h, k) => { h.x = L.W * 0.5 + k * 80; h.y = L.H * 0.55; h.inv = 99; }); step(5); G.startDuel('mid'); step(150); });
  await shot('p2_canyon_lupta');
  await ev(() => { const P = __game.P, L = P.L, cg = L.cage, a = P.heroes[0], b = P.heroes[1]; P.duel.over = true; step(30);
    a.x = cg.x - 100; a.y = cg.y + 40; b.x = cg.x + 120; b.y = cg.y + 50; step(20); cageSwing(a, 9101); step(8); cageSwing(b, 9102); step(30); });
  await shot('p2_canyon_cusca');
  // T8: nivelul 8 (atelierul: tinte) si nivelul 9 (lacul: plute si manivele)
  const calm = () => { const G = __game, P = G.P; P.L.beetles.forEach(b => { b.state = 'sleep'; b.cool = 999; }); P.L.cones.length = 0; if (P.L.birds) P.L.birds.length = 0; G.CONFIG.lupta.george.on = false; P.heroes.forEach(h => { h.inv = 99; }); };
  await ev(() => { __game.Game.diff = ['normal', 'normal']; go(chIdx('level', 7)); step(30); });
  await ev((c) => { eval('(' + c + ')()'); }, String(calm));
  await shot('p2_works_inceput');
  await ev(() => { const P = __game.P, L = P.L, A = L.gates[0], t0 = L.inputs[A.inputs[0]], a = P.heroes[0], b = P.heroes[1];
    a.x = A.x - 380; a.y = A.y - 40; b.x = A.x - 330; b.y = A.y + 80; step(10); targetHit(t0, 0); step(12); });
  await shot('p2_works_poarta_a_una');
  await ev(() => { const P = __game.P, L = P.L, A = L.gates[0], t1 = L.inputs[A.inputs[1]], a = P.heroes[0], b = P.heroes[1]; targetHit(t1, 1); a.x = A.x - 380; b.x = A.x - 330; step(28); });
  await shot('p2_works_poarta_a_deschisa');
  await ev(() => { const P = __game.P, L = P.L, B = L.gates[1], a = P.heroes[0], b = P.heroes[1]; L.gates[0].state = 'fixed'; a.x = B.x - 380; a.y = B.y - 40; b.x = B.x - 330; b.y = B.y + 80; step(20);
    targetHit(L.inputs[B.inputs[0]], 0); step(20); targetHit(L.inputs[B.inputs[1]], 1); step(12); });
  await shot('p2_works_poarta_b');
  await ev(() => { const P = __game.P, L = P.L, B = L.gates[1]; for (let k = 2; k < B.inputs.length; k++) { targetHit(L.inputs[B.inputs[k]], L.inputs[B.inputs[k]].who); step(24); } step(30); });
  await shot('p2_works_poarta_b_deschisa');
  await ev(() => { __game.Game.diff = ['normal', 'normal']; go(chIdx('level', 8)); step(30); });
  await ev((c) => { eval('(' + c + ')()'); }, String(calm));
  await shot('p2_lake_inceput');
  await ev(() => { const P = __game.P, L = P.L, A = L.gates[0], a = P.heroes[0], b = P.heroes[1], c = L.inputs.find(i => i.kind === 'crank' && i.gate === 0 && i.side === 'near');
    a.x = A.x - A.half - 45; a.y = A.y; b.x = c.x + 60; b.y = c.y + 40; step(60); crankSwing(b, 9301); step(40); });
  await shot('p2_lake_pluta_a');
  await ev(() => { const P = __game.P, L = P.L, A = L.gates[0], b = P.heroes[1], c = L.inputs.find(i => i.kind === 'crank' && i.gate === 0 && i.side === 'near'); b.x = c.x + 60; b.y = c.y + 40; crankSwing(b, 9302); step(28); });
  await shot('p2_lake_pluta_a_mijloc');
  await ev(() => { const P = __game.P, L = P.L, A = L.gates[0], B = L.gates[1], a = P.heroes[0], b = P.heroes[1], c = L.inputs.find(i => i.kind === 'crank' && i.gate === 1 && i.side === 'near'); A.state = 'fixed'; step(5);
    a.x = B.x - B.half - 45; a.y = B.y; b.x = c.x + 60; b.y = c.y + 40; step(60); crankSwing(b, 9303); step(50); });
  await shot('p2_lake_pluta_b_curent');
  // T9: nivelul 10 (pestera: cristalele, piedestalele, ciupercile, cristalele cantatoare)
  await ev(() => { __game.Game.diff = ['normal', 'normal']; go(chIdx('level', 9)); step(30); });
  await ev((c) => { eval('(' + c + ')()'); }, String(calm));
  await shot('p2_cave_inceput');
  await ev(() => { const P = __game.P, L = P.L, sun = L.orbs[0], a = P.heroes[0], b = P.heroes[1]; a.x = sun.x; a.y = sun.y; b.x = sun.x - 110; b.y = sun.y + 50; step(40); for (const ln of L.lanterns.slice(0, 3)) lanternLight(ln, 1); step(30); });
  await shot('p2_cave_cristal_soare');
  await ev(() => { const P = __game.P, L = P.L, A = L.gates[0], p = L.inputs.find(i => i.kind === 'pedestal' && i.gate === 0), a = P.heroes[0], b = P.heroes[1]; a.x = p.x; a.y = p.y; step(10); a.x = p.x + 40; a.y = p.y + 30; b.x = A.x - A.w / 2 - 60; b.y = A.y; step(40); });
  await shot('p2_cave_usa_a');
  await ev(() => { const P = __game.P, L = P.L, ch = L.chimes, a = P.heroes[0], b = P.heroes[1]; L.gates[0].state = 'fixed'; if (ch) { a.x = ch.x - 60; a.y = ch.y + 250; b.x = ch.x + 80; b.y = ch.y + 280; step(20); for (const bl of ch.bells) chimeRing(ch, bl, 0); } step(40); });
  await shot('p2_cave_cristale_cantatoare');
  await ev(() => { const P = __game.P, L = P.L, B = L.gates[1], a = P.heroes[0], b = P.heroes[1], t = L.orbs.find(o => o.kind === 'turq'), u = L.orbs.find(o => o.kind === 'blue'); a.x = t.x; a.y = t.y; b.x = u.x; b.y = u.y; step(10);
    const pt = L.inputs.find(i => i.kind === 'pedestal' && i.who === 0), pb = L.inputs.find(i => i.kind === 'pedestal' && i.who === 1); a.x = pt.x; a.y = pt.y; step(10); b.x = pb.x - 60; b.y = pb.y - 200; step(40); });
  await shot('p2_cave_usa_b');
  await done();
})();
