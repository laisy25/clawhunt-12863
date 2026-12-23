import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import './style.css';

/**
 * 半亩茶亭 —— 一个与主交付题隔离的独立能力样例。
 * 只依赖 three.js；所有几何、贴图、山体、树与水均由本文件程序化生成。
 */

const container = document.getElementById('scene');
const loading = document.getElementById('loading');
const sunSlider = document.getElementById('sunSlider');
const sunTime = document.getElementById('sunTime');
const roofToggle = document.getElementById('roofToggle');
const resetView = document.getElementById('resetView');

const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.8));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.04;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
container.appendChild(renderer.domElement);

const scene = new THREE.Scene();
scene.background = new THREE.Color(0xd3dcd5);
scene.fog = new THREE.Fog(0xd3dcd5, 36, 96);

const camera = new THREE.PerspectiveCamera(43, window.innerWidth / window.innerHeight, 0.1, 180);
const HOME = { pos: new THREE.Vector3(10.6, 6.8, 14.6), target: new THREE.Vector3(0, 2.25, -1.0) };
camera.position.copy(HOME.pos);

const controls = new OrbitControls(camera, renderer.domElement);
controls.target.copy(HOME.target);
controls.enableDamping = true;
controls.dampingFactor = 0.07;
controls.minDistance = 8;
controls.maxDistance = 36;
controls.maxPolarAngle = Math.PI * 0.492;
controls.update();

/* ——— 程序化贴图 ——— */
function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function canvasTexture(draw, size = 512, srgb = true) {
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  draw(c.getContext('2d'), rng(0x51a7 + size), c.width, c.height);
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  return tex;
}
function speckle(ctx, rnd, w, h, count, colors, rMin, rMax, alpha) {
  for (let i = 0; i < count; i++) {
    ctx.globalAlpha = alpha * (0.35 + rnd() * 0.65);
    ctx.fillStyle = colors[(rnd() * colors.length) | 0];
    const x = rnd() * w;
    const y = rnd() * h;
    const r = rMin + rnd() * (rMax - rMin);
    ctx.beginPath();
    ctx.ellipse(x, y, r, r * (0.6 + rnd() * 0.8), rnd() * 3, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

const stoneTex = canvasTexture((ctx, rnd, w, h) => {
  ctx.fillStyle = '#a9a598';
  ctx.fillRect(0, 0, w, h);
  const n = 4;
  const s = w / n;
  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      const x = c * s;
      const y = r * s;
      const l = 0.9 + rnd() * 0.18;
      ctx.fillStyle = `rgb(${Math.round(170 * l)},${Math.round(165 * l)},${Math.round(150 * l)})`;
      ctx.fillRect(x + 2, y + 2, s - 4, s - 4);
      ctx.strokeStyle = 'rgba(71,68,60,0.55)';
      ctx.lineWidth = 2;
      ctx.strokeRect(x + 1, y + 1, s - 2, s - 2);
      ctx.strokeStyle = 'rgba(232,226,213,0.25)';
      ctx.lineWidth = 1;
      ctx.strokeRect(x + 4, y + 4, s - 8, s - 8);
    }
  }
  speckle(ctx, rnd, w, h, 1400, ['#817d72', '#c7c2b5', '#d6d0c2'], 0.4, 1.8, 0.25);
});

const plasterTex = canvasTexture((ctx, rnd, w, h) => {
  ctx.fillStyle = '#e6dece';
  ctx.fillRect(0, 0, w, h);
  for (let i = 0; i < 40; i++) {
    const x = rnd() * w;
    const y = rnd() * h;
    const r = 40 + rnd() * 110;
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, rnd() > 0.5 ? 'rgba(213,202,183,0.18)' : 'rgba(248,241,229,0.22)');
    g.addColorStop(1, 'rgba(230,222,206,0)');
    ctx.fillStyle = g;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
  }
  speckle(ctx, rnd, w, h, 700, ['#c6b9a3', '#f4ecde', '#b6a98f'], 0.4, 1.5, 0.24);
});

