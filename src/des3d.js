// Plateau de dés 3D pour JDR Fable : three.js (rendu) + cannon-es (physique)
import * as THREE from "three";
import * as CANNON from "cannon-es";

// ---------------------------------------------------------------- géométrie des dés
// Chaque dé est décrit par ses sommets et ses faces (polygones), utilisés à la fois
// pour le rendu et pour la physique. La valeur lue est celle de la face du dessus.
const PHI = (1 + Math.sqrt(5)) / 2;

function fromThree(geo) {
  // regroupe les triangles d'une géométrie three.js en faces planes
  const g = geo.toNonIndexed(), p = g.attributes.position, verts = [], key = v => v.toArray().map(x => x.toFixed(4)).join(",");
  const idx = new Map(), tris = [];
  for (let i = 0; i < p.count; i += 3) {
    const t = [];
    for (let k = 0; k < 3; k++) {
      const v = new THREE.Vector3().fromBufferAttribute(p, i + k), kk = key(v);
      if (!idx.has(kk)) { idx.set(kk, verts.length); verts.push(v); }
      t.push(idx.get(kk));
    }
    tris.push(t);
  }
  const groups = [];
  for (const t of tris) {
    const n = new THREE.Vector3().subVectors(verts[t[1]], verts[t[0]]).cross(new THREE.Vector3().subVectors(verts[t[2]], verts[t[0]])).normalize();
    let gr = groups.find(G => G.n.dot(n) > 0.999);
    if (!gr) { gr = { n, ids: new Set() }; groups.push(gr); }
    t.forEach(i => gr.ids.add(i));
  }
  return { verts, faces: groups.map(G => [...G.ids]) };
}
function d10Shape() {
  const H = 1, h = H * (1 - Math.cos(Math.PI / 5)) / (1 + Math.cos(Math.PI / 5)), verts = [];
  for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5; verts.push(new THREE.Vector3(Math.cos(a), i % 2 ? -h : h, Math.sin(a))); }
  verts.push(new THREE.Vector3(0, H, 0), new THREE.Vector3(0, -H, 0));
  const faces = [];
  for (let k = 0; k < 5; k++) {
    const a = 2 * k, w = i => i % 10;
    faces.push([10, a, w(a + 1), w(a + 2)]);
    faces.push([11, w(a + 1), w(a + 2), w(a + 3)]);
  }
  return { verts, faces };
}
// remet chaque face en ordre circulaire, tourné vers l'extérieur
function orderFaces(shape) {
  shape.faces = shape.faces.map(f => {
    const c = new THREE.Vector3(); f.forEach(i => c.add(shape.verts[i])); c.divideScalar(f.length);
    const n = c.clone().normalize();
    const u = new THREE.Vector3().subVectors(shape.verts[f[0]], c).normalize(), w = new THREE.Vector3().crossVectors(n, u);
    return f.slice().sort((a, b) => {
      const pa = new THREE.Vector3().subVectors(shape.verts[a], c), pb = new THREE.Vector3().subVectors(shape.verts[b], c);
      return Math.atan2(pa.dot(w), pa.dot(u)) - Math.atan2(pb.dot(w), pb.dot(u));
    });
  });
  return shape;
}
function shapeFor(t) {
  let s;
  if (t === 4) s = fromThree(new THREE.TetrahedronGeometry(1));
  else if (t === 6) s = fromThree(new THREE.BoxGeometry(1.3, 1.3, 1.3));
  else if (t === 8) s = fromThree(new THREE.OctahedronGeometry(1));
  else if (t === 10 || t === 100) s = d10Shape();
  else if (t === 12) s = fromThree(new THREE.DodecahedronGeometry(1));
  else s = fromThree(new THREE.IcosahedronGeometry(1));
  return orderFaces(s);
}
const SIZE = { 4: 1.25, 6: 0.82, 8: 1.02, 10: 0.95, 100: 0.95, 12: 1.0, 20: 1.05 };

// valeurs des faces : faces opposées = n+1 comme sur de vrais dés
function faceValues(t, shape) {
  const n = shape.faces.length, vals = new Array(n).fill(0);
  if (t === 10 || t === 100) { // ordre alterné haut/bas
    return shape.faces.map((f, i) => (i % 2 ? 9 - (i >> 1) * 2 : (i >> 1) * 2 + 1) % 10);
  }
  const N = shape.faces.map(f => { const c = new THREE.Vector3(); f.forEach(i => c.add(shape.verts[i])); return c.normalize(); });
  let next = 1;
  for (let i = 0; i < n; i++) {
    if (vals[i]) continue;
    vals[i] = next;
    const o = N.findIndex((m, j) => !vals[j] && m.dot(N[i]) < -0.999);
    if (o >= 0) vals[o] = n + 1 - next;
    next++;
  }
  return vals;
}
const label = (t, v) => t === 100 ? (v === 0 ? "00" : v + "0") : t === 10 ? String(v) : String(v);

