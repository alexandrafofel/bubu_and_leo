// Puterile nu pierd apasari (11 decembrie 2026): "uneori eroii rămân fără puteri - nu funcționează nici x nici pătrat".
// O apasare venita prea devreme (cat se invarte eroul, in pauza dintre doua invartiri, cat se incarca aruncarea) se pastra pierduta.
// Verifica: □ cat Killer incarca mingile cu ✕ (mingile pleaca, pornesc manusile); ✕ cat Boon incarca oasele cu □; □ cat Boon se
// invarte (oasele pleaca dupa invartire); ✕ in pauza de dupa invartire (porneste cand se poate); ✕ tinut apasat (Killer arunca iar).
const boot = require('./common.js');
(async () => {
  const { page, done } = await boot();
  const bad = [];
  const check = (name, ok, info) => { console.log((ok ? 'OK        ' : 'NEREUSIT  ') + name + (ok ? '' : '  ' + JSON.stringify(info))); if (!ok) bad.push(name); };
  const r = await page.evaluate(() => {
    const G = __game, C = G.CONFIG, out = {}; G.Game.diff = ['normal', 'normal']; joined[0] = joined[1] = true;
    C.winter.on = false; C.pets.on = false; C.lupta.george.minT = 9999;
    go(chIdx('level', 1)); step(5); const P = G.P, L = P.L, [B, K] = P.heroes;
    for (const b of L.beetles) { b.state = 'dead'; b.t = 9999; }
    const reset = () => { for (const h of P.heroes) { h.cd = 0; h.spinT = -1; h.stompT = -1; h.charging = false; h.charge = 0; h.dizzy = 0; h.inv = 99; h.throwCd = 0; h.spinBuf = 0; h.throwBuf = 0; h.throwRearm = false; } P.flock.length = 0; inp[0] = { x: 0, y: 0 }; inp[1] = { x: 0, y: 0 }; step(2); };
    const mine = k => P.flock.filter(b => b.owner === k).length;
    // 1. Killer charges the balls (✕ held) and presses □: the balls fly at once, the gloves spin
    reset(); inp[1].aP = true; inp[1].a = true; step(1); for (let i = 0; i < 20; i++) { inp[1].a = true; step(1); }
    out.k1 = { charging: K.charging }; inp[1].a = true; inp[1].cP = true; step(1);
    out.k1.balls = mine(1); out.k1.spin = K.spinT >= 0;
    // 2. Boon charges the bones (□ held) and presses ✕: the bones fly, the claws spin
    reset(); inp[0].cP = true; inp[0].c = true; step(1); for (let i = 0; i < 20; i++) { inp[0].c = true; step(1); }
    out.b2 = { charging: B.charging }; inp[0].c = true; inp[0].aP = true; step(1);
    out.b2.bones = mine(0); out.b2.spin = B.spinT >= 0;
    // 3. Boon spins (✕), presses □ in the middle of the spin: the bones fly right after the spin
    reset(); inp[0].aP = true; step(10); inp[0].cP = true; step(1); out.b3 = { during: mine(0) === 0 && !B.charging };
    for (let i = 0; i < 60 && !B.charging && !mine(0); i++) step(1); out.b3.after = B.charging || mine(0) > 0; out.b3.spinDone = B.spinT < 0;
    // 4. Boon spins, presses ✕ again after the spin but before the cooldown ends: the second spin starts when it can
    reset(); inp[0].aP = true; step(1); while (B.spinT >= 0) step(1); step(2); const cd = B.cd; inp[0].aP = true; step(1);
    out.b4 = { cd: +cd.toFixed(2), notYet: B.spinT < 0 }; for (let i = 0; i < 80 && B.spinT < 0; i++) step(1); out.b4.spun = B.spinT >= 0;
    // 5. Killer holds ✕ down for 6 s: more than one throw
    reset(); let throws = 0, prev = 0; inp[1].aP = true; inp[1].a = true;
    for (let i = 0; i < 360; i++) { inp[1].a = true; step(1); const n = P.flock.filter(b => b.owner === 1 && b.state === 'fly').length; if (n > prev) throws++; prev = n; }
    inp[1].a = false; inp[1].aR = true; step(2); out.k5 = { throws };
    // 6. still: a press while the balls are out and the cooldown runs calls them back (it does not throw again)
    reset(); inp[1].aP = true; step(1); inp[1].aR = true; step(10); const flying = P.flock.filter(b => b.owner === 1 && b.state === 'fly').length; inp[1].aP = true; step(1);
    out.k6 = { flying, back: P.flock.filter(b => b.owner === 1 && b.state === 'return').length, charging: K.charging };
    // 7. the buffer runs out: a press during a long dizzy is not done 2 s later
    reset(); B.dizzy = 2.5; inp[0].aP = true; step(1); step(200); out.b7 = { spun: B.spinT >= 0 || B.cd > 0 };
    return out;
  });
  console.log(JSON.stringify(r));
  check('Killer incarca ✕ si apasa □: mingile pleaca, manusile se invart', r.k1.charging && r.k1.balls > 0 && r.k1.spin, r.k1);
  check('Boon incarca □ si apasa ✕: oasele pleaca, ghearele se invart', r.b2.charging && r.b2.bones > 0 && r.b2.spin, r.b2);
  check('□ apasat in timpul invartirii lui Boon: oasele pleaca dupa invartire', r.b3.during && r.b3.after && r.b3.spinDone, r.b3);
  check('✕ apasat in pauza de dupa invartire: invartirea porneste cand se poate', r.b4.cd > 0 && r.b4.notYet && r.b4.spun, r.b4);
  check('✕ tinut apasat 6 s: Killer arunca de mai multe ori', r.k5.throws >= 2, r.k5);
  check('apasare cu mingile plecate si pauza in curs: mingile se intorc (ca inainte)', r.k6.flying > 0 && r.k6.back > 0 && !r.k6.charging, r.k6);
  check('o apasare din timpul ametelii lungi nu porneste puterea mult mai tarziu', !r.b7.spun, r.b7);
  console.log(bad.length ? 'NEREUSIT' : 'puteri-apasari OK');
  await done();
})();
