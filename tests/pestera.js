// Nivelul 10, pestera (4 decembrie 2026): mai luminoasa si vie (src/078-cave-live.js, CONFIG.look.caveLive).
// Verifica: nivelul se vede (lumina medie a ecranului); foile Krea ale cristalelor, ciupercii si Cristalului-Soare; cristalele
// se misca (alt cadru la alt timp) si nu toate deodata (valul de lumina); un cristal care straluceste lumineaza in jur;
// o ciuperca stinsa sta, una aprinsa respira; luminile cristalelor nu schimba regulile umbrelor (darkLights); razele din tavan
// doar in pestera; portile de piatra. Scrie "pestera OK" sau "NEREUSIT". Capturi: pestera.png, pestera_cristal.png.
const boot = require('./common.js');
(async () => {
  const { page, done } = await boot();
  const bad = [];
  const check = (name, ok, info) => { console.log((ok ? 'OK        ' : 'NEREUSIT  ') + name + (ok ? '' : '  ' + JSON.stringify(info))); if (!ok) bad.push(name); };
  const r = await page.evaluate(() => {
    const G = __game, C = G.CONFIG, out = {};
    G.Game.diff = ['normal', 'normal']; joined[0] = joined[1] = true; C.lupta.george.on = false; C.pets.on = false;
    go(chIdx('level', 9)); step(5);
    const P = G.P, L = P.L, LC = C.look.caveLive, cv = document.getElementById('game');
    out.dark = !!L.def.dark;
    out.sheets = Object.entries(LC.items).map(([n, it]) => { const im = ART[it.sheet]; if (!im) return n + ': lipseste';
      const cols = Math.round(im.naturalWidth / it.cell[0]), rows = Math.round(im.naturalHeight / it.cell[1]);
      return cols * rows >= it.n && it.glow.length === it.n && ART[n].naturalWidth + 2 * it.pad[0] === it.cell[0] ? '' : n + ': ' + [cols, rows, it.n]; }).filter(Boolean);
    out.items = Object.keys(LC.items);
    for (const h of P.heroes) { h.inv = 9999; }
    for (const b of L.beetles) { b.state = 'dead'; b.t = 999; }
    const lum = () => { const c = cv.getContext('2d'), d = c.getImageData(0, 140, cv.width, cv.height - 140).data; let s = 0; for (let i = 0; i < d.length; i += 16) s += 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2]; return s / (d.length / 16); };
    const spots = [0.15, 0.45, 0.8].map(f => { for (const h of P.heroes) { h.x = L.W * f + h.k * 120; h.y = L.H * 0.55; } step(20); G.draw(); return Math.round(lum()); });
    out.lum = spots;
    // the crystals with a film: frames change, and the wave makes far crystals differ in phase
    const lt = liveTrees(L); out.trees = lt.length; out.kinds = [...new Set(lt.map(o => o.n))];
    if (lt.length) {
      const xs = lt.map(o => o.x); out.span = Math.max(...xs) - Math.min(...xs);
      const a = lt.reduce((m, o) => o.x < m.x ? o : m), b = lt.reduce((m, o) => o.x > m.x ? o : m);
      out.wave = Math.abs(livePhase(a.x, a.seed) - livePhase(b.x, b.seed));
      // draw one crystal alone at two moments: different pixels
      const o = lt[0], cc = makeCanvas(400, 400), g = cc.getContext('2d'), snap = ph => { g.clearRect(0, 0, 400, 400); drawLiveArt(g, o.n, 200, 380, 300, ph); return g.getImageData(0, 0, 400, 400).data; };
      const s0 = snap(0), s1 = snap(0.5); let diff = 0; for (let i = 0; i < s0.length; i += 4) diff += Math.abs(s0[i] - s1[i]) + Math.abs(s0[i + 1] - s1[i + 1]) + Math.abs(s0[i + 2] - s1[i + 2]); out.frameDiff = Math.round(diff / (s0.length / 4));
      // the outline stays the picture's: the same see-through pixels at both moments
      let edge = 0; for (let i = 3; i < s0.length; i += 4) if ((s0[i] > 128) !== (s1[i] > 128)) edge++; out.edge = edge;
      g.clearRect(0, 0, 400, 400); g.fillStyle = '#5A4E9A'; g.fillRect(0, 0, 400, 400); drawLiveArt(g, o.n, 130, 380, 300, 0.02); drawLiveArt(g, o.n, 290, 380, 300, 0.5); window.__cr = cc.toDataURL();
      // light: at the brightest a crystal adds a light, at the darkest none
      const it = o.it, hi = it.glow.indexOf(Math.max(...it.glow)) / it.n, lo = it.glow.indexOf(Math.min(...it.glow)) / it.n;
      const count = ph => { const save = P.time; P.time = (ph - 0 + o.x / LC.wave - o.seed) * LC.period + LC.period * 10; collectLights(L); const n = _lights.filter(q => Math.abs(q.x - o.x) < 1 && q.col === (it.col || '#E0E8FF')).length; P.time = save; return n; };
      out.lightHi = count(hi + 0.5 / it.n); out.lightLo = count(lo + 0.5 / it.n);
    }
    // the mushroom lanterns: out = still, lit = it breathes
    const ln = L.lanterns[0]; out.lanterns = L.lanterns.length;
    if (ln && liveOf('cave_shroom')) {
      const cc = makeCanvas(200, 200), g = cc.getContext('2d'), at = (tm, k) => { const save = P.time; P.time = tm; ln.lit = k; g.clearRect(0, 0, 200, 200); g.save(); g.translate(100 - ln.x, 180 - ln.y); drawShroomLantern(g, ln, tm); g.restore(); P.time = save; return g.getImageData(0, 0, 200, 200).data; };
      const d = (p, q) => { let s = 0; for (let i = 0; i < p.length; i++) s += Math.abs(p[i] - q[i]); return s; };
      out.shroomOff = d(at(10, 0), at(11.3, 0)); out.shroomOn = d(at(10, 1), at(11.3, 1));
    } else out.shroomOff = -1;
    // the Sun Crystal has its film
    out.sun = !!liveOf('cave_sun');
    // the crystals' light does not change the rules of the shadows
    darkLights(); const n1 = _dark.length; LC.on = false; darkLights(); out.darkSame = n1 === _dark.length; LC.on = true;
    // the stone doors: painted once (sprites), and they still sink
    out.doors = (L.gates || []).filter(g => g.kind === 'wall').length;
    return out;
  });
  check('nivelul 10 e pestera intunecata (L.def.dark)', r.dark, r);
  check('foile Krea: cristale, ciuperca, Cristalul-Soare, cu numarul de cadre bun', !r.sheets.length && ['cave_tree1', 'cave_spark', 'cave_shroom', 'cave_sun'].every(n => r.items.includes(n)), r);
  check('pestera se vede: lumina medie a ecranului peste 70 (era 36)', r.lum.every(v => v > 70), r.lum);
  check('cristalele au film (cel putin 6 pe nivel, ambele feluri)', r.trees >= 6 && r.kinds.length === 2, r);
  check('un cristal arata altfel la alt moment, cu acelasi contur', r.frameDiff > 6 && r.edge < 400, { d: r.frameDiff, e: r.edge });
  check('valul de lumina: cristalele de la capete nu stralucesc deodata', r.wave > 0.2, r.wave);
  check('un cristal care straluceste lumineaza in jur; stins, nu', r.lightHi === 1 && r.lightLo === 0, r);
  check('ciuperca stinsa sta, cea aprinsa respira', r.shroomOff === 0 && r.shroomOn > 1000, { off: r.shroomOff, on: r.shroomOn });
  check('Cristalul-Soare are film', r.sun);
  check('luminile cristalelor nu schimba umbrele (darkLights)', r.darkSame);
  // the shafts of light: drawn in the cave, not on another level
  const rays = await page.evaluate(() => {
    const C = __game.CONFIG.look.caveLive, cv = document.getElementById('game'), c = cv.getContext('2d');
    const px = () => { const d = c.getImageData(0, 0, cv.width, 400).data; let s = 0; for (let i = 0; i < d.length; i += 64) s += d[i] + d[i + 1] + d[i + 2]; return s; };
    const v = worldView(); __game.draw(); const a = px(); const keep = C.rays; C.rays = 0; __game.draw(); const b = px(); C.rays = keep; __game.draw();
    go(chIdx('level', 8)); step(5); __game.draw(); const c1 = px(); C.rays = 0; __game.draw(); const c2 = px(); C.rays = keep;
    go(chIdx('level', 9)); step(5); return { cave: a - b, other: c1 - c2 };
  });
  check('razele din tavan: in pestera da, pe alt nivel nu', rays.cave > 0 && rays.other === 0, rays);
  check('portile de piatra exista pe nivel', r.doors >= 2, r.doors);
  const fs = require('fs');
  fs.writeFileSync('pestera_cristal.png', Buffer.from((await page.evaluate(() => __cr)).split(',')[1], 'base64'));
  await page.screenshot({ path: 'pestera.png' });
  console.log(bad.length ? 'NEREUSIT: ' + bad.join(', ') : 'pestera OK');
  await done();
})();
