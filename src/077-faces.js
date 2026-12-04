/* ==========================================================================
   I13 (4 December 2026): FACES AND LIVING BODIES for Boon, Killer and George
   ==========================================================================
   docs/05-pictura.md ("Fete si corpuri vii") and docs/10-gameplay.md. Tuned in CONFIG.look.face.

   The faces: for each character, Krea painted the same picture with only the face changed (tools/expresii/). The changed part
   is cut into two zones that never touch, the eyes and the mouth (FACE_DATA, src/0165-fete-data.js; art/krea/face_<name>.png:
   row 1 the eye cells, row 2 the mouth cells). A character's picture of the moment = its picture + one eye cell + one mouth cell,
   pasted once into a canvas of its own whenever the pair changes (faceCanvas). So any eyes go with any mouth:
   - the eyes blink; they jump (as real eyes do) to look where the character walks, or, standing, at what matters (a monster,
     George, the friend), and now and then they glance around;
   - the mouth moves with the voice: the loudness of the clip that is playing, 40 times a second (Snd.mouth);
   - an expression (happy, angry, scared, sad, dizzy; George: laugh, angry, hurt, dizzy) takes both, from what happens.
   The body: standing, the picture is drawn in horizontal strips and the chest breathes (the strips above it go up and down with it).
   Walking, it is a frame of a walk filmed with Krea (tools/expresii/mers.py, CONFIG.look.face.walk): legs one in front of the
   other, arms swinging; then the face is the one of the film. (A first try bent the whole picture while walking: it looked like a
   sheet of paper in the wind, 4 December 2026.) Everything is on the character's own object (o.who._fs), so two Georges never
   share a face. */

const FACE_NAMES = ['boon', 'killer', 'george'];
const faceOk = n => !!(CONFIG.look.face && CONFIG.look.face.on && typeof FACE_DATA !== 'undefined' && FACE_DATA[n] && artOk('face_' + n));
const _faceLoose = {};                       // pictures with nobody behind them (a menu, a card): one state per name
function faceOf(o, n) {
  const w = o.who || (_faceLoose[n] = _faceLoose[n] || {});
  return w._fs || (w._fs = { n, t: null, blinkAt: 1 + Math.random() * 2, blinkT: 0, look: 'base', want: 'base', wantT: 0, lookT: 9,
    glanceAt: 2 + Math.random() * 2, glance: null, glanceT: 0, ev: null, evT: 0, chompAt: 2 + Math.random() * 3, chompT: 0,
    lx: null, ly: null, vx: 0, vy: 0, key: '', cv: null, eyes: 'base', mouth: 'base' });
}
/* Something happened to a character: a face for a while (happy, scared, laugh, hurt...). who = the hero, the duel, the boss. */
function faceEvent(who, name, dur) {
  if (!who) return;
  const fs = who._fs || faceOf({ who }, who.k != null ? FACE_NAMES[who.k] : 'george');
  fs.ev = name; fs.evT = dur;
}
/* A hero's expression from what he is doing now (null = none: then events, blinks and looks decide). */
function heroExpr(h) {
  const F = CONFIG.look.face;
  if (h.down) return 'sad';                          // waiting for the friend (he is dizzy too, but sad says it better)
  if (h.dizzy > 0) return 'dizzy';
  if (h.carried) return 'scared';
  if (P.done || (P.boss && P.boss.state === 'won')) return 'happy';
  if (h.spinT >= 0 || h.charging || h.kickT > 0) return 'angry';
  const g = P.duel && P.duel.x != null ? P.duel : null;
  if (g && dist(h.x, h.y, g.x, g.y) < F.scaredNear) return 'scared';
  return null;
}
/* Where a hero looks when he stands still: an awake monster near him, George, or else his friend. */
function heroLookAt(h) {
  const F = CONFIG.look.face, L = P.L; let best = null, bd = F.lookFar;
  if (P.duel && P.duel.x != null) { const d = dist(h.x, h.y, P.duel.x, P.duel.y); if (d < bd) { bd = d; best = P.duel; } }
  if (L && L.beetles) for (const b of L.beetles) {
    if (b.state !== 'chase' && b.state !== 'wake') continue;
    const d = dist(h.x, h.y, b.x, b.y); if (d < bd) { bd = d; best = b; }
  }
  if (best) return best;
  const f = P.heroes[1 - h.k]; return f && isJoined(f.k) ? f : null;
}
/* George looks at the nearer hero. */
function georgeLookAt(g) { let best = null, bd = 1e9; for (const h of P.heroes) { if (!isJoined(h.k)) continue; const d = dist(h.x, h.y, g.x, g.y); if (d < bd) { bd = d; best = h; } } return best; }
/* The face of this moment: updates blinks, looks, events, then picks the eye cell and the mouth cell. dt = game seconds since the
   last time it was drawn (0 if drawn twice in a frame). gx, gy = where the character looks, on the picture as it is drawn. */