const woodTex = canvasTexture((ctx, rnd, w, h) => {
  ctx.fillStyle = '#9c6c40';
  ctx.fillRect(0, 0, w, h);
  const boards = 7;
  const bw = w / boards;
  for (let i = 0; i < boards; i++) {
    const t = 0.82 + rnd() * 0.34;
    ctx.fillStyle = `rgb(${Math.round(157 * t)},${Math.round(108 * t)},${Math.round(64 * t)})`;
    ctx.fillRect(i * bw, 0, bw, h);
    ctx.strokeStyle = 'rgba(65,42,23,0.5)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(i * bw, 0);
    ctx.lineTo(i * bw, h);
    ctx.stroke();
    for (let k = 0; k < 30; k++) {
      ctx.globalAlpha = 0.08 + rnd() * 0.14;
      ctx.strokeStyle = rnd() > 0.5 ? '#4d311a' : '#e4ba82';
      ctx.lineWidth = 0.5 + rnd() * 1.4;
      const gx = i * bw + 5 + rnd() * (bw - 10);
      const gy = rnd() * h;
      const len = 40 + rnd() * 220;
      ctx.beginPath();
      ctx.moveTo(gx, gy);
      ctx.bezierCurveTo(gx + 5, gy + len * 0.3, gx - 4, gy + len * 0.7, gx + (rnd() - 0.5) * 6, gy + len);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }
});

const roofTex = canvasTexture((ctx, rnd, w, h) => {
  ctx.fillStyle = '#3a4144';
  ctx.fillRect(0, 0, w, h);
  for (let i = 0; i < 36; i++) {
    const x = rnd() * w;
    const g = ctx.createRadialGradient(x, rnd() * h, 0, x, rnd() * h, 60 + rnd() * 130);
    g.addColorStop(0, rnd() > 0.5 ? 'rgba(125,134,138,0.2)' : 'rgba(15,18,20,0.2)');
    g.addColorStop(1, 'rgba(58,65,68,0)');
    ctx.fillStyle = g;
    ctx.fillRect(x - 150, 0, 300, h);
  }
  for (let i = 0; i <= 8; i++) {
    ctx.strokeStyle = 'rgba(12,15,17,0.6)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, (i / 8) * h);
    ctx.lineTo(w, (i / 8) * h);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(163,172,175,0.28)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, (i / 8) * h + 3);
    ctx.lineTo(w, (i / 8) * h + 3);
    ctx.stroke();
  }
  speckle(ctx, rnd, w, h, 500, ['#252b2e', '#6c767a', '#4d5559'], 0.4, 2, 0.22);
});

const grassTex = canvasTexture((ctx, rnd, w, h) => {
  ctx.fillStyle = '#6f7f59';
  ctx.fillRect(0, 0, w, h);
  for (let i = 0; i < 70; i++) {
    const x = rnd() * w;
    const y = rnd() * h;
    const r = 30 + rnd() * 110;
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, rnd() > 0.5 ? 'rgba(142,153,98,0.22)' : 'rgba(67,86,52,0.22)');
    g.addColorStop(1, 'rgba(111,127,89,0)');
    ctx.fillStyle = g;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
  }
  speckle(ctx, rnd, w, h, 1300, ['#8d9d67', '#4a5f3d', '#a0a873'], 0.5, 2.2, 0.25);
});
grassTex.repeat.set(30, 30);

