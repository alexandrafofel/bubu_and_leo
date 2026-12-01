// Lumea 3D, pasul 1 din docs/29-plan-3d.md (1 decembrie 2026): Three.js porneste, pamantul si eroii ca pete se misca
// odata cu jocul, un punct de pe pamant cade pe ecran unde cade si in 2D, setarea "Lume 3D", bugetul de timp pe cadru.
const boot = require('./common.js');
(async () => {
  const { page, shot, done, errs } = await boot();
  const bad = [];
  const check = (name, ok, info) => { console.log((ok ? 'OK        ' : 'NEREUSIT  ') + name + (ok ? '' : '  ' + JSON.stringify(info))); if (!ok) bad.push(name); };
  const r = await page.evaluate(() => {
    const G = __game, out = {}; G.Game.diff = ['normal', 'normal']; joined[0] = joined[1] = true;
    out.three = typeof THREE === 'object' && !!THREE.WebGLRenderer;
    G.Opt.view3d = true; go(chIdx('level', 0)); step(5); const P = G.P;
    G.draw(); const V = View3D;
    out.ok = V.ok === true && !!V.ground && V.heroes.length === 2;
    out.visible = V.cv.style.display !== 'none' && document.getElementById('world3d').nextElementSibling === document.getElementById('game');
    // the heroes' blobs stand where the heroes are, and follow them
    const h = P.heroes[0]; for (let f = 0; f < 60; f++) { inp[0] = { x: 1, y: 0.3 }; step(1); } inp[0] = { x: 0, y: 0 }; step(2); G.draw();
    out.follow = Math.abs(V.heroes[0].position.x - h.x) < 0.01 && Math.abs(V.heroes[0].position.z - h.y) < 0.01;
    // a point on the ground lands on the same screen place as in 2D (hints, balloons and the band at the top stay right)
    const v = worldView(), worst = [0];
    for (const [x, y] of [[h.x, h.y], [v.l + 100, v.tp + 100], [v.l + 1700 / v.z, v.tp + 900 / v.z]]) {
      const p = new THREE.Vector3(x, 0, y).project(V.cam), sx = (p.x + 1) / 2 * 1920, sy = (1 - p.y) / 2 * 1080;
      worst[0] = Math.max(worst[0], Math.hypot(sx - (x - v.l) * v.z, sy - (y - v.tp) * v.z));
    }
    out.proj = worst[0];
    // the 3D picture really has the hero's color under him, and the 2D canvas is see-through there
    const gl = V.r.getContext(); V.r.render(V.scene, V.cam);
    const k = V.cw / 1920, px = Math.round((h.x - v.l) * v.z * k), py = Math.round(V.ch - ((h.y - v.tp) * v.z - 40) * k), d = new Uint8Array(4);
    gl.readPixels(px, py, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, d); out.px = Array.from(d);
    const hc = G.CONFIG.heroes[h.k].color, want = [1, 3, 5].map(i => parseInt(hc.substr(i, 2), 16));
    out.color = Math.hypot(d[0] - want[0], d[1] - want[1], d[2] - want[2]) < 90; out.want = want;
    const c2 = document.getElementById('game').getContext('2d').getImageData(Math.round((h.x - v.l) * v.z * renderScale), Math.round(((h.y - v.tp) * v.z - 40) * renderScale), 1, 1).data;
    out.see = c2[3] === 0;
    out.noPaper = levelOverlay(P.L) === null;
    // monsters as blobs, as many as are alive
    out.foes = V.foes.filter(b => b.visible).length === P.L.beetles.filter(b => b.state !== 'dead').length;
    // the time of a frame: 3D against 2D, the best of 20 frames each, three rounds. Each frame waits until it is really drawn (readPixels, getImageData)
    const best = (on) => { G.Opt.view3d = on; let m = 1e9; for (let i = 0; i < 20; i++) { const t0 = performance.now(); G.draw(); document.getElementById('game').getContext('2d').getImageData(0, 0, 1, 1); if (on) View3D.r.getContext().readPixels(0, 0, 1, 1, 6408, 5121, new Uint8Array(4)); m = Math.min(m, performance.now() - t0); } return m; };
    const t2 = [], t3 = []; for (let i = 0; i < 3; i++) { t2.push(best(false)); t3.push(best(true)); }
    out.ms = [Math.min(...t2), Math.min(...t3)].map(x => Math.round(x * 10) / 10);
    // off: the 3D canvas hides and the 2D world comes back
    G.Opt.view3d = false; G.draw(); out.hidden = V.cv.style.display === 'none';
    G.Opt.view3d = true; G.draw();
    // other screens hide it too
    G.Game.state = 'retry'; G.draw(); out.hiddenRetry = V.cv.style.display === 'none'; G.Game.state = 'play';
    // the wide level 9 and the dark level 10 build in 3D
    out.levels = [];
    for (const n of [8, 9, 6]) { go(chIdx('level', n)); step(3); G.draw(); out.levels.push(V.L === G.P.L && Math.abs(V.ground.geometry.parameters.width - G.P.L.W) < 1); }
    return out;
  });
  check('Three.js e in fisier', r.three);
  const html = require('fs').readFileSync(require('path').join(__dirname, '..', 'game', 'bubu-si-leo-ouale-de-aur.html'), 'utf8');
  check('codul jocului ramane use strict, intr-un script dupa Three.js', /<\/script>\n<script>\n'use strict';/.test(html) && html.indexOf('var THREE=') < html.indexOf("'use strict';"));
  check('lumea 3D porneste: pamant si doua pete', r.ok);
  check('canvasul 3D e sub cel 2D si se vede', r.visible);
  check('petele merg dupa eroi', r.follow);
  check('un punct de pe pamant cade unde cade in 2D (sub 2 unitati)', r.proj < 2, r.proj);
  check('sub erou e culoarea lui', r.color, [r.px, r.want]);
  check('canvasul 2D e transparent peste lume', r.see);
  check('fara hartie peste lumea 3D (pasul 5)', r.noPaper);
  check('cate o pata pentru fiecare monstru viu', r.foes);
  // Here WebGL is drawn by the processor (SwiftShader): every pixel costs. On the Mac the graphics card draws it.
  // So the budget here is loose: at most twice the 2D frame. The real measure on the Mac comes after step 2 (docs/29-plan-3d.md, risks).
  check('cadrul 3D sub dublul cadrului 2D (fara placa video)', r.ms[1] <= r.ms[0] * 2, r.ms);
  console.log('ms 2D / 3D', r.ms);
  check('fara Lume 3D canvasul 3D se ascunde', r.hidden);
  check('pe alt ecran canvasul 3D se ascunde', r.hiddenRetry);
  check('nivelurile 9, 10 si 7 se fac in 3D', r.levels.every(Boolean), r.levels);
  await page.evaluate(() => { __game.Opt.view3d = true; go(chIdx('level', 0)); step(30); }); await page.waitForTimeout(400);
  await shot('lume3d_nivel1');
  // the option in Settings, saved
  const s = await page.evaluate(() => {
    const G = __game; G.Opt.view3d = false; G.openSettings(0);
    const rows = G.settingsRows(), row = rows.find(q => q.label === G.T('set.view3d'));
    if (!row) return { row: false }; row.chg(1);
    const saved = JSON.parse(localStorage.getItem(G.CONFIG.saveKey) || '{}');
    const out = { row: true, on: G.Opt.view3d === true, saved: !!(saved.opt && saved.opt.view3d === true), en: G.STR.en['set.view3d'] === '3D world', ro: G.STR.ro['set.view3d'] === 'Lume 3D' };
    return out;
  });
  await page.waitForTimeout(300); await shot('lume3d_setari');
  check('Setari: randul "Lume 3D" o porneste', s.row && s.on, s);
  check('Setari: alegerea se salveaza', s.saved, s);
  check('textul exista in romana si engleza', s.ro && s.en, s);
  await page.evaluate(() => { __game.closeSettings(); });
  console.log(bad.length ? 'NEREUSIT: ' + bad.join(', ') : 'TOATE OK');
  await done();
})();