// ---------------------------------------------------------------- textures des faces
const THEMES = {
  nuit: { nom: "Nuit & Or", face: "#141a33", face2: "#252d52", ink: "#f1d9a0", edge: "#8a6a2e", grain: "rgba(255,255,255,A)", metal: .25 },
  amethyste: { nom: "Améthyste", face: "#2a0f52", face2: "#6b3cba", ink: "#f3d27a", edge: "#d4af6b", grain: "rgba(255,230,255,A)", metal: .3, paillettes: true },
  kuro: { nom: "Kuro", face: "#050505", face2: "#1c1c1f", ink: "#ff2433", stroke: "#ffffff", edge: "#b3121d", grain: "rgba(255,255,255,A)", metal: .1, vent: true },
  braise: { nom: "Braise", face: "#d4581a", face2: "#ff9b3d", ink: "#0f3a8a", stroke: "rgba(255,255,255,.55)", edge: "#123a7a", grain: "rgba(255,240,200,A)", metal: .12 },
  ivoire: { nom: "Ivoire", face: "#d9d2c3", face2: "#fbf8f1", ink: "#16130f", edge: "#b8924f", grain: "rgba(0,0,0,A)", metal: .05, marbre: true }
};
let themeId = "nuit"; try { const t = localStorage.getItem("jdr_des_theme"); if (THEMES[t]) themeId = t; } catch (e) { }
const STYLE = () => THEMES[themeId];
function windSwirls(g, S) {
  // rafales de vent : volutes rouges en spirale (motif original)
  g.save(); g.strokeStyle = "rgba(170,14,26,.6)"; g.lineCap = "round";
  const coins = [[.18, .2], [.8, .22], [.2, .8], [.82, .78]].sort(() => Math.random() - .5);
  for (let k = 0; k < 2; k++) {
    const cx = S * coins[k][0], cy = S * coins[k][1], r0 = S * (.06 + Math.random() * .05), dir = Math.random() < .5 ? 1 : -1, a0 = Math.random() * 6.28;
    g.lineWidth = S * (.012 + Math.random() * .01); g.beginPath();
    for (let t = 0; t < 3.6 * Math.PI; t += .08) { const r = r0 * (1 + t * .38), a = a0 + dir * t; const x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r * .8; t ? g.lineTo(x, y) : g.moveTo(x, y); }
    g.stroke();
    g.lineWidth = S * .008; g.beginPath(); const L = S * (.25 + Math.random() * .2); g.moveTo(cx - L, cy + r0 * 2.2); g.quadraticCurveTo(cx, cy + r0 * 3.2, cx + L, cy + r0 * 1.6); g.stroke();
  }
  g.restore();
}
function marbleVeins(g, S) {
  g.save();
  for (let k = 0; k < 5; k++) {
    g.strokeStyle = `rgba(90,80,70,${.08 + Math.random() * .12})`; g.lineWidth = .6 + Math.random() * 1.8; g.beginPath();
    let x = Math.random() * S, y = 0; g.moveTo(x, y);
    while (y < S) { x += (Math.random() - .5) * 26; y += 8 + Math.random() * 14; g.lineTo(x, y); }
    g.stroke();
  }
  g.restore();
}
function faceTexture(txt, opt = {}) {
  const T = STYLE(), S = 256, c = document.createElement("canvas"); c.width = c.height = S;
  const g = c.getContext("2d");
  const gr = g.createRadialGradient(S * .45, S * .4, S * .05, S / 2, S / 2, S * .75);
  gr.addColorStop(0, T.face2); gr.addColorStop(1, T.face);
  g.fillStyle = gr; g.fillRect(0, 0, S, S);
  if (T.marbre) marbleVeins(g, S);
  if (T.vent) windSwirls(g, S);
  // grain discret façon résine
  for (let i = 0; i < 900; i++) { g.fillStyle = T.grain.replace("A", (Math.random() * .04).toFixed(3)); g.fillRect(Math.random() * S, Math.random() * S, 2, 2); }
  if (T.paillettes) for (let i = 0; i < 70; i++) { g.fillStyle = `rgba(255,${200 + Math.random() * 55 | 0},${120 + Math.random() * 100 | 0},${.3 + Math.random() * .5})`; const r = Math.random() * 1.6 + .4; g.beginPath(); g.arc(Math.random() * S, Math.random() * S, r, 0, 6.3); g.fill(); }
  g.fillStyle = T.ink; g.textAlign = "center"; g.textBaseline = "middle";
  g.shadowColor = T.marbre || T.face === "#d4581a" ? "rgba(0,0,0,.25)" : "rgba(0,0,0,.8)"; g.shadowBlur = 6; g.shadowOffsetY = 2;
  const ecrire = (t, x, y) => { if (T.stroke) { g.save(); g.shadowColor = "transparent"; g.lineWidth = S * .025; g.strokeStyle = T.stroke; g.lineJoin = "round"; g.strokeText(t, x, y); g.restore(); } g.fillText(t, x, y); };
  if (opt.d4) {
    // d4 : un chiffre près de chaque coin, lisible depuis ce coin
    opt.d4.forEach(({ x, y, v }) => {
      g.save(); g.translate(x * S, (1 - y) * S);
      g.rotate(Math.atan2(x - .5, (y - opt.cy)) );
      g.font = `700 ${S * .27}px Cinzel, Georgia, serif`; ecrire(v, 0, S * .03); g.restore();
    });
  } else {
    const fs = S * (opt.scale || .42);
    g.font = `700 ${fs}px Cinzel, Georgia, serif`;
    ecrire(txt, S / 2, S / 2 + fs * .04);
    if (opt.under) { g.fillRect(S / 2 - fs * .25, S / 2 + fs * .45, fs * .5, fs * .07); }
  }
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
  return tex;
}