function faceStep(fs, n, o, dt, gx, gy, moving) {
  const F = CONFIG.look.face, D = FACE_DATA[n], LK = F.looks[n] || {};
  if (fs.evT > 0 && (fs.evT -= dt) <= 0) fs.ev = null;
  // blinking
  if (fs.blinkT > 0) fs.blinkT -= dt;
  else if ((fs.blinkAt -= dt) <= 0) {
    fs.blinkT = F.blinkTime;
    fs.blinkAt = Math.random() < F.double ? F.blinkTime + 0.12 : F.blink[0] + Math.random() * (F.blink[1] - F.blink[0]);
  }
  // where the eyes want to go: the strongest of the four directions, if it clearly wins
  let want = 'base';
  const m = Math.hypot(gx, gy);
  if (m > 0.05) {
    const ax = Math.abs(gx) / m, ay = Math.abs(gy) / m;
    const dir = ax >= ay ? (gx < 0 ? 'left' : 'right') : (gy < 0 ? 'up' : 'down'), str = Math.max(ax, ay);
    if (str > F.lookDead && LK[dir]) want = LK[dir];
  }
  else if (!moving) {                                  // nothing to look at: a glance now and then
    if (fs.glanceT > 0) { fs.glanceT -= dt; want = fs.glance || 'base'; }
    else if ((fs.glanceAt -= dt) <= 0) {
      const opts = Object.values(LK).filter(Boolean); fs.glance = opts.length ? opts[Math.random() * opts.length | 0] : null;
      fs.glanceT = F.lookAroundTime; fs.glanceAt = F.lookAround[0] + Math.random() * (F.lookAround[1] - F.lookAround[0]);
    }
  }
  if (want !== fs.want) { fs.want = want; fs.wantT = 0; } else fs.wantT += dt;
  fs.lookT += dt;
  if (fs.look !== fs.want && fs.wantT >= F.lookHold && fs.lookT >= F.lookMin) { fs.look = fs.want; fs.lookT = 0; }
  // the expression: what the character is doing, else what just happened
  const ex = o.expr || fs.ev || null;
  let eyes = ex && D.e.includes(ex) ? ex : fs.look, mouth = ex && D.m.includes(ex) ? ex : 'base';
  if (fs.blinkT > 0 && !(ex && D.e.includes(ex))) eyes = 'blink';
  // talking: the loudness of the voice opens the mouth
  const v = Math.max(o.talk != null ? Snd.mouth(o.talk) : 0, fs.talkLevel || 0);      // talkLevel: set by tests
  if (v > F.talkClosed) mouth = v < F.talkHalf ? 'talk_e' : ((fs.t * 7 | 0) % 3 === 0 && D.m.includes('talk_o') ? 'talk_o' : 'talk_a');
  if (n === 'george' && o.roar) mouth = 'roar';         // George: roars when he aims, chomps his jaws now and then
  else if (n === 'george' && !ex) {
    if (fs.chompT > 0) { fs.chompT -= dt; mouth = 'shut'; }
    else if ((fs.chompAt -= dt) <= 0) { fs.chompT = 0.28; fs.chompAt = 2.2 + Math.random() * 3; }
  }
  if (!D.e.includes(eyes)) eyes = 'base';
  if (!D.m.includes(mouth)) mouth = 'base';
  fs.eyes = eyes; fs.mouth = mouth;
}
/* The picture with this moment's eyes and mouth, painted again only when they change. */
function faceCanvas(fs, n) {
  const im = ART[n], D = FACE_DATA[n], key = fs.eyes + '|' + fs.mouth;
  if (!fs.cv) fs.cv = makeCanvas(im.naturalWidth, im.naturalHeight);
  if (fs.key === key) return fs.cv;
  const c = fs.cv.getContext('2d'), sh = ART['face_' + n], [ex, ey, ew, eh] = D.eyes, [mx, my, mw, mh] = D.mouth;
  const ei = D.e.indexOf(fs.eyes), mi = D.m.indexOf(fs.mouth);
  c.clearRect(0, 0, fs.cv.width, fs.cv.height); c.drawImage(im, 0, 0);
  c.drawImage(sh, ei * ew, 0, ew, eh, ex, ey, ew, eh);
  c.drawImage(sh, mi * mw, eh, mw, mh, mx, my, mw, mh);
  fs.key = key;
  return fs.cv;
}
/* A character as a living Krea picture (instead of drawArtChar): the face, the breath, the filmed walk.
   The same options as drawArtChar, plus (all optional): who (the object it belongs to), talk (the hero whose voice it is),
   lookAt (a thing with x, y), expr (an expression), live (true when it is the real one, not a trail ghost), roar (George). */
