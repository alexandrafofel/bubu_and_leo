/* ==========================================================================
   THE 3D WORLD (Three.js), steps 1 and 2 of docs/29-plan-3d.md
   A WebGL canvas lies under the 2D canvas. With "Lume 3D" on (Opt.view3d), on the levels made for it
   (CONFIG.look.view3dLevels), the world is drawn here in four layers:
     1. the ground: the painted level without the things that stand up (L.ground3d), on low hills, lit by the sun,
        with real shadows;
     2. what lies on the ground (drawWorldFlat: eggs, stars, guides, rings), painted each frame into a layer over it;
     3. what stands up: the Krea trees, rocks, bushes and torches of the level (L.stand3d) as upright pictures, and
        the heroes, monsters, Lola, Câine, the Christmas tree (drawStanding) painted each frame into upright pictures.
        All of them cast real shadows;
     4. the paper and the vignette (L.overlay), multiplied over everything.
   The 2D canvas, cleared to transparent, keeps what flies over the world (drawWorldTop), the hints, the word balloons
   and the band at the top. The rules of the game do not know about any of this: this file only reads P and the camera.
   World x stays x, world y becomes the depth (3D z), up is 3D y. The camera is orthographic and looks down at
   CONFIG.look.view3dTilt degrees, sized so that a point on the ground lands on the same screen place as in 2D
   (worldView). Seen from that camera, a height h looks h / tan(tilt) tall next to the ground: an upright picture is made
   tan(tilt) times taller, so on the screen it looks exactly as in 2D.
   ========================================================================== */
const View3D = { paintMs: 0, ok: null, cv: null, r: null, scene: null, cam: null, sun: null, L: null, ground: null, stand: [], pools: {}, flat: null, over: null, art: {}, cw: 0, ch: 0, res: 1, ca: 1, sa: 1 };

/* The levels drawn in 3D so far. The others stay 2D even with "Lume 3D" on, until their step (docs/29-plan-3d.md). */
function view3dLevel(L) { return !!(L && L.def && CONFIG.look.view3dLevels.includes(L.def.key)); }
/* Is the 3D world drawn this frame? Only while playing a 3D level, with the option on and WebGL working. */
function view3dOn() { return !!Opt.view3d && Game.state === 'play' && !!P && view3dLevel(P.L) && init3D(); }

/* The WebGL canvas, made once, the first time it is needed. Without WebGL the game stays in 2D (ok = false). */
function init3D() {
  if (View3D.ok !== null) return View3D.ok;
  try {
    const K = CONFIG.look, cv = document.createElement('canvas'); cv.id = 'world3d';
    canvas.parentNode.insertBefore(cv, canvas);                 // before #game in the page: under it on the screen
    const r = new THREE.WebGLRenderer({ canvas: cv, antialias: !!K.view3dAA, powerPreference: 'high-performance' });
    r.outputColorSpace = THREE.SRGBColorSpace;
    r.shadowMap.enabled = !!K.view3dShadows; r.shadowMap.type = THREE.PCFShadowMap;      // PCF with a radius: soft edges, cheaper than PCFSoft
    const scene = new THREE.Scene(), cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 1, 20000);
    scene.add(cam);                                             // the layers that lie over the whole screen ride with the camera
    scene.add(new THREE.HemisphereLight(0xFFF8F0, 0x9A7AA6, K.view3dSky));        // warm light from the sky, violet from below: no gray, no black (rule 4)
    const sun = new THREE.DirectionalLight(0xFFF2DE, K.view3dSunLight);
    sun.castShadow = !!K.view3dShadows; sun.shadow.mapSize.set(K.view3dShadowMap, K.view3dShadowMap);
    sun.shadow.intensity = K.view3dShadowStrength; sun.shadow.bias = -0.0004; sun.shadow.radius = 3;
    scene.add(sun); scene.add(sun.target);
    const a = K.view3dTilt * Math.PI / 180;
    Object.assign(View3D, { ok: true, cv, r, scene, cam, sun, ca: Math.cos(a), sa: Math.sin(a) });
  } catch (e) { console.warn('3D off:', e.message); View3D.ok = false; }
  return View3D.ok;
}