// ---------------------------------------------------------------- construction d'un dé
function buildDie(t) {
  const shape = shapeFor(t), sc = SIZE[t];
  const verts = shape.verts.map(v => v.clone().multiplyScalar(sc));
  const vals = t === 4 ? null : faceValues(t, shape);
  const pos = [], uv = [], norm = [], groups = [], info = [];
  const faceNormals = [];
  // d4 : valeur par sommet, on lit le sommet du haut
  const vVal = t === 4 ? verts.map((_, i) => i + 1) : null;
  shape.faces.forEach((f, fi) => {
    const P = f.map(i => verts[i]);
    const c = new THREE.Vector3(); P.forEach(p => c.add(p)); c.divideScalar(P.length);
    const n = new THREE.Vector3().subVectors(P[1], P[0]).cross(new THREE.Vector3().subVectors(P[2], P[0])).normalize();
    if (n.dot(c) < 0) { n.negate(); P.reverse(); f.reverse(); }
    faceNormals.push(n.clone());
    // repère 2D du plan de la face, « haut » orienté vers le 1er sommet
    const up = new THREE.Vector3().subVectors(P[0], c).normalize(), right = new THREE.Vector3().crossVectors(up, n).normalize();
    const R = Math.max(...P.map(p => p.distanceTo(c)));
    const to2 = p => { const d = new THREE.Vector3().subVectors(p, c); return [.5 + d.dot(right) / (2 * R) * .98, .5 + d.dot(up) / (2 * R) * .98]; };
    const start = pos.length / 3;
    for (let k = 1; k < P.length - 1; k++) {
      [P[0], P[k], P[k + 1]].forEach(p => { pos.push(p.x, p.y, p.z); norm.push(n.x, n.y, n.z); uv.push(...to2(p)); });
    }
    groups.push([start, pos.length / 3 - start, fi]);
    if (t === 4) {
      const pts = P.map((p, k) => { const [x, y] = to2(p); return { x: .5 + (x - .5) * .56, y: .5 + (y - .5) * .56, v: String(vVal[f[k]]) }; });
      info.push(["", { d4: pts, cy: .5 }]);
    } else {
      const v = vals[fi], txt = label(t, v);
      const scale = t === 6 ? .5 : t === 20 ? .3 : t === 8 ? .38 : t === 12 ? .38 : (t === 10 ? .36 : .3);
      info.push([txt, { scale, under: (t !== 100 && t !== 6 && (txt === "6" || txt === "9")) }]);
    }
  });
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute("normal", new THREE.Float32BufferAttribute(norm, 3));
  geo.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  groups.forEach(([s, c, m]) => geo.addGroup(s, c, m));
  const mesh = new THREE.Mesh(geo, []);
  mesh.castShadow = true;
  const edges = new THREE.LineSegments(new THREE.EdgesGeometry(geo, 10), new THREE.LineBasicMaterial({ transparent: true, opacity: .9 }));
  mesh.add(edges);
  // physique
  const cv = verts.map(v => new CANNON.Vec3(v.x, v.y, v.z));
  const body = new CANNON.Body({ mass: 1, material: diceMat, shape: new CANNON.ConvexPolyhedron({ vertices: cv, faces: shape.faces }), sleepSpeedLimit: .12, sleepTimeLimit: .35, angularDamping: .12, linearDamping: .08 });
  body.allowSleep = true;
  const d = { t, mesh, body, edges, info, faceNormals, vals, vVal, faces: shape.faces, verts };
  skin(d);
  return d;
}
function skin(d) {
  const T = STYLE();
  if (Array.isArray(d.mesh.material)) d.mesh.material.forEach(m => { m.map && m.map.dispose(); m.dispose(); });
  d.mesh.material = d.info.map(([txt, opt]) => new THREE.MeshStandardMaterial({ map: faceTexture(txt, opt), roughness: T.marbre ? .2 : .32, metalness: T.metal }));
  d.edges.material.color.set(T.edge);
}
function setTheme(id) {
  if (!THEMES[id]) return; themeId = id; try { localStorage.setItem("jdr_des_theme", id); } catch (e) { }
  dice.forEach(skin);
  document.querySelectorAll("[data-theme]").forEach(b => b.classList.toggle("on", b.dataset.theme === id));
}
function readDie(d) {
  const q = new THREE.Quaternion(d.body.quaternion.x, d.body.quaternion.y, d.body.quaternion.z, d.body.quaternion.w);
  if (d.t === 4) { // sommet le plus haut
    let best = -1e9, v = 1;
    d.verts.forEach((p, i) => { const y = p.clone().applyQuaternion(q).y; if (y > best) { best = y; v = d.vVal[i]; } });
    return v;
  }
  let best = -2, fi = 0;
  d.faceNormals.forEach((n, i) => { const y = n.clone().applyQuaternion(q).y; if (y > best) { best = y; fi = i; } });
  const v = d.vals[fi];
  if (d.t === 10) return v === 0 ? 10 : v;
  if (d.t === 100) return v * 10; // dizaines (00 = 0)
  return v;
}