const barkTex = canvasTexture((ctx, rnd, w, h) => {
  ctx.fillStyle = '#5d4a39';
  ctx.fillRect(0, 0, w, h);
  for (let i = 0; i < 80; i++) {
    ctx.globalAlpha = 0.16 + rnd() * 0.26;
    ctx.strokeStyle = rnd() > 0.5 ? '#2f251c' : '#8f755d';
    ctx.lineWidth = 1 + rnd() * 4;
    const x = rnd() * w;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    for (let y = 0; y <= h; y += 32) ctx.lineTo(x + Math.sin(y * 0.02 + i) * 7, y);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
});

const waterNormal = (() => {
  const size = 256;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d');
  const img = ctx.createImageData(size, size);
  const rnd = rng(0x77aa);
  const h = new Float32Array(size * size);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const u = x / size;
      const v = y / size;
      h[y * size + x] = Math.sin((u * 6 + Math.sin(v * 5) * 0.7) * Math.PI * 2) * 0.55 +
        Math.sin((v * 9 + Math.sin(u * 3) * 0.5) * Math.PI * 2) * 0.3 +
        (rnd() - 0.5) * 0.1;
    }
  }
  const at = (x, y) => h[((y + size) % size) * size + ((x + size) % size)];
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const dx = at(x + 1, y) - at(x - 1, y);
      const dy = at(x, y + 1) - at(x, y - 1);
      let nx = -dx * 2.2;
      let ny = -dy * 2.2;
      let nz = 1;
      const l = Math.hypot(nx, ny, nz) || 1;
      nx /= l;
      ny /= l;
      nz /= l;
      const i = (y * size + x) * 4;
      img.data[i] = (nx * 0.5 + 0.5) * 255;
      img.data[i + 1] = (ny * 0.5 + 0.5) * 255;
      img.data[i + 2] = (nz * 0.5 + 0.5) * 255;
      img.data[i + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.NoColorSpace;
  tex.repeat.set(2.4, 1.2);
  return tex;
})();

/* ——— 材质 ——— */
const M = {
  stone: new THREE.MeshStandardMaterial({ map: stoneTex, roughness: 0.92, color: 0xf0eadd }),
  plaster: new THREE.MeshStandardMaterial({ map: plasterTex, roughness: 0.95 }),
  wood: new THREE.MeshStandardMaterial({ map: woodTex, roughness: 0.65 }),
  woodDark: new THREE.MeshStandardMaterial({ map: woodTex, roughness: 0.74, color: 0xa07854 }),
  roof: new THREE.MeshStandardMaterial({ map: roofTex, roughness: 0.48, metalness: 0.48, color: 0xe1e5e6 }),
  roofEdge: new THREE.MeshStandardMaterial({ color: 0x2c3235, roughness: 0.45, metalness: 0.55 }),
  woodSoffit: new THREE.MeshStandardMaterial({ map: woodTex, roughness: 0.72, color: 0xe2bf90 }),
  grass: new THREE.MeshStandardMaterial({ map: grassTex, roughness: 1.0 }),
  bark: new THREE.MeshStandardMaterial({ map: barkTex, roughness: 1.0 }),
  leafA: new THREE.MeshStandardMaterial({ color: 0x4d6740, roughness: 0.95, flatShading: true }),
  leafB: new THREE.MeshStandardMaterial({ color: 0x5d7848, roughness: 0.95, flatShading: true }),
  leafC: new THREE.MeshStandardMaterial({ color: 0x748a58, roughness: 0.95, flatShading: true }),
  leafDark: new THREE.MeshStandardMaterial({ color: 0x3d5335, roughness: 0.95, flatShading: true }),
  ceramic: new THREE.MeshStandardMaterial({ color: 0xe5ddcb, roughness: 0.35, side: THREE.DoubleSide }),
  ceramicDark: new THREE.MeshStandardMaterial({ color: 0x4b5149, roughness: 0.45 }),
  water: new THREE.MeshPhysicalMaterial({
    color: 0x2d5552, roughness: 0.06, metalness: 0.06, transparent: true, opacity: 0.86,
    normalMap: waterNormal, normalScale: new THREE.Vector2(0.3, 0.3), envMapIntensity: 1,
    clearcoat: 1, clearcoatRoughness: 0.04, depthWrite: false,
  }),
  waterBase: new THREE.MeshStandardMaterial({ color: 0x1a2a26, roughness: 0.9 }),
  warm: new THREE.MeshBasicMaterial({ color: 0xffd9a1, toneMapped: false }),
  mountainFar: new THREE.MeshBasicMaterial({ color: 0xaab6af, side: THREE.DoubleSide }),
  mountainNear: new THREE.MeshBasicMaterial({ color: 0x87998b, side: THREE.DoubleSide }),
};

