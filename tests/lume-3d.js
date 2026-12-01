// Lumea 3D, pasii 1 si 2 din docs/29-plan-3d.md (1 decembrie 2026): Three.js in fisier, nivelul 1 in 2.5D: pamantul pictat
// pe dealuri, copacii, pietrele si tufisurile in picioare, eroii si monstrii pictati in picioare, umbre reale, eroul arata
// ca in 2D, nimic nu il ascunde, desenele nu sunt taiate, setarea "Lume 3D", celelalte niveluri raman 2D, bugetul de timp.
const boot = require('./common.js');
(async () => {
  const { page, shot, done } = await boot();
  const bad = [];
  const check = (name, ok, info) => { console.log((ok ? 'OK        ' : 'NEREUSIT  ') + name + (ok ? '' : '  ' + JSON.stringify(info))); if (!ok) bad.push(name); };
  const html = require('fs').readFileSync(require('path').join(__dirname, '..', 'game', 'bubu-si-leo-ouale-de-aur.html'), 'utf8');
  check('Three.js e in fisier, intr-un script inaintea jocului', /var THREE=/.test(html) && html.indexOf('var THREE=') < html.indexOf("'use strict';"));
  check('codul jocului ramane use strict', /<\/script>\n<script>\n'use strict';/.test(html));
  const r = await page.evaluate(() => {
    const G = __game, out = {}; G.Game.diff = ['normal', 'normal']; joined[0] = joined[1] = true;
    out.three = typeof THREE === 'object' && !!THREE.WebGLRenderer;
    G.Opt.view3d = true; go(chIdx('level', 0)); step(5); const P = G.P, L = P.L, V = View3D;
    for (const hh of P.heroes) hh.inv = 0;                 // no blinking at the start of the level: the colors are compared
    G.Opt.words = false;                                   // and no word balloons over them (they are in 2D, over both worlds)
    G.draw();
    out.ok = V.ok === true && !!V.ground && V.L === L;
    out.visible = V.cv.style.display !== 'none' && document.getElementById('world3d').nextElementSibling === document.getElementById('game');
    // the ground is the level painted without the things that stand: they stand up in 3D
    out.stand = [L.stand3d.length, V.stand.length, !!L.ground3d, V.ground.material.map.image === L.ground3d];
    const h = P.heroes[0];
    // a point on the ground lands on the same screen place as in 2D (hints, balloons and the band at the top stay right)
    let v = worldView(), worst = 0;
    for (const [x, y] of [[h.x, h.y], [v.l + 100, v.tp + 100], [v.l + 1700 / v.z, v.tp + 900 / v.z]]) {
      const p = new THREE.Vector3(x, 0, y).project(V.cam), sx = (p.x + 1) / 2 * 1920, sy = (1 - p.y) / 2 * 1080;
      worst = Math.max(worst, Math.hypot(sx - (x - v.l) * v.z, sy - (y - v.tp) * v.z));
    }
    out.proj = worst;
    // the hero looks in 3D as in 2D: the same colors in the middle of his body
    const gl = V.r.getContext(), k = V.cw / 1920;
    const body = (hh) => { const vv = worldView(); return [Math.round((hh.x - vv.l) * vv.z), Math.round((hh.y - 70 - vv.tp) * vv.z)]; };
    // what is really on the screen: the 3D canvas (when shown) with the 2D canvas over it
    const scr = makeCanvas(V.cw, V.ch), sc = scr.getContext('2d');
    const readS = (x, y) => { sc.clearRect(0, 0, V.cw, V.ch); if (V.cv.style.display !== 'none') { V.r.render(V.scene, V.cam); sc.drawImage(V.cv, 0, 0); } sc.drawImage(document.getElementById('game'), 0, 0, V.cw, V.ch);
      const d = sc.getImageData(Math.round(x * k) - 4, Math.round(y * k) - 4, 9, 9).data; let s = [0, 0, 0]; for (let i = 0; i < 81; i++) for (let j = 0; j < 3; j++) s[j] += d[i * 4 + j] / 81; return s; };
    const read3 = readS, read2 = readS;
    out.same = []; for (const hh of P.heroes) {
      const [x, y] = body(hh); G.Opt.view3d = false; G.draw(); const a = read2(x, y); G.Opt.view3d = true; G.draw(); const b = read3(x, y);
      out.same.push(Math.round(Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2])));
    }
    // the 2D canvas is see-through over the world
    { const [x, y] = body(h); out.see = document.getElementById('game').getContext('2d').getImageData(Math.round(x * renderScale), Math.round(y * renderScale), 1, 1).data[3] === 0; }
    // a hero behind a tree: the tree fades and goes behind him (as in 2D, where the trees are part of the ground picture)
    v = worldView();
    const tm = V.stand.find(m => m.userData.s.tree && m.userData.s.x > v.l + 300 && m.userData.s.x < v.l + 1500 && m.userData.s.y > v.tp + 400 && m.userData.s.y < v.tp + 1000);
    if (tm) { const s = tm.userData.s, hx = h.x, hy = h.y; h.x = s.x; h.y = s.y - 30; G.draw(); out.fade = tm.material === tm.userData.am.fade && tm.renderOrder < 2 && !tm.material.depthWrite;
      const [x, y] = body(h); G.Opt.view3d = false; G.draw(); const a = read2(x, y); G.Opt.view3d = true; G.draw(); const b = read3(x, y); out.behind = Math.round(Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]));
      h.x = hx; h.y = hy; G.draw(); out.unfade = tm.material === tm.userData.am.mat; } else out.fade = 'no tree';
    // real shadows: the ground right and in front of a tree is darker with the sun's shadows than without
    v = worldView();
    const sm = V.stand.filter(m => m.userData.s.tree && m.userData.s.x > v.l + 200 && m.userData.s.x < v.l + 1400 / v.z && m.userData.s.y > v.tp + 300 && m.userData.s.y < v.tp + 800 / v.z);
    out.shade = [];
    for (const m of sm.slice(0, 3)) {
      const s = m.userData.s, S = G.CONFIG.look.view3dSun, hh = 0.6 * s.h * V.sa / V.ca, gx = s.x - S[0] / S[1] * hh, gy = s.y - S[2] / S[1] * hh;
      const p = new THREE.Vector3(gx, G.CONFIG.look.view3dHills * 0.5, gy).project(V.cam), x = (p.x + 1) / 2 * 1920, y = (1 - p.y) / 2 * 1080;
      const lum = a => a[0] * 0.3 + a[1] * 0.59 + a[2] * 0.11;
      const on = lum(read3(x, y)); V.sun.castShadow = false; const off = lum(read3(x, y)); V.sun.castShadow = true;
      out.shade.push(Math.round((1 - on / off) * 100));
    }
    // what lies on the ground (an egg) is painted into the flat layer, under the heroes
    v = worldView(); const eg = makeEgg(v.l + 900 / v.z, v.tp + 700 / v.z, {}); P.eggs.push(eg); G.draw();
    { const F = V.flat, kk = F.cv.width / 1920, d = F.c.getImageData(Math.round((eg.x - v.l) * v.z * kk) - 10, Math.round((eg.y - 10 - v.tp) * v.z * kk) - 10, 20, 20).data; let m = 0; for (let i = 3; i < d.length; i += 4) m = Math.max(m, d[i]); out.egg = m; }
    // the painted pictures are never cut: their border stays empty while the heroes walk, hit, throw and open the gifts
    out.cut = [];
    for (let f = 0; f < 240; f++) {
      for (let q = 0; q < 2; q++) { inp[q].x = Math.sin(f / 30 + q * 2); inp[q].y = Math.cos(f / 41 + q); if (f % 60 === 5 + q * 20) inp[q].aP = true; if (f % 60 === 40) inp[q].bP = true; }
      if (f === 100 && P.xmas) for (const g of P.xmas.gifts) { h.x = g.x; h.y = g.y + 60; giftSwing(h, 9000 + f); }
      step(1); if (f % 8) continue;
      for (const key in V.pools) for (const e of V.pools[key]) if (e.mesh.visible) {
        const W2 = e.cv.width, H2 = e.cv.height, d = e.c.getImageData(0, 0, W2, H2).data; let m = 0;
        for (let x = 0; x < W2; x += 2) { m = Math.max(m, d[x * 4 + 3], d[((H2 - 1) * W2 + x) * 4 + 3]); }
        for (let y = 0; y < H2; y += 2) { m = Math.max(m, d[(y * W2) * 4 + 3], d[(y * W2 + W2 - 1) * 4 + 3]); }
        if (m > 24 && out.cut.length < 5) out.cut.push(key + ':' + m);
      }
    }
    // the time of a frame. The game's own work: in 2D the whole draw (Chrome draws the pixels later), in 3D the painting of
    // the layers and the pictures (View3D.paintMs). Then, only to show it: waiting until the frame is really drawn.
    // Here the pixels are drawn by the processor (SwiftShader), so only the game's own work has a budget
    const cpu = (on) => { G.Opt.view3d = on; let m = 1e9; for (let i = 0; i < 20; i++) { gl.finish(); const t0 = performance.now(); G.draw(); m = Math.min(m, on ? V.paintMs : performance.now() - t0); } return m; };
    const full = (on) => { G.Opt.view3d = on; let m = 1e9; for (let i = 0; i < 10; i++) { const t0 = performance.now(); G.draw(); document.getElementById('game').getContext('2d').getImageData(0, 0, 1, 1); if (on) gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4)); m = Math.min(m, performance.now() - t0); } return m; };
    const t2 = [], t3 = []; for (let i = 0; i < 3; i++) { t2.push(cpu(false)); t3.push(cpu(true)); }
    out.ms = [Math.min(...t2), Math.min(...t3)].map(x => Math.round(x * 10) / 10);
    out.full = [full(false), full(true)].map(x => Math.round(x));
    // off: the 3D canvas hides and the 2D world comes back; other screens hide it too
    G.Opt.view3d = false; G.draw(); out.hidden = V.cv.style.display === 'none';
    G.Opt.view3d = true; G.draw(); G.Game.state = 'retry'; G.draw(); out.hiddenRetry = V.cv.style.display === 'none'; G.Game.state = 'play'; G.draw();
    // the levels not made in 3D yet stay 2D, even with "Lume 3D" on
    out.levels = [];
    for (const n of [8, 9, 6, 1]) { go(chIdx('level', n)); step(3); G.draw(); out.levels.push(!view3dOn() && V.cv.style.display === 'none'); }
    return out;
  });
  check('Three.js porneste', r.three);
  check('nivelul 1 porneste in 3D', r.ok);
  check('canvasul 3D e sub cel 2D si se vede', r.visible);
  check('copacii, pietrele, tufisurile stau in picioare; pamantul e pictat fara ele', r.stand[0] > 50 && r.stand[1] === r.stand[0] && r.stand[2] && r.stand[3], r.stand);
  check('un punct de pe pamant cade unde cade in 2D (sub 2 unitati)', r.proj < 2, r.proj);
  check('eroii arata in 3D ca in 2D (culoarea corpului)', r.same.every(d => d < 40), r.same);
  check('canvasul 2D e transparent peste lume', r.see);
  check('un erou in spatele unui copac: copacul se estompeaza si trece in spatele lui', r.fade === true && r.unfade, r);
  check('eroul din spatele copacului arata ca in 2D', r.behind < 40, r.behind);
  check('umbre reale: pamantul de langa un copac e mai inchis', r.shade.length > 0 && r.shade.some(d => d >= 6), r.shade);
  check('ce sta pe jos (un ou) e pictat pe pamant', r.egg > 100, r.egg);
  check('desenele personajelor nu sunt taiate', r.cut.length === 0, r.cut);
  // Here WebGL pixels are drawn by the processor (SwiftShader): a layer as big as the screen costs ~40 ms, on the Mac's
  // graphics card almost nothing. So the budget is on the game's own work (painting the pictures, sending them): at most
  // twice the 2D frame. The real measure, with the pixels, is on the Mac (docs/29-plan-3d.md, risks).
  check('pictura unui cadru 3D sub dublul cadrului 2D (+3 ms)', r.ms[1] <= r.ms[0] * 2 + 3, r.ms);
  console.log('ms cod 2D / pictura 3D', r.ms, '| cu pixelii, fara placa video', r.full, '| umbre %', r.shade);
  check('fara Lume 3D canvasul 3D se ascunde', r.hidden);
  check('pe alt ecran canvasul 3D se ascunde', r.hiddenRetry);
  check('nivelurile 9, 10, 7 si 2 raman 2D (pasul 3)', r.levels.every(Boolean), r.levels);
  await page.evaluate(() => { __game.Opt.view3d = true; go(chIdx('level', 0)); step(30); __game.draw(); }); await page.waitForTimeout(400);
  await shot('lume3d_nivel1');
  // the option in Settings, saved
  const s = await page.evaluate(() => {
    const G = __game; G.Opt.view3d = false; G.openSettings(0);
    const rows = G.settingsRows(), row = rows.find(q => q.label === G.T('set.view3d'));
    if (!row) return { row: false }; row.chg(1);
    const saved = JSON.parse(localStorage.getItem(G.CONFIG.saveKey) || '{}');
    return { row: true, on: G.Opt.view3d === true, saved: !!(saved.opt && saved.opt.view3d === true), en: G.STR.en['set.view3d'] === '3D world', ro: G.STR.ro['set.view3d'] === 'Lume 3D' };
  });
  await page.waitForTimeout(300); await shot('lume3d_setari');
  check('Setari: randul "Lume 3D" o porneste', s.row && s.on, s);
  check('Setari: alegerea se salveaza', s.saved, s);
  check('textul exista in romana si engleza', s.ro && s.en, s);
  await page.evaluate(() => { __game.closeSettings(); });
  console.log(bad.length ? 'NEREUSIT: ' + bad.join(', ') : 'TOATE OK');
  await done();
})();