// ---------------------------------------------------------------- scène
// ---------------------------------------------------------------- fenêtre
const TYPES = [4, 6, 8, 10, 12, 20, 100];
const ov = document.createElement("div"); ov.className = "dz-ov"; ov.hidden = true;
ov.innerHTML = '<div class="dz-box"><div class="dz-head"><b>🎲 Plateau de dés</b><span class="dz-ctx"></span><button class="dz-x" aria-label="Fermer">✕</button></div>' +
  '<div class="dz-plateau"><canvas class="dz-c3d"></canvas><div class="dz-astuce">Pose le doigt sur le tapis ou sur un dé, secoue, relâche pour lancer</div>' +
  '<div class="dz-res"><div class="dz-reslabel"></div><div class="dz-total"></div><div class="dz-detail"></div><button class="dz-use" hidden>✓ Utiliser ce résultat</button></div></div>' +
  '<div class="dz-panneau"><div class="dz-des">' + TYPES.map(t => '<button data-de="' + t + '">' + (t === 100 ? "d%" : "d" + t) + '<i></i></button>').join("") + '</div>' +
  '<div class="dz-ligne"><div class="dz-formule"></div><div class="dz-mod"><button class="dz-modm">−</button><span class="dz-modv">+0</span><button class="dz-modp">+</button></div><button class="dz-vider">Vider</button></div>' +
  '<div class="dz-coloris"></div><button class="dz-lancer">LANCER</button><ul class="dz-histo"></ul></div></div>';
document.body.appendChild(ov);
const $ = s => ov.querySelector(s);
const wrap = $(".dz-plateau"), canvas = $(".dz-c3d");
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.15;
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(32, 1, .1, 200);
scene.add(new THREE.HemisphereLight(0xfff1d6, 0x1a2140, .9));
const sun = new THREE.DirectionalLight(0xffe2b0, 2.2);
sun.position.set(-6, 18, 8); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024);
Object.assign(sun.shadow.camera, { left: -14, right: 14, top: 14, bottom: -14, near: 1, far: 50 }); sun.shadow.bias = -0.0008;
scene.add(sun);
const rim = new THREE.PointLight(0x8f7bff, 18, 30); rim.position.set(7, 6, -6); scene.add(rim);

// tapis de feutrine
function feltTexture() {
  const S = 512, c = document.createElement("canvas"); c.width = c.height = S; const g = c.getContext("2d");
  g.fillStyle = "#16324a"; g.fillRect(0, 0, S, S);
  for (let i = 0; i < 26000; i++) { const a = Math.random(); g.fillStyle = a > .5 ? `rgba(120,180,220,${Math.random() * .06})` : `rgba(0,0,0,${Math.random() * .12})`; g.fillRect(Math.random() * S, Math.random() * S, 1 + Math.random() * 2, 1); }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(3, 3); t.colorSpace = THREE.SRGBColorSpace; return t;
}
function emblemTexture() {
  // rosace dorée discrète au centre du tapis
  const S = 512, c = document.createElement("canvas"); c.width = c.height = S; const g = c.getContext("2d");
  g.translate(S / 2, S / 2); g.strokeStyle = "rgba(212,175,107,.22)"; g.lineWidth = 3;
  [210, 196, 120].forEach(r => { g.beginPath(); g.arc(0, 0, r, 0, Math.PI * 2); g.stroke(); });
  for (let i = 0; i < 16; i++) { g.rotate(Math.PI / 8); g.beginPath(); g.moveTo(0, 120); g.lineTo(0, i % 2 ? 160 : 196); g.stroke(); }
  g.rotate(Math.PI / 4); g.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, r = i % 2 ? 40 : 110; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.closePath(); g.stroke();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
const felt = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), new THREE.MeshStandardMaterial({ map: feltTexture(), roughness: 1 }));
felt.rotation.x = -Math.PI / 2; felt.receiveShadow = true; scene.add(felt);
const emblem = new THREE.Mesh(new THREE.PlaneGeometry(9, 9), new THREE.MeshBasicMaterial({ map: emblemTexture(), transparent: true, depthWrite: false }));
emblem.rotation.x = -Math.PI / 2; emblem.position.y = .01; scene.add(emblem);

// monde physique
const world = new CANNON.World({ gravity: new CANNON.Vec3(0, -38, 0) });
world.allowSleep = true; world.broadphase = new CANNON.SAPBroadphase(world);
world.defaultContactMaterial.friction = .3;
const diceMat = new CANNON.Material("de"), floorMat = new CANNON.Material("tapis"), wallMat = new CANNON.Material("bord");
world.addContactMaterial(new CANNON.ContactMaterial(diceMat, floorMat, { friction: .32, restitution: .38 }));
world.addContactMaterial(new CANNON.ContactMaterial(diceMat, wallMat, { friction: .05, restitution: .62 }));
world.addContactMaterial(new CANNON.ContactMaterial(diceMat, diceMat, { friction: .1, restitution: .5 }));
const floor = new CANNON.Body({ mass: 0, material: floorMat, shape: new CANNON.Plane() });
floor.quaternion.setFromEuler(-Math.PI / 2, 0, 0); world.addBody(floor);
let walls = [], HALF = { x: 6, z: 8 };
function setWalls() {
  walls.forEach(w => world.removeBody(w)); walls = [];
  const mk = (x, z, rot) => { const b = new CANNON.Body({ mass: 0, material: wallMat, shape: new CANNON.Plane() }); b.position.set(x, 0, z); b.quaternion.setFromEuler(0, rot, 0); world.addBody(b); walls.push(b); };
  mk(-HALF.x, 0, Math.PI / 2); mk(HALF.x, 0, -Math.PI / 2); mk(0, -HALF.z, 0); mk(0, HALF.z, Math.PI);
  const top = new CANNON.Body({ mass: 0, material: wallMat, shape: new CANNON.Plane() }); top.position.set(0, 16, 0); top.quaternion.setFromEuler(Math.PI / 2, 0, 0); world.addBody(top); walls.push(top);
}
function resize() {
  const w = wrap.clientWidth, h = wrap.clientHeight;
  renderer.setSize(w, h, false); camera.aspect = w / h;
  // caméra en plongée : on cadre un tapis dont la taille suit le format de la fenêtre
  const dist = 22; camera.position.set(0, dist, dist * .1); camera.lookAt(0, 0, .15); camera.updateProjectionMatrix();
  const vh = 2 * dist * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * .92;
  HALF = { x: Math.max(3.5, vh * camera.aspect / 2 - .4), z: Math.max(3.5, vh / 2 - .6) };
  setWalls();
}
new ResizeObserver(() => { if (!ov.hidden) resize(); }).observe(wrap);