/* ——— 几何工具 ——— */
function applyBoxUV(geom, unit = 0.5) {
  const pos = geom.attributes.position;
  const nor = geom.attributes.normal;
  const uv = geom.attributes.uv;
  for (let i = 0; i < pos.count; i++) {
    const ax = Math.abs(nor.getX(i));
    const ay = Math.abs(nor.getY(i));
    const az = Math.abs(nor.getZ(i));
    let u;
    let v;
    if (ax > ay && ax > az) {
      u = pos.getZ(i);
      v = pos.getY(i);
    } else if (ay > ax && ay > az) {
      u = pos.getX(i);
      v = pos.getZ(i);
    } else {
      u = pos.getX(i);
      v = pos.getY(i);
    }
    uv.setXY(i, u * unit, v * unit);
  }
  uv.needsUpdate = true;
}
function addBox(parent, w, h, d, mat, x, y, z, o = {}) {
  const geom = new THREE.BoxGeometry(w, h, d);
  if (o.unit !== 0) applyBoxUV(geom, o.unit ?? 0.5);
  const mesh = new THREE.Mesh(geom, mat);
  mesh.position.set(x, y, z);
  mesh.castShadow = o.cast ?? true;
  mesh.receiveShadow = o.receive ?? true;
  parent.add(mesh);
  return mesh;
}
function addCylinder(parent, rTop, rBottom, h, mat, x, y, z, o = {}) {
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(rTop, rBottom, h, o.seg ?? 12), mat);
  mesh.position.set(x, y, z);
  mesh.castShadow = o.cast ?? true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}
function addSphere(parent, r, mat, x, y, z, sx = 1, sy = 1, sz = 1) {
  const mesh = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 1), mat);
  mesh.position.set(x, y, z);
  mesh.scale.set(sx, sy, sz);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

/* ——— 世界 ——— */
const world = new THREE.Group();
scene.add(world);

// 草地
const ground = new THREE.Mesh(new THREE.PlaneGeometry(120, 120), M.grass);
ground.rotation.x = -Math.PI / 2;
ground.position.y = -0.04;
ground.receiveShadow = true;
world.add(ground);

// 台地与台阶
addBox(world, 10.4, 0.45, 8.2, M.stone, 0, 0.225, -0.6, { unit: 0.5 });
addBox(world, 2.8, 0.30, 0.46, M.stone, 0, 0.15, 3.78, { unit: 0.5 });
addBox(world, 2.8, 0.15, 0.52, M.stone, 0, 0.075, 4.28, { unit: 0.5 });
addBox(world, 2.6, 0.05, 3.4, M.stone, 0, 0.025, 6.25, { unit: 0.5, cast: false });
// 亭内木地板
addBox(world, 6.4, 0.14, 5.2, M.wood, 0, 0.52, -1.2, { unit: 0.38 });

// 柱与梁
const colX = [-3, 0, 3];
const colZ = [-3.4, 1.0];
for (const x of colX) {
  for (const z of colZ) {
    addBox(world, 0.24, 0.1, 0.24, M.stone, x, 0.64, z, { unit: 1.0, cast: false });
    addCylinder(world, 0.11, 0.13, 2.78, M.woodDark, x, 0.69 + 1.39, z, { seg: 12 });
  }
}
for (const z of colZ) addBox(world, 6.3, 0.16, 0.16, M.woodDark, 0, 3.38, z, { unit: 0.6 });
for (const x of colX) addBox(world, 0.14, 0.14, 4.5, M.woodDark, x, 3.42, -1.2, { unit: 0.6 });

