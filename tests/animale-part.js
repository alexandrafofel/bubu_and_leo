// I5 (3 decembrie 2026): Lola nu mai arunca pui. Se opreste langa monstru cu spatele la el, ridica coada si trage un part:
// un nor verde zboara pana la monstru. Tot ce e in nor se face cenusa: ia culoarea cenusii lui, sta ca o statuie, crapa, se
// sfarama in vant si lasa diamantele. Cand norul loveste, tot jocul merge incet o clipa (slow motion) si camera se apropie.
// Cenusa arata altfel pentru fiecare fel de monstru (ca focul lui Caine). O pasare e facuta cenusa in zbor.
// Scrie "animale-part OK" sau "NEREUSIT". Capturi: part_1_coada.png ... part_5_gramada.png, cenusa_feluri.png.
const boot = require('./common.js');
(async () => {
  const { page, done } = await boot();
  const bad = [];
  const check = (name, ok, info) => { console.log((ok ? 'OK        ' : 'NEREUSIT  ') + name + (ok ? '' : '  ' + JSON.stringify(info))); if (!ok) bad.push(name); };
  const setup = await page.evaluate(() => {
    const G = __game, C = G.CONFIG, out = {};
    G.Game.diff = ['normal', 'normal']; joined[0] = joined[1] = true; C.lupta.george.on = false;
    go(chIdx('level', 1)); step(5);
    const P = G.P, L = P.L, h = P.heroes[0], o = P.heroes[1];
    let spot = null;
    for (const c of L.reachCells(h.x, h.y, 0, 3000, 0)) { let ok = true; for (const [dx, dy] of [[-360, 0], [360, 0], [0, -150], [0, 150], [-200, 100], [200, -100]]) if (L.grid[L.ci(c.x + dx, c.y + dy)] >= 2) ok = false; if (ok && c.x > 800 && c.x < L.W - 800 && c.y > 500 && c.y < L.H - 400) { spot = c; break; } }
    out.spot = !!spot; if (!spot) return out;
    window.__S = spot;
    window.__park = () => { h.x = spot.x - 230; h.y = spot.y; o.x = spot.x - 300; o.y = spot.y + 170; for (const x of P.heroes) { x.inv = 9999; x.down = false; x.dizzy = 0; } };
    __park(); step(20);
    P.pets = []; addPet(0, h.x - 60, h.y + 20, false); const lola = P.pets[0]; lola.state = 'follow'; lola.cool = 0.3;
    for (const b of L.beetles) { b.x = b.hx = 50; b.y = b.hy = 50; b.state = 'dead'; b.t = 999; }
    for (const c of L.cones) { c.state = 'gone'; c.t = 999; }
    if (L.birds) for (const bd of L.birds) bd.state = 'gone';
    const [b, b2, far] = L.beetles;
    Object.assign(b, { look: undefined, x: spot.x + 90, y: spot.y + 10, hx: spot.x + 90, hy: spot.y + 10, state: 'sleep', cool: 99, hp: 5, maxHp: 5, _fire: null, _ash: null });
    Object.assign(b2, { look: C.kids.looks[1], x: spot.x + 150, y: spot.y + 60, hx: spot.x + 150, hy: spot.y + 60, state: 'sleep', cool: 99, hp: 3, maxHp: 3, _fire: null, _ash: null });      // in the cloud too
    Object.assign(far, { look: C.kids.looks[4], x: spot.x + 900, y: spot.y, hx: spot.x + 900, hy: spot.y, state: 'sleep', cool: 99, hp: 3, maxHp: 3, _fire: null, _ash: null });     // far away: left alone
    window.__M = [b, b2, far]; window.__lola = lola;
    return out;
  });
  check('un loc liber pentru proba', setup.spot, setup);
  if (!setup.spot) { console.log('NEREUSIT: loc'); await done(); return; }
  const shot = async (name, x, y) => {
    const v = await page.evaluate(([x, y]) => { __game.draw(); const v = worldView(); return { sx: (x - v.l) * v.z, sy: (y - v.tp) * v.z }; }, [x, y]);
    await page.screenshot({ path: name, clip: { x: Math.max(0, Math.min(1920 - 760, v.sx - 380)), y: Math.max(0, Math.min(1080 - 440, v.sy - 300)), width: 760, height: 440 } });
  };
  // step until a condition, parking the heroes away (only Lola acts)
  const run = (cond, max) => page.evaluate(([cond, max]) => { const f = new Function('P', 'lola', 'M', 'C', 'return ' + cond); const G = __game; for (let i = 0; i < max; i++) { if (f(G.P, __lola, __M, G.CONFIG)) return i; __park(); step(1); } return -1; }, [cond, max]);
  const get = (expr) => page.evaluate((expr) => new Function('P', 'lola', 'M', 'C', 'return ' + expr)(__game.P, __lola, __M, __game.CONFIG), expr);
  const D = await get('C.pets.lola');
  // 1. she goes, stops near the monster with her back (her tail) to it; the monster stands still
  const toFart = await run("lola.state === 'fart'", 400);
  const pose = await get("({ gap: Math.round(dist(lola.x, lola.y, M[0].x, M[0].y)), back: lola.face === (M[0].x > lola.x ? -1 : 1), stun: M[0].state })");
  check('Lola ajunge langa monstru, cu spatele la el, si monstrul sta pe loc', toFart >= 0 && pose.back && pose.gap < D.fartAt + 130 && pose.stun === 'stun', { toFart, pose });
  // 2. the tail goes up before anything comes out
  await run('lola.pt > C.pets.lola.turn + C.pets.lola.lift * 0.7', 120);
  const up = await get("({ leg: fartParts(lola).leg, clouds: P.clouds.length, pt: lola.pt, st: lola.state, anim: lola.anim, f: petFrame(lola, 'fart'), art: artOk('anim_lola_fart') && artOk('anim_fart') })");
  await shot('part_1_coada.png', (await get('lola.x')) + 60, await get('lola.y'));
  check('ridica coada inainte sa iasa norul', up.leg > 0.6 && up.clouds === 0, up);
  check('coada ridicata e filmata (banda Krea anim_lola_fart, pufurile anim_fart)', up.art && up.anim === 'fart' && up.f >= 3, up);
  // 3. the cloud leaves from under her tail and flies to the monster
  await run('P.clouds.length > 0 && P.clouds[0].t > C.pets.lola.blast * 0.55', 120);
  const fly = await get("(() => { const q = P.clouds[0]; return { behind: Math.sign(q.x0 - lola.x) === -lola.face, hit: q.hit, to: Math.round(dist(q.gx, q.gy, M[0].x, M[0].y)) }; })()");
  await shot('part_2_nor.png', await get('(lola.x + M[0].x) / 2'), await get('M[0].y'));
  check('norul iese de sub coada si zboara spre monstru', fly.behind && !fly.hit && fly.to < 5, fly);
  // 4. it hits: both monsters in the cloud turn to ash, the far one does not; slow motion and a closer camera
  await run('P.clouds[0].hit', 120);
  const hit = await get("({ ash: [M[0].ashT > 0, M[1].ashT > 0, M[2].ashT > 0], alive: M.map(e => petAlive(e)), ashes: P.ashes.length, slow: P.slow != null, zoom: slowZoom(), far: M[2].state })");
  check('in nor: amandoi monstrii se fac cenusa, cel de departe nu', hit.ash[0] && hit.ash[1] && !hit.ash[2] && hit.ashes === 2 && !hit.alive[0] && !hit.alive[1] && hit.far === 'sleep', hit);
  check('slow motion si camera mai aproape cand loveste norul', hit.slow && hit.zoom > 1, hit);
  const eggs0 = await get('P.eggs.length + P.found[0] + P.found[1]');      // the heroes may pick them up at once
  const rate = await page.evaluate(() => { const P = __game.P, t0 = P.time; step(20); const a = (P.time - t0) / (20 / 60); return +a.toFixed(2); });
  check('in slow motion jocul merge mult mai incet', rate < 0.5, { rate });
  await shot('part_3_statuie.png', await get('M[0].x + 30'), await get('M[0].y'));
  await run('P.ashes[0].t > C.pets.lola.ashTint + C.pets.lola.ashHold * 0.8', 200);
  await shot('part_4_crapa.png', await get('M[0].x + 30'), await get('M[0].y'));
  // 5. the slow motion ends; it crumbles, the diamonds fall out, a heap that fades
  await run('P.ashes[0].t > C.pets.lola.ashTint + C.pets.lola.ashHold + C.pets.lola.ashFall * 0.45', 300);
  await shot('part_5_sfarama.png', await get('M[0].x + 30'), await get('M[0].y'));
  const after = await get("({ dead: M[0].state === 'dead' && M[1].state === 'dead', eggs: P.eggs.length + P.found[0] + P.found[1], slow: P.slow != null, ashT: M[0].ashT })");
  after.eggs -= eggs0;
  check('se sfarama si lasa diamantele', after.dead && after.eggs > 0 && !after.ashT, after);
  check('slow motion-ul se termina', !after.slow, after);
  await run('P.ashes[0].t > C.pets.lola.ashTint + C.pets.lola.ashHold + C.pets.lola.ashFall + 0.4', 300);
  await shot('part_6_gramada.png', await get('M[0].x + 30'), await get('M[0].y'));
  await run('P.ashes.length === 0', 400);
  const tot = await get('fartTotal()');
  check('tot partul se vede: peste o secunda si jumatate', tot > 1.5, tot);
  const back = await run("lola.state === 'follow'", 200);
  check('Lola se intoarce la Boon', back >= 0, back);
  // 6. a hero inside the cloud is not hurt, not turned to ash; a second cloud soon after: ash, but no second slow motion (gap)
  const r6 = await page.evaluate(() => {
    const G = __game, P = G.P, L = P.L, lola = __lola, [b] = __M, h = P.heroes[0];
    Object.assign(b, { x: __S.x + 90, y: __S.y + 10, hx: __S.x + 90, hy: __S.y + 10, state: 'sleep', cool: 99, hp: 5, maxHp: 5, ashT: 0 });
    P.slowGap = 2; lola.state = 'follow'; lola.cool = 0; lola.target = null;
    let i = 0; for (; i < 600 && !(P.clouds.length && P.clouds[0].hit); i++) { __park(); h.x = b.x - 20; h.y = b.y + 30; h.inv = 0; step(1); }
    const out = { hit: P.clouds.length > 0, heroAsh: h.ashT > 0 || P.ashes.some(a => a.e === h), heroDown: h.down || h.dizzy > 0, slow: P.slow != null, ash: b.ashT > 0 };
    for (const x of P.heroes) x.inv = 9999; return out;
  });
  check('un erou din nor nu pateste nimic', r6.hit && !r6.heroAsh && !r6.heroDown, r6);
  check('al doilea part prea curand: cenusa, dar fara alt slow motion', r6.ash && !r6.slow, r6);
  await run('P.ashes.length === 0 && P.clouds.length === 0', 600);
  // 7. a bird: the cloud goes up to it; it falls apart in the air and lets go of a hero
  const r7 = await page.evaluate(() => {
    const G = __game, P = G.P, L = P.L, lola = __lola, bd = L.birds && L.birds[0];
    if (!bd) return { none: true };
    Object.assign(bd, { x: __S.x + 140, y: __S.y - 40, state: 'fly', dir: -1, hp: 2, rest: 99, grab: null, flash: 0, _fire: null, _ash: null });
    lola.state = 'follow'; lola.cool = 0; lola.target = null; P.slowGap = 0;
    let i = 0; for (; i < 600 && bd.state === 'fly'; i++) { __park(); bd.x = __S.x + 140; bd.y = __S.y - 40; step(1); }
    const a = P.ashes.find(q => q.e === bd);
    return { gone: bd.state !== 'fly', ash: !!a && a.bird, frames: i };
  });
  check('o pasare e facuta cenusa in zbor', r7.none || (r7.gone && r7.ash), r7);
  await run('P.ashes.length === 0 && P.clouds.length === 0', 600);
  // 8. every kind of monster has its own ash: robot, snail, Little George, the ten children's monsters, a pinecone. Soft colours, never grey.
  const r8 = await page.evaluate(() => {
    const G = __game, C = G.CONFIG, P = G.P, L = P.L;
    const kinds = [{}, { look: 'snail' }, { look: 'mini' }].concat(C.kids.looks.map(l => ({ look: l })));
    const st = kinds.map(k => ashStyle(Object.assign({ _fire: null, _ash: null }, k)));
    let cone = L.cones[0]; if (!cone) { cone = { x: 0, y: 0, r: 22, state: 'gone', t: 999, rot: 0, fade: 1, hp: 2, lane: { x: 0, y0: 0, y1: 0 } }; L.cones.push(cone); }
    cone._fire = null; cone._ash = null; st.push(ashStyle(cone));
    const sat = hx => { const v = [1, 3, 5].map(i => parseInt(hx.slice(i, i + 2), 16)); return Math.max(...v) - Math.min(...v); };
    const ash = st.map(s => s.ash);
    // six statues side by side, half turned, for the picture
    const pick = [{}, { look: 'snail' }, { look: 'mini' }, { look: C.kids.looks[0] }, { look: C.kids.looks[3] }, { look: C.kids.looks[8] }];
    const bs = L.beetles.slice(0, 6);
    bs.forEach((b, i) => Object.assign(b, pick[i], { x: __S.x - 300 + i * 120, y: __S.y + 40, hx: __S.x - 300 + i * 120, hy: __S.y + 40, state: 'sleep', cool: 99, hp: 3, maxHp: 3, ashT: 0, _fire: null, _ash: null }));
    bs.forEach(b => ashStart(b, { gx: b.x, gy: b.y, x0: b.x - 100 }));
    for (const a of P.ashes) a.t = C.pets.lola.ashTint + C.pets.lola.ashHold * 0.9;
    P.slow = null; G.draw();
    return { distinct: new Set(ash).size, n: ash.length, grey: ash.filter(h => sat(h) < 12), extras: [...new Set(st.map(s => s.extra))], grains: P.ashes.map(a => a.rows.reduce((s, r) => s + r.length, 0)) };
  });
  await shot('cenusa_feluri.png', await get('__S.x'), await get('__S.y + 40'));
  check('cenusa e alta la fiecare fel de monstru', r8.distinct === r8.n && r8.extras.length >= 4, r8);
  check('cenusa nu e gri', r8.grey.length === 0, r8.grey);
  check('fiecare statuie are graunte (se poate sfarama)', r8.grains.every(n => n > 30 && n < 1500), r8.grains);
  // 9. the sounds are Lola's: they go where Boon's sounds go (I7)
  const snd = await page.evaluate(() => { const S = __game.Snd; return { fart: S.route('fart', 0), ash: S.route('ash', 0), gift: S.route('gift', 0) }; });
  check('sunetele partului merg in difuzorul lui Boon', snd.fart === snd.gift && snd.ash === snd.gift, snd);
  console.log(bad.length ? 'NEREUSIT: ' + bad.join(', ') : 'animale-part OK');
  await done();
})();