function drawLiving(c, n, x, y, o, h, ax) {
  const F = CONFIG.look.face, im = ART[n], s = o.scale || 1, f = o.face || 1, t = o.t || 0, fs = faceOf(o, n);
  const live = o.live !== false;
  let dt = 0;
  if (live) {
    dt = fs.t == null ? 0 : clamp(t - fs.t, 0, 0.1); fs.t = t;
    const w = o.who;
    if (w && w.x != null && dt > 0) {                  // how fast it goes (where it looks)
      let vx = w.vx != null ? w.vx : (fs.lx == null ? 0 : (w.x - fs.lx) / dt), vy = w.vy != null ? w.vy : (fs.ly == null ? 0 : (w.y - fs.ly) / dt);
      if (Math.abs(vx) > 3000 || Math.abs(vy) > 3000) vx = vy = 0;      // jumped (a new level, a teleport): no whiplash
      fs.vx += (vx - fs.vx) * Math.min(1, dt * 14); fs.vy += (vy - fs.vy) * Math.min(1, dt * 14);
      if (o.moving) { const W = walkOf(n, o), sp = Math.hypot(vx, vy) / ((W ? W.stride : 120) * (o.scale || 1));      // cycles a second: the filmed steps follow
        fs.ph = (fs.ph || 0) + Math.min(sp, F.walkMaxHz) * dt; }                                                       // the distance walked (no sliding feet)
      fs.lx = w.x; fs.ly = w.y;
    }
    // where it looks, on the picture as drawn (the picture is mirrored by f)
    let gx = 0, gy = 0;
    const sp = Math.hypot(fs.vx, fs.vy);
    if (o.moving && sp > 40) { gx = fs.vx / sp; gy = fs.vy / sp; }
    else if (o.lookAt && w) { const dx = o.lookAt.x - w.x, dy = (o.lookAt.y - w.y) * 1.3, d = Math.hypot(dx, dy); if (d > 30) { gx = dx / d; gy = dy / d; } }
    gx *= f * (o.mirror || 1);
    if (faceOk(n)) faceStep(fs, n, o, dt, gx, gy, o.moving && sp > 40);
  }
  // walking: a frame of the walk filmed with Krea (legs one in front of the other, arms swinging, the face of the film)
  const WK = walkOf(n, o);
  if (o.moving && WK) return drawWalkFrame(c, WK, n, x, y, o, h, f, s, fs, ax);
  const cv = faceOk(n) ? faceCanvas(fs, n) : im;
  // standing: the moves of drawArtChar (tilt when dizzy or kicking, squash), and the chest that breathes
  const sq = o.squash || 0, tilt = (o.dizzy ? Math.sin(t * 7) * 0.12 : 0) + (o.kick > 0 ? -0.12 * o.kick : 0);
  const iw = cv.width, ih = cv.height, w = h * iw / ih, a = ax == null ? 0.5 : ax;
  c.save(); c.translate(x, y - (o.z || 0) * s); c.scale(s * f, s);
  c.rotate(tilt); c.scale(1 + sq, 1 - sq);
  if (!F.body) { c.drawImage(cv, -a * w, -h, w, h); c.restore(); return; }
  // the strips, from the feet up, each one on top of the one below: the ones of the chest are a little taller when it breathes in,
  // so the shoulders and the head go up and down with the breath. Nothing bends.
  const N = F.strips, ch = F.chest[n] || [0.3, 0.6];
  const br = F.breathAmp * (0.5 + 0.5 * Math.sin(t * TAU / F.breathPeriod + (n === 'killer' ? 1.3 : 0)));
  let yb = 0;
  for (let i = N - 1; i >= 0; i--) {
    const vm = 1 - (i + 0.5) / N, bell = vm > ch[0] && vm < ch[1] ? Math.sin((vm - ch[0]) / (ch[1] - ch[0]) * Math.PI) : 0;
    const dh = h / N * (1 + br * bell), sy = i * ih / N, shh = ih / N, ov = i < N - 1 ? Math.min(1, ih - sy - shh) : 0;      // 1 px more below: no seam
    c.drawImage(cv, 0, sy, iw, shh + ov, -a * w, yb - dh, w, dh * (shh + ov) / shh);
    yb -= dh;
  }
  c.restore();
}
/* The walk sheet of a character, if there is one (Killer: one for each way, he is never mirrored). */
function walkOf(n, o) {
  const F = CONFIG.look.face, key = n === 'killer' ? ((o.dir || 1) < 0 ? 'killer_l' : 'killer_r') : n, W = F.walk && F.walk[key];
  return W && W.sheet && artOn() && artOk(W.sheet) ? W : null;
}
/* One frame of the filmed walk. The cycle follows the distance walked (one whole cycle, two steps, every W.stride world units:
   the feet do not slide; never more than walkMaxHz cycles a second); without it (a ghost of the run), the phase of the steps (o.walk). The feet stay on (x, y).
   The frames are at the scale of the game picture: its height h is ART[n].naturalHeight pixels. */
