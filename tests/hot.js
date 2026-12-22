// Hotul de cadouri si sacalul lui (21 decembrie 2026, src/0795-thief.js, docs/10-gameplay.md).
// Verifica: cadourile in loc de cristale pe nivelurile 1 si 2 (si textele), hotul fura un cadou lasat pe jos, trei lovituri
// scapa tot din sac (cate o parte la fiecare), fuge si se intoarce, nu raneste pe nimeni; sacalul (nivelul 2) aduce un cadou,
// o lovitura il face sa-l scape, Lola sau Caine il prind; fara imagini nu exista hot; desenul merge fara erori.
const boot = require('./common.js');
(async () => {
  const { page, done, errs } = await boot();
  const bad = [];
  const check = (name, ok, info) => { console.log((ok ? 'OK        ' : 'NEREUSIT  ') + name + (ok ? '' : '  ' + JSON.stringify(info))); if (!ok) bad.push(name); };
  const r = await page.evaluate(() => {
    const G = __game, C = G.CONFIG, out = {}; G.Game.diff = ['normal', 'normal']; joined[0] = joined[1] = true; Opt.lang = 'ro';
    C.pets.lola.slow.on = false; C.lupta.george.minT = 9999;
    const egg = (x, y) => { const e = makeEgg(x, y, { req: false, goal: true }); e.lie = 99; G.P.eggs.push(e); return e; };
    const calm = () => { const L = G.P.L; for (const b of L.beetles) { b.state = 'dead'; b.t = 9999; } for (const p of (G.P.pets || [])) { p.x = 40; p.y = 40; p.cool = 99; } };
    // 1. level 1: gifts, the thief, no jackal; the texts say gifts
    go(chIdx('level', 0)); step(5); let P = G.P;
    out.l1 = { gift: giftOn(), thief: !!P.thief, jackal: !!P.jackal, egg1: G.T('egg1'), many: G.T('quota.many', 3), auto: G.T('quota.auto', 'Boon') };
    // 2. he steals a gift that lay on the ground long enough, and not one a hero stands next to
    calm(); const q = P.thief, H = P.heroes; H[0].x = q.x + 900; H[0].y = q.y; H[1].x = q.x + 950; H[1].y = q.y; P.eggs.length = 0;
    const e1 = egg(q.x + 160, q.y); q.state = 'walk'; q.t = 5;
    for (let i = 0; i < 300 && q.sack === 0; i++) { H[0].x = q.x + 900; H[1].x = q.x + 950; step(1); }
    out.steal = { sack: q.sack, gone: P.eggs.indexOf(e1) < 0 };
    // 3. three hits: each drops a part, the third all that is left; then he runs away, is gone, comes back
    q.sack = 6; q.hits = 0; q.state = 'idle'; q.t = 9; P.eggs.length = 0; const fell = [];
    for (let hit = 0; hit < 3; hit++) {
      H[0].x = q.x - 40; H[0].y = q.y; H[0].cd = 0; H[0].spinT = -1; H[0].stompT = -1; H[0].dizzy = 0; H[0].charging = false; H[0].spinBuf = 0; H[0].throwBuf = 0;
      inp[0] = { x: 0, y: 0, aP: true }; step(1); inp[0] = { x: 0, y: 0 };
      fell.push(q.sack);
      for (let i = 0; i < 200 && q.state === 'hit'; i++) step(1);
      H[0].x = q.x - 40; step(Math.ceil(C.thief.hitCool * 60) + 2);
    }
    out.hits = { fell, sack: q.sack, hits: q.hits, state: q.state, goal: P.eggs.every(e => e.goal) };
    for (let i = 0; i < 400 && q.state !== 'away'; i++) step(1);
    out.away = q.state; q.t = 0.05; step(6); out.back = { state: q.state, hits: q.hits };
    // 4. he never hurts a hero: 8 s next to Killer
    const k = H[1]; let hurt = false; q.state = 'walk';
    for (let i = 0; i < 480; i++) { k.x = q.x + 30; k.y = q.y; step(1); if (k.down || k.dizzy > 0) hurt = true; }
    out.hurt = hurt;
    // 5. level 3: crystals, no thief
    go(chIdx('level', 2)); step(5); P = G.P; out.l3 = { gift: giftOn(), thief: !!P.thief, many: G.T('quota.many', 3) };
    // 6. level 2: the jackal fetches a gift for his master
    go(chIdx('level', 1)); step(5); P = G.P; calm(); const q2 = P.thief, j = P.jackal, H2 = P.heroes;
    out.l2 = { gift: giftOn(), thief: !!q2, jackal: !!j };
    if (j) {
      q2.state = 'idle'; q2.t = 99; const far = () => { H2[0].x = q2.x + 1000; H2[0].y = q2.y; H2[1].x = q2.x + 1050; H2[1].y = q2.y; };
      const see = C.thief.see; C.thief.see = 0;      // the thief himself does not go for it
      far(); P.eggs.length = 0; step(30); j.t = 0; const e2 = egg(j.x + 220, j.y); q2.sack = 0; let carried = false;
      for (let i = 0; i < 600 && q2.sack === 0; i++) { far(); q2.state = 'idle'; q2.t = 99; step(1); if (j.carry) carried = true; }
      out.fetch = { carried, sack: q2.sack, gone: P.eggs.indexOf(e2) < 0 }; C.thief.see = see;
      // 7. a hit while he carries a gift: he drops it
      P.eggs.length = 0; j.state = 'carry'; j.carry = true; j.x = q2.x + 400; j.y = q2.y;
      H2[1].x = j.x - 30; H2[1].y = j.y; H2[1].cd = 0; H2[1].spinT = -1; H2[1].stompT = -1; H2[1].dizzy = 0; H2[1].charging = false; H2[1].spinBuf = 0; H2[1].throwBuf = 0;
      inp[1] = { x: 0, y: 0, cP: true, c: true }; step(1); inp[1] = { x: 0, y: 0, cR: true }; step(1); inp[1] = { x: 0, y: 0 };
      out.drop = { state: j.state, carry: j.carry, eggs: P.eggs.length };
      for (let i = 0; i < 400 && j.state !== 'trot'; i++) { far(); step(1); }
      // 8. Lola and Câine: he is one of their foes; caught, peed on or in Lola's cloud, he only drops the gift (no fire, no ash)
      const seat = () => { P.eggs.length = 0; j.state = 'carry'; j.carry = true; j.x = q2.x + 400; j.y = q2.y; far(); };
      seat(); const foe = petFoes().includes(j), kill = petKill(j); out.pet = { foe, kill, state: j.state, eggs: P.eggs.length };
      seat(); peeHit(j, { k: 1 }); out.pee = { state: j.state, burn: !!j.burn, eggs: P.eggs.length };
      seat(); const ashes = P.ashes.length; ashStart(j, { gx: 0, x0: 0 }); out.ash = { state: j.state, ash: P.ashes.length - ashes, eggs: P.eggs.length };
    }
    // 9. drawing: one frame with each of them in every state, without errors
    const states = ['walk', 'idle', 'steal', 'hit', 'flee'];
    out.draw = true;
    try { for (const s of states) { q2.state = s; q2.hitT = 0.3; q2.fade = 1; if (j) { j.state = s === 'steal' ? 'carry' : s === 'walk' ? 'fetch' : s === 'idle' ? 'trot' : s; j.carry = s === 'steal'; j.fade = 1; } G.draw(); } } catch (e) { out.draw = String(e); }
    // 10. without the pictures there is no thief (the gifts stay)
    C.look.art = false; go(chIdx('level', 0)); step(5); out.noArt = { thief: !!G.P.thief, gift: giftOn() }; C.look.art = true;
    return out;
  });
  console.log(JSON.stringify(r));
  check('nivelul 1: cadouri, hotul, fara sacal; textele spun cadouri', r.l1.gift && r.l1.thief && !r.l1.jackal && r.l1.egg1 === 'cadou' && r.l1.many === '3 cadouri' && /cadou/.test(r.l1.auto), r.l1);
  check('fura un cadou lasat pe jos', r.steal.sack === 1 && r.steal.gone, r.steal);
  check('trei lovituri: cate o parte, la a treia tot ce a ramas (in sac 6, apoi 4, 2, 0)', r.hits.hits === 3 && r.hits.sack === 0 && r.hits.fell.join() === '4,2,0' && r.hits.goal, r.hits);
  check('dupa a treia lovitura fuge, dispare, se intoarce', r.away === 'away' && r.back.state === 'walk' && r.back.hits === 0, { away: r.away, back: r.back });
  check('nu raneste niciun erou', !r.hurt, r.hurt);
  check('nivelul 3: cristale, fara hot', !r.l3.gift && !r.l3.thief && r.l3.many === '3 cristale', r.l3);
  check('nivelul 2: cadouri, hotul si sacalul', r.l2.gift && r.l2.thief && r.l2.jackal, r.l2);
  if (r.fetch) {
    check('sacalul aduce un cadou hotului', r.fetch.carried && r.fetch.sack === 1 && r.fetch.gone, r.fetch);
    check('o lovitura: sacalul scapa cadoul', r.drop.state === 'hit' && !r.drop.carry && r.drop.eggs === 1, r.drop);
    check('Lola si Caine il vad si il prind: scapa cadoul', r.pet.foe && r.pet.kill && r.pet.state === 'hit' && r.pet.eggs === 1, r.pet);
    check('pipi-ul si norul Lolei nu-l ard, nu-l fac cenusa: doar scapa cadoul', r.pee.state === 'hit' && !r.pee.burn && r.pee.eggs === 1 && r.ash.state === 'hit' && r.ash.ash === 0 && r.ash.eggs === 1, { pee: r.pee, ash: r.ash });
  }
  check('desenul merge in toate starile', r.draw === true, r.draw);
  check('fara imagini: nu exista hot', !r.noArt.thief, r.noArt);
  console.log('errors', errs.length); errs.slice(0, 5).forEach(e => console.log('  ', e));
  console.log(bad.length || errs.length ? 'NEREUSIT' : 'hot OK');
  await done();
})();