// ---------------------------------------------------------------- son (synthétisé, aucun fichier)
let actx = null, lastClack = 0;
function clack(force) {
  if (!actx) return; const now = actx.currentTime; if (now - lastClack < .03) return; lastClack = now;
  const v = Math.min(1, force / 14); if (v < .05) return;
  const len = .06, buf = actx.createBuffer(1, actx.sampleRate * len, actx.sampleRate), d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 6);
  const s = actx.createBufferSource(); s.buffer = buf;
  const f = actx.createBiquadFilter(); f.type = "bandpass"; f.frequency.value = 1800 + Math.random() * 2200; f.Q.value = 1.4;
  const gn = actx.createGain(); gn.gain.value = .55 * v;
  s.connect(f).connect(gn).connect(actx.destination); s.start(now);
}

// ---------------------------------------------------------------- lancer
let dice = [], rolling = false, settleT = 0, rollT = 0, onDone = null;
function clearDice() { dice.forEach(d => { scene.remove(d.mesh); world.removeBody(d.body); }); dice = []; }
function throwDice(list, dir) {
  clearDice(); rolling = true; settleT = 0; rollT = 0; chaine = list.map(() => []);
  const ang = dir ? Math.atan2(dir.y, dir.x) : (Math.random() * .6 - .3) - Math.PI / 2;
  const power = dir ? Math.min(1.6, Math.max(.7, dir.p)) : 1;
  const vx = Math.cos(ang), vz = -Math.sin(ang);
  list.forEach((t, i) => {
    const d = buildDie(t); d.src = i; d.frais = true; dice.push(d); scene.add(d.mesh); world.addBody(d.body);
    // départ depuis le bord opposé à la direction du lancer
    d.body.position.set(-vx * (HALF.x - 1.5) + (Math.random() - .5) * 3, 3 + i * .7, -vz * (HALF.z - 1.5) + (Math.random() - .5) * 3);
    d.body.quaternion.setFromEuler(Math.random() * 6.28, Math.random() * 6.28, Math.random() * 6.28);
    const sp = (22 + Math.random() * 8) * power;
    d.body.velocity.set(vx * sp + (Math.random() - .5) * 4, -2 - Math.random() * 3, vz * sp + (Math.random() - .5) * 4);
    d.body.angularVelocity.set((Math.random() - .5) * 30, (Math.random() - .5) * 30, (Math.random() - .5) * 30);
    d.body.addEventListener("collide", e => clack(Math.abs(e.contact.getImpactVelocityAlongNormal())));
  });
}
function allStill() { return dice.every(d => d.body.sleepState === CANNON.Body.SLEEPING || (d.body.velocity.length() < .08 && d.body.angularVelocity.length() < .1)); }

// boucle
const clock = new THREE.Clock();
function boucle() {
  const dt = Math.min(.05, clock.getDelta());
  world.step(1 / 120, dt, 6);
  dice.forEach(d => { d.mesh.position.copy(d.body.position); d.mesh.quaternion.copy(d.body.quaternion); });
  if (rolling && !held) {
    rollT += dt;
    const calme = dice.every(d => d.body.velocity.length() < .6 && d.body.angularVelocity.length() < .8);
    settleT = allStill() ? settleT + dt : 0;
    // sécurité : un dé qui tremblote contre un bord ou un autre dé ne bloque jamais le résultat
    if (settleT > .35 || (rollT > 5 && calme) || rollT > 8) { rolling = false; dice.forEach(d => { d.body.velocity.setZero(); d.body.angularVelocity.setZero(); d.body.sleep(); }); finish(); }
  }
  renderer.render(scene, camera);
}