// 屋顶：双坡、脊线沿 x；长边 7.8m，north eave z=-4.35，south eave z=1.95
const roofGroup = new THREE.Group();
world.add(roofGroup);
const eaveY = 3.8;
const ridgeY = 5.2;
const zEaveN = -4.35;
const zEaveS = 1.95;
const zRidge = -1.2;
const roofW = 7.8;
const slopeRun = 3.15;
const slopeRise = 1.4;
const slopeLen = Math.hypot(slopeRun, slopeRise);
const angle = Math.atan2(slopeRise, slopeRun);
const roofDepth = slopeLen;
const roofMats = [M.roofEdge, M.roofEdge, M.roof, M.woodSoffit, M.roofEdge, M.roofEdge];
function addRoofPlane(signZ) {
  // signZ=-1 北坡（由南向北下降），signZ=+1 南坡
  const topMidY = (eaveY + ridgeY) / 2;
  const topMidZ = (zEaveN + zEaveS) / 2 + signZ * 0.0;
  const normal = new THREE.Vector3(0, Math.cos(angle), signZ * Math.sin(angle));
  const geom = new THREE.BoxGeometry(roofW, 0.16, roofDepth);
  applyBoxUV(geom, 0.42);
  const mesh = new THREE.Mesh(geom, roofMats);
  mesh.rotation.x = signZ * angle;
  mesh.position.set(0, topMidY, -1.2 + signZ * slopeRun / 2);
  mesh.position.addScaledVector(normal, -0.08);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  roofGroup.add(mesh);
  // 檐下木椽：5 根
  for (let i = 0; i < 5; i++) {
    const x = -3.2 + i * 1.6;
    const rafterGeom = new THREE.BoxGeometry(0.08, 0.12, roofDepth * 0.94);
    applyBoxUV(rafterGeom, 0.8);
    const rafter = new THREE.Mesh(rafterGeom, M.woodDark);
    rafter.rotation.x = signZ * angle;
    const p = mesh.position.clone().addScaledVector(normal, -0.16);
    rafter.position.set(x, p.y, p.z);
    rafter.castShadow = true;
    roofGroup.add(rafter);
  }
}
addRoofPlane(-1);
addRoofPlane(1);
addBox(roofGroup, roofW + 0.1, 0.075, 0.22, M.roofEdge, 0, ridgeY + 0.05, zRidge, { unit: 0.7 });
// 山墙端封檐（两端的小三角以斜向椽头收住，不做实墙）

// 月洞照壁（真正的圆形洞口）
{
  const wallW = 9.2;
  const wallH = 3.8;
  const th = 0.32;
  const shape = new THREE.Shape();
  shape.moveTo(-wallW / 2, 0);
  shape.lineTo(-wallW / 2, wallH);
  shape.lineTo(wallW / 2, wallH);
  shape.lineTo(wallW / 2, 0);
  shape.closePath();
  const hole = new THREE.Path();
  hole.absarc(0, 2.05, 1.35, 0, Math.PI * 2, false);
  hole.closePath();
  shape.holes.push(hole);
  const geom = new THREE.ExtrudeGeometry(shape, { depth: th, bevelEnabled: false, curveSegments: 48 });
  const uv = geom.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 0.34, uv.getY(i) * 0.34);
  const wall = new THREE.Mesh(geom, M.plaster);
  wall.position.set(0, 0.02, -8.0 - th / 2);
  wall.castShadow = true;
  wall.receiveShadow = true;
  world.add(wall);
  addBox(world, wallW + 0.12, 0.075, th + 0.12, M.stone, 0, wallH + 0.057, -8.0, { unit: 0.7 });
  // 照壁两侧的压顶石墩
  for (const x of [-wallW / 2 + 0.1, wallW / 2 - 0.1]) addBox(world, 0.42, 0.5, 0.52, M.stone, x, 0.25, -8.0, { unit: 0.7 });
  // 墙后小径
  addBox(world, 2.2, 0.05, 2.6, M.stone, 0, 0.025, -9.6, { unit: 0.5, cast: false });
}

// 水镜（东侧）
{
  const x1 = 1.9;
  const x2 = 4.7;
  const z1 = 3.7;
  const z2 = 5.5;
  const cx = (x1 + x2) / 2;
  const cz = (z1 + z2) / 2;
  const kw = 0.16;
  addBox(world, x2 - x1, 0.28, kw, M.stone, cx, 0.14, z1, { unit: 0.6 });
  addBox(world, x2 - x1, 0.28, kw, M.stone, cx, 0.14, z2, { unit: 0.6 });
  addBox(world, kw, 0.28, z2 - z1, M.stone, x1, 0.14, cz, { unit: 0.6 });
  addBox(world, 0.28, 0.28, z2 - z1, M.stone, x2, 0.14, cz, { unit: 0.6 });
  addBox(world, x2 - x1 - 0.32, 0.02, z2 - z1 - 0.32, M.waterBase, cx, 0.2, cz, { cast: false });
  const water = addBox(world, x2 - x1 - 0.32, 0.012, z2 - z1 - 0.32, M.water, cx, 0.23, cz, { cast: false, receive: true });
  water.renderOrder = 1;
}

