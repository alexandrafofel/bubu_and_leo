// Camera fixa (2 decembrie 2026, CONFIG.camera): ecranul are mereu aceeasi marime (zoom 1.15), eroii nu se mai micsoreaza
// cand se departeaza; in schimb nu pot iesi de pe ecran (lesa). Verifica: marimea fixa, lesa pe orizontala si pe verticala,
// lesa nu trece prin ziduri, eroul care sta e luat dupa prieten (nimeni nu ramane blocat), dar nu de pe o placa,
// singur: camera merge dupa el, ambele placi ale unei porti incap pe ecran, eroii sunt mereu pe ecran sub banda de sus.
const boot = require('./common.js');
(async () => {
  const { page, shot, done } = await boot();
  await page.evaluate(() => { __game.CONFIG.winter.on = false; });      // the leash is tried on level 1: without winter (its ice changes where the heroes end up, 079-winter.js)
  const bad = [];
  const check = (name, ok, info) => { console.log((ok ? 'OK        ' : 'NEREUSIT  ') + name + (ok ? '' : '  ' + JSON.stringify(info))); if (!ok) bad.push(name); };
  const r = await page.evaluate(() => {
    const G = __game, C = G.CONFIG.camera, out = {}; G.Game.diff = ['normal', 'normal']; joined[0] = joined[1] = true; G.CONFIG.lupta.george.on = false;
    const still = { x: 0, y: 0 };
    go(chIdx('level', 0)); step(5); let P = G.P;
    for (const b of P.L.beetles) { b.state = 'dead'; b.t = 999; }
    const a = P.heroes[0], b = P.heroes[1], B = leashBox();
    // on screen: is a hero's box (body and name) inside the screen and under the band?
    const onScreen = (h) => { const v = worldView(), sx = (h.x - v.l) * v.z, sy = (h.y - v.tp) * v.z; return sx > 40 && sx < 1880 && sy - HERO_BOX * v.z >= HUD_TOP - 2 && sy < 1080; };
    let worstZ = 9, off = 0, frames = 0;
    const watch = () => { worstZ = Math.min(worstZ, P.cam.zoom); frames++; if (!onScreen(a) || !onScreen(b)) off++; };
    step(120); out.zoom = Math.round(P.cam.zoom * 1000) / 1000;
    // one walks away to the right, the other stands: he stops at the edge, the camera keeps its size
    for (let f = 0; f < 360; f++) { inp[0] = { x: 1, y: 0 }; inp[1] = still; step(1); watch(); }
    out.dx = [Math.round(Math.abs(a.x - b.x)), Math.round(B.dx)];
    // the same, running
    inp[0].runP = true; for (let f = 0; f < 200; f++) { inp[0].x = 1; inp[0].run = true; inp[1] = still; step(1); watch(); }
    out.dxRun = Math.round(Math.abs(a.x - b.x));
    // up and down
    inp[0] = still; step(60); a.x = b.x + 30; a.y = b.y; step(2);
    for (let f = 0; f < 300; f++) { inp[0] = { x: 0, y: -1 }; inp[1] = { x: 0, y: 1 }; step(1); watch(); }
    out.dy = [Math.round(Math.abs(a.y - b.y)), Math.round(B.dy)];
    out.zoomMin = Math.round(worstZ * 1000) / 1000; out.off = [off, frames];
    // the friend who is not touching his stick is walked after the one who pushes at the edge (after C.tow seconds)
    go(chIdx('level', 0)); step(5); P = G.P; for (const x of P.L.beetles) { x.state = 'dead'; x.t = 999; }
    const a1 = P.heroes[0], b1 = P.heroes[1]; inp[0] = still; inp[1] = still; step(30); a1.x = b1.x + 40; a1.y = b1.y; step(5);
    const b0 = { x: b1.x, y: b1.y };
    for (let f = 0; f < Math.ceil((B.dx / 300 + C.tow + 3) * 60); f++) { inp[0] = { x: 1, y: 0 }; inp[1] = still; step(1); }
    out.tow = [Math.round(dist(b1.x, b1.y, b0.x, b0.y)), b1.towed];
    // ...but not off a plate (level 7: a plate for anyone)
    go(chIdx('level', 6)); step(5); P = G.P;
    for (const x of P.L.beetles) { x.state = 'dead'; x.t = 999; }
    const pl = P.L.inputs.find(i => i.kind === 'plate'), a7 = P.heroes[0], b7 = P.heroes[1], wf = G.CONFIG.windForce; G.CONFIG.windForce = 0;      // the wind of level 7 may push a hero off a plate: not the leash
    out.plates = [];
    for (const g of P.L.gates) { const ins = g.inputs.map(id => P.L.inputs[id]).filter(i => i.kind === 'plate'); if (ins.length === 2) out.plates.push([g.mech, Math.round(Math.abs(ins[0].x - ins[1].x)), Math.round(Math.abs(ins[0].y - ins[1].y))]); }
    if (pl) {
      b7.x = pl.x; b7.y = pl.y; a7.x = pl.x - 300; a7.y = pl.y; step(5); const p0 = { x: b7.x, y: b7.y };
      for (let f = 0; f < Math.ceil((B.dx / 300 + C.tow + 3) * 60); f++) { inp[0] = { x: -1, y: 0 }; inp[1] = still; step(1); }
      out.keep = Math.round(dist(b7.x, b7.y, p0.x, p0.y)); G.CONFIG.windForce = wf;
    }
    // the leash never puts a hero through a wall: after all of it, both stand on free ground
    const free = (h) => { const L = P.L, c = L.grid[L.ci(h.x, h.y)]; return c < 2; };
    out.free = [free(a7), free(b7)];
    // alone: the camera follows the one who plays and has its fixed size; no leash
    joined[1] = false; G.Input.slots[1].joined = false; go(chIdx('level', 0)); step(5); P = G.P;
    for (const x of P.L.beetles) { x.state = 'dead'; x.t = 999; }
    for (let f = 0; f < 400; f++) { inp[0] = { x: 1, y: 0.15 }; step(1); }
    const v = worldView(), h = P.heroes[0];
    out.solo = [Math.round(P.cam.zoom * 1000) / 1000, Math.round((h.x - v.l) * v.z), Math.round((h.y - v.tp) * v.z), leashOn()];
    joined[1] = true; G.Input.slots[1].joined = true;
    // the old camera is still there with leash: false
    C.leash = false; go(chIdx('level', 0)); step(5); P = G.P; P.heroes[0].x = P.heroes[1].x + 1500; step(120); out.old = Math.round(P.cam.zoom * 100) / 100; C.leash = true;
    return out;
  });
  check('camera are marimea fixa (CONFIG.camera.zoom)', Math.abs(r.zoom - 1.15) < 0.01, r.zoom);
  check('un erou se opreste la marginea ecranului (stanga - dreapta)', r.dx[0] <= r.dx[1] + 2, r.dx);
  check('si cand fuge', r.dxRun <= r.dx[1] + 2, r.dxRun);
  check('si sus - jos', r.dy[0] <= r.dy[1] + 2, r.dy);
  check('camera nu se micsoreaza niciodata', r.zoomMin > 1.14, r.zoomMin);
  check('amandoi eroii sunt mereu pe ecran, sub banda de sus', r.off[0] === 0, r.off);
  check('prietenul care sta e luat dupa cel care impinge la margine', r.tow[0] > 150, r.tow);
  check('dar nu de pe o placa', r.keep !== undefined && r.keep < 20, r.keep);
  check('cele doua placi ale unei porti incap pe ecran', r.plates.length > 0 && r.plates.every(p => p[1] <= 1490 && p[2] <= 547), r.plates);
  check('lesa nu baga pe nimeni in zid', r.free.every(Boolean), r.free);
  check('singur: camera fixa merge dupa el', Math.abs(r.solo[0] - 1.15) < 0.01 && r.solo[1] > 200 && r.solo[1] < 1720 && r.solo[2] > 300 && !r.solo[3], r.solo);
  check('cu leash: false se intoarce camera veche', r.old < 1, r.old);
  await page.evaluate(() => { const G = __game; go(chIdx('level', 0)); step(5); const P = G.P; P.heroes[0].x = P.heroes[1].x + 1400; step(120); G.draw(); }); await page.waitForTimeout(300);
  await shot('camera_fixa_departe');
  console.log(bad.length ? 'NEREUSIT: ' + bad.join(', ') : 'TOATE OK');
  await done();
})();