// ---------------------------------------------------------------- interface
const pool = {}; TYPES.forEach(t => pool[t] = 0);
let mod = 0, ordre = null, lastRes = null, explose = false, chaine = null;
// ordre imposé (jet d'attaque) : les résultats reviennent dans le même ordre que les dés demandés
function poolList() { if (ordre) return ordre.slice(); const L = []; TYPES.forEach(t => { for (let i = 0; i < pool[t]; i++) L.push(t); }); return L; }
function formula() {
  const parts = TYPES.filter(t => pool[t]).map(t => pool[t] + "d" + (t === 100 ? "%" : t));
  return (parts.join(" + ") || "Choisis tes dés") + (mod ? (mod > 0 ? " + " : " − ") + Math.abs(mod) : "");
}
function refresh() {
  ov.querySelectorAll("[data-de]").forEach(b => { const n = pool[+b.dataset.de]; b.querySelector("i").textContent = n || ""; b.classList.toggle("on", n > 0); });
  $(".dz-formule").textContent = formula(); $(".dz-modv").textContent = (mod >= 0 ? "+" : "−") + Math.abs(mod);
  $(".dz-lancer").disabled = !poolList().length;
}
function libre() { if (ordre) { ordre = null; onDone = null; explose = false; $(".dz-ctx").textContent = ""; } }
ov.querySelectorAll("[data-de]").forEach(b => {
  b.addEventListener("click", () => { if (poolList().length >= 12) return; libre(); pool[+b.dataset.de]++; refresh(); });
  b.addEventListener("contextmenu", e => { e.preventDefault(); libre(); pool[+b.dataset.de] = Math.max(0, pool[+b.dataset.de] - 1); refresh(); });
  let lp; b.addEventListener("touchstart", () => { lp = setTimeout(() => { libre(); pool[+b.dataset.de] = Math.max(0, pool[+b.dataset.de] - 1); refresh(); lp = "done"; }, 450); }, { passive: true });
  b.addEventListener("touchend", e => { if (lp === "done") { e.preventDefault(); } clearTimeout(lp); lp = null; });
});
$(".dz-vider").onclick = () => { libre(); TYPES.forEach(t => pool[t] = 0); mod = 0; refresh(); };
$(".dz-modm").onclick = () => { mod--; refresh(); }; $(".dz-modp").onclick = () => { mod++; refresh(); };
function audioOn() { try { actx = actx || new (window.AudioContext || window.webkitAudioContext)(); if (actx.state === "suspended") actx.resume(); } catch (e) { } }
function go(dir) {
  const L = poolList(); if (!L.length || rolling || held) return; audioOn();
  $(".dz-res").classList.remove("show", "crit", "fumble"); $(".dz-astuce").style.opacity = 0; throwDice(L, dir);
}
$(".dz-lancer").onclick = () => go(null);