// 茶桌与坐凳（亭内）
{
  const tx = 0;
  const tz = -0.55;
  const topY = 1.31;
  addBox(world, 1.5, 0.07, 0.9, M.wood, tx, topY, tz, { unit: 0.5 });
  for (const [dx, dz] of [[-0.62, -0.34], [0.62, -0.34], [-0.62, 0.34], [0.62, 0.34]]) {
    addBox(world, 0.07, topY - 0.59, 0.07, M.woodDark, tx + dx, 0.59 + (topY - 0.59) / 2, tz + dz, { unit: 0.9 });
  }
  // 茶器
  addCylinder(world, 0.08, 0.11, 0.16, M.ceramicDark, tx - 0.25, topY + 0.12, tz + 0.1, { seg: 16 });
  addCylinder(world, 0.04, 0.045, 0.05, M.ceramic, tx + 0.2, topY + 0.06, tz - 0.16, { seg: 12 });
  addCylinder(world, 0.04, 0.045, 0.05, M.ceramic, tx + 0.42, topY + 0.06, tz + 0.13, { seg: 12 });
  const lid = new THREE.Mesh(new THREE.SphereGeometry(0.07, 14, 8), M.ceramicDark);
  lid.scale.y = 0.45;
  lid.position.set(tx - 0.25, topY + 0.21, tz + 0.1);
  world.add(lid);
  for (const [dx, dz] of [[-1.05, 0], [1.05, 0], [0, -0.78], [0, 0.78]]) {
    addCylinder(world, 0.17, 0.19, 0.055, M.wood, tx + dx, 1.02, tz + dz, { seg: 16 });
    for (const [lx, lz] of [[-0.12, -0.12], [0.12, -0.12], [-0.12, 0.12], [0.12, 0.12]]) {
      addBox(world, 0.03, 0.38, 0.03, M.woodDark, tx + dx + lx, 0.83, tz + dz + lz, { unit: 1.2 });
    }
  }
  // 北侧长凳
  addBox(world, 2.8, 0.08, 0.42, M.wood, 0, 0.95, -3.05, { unit: 0.5 });
  for (const x of [-1.15, 1.15]) addBox(world, 0.1, 0.36, 0.34, M.woodDark, x, 0.77, -3.05, { unit: 0.9 });
  // 两盏吊灯
  for (const x of [-1.7, 1.7]) {
    addCylinder(world, 0.012, 0.012, 1.7, M.roofEdge, x, 3.85, -1.2, { seg: 6, cast: false });
    const shade = new THREE.Mesh(new THREE.SphereGeometry(0.17, 18, 12), M.warm);
    shade.position.set(x, 2.98, -1.2);
    shade.castShadow = false;
    world.add(shade);
    const cap = addCylinder(world, 0.06, 0.1, 0.08, M.roofEdge, x, 3.14, -1.2, { seg: 12, cast: false });
    cap.castShadow = false;
  }
}