/* The 3D canvas has the same size and place as the 2D one. */
function size3D() {
  const s = View3D.cv.style, w = canvas.style.width, h = canvas.style.height;
  if (s.width !== w || s.height !== h) { s.width = w; s.height = h; }
  if (View3D.cw !== canvas.width || View3D.ch !== canvas.height) { View3D.cw = canvas.width; View3D.ch = canvas.height; View3D.r.setSize(canvas.width, canvas.height, false); }
}

/* A texture from a canvas or a picture, in the colors it was painted in. */
function tex3D(src, mips) {
  const t = src instanceof HTMLCanvasElement ? new THREE.CanvasTexture(src) : new THREE.Texture(src);
  t.colorSpace = THREE.SRGBColorSpace; t.generateMipmaps = mips !== false; t.minFilter = mips !== false ? THREE.LinearMipmapLinearFilter : THREE.LinearFilter;
  t.anisotropy = View3D.r.capabilities.getMaxAnisotropy(); t.needsUpdate = true; return t;
}
/* The shadow of an upright picture follows its shape, not its rectangle. */
function depth3D(map) { return new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map, alphaTest: 0.5 }); }
/* An upright picture: its foot is at its origin, it is w wide and looks up + down tall on the screen ((up + down) * tan(tilt) in the world). */
function upright3D(w, up, down) {
  const k = View3D.sa / View3D.ca, g = new THREE.PlaneGeometry(w, (up + down) * k); g.translate(0, (up - down) / 2 * k, 0); return g;
}
/* One material per Krea picture, and its faded twin: a hero (or a monster, Lola, Câine) behind it is drawn over it, as in 2D. */
function artMat3D(n) {
  let m = View3D.art[n]; if (m) return m;
  const map = tex3D(ART[n]);
  m = View3D.art[n] = { map, mat: new THREE.MeshBasicMaterial({ map, transparent: true, alphaTest: 0.02 }), fade: new THREE.MeshBasicMaterial({ map, transparent: true, alphaTest: 0.02, opacity: CONFIG.look.view3dFade, depthWrite: false }), depth: depth3D(map) };
  return m;
}
/* A full-screen layer that rides with the camera (the flat things, the paper). */
function screenQuad3D(map, order, multiply) {
  const m = new THREE.MeshBasicMaterial({ map, transparent: true, depthTest: false, depthWrite: false });
  if (multiply) { m.blending = THREE.MultiplyBlending; m.premultipliedAlpha = true; }
  const q = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), m); q.position.z = -100; q.renderOrder = order; q.frustumCulled = false;
  View3D.cam.add(q); return q;
}

