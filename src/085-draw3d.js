/* ==========================================================================
   THE 3D WORLD (Three.js), step 1 of docs/29-plan-3d.md
   A WebGL canvas lies under the 2D canvas. With "Lume 3D" on (Opt.view3d) the world of a level is drawn here, and
   the 2D canvas, cleared to transparent, draws only what lies over it: hints, word balloons, the band at the top.
   The rules of the game do not know about it: this file only reads P (the heroes, the monsters) and the camera.
   World x stays x, world y becomes the depth (3D z), a hero's jump (h.z) becomes the height (3D y).
   The camera is orthographic and looks down at CONFIG.look.view3dTilt degrees, sized so that a point on the ground
   lands on the same screen place as in 2D (worldView): the arrows, the balloons and camTarget stay right.
   ========================================================================== */
const SUN3D = (() => { const a = [-0.5, 1, 0.35], m = Math.hypot(...a); return a.map(x => x / m); })();      // where the sun comes from (up-left, a little from the front)
const View3D = { ok: null, cv: null, r: null, scene: null, cam: null, L: null, ground: null, heroes: [], foes: [], cw: 0, ch: 0 };

/* Is the 3D world drawn this frame? Only while playing a level, with the option on and WebGL working. */
function view3dOn() { return !!Opt.view3d && Game.state === 'play' && init3D(); }

/* The WebGL canvas, made once, the first time it is needed. Without WebGL the game stays in 2D (ok = false). */
function init3D() {
  if (View3D.ok !== null) return View3D.ok;
  try {
    const cv = document.createElement('canvas'); cv.id = 'world3d';
    canvas.parentNode.insertBefore(cv, canvas);                 // before #game in the page: under it on the screen
    const r = new THREE.WebGLRenderer({ canvas: cv, antialias: !!CONFIG.look.view3dAA, powerPreference: 'high-performance' });
    r.outputColorSpace = THREE.SRGBColorSpace;
    const scene = new THREE.Scene();
    scene.add(new THREE.HemisphereLight(0xFFF3DC, 0x8A6A8E, 1.9));      // warm sky light, violet from below: no gray, no black (rule 4)
    const sun = new THREE.DirectionalLight(0xFFE7B8, 1.6); sun.position.set(SUN3D[0], SUN3D[1], SUN3D[2]); scene.add(sun);
    Object.assign(View3D, { ok: true, cv, r, scene, cam: new THREE.OrthographicCamera(-1, 1, 1, -1, 1, 20000) });
  } catch (e) { console.warn('3D off:', e.message); View3D.ok = false; }
  return View3D.ok;
}

/* The 3D canvas has the same size and place as the 2D one. */
function size3D() {
  const s = View3D.cv.style, w = canvas.style.width, h = canvas.style.height;
  if (s.width !== w || s.height !== h) { s.width = w; s.height = h; }
  if (View3D.cw !== canvas.width || View3D.ch !== canvas.height) { View3D.cw = canvas.width; View3D.ch = canvas.height; View3D.r.setSize(canvas.width, canvas.height, false); }
}

/* The average color of the painted ground of a level: step 1 has a plain ground in that color. */
function groundColor3D(L) {
  const cv = makeCanvas(8, 8), c = cv.getContext('2d');
  c.drawImage(L.bg, 0, L.top > 0 ? L.top : 0, L.bg.width, L.bg.height - Math.max(0, L.top), 0, 0, 8, 8);
  const d = c.getImageData(0, 0, 8, 8).data; let r = 0, g = 0, b = 0;
  for (let i = 0; i < d.length; i += 4) { r += d[i]; g += d[i + 1]; b += d[i + 2]; }
  return new THREE.Color(r / 64 / 255, g / 64 / 255, b / 64 / 255).convertSRGBToLinear();
}

/* A soft violet spot under a blob: its shadow (SHADOW, never black). */
function shadow3D(r) {
  const m = new THREE.Mesh(new THREE.CircleGeometry(r, 24), new THREE.MeshBasicMaterial({ color: SHADOW, transparent: true, opacity: 0.35, depthWrite: false }));
  m.rotation.x = -Math.PI / 2; m.position.y = 1; return m;
}
/* A colored blob that stands for a hero or a monster until step 2 brings the pictures. */
function blob3D(r, col) {
  const g = new THREE.Group(), body = new THREE.Mesh(new THREE.SphereGeometry(r, 24, 16), new THREE.MeshLambertMaterial({ color: col }));
  body.scale.y = 1.25; g.add(shadow3D(r * 0.95)); g.add(body); g.userData.body = body; g.userData.r = r; return g;
}

