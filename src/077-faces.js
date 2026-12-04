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
   The body: the picture is drawn in horizontal strips (drawLiving). The chest breathes (the strips above it go up and down with it),
   the body leans into the walk, the head is on a spring: it stays behind when the body starts or stops, then catches up; the neck
   sways a little while standing. Everything is on the character's own object (o.who._fs), so two Georges never share a face. */

const FACE_NAMES = ['boon', 'killer', 'george'];
const faceOk = n => !!(CONFIG.look.face && CONFIG.look.face.on && typeof FACE_DATA !== 'undefined' && FACE_DATA[n] && artOk('face_' + n));
const _faceLoose = {};                       // pictures with nobody behind them (a menu, a card): one state per name
function faceOf(o, n) {
  const w = o.who || (_faceLoose[n] = _faceLoose[n] || {});
  return w._fs || (w._fs = { n, t: null, blinkAt: 1 + Math.random() * 2, blinkT: 0, look: 'base', want: 'base', wantT: 0, lookT: 9,
    glanceAt: 2 + Math.random() * 2, glance: null, glanceT: 0, ev: null, evT: 0, chompAt: 2 + Math.random() * 3, chompT: 0,
    hx: 0, hv: 0, hy: 0, hvy: 0, lvx: 0, lvy: 0, lx: null, ly: null, vx: 0, vy: 0, key: '', cv: null, eyes: 'base', mouth: 'base' });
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
const smooth01 = (a, b, x) => { const u = clamp((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
/* A character as a living Krea picture (instead of drawArtChar): face, breath, lean, a head on a spring.
   The same options as drawArtChar, plus (all optional): who (the object it belongs to), talk (the hero whose voice it is),
   lookAt (a thing with x, y), expr (an expression), live (true when it is the real one, not a trail ghost), roar (George). */
function drawLiving(c, n, x, y, o, h, ax) {
  const F = CONFIG.look.face, im = ART[n], s = o.scale || 1, f = o.face || 1, t = o.t || 0, fs = faceOf(o, n);
  const live = o.live !== false;
  let dt = 0;
  if (live) {
    dt = fs.t == null ? 0 : clamp(t - fs.t, 0, 0.1); fs.t = t;
    const w = o.who;
    if (w && w.x != null && dt > 0) {                  // how fast it goes, and how fast that changes (for the spring of the head)
      let vx = w.vx != null ? w.vx : (fs.lx == null ? 0 : (w.x - fs.lx) / dt), vy = w.vy != null ? w.vy : (fs.ly == null ? 0 : (w.y - fs.ly) / dt);
      if (Math.abs(vx) > 3000 || Math.abs(vy) > 3000) vx = vy = 0;      // jumped (a new level, a teleport): no whiplash
      fs.ax = (vx - fs.vx) / dt; fs.ay = (vy - fs.vy) / dt; fs.vx += (vx - fs.vx) * Math.min(1, dt * 14); fs.vy += (vy - fs.vy) * Math.min(1, dt * 14);
      fs.lx = w.x; fs.ly = w.y;
    }
    else fs.ax = fs.ay = 0;
    // where it looks, on the picture as drawn (the picture is mirrored by f)
    let gx = 0, gy = 0;
    const sp = Math.hypot(fs.vx, fs.vy);
    if (o.moving && sp > 40) { gx = fs.vx / sp; gy = fs.vy / sp; }
    else if (o.lookAt && w) { const dx = o.lookAt.x - w.x, dy = (o.lookAt.y - w.y) * 1.3, d = Math.hypot(dx, dy); if (d > 30) { gx = dx / d; gy = dy / d; } }
    gx *= f * (o.mirror || 1);
    if (faceOk(n)) faceStep(fs, n, o, dt, gx, gy, o.moving && sp > 40);
    // the head on its spring: pushed back by the acceleration, pulled to its place
    if (dt > 0) {
      const ka = clamp(-(fs.ax || 0) * F.headLag, -22, 22), kay = clamp(-(fs.ay || 0) * F.headLag * 0.5, -12, 12);
      fs.hv += (F.headK * (ka - fs.hx) - F.headD * fs.hv) * dt; fs.hx += fs.hv * dt;
      fs.hvy += (F.headK * (kay - fs.hy) - F.headD * fs.hvy) * dt; fs.hy += fs.hvy * dt;
    }
  }
  const cv = faceOk(n) ? faceCanvas(fs, n) : im;
  // the moves of drawArtChar (hop, tilt, squash), without its old breathing
  const step = o.moving ? Math.sin(o.walk || 0) : 0, hop = o.moving ? Math.abs(step) * 7 : 0, sq = o.squash || 0;
  const tilt = (o.moving ? step * 0.05 : 0) + (o.dizzy ? Math.sin(t * 7) * 0.12 : 0) + (o.run ? 0.06 : 0) + (o.kick > 0 ? -0.12 * o.kick : 0);
  const iw = cv.width, ih = cv.height, w = h * iw / ih, a = ax == null ? 0.5 : ax;
  c.save(); c.translate(x, y - (o.z || 0) * s); c.scale(s * f, s);
  c.translate(0, -hop); c.rotate(tilt); c.scale(1 + sq, 1 - sq);
  if (!F.body) { c.drawImage(cv, -a * w, -h, w, h); c.restore(); return; }
  // the strips: from the feet up, each one placed on top of the one below. Each strip is sheared so that its bottom edge sits
  // exactly on the top edge of the one below: the body bends smoothly, without steps. The head rising (hy) stretches the strips
  // of the neck a little, so nothing comes apart.
  const N = F.strips, hf = F.headFrom[n] || 0.6, ch = F.chest[n] || [0.3, 0.6];
  const br = F.breathAmp * (0.5 + 0.5 * Math.sin(t * TAU / F.breathPeriod + (n === 'killer' ? 1.3 : 0))) * (o.moving ? F.breathMove : 1);
  const fm = f * (o.mirror || 1);                                                // local x is mirrored by f (and by a mirror outside, o.mirror)
  const lean = F.lean * h * clamp(fs.vx / 420, -1, 1) * fm;                      // into the walk
  const sway = (F.sway[n] || 0) * h * (o.moving ? 0.3 : 1) * Math.sin(t * 1.25 + (n === 'george' ? 2 : 0));
  const hx = fs.hx * fm, hy = fs.hy;
  const headAt = v => smooth01(hf - 0.12, hf + 0.18, v), dxAt = v => lean * Math.pow(v, 1.6) + (hx + sway) * headAt(v);
  let yb = 0;
  for (let i = N - 1; i >= 0; i--) {
    const v0 = 1 - (i + 1) / N, v1 = 1 - i / N, vm = (v0 + v1) / 2;
    const bell = vm > ch[0] && vm < ch[1] ? Math.sin((vm - ch[0]) / (ch[1] - ch[0]) * Math.PI) : 0;
    const dh = Math.max(0.5, h / N * (1 + br * bell) - hy * (headAt(v1) - headAt(v0)));
    const d0 = dxAt(v0), d1 = dxAt(v1);
    const sy = i * ih / N, shh = ih / N, ov = i < N - 1 ? Math.min(1, ih - sy - shh) : 0;      // 1 px more below, over the strip under it: no seam
    c.save(); c.translate(d0, yb); c.transform(1, 0, -(d1 - d0) / dh, 1, 0, 0);
    c.drawImage(cv, 0, sy, iw, shh + ov, -a * w, -dh, w, dh * (shh + ov) / shh);
    c.restore();
    yb -= dh;
  }
  c.restore();
}