/* A new level: the ground, the things that stand up, empty pools for the painted ones. */
function build3D(L) {
  const V = View3D, K = CONFIG.look;
  if (V.ground) { V.scene.remove(V.ground); V.ground.geometry.dispose(); V.ground.material.map.dispose(); V.ground.material.dispose(); }
  for (const m of V.stand) { V.scene.remove(m); m.geometry.dispose(); }
  for (const key in V.pools) for (const e of V.pools[key]) { V.scene.remove(e.mesh); e.mesh.geometry.dispose(); e.tex.dispose(); e.mesh.material.dispose(); e.mesh.customDepthMaterial.dispose(); }
  if (V.over) { V.cam.remove(V.over); V.over.material.map.dispose(); V.over.material.dispose(); V.over = null; }
  V.stand = []; V.pools = {}; V.L = L;
  V.res = clamp(Math.round(renderScale * (P.cam.zoom || 1) * 4) / 4, 0.5, 1.5);      // pixels per world unit of the painted pictures: as sharp as the screen
  // the ground: the painted level on low hills (only up, so the feet of what stands are never above it)
  const pic = L.ground3d || L.bg, geo = new THREE.PlaneGeometry(L.W, L.H, Math.ceil(L.W / 60), Math.ceil(L.H / 60)), pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), y = pos.getY(i);
    pos.setZ(i, K.view3dHills * (0.5 + 0.3 * Math.sin(x * 0.004 + y * 0.002) + 0.2 * Math.sin(y * 0.006 - x * 0.003)));
  }
  geo.computeVertexNormals();
  // a hill lifts the ground toward the top of the screen: its picture is moved back by as much, so every painted spot
  // stays where it is in 2D (under the feet of what stands on it). The hills only change the light and the shadows
  const uv = geo.attributes.uv, lift = V.ca / V.sa / L.H;
  for (let i = 0; i < pos.count; i++) uv.setY(i, uv.getY(i) + pos.getZ(i) * lift);
  V.ground = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ map: tex3D(pic), depthWrite: false }));
  V.ground.rotation.x = -Math.PI / 2; V.ground.position.set(L.W / 2, 0, L.H / 2); V.ground.receiveShadow = true;
  V.scene.add(V.ground);
  V.scene.background = new THREE.Color(L.skyTop || '#CFE4F2');
  // the Krea things of the level stand up (only when the ground was painted without them)
  if (L.ground3d) for (const s of L.stand3d) {
    const im = ART[s.n], w = s.h * im.naturalWidth / im.naturalHeight, am = artMat3D(s.n);
    const m = new THREE.Mesh(upright3D(w, s.h, 0), am.mat); m.customDepthMaterial = am.depth;
    m.position.set(s.x, 0, s.y); m.castShadow = true; m.renderOrder = 2; m.userData = { s, w, am };
    V.stand.push(m); V.scene.add(m);
  }
  // the flat layer: a canvas as big as the screen (made or resized in draw3D)
  if (!V.flat) { const cv = makeCanvas(2, 2); V.flat = { cv, c: cv.getContext('2d'), tex: null, mesh: null }; }
  // the paper and the vignette, as in 2D (levelOverlay)
  const ov = L.paperBaked && K.lights ? null : L.overlay;
  if (ov) V.over = screenQuad3D(tex3D(ov, false), 3, true);
}

/* The box of a painted thing around its foot, in world units: [width, up, down]. Measured on level 1 (tests/lume-3d.js). */
function box3D(it) {
  const o = it.o, B = CONFIG.look.view3dBox;
  if (it.k === 3) { const r = o.ref; return o.kind === 'tree' ? [Math.ceil(r.sprite.width + 40), Math.ceil(r.R * 2.6 + 40), Math.ceil(r.R * 0.4 + 40)] : B.mill; }
  if (it.k === 8) return B['pet_' + o.what] || B.pet;
  return B[it.k] || B.other;
}
/* Where a standing thing has its foot: where it is sorted (y), and its x. */
function foot3D(it) { const o = it.o; return [it.k === 3 ? o.ref.x : it.k === 8 ? o.q.x : o.x, it.y]; }

/* A painted upright picture from the pool of its size. */
function paintSlot3D(b) {
  const V = View3D, key = b.join(','), pool = V.pools[key] || (V.pools[key] = []);
  pool.n = pool.n || 0;
  let e = pool[pool.n];
  if (!e) {
    const cv = makeCanvas(Math.ceil(b[0] * V.res), Math.ceil((b[1] + b[2]) * V.res)), tex = tex3D(cv, false);
    const mesh = new THREE.Mesh(upright3D(b[0], b[1], b[2]), new THREE.MeshBasicMaterial({ map: tex, transparent: true, alphaTest: 0.02 }));
    mesh.customDepthMaterial = depth3D(tex); mesh.castShadow = true; mesh.renderOrder = 2;
    e = { cv, c: cv.getContext('2d'), tex, mesh }; pool.push(e); V.scene.add(mesh);
  }
  pool.n++; e.mesh.visible = true; return e;
}