// 树
function addTree(x, z, scale, seed, detail = 2) {
  const rand = rng(seed);
  const group = new THREE.Group();
  world.add(group);
  const trunkH = 3.0 * scale;
  const trunkGeom = new THREE.CylinderGeometry(0.13 * scale, 0.24 * scale, trunkH, 9);
  const uv = trunkGeom.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 3, uv.getY(i) * 2.2);
  const trunk = new THREE.Mesh(trunkGeom, M.bark);
  trunk.position.set(x, trunkH / 2 - 0.02, z);
  trunk.castShadow = true;
  trunk.receiveShadow = true;
  group.add(trunk);
  for (let i = 0; i < 3; i++) {
    const a = rand() * Math.PI * 2;
    const tilt = 0.55 + rand() * 0.3;
    const len = (1.1 + rand() * 0.6) * scale;
    const branch = new THREE.Mesh(new THREE.CylinderGeometry(0.035 * scale, 0.085 * scale, len, 6), M.bark);
    branch.position.set(x + Math.cos(a) * Math.sin(tilt) * len * 0.45, trunkH * 0.78 + Math.cos(tilt) * len * 0.45, z + Math.sin(a) * Math.sin(tilt) * len * 0.45);
    branch.rotation.z = Math.cos(a) * tilt;
    branch.rotation.x = Math.sin(a) * tilt;
    branch.castShadow = true;
    group.add(branch);
  }
  const mats = [M.leafA, M.leafB, M.leafC, M.leafDark];
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + rand() * 0.8;
    const radius = (0.35 + rand() * 0.7) * scale;
    const size = (1.0 + rand() * 0.55) * scale;
    const leaf = new THREE.Mesh(new THREE.IcosahedronGeometry(size, detail), mats[(rand() * mats.length) | 0]);
    leaf.position.set(x + Math.cos(a) * radius, trunkH + (0.2 + rand() * 0.85) * scale, z + Math.sin(a) * radius);
    leaf.scale.y = 0.74 + rand() * 0.24;
    leaf.rotation.set(rand() * 2, rand() * 2, rand() * 2);
    leaf.castShadow = true;
    leaf.receiveShadow = true;
    group.add(leaf);
  }
  return group;
}
addTree(-4.7, 2.3, 1.42, 12);
addTree(2.6, -10.4, 1.22, 21);
addTree(-6.8, -2.8, 1.0, 31, 1);
// 低矮灌木
for (const [x, z, s] of [[-5.2, 1.0, 0.65], [-4.6, 3.9, 0.5], [5.4, 1.2, 0.55], [5.2, -3.0, 0.7], [-5.0, -3.8, 0.6], [3.8, -7.4, 0.55]]) {
  addSphere(world, s, M.leafA, x, s * 0.6, z, 1.25, 0.75, 1.15);
}

// 远山两层
function addRidge(z, width, height, colorMat, seed) {
  const rnd = rng(seed);
  const n = 56;
  const pos = [];
  const idx = [];
  let ridge = height * 0.45;
  for (let i = 0; i <= n; i++) {
    const x = -width / 2 + (i / n) * width;
    ridge += (rnd() - 0.5) * height * 0.2;
    ridge = Math.max(height * 0.2, Math.min(height, ridge));
    const top = Math.max(height * 0.18, height * (0.55 + 0.3 * Math.sin(i * 0.2 + seed) * Math.sin(i * 0.066 + seed)) + ridge * 0.28);
    pos.push(x, -2, z, x, top, z);
    if (i < n) {
      const a = i * 2;
      idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
    }
  }
  const geom = new THREE.BufferGeometry();
  geom.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geom.setIndex(idx);
  geom.computeVertexNormals();
  const mesh = new THREE.Mesh(geom, colorMat);
  mesh.castShadow = false;
  mesh.receiveShadow = false;
  world.add(mesh);
}
addRidge(-46, 150, 17, M.mountainFar, 7);
addRidge(-30, 100, 10, M.mountainNear, 13);

// 照壁前的小树 (through the moon gate) — 位于墙后，增加洞口的层次
addTree(-2.7, -10.8, 0.85, 37, 1);

/* ——— 灯光 ——— */
const hemi = new THREE.HemisphereLight(0xcbd8dd, 0x55513f, 0.55);
scene.add(hemi);
const sun = new THREE.DirectionalLight(0xfff0db, 3.4);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
sun.shadow.camera.left = -18;
sun.shadow.camera.right = 18;
sun.shadow.camera.top = 18;
sun.shadow.camera.bottom = -18;
sun.shadow.camera.near = 1;
sun.shadow.camera.far = 110;
sun.shadow.bias = -0.00035;
sun.shadow.normalBias = 0.025;
sun.target.position.set(0, 1.4, -1.0);
scene.add(sun);
scene.add(sun.target);
const ambient = new THREE.AmbientLight(0xffffff, 0.1);
scene.add(ambient);
for (const x of [-1.7, 1.7]) {
  const light = new THREE.PointLight(0xffd2a0, 9, 8, 2);
  light.position.set(x, 2.95, -1.2);
  scene.add(light);
}

