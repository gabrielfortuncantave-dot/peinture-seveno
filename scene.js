// Scènes 3D : la pièce à repeindre (accueil) et la façade avant / après.
import * as THREE from './vendor/three.module.min.js';

const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const rnd = (a, b) => a + Math.random() * (b - a);
const ease = (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);

function makeRenderer(canvas, alpha) {
  const r = new THREE.WebGLRenderer({ canvas, antialias: true, alpha, powerPreference: 'high-performance' });
  r.setPixelRatio(Math.min(devicePixelRatio, 2));
  r.shadowMap.enabled = true;
  r.shadowMap.type = THREE.PCFSoftShadowMap;
  r.toneMapping = THREE.ACESFilmicToneMapping;
  r.toneMappingExposure = 1.05;
  r.outputColorSpace = THREE.SRGBColorSpace;
  return r;
}
function canvasTex(w, h, draw, repeat) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(repeat[0], repeat[1]); }
  return t;
}
function box(w, h, d, mat, x, y, z, parent, shadow = true) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  m.position.set(x, y, z);
  m.castShadow = shadow; m.receiveShadow = true;
  parent.add(m);
  return m;
}
function cyl(rt, rb, h, mat, x, y, z, parent, seg = 28) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), mat);
  m.position.set(x, y, z);
  m.castShadow = true; m.receiveShadow = true;
  parent.add(m);
  return m;
}
function watch(el, cb) {
  let visible = false;
  new IntersectionObserver((e) => { visible = e[0].isIntersecting; if (visible) cb(); }, { rootMargin: '80px' }).observe(el);
  return () => visible;
}

