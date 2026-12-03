// I10 (3 decembrie 2026): din nivelul 2, Lola si Caine se cheama cu L2, pentru CONFIG.pets.buy.cost (2) cristale ale eroului.
// Stau 30 de secunde, apoi pleaca, si pot fi chemati din nou. Pe nivelul 1 raman gratis, din cadouri.
// George vine doar cand echipa are 15 (si 30) de cristale pe care inca le tine: cele date pe animale nu se pun.
// Scrie "animale-l2 OK" sau "NEREUSIT". Captura: animale_l2_banda.png (cartonasul de sus cu L2).
const boot = require('./common.js');
(async () => {
  const { page, done } = await boot();
  const bad = [];
  const check = (name, ok, info) => { console.log((ok ? 'OK        ' : 'NEREUSIT  ') + name + (ok ? '' : '  ' + JSON.stringify(info))); if (!ok) bad.push(name); };
  const r = await page.evaluate(() => {
    const G = __game, C = G.CONFIG, B = C.pets.buy, out = { cost: B.cost, time: B.time };
    G.Game.diff = ['normal', 'normal']; joined[0] = joined[1] = true;
    try { localStorage.removeItem(C.saveKey); } catch (e) {} Save.load();
    const safe = () => { for (const h of G.P.heroes) { h.inv = 9999; h.down = false; h.dizzy = 0; } };
    const press = k => { inp[k].pP = true; step(2); };
    const lvl2 = () => { go(chIdx('level', 1)); step(5); safe(); G.P.time = 0; G.P.banner = null; };
    // 1. level 1: L2 does nothing, the gifts are still there
    go(chIdx('level', 0)); step(5); safe(); let P = G.P;
    P.found[0] = 12; press(0);
    out.l1 = { pets: P.pets.length, found: P.found[0], gifts: !!P.xmas };
    // 2. level 2: no pets at the start, even when the gifts were opened before (old save flag)
    Save.own().pets = true; lvl2(); P = G.P;
    out.l2start = P.pets.length;
    // 3. too few crystals: nothing, the number shakes
    P.found[0] = B.cost - 1; P.heroes[0].noT = 0; press(0);
    out.few = { pets: P.pets.length, found: P.found[0], shake: P.heroes[0].noT > 0 };
    // 4. enough: Lola comes for Boon, the crystals are paid
    P.found[0] = B.cost + 2; press(0);
    const lola = P.pets.find(p => p.k === 0);
    out.boon = { pets: P.pets.length, kind: lola && lola.kind, found: P.found[0], life: lola && +lola.life.toFixed(1), side: lola && bandSide(P.L, lola.x, lola.y) === bandSide(P.L, P.heroes[0].x, P.heroes[0].y) };
    // 5. again while she is here: nothing, nothing paid
    P.found[0] = B.cost + 2; press(0);
    out.twice = { pets: P.pets.length, found: P.found[0] };
    // 6. Killer calls Câine
    P.found[1] = B.cost; press(1);
    out.killer = { pets: P.pets.length, dog: P.pets.some(p => p.k === 1 && p.kind === 'dog'), found: P.found[1] };
    // 7. after buy.time seconds they go; then they can be called again
    P.found[0] = 0; P.found[1] = 0;
    for (let i = 0; i < Math.round((B.time - 1) * 60); i++) { safe(); step(1); }
    out.before = P.pets.length;
    for (let i = 0; i < 2 * 60; i++) { safe(); step(1); }
    out.after = P.pets.length;
    P.time = 0; P.found[0] = B.cost; press(0);
    out.again = P.pets.length === 1 && P.pets[0].kind === 'lola' && P.found[0] === 0;
    // 8. the card at the top: once, when a hero first holds enough and has no pet
    lvl2(); P = G.P; P.found[1] = B.cost; step(2);
    out.hint = P.banner ? { kind: P.banner.kind, k: P.banner.k } : null;
    G.draw();
    // 9. George: the team holds 14 + the price, and the price went on Lola. With 14 he does not come, with 15 again he does
    lvl2(); P = G.P; P.found = [0, 0]; P.banner = null;
    P.found[0] = 14 + B.cost; step(2); press(0);
    out.spent = P.found[0];
    P.time = C.lupta.george.minT + 2; for (let i = 0; i < 30; i++) { safe(); step(1); }
    out.georgeAt6 = !!P.midFought;
    P.found[1] = 1; for (let i = 0; i < 30; i++) { safe(); step(1); }
    out.georgeAt15 = !!P.midFought;
    return out;
  });
  console.log(JSON.stringify(r));
  check('nivelul 1: L2 nu cheama nimic, cristalele raman, cadourile sunt acolo', r.l1.pets === 0 && r.l1.found === 12 && r.l1.gifts, r.l1);
  check('nivelul 2: fara animale la inceput (si cu cadourile deschise candva)', r.l2start === 0, r);
  check('prea putine cristale: nimic, numarul tremura', r.few.pets === 0 && r.few.found === r.cost - 1 && r.few.shake, r.few);
  check('Boon apasa L2: vine Lola, plateste ' + r.cost, r.boon.pets === 1 && r.boon.kind === 'lola' && r.boon.found === 2 && r.boon.life > r.time - 0.5 && r.boon.side, r.boon);
  check('inca o apasare cat Lola e acolo: nimic, nimic platit', r.twice.pets === 1 && r.twice.found === r.cost + 2, r.twice);
  check('Killer apasa L2: vine Caine', r.killer.pets === 2 && r.killer.dog && r.killer.found === 0, r.killer);
  check('dupa ' + r.time + ' de secunde pleaca', r.before === 2 && r.after === 0, [r.before, r.after]);
  check('si pot fi chemati din nou', r.again, r);
  check('cartonasul de sus ii spune lui Killer de L2', r.hint && r.hint.kind === 'petBuy' && r.hint.k === 1, r.hint);
  check('George nu vine cu cristalele date pe animal (14 ramase)', r.spent === 14 && !r.georgeAt6, r);
  check('George vine cand echipa are iar 15', r.georgeAt15, r);
  await page.screenshot({ path: 'animale_l2_banda.png', clip: { x: 360, y: 0, width: 1200, height: 140 } }).catch(() => {});
  // the card, drawn on its own (step 8 is past now): one more time, then the picture
  await page.evaluate(() => { const G = __game, P = G.P; P.banner = { kind: 'petBuy', t: 6, k: 0 }; G.draw(); });
  await page.screenshot({ path: 'animale_l2_banda.png', clip: { x: 360, y: 0, width: 1200, height: 140 } });
  console.log(bad.length ? 'NEREUSIT: ' + bad.join(', ') : 'animale-l2 OK');
  await done();
})();