function drawWalkFrame(c, W, n, x, y, o, h, f, s, fs, ax) {
  const F = CONFIG.look.face, im = ART[W.sheet], [cw, chh] = W.cell, sc = h / ART[n].naturalHeight;
  const ph = fs && fs.ph != null && (o.live !== false || o.walk == null) ? fs.ph : (o.walk || 0) / (F.walkPer || TAU);      // a ghost of the run has its own o.walk
  const i = Math.floor(((ph % 1) + 1) % 1 * W.n) % W.n, sq = o.squash || 0;
  c.save(); c.translate(x, y - (o.z || 0) * s); c.scale(s * (n === 'killer' ? 1 : f), s);
  if (o.run) c.rotate(0.05); c.scale(1 + sq, 1 - sq);
  if (W.tail && artOk(n + '_tail')) {           // George: in the films his long tail hides behind him; the one of his picture, behind, swinging
    const tm = ART[n + '_tail'], P0 = ART[n], tx = (-(ax == null ? 0.5 : ax) * P0.naturalWidth + W.tail[0]) * sc, ty = (-P0.naturalHeight + W.tail[1]) * sc;
    const px = tx + 6 * sc, py = ty + tm.naturalHeight * 0.8 * sc, sw = Math.sin(ph * TAU * 2) * 0.06;
    c.save(); c.translate(px, py); c.rotate(sw); c.drawImage(tm, -6 * sc, -tm.naturalHeight * 0.8 * sc, tm.naturalWidth * sc, tm.naturalHeight * sc); c.restore();
  }
  c.drawImage(im, i * cw, 0, cw, chh, (-cw / 2 + (W.cx || 0)) * sc, -(chh - W.floor) * sc, cw * sc, chh * sc);
  c.restore();
}