/* A new level: a new ground (with low hills, never under the heroes' feet in the rules: only in the picture). */
function build3D(L) {
  const V = View3D;
  if (V.ground) { V.scene.remove(V.ground); V.ground.geometry.dispose(); V.ground.material.dispose(); }
  for (const o of V.heroes.concat(V.foes)) V.scene.remove(o);
  V.heroes = []; V.foes = []; V.L = L;
  const top = Math.max(0, L.top || 0), gw = L.W, gh = L.H - top;
  const geo = new THREE.PlaneGeometry(gw, gh, Math.ceil(gw / 80), Math.ceil(gh / 80)), pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {                           // low hills: a few units up or down, so the light shows the 3D
    const x = pos.getX(i), y = pos.getY(i);
    pos.setZ(i, CONFIG.look.view3dHills * (Math.sin(x * 0.004 + y * 0.002) + Math.sin(y * 0.006 - x * 0.003) * 0.6));
  }
  geo.computeVertexNormals();
  // the light on the ground is worked out once here, per corner (the ground and the sun do not move): drawing it is then cheap
  const nrm = geo.attributes.normal, base = groundColor3D(L), col = new Float32Array(pos.count * 3), sun = SUN3D;
  for (let i = 0; i < pos.count; i++) {
    const nx = nrm.getX(i), ny = nrm.getY(i), nz = nrm.getZ(i);           // the ground lies flat: its z is the world's up
    const k = 0.72 + 0.5 * Math.max(0, nx * sun[0] + nz * sun[1] - ny * sun[2]);
    col[i * 3] = base.r * k; col[i * 3 + 1] = base.g * k; col[i * 3 + 2] = base.b * k;
  }
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  V.ground = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ vertexColors: true }));
  V.ground.rotation.x = -Math.PI / 2; V.ground.position.set(gw / 2, 0, top + gh / 2);
  V.scene.add(V.ground);
  V.scene.background = new THREE.Color(L.skyTop || '#CFE4F2');
  for (const h of P.heroes) { const b = blob3D(46, CONFIG.heroes[h.k].color); V.heroes.push(b); V.scene.add(b); }
}

/* Draws the 3D world for this frame. v: the 2D view of worldView (left, top, zoom). */
function draw3D(v) {
  const V = View3D, L = P.L; size3D();
  if (V.L !== L) build3D(L);
  V.cv.style.display = '';
  const vw = W / v.z, vh = H / v.z, a = CONFIG.look.view3dTilt * Math.PI / 180, sa = Math.sin(a), ca = Math.cos(a);
  const cx = v.l + vw / 2, cy = v.tp + vh / 2, cam = V.cam, D = 6000;
  // a ground point at depth y lands (y - tp) * z from the top of the screen, as in 2D: the frustum is vh * sin(a) tall
  cam.left = -vw / 2; cam.right = vw / 2; cam.top = vh * sa / 2; cam.bottom = -vh * sa / 2; cam.updateProjectionMatrix();
  cam.position.set(cx, sa * D, cy + ca * D); cam.up.set(0, 1, 0); cam.lookAt(cx, 0, cy);
  P.heroes.forEach((h, i) => {
    const b = V.heroes[i]; if (!b) return;
    const lift = Math.max(0, h.z || 0) / ca;                    // a jump looks as high as in 2D
    b.position.set(h.x, 0, h.y); b.userData.body.position.y = b.userData.r * 1.25 + lift;
    b.userData.body.scale.set(h.down ? 1.3 : 1, h.down ? 0.6 : 1.25, h.down ? 1.3 : 1);
    b.children[0].scale.setScalar(1 / (1 + lift / 300));
  });
  let n = 0;                                                    // the small monsters: smaller blobs, made as many as needed
  for (const e of L.beetles) {
    if (e.state === 'dead') continue;
    let b = V.foes[n]; if (!b) { b = blob3D(28, '#B07FC0'); V.foes.push(b); V.scene.add(b); }
    b.visible = true; b.position.set(e.x, 0, e.y); b.userData.body.position.y = 35; n++;
  }
  for (let i = n; i < V.foes.length; i++) V.foes[i].visible = false;
  V.r.render(V.scene, cam);
}

/* Hides the 3D canvas when the world is drawn in 2D (other screens, option off). */
function hide3D() { if (View3D.cv && View3D.cv.style.display !== 'none') View3D.cv.style.display = 'none'; }
