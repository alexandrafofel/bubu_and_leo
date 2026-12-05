/* ============================================================
   078-cave-live.js - The living cave (level 10, 4 December 2026)
   The crystals, the mushroom lanterns and the Sun Crystal of the cave move: short loops filmed with Krea from the pictures
   of the level (art/krea/anim_cave_*, made by tools/pestera/cadre.py). Each film starts and ends on the picture itself,
   so it loops without a jump, and each frame is exactly as big as the picture: a frame is drawn where the picture is.
   A wave of light goes through the cave: the crystals to the right flare a little later than those to the left.
   Only drawing: nothing here changes a rule. Settings: CONFIG.look.caveLive.
   ============================================================ */
/* The film of a picture, or null (then the still picture is drawn, as before). */
function liveOf(n) {
  const C = CONFIG.look.caveLive, it = C && C.on && C.items[n];
  return it && artOn() && artOk(it.sheet) ? it : null;
}
/* Where in its loop a thing at x is (0 - 1): the wave of light goes from left to right. */
function livePhase(x, seed) {
  const C = CONFIG.look.caveLive, u = P.time / C.period - x / C.wave + (seed || 0);
  return u - Math.floor(u);
}
/* How bright the film is at phase ph (0 - 1), from the brightness of its frames. */
function liveGlow(it, ph) {
  const g = it.glow; if (!g || !g.length) return 0;
  const u = ph * g.length, i = Math.floor(u) % g.length, f = u - Math.floor(u);
  return g[i] + (g[(i + 1) % g.length] - g[i]) * f;
}
/* One moment of the film of picture n, where drawArt(c, n, x, y, h) would put the picture (bottom middle at x, y).
   Between two frames the next one fades in, so 8 frames a second look smooth. */
function drawLiveArt(c, n, x, y, h, ph, alpha) {
  const it = liveOf(n); if (!it) { if (alpha != null) c.globalAlpha *= alpha; drawArt(c, n, x, y, h, 0.5); return; }
  const im = ART[it.sheet], src = ART[n], s = h / src.naturalHeight, [cw, ch] = it.cell, [px, py] = it.pad || [0, 0];
  const cols = Math.max(1, Math.round(im.naturalWidth / cw)), u = ph * it.n, i = Math.floor(u) % it.n, f = u - Math.floor(u), j = (i + 1) % it.n;
  const dx = x - (src.naturalWidth / 2 + px) * s, dy = y - (src.naturalHeight + py) * s, a0 = c.globalAlpha * (alpha == null ? 1 : alpha);
  c.globalAlpha = a0; c.drawImage(im, (i % cols) * cw, Math.floor(i / cols) * ch, cw, ch, dx, dy, cw * s, ch * s);
  if (f > 0.05) { c.globalAlpha = a0 * f; c.drawImage(im, (j % cols) * cw, Math.floor(j / cols) * ch, cw, ch, dx, dy, cw * s, ch * s); }
  c.globalAlpha = a0 / (alpha == null ? 1 : alpha);
}
/* The crystals of the level (its Krea trees) that have a film, with where they stand. The trees are painted once into
   the ground; their film is drawn over them, in the same place. */
