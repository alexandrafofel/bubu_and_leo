// Lola si Caine pe nivelul 1, iarna (11 decembrie 2026): "animalele in level 1 nu sunt proactive". Eroii merg incet pe drum un minut
// (invincibili, nu lovesc); se numara cati monstri bat animalele si cat de repede pornesc dupa un monstru care vine aproape.
// Cere: iarna cel putin 4 monstri batuti pe minut si pornire in mai putin de 1.5 s (fara iarna: ~6 si ~0.4 s; inainte iarna: 2 atacuri).
const boot = require('./common.js');
(async () => {
  const { page, done } = await boot();
  let bad = 0;
  for (const winter of [true]) {
    const r = await page.evaluate(winter => {
      const G = __game, C = G.CONFIG; C.pets.lola.slow.on = false; C.winter.on = winter; C.lupta.george.minT = 9999; G.Game.diff = ['normal', 'normal']; joined[0] = joined[1] = true;
      try { localStorage.removeItem(C.saveKey); } catch (e) {} Save.load();
      go(chIdx('level', 0)); step(5); const P = G.P, L = P.L;
      for (const g of P.xmas.gifts) openGift(g); step(90);
      const H = P.heroes; H[0].inv = H[1].inv = 9999; window.__pk = 0; if (!window.__pkW) { const o = petKill; window.petKill = (e, q) => { const r = o(e, q); if (r) window.__pk++; return r; }; window.__pkW = 1; }
      let react = [], since = new Map();
      let attacks = 0, kills = 0, near = 0, nearF = 0, prev = new Set(), wasA = {};
      const path = L.path; let pi = 0;
      for (let f = 0; f < 60 * 60; f++) {
        // heroes walk slowly along the path, stopping now and then
        const q = path[Math.min(pi, path.length - 1)], h = H[0], dx = q[0] - h.x, dy = q[1] - h.y, m = Math.hypot(dx, dy);
        if (m < 60) pi += 3;
        const go_ = (f % 300) < 200;
        inp[0] = go_ ? { x: dx / (m || 1) * 0.5, y: dy / (m || 1) * 0.5 } : { x: 0, y: 0 };
        const d1x = h.x - 80 - H[1].x, d1y = h.y + 60 - H[1].y, m1 = Math.hypot(d1x, d1y); inp[1] = m1 > 40 ? { x: d1x / m1 * 0.6, y: d1y / m1 * 0.6 } : { x: 0, y: 0 };
        H[0].inv = H[1].inv = 9999;
        const dead0 = L.beetles.filter(b => b.state === 'dead').length;
        step(1);
        for (const p of P.pets) { const a = p.state !== 'follow' && p.state !== 'pop'; if (a && !wasA[p.kind]) attacks++; wasA[p.kind] = a; }
        for (const b of L.beetles) { const inR = b.state !== 'dead' && H.some(hh => Math.hypot(b.x - hh.x, b.y - hh.y) < 300); if (inR && !since.has(b)) since.set(b, f); if (!inR && since.has(b)) since.delete(b); if (P.pets.some(p => p.target === b) && since.has(b) && since.get(b) >= 0) { react.push((f - since.get(b)) / 60); since.set(b, -1); } }
        if (f % 30 === 0) { const alive = L.beetles.filter(b => b.state !== 'dead'); const n = alive.filter(b => H.some(hh => Math.hypot(b.x - hh.x, b.y - hh.y) < 325)).length; near += n; nearF++; }
      }
      kills = P.petKills || 0;
      return { winter, kills: window.__pk, react: react.length ? +(react.reduce((a, b) => a + b, 0) / react.length).toFixed(2) : null, attacks, nearAvg: +(near / nearF).toFixed(2), clouds: P.clouds.length, pathDone: pi + '/' + path.length, dead: L.beetles.filter(b => b.state === 'dead').length, total: L.beetles.length };
    }, winter);
    console.log(JSON.stringify(r));
    const ok = r.kills >= 4 && r.react != null && r.react < 1.5;
    console.log((ok ? 'OK        ' : 'NEREUSIT  ') + 'iarna: Lola si Caine bat monstrii (' + r.kills + ' pe minut, pornesc in ' + r.react + ' s)'); if (!ok) bad++;
  }
  console.log(bad ? 'NEREUSIT' : 'animale-iarna OK');
  await done();
})();
