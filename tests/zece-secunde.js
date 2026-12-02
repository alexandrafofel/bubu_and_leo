// Cele 10 secunde (T4), dupa regula din 2 decembrie 2026: un erou lovit asteapta ajutorul de oriunde, 10 secunde.
// Daca nu vine nimeni, nimeni nu reincepe nivelul: amandoi apasa ○ impreuna, pana reusesc (vezi salvare-prieten.js).
// Aici: vibratiile, numaratoarea, pauza si capturile. Capturi: z_numaratoare.png, z_apasati-impreuna.png
const boot = require('./common.js');
(async () => {
  const { page, shot, done } = await boot();
  const bad = [];
  const check = (lbl, ok, extra) => { console.log((ok ? 'ok   ' : 'GRESIT ') + lbl + (extra !== undefined ? ' ' + JSON.stringify(extra) : '')); if (!ok) bad.push(lbl); };

  // tine minte toate vibratiile, cu numarul cadrului in care au fost cerute
  await page.evaluate(() => {
    const G = __game, orig = G.Input.rumble.bind(G.Input);
    window.rum = []; window.fno = 0;        // nu 'frame': asa se cheama bucla jocului
    G.Input.rumble = (k, a, b, ms) => { rum.push({ k, a, b, ms, f: fno }); return orig(k, a, b, ms); };
    const upd = G.update;
    window.stepF = n => { for (let i = 0; i < n; i++) { fno++; G.Input.poll(1 / 60); upd(1 / 60); } };
    // a calm level: a monster that hits the friend while one waits would make both fall (the rule: then they press together)
    window.calmL = () => { const L = G.P.L; for (const b of L.beetles) { b.state = 'sleep'; b.cool = 999; } L.cones.length = 0; if (L.birds) L.birds.length = 0; };
  });

  // ---- 1, 2, 3: lovitura, asteptarea, ajutorul de la distanta la timp
  const r1 = await page.evaluate(() => {
    const G = __game, out = {};
    go(0); calmL(); stepF(20); joined = [true, true];
    const P = G.P, h = P.heroes[0], fr = P.heroes[1];
    fr.x = h.x + 700; fr.y = h.y;                                 // departe: ajutorul nu cere apropiere
    h.inv = 0; h.dizzy = 0; rum.length = 0;
    G.hitHero(h, h.x - 50, h.y);
    out.rumAtHit = rum.filter(r => r.f === fno).map(r => r.k).sort();      // 1. amandoua controllerele, in acelasi cadru
    out.limit = G.rescueLimit(); out.left0 = Math.round(h.downLeft * 10) / 10;
    stepF(Math.round(9.5 * 60));
    out.after95 = { state: G.Game.state, down: h.down, left: Math.round(h.downLeft * 10) / 10 };   // 2. inca asteapta
    out.tickRumbles = rum.filter(r => r.ms === 60 || r.ms === 90).length;
    inp[1].bP = true; stepF(2);                                   // 3. Killer apasa de la 700: pleaca mingea
    out.ball = P.heal.length === 1 ? P.heal[0].look : null;
    stepF(60);
    out.helped = { state: G.Game.state, down: h.down, left: h.downLeft, together: h.together };
    return out;
  });
  console.log(JSON.stringify(r1));
  check('1. la lovitura vibreaza amandoua controllerele in acelasi cadru', r1.rumAtHit.length === 2 && r1.rumAtHit[0] === 0 && r1.rumAtHit[1] === 1, r1.rumAtHit);
  check('1b. numaratoarea porneste de la 10', r1.limit === 10 && r1.left0 === 10);
  check('2. dupa 9.5 s inca asteapta, jocul merge', r1.after95.state === 'play' && r1.after95.down === true && r1.after95.left > 0, r1.after95);
  check('2b. la fiecare secunda a vibrat scurt pe amandoua (>= 18 vibratii in 9 secunde)', r1.tickRumbles >= 18, { vibratii: r1.tickRumbles });
  check('3. de la distanta, Killer trimite o minge', r1.ball === 'ball', r1.ball);
  check('3b. ajutat la timp: se ridica, nimic nu reincepe', r1.helped.state === 'play' && r1.helped.down === false && r1.helped.together === false, r1.helped);

  // ---- 4: neajutat. La 10 s nimeni nu reincepe: amandoi apasa impreuna
  const r2 = await page.evaluate(() => {
    const G = __game, out = {};
    go(0); calmL(); stepF(20); joined = [true, true];
    const P = G.P, h = P.heroes[0];
    P.levelEggs = 7; G.Game.team.eggs = P.baseEggs + 7;
    out.baseEggs = P.baseEggs; out.teamInainte = G.Game.team.eggs;
    h.inv = 0; h.dizzy = 0; G.hitHero(h, h.x - 50, h.y);
    stepF(Math.round(10.2 * 60));
    out.at10 = { state: G.Game.state, down: h.down, together: h.together, left: h.downLeft };
    stepF(Math.round(12 * 60));                                    // mult dupa, tot aici
    out.later = { state: G.Game.state, down: h.down, together: h.together, lvl: G.Game.levelIdx, levelEggs: P.levelEggs, team: G.Game.team.eggs };
    return out;
  });
  console.log(JSON.stringify(r2));
  check('4a. la 10 s nu se reincepe: jocul merge, eroul e jos si asteapta impreuna', r2.at10.state === 'play' && r2.at10.down && r2.at10.together && r2.at10.left === 0, r2.at10);
  check('4b. dupa 12 s in plus tot aici: acelasi nivel, nimic pierdut', r2.later.state === 'play' && r2.later.down && r2.later.together && r2.later.lvl === 0 && r2.later.levelEggs === 7, r2.later);

  // ---- 5: amandoi loviti: apasa impreuna din clipa in care sunt amandoi jos
  const r3 = await page.evaluate(() => {
    const G = __game, out = {};
    go(0); calmL(); stepF(20); joined = [true, true];
    const P = G.P, a = P.heroes[0], b = P.heroes[1];
    a.inv = b.inv = 0; a.dizzy = b.dizzy = 0;
    G.hitHero(a, a.x - 50, a.y); G.hitHero(b, b.x - 50, b.y);
    stepF(6);
    out.together = [a.together, b.together];
    out.left = [a.downLeft, b.downLeft];
    stepF(Math.round(5 * 60));
    out.state = G.Game.state;
    return out;
  });
  console.log(JSON.stringify(r3));
  check('5a. amandoi loviti: amandoi apasa impreuna, fara numaratoare', r3.together[0] && r3.together[1] && r3.left[0] === 0 && r3.left[1] === 0, r3);
  check('5b. dupa 5 s nivelul nu reincepe', r3.state === 'play', { stare: r3.state });

  // ---- 6: un singur jucator: fara numaratoare
  const r4 = await page.evaluate(() => {
    const G = __game, out = {};
    go(0); calmL(); stepF(20); joined = [true, false]; stepF(4);      // intai pleaca al doilea jucator, apoi lovitura
    const P = G.P, h = P.heroes[0];
    h.inv = 0; h.dizzy = 0; G.hitHero(h, h.x - 50, h.y);
    out.down = h.down; out.left = h.downLeft;
    stepF(Math.round(13 * 60));
    out.state = G.Game.state; out.downAfter = G.P.heroes[0].down;
    joined = [true, true];
    return out;
  });
  check('6. un singur jucator: fara numaratoare, nu reincepe niciodata', r4.state === 'play' && !r4.left, r4);

  // ---- 7: pauza opreste numaratoarea
  const r6 = await page.evaluate(() => {
    const G = __game, out = {};
    go(0); calmL(); stepF(20); joined = [true, true];
    const h = G.P.heroes[0];
    h.inv = 0; h.dizzy = 0; G.hitHero(h, h.x - 50, h.y);
    stepF(Math.round(5 * 60));
    out.inainte = Math.round(h.downLeft * 10) / 10;
    G.Game.paused = true;
    stepF(Math.round(20 * 60));
    out.inPauza = Math.round(h.downLeft * 10) / 10;
    G.Game.paused = false;
    stepF(Math.round(1 * 60));
    out.dupa = Math.round(h.downLeft * 10) / 10;
    out.state = G.Game.state;
    return out;
  });
  console.log(JSON.stringify(r6));
  check('7. pauza opreste numaratoarea (20 de secunde de pauza nu scad nimic)', Math.abs(r6.inPauza - r6.inainte) < 0.1 && r6.state === 'play' && r6.dupa < r6.inainte, r6);

  // ---- 8: capturi. Numaratoarea la 3, apoi cele doua apasari "impreuna"
  await page.evaluate(() => {
    const G = __game;
    go(0); calmL(); stepF(20); joined = [true, true];
    const P = G.P, h = P.heroes[0], fr = P.heroes[1];
    fr.x = h.x + 200; fr.y = h.y;
    h.inv = 0; h.dizzy = 0; G.hitHero(h, h.x - 50, h.y);
    stepF(Math.round(7.1 * 60));                  // mai are 3 secunde
    G.draw(0.016);
  });
  await shot('z_numaratoare');
  const nr = await page.evaluate(() => Math.ceil(__game.P.heroes[0].downLeft));
  check('8a. captura cu numaratoarea la 3', nr === 3, { cifra: nr });

  await page.evaluate(() => { const G = __game; stepF(Math.round(3.2 * 60)); stepF(30); G.draw(0.016); });
  const st = await page.evaluate(() => ({ state: __game.Game.state, together: __game.P.heroes[0].together, down: __game.P.heroes[0].down }));
  await shot('z_apasati-impreuna');
  check('8b. captura cu "apasati impreuna": jocul merge, eroul asteapta', st.state === 'play' && st.together && st.down, st);

  if (bad.length) console.log('NEREUSIT: ' + bad.join(' | ')); else console.log('zece-secunde OK');
  await done();
})();