/* ------------------------------------------------------------------ */
/* 1. La pièce : un rouleau repeint le mur dans la teinte choisie      */
/* ------------------------------------------------------------------ */
export function initRoom(canvas, startColor) {
  const renderer = makeRenderer(canvas, false);
  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#0b111e');
  const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 60);

  const W = 10, H = 3.1, D = 7;
  scene.add(new THREE.HemisphereLight('#ffffff', '#efe9df', 1.2));
  const sun = new THREE.DirectionalLight('#fff1dc', 2.3);
  sun.position.set(-5.5, 5.2, 4.6);
  sun.target.position.set(1.6, 0.4, 0.6);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -7, right: 7, top: 6, bottom: -4, near: 0.5, far: 20 });
  sun.shadow.bias = -0.0004; sun.shadow.radius = 6;
  scene.add(sun, sun.target);

  const white = new THREE.MeshStandardMaterial({ color: '#f4f1ea', roughness: 0.95 });
  const wallMat = new THREE.MeshStandardMaterial({ color: '#ebe6dc', roughness: 0.92 });
  const paintMat = new THREE.MeshStandardMaterial({ color: startColor, roughness: 0.78 });
  const oak = new THREE.MeshStandardMaterial({ color: '#b98f5f', roughness: 0.55 });
  const oakDark = new THREE.MeshStandardMaterial({ color: '#8a6740', roughness: 0.6 });
  const black = new THREE.MeshStandardMaterial({ color: '#15171c', roughness: 0.5, metalness: 0.4 });
  const steel = new THREE.MeshStandardMaterial({ color: '#b9bec7', roughness: 0.35, metalness: 0.8 });
  const linen = new THREE.MeshStandardMaterial({ color: '#e6dfd0', roughness: 1 });

  // sol : lames de parquet
  const floorTex = canvasTex(1024, 1024, (g, w, h) => {
    g.fillStyle = '#b48a5c'; g.fillRect(0, 0, w, h);
    const lh = 64;
    for (let y = 0; y < h; y += lh) {
      let x = -rnd(0, 300);
      while (x < w) {
        const len = rnd(260, 520);
        const l = rnd(-9, 9);
        g.fillStyle = `hsl(${30 + rnd(-3, 3)},${36 + rnd(-5, 5)}%,${53 + l}%)`;
        g.fillRect(x, y, len, lh);
        g.globalAlpha = 0.07;
        for (let i = 0; i < 9; i++) { g.fillStyle = i % 2 ? '#3d2812' : '#fff3df'; g.fillRect(x, y + rnd(0, lh), len, rnd(0.6, 2)); }
        g.globalAlpha = 1;
        g.fillStyle = 'rgba(45,28,12,.5)'; g.fillRect(x, y, 1.5, lh);
        x += len;
      }
      g.fillStyle = 'rgba(45,28,12,.45)'; g.fillRect(0, y, w, 1.5);
    }
  }, [3, 2.2]);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(W, D), new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.5 }));
  floor.rotation.x = -Math.PI / 2; floor.position.set(0, 0, D / 2); floor.receiveShadow = true;
  scene.add(floor);

  // murs, plafond, plinthe
  const back = new THREE.Mesh(new THREE.PlaneGeometry(W, H), wallMat);
  back.position.set(0, H / 2, 0); back.receiveShadow = true; scene.add(back);
  const left = new THREE.Mesh(new THREE.PlaneGeometry(D, H), white);
  left.rotation.y = Math.PI / 2; left.position.set(-W / 2, H / 2, D / 2); left.receiveShadow = true; scene.add(left);
  const right = left.clone(); right.rotation.y = -Math.PI / 2; right.position.x = W / 2; scene.add(right);
  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(W, D), white);
  ceil.rotation.x = Math.PI / 2; ceil.position.set(0, H, D / 2); scene.add(ceil);
  box(W, 0.11, 0.025, white, 0, 0.055, 0.02, scene, false);
  box(W, 0.07, 0.05, white, 0, H - 0.035, 0.025, scene, false);

  // tache de soleil venue de la fenêtre
  const sunTex = canvasTex(256, 256, (g, w, h) => {
    g.clearRect(0, 0, w, h);
    for (let i = 0; i < 2; i++) for (let j = 0; j < 3; j++) {
      const gr = g.createLinearGradient(0, 0, w, 0);
      gr.addColorStop(0, 'rgba(255,236,200,.75)'); gr.addColorStop(1, 'rgba(255,236,200,.2)');
      g.fillStyle = gr; g.fillRect(14 + i * 118, 12 + j * 80, 106, 70);
    }
  });
  const patch = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 2.6), new THREE.MeshBasicMaterial({ map: sunTex, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0.5 }));
  patch.rotation.x = -Math.PI / 2; patch.rotation.z = 0.5; patch.position.set(-1.4, 0.004, 2.5);
  patch.geometry.applyMatrix4(new THREE.Matrix4().makeShear(0.5, 0, 0, 0, 0, 0));
  scene.add(patch);

  // bandes de peinture : une par passe de rouleau
  const N = 25, sw = W / N, strips = [];
  for (let i = 0; i < N; i++) {
    const s = new THREE.Mesh(new THREE.PlaneGeometry(sw + 0.004, 1), paintMat);
    s.position.set(-W / 2 + sw * (i + 0.5), H / 2, 0.004);
    s.receiveShadow = true; s.visible = false;
    scene.add(s); strips.push(s);
  }

  // rouleau
  const roller = new THREE.Group();
  const sleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, sw * 0.92, 24), paintMat);
  sleeve.rotation.z = Math.PI / 2; sleeve.castShadow = true; roller.add(sleeve);
  const arm = box(0.014, 0.014, 0.16, steel, sw * 0.5, 0, 0.08, roller);
  box(sw * 0.5, 0.014, 0.014, steel, sw * 0.25, 0, 0.16, roller);
  const handle = cyl(0.024, 0.02, 0.34, oakDark, 0, -0.085, 0.31, roller, 14);
  handle.rotation.x = -1.05;
  const pole = cyl(0.013, 0.013, 1.5, steel, 0, -0.545, 1.108, roller, 10);
  pole.rotation.x = -1.05;
  roller.position.set(-W / 2 + sw / 2, H - 0.1, 0.07);
  scene.add(roller);

  // buffet en chêne, vase, plante
  const fx = 3.15;
  box(2.5, 0.62, 0.46, oak, fx, 0.56, 0.3, scene);
  for (const dx of [-0.62, 0, 0.62]) box(0.006, 0.56, 0.01, oakDark, fx + dx, 0.56, 0.535, scene, false);
  for (const dx of [-1.12, 1.12]) for (const dz of [0.14, 0.46]) { const l = cyl(0.022, 0.014, 0.26, oakDark, fx + dx, 0.13, dz, scene, 10); l.rotation.z = dx > 0 ? -0.12 : 0.12; }
  const vasePts = [[0, 0], [0.085, 0], [0.11, 0.1], [0.08, 0.24], [0.04, 0.32], [0.05, 0.36]].map((p) => new THREE.Vector2(p[0], p[1]));
  const vase = new THREE.Mesh(new THREE.LatheGeometry(vasePts, 32), new THREE.MeshStandardMaterial({ color: '#1f2c4a', roughness: 0.3 }));
  vase.position.set(fx + 0.8, 0.87, 0.3); vase.castShadow = true; scene.add(vase);
  const leafMat = new THREE.MeshStandardMaterial({ color: '#5f7a55', roughness: 0.8, side: THREE.DoubleSide });
  for (let i = 0; i < 9; i++) {
    const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 8), leafMat);
    leaf.scale.set(0.42, 1.5, 0.1);
    const a = (i / 9) * Math.PI * 2, t = rnd(0.25, 0.6);
    leaf.position.set(fx + 0.8 + Math.sin(a) * t * 0.3, 1.33 + rnd(0, 0.22), 0.3 + Math.cos(a) * t * 0.2);
    leaf.rotation.set(Math.cos(a) * t, a, -Math.sin(a) * t);
    leaf.castShadow = true; scene.add(leaf);
  }
  box(0.3, 0.035, 0.22, new THREE.MeshStandardMaterial({ color: '#c9a26b', roughness: 0.7 }), fx - 0.7, 0.888, 0.3, scene);
  box(0.26, 0.03, 0.2, linen, fx - 0.69, 0.92, 0.3, scene);

  // suspension : cage noire à trois ampoules
  const lamp = new THREE.Group();
  const lw = 1.2, lh2 = 0.3, ld = 0.3, t = 0.016;
  for (const sy of [-1, 1]) for (const sz of [-1, 1]) box(lw, t, t, black, 0, sy * lh2 / 2, sz * ld / 2, lamp);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) box(t, lh2, t, black, sx * lw / 2, 0, sz * ld / 2, lamp);
  for (const sx of [-1, 1]) for (const sy of [-1, 1]) box(t, t, ld, black, sx * lw / 2, sy * lh2 / 2, 0, lamp);
  const bulbMat = new THREE.MeshStandardMaterial({ color: '#ffe2a8', emissive: '#ffc86b', emissiveIntensity: 2.2 });
  for (const sx of [-0.38, 0, 0.38]) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.05, 16, 12), bulbMat); b.position.set(sx, -0.02, 0); lamp.add(b); box(0.02, 0.1, 0.02, black, sx, 0.08, 0, lamp); }
  for (const sx of [-0.45, 0.45]) box(0.008, H - 2.42, 0.008, black, sx, (H - 2.42) / 2 + lh2 / 2, 0, lamp, false);
  lamp.position.set(2.7, 2.27, 2.0);
  scene.add(lamp);
  const glow = new THREE.PointLight('#ffd9a3', 1.3, 6, 2); glow.position.set(2.7, 2.1, 2.0); scene.add(glow);

  // table basse ronde et pouf
  cyl(0.55, 0.55, 0.045, oak, 3.75, 0.4, 2.5, scene, 48);
  for (let i = 0; i < 3; i++) { const a = (i / 3) * Math.PI * 2 + 0.4; const l = cyl(0.022, 0.016, 0.4, oakDark, 3.75 + Math.cos(a) * 0.36, 0.2, 2.5 + Math.sin(a) * 0.36, scene, 10); l.rotation.set(Math.sin(a) * 0.16, 0, -Math.cos(a) * 0.16); }
  cyl(0.36, 0.38, 0.4, linen, 4.45, 0.2, 1.35, scene, 40);

  // escabeau, bâche et pot de peinture
  const ladder = new THREE.Group();
  for (const side of [-1, 1]) {
    for (const sx of [-0.24, 0.24]) { const leg = box(0.035, 1.55, 0.035, steel, sx, 0.75, side * 0.26, ladder); leg.rotation.x = -side * 0.33; }
  }
  for (let i = 0; i < 4; i++) { const st = box(0.5, 0.025, 0.13, steel, 0, 0.3 + i * 0.33, 0.414 - i * 0.113, ladder); st.rotation.x = 0; }
  box(0.52, 0.03, 0.26, steel, 0, 1.49, 0, ladder);
  ladder.position.set(1.25, 0, 1.2); ladder.rotation.y = 0.5;
  scene.add(ladder);
  const sheet = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 1.3), new THREE.MeshStandardMaterial({ color: '#eeeae2', roughness: 1, transparent: true, opacity: 0.92 }));
  sheet.rotation.x = -Math.PI / 2; sheet.rotation.z = 0.12; sheet.position.set(1.5, 0.006, 1.15); sheet.receiveShadow = true; scene.add(sheet);
  const pot = new THREE.Group();
  cyl(0.15, 0.135, 0.26, white, 0, 0.13, 0, pot, 32);
  const surf = new THREE.Mesh(new THREE.CircleGeometry(0.14, 32), paintMat); surf.rotation.x = -Math.PI / 2; surf.position.y = 0.245; pot.add(surf);
  const hoop = new THREE.Mesh(new THREE.TorusGeometry(0.155, 0.006, 8, 40, Math.PI), steel); hoop.position.y = 0.2; hoop.rotation.x = -0.9; pot.add(hoop);
  pot.position.set(2.1, 0, 1.45); scene.add(pot);

  // état de la peinture
  let pending = null, t0 = 0, painting = false;
  const DUR = 2.9;
  function finish() {
    if (!painting) return;
    wallMat.color.copy(paintMat.color);
    strips.forEach((s) => { s.visible = false; });
    painting = false;
  }
  function paint(hex, instant) {
    finish();
    paintMat.color.set(hex);
    if (instant || reduced) { wallMat.color.set(hex); kick(); return; }
    painting = true; pending = true; kick();
  }
  function stepPaint(now) {
    if (!painting) return;
    if (pending) { t0 = now; pending = false; }
    const u = ((now - t0) / 1000 / DUR) * N;
    for (let i = 0; i < N; i++) {
      const p = ease(Math.min(1, Math.max(0, u - i)));
      const s = strips[i];
      if (p <= 0) { s.visible = false; continue; }
      const top = H - 0.07, bottom = 0.11, len = (top - bottom) * p;
      s.visible = true; s.scale.y = len;
      const down = i % 2 === 0;
      s.position.y = down ? top - len / 2 : bottom + len / 2;
      if (u - i < 1) {
        roller.position.set(s.position.x, down ? top - len : bottom + len, 0.062);
        sleeve.rotation.x = len * 9;
      }
    }
    if (u >= N) finish();
  }

  // caméra
  const base = new THREE.Vector3(), look = new THREE.Vector3();
  const ptr = { x: 0, y: 0, tx: 0, ty: 0 };
  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    if (camera.aspect < 0.85) { camera.fov = 56; base.set(1.3, 1.5, 6.6); look.set(1.5, 0.15, 0); }
    else if (camera.aspect < 1.4) { camera.fov = 48; base.set(0.4, 1.5, 6.5); look.set(1.3, 1.0, 0); }
    else { camera.fov = 40; base.set(-0.9, 1.5, 6.6); look.set(0.55, 1.28, 0); }
    camera.updateProjectionMatrix();
    kick();
  }
  addEventListener('resize', resize);
  addEventListener('pointermove', (e) => { ptr.tx = e.clientX / innerWidth - 0.5; ptr.ty = e.clientY / innerHeight - 0.5; kick(); });

  let raf = 0, idle = 0;
  const isVisible = watch(canvas, () => kick());
  function kick() { idle = 0; if (!raf) raf = requestAnimationFrame(frame); }
  function frame(now) {
    raf = 0;
    if (!isVisible()) return;
    stepPaint(now);
    ptr.x += (ptr.tx - ptr.x) * 0.05; ptr.y += (ptr.ty - ptr.y) * 0.05;
    const sc = Math.min(1, scrollY / innerHeight);
    camera.position.set(base.x + ptr.x * 0.7, base.y - ptr.y * 0.25 + sc * 0.25, base.z - sc * 1.2);
    camera.lookAt(look.x + ptr.x * 0.15, look.y, look.z);
    renderer.render(scene, camera);
    const moving = painting || Math.abs(ptr.tx - ptr.x) > 0.001 || Math.abs(ptr.ty - ptr.y) > 0.001;
    if (moving || idle++ < 30) raf = requestAnimationFrame(frame);
  }
  addEventListener('scroll', kick, { passive: true });
  resize();
  return { paint };
}