/* ——— 日照 ——— */
const state = { hour: 10.5, roofVisible: true };
function sunDirection(hour) {
  const t = ((THREE.MathUtils.clamp(hour, 7, 18) - 6) / 12) * Math.PI;
  return new THREE.Vector3(Math.cos(t) * 0.95, 0.2 + 0.8 * Math.sin(t), 0.42).normalize();
}
const bgHigh = new THREE.Color(0xd3dcd5);
const bgLow = new THREE.Color(0xd9c8b4);
const sunHigh = new THREE.Color(0xfff0db);
const sunLow = new THREE.Color(0xffc78f);
function setHour(hour) {
  state.hour = THREE.MathUtils.clamp(Number(hour), 7, 18);
  const dir = sunDirection(state.hour);
  sun.position.copy(dir).multiplyScalar(46).add(sun.target.position);
  const low = THREE.MathUtils.clamp((0.62 - dir.y) / 0.4, 0, 1);
  const bg = bgHigh.clone().lerp(bgLow, low * 0.8);
  scene.background.copy(bg);
  scene.fog.color.copy(bg);
  sun.color.copy(sunHigh).lerp(sunLow, low * 0.8);
  sun.intensity = 3.4 * (0.78 + 0.22 * Math.min(1, dir.y / 0.72));
  sunSlider.value = String(state.hour);
  sunSlider.style.setProperty('--p', `${((state.hour - 7) / 11) * 100}%`);
  sunTime.textContent = `${String(Math.floor(state.hour)).padStart(2, '0')}:${String(Math.round((state.hour % 1) * 60)).padStart(2, '0')}`;
}

roofToggle.addEventListener('click', () => {
  state.roofVisible = !state.roofVisible;
  roofGroup.visible = state.roofVisible;
  roofToggle.setAttribute('aria-pressed', String(state.roofVisible));
  roofToggle.textContent = state.roofVisible ? '隐藏屋顶' : '显示屋顶';
});
sunSlider.addEventListener('input', () => setHour(Number(sunSlider.value)));
resetView.addEventListener('click', () => {
  camera.position.copy(HOME.pos);
  controls.target.copy(HOME.target);
  controls.update();
  setHour(10.5);
  state.roofVisible = true;
  roofGroup.visible = true;
  roofToggle.setAttribute('aria-pressed', 'true');
  roofToggle.textContent = '隐藏屋顶';
});
window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

/* ——— 渲染 ——— */
let last = performance.now();
let rendered = false;
function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000));
  last = now;
  waterNormal.offset.x += dt * 0.018;
  waterNormal.offset.y += dt * 0.01;
  controls.update();
  renderer.render(scene, camera);
  if (!rendered) {
    rendered = true;
    document.documentElement.dataset.ready = 'true';
    loading.classList.add('is-done');
  }
}

setHour(10.5);
requestAnimationFrame(frame);

window.__PAVILION__ = {
  getState() {
    return {
      hour: state.hour,
      roofVisible: state.roofVisible,
      camera: camera.position.toArray(),
      target: controls.target.toArray(),
      fov: camera.fov,
    };
  },
  setHour,
  setRoofVisible(v) {
    state.roofVisible = !!v;
    roofGroup.visible = state.roofVisible;
    roofToggle.setAttribute('aria-pressed', String(state.roofVisible));
    roofToggle.textContent = state.roofVisible ? '隐藏屋顶' : '显示屋顶';
  },
  diagnostics() {
    return {
      ready: rendered,
      calls: renderer.info.render.calls,
      triangles: renderer.info.render.triangles,
      geometries: renderer.info.memory.geometries,
      textures: renderer.info.memory.textures,
      webgl: renderer.capabilities.isWebGL2 ? 'webgl2' : 'webgl1',
    };
  },
};
