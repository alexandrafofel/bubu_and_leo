// Ajutorul prietenului (regula din 2 decembrie 2026): ajutorul vine de oriunde de pe nivel. Boon trimite un os, Killer o minge.
// Dupa 10 secunde nimeni nu paraseste locul si nivelul nu reincepe: amandoi apasa ○ impreuna (in 1.2 s unul de altul), pana reusesc.
// Cand amandoi sunt loviti in acelasi timp, apasa impreuna de la inceput. Jocul: variabila JOC (bubu sau lupta), ignorata.
const boot = require('./common.js');
(async () => {
  const { page, shot, done, game } = await boot();
  const res = await page.evaluate(() => {
    const G = __game, C = G.CONFIG, R = C.rescue, lup = G.GAME === 'lupta', out = {};
    const calm = () => { const L = G.P.L; for (const b of L.beetles) { b.state = 'sleep'; b.cool = 999; } L.cones.length = 0; if (L.birds) L.birds.length = 0; };
    const place = (far) => {
      const P = G.P, a = P.heroes[0], b = P.heroes[1];
      a.x = P.L.spawn.x + 200; a.y = P.L.spawn.y; b.x = a.x + far; b.y = a.y;
      for (const h of P.heroes) { h.vx = h.vy = 0; h.inv = 0; h.dizzy = 0; h.down = false; h.together = false; h.pressT = null; }
      inp[0] = { x: 0, y: 0 }; inp[1] = { x: 0, y: 0 }; step(2);
    };
    const restarted = () => G.Game.state !== 'play' || G.Game.levelIdx !== 0;      // "Încă o dată!" must never come back
    go(0); calm(); let P = G.P, a = P.heroes[0], b = P.heroes[1];

    // 1. Boon is hit. Killer helps from 800 away: a ball flies to Boon, and Boon gets up when it arrives
    place(800); G.P.levelEggs = 5; G.P.found[0] = 5; G.hitHero(a, a.x - 60, a.y); step(40);
    out['Boon lovit: asteapta'] = a.down === true;
    inp[1].bP = true; step(2);
    out['Killer, de la 800: pleaca mingea (look ball)'] = P.heal.length === 1 && P.heal[0].look === 'ball' && P.heal[0].to === a;
    let n = 0; while (a.down && n < 300) { step(1); n++; }
    out['mingea ajunge: Boon se ridica'] = a.down === false && P.rescues === 1;
    out['mingea: cadre pana ajunge'] = n;

    // 2. Killer is hit. Boon helps from 700 away: a bone flies to Killer
    place(700); G.hitHero(b, b.x + 60, b.y); step(40);
    out['Killer lovit: asteapta'] = b.down === true;
    inp[0].bP = true; step(2);
    out['Boon, de la 700: pleaca osul (look bone)'] = P.heal.length === 1 && P.heal[0].look === 'bone' && P.heal[0].to === b;
    n = 0; while (b.down && n < 300) { step(1); n++; }
    out['osul ajunge: Killer se ridica'] = b.down === false;

    // 3. the first ten seconds: nobody restarts, the friend can still help from afar
    place(300); G.hitHero(a, a.x - 60, a.y); step(Math.round(9 * 60));
    out['dupa 9 s: inca asteapta, fara reluare'] = a.down === true && a.together === false && !restarted();
    step(Math.round(1.5 * 60));
    out['dupa 10 s: nu reia nivelul'] = !restarted() && G.Game.state === 'play';
    out['dupa 10 s: apasati impreuna (nimeni nu pleaca)'] = a.together === true && a.down === true && a.downLeft === 0;

    // 4. together: one press alone does nothing, and a press later than CONFIG.rescue.together does not count
    inp[1].bP = true; step(2);
    out['o singura apasare: Boon ramane jos'] = a.down === true && b.pressT != null;
    step(Math.round((R.together + 0.8) * 60));
    inp[0].bP = true; step(2);
    out['Boon apasa dupa ' + (R.together + 0.8).toFixed(1) + ' s: tot jos'] = a.down === true;
    step(30);                                                    // half a second later Killer presses again: within the window
    inp[1].bP = true; step(2);
    out['apasari la o jumatate de secunda: amandoi se ridica'] = a.down === false && !restarted();

    // 5. both hit at the same moment: they press together from the start (no ten seconds)
    place(300); G.hitHero(a, a.x - 60, a.y); G.hitHero(b, b.x + 60, b.y); step(3);
    out['amandoi loviti: amandoi apasa impreuna, fara cele 10 secunde'] = a.down && b.down && a.together && b.together && !restarted();
    step(Math.round(5 * 60));
    out['amandoi loviti: dupa 5 s tot asteapta, nimeni nu reincepe'] = a.down && b.down && !restarted();
    inp[0].bP = true; step(20);
    inp[1].bP = true; step(2);
    out['amandoi apasa impreuna: amandoi se ridica'] = a.down === false && b.down === false && !restarted();

    // 6. a player alone never waits
    go(0); calm(); P = G.P; a = P.heroes[0]; b = P.heroes[1];
    joined = [true, false]; place(300); G.hitHero(a, a.x - 60, a.y); step(20);
    out['un singur jucator: nu asteapta pe nimeni'] = a.down === false && a.dizzy > 0;
    joined = [true, true];

    // 7. during a mini-fight the guardian rests while a hero waits (as before)
    go(0); calm(); P = G.P; a = P.heroes[0]; b = P.heroes[1];
    P.eggs.length = 0; P.wave = P.L.NW - 1; for (const t of P.L.trees) if (t.spark) t.spark.done = true;
    a.x = P.L.nest.x - 600; a.y = P.L.nest.y + 100; b.x = P.L.nest.x - 900; b.y = P.L.nest.y + 100; step(3); G.startDuel('nest');
    const d = P.duel; n = 0; while (d.state !== 'move' && n < 400) { step(1); n++; }
    b.inv = 0; b.ringHits = G.CONFIG.ring.hits; G.hitHero(b, b.x + 60, b.y); step(5);      // the ring is full: the hit puts him down (CONFIG.ring)
    const seen = {}; for (let i = 0; i < 60 * 8; i++) { step(1); seen[d.state] = 1; }
    out['lupta: paznicul asteapta cat un erou e lovit'] = Object.keys(seen).join() === 'move';
    const hp0 = d.hp; G.throwRing(b, 0, 1, 0); d.state = 'move'; out['lupta: paznicul nu poate fi lovit in acest timp'] = duelCanHurt(0, 'stomp') === false && d.hp === hp0;
    a.x = b.x - 100; a.y = b.y; step(2); inp[0].bP = true; step(3);
    for (let i = 0; i < 60 * 6; i++) { step(1); seen[d.state] = 1; }
    out['lupta: dupa ajutor paznicul ataca din nou'] = Object.keys(seen).length > 1;
    out.lup = lup;
    return out;
  });
  const bad = [];
  for (const [k, v] of Object.entries(res)) {
    if (k === 'lup') continue;
    const ok = typeof v === 'boolean' ? v === true : k.startsWith('mingea: cadre') ? v < 300 : true;
    console.log((ok ? 'ok   ' : 'GRESIT ') + k.padEnd(66) + JSON.stringify(v)); if (!ok) bad.push(k);
  }
  console.log(bad.length ? 'NEREUSIT: ' + bad.join(' | ') : 'salvare-prieten OK (' + game + ')');
  await done();
})();