/* ------------------------------------------------------------------ */
/* 2. La façade : maison bretonne, avant / après ravalement            */
/* ------------------------------------------------------------------ */
export function initHouse(canvas) {
  const renderer = makeRenderer(canvas, true);
  renderer.localClippingEnabled = true;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100);

  scene.add(new THREE.HemisphereLight('#f4f8ff', '#b9b29c', 1.25));
  const sun = new THREE.DirectionalLight('#fff3e0', 2.6);
  sun.position.set(7, 11, 9); sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -11, right: 11, top: 11, bottom: -6, near: 1, far: 40 });
  sun.shadow.bias = -0.0005; sun.shadow.radius = 5;
  scene.add(sun);

  const planeAfter = new THREE.Plane(new THREE.Vector3(-1, 0, 0), 0);  // x < s : après
  const planeBefore = new THREE.Plane(new THREE.Vector3(1, 0, 0), 0);  // x > s : avant

  function wallTex(dirty) {
    return canvasTex(1024, 512, (g, w, h) => {
      g.fillStyle = dirty ? '#c9c1b0' : '#ffffff'; g.fillRect(0, 0, w, h);
      for (let i = 0; i < 2600; i++) { g.fillStyle = `rgba(${dirty ? '70,62,48' : '120,112,98'},${rnd(0.02, dirty ? 0.1 : 0.05)})`; g.fillRect(rnd(0, w), rnd(0, h), rnd(1, 4), rnd(1, 4)); }
      if (!dirty) return;
      for (let i = 0; i < 16; i++) { const x = rnd(0, w), y = rnd(0, h), r = rnd(60, 190); const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, 'rgba(88,80,62,.3)'); gr.addColorStop(1, 'rgba(88,80,62,0)'); g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2); }
      for (let i = 0; i < 70; i++) { const x = rnd(0, w), len = rnd(90, 420), ww = rnd(4, 20); const gr = g.createLinearGradient(0, 0, 0, len); gr.addColorStop(0, 'rgba(52,48,40,.5)'); gr.addColorStop(1, 'rgba(52,48,40,0)'); g.fillStyle = gr; g.fillRect(x, 0, ww, len); }
      const al = g.createLinearGradient(0, h, 0, h * 0.55); al.addColorStop(0, 'rgba(62,92,52,.78)'); al.addColorStop(0.5, 'rgba(84,104,60,.32)'); al.addColorStop(1, 'rgba(84,104,60,0)'); g.fillStyle = al; g.fillRect(0, h * 0.55, w, h * 0.45);
      g.strokeStyle = 'rgba(40,36,30,.6)'; g.lineWidth = 1.4;
      for (let i = 0; i < 7; i++) { let x = rnd(0, w), y = rnd(0, h * 0.6); g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 9; k++) { x += rnd(-14, 14); y += rnd(8, 26); g.lineTo(x, y); } g.stroke(); }
    });
  }
  function roofTex(dirty) {
    return canvasTex(1024, 1024, (g, w, h) => {
      g.fillStyle = '#343b48'; g.fillRect(0, 0, w, h);
      const sh = 30, swd = 44;
      for (let r = 0, y = 0; y < h; y += sh, r++) for (let x = -(r % 2) * swd / 2; x < w; x += swd) {
        g.fillStyle = `hsl(${218 + rnd(-6, 6)},${14 + rnd(-4, 4)}%,${25 + rnd(-4, 5)}%)`;
        g.fillRect(x + 1, y, swd - 2, sh - 1.5);
        g.fillStyle = 'rgba(0,0,0,.28)'; g.fillRect(x + 1, y + sh - 5, swd - 2, 3.5);
      }
      if (!dirty) return;
      for (let i = 0; i < 260; i++) { const x = rnd(0, w), y = h - Math.pow(Math.random(), 1.6) * h, r = rnd(10, 44); const gr = g.createRadialGradient(x, y, 0, x, y, r); const c = Math.random() < 0.3 ? '178,170,92' : '92,116,54'; gr.addColorStop(0, `rgba(${c},.9)`); gr.addColorStop(0.6, `rgba(${c},.5)`); gr.addColorStop(1, `rgba(${c},0)`); g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2); }
      for (let i = 0; i < 140; i++) { g.fillStyle = `rgba(214,212,196,${rnd(0.25, 0.6)})`; g.beginPath(); g.arc(rnd(0, w), rnd(0, h), rnd(2, 7), 0, 7); g.fill(); }
    });
  }

  const tints = { blanc: '#f7f4ec', bleu: '#5d8fc9', perle: '#cfd3d4', sable: '#e6d2a9' };
  const mats = [false, true].map((dirty) => {
    const cp = { clippingPlanes: [dirty ? planeBefore : planeAfter], clipShadows: true };
    return {
      wall: new THREE.MeshStandardMaterial({ map: wallTex(dirty), color: dirty ? '#ffffff' : tints.blanc, roughness: 0.95, side: THREE.DoubleSide, ...cp }),
      roof: new THREE.MeshStandardMaterial({ map: roofTex(dirty), roughness: 0.75, side: THREE.DoubleSide, ...cp }),
      stone: new THREE.MeshStandardMaterial({ color: dirty ? '#7d776a' : '#a39d90', roughness: 0.9, ...cp }),
      shutter: new THREE.MeshStandardMaterial({ color: dirty ? '#7a8794' : '#2f5f93', roughness: dirty ? 0.95 : 0.55, ...cp }),
      frame: new THREE.MeshStandardMaterial({ color: dirty ? '#d4cdbd' : '#ffffff', roughness: 0.6, ...cp }),
      glass: new THREE.MeshStandardMaterial({ color: '#1c2738', roughness: 0.12, metalness: 0.6, ...cp }),
      zinc: new THREE.MeshStandardMaterial({ color: dirty ? '#6f7275' : '#9aa0a6', roughness: 0.5, metalness: 0.5, ...cp }),
    };
  });

  const L = 9, HB = 3.1, DP = 5.4, RH = 2.7;
  function tri(mat, x, parent) {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, DP / 2, 0, 0, -DP / 2, 0, RH, 0], 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0.2, 1, 0.2, 0.5, 1], 2));
    g.computeVertexNormals();
    const m = new THREE.Mesh(g, mat); m.position.set(x, HB, 0); m.castShadow = true; m.receiveShadow = true; parent.add(m);
  }
  function windowAt(m, x, y, z, w, h, parent, shutters = true) {
    box(w + 0.16, h + 0.16, 0.08, m.frame, x, y, z + 0.02, parent);
    box(w, h, 0.04, m.glass, x, y, z + 0.06, parent, false);
    box(0.04, h, 0.05, m.frame, x, y, z + 0.075, parent, false);
    box(w, 0.04, 0.05, m.frame, x, y + h * 0.18, z + 0.075, parent, false);
    box(w + 0.4, 0.1, 0.24, m.stone, x, y - h / 2 - 0.1, z + 0.08, parent);
    if (shutters) for (const s of [-1, 1]) box(w / 2 + 0.05, h + 0.06, 0.05, m.shutter, x + s * (w * 0.75 + 0.14), y, z + 0.04, parent);
  }
  function build(m) {
    const g = new THREE.Group();
    box(L, HB, DP, m.wall, 0, HB / 2, 0, g);
    tri(m.wall, -L / 2, g); tri(m.wall, L / 2, g);
    const ang = Math.atan2(RH, DP / 2), slope = (DP / 2 + 0.35) / Math.cos(ang);
    for (const s of [-1, 1]) {
      const r = new THREE.Mesh(new THREE.PlaneGeometry(L + 0.5, slope), m.roof);
      r.rotation.x = s > 0 ? -Math.PI / 2 + ang : Math.PI / 2 - ang;
      const mid = slope / 2;
      r.position.set(0, HB + RH - Math.sin(ang) * mid + 0.04, s * Math.cos(ang) * mid);
      r.castShadow = true; r.receiveShadow = true; g.add(r);
    }
    box(L + 0.56, 0.1, 0.16, m.zinc, 0, HB + RH + 0.06, 0, g);
    for (const s of [-1, 1]) { box(0.7, 1.5, 1.1, m.wall, s * (L / 2 - 0.36), HB + RH + 0.3, 0, g); box(0.84, 0.12, 1.24, m.stone, s * (L / 2 - 0.36), HB + RH + 1.08, 0, g); }
    // chaînages d'angle en granit
    for (const sx of [-1, 1]) for (let i = 0; i < 7; i++) box(i % 2 ? 0.42 : 0.62, HB / 7 - 0.02, 0.1, m.stone, sx * (L / 2 - (i % 2 ? 0.21 : 0.31)), (i + 0.5) * HB / 7, DP / 2 + 0.03, g);
    // porte et entourage
    box(1.5, 2.5, 0.12, m.stone, 0, 1.25, DP / 2 + 0.03, g);
    box(1.02, 2.12, 0.08, m.shutter, 0, 1.06, DP / 2 + 0.08, g);
    box(1.9, 0.14, 0.6, m.stone, 0, 0.07, DP / 2 + 0.3, g);
    // fenêtres
    for (const x of [-2.9, 2.9]) windowAt(m, x, 1.65, DP / 2, 1.05, 1.35, g);
    // lucarnes
    for (const x of [-2.9, 0, 2.9]) {
      const d = new THREE.Group();
      box(1.15, 1.15, 1.3, m.wall, 0, 0, 0, d);
      windowAt(m, 0, -0.02, 0.65, 0.66, 0.8, d, false);
      for (const s of [-1, 1]) { const r = new THREE.Mesh(new THREE.PlaneGeometry(0.98, 1.5), m.roof); r.rotation.order = 'ZYX'; r.rotation.x = -Math.PI / 2; r.rotation.z = -s * 0.826; r.position.set(s * 0.335, 0.865, 0); r.castShadow = true; d.add(r); }
      const gg = new THREE.BufferGeometry();
      gg.setAttribute('position', new THREE.Float32BufferAttribute([-0.58, 0.57, 0.65, 0.58, 0.57, 0.65, 0, 1.2, 0.65], 3));
      gg.setAttribute('uv', new THREE.Float32BufferAttribute([0.4, 0.5, 0.5, 0.5, 0.45, 0.6], 2)); gg.computeVertexNormals();
      d.add(new THREE.Mesh(gg, m.wall));
      d.position.set(x, HB + 0.72, DP / 2 - 0.82);
      g.add(d);
    }
    // gouttière
    const gut = cyl(0.07, 0.07, L + 0.5, m.zinc, 0, HB + 0.02, DP / 2 + 0.34, g, 12); gut.rotation.z = Math.PI / 2;
    cyl(0.045, 0.045, HB, m.zinc, L / 2 - 0.75, HB / 2, DP / 2 + 0.12, g, 10);
    return g;
  }
  const rig = new THREE.Group();
  rig.add(build(mats[0]), build(mats[1]));
  scene.add(rig);

  // jardin
  const grass = new THREE.Mesh(new THREE.CircleGeometry(11, 64), new THREE.MeshStandardMaterial({ color: '#8ea47a', roughness: 1 }));
  grass.rotation.x = -Math.PI / 2; grass.receiveShadow = true; rig.add(grass);
  const path = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 5.4), new THREE.MeshStandardMaterial({ color: '#d8cfbd', roughness: 1 }));
  path.rotation.x = -Math.PI / 2; path.position.set(0, 0.012, DP / 2 + 3); path.receiveShadow = true; rig.add(path);
  const hyd = ['#7c93cf', '#b58bc4', '#e4a3bf', '#8fa7dd'];
  for (const [bx, bz] of [[-4.1, 3.5], [-1.7, 3.3], [1.7, 3.3], [4.1, 3.5], [5.6, 1.2], [-5.6, 1.4]]) {
    const leafM = new THREE.MeshStandardMaterial({ color: '#4f6f47', roughness: 1 });
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.62, 16, 12), leafM); b.scale.y = 0.72; b.position.set(bx, 0.4, bz); b.castShadow = true; rig.add(b);
    for (let i = 0; i < 9; i++) { const f = new THREE.Mesh(new THREE.SphereGeometry(rnd(0.13, 0.2), 10, 8), new THREE.MeshStandardMaterial({ color: hyd[(i + Math.round(bx)) & 3], roughness: 0.9 })); const a = rnd(0, 6.28), e = rnd(0.25, 1.2); f.position.set(bx + Math.cos(a) * Math.sin(e) * 0.58, 0.42 + Math.cos(e) * 0.42, bz + Math.sin(a) * Math.sin(e) * 0.58); f.castShadow = true; rig.add(f); }
  }
  // ligne de coupe
  const cut = new THREE.Mesh(new THREE.PlaneGeometry(13, 8.4), new THREE.MeshBasicMaterial({ color: '#c9a26b', transparent: true, opacity: 0.16, side: THREE.DoubleSide, depthWrite: false }));
  cut.rotation.y = Math.PI / 2; cut.position.y = 4.1; scene.add(cut);

  let s = -7, sTarget = -7, yaw = -0.42, yawT = -0.42, auto = true, t0 = performance.now();
  function setSplit(v) { sTarget = -6.6 + (v / 100) * 13.2; kick(); }
  function setTint(k) { mats[0].wall.color.set(tints[k]); kick(); }

  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h; camera.fov = camera.aspect < 1.2 ? 40 : 32; camera.updateProjectionMatrix();
    kick();
  }
  addEventListener('resize', resize);
  let drag = null;
  canvas.addEventListener('pointerdown', (e) => { drag = { x: e.clientX, yaw: yawT }; auto = false; canvas.setPointerCapture(e.pointerId); canvas.style.cursor = 'grabbing'; });
  canvas.addEventListener('pointermove', (e) => { if (!drag) return; yawT = Math.max(-1.1, Math.min(1.1, drag.yaw + (e.clientX - drag.x) * 0.006)); kick(); });
  const end = () => { drag = null; canvas.style.cursor = 'grab'; };
  canvas.addEventListener('pointerup', end); canvas.addEventListener('pointercancel', end);

  let raf = 0, idle = 0;
  const isVisible = watch(canvas, () => kick());
  function kick() { idle = 0; if (!raf) raf = requestAnimationFrame(frame); }
  function frame(now) {
    raf = 0;
    if (!isVisible()) return;
    if (auto && !reduced) yawT = -0.42 + Math.sin((now - t0) / 4200) * 0.28;
    yaw += (yawT - yaw) * 0.08; s += (sTarget - s) * 0.12;
    rig.rotation.y = yaw;
    planeAfter.constant = s; planeBefore.constant = -s; cut.position.x = s;
    camera.position.set(0, 4.4, 17.5); camera.lookAt(0, 2.7, 0);
    renderer.render(scene, camera);
    if ((auto && !reduced) || Math.abs(sTarget - s) > 0.002 || Math.abs(yawT - yaw) > 0.002 || idle++ < 20) raf = requestAnimationFrame(frame);
  }
  resize();
  return { setSplit, setTint };
}