/* Draws the 3D world for this frame. v: the view of worldView (left, top, zoom). */
function draw3D(v) {
  const V = View3D, L = P.L, K = CONFIG.look, t = P.time, t0 = performance.now(); size3D();
  if (V.L !== L) build3D(L);
  V.cv.style.display = '';
  const vw = W / v.z, vh = H / v.z, sa = V.sa, ca = V.ca, cx = v.l + vw / 2, cy = v.tp + vh / 2, cam = V.cam, D = 6000;
  // the camera: a ground point at depth y lands (y - tp) * z from the top of the screen, as in 2D
  cam.left = -vw / 2; cam.right = vw / 2; cam.top = vh * sa / 2; cam.bottom = -vh * sa / 2; cam.updateProjectionMatrix();
  cam.position.set(cx, sa * D, cy + ca * D); cam.up.set(0, 1, 0); cam.lookAt(cx, 0, cy); cam.updateMatrixWorld();
  // the sun follows the view, so its shadows are sharp where the heroes are
  const S = K.view3dSun, sm = Math.hypot(S[0], S[1], S[2]), sun = V.sun, half = Math.max(vw, vh) / 2 + 500;
  sun.target.position.set(cx, 0, cy); sun.position.set(cx + S[0] / sm * 3000, S[1] / sm * 3000, cy + S[2] / sm * 3000);
  const sc = sun.shadow.camera; sc.left = -half; sc.right = half; sc.top = half; sc.bottom = -half; sc.near = 10; sc.far = 7000; sc.updateProjectionMatrix();
  // 2. what lies on the ground, painted into a layer as big as the screen
  const F = V.flat, k = renderScale * K.view3dFlatRes;
  if (F.cv.width !== Math.round(W * k) || F.cv.height !== Math.round(H * k) || !F.mesh) {
    F.cv.width = Math.round(W * k); F.cv.height = Math.round(H * k);
    if (F.mesh) { V.cam.remove(F.mesh); F.tex.dispose(); F.mesh.material.dispose(); }
    F.tex = tex3D(F.cv, false); F.mesh = screenQuad3D(F.tex, 1, false);
  }
  F.c.setTransform(1, 0, 0, 1, 0, 0); F.c.clearRect(0, 0, F.cv.width, F.cv.height);
  F.c.setTransform(k * v.z, 0, 0, k * v.z, -v.l * k * v.z, -v.tp * k * v.z);
  drawWorldFlat(F.c, v); F.c.globalAlpha = 1; F.tex.needsUpdate = true;
  F.mesh.scale.set(vw, vh * sa, 1);
  if (V.over) V.over.scale.set(vw, vh * sa, 1);
  // 3a. the Krea things of the level. Something that moves behind one of them is drawn over it, as in 2D,
  // where they are part of the ground picture: a faded one goes behind everything that moves and writes no depth
  for (const key in V.pools) V.pools[key].n = 0;
  collectStanding();
  for (const m of V.stand) {
    const s = m.userData.s, w = m.userData.w;
    const on = s.x + w / 2 > v.l - 200 && s.x - w / 2 < v.l + vw + 200 && s.y > v.tp - 200 && s.y - s.h < v.tp + vh + 400;
    m.visible = on; if (!on) continue;
    let fade = false;
    for (const it of _sorted) {
      if (it.k === 3 || it.y >= s.y || it.y < s.y - s.h - 40) continue;
      const x = it.k === 8 ? it.o.q.x : it.o.x;
      if (Math.abs(x - s.x) < w / 2 + 30) { fade = true; break; }
    }
    m.material = fade ? m.userData.am.fade : m.userData.am.mat; m.renderOrder = fade ? 1.5 : 2;
  }
  // 3b. what moves: painted the way 2D paints it, each into its own upright picture
  for (const it of _sorted) {
    const b = box3D(it), [ax, ay] = foot3D(it);
    if (ax + b[0] / 2 < v.l || ax - b[0] / 2 > v.l + vw || ay - b[1] > v.tp + vh || ay + b[2] < v.tp) continue;
    const e = paintSlot3D(b), r = V.res, c = e.c;
    c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, e.cv.width, e.cv.height);
    c.setTransform(r, 0, 0, r, -(ax - b[0] / 2) * r, -(ay - b[1]) * r);
    drawStanding(c, it, t); c.globalAlpha = 1;
    e.tex.needsUpdate = true; e.mesh.position.set(ax, 0, ay);
  }
  for (const key in V.pools) { const pool = V.pools[key]; for (let i = pool.n; i < pool.length; i++) pool[i].mesh.visible = false; }
  V.paintMs = performance.now() - t0;                  // the game's own work this frame (painting the layers and the pictures), for tests/lume-3d.js
  V.r.render(V.scene, cam);
}

/* Hides the 3D canvas when the world is drawn in 2D (other screens, option off, a 2D level). */
function hide3D() { if (View3D.cv && View3D.cv.style.display !== 'none') View3D.cv.style.display = 'none'; }