function liveTrees(L) {
  if (L._live) return L._live;
  L._live = [];
  if (!L.pal || !L.pal.tree || !artReady()) return L._live;
  for (const t of L.trees) {                                       // dyn: a tree drawn every frame (it shakes): its film is drawn with it (drawStanding)
    const a = treeArt(t, L.pal), it = liveOf(a.n);
    if (it) { const o = { n: a.n, it, x: t.x, y: t.y + t.R * 1.18, h: a.h, seed: (t.seed % 7) * 0.013, dyn: !!t.dyn }; L._live.push(o); t._live = o; }
  }
  return L._live;
}
function drawCaveLive(c, v) {
  const L = P.L, C = CONFIG.look.caveLive; if (!C || !C.on) return;
  const vw = W / v.z, vh = H / v.z;
  for (const o of liveTrees(L)) {
    if (o.dyn) continue;
    if (o.x + o.h < v.l || o.x - o.h > v.l + vw || o.y - o.h > v.tp + vh || o.y < v.tp) continue;
    const ph = livePhase(o.x, o.seed); drawLiveArt(c, o.n, o.x, o.y, o.h, ph);
    const g = liveGlow(o.it, ph);
    if (g > C.sparkle) {                                         // at its brightest: little white stars on the tips
      const k = (g - C.sparkle) / (1 - C.sparkle);
      for (let s = 0; s < 3; s++) {
        const tw = Math.sin(P.time * 9 + s * 2.1 + o.x * 0.01); if (tw < 0) continue;
        drawStarSpark(c, o.x + (s - 1) * o.h * 0.22, o.y - o.h * (0.55 + 0.15 * ((s * 7) % 3)), 10 + 10 * k, k * tw * 0.9);
      }
    }
  }
}
/* Each crystal lights the cave around it while it flares (collectLights, 08-draw.js). */
function caveLiveLights(L) {
  const C = CONFIG.look.caveLive; if (!C || !C.on) return;
  for (const o of liveTrees(L)) {
    const g = liveGlow(o.it, livePhase(o.x, o.seed)); if (g < 0.12) continue;
    addLight(o.x, o.y - o.h * 0.5, o.h * 1.1, o.it.col || '#E0E8FF', C.light * g, g > 0.6);
  }
  const sun = liveOf('cave_sun');                                 // the Sun Crystal flares like a little sun: a big warm light at its peak
  if (sun) for (const o of L.orbs || []) if (o.kind === 'sun') {
    const g = liveGlow(sun, livePhase(0, o.id * 0.3)); if (g < 0.12) continue;
    addLight(o.x, o.y - (o.carrier ? 112 : 50), 200, sun.col || '#FFE7A0', C.light * g, !o.carrier && g > 0.6);
  }
}
/* Shafts of light from cracks in the roof of the cave: a few long soft beams over the whole screen, that breathe and sway a
   little. One beam is painted once (caveRaySprite); the frame only draws it, added on the world ('lighter'). */
function caveRaySprite() {
  return sprite('cave-ray', 160, 900, c => {
    const g = c.createLinearGradient(0, 0, 160, 0);
    g.addColorStop(0, 'rgba(236,226,255,0)'); g.addColorStop(0.5, 'rgba(236,226,255,1)'); g.addColorStop(1, 'rgba(236,226,255,0)');
    c.fillStyle = g; c.beginPath(); c.moveTo(56, 0); c.lineTo(104, 0); c.lineTo(160, 900); c.lineTo(0, 900); c.closePath(); c.fill();
    const f = c.createLinearGradient(0, 0, 0, 900);                       // strongest at the roof, gone near the floor
    f.addColorStop(0, 'rgba(0,0,0,0)'); f.addColorStop(0.75, 'rgba(0,0,0,0.6)'); f.addColorStop(1, 'rgba(0,0,0,1)');
    c.globalCompositeOperation = 'destination-out'; c.fillStyle = f; c.fillRect(0, 0, 160, 900);
  });
}
function drawCaveRays(c, v) {
  const L = P.L, C = CONFIG.look.caveLive; if (!v || !L.def.dark || !C || !C.on || !(C.rays > 0)) return;
  const sp = caveRaySprite(), t = P.time;
  c.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 4; i++) {
    const wx = (i + 0.5) * L.W / 4 + Math.sin(i * 2.3) * 220, x = (wx - v.l) * v.z * 0.6 + W * 0.2 * i / 3;        // they move slower than the world: far above
    if (x < -500 || x > W + 300) continue;
    c.globalAlpha = C.rays * (0.6 + 0.4 * Math.sin(t * 0.7 + i * 1.9));
    c.save(); c.translate(x, -40); c.rotate(-0.32 + Math.sin(t * 0.25 + i) * 0.03); c.drawImage(sp, -120 - i * 20, 0, 240 + i * 40, 1250); c.restore();
  }
  c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
}
/* A tree drawn every frame (the crystals with snails shake when hit): its film, in the transform of drawStanding. */
function drawLiveTree(c, r) {
  const o = r._live; if (!o || !CONFIG.look.caveLive.on) return;
  drawLiveArt(c, o.n, 0, r.R * 0.08, o.h, livePhase(o.x, o.seed));
}