// ---------------------------------------------------------------- prendre les dés dans les doigts
// Doigt posé sur un dé (ou sur le tapis) : les dés viennent dans la main et suivent le doigt
// en s'entrechoquant. On relâche : ils partent avec la vitesse et la direction du geste.
const ray = new THREE.Raycaster(), HOLD_Y = 3.2, holdPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -HOLD_Y);
let held = null; // { target, samples:[{p,t}], offs }
function pointerWorld(e) {
  const r = canvas.getBoundingClientRect();
  const m = new THREE.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
  ray.setFromCamera(m, camera);
  const p = new THREE.Vector3(); ray.ray.intersectPlane(holdPlane, p);
  p.x = THREE.MathUtils.clamp(p.x, -HALF.x + 1.2, HALF.x - 1.2); p.z = THREE.MathUtils.clamp(p.z, -HALF.z + 1.2, HALF.z - 1.2);
  return { p, m };
}
function hitsDie(m) { ray.setFromCamera(m, camera); return dice.length && ray.intersectObjects(dice.map(d => d.mesh), false).length > 0; }
function grab(e) {
  if (rolling && !held) { /* on peut rattraper des dés qui roulent encore */ }
  const { p, m } = pointerWorld(e);
  const surDe = hitsDie(m) && !dice.some(d => d.extra);
  if (!surDe) { // nouveaux dés pris dans la réserve
    const L = poolList(); if (!L.length) { pool[20] = 1; refresh(); }
    clearDice(); poolList().forEach((t, i) => { const d = buildDie(t); d.src = i; dice.push(d); scene.add(d.mesh); world.addBody(d.body);
      d.body.position.set(p.x + (Math.random() - .5), HOLD_Y + Math.random(), p.z + (Math.random() - .5));
      d.body.quaternion.setFromEuler(Math.random() * 6.28, Math.random() * 6.28, Math.random() * 6.28);
      d.body.addEventListener("collide", ev => clack(Math.abs(ev.contact.getImpactVelocityAlongNormal()))); });
  }
  const n = dice.length, rr = .55 * Math.sqrt(n);
  held = { target: p, samples: [{ p: p.clone(), t: performance.now() }], offs: dice.map((d, i) => { const a = i / n * Math.PI * 2; return n === 1 ? new THREE.Vector3() : new THREE.Vector3(Math.cos(a) * rr, (i % 2) * .5, Math.sin(a) * rr); }) };
  rolling = false; settleT = 0; chaine = dice.map(() => []); dice.forEach((d, i) => { d.src = i; d.frais = true; });
  dice.forEach(d => { d.body.wakeUp(); d.body.angularVelocity.set((Math.random() - .5) * 8, (Math.random() - .5) * 8, (Math.random() - .5) * 8); });
  $(".dz-res").classList.remove("show", "crit", "fumble"); $(".dz-astuce").style.opacity = 0;
  canvas.style.cursor = "grabbing";
}
world.addEventListener("preStep", () => {
  if (!held) return;
  dice.forEach((d, i) => {
    const b = d.body, tx = held.target.x + held.offs[i].x, ty = held.target.y + held.offs[i].y, tz = held.target.z + held.offs[i].z;
    // ressort vers le doigt + annulation de la gravité : les dés flottent et se cognent dans la main
    b.velocity.set((tx - b.position.x) * 14, (ty - b.position.y) * 14, (tz - b.position.z) * 14);
    b.angularVelocity.scale(.985, b.angularVelocity);
    if (b.angularVelocity.length() < 4) b.angularVelocity.set(b.angularVelocity.x + (Math.random() - .5) * 2, b.angularVelocity.y + (Math.random() - .5) * 2, b.angularVelocity.z + (Math.random() - .5) * 2);
  });
});
canvas.addEventListener("pointerdown", e => {
  if (e.button > 0) return; audioOn();
  try { canvas.setPointerCapture(e.pointerId); } catch (er) { }
  grab(e);
});
canvas.addEventListener("pointermove", e => {
  if (!held) return;
  const { p } = pointerWorld(e), now = performance.now(), prev = held.samples[held.samples.length - 1];
  held.target = p; held.samples.push({ p: p.clone(), t: now }); held.samples = held.samples.filter(s => now - s.t < 90);
  // secouer fait tourner les dés dans la main
  const sp = prev ? p.distanceTo(prev.p) / Math.max(1, now - prev.t) * 1000 : 0;
  if (sp > 8) dice.forEach(d => { const w = d.body.angularVelocity; w.set(w.x + (Math.random() - .5) * sp * .15, w.y + (Math.random() - .5) * sp * .15, w.z + (Math.random() - .5) * sp * .15); });
});
function release(e) {
  if (!held) return;
  const now = performance.now(), S = held.samples.filter(s => now - s.t < 90);
  let v = new THREE.Vector3();
  if (S.length >= 2) { const a = S[0], b = S[S.length - 1]; v = b.p.clone().sub(a.p).divideScalar(Math.max(8, b.t - a.t) / 1000); }
  v.y = 0; let sp = v.length();
  if (sp > 48) { v.multiplyScalar(48 / sp); sp = 48; }
  held = null; canvas.style.cursor = "";
  dice.forEach(d => {
    const b = d.body;
    // lâché sans élan : les dés tombent en tournant ; avec élan : ils partent dans la direction du geste
    b.velocity.set(v.x * (.9 + Math.random() * .2) + (Math.random() - .5) * 2, -3 - Math.random() * 3, v.z * (.9 + Math.random() * .2) + (Math.random() - .5) * 2);
    const spin = 10 + sp * .6;
    b.angularVelocity.set((Math.random() - .5) * spin * 2, (Math.random() - .5) * spin * 2, (Math.random() - .5) * spin * 2);
  });
  rolling = true; settleT = 0; rollT = 0;
}
canvas.addEventListener("pointerup", release);
canvas.addEventListener("pointercancel", release);
canvas.addEventListener("pointerleave", e => { if (held && e.pointerType === "mouse") release(e); });
// secouer le téléphone
let lastShake = 0;
window.addEventListener("devicemotion", e => {
  if (!ouvert || held) return;
  const a = e.accelerationIncludingGravity; if (!a) return;
  const f = Math.hypot(a.x || 0, a.y || 0, a.z || 0);
  if (f > 28 && performance.now() - lastShake > 1500) { lastShake = performance.now(); if (!poolList().length) { pool[20] = 1; refresh(); } go(null); }
});

