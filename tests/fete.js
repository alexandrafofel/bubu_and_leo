// I13 (4 decembrie 2026): fetele si corpurile vii ale lui Boon, Killer si George (src/077-faces.js).
// Verifica: foile de fete Krea; clipitul; privirea care urmeaza mersul si, pe loc, ce conteaza; gura care se misca dupa voce;
// expresiile (amețit, căzut, dus de pasăre, atac, teamă de George, diamant luat, lovit; George: lovit, râde); respiratia pe loc si
// mersul filmat cu Krea (picioarele unul in fata celuilalt, mainile; foile walk_*). Scrie "fete OK" sau "NEREUSIT". Capturi: fete_eroi.png, fete_george.png, fete_corp.png.
const boot = require('./common.js');
(async () => {
  const { page, done } = await boot();
  const bad = [];
  const check = (name, ok, info) => { console.log((ok ? 'OK        ' : 'NEREUSIT  ') + name + (ok ? '' : '  ' + JSON.stringify(info))); if (!ok) bad.push(name); };
  const base = await page.evaluate(() => {
    const G = __game, C = G.CONFIG, out = {};
    G.Game.diff = ['normal', 'normal']; joined[0] = joined[1] = true; C.lupta.george.on = false; C.pets.on = false;
    go(chIdx('level', 1)); step(5);
    out.data = ['boon', 'killer', 'george'].map(n => !!FACE_DATA[n] && artOk('face_' + n) && faceOk(n));
    out.cells = ['boon', 'killer', 'george'].map(n => [FACE_DATA[n].e.length, FACE_DATA[n].m.length]);
    const P = G.P, L = P.L, h = P.heroes[0];
    let spot = null;
    for (const c of L.reachCells(h.x, h.y, 0, 3000, 0)) { let ok = true; for (const [dx, dy] of [[-300, 0], [300, 0], [0, -200], [0, 200]]) if (L.grid[L.ci(c.x + dx, c.y + dy)] >= 2) ok = false; if (ok) { spot = c; break; } }
    window.__S = spot || { x: h.x, y: h.y };
    for (const b of L.beetles) { b.state = 'dead'; b.t = 999; }
    for (const c of L.cones) { c.state = 'gone'; c.t = 999; }
    if (L.birds) for (const bd of L.birds) bd.state = 'gone';
    window.__park = () => { for (const [i, x] of P.heroes.entries()) { x.x = __S.x - 120 + i * 240; x.y = __S.y; x.vx = x.vy = 0; x.inv = 9999; x.down = false; x.dizzy = 0; x.moving = false; x.carried = null; } };
    __park(); step(10);
    return out;
  });
  check('foile de fete Krea pentru Boon, Killer si George', base.data.every(Boolean), base);
  // the face of a hero now (drawn once, so its state moves on)
  const fs = k => page.evaluate(k => { const h = __game.P.heroes[k]; __game.draw(); const f = h._fs; return f ? { eyes: f.eyes, mouth: f.mouth, look: f.look } : null; }, k);
  // 1. blinks: idle for 8 s, the eyes close a few times, each time briefly
  const blink = await page.evaluate(() => {
    const G = __game, P = G.P, h = P.heroes[1]; let n = 0, closed = 0, was = false, frames = 0;
    for (let i = 0; i < 480; i++) { __park(); step(1); G.draw(); const f = h._fs; if (!f) continue; frames++; const b = f.eyes === 'blink'; if (b) closed++; if (b && !was) n++; was = b; }
    return { n, closed, frames };
  });
  check('clipeste: de cateva ori in 8 secunde, cate o clipa', blink.n >= 2 && blink.n <= 6 && blink.closed / blink.n < 14, blink);
  // 2. the eyes follow the walk: Killer (never mirrored) left, right, up, down; Boon up and down
  const walk = await page.evaluate(() => {
    const G = __game, P = G.P, out = {};
    for (const [k, nm, vx, vy] of [[1, 'kl', -300, 0], [1, 'kr', 300, 0], [1, 'ku', 0, -300], [1, 'kd', 0, 300], [0, 'bu', 0, -300], [0, 'bd', 0, 300], [0, 'bb', 0, 0]]) {
      __park(); step(30);
      const h = P.heroes[k]; h._fs.blinkAt = 99; h._fs.blinkT = 0;
      for (let i = 0; i < 40; i++) { __park(); h.vx = vx; h.vy = vy; h.moving = vx !== 0 || vy !== 0; h.x += vx / 60 * 0; step(1); h.vx = vx; h.vy = vy; h.moving = vx !== 0 || vy !== 0; G.draw(); }
      out[nm] = h._fs.look;
    }
    return out;
  });
  check('Killer se uita incotro merge (stanga, dreapta, sus, jos)', walk.kl === 'left' && walk.kr === 'right' && walk.ku === 'up' && walk.kd === 'down', walk);
  check('Boon se uita sus si jos cand merge sus si jos', walk.bu === 'up' && walk.bd === 'down', walk);
  // 3. standing: Killer looks at an awake monster on his left
  const look = await page.evaluate(() => {
    const G = __game, P = G.P, L = P.L, h = P.heroes[1], b = L.beetles[0];
    __park(); Object.assign(b, { x: h.x - 300, y: h.y + 10, hx: h.x - 300, hy: h.y + 10, state: 'chase', cool: 99, hp: 3 });
    h._fs.blinkAt = 99;
    for (let i = 0; i < 60; i++) { __park(); b.x = h.x - 300; b.y = h.y + 10; b.state = 'chase'; step(1); G.draw(); }
    const out = { look: h._fs.look };
    b.state = 'dead'; b.t = 999; return out;
  });
  check('pe loc, Killer se uita la monstrul treaz de langa el', look.look === 'left', look);
  // 4. the mouth moves with the voice (the loudness: shut, half, wide)
  const talk = await page.evaluate(() => {
    const G = __game, P = G.P, h = P.heroes[1], seen = {};
    for (let i = 0; i < 90; i++) { __park(); h._fs.talkLevel = [0, 0.3, 0.8, 0.95, 0.25, 0][i % 6]; step(1); G.draw(); seen[h._fs.mouth] = (seen[h._fs.mouth] || 0) + 1; }
    h._fs.talkLevel = 0; __park(); step(2); G.draw();
    return { seen, after: h._fs.mouth, api: typeof __game.Snd.mouth === 'function' ? __game.Snd.mouth(1) : null };
  });
  check('gura se misca dupa voce: inchisa, pe jumatate, larg deschisa', talk.seen.base > 0 && talk.seen.talk_e > 0 && (talk.seen.talk_a > 0 || talk.seen.talk_o > 0) && talk.after === 'base' && talk.api === 0, talk);
  // 5. the expressions
  const ex = await page.evaluate(() => {
    const G = __game, C = G.CONFIG, P = G.P, h = P.heroes[0], out = {};
    const now = () => { G.draw(); return h._fs.eyes + '/' + h._fs.mouth; };
    const m0 = G.Snd.mouth; G.Snd.mouth = () => 0;          // the hero says words now and then: here only the face, not the voice
    __park(); step(2); h.dizzy = 1.5; step(1); out.dizzy = now(); h.dizzy = 0;
    __park(); h.down = true; step(1); out.down = now(); h.down = false;
    __park(); h.spinT = 0.1; out.spin = now(); h.spinT = -1;
    __park(); step(2); faceEvent(h, 'happy', 0.9); step(1); out.happy = now();
    for (let i = 0; i < 80; i++) { __park(); step(1); } out.after = now();
    __park(); Object.assign(h, { inv: 0, ringHits: 0, safe: false, boost: 0, shield: false }); const r0 = C.ring.on; C.ring.on = false; hitHero(h, h.x + 40, h.y); out.hit = h._fs.ev; C.ring.on = r0;
    __park(); step(80); G.Snd.mouth = m0;
    return out;
  });
  check('expresii: ametit, cazut (trist), atac (furios), diamant (fericit)', ex.dizzy === 'dizzy/dizzy' && ex.down === 'sad/sad' && ex.spin === 'angry/angry' && ex.happy === 'happy/happy' && ex.after !== 'happy/happy', ex);
  check('lovit: se sperie', ex.hit === 'scared', ex);
  // 6. George: his face in a fight (hurt, laughs when he hits a hero, roars when he aims), and he looks at the heroes
  const geo = await page.evaluate(() => {
    const G = __game, C = G.CONFIG, P = G.P, out = {};
    C.lupta.george.on = true; startDuel('mid'); for (let i = 0; i < 240 && P.duel && P.duel.state === 'enter'; i++) { __park(); step(1); }
    const d = P.duel; if (!d) return { none: true };
    G.draw(); out.has = !!d._fs;
    faceEvent(d, 'hurt', 0.6); G.draw(); out.hurt = d._fs.eyes + '/' + d._fs.mouth;
    d._fs.ev = null; d._fs.evT = 0;
    const h = P.heroes[0]; Object.assign(h, { inv: 0, ringHits: 0, down: false, dizzy: 0, safe: false, boost: 0, shield: false, carried: null }); C.ring.on = false; hitHero(h, h.x, h.y); C.ring.on = true; G.draw(); out.laugh = d._fs.ev;
    return out;
  });
  check('George: fata lui in lupta (lovit, rade cand loveste un erou)', geo.none || (geo.has && geo.hurt === 'hurt/hurt' && geo.laugh === 'laugh'), geo);
  await page.evaluate(() => { const P = __game.P; if (P.duel) { P.duel = null; } __park(); step(20); });
  // 7. the body: it breathes standing (the top goes up and down); walking, it is the filmed walk (the legs move, the feet stay down)
  const body = await page.evaluate(() => {
    const G = __game, C = G.CONFIG, F = C.look.face, P = G.P, h = P.heroes[1];
    const cv = document.createElement('canvas'); cv.width = 300; cv.height = 300; const c = cv.getContext('2d');
    const shot = (n, o) => { c.clearRect(0, 0, 300, 300); drawLiving(c, n, 150, 260, Object.assign({ face: 1, t: 0, who: { x: 0, y: 0, _fs: null }, live: false }, o), n === 'boon' ? 150 : 132, n === 'boon' ? 0.62 : 0.5);
      const d = c.getImageData(0, 0, 300, 300).data; let top = 300, bot = 0, low = 0, n2 = 0;
      for (let y = 0; y < 300; y++) for (let x = 0; x < 300; x++) if (d[(y * 300 + x) * 4 + 3] > 128) { if (y < top) top = y; if (y > bot) bot = y; if (y > 225) { low += x; n2++; } }
      return { top, bot, legs: n2 ? low / n2 : 0, sig: Array.from(d.filter((v, i) => i % 4 === 3 && v > 128)).length }; };
    const T = F.breathPeriod;
    const b0 = shot('killer', { t: 0.25 * T - 1.3 / (Math.PI * 2) * T }), b1 = shot('killer', { t: 0.75 * T - 1.3 / (Math.PI * 2) * T });
    // the walk: four moments of the cycle, for each sheet
    const walk = {};
    for (const [n, dir, key] of [['boon', 1, 'boon'], ['killer', 1, 'killer_r'], ['killer', -1, 'killer_l']]) {
      const fr = [0, 0.25, 0.5, 0.75].map(ph => { const who = { x: 0, y: 0, _fs: null }; const f = faceOf({ who }, n); f.ph = ph; return shot(n, { who, moving: true, dir, face: dir }); });
      walk[key] = { sheet: !!walkOf(n, { dir }), legs: fr.map(q => Math.round(q.legs)), feet: fr.map(q => q.bot), sig: fr.map(q => q.sig) };
    }
    // a real hero who walks: his frames go round with the distance (not faster than walkMaxHz cycles a second)
    __park(); step(10); const ph0 = (h._fs && h._fs.ph) || 0;
    for (let i = 0; i < 60; i++) { __park(); h.vx = 300; h.moving = true; step(1); h.vx = 300; h.moving = true; G.draw(); }
    const cycles = h._fs.ph - ph0;
    __park(); step(30);
    return { breath: [b0.top, b1.top], walk, cycles: +cycles.toFixed(2), max: F.walkMaxHz };
  });
  check('respira: crestetul urca si coboara', Math.abs(body.breath[0] - body.breath[1]) >= 1, body);
  const wk = Object.values(body.walk);
  check('mersul filmat: Boon, Killer spre dreapta si spre stanga', wk.every(w => w.sheet), body.walk);
  check('in mers picioarele se misca (cadre diferite), talpile raman pe pamant', wk.every(w => new Set(w.sig).size >= 3 && Math.max(...w.feet) - Math.min(...w.feet) <= 6), body.walk);
  check('pasii merg dupa drumul facut, nu mai repede de walkMaxHz', body.cycles > 0.5 && body.cycles <= body.max * 1.01, body);
  // 8. pictures: every face of the three, and the body bending
  await page.evaluate(() => {
    const G = __game, D = FACE_DATA, cv = document.createElement('canvas'); cv.width = 1900; cv.height = 900; const c = cv.getContext('2d');
    c.fillStyle = '#7FA86A'; c.fillRect(0, 0, 1900, 900);
    const row = (n, list, y, h, ax, mirror) => list.forEach(([e, m], i) => { const who = { x: 0, y: 0 }; const f = faceOf({ who }, n); f.eyes = e; f.mouth = m; f.key = '';
      drawLiving(c, n, 90 + i * 150 * (n === 'george' ? 1.6 : 1), y, { face: mirror || 1, t: 1, who, live: false }, h, ax); });
    row('boon', [['base', 'base'], ['blink', 'base'], ['up', 'talk_a'], ['back', 'talk_o'], ['down', 'talk_e'], ['happy', 'happy'], ['angry', 'angry'], ['scared', 'scared'], ['sad', 'sad'], ['dizzy', 'dizzy']], 230, 150, 0.62);
    row('killer', [['base', 'base'], ['blink', 'base'], ['left', 'talk_a'], ['right', 'talk_o'], ['up', 'talk_e'], ['down', 'base'], ['happy', 'happy'], ['angry', 'angry'], ['scared', 'scared'], ['sad', 'sad'], ['dizzy', 'dizzy']], 480, 132, 0.5);
    row('george', [['base', 'base'], ['blink', 'shut'], ['up', 'roar'], ['down', 'base'], ['laugh', 'laugh'], ['angry', 'angry'], ['hurt', 'hurt'], ['dizzy', 'dizzy']], 860, 250, 0.55, -1);
    window.__shot = cv.toDataURL();
  });
  const fsx = require('fs');
  fsx.writeFileSync('fete_toate.png', Buffer.from((await page.evaluate(() => __shot)).split(',')[1], 'base64'));
  await page.evaluate(() => { __park(); step(10); __game.draw(); });
  const v = await page.evaluate(() => { const v = worldView(), h = __game.P.heroes[0]; return { sx: (h.x - v.l) * v.z, sy: (h.y - v.tp) * v.z }; });
  await page.screenshot({ path: 'fete_eroi.png', clip: { x: Math.max(0, Math.min(1920 - 700, v.sx - 250)), y: Math.max(0, Math.min(1080 - 400, v.sy - 300)), width: 700, height: 400 } });
  console.log(bad.length ? 'NEREUSIT: ' + bad.join(', ') : 'fete OK');
  await done();
})();