const maxDe = t => t === 100 ? 0 : t;
function relance(d0) {
  // un dé au max : un nouveau dé du même type roule sur le tapis et s'ajoute au premier
  const d = buildDie(d0.t); d.src = d0.src; d.frais = true; d.extra = true; dice.push(d); scene.add(d.mesh); world.addBody(d.body);
  const p = d0.body.position, a = Math.random() * Math.PI * 2;
  d.body.position.set(THREE.MathUtils.clamp(p.x + Math.cos(a) * 2, -HALF.x + 1.5, HALF.x - 1.5), 4.5, THREE.MathUtils.clamp(p.z + Math.sin(a) * 2, -HALF.z + 1.5, HALF.z - 1.5));
  d.body.quaternion.setFromEuler(Math.random() * 6.28, Math.random() * 6.28, Math.random() * 6.28);
  d.body.velocity.set(-p.x * 1.2 + (Math.random() - .5) * 8, -4, -p.z * 1.2 + (Math.random() - .5) * 8);
  d.body.angularVelocity.set((Math.random() - .5) * 30, (Math.random() - .5) * 30, (Math.random() - .5) * 30);
  d.body.addEventListener("collide", e => clack(Math.abs(e.contact.getImpactVelocityAlongNormal())));
  d0.mesh.traverse(o => { if (o.material && o.material.color && o.isLineSegments) o.material.color.set("#ff5a3c"); });
}
function finish() {
  if (!chaine || chaine.length !== dice.filter(d => !d.extra).length) chaine = dice.filter(d => !d.extra).map(() => []);
  let relances = 0;
  dice.filter(d => d.frais).forEach(d => { d.frais = false; const v = readDie(d); d.val = v; chaine[d.src].push(v);
    if (explose && maxDe(d.t) && v === maxDe(d.t) && dice.length < 30) { relance(d); relances++; } });
  if (relances) { $(".dz-reslabel").textContent = "💥 Dé explosif ! On relance…"; $(".dz-total").textContent = ""; $(".dz-detail").innerHTML = ""; $(".dz-res").classList.add("show", "crit"); rolling = true; settleT = 0; rollT = 0; if (navigator.vibrate) try { navigator.vibrate(40); } catch (e) { } return; }
  const base = dice.filter(d => !d.extra);
  const res = base.map((d, i) => ({ t: d.t, v: chaine[i].reduce((a, b) => a + b, 0), explo: chaine[i].length - 1, suite: chaine[i] }));
  // d100 + d10 lancés ensemble = un jet de pourcentage
  let total = res.reduce((s, r) => s + r.v, 0) + mod;
  const boom = res.some(r => r.explo);
  const nat = !explose && res.length === 1 && res[0].t === 20 ? res[0].v : null;
  const det = res.map(r => `<span class="dd${r.explo ? " d20c" : r.t === 20 && r.v === 20 && !explose ? " d20c" : r.t === 20 && r.v === 1 && !explose ? " d20f" : ""}"><small>d${r.t === 100 ? "%" : r.t}${r.explo ? " 💥" : ""}</small>${r.explo ? r.suite.join("+") : r.t === 100 ? String(r.v).padStart(2, "0") : r.v}</span>`).join("");
  $(".dz-total").textContent = total; $(".dz-detail").innerHTML = det + (mod ? `<span class="dd mod"><small>mod</small>${mod > 0 ? "+" : "−"}${Math.abs(mod)}</span>` : "");
  const R = $(".dz-res"); R.classList.add("show"); R.classList.toggle("crit", nat === 20 || boom); R.classList.toggle("fumble", nat === 1);
  $(".dz-reslabel").textContent = boom ? "💥 Critique ! Dés explosifs" : nat === 20 ? "Réussite critique !" : nat === 1 ? "Échec critique…" : formula();
  lastRes = { res, total }; $(".dz-use").hidden = !onDone;
  const h = $(".dz-histo"); h.insertAdjacentHTML("afterbegin", `<li><b>${total}</b><span>${formula()}</span></li>`); while (h.children.length > 6) h.lastChild.remove();
  if (navigator.vibrate) try { navigator.vibrate(nat === 20 || boom ? [40, 60, 40, 60, 120] : 25); } catch (e) { }
}
$(".dz-use").onclick = () => { if (onDone && lastRes) { const cb = onDone; fermer(); cb(lastRes.res, lastRes.total); } };
const PAST = { nuit: "radial-gradient(circle at 35% 30%,#3a4475,#141a33 70%);box-shadow:inset 0 0 0 2px #d4af6b", amethyste: "radial-gradient(circle at 35% 30%,#8b5bd9,#2a0f52 70%);box-shadow:inset 0 0 0 2px #f3d27a", kuro: "radial-gradient(circle at 35% 30%,#2a2a2e,#050505 70%);box-shadow:inset 0 0 0 2px #e01e2b", braise: "radial-gradient(circle at 35% 30%,#ffb066,#d4581a 70%);box-shadow:inset 0 0 0 2px #0f3a8a", ivoire: "radial-gradient(circle at 35% 30%,#ffffff,#d9d2c3 70%);box-shadow:inset 0 0 0 2px #b8924f" };
$(".dz-coloris").innerHTML = Object.entries(THEMES).map(([k, T]) => '<button data-theme="' + k + '"><span style="background:' + PAST[k] + '"></span>' + T.nom + '</button>').join("");
ov.querySelectorAll("[data-theme]").forEach(b => { b.onclick = () => setTheme(b.dataset.theme); b.classList.toggle("on", b.dataset.theme === themeId); });
// ---------------------------------------------------------------- ouverture / fermeture
let ouvert = false;
function fermer() {
  if (held) { held = null; }
  ov.hidden = true; ouvert = false; renderer.setAnimationLoop(null); onDone = null; ordre = null; explose = false;
  document.removeEventListener("keydown", echap);
}
const echap = e => { if (e.key === "Escape") fermer(); };
$(".dz-x").onclick = fermer;
ov.addEventListener("click", e => { if (e.target === ov) fermer(); });
// opts : { des:[types], titre, onResult(res,total) }
function ouvrir(opts = {}) {
  ov.hidden = false; ouvert = true; document.addEventListener("keydown", echap);
  $(".dz-res").classList.remove("show", "crit", "fumble"); $(".dz-use").hidden = true; $(".dz-astuce").style.opacity = "";
  if (opts.des && opts.des.length) {
    TYPES.forEach(t => pool[t] = 0); opts.des.forEach(t => pool[t] = (pool[t] || 0) + 1);
    ordre = opts.des.slice(); mod = 0; onDone = opts.onResult || null; clearDice();
  } else { ordre = null; onDone = null; if (!poolList().length) pool[20] = 1; }
  explose = !!opts.explose; $(".dz-ctx").textContent = (opts.titre || "") + (explose ? " · dés explosifs" : "");
  refresh(); requestAnimationFrame(() => { resize(); clock.getDelta(); renderer.setAnimationLoop(boucle); });
}
refresh();
window.JDRDes3D = { ouvrir, fermer };
