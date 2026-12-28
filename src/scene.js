import * as THREE from 'three';
import { CSS2DObject } from 'three/addons/renderers/CSS2DRenderer.js';
import { Sky } from 'three/addons/objects/Sky.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import {
  BUILDING,
  LEVELS,
  GATE,
  TREE,
  POOL,
  PATH,
  ROOMS,
  WALLS,
  RAMP,
  LABELS,
  ARCHIVE_SHELF,
  LIGHTING,
  SITE,
  SITE_TREES,
  TERRACE_PLANTERS,
} from './data.js';
import { boxGeometry, planeGeometry, scaleUV, clamp, lerp, rng } from './util.js';
import { createTextureLibrary } from './textures.js';

const F = LEVELS.floor;
const EPS = 1e-4;

/* ————————————————————————————————————————————————
 * 材质：建筑材质会参与剖切；景观材质单独实例，不参与剖切。
 * ———————————————————————————————————————————————— */
function createMaterials(tex) {
  const std = (o) => new THREE.MeshStandardMaterial(o);
  const building = [];
  const addB = (m) => {
    building.push(m);
    return m;
  };
  const addL = (m) => m;

  const M = {
    plaster: addB(std({ map: tex.plaster, roughness: 0.93, metalness: 0.0, color: 0xf3eee4 })),
    plasterWarm: addB(std({ map: tex.plaster, roughness: 0.9, color: 0xfff9ee })),
    rammedEarth: addB(std({ map: tex.rammedEarth, roughness: 0.97, color: 0xffffff })),
    stoneB: addB(std({ map: tex.stone, roughness: 0.9, color: 0xe5dfd3 })),
    stoneDarkB: addB(std({ map: tex.stone, roughness: 0.86, color: 0x8d8a80 })),
    concrete: addB(std({ map: tex.concrete, roughness: 0.94, color: 0xffffff })),
    terrazzo: addB(std({ map: tex.terrazzo, roughness: 0.68, color: 0xffffff })),
    oak: addB(std({ map: tex.oak, roughness: 0.62, color: 0xffffff })),
    oakDark: addB(std({ map: tex.oak, roughness: 0.7, color: 0x8a5f38 })),
    tile: addB(std({ map: tex.tile, roughness: 0.56, color: 0xffffff })),
    oakFloor: addB(std({ map: tex.oakFloor, roughness: 0.55, color: 0xffffff })),
    oakCladding: addB(std({ map: tex.oak, roughness: 0.72, color: 0xd6b183, side: THREE.DoubleSide })),
    timberSoffit: addB(std({ map: tex.oak, roughness: 0.7, color: 0xe0bd8d })),
    zinc: addB(std({ map: tex.zinc, roughness: 0.44, metalness: 0.52, color: 0xdfe3e4, envMapIntensity: 0.8 })),
    zincDark: addB(std({ color: 0x2b3033, roughness: 0.42, metalness: 0.62, envMapIntensity: 0.8 })),
    sedum: addB(std({ map: tex.sedum, roughness: 1.0, color: 0xffffff })),
    glass: addB(new THREE.MeshPhysicalMaterial({
      color: 0xbcd8da, transparent: true, opacity: 0.24, roughness: 0.05, metalness: 0.0,
      clearcoat: 1, clearcoatRoughness: 0.04, side: THREE.DoubleSide, depthWrite: false,
      envMapIntensity: 1.35,
    })),
    glassFrosted: addB(new THREE.MeshPhysicalMaterial({
      color: 0xd6e2de, transparent: true, opacity: 0.58, roughness: 0.55, metalness: 0.0,
      side: THREE.DoubleSide, depthWrite: false, envMapIntensity: 1.0,
    })),
    bronze: addB(std({ color: 0x4c3a26, roughness: 0.38, metalness: 0.65, envMapIntensity: 0.9 })),
    mirror: addB(std({ color: 0xdde6e2, roughness: 0.05, metalness: 1.0, envMapIntensity: 1.2 })),
    ceramic: addB(std({ color: 0xe4ddcc, roughness: 0.32, metalness: 0.02, envMapIntensity: 0.7, side: THREE.DoubleSide })),
    ceramicDark: addB(std({ color: 0x555a52, roughness: 0.45, metalness: 0.02 })),
    ceramicOchre: addB(std({ color: 0xb07a45, roughness: 0.48, metalness: 0.0 })),
    ceramicRust: addB(std({ color: 0x8f5438, roughness: 0.52, metalness: 0.0 })),
    fabric: addB(std({ color: 0x6d6e5d, roughness: 0.95 })),
    fabricLight: addB(std({ color: 0xd9cfba, roughness: 0.96 })),
    bookA: addB(std({ color: 0x7f4b34, roughness: 0.86 })),
    bookB: addB(std({ color: 0x4d5d51, roughness: 0.86 })),
    bookC: addB(std({ color: 0xb59a6a, roughness: 0.86 })),
    bookD: addB(std({ color: 0x403a32, roughness: 0.86 })),
    black: addB(std({ color: 0x1b1e1b, roughness: 0.8 })),
    lightWarm: addB(new THREE.MeshBasicMaterial({ color: 0xffdfae, toneMapped: false })),
    art1: addB(std({ map: tex.art1, roughness: 0.82 })),
    art2: addB(std({ map: tex.art2, roughness: 0.82 })),
    poster: addB(std({ map: tex.poster, roughness: 0.86 })),
    plaque: addB(std({ map: tex.plaque, roughness: 0.5, metalness: 0.25 })),
    // 切面盖板不参与裁剪：它本身要盖住被裁掉的那一层墙顶，若挂裁剪面会反过来被切出噪点。
    sectionCap: addL(std({ color: 0xc8bca8, roughness: 1.0 })),

    // ——— 景观材质（不参与剖切）———
    grass: addL(std({ map: tex.grass, roughness: 1.0, color: 0xd7ddc6 })),
    gravel: addL(std({ map: tex.gravel, roughness: 1.0, color: 0xf0ece1 })),
    stoneL: addL(std({ map: tex.stone, roughness: 0.9, color: 0xe9e4d8 })),
    stoneDarkL: addL(std({ map: tex.stone, roughness: 0.88, color: 0x969288 })),
    rammedEarthL: addL(std({ map: tex.rammedEarth, roughness: 0.97, color: 0xf6ead8 })),
    concreteL: addL(std({ map: tex.concrete, roughness: 0.94, color: 0xffffff })),
    soil: addL(std({ color: 0x4a3c2c, roughness: 1.0 })),
    bark: addL(std({ map: tex.bark, roughness: 1.0, color: 0xffffff })),
    foliageA: addL(std({ color: 0x4d6740, roughness: 0.96, flatShading: true })),
    foliageB: addL(std({ color: 0x5d7848, roughness: 0.96, flatShading: true })),
    foliageC: addL(std({ color: 0x708756, roughness: 0.96, flatShading: true })),
    foliageDark: addL(std({ color: 0x3d5335, roughness: 0.96, flatShading: true })),
    foliageAutumn: addL(std({ color: 0x8a7d45, roughness: 0.96, flatShading: true })),
    hedge: addL(std({ color: 0x4f633f, roughness: 1.0, flatShading: true })),
    grassTuft: addL(std({ color: 0x8c9a62, roughness: 1.0, flatShading: true, side: THREE.DoubleSide })),
    water: addL(new THREE.MeshPhysicalMaterial({
      color: 0x2e4d4a, roughness: 0.07, metalness: 0.05, transparent: true, opacity: 0.86,
      normalMap: tex.waterNormal, normalScale: new THREE.Vector2(0.32, 0.32), envMapIntensity: 1.1,
      clearcoat: 1, clearcoatRoughness: 0.03, depthWrite: false,
    })),
    waterBase: addL(std({ color: 0x1a2a26, roughness: 0.9 })),
    mountainFar: addL(new THREE.MeshBasicMaterial({ color: 0xabb8b2, fog: true, side: THREE.DoubleSide })),
    mountainMid: addL(new THREE.MeshBasicMaterial({ color: 0x95a79c, fog: true, side: THREE.DoubleSide })),
    mountainNear: addL(new THREE.MeshBasicMaterial({ color: 0x7f9384, fog: true, side: THREE.DoubleSide })),
    sunrise: addL(new THREE.MeshBasicMaterial({ color: 0xd9b27c, fog: true, side: THREE.DoubleSide })),
    wire: addL(std({ color: 0x262a27, roughness: 0.5, metalness: 0.5 })),
  };

  M.building = building;
  return M;
}

/* ————————————————————————————————————————————————
 * 尺寸工具
 * ———————————————————————————————————————————————— */
function box(parent, w, h, d, mat, x, y, z, { unit = 0.5, cast = true, receive = true, name = '' } = {}) {
  const geom = boxGeometry(w, h, d, unit);
  const mesh = new THREE.Mesh(geom, mat);
  mesh.position.set(x, y, z);
  mesh.castShadow = cast;
  mesh.receiveShadow = receive;
  if (name) mesh.name = name;
  parent.add(mesh);
  return mesh;
}

function plane(parent, w, h, mat, x, y, z, { unit = 0, cast = false, receive = true, rotation = null, name = '' } = {}) {
  const geom = unit > 0 ? planeGeometry(w, h, unit) : new THREE.PlaneGeometry(w, h);
  const mesh = new THREE.Mesh(geom, mat);
  mesh.position.set(x, y, z);
  if (rotation) mesh.rotation.set(rotation.x || 0, rotation.y || 0, rotation.z || 0);
  mesh.castShadow = cast;
  mesh.receiveShadow = receive;
  if (name) mesh.name = name;
  parent.add(mesh);
  return mesh;
}

function makeCollider(list, x1, z1, x2, z2, label = '') {
  list.push({ x1: Math.min(x1, x2), z1: Math.min(z1, z2), x2: Math.max(x1, x2), z2: Math.max(z1, z2), label });
}

function addTrim(mats, parent, wall, op, { jamb = 0.07, depthExtra = 0.07, sideOffset = 0 } = {}) {
  const alongX = wall.axis === 'x';
  const th = wall.thickness;
  const depth = th + depthExtra;
  const base = { cast: false, receive: true, unit: 0.9 };
  const make = (uCenter, yCenter, uLen, yLen) => {
    if (alongX) {
      box(parent, uLen, yLen, depth, mats.oakDark, uCenter, yCenter, wall.at, base);
    } else {
      box(parent, depth, yLen, uLen, mats.oakDark, wall.at, yCenter, uCenter, base);
    }
  };
  // 框在洞口之外，不占用净宽
  make(op.a - jamb / 2, F + (op.head + (op.sill || 0)) / 2, jamb, op.head - (op.sill || 0));
  make(op.b + jamb / 2, F + (op.head + (op.sill || 0)) / 2, jamb, op.head - (op.sill || 0));
  make((op.a + op.b) / 2, F + op.head + jamb / 2, op.b - op.a + jamb * 2, jamb);
  if (sideOffset) {
    // 预留：若需要两侧贴脸，可在此继续。
  }
  return { make, alongX, th };
}

function addGlassPanel({ parent, glassMeshes, colliders, mats, wall, a, b, sill, head, frosted = false, label = '玻璃' }) {
  const alongX = wall.axis === 'x';
  const width = b - a;
  const height = head - sill;
  if (width <= 0.02 || height <= 0.02) return;
  const inset = 0.025;
  const w = width - inset * 2;
  const h = height - inset * 2;
  const mat = frosted ? mats.glassFrosted : mats.glass;
  const mesh = alongX
    ? box(parent, w, h, 0.022, mat, (a + b) / 2, F + (sill + head) / 2, wall.at, { cast: false, receive: false })
    : box(parent, 0.022, h, w, mat, wall.at, F + (sill + head) / 2, (a + b) / 2, { cast: false, receive: false });
  mesh.renderOrder = 2;
  mesh.name = label;
  glassMeshes.push(mesh);
  // 只有延伸到人体高度范围内的玻璃才需要碰撞；门上亮子（sill ≥ 2.4）不挡路。
  if (sill < 1.8 && head > 0.3) {
    if (alongX) makeCollider(colliders, a + 0.02, wall.at - 0.09, b - 0.02, wall.at + 0.09, label);
    else makeCollider(colliders, wall.at - 0.09, a + 0.02, wall.at + 0.09, b - 0.02, label);
  }
}

function addWindowMullions(parent, mats, wall, a, b, sill, head) {
  const alongX = wall.axis === 'x';
  const width = b - a;
  const height = head - sill;
  const th = 0.035;
  const depth = wall.thickness + 0.02;
  const yMid = F + (sill + head) / 2;
  const bars = [];
  const count = Math.max(1, Math.round(width / 1.35));
  for (let i = 1; i < count; i++) {
    const u = a + (width * i) / count;
    bars.push({ u, vertical: true });
  }
  if (height > 1.8) bars.push({ u: null, y: F + (sill + head) / 2, horizontal: true });
  for (const bar of bars) {
    if (bar.vertical) {
      if (alongX) box(parent, th, height, depth, mats.oakDark, bar.u, yMid, wall.at, { cast: false });
      else box(parent, depth, height, th, mats.oakDark, wall.at, yMid, bar.u, { cast: false });
    } else {
      if (alongX) box(parent, width, th, depth, mats.oakDark, (a + b) / 2, bar.y, wall.at, { cast: false });
      else box(parent, depth, th, width, mats.oakDark, wall.at, bar.y, (a + b) / 2, { cast: false });
    }
  }
}

/* ————————————————————————————————————————————————
 * 墙体生成
 * ———————————————————————————————————————————————— */
function buildWalls({ scene, mats, colliders, glassMeshes, capsGroup, root }) {
  const wallsGroup = new THREE.Group();
  wallsGroup.name = 'walls';
  root.add(wallsGroup);
  const cutKinds = new Set(['doorOpen', 'window', 'entry', 'portal']);
  const cutHeight = LIGHTING.sectionCutHeight;

  for (const wall of WALLS) {
    const alongX = wall.axis === 'x';
    const th = wall.thickness;
    const H = wall.height;
    const cuts = [wall.from, wall.to];
    for (const op of wall.openings) {
      if (cutKinds.has(op.kind)) {
        cuts.push(op.a, op.b);
      }
    }
    cuts.sort((a, b) => a - b);
    const unique = cuts.filter((v, i) => i === 0 || Math.abs(v - cuts[i - 1]) > EPS);

    const addSegment = (s, e, y0, y1) => {
      if (e - s < 0.005 || y1 - y0 < 0.005) return;
      const len = e - s;
      const cy = F + (y0 + y1) / 2;
      const cx = alongX ? (s + e) / 2 : wall.at;
      const cz = alongX ? wall.at : (s + e) / 2;
      const mesh = alongX
        ? box(wallsGroup, len, y1 - y0, th, mats.plaster, cx, cy, cz, { unit: 0.36, name: wall.id })
        : box(wallsGroup, th, y1 - y0, len, mats.plaster, cx, cy, cz, { unit: 0.36, name: wall.id });
      mesh.userData.wall = wall.id;
      // 玩家脚部以上、头部以下的墙段才产生碰撞。
      if (y0 < 1.9 && y1 > 0.12) {
        if (alongX) makeCollider(colliders, s, wall.at - th / 2, e, wall.at + th / 2, wall.id);
        else makeCollider(colliders, wall.at - th / 2, s, wall.at + th / 2, e, wall.id);
      }
      // 剖切面穿过该墙段时补一块平面盖板，避免看到空心墙。
      if (y0 < cutHeight && y1 > cutHeight) {
        const capH = 0.012;
        if (alongX) box(capsGroup, len, capH, th, mats.sectionCap, cx, F + cutHeight - capH / 2, cz, { cast: false, receive: false, unit: 0.4 });
        else box(capsGroup, th, capH, len, mats.sectionCap, cx, F + cutHeight - capH / 2, cz, { cast: false, receive: false, unit: 0.4 });
      }
    };

    for (let i = 0; i < unique.length - 1; i++) {
      const s = unique[i];
      const e = unique[i + 1];
      if (e - s < EPS) continue;
      const mid = (s + e) / 2;
      const active = wall.openings.filter((op) => cutKinds.has(op.kind) && op.a <= mid + EPS && op.b >= mid - EPS);
      if (active.length === 0) {
        addSegment(s, e, 0, H);
        continue;
      }
      const ys = [0, H];
      for (const op of active) {
        ys.push(clamp(op.sill || 0, 0, H), clamp(op.head, 0, H));
      }
      ys.sort((a, b) => a - b);
      const yUnique = ys.filter((v, idx) => idx === 0 || Math.abs(v - ys[idx - 1]) > EPS);
      for (let j = 0; j < yUnique.length - 1; j++) {
        const y0 = yUnique[j];
        const y1 = yUnique[j + 1];
        const yMid = (y0 + y1) / 2;
        const insideOpening = active.some((op) => yMid > (op.sill || 0) + EPS && yMid < op.head - EPS);
        if (!insideOpening) addSegment(s, e, y0, y1);
      }
    }

    // 框、玻璃、闭门
    for (const op of wall.openings) {
      const sill = op.sill || 0;
      const a = op.a;
      const b = op.b;
      if (op.kind === 'closedDoor') {
        addClosedDoor({ parent: wallsGroup, mats, wall, op, sill, F, th });
        continue;
      }
      if (op.kind === 'entry') {
        addEntry({ parent: wallsGroup, mats, colliders, glassMeshes, wall, op });
        continue;
      }
      addTrim(mats, wallsGroup, wall, op, { jamb: 0.07, depthExtra: 0.075 });
      if (op.kind === 'window') {
        addGlassPanel({ parent: wallsGroup, glassMeshes, colliders, mats, wall, a, b, sill, head: op.head, frosted: !!op.frosted, label: '窗' });
        addWindowMullions(wallsGroup, mats, wall, a, b, sill, op.head);
        // 窗台石板
        if (alongX) {
          box(wallsGroup, b - a + 0.14, 0.045, th + 0.16, mats.stoneDarkB, (a + b) / 2, F + sill - 0.0225, wall.at, { cast: false, unit: 0.8 });
        } else {
          box(wallsGroup, th + 0.16, 0.045, b - a + 0.14, mats.stoneDarkB, wall.at, F + sill - 0.0225, (a + b) / 2, { cast: false, unit: 0.8 });
        }
      }
    }
  }

  addEntryPlaque({ parent: wallsGroup, mats });
  return wallsGroup;
}

function addClosedDoor({ parent, mats, wall, op, sill, F, th }) {
  const alongX = wall.axis === 'x';
  const a = op.a;
  const b = op.b;
  const h = op.head;
  const panelW = b - a - 0.06;
  const panelH = h - 0.08;
  addTrim(mats, parent, wall, op, { jamb: 0.07, depthExtra: 0.035 });
  for (const sgn of [-1, 1]) {
    const off = sgn * (th / 2 + 0.026);
    if (alongX) {
      box(parent, panelW, panelH, 0.045, mats.oakDark, (a + b) / 2, F + panelH / 2 + 0.02, wall.at + off, { cast: false, unit: 0.9 });
      box(parent, 0.045, 0.045, 0.055, mats.bronze, b - 0.16, F + 1.02, wall.at + off + sgn * 0.035, { cast: false, unit: 1.2 });
    } else {
      box(parent, 0.045, panelH, panelW, mats.oakDark, wall.at + off, F + panelH / 2 + 0.02, (a + b) / 2, { cast: false, unit: 0.9 });
      box(parent, 0.055, 0.045, 0.045, mats.bronze, wall.at + off + sgn * 0.035, F + 1.02, b - 0.16, { cast: false, unit: 1.2 });
    }
  }
}

function addEntry({ parent, mats, colliders, glassMeshes, wall, op }) {
  const alongX = wall.axis === 'x';
  const th = wall.thickness;
  const a = op.a;
  const b = op.b;
  const head = op.head;
  const cent = (a + b) / 2;
  const doorHalf = 1.2;
  const left = cent - doorHalf;
  const right = cent + doorHalf;

  // 入口只做外周与顶部轨道，门洞两侧玻璃为无竖框固定扇，保证 2.4m 净宽。
  const makeBox = (uC, yC, uW, yH, depth, mat, zOff = 0) => {
    if (alongX) return box(parent, uW, yH, depth, mat, uC, yC, wall.at + zOff, { cast: false, unit: 0.9 });
    return box(parent, depth, yH, uW, mat, wall.at + zOff, yC, uC, { cast: false, unit: 0.9 });
  };

  // 外侧竖框
  makeBox(a - 0.035, F + head / 2, 0.07, head, th + 0.08, mats.oakDark);
  makeBox(b + 0.035, F + head / 2, 0.07, head, th + 0.08, mats.oakDark);
  // 顶部横框与地轨
  makeBox(cent, F + head + 0.035, b - a + 0.14, 0.07, th + 0.08, mats.oakDark);
  makeBox(cent, F + 0.012, b - a, 0.024, th + 0.04, mats.bronze);
  // 门洞上沿的横档（在 2.7m 以下，但高于 2.4m 门洞）
  makeBox(cent, F + 2.43, b - a, 0.06, 0.12, mats.oakDark);

  // 两侧固定玻璃
  addGlassPanel({ parent, glassMeshes, colliders, mats, wall, a: a + 0.02, b: left - 0.01, sill: 0.02, head: head - 0.02, label: '入口固定扇' });
  addGlassPanel({ parent, glassMeshes, colliders, mats, wall, a: right + 0.01, b: b - 0.02, sill: 0.02, head: head - 0.02, label: '入口固定扇' });
  // 门洞上方横档以上的玻璃（固定亮子），不参与通行净高。
  if (head - 2.46 > 0.05) {
    addGlassPanel({ parent, glassMeshes, colliders, mats, wall, a: left + 0.01, b: right - 0.01, sill: 2.46, head: head - 0.03, label: '入口亮子' });
  }
  // 门洞两侧的极窄竖梃（贴边，不减少 2.4m 净宽）
  makeBox(left - 0.015, F + 1.2, 0.03, 2.4, 0.1, mats.bronze);
  makeBox(right + 0.015, F + 1.2, 0.03, 2.4, 0.1, mats.bronze);
}

function addEntryPlaque({ parent, mats }) {
  // 入口照壁南面的铜牌。平面默认朝 +z（南），与观看方向相对。
  const w = 1.18;
  const h = w / 2.8;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mats.plaque);
  m.position.set(-1.38, F + 2.55, 6 + GATE.wall.thickness / 2 + 0.006);
  m.castShadow = false;
  m.receiveShadow = false;
  m.name = 'plaque';
  parent.add(m);
  // 铜牌四周的薄边
  const edgeMat = mats.bronze;
  box(parent, w + 0.06, 0.025, 0.015, edgeMat, -1.38, F + 2.55 + h / 2 + 0.012, 6 + GATE.wall.thickness / 2 + 0.004, { cast: false });
  box(parent, w + 0.06, 0.025, 0.015, edgeMat, -1.38, F + 2.55 - h / 2 - 0.012, 6 + GATE.wall.thickness / 2 + 0.004, { cast: false });
}

export { createMaterials, box, plane, makeCollider };

/* ————————————————————————————————————————————————
 * 入口照壁：月拱门（底部开口的整体轮廓，避免“洞贴边”的三角化问题）
 * ———————————————————————————————————————————————— */
function buildGateWall({ root, mats, colliders, capsGroup }) {
  const group = new THREE.Group();
  group.name = 'gate-wall';
  root.add(group);
  const w = GATE.wall;
  const arch = GATE.arch;
  const H = w.height;
  const r = arch.width / 2;
  const xL = arch.xCenter - r;
  const xR = arch.xCenter + r;
  const spring = arch.spring;

  const shape = new THREE.Shape();
  shape.moveTo(w.xMin, 0);
  shape.lineTo(w.xMin, H);
  shape.lineTo(w.xMax, H);
  shape.lineTo(w.xMax, 0);
  shape.lineTo(xR, 0);
  shape.lineTo(xR, spring);
  shape.absarc(arch.xCenter, spring, r, 0, Math.PI, false);
  shape.lineTo(xL, 0);
  shape.closePath();

  const geom = new THREE.ExtrudeGeometry(shape, { depth: w.thickness, bevelEnabled: false, curveSegments: 40 });
  scaleUV(geom, 0.38);
  const gate = new THREE.Mesh(geom, mats.rammedEarth);
  gate.position.set(0, F, w.z - w.thickness / 2);
  gate.castShadow = true;
  gate.receiveShadow = true;
  gate.name = 'moon-gate-wall';
  group.add(gate);

  // 墙顶压顶
  box(group, w.xMax - w.xMin + 0.12, 0.075, w.thickness + 0.12, mats.stoneDarkB, (w.xMin + w.xMax) / 2, F + H + 0.0375, w.z, { unit: 0.7 });
  // 侧墙柱墩与底部踢脚
  const piers = [
    { x1: w.xMin, x2: xL },
    { x1: xR, x2: w.xMax },
  ];
  for (const pier of piers) {
    makeCollider(colliders, pier.x1, w.z - w.thickness / 2, pier.x2, w.z + w.thickness / 2, '照壁');
    box(capsGroup, pier.x2 - pier.x1, 0.012, w.thickness, mats.sectionCap, (pier.x1 + pier.x2) / 2, F + LIGHTING.sectionCutHeight - 0.006, w.z, { cast: false, receive: false });
    // 踢脚
    box(group, pier.x2 - pier.x1, 0.16, w.thickness + 0.03, mats.stoneDarkB, (pier.x1 + pier.x2) / 2, F + 0.08, w.z, { cast: false, unit: 0.7 });
  }
  // 拱洞两侧落地小柱脚（视觉收边）
  for (const x of [xL - 0.06, xR + 0.06]) {
    box(group, 0.12, H, w.thickness + 0.07, mats.oakDark, x, F + H / 2, w.z, { cast: false, unit: 0.9 });
  }
  // 拱券线脚：沿半圆放一圈小段橡木
  const segs = 28;
  for (let i = 0; i < segs; i++) {
    const a0 = (i / segs) * Math.PI;
    const a1 = ((i + 1) / segs) * Math.PI;
    const am = (a0 + a1) / 2;
    const segLen = r * (a1 - a0) + 0.02;
    const cx = arch.xCenter + Math.cos(am) * (r + 0.075);
    const cy = F + spring + Math.sin(am) * (r + 0.075);
    const m = box(group, segLen, 0.07, w.thickness + 0.09, mats.oakDark, cx, cy, w.z, { cast: false, unit: 0.9 });
    m.rotation.z = am + Math.PI / 2;
  }
  return group;
}

/* ————————————————————————————————————————————————
 * 屋面
 * ———————————————————————————————————————————————— */
function gableTriangle({ parent, mats, xLeft, xRight, xRidge, z, yEave, yRidge }) {
  const positions = new Float32Array([
    xLeft, F + (yEave - F), z,
    xRight, F + (yEave - F), z,
    xRidge, F + (yRidge - F), z,
  ]);
  // 上面写得很绕；统一用绝对标高更清楚：
  positions[1] = yEave;
  positions[4] = yEave;
  positions[7] = yRidge;
  const geom = new THREE.BufferGeometry();
  geom.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geom.setAttribute('uv', new THREE.BufferAttribute(new Float32Array([
    0, 0,
    (xRight - xLeft) * 0.45, 0,
    (xRidge - xLeft) * 0.45, (yRidge - yEave) * 0.45,
  ]), 2));
  geom.setIndex([0, 1, 2]);
  geom.computeVertexNormals();
  const mesh = new THREE.Mesh(geom, mats.plaster);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
}

function gableRoof({ parent, mats, xRidge, xLeft, xRight, zMin, zMax, yEave, yRidge, overhang = 0.6 }) {
  const group = new THREE.Group();
  group.name = 'gable-roof';
  parent.add(group);
  const thickness = 0.16;
  const slope = (yRidge - yEave) / (xRidge - xLeft);
  const depth = zMax - zMin;
  const zc = (zMin + zMax) / 2;
  const addSlope = (outerX, side) => {
    const dx = Math.abs(outerX - xRidge);
    const dy = slope * dx;
    const len = Math.hypot(dx, dy);
    const angle = side === 'left' ? Math.atan2(dy, dx) : -Math.atan2(dy, dx);
    const topCx = (outerX + xRidge) / 2;
    const topCy = yRidge - dy / 2;
    const normalX = -Math.sin(angle) * Math.sign(1);
    const normalY = Math.cos(angle);
    const geom = boxGeometry(len, thickness, depth, 0.52);
    const matArray = [mats.zinc, mats.zinc, mats.zinc, mats.timberSoffit, mats.zinc, mats.zinc];
    const mesh = new THREE.Mesh(geom, matArray);
    mesh.rotation.z = angle;
    mesh.position.set(topCx - normalX * thickness * 0.5, topCy - normalY * thickness * 0.5, zc);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    group.add(mesh);
  };
  const outerLeft = xLeft - overhang;
  const outerRight = xRight + overhang;
  // 屋面在檐口处延伸 overhang，并按坡度下降
  addSlope(outerLeft, 'left');
  addSlope(outerRight, 'right');
  // 脊瓦
  box(group, 0.2, 0.075, depth + 0.08, mats.zincDark, xRidge, yRidge + 0.035, zc, { unit: 0.7 });
  return group;
}

function addGableVent({ parent, mats, xRidge, z }) {
  const baseY = F + 3.63;
  const apexY = F + 4.46;
  const half = 0.72;
  const positions = new Float32Array([
    xRidge - half, baseY, z,
    xRidge + half, baseY, z,
    xRidge, apexY, z,
  ]);
  const geom = new THREE.BufferGeometry();
  geom.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geom.setIndex([0, 1, 2]);
  geom.computeVertexNormals();
  const backing = new THREE.Mesh(geom, mats.zincDark);
  backing.castShadow = false;
  backing.receiveShadow = false;
  parent.add(backing);
  for (let i = 0; i < 4; i++) {
    const y = baseY + 0.13 + i * 0.16;
    const t = (y - baseY) / (apexY - baseY);
    const w = (1 - t) * (half * 2) - 0.12;
    if (w < 0.1) continue;
    box(parent, w, 0.052, 0.075, mats.oakDark, xRidge, y, z + 0.02, { cast: false, unit: 1.0 });
  }
}

function buildRoofs({ root, mats }) {
  const group = new THREE.Group();
  group.name = 'roofs';
  root.add(group);
  const yEave = F + BUILDING.wallHeight; // 4.4
  const yRidge = F + 5.3; // 6.2
  // 两翼双坡
  gableRoof({ parent: group, mats, xRidge: -6.5, xLeft: -11, xRight: -2, zMin: -1, zMax: 6.7, yEave, yRidge });
  gableRoof({ parent: group, mats, xRidge: 7.5, xLeft: 4, xRight: 11, zMin: -1, zMax: 6.7, yEave, yRidge });
  // 山墙（南北两端）
  for (const [xL, xR, xRidge] of [[-11, -2, -6.5], [4, 11, 7.5]]) {
    gableTriangle({ parent: group, mats, xLeft: xL, xRight: xR, xRidge, z: 6, yEave, yRidge });
    gableTriangle({ parent: group, mats, xLeft: xL, xRight: xR, xRidge, z: -1, yEave, yRidge });
    addGableVent({ parent: group, mats, xRidge, z: 6.045 });
  }
  // 北体量平屋面：23.2 × 5.6，北侧/东西侧出檐 0.6m
  const y = yEave;
  const roofMats = [mats.zinc, mats.zinc, mats.sedum, mats.timberSoffit, mats.zinc, mats.zinc];
  const flat = box(group, 23.2, 0.22, 5.6, roofMats, 0, y - 0.11, -3.8, { unit: 0.46, name: 'green-roof' });
  flat.castShadow = true;
  flat.receiveShadow = true;
  // 入口雨棚（位于两翼出檐之间）
  box(group, 4.8, 0.2, 0.55, roofMats, 1, y - 0.1, -0.725, { unit: 0.46, name: 'entry-canopy' });
  // 屋面检修口/排气帽？不做；保持干净。
  return group;
}

/* ————————————————————————————————————————————————
 * 地坪、庭院、坡道
 * ———————————————————————————————————————————————— */
function buildFloors({ root, mats }) {
  const group = new THREE.Group();
  group.name = 'floors';
  root.add(group);
  const baseTop = 0.86;
  // 大台地结构
  box(group, 26, baseTop, 16, mats.stoneL, 0, baseTop / 2, 0, { unit: 0.38, cast: false, name: 'terrace-base' });
  // 台地铺装（除室内外）
  const paving = [
    [-13, -11, -8, 8],
    [11, 13, -8, 8],
    [-11, 11, -8, -6],
    [-11, 11, 6, 8],
    [-2, 4, -1, 6],
  ];
  for (const [x1, x2, z1, z2] of paving) {
    box(group, x2 - x1, 0.04, z2 - z1, mats.stoneL, (x1 + x2) / 2, 0.88, (z1 + z2) / 2, { unit: 0.46, cast: false, name: 'paving' });
  }
  // 室内地面（顶面 = 0.900）
  const finishMat = {
    terrazzo: mats.terrazzo,
    concrete: mats.concrete,
    oak: mats.oakFloor,
    tile: mats.tile,
  };
  for (const room of ROOMS) {
    const mat = finishMat[room.finish] || mats.concrete;
    box(group, room.xMax - room.xMin, 0.04, room.zMax - room.zMin, mat, (room.xMin + room.xMax) / 2, 0.88, (room.zMin + room.zMax) / 2, { unit: 0.5, cast: false, name: `floor-${room.id}` });
  }
  // 庭院石材铺地顶面（室内同标高 0.90）
  box(group, 6, 0.04, 7, mats.stoneL, 1, 0.88, 2.5, { unit: 0.46, cast: false, name: 'courtyard-paving' });
  // 庭院交叉步道：5mm 深色石条，略高于大面
  const pathMat = mats.stoneDarkL;
  const paths = [PATH.spine, PATH.gallery, PATH.tea, PATH.workshop, PATH.shop];
  for (const p of paths) {
    box(group, p.xMax - p.xMin, 0.008, p.zMax - p.zMin, pathMat, (p.xMin + p.xMax) / 2, 0.904, (p.zMin + p.zMax) / 2, { unit: 0.55, cast: false, name: 'garden-path' });
  }
  // 步道边带：浅色石镶边
  const edge = (x1, x2, z1, z2) => box(group, x2 - x1, 0.010, z2 - z1, mats.stoneL, (x1 + x2) / 2, 0.905, (z1 + z2) / 2, { unit: 0.7, cast: false });
  edge(0, 2, -0.02, 0.02);
  edge(0, 2, 5.98, 6.02);
  edge(-0.02, 0.02, 0, 6);
  edge(1.98, 2.02, 0, 6);

  // 水镜：抬高的浅水盘（1.0 × 2.0），保证不切楼板也可见水面
  const pool = POOL;
  const kh = 0.14;
  const topY = F + kh;
  const k = 0.1;
  box(group, pool.xMax - pool.xMin, kh, k, mats.stoneDarkL, (pool.xMin + pool.xMax) / 2, F + kh / 2, pool.zMin, { unit: 0.7 });
  box(group, pool.xMax - pool.xMin, kh, k, mats.stoneDarkL, (pool.xMin + pool.xMax) / 2, F + kh / 2, pool.zMax, { unit: 0.7 });
  box(group, k, kh, pool.zMax - pool.zMin, mats.stoneDarkL, pool.xMin, F + kh / 2, (pool.zMin + pool.zMax) / 2, { unit: 0.7 });
  box(group, k, kh, pool.zMax - pool.zMin, mats.stoneDarkL, pool.xMax, F + kh / 2, (pool.zMin + pool.zMax) / 2, { unit: 0.7 });
  box(group, pool.xMax - pool.xMin - k * 2, 0.02, pool.zMax - pool.zMin - k * 2, mats.waterBase, (pool.xMin + pool.xMax) / 2, F + 0.06, (pool.zMin + pool.zMax) / 2, { cast: false });
  const water = box(group, pool.xMax - pool.xMin - k * 2, 0.012, pool.zMax - pool.zMin - k * 2, mats.water, (pool.xMin + pool.xMax) / 2, F + 0.115, (pool.zMin + pool.zMax) / 2, { cast: false, receive: true, name: 'water' });
  water.renderOrder = 1;
  makeCollider(collisions, pool.xMin, pool.zMin, pool.xMax, pool.zMax, '水镜');

  // 古樟树池：1.8 × 1.8，0.37 高，兼作坐凳
  const t = TREE;
  box(group, t.planter.xMax - t.planter.xMin, 0.35, t.planter.zMax - t.planter.zMin, mats.rammedEarthL, (t.planter.xMin + t.planter.xMax) / 2, F + 0.175, (t.planter.zMin + t.planter.zMax) / 2, { unit: 0.6, name: 'tree-planter' });
  box(group, t.planter.xMax - t.planter.xMin - 0.16, 0.04, t.planter.zMax - t.planter.zMin - 0.16, mats.soil, (t.planter.xMin + t.planter.xMax) / 2, F + 0.36, (t.planter.zMin + t.planter.zMax) / 2, { cast: false });
  // 木坐凳面：四边留出树池
  const rim = 0.24;
  const benchY = F + 0.39;
  box(group, t.planter.xMax - t.planter.xMin, 0.06, rim, mats.oak, (t.planter.xMin + t.planter.xMax) / 2, benchY, t.planter.zMin + rim / 2, { unit: 0.7 });
  box(group, t.planter.xMax - t.planter.xMin, 0.06, rim, mats.oak, (t.planter.xMin + t.planter.xMax) / 2, benchY, t.planter.zMax - rim / 2, { unit: 0.7 });
  box(group, rim, 0.06, t.planter.zMax - t.planter.zMin - rim * 2, mats.oak, t.planter.xMin + rim / 2, benchY, (t.planter.zMin + t.planter.zMax) / 2, { unit: 0.7 });
  box(group, rim, 0.06, t.planter.zMax - t.planter.zMin - rim * 2, mats.oak, t.planter.xMax - rim / 2, benchY, (t.planter.zMin + t.planter.zMax) / 2, { unit: 0.7 });
  makeCollider(collisions, t.planter.xMin, t.planter.zMin, t.planter.xMax, t.planter.zMax, '树池');

  return { group, water };
}

/* 共享的碰撞数组：由 buildWorld 清空后传入各子构建器。
 * 这样拆分构建器时不用层层传参；单个场景只构建一次。 */
const collisions = [];

function buildRamp({ root, mats }) {
  const group = new THREE.Group();
  group.name = 'ramp';
  root.add(group);
  const r = RAMP;
  const run = r.run;
  const rise = r.rise;
  const angle = Math.atan(rise / run);
  const slopeLen = Math.hypot(run, rise);
  const thickness = 0.14;
  const xc = (r.xMin + r.xMax) / 2;
  const zc = (r.zBottom + r.zTop) / 2;
  const yTopMid = rise / 2;
  const normal = new THREE.Vector3(0, Math.cos(angle), Math.sin(angle));
  const topC = new THREE.Vector3(xc, yTopMid, zc);
  const addSlopeBox = (width, height, x, normalOffset, matArray, name) => {
    const geom = boxGeometry(width, height, slopeLen, 0.5);
    const mesh = new THREE.Mesh(geom, matArray);
    mesh.rotation.x = angle;
    mesh.position.set(x, topC.y + normal.y * normalOffset - normal.y * height * 0.5 + (height * 0.5) * 0 + normal.y * height * 0.5, topC.z + normal.z * normalOffset - normal.z * height * 0.5 + normal.z * height * 0.5);
    // 上面的表达式化简后就是 topC + normal*normalOffset（topC 是对应高度的基准点）
    mesh.position.y = (height === thickness ? topC.y - normal.y * height * 0.5 : topC.y + normal.y * height * 0.5) - normal.y * 0;
    mesh.position.z = (height === thickness ? topC.z - normal.z * height * 0.5 : topC.z + normal.z * height * 0.5) - normal.z * 0;
    // 对于杆件，normalOffset 表示其中心相对坡面法向的偏移；统一重写：
    mesh.position.set(x, topC.y + normal.y * normalOffset, topC.z + normal.z * normalOffset);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    mesh.name = name;
    group.add(mesh);
    return mesh;
  };

  // 坡道板：顶面就是坡面，中心沿法线下移半厚
  const slab = addSlopeBox(r.width, thickness, xc, -thickness / 2, [mats.stoneDarkL, mats.stoneDarkL, mats.stoneDarkL, mats.stoneDarkL, mats.stoneDarkL, mats.stoneDarkL], 'ramp-slab');
  slab.castShadow = false;
  // 两侧 0.30m 宽、0.35m 高石挡墙
  const kerbW = r.kerb;
  const kerbH = 0.35;
  for (const x of [r.xMin + kerbW / 2, r.xMax - kerbW / 2]) {
    addSlopeBox(kerbW, kerbH, x, kerbH / 2, [mats.rammedEarthL, mats.rammedEarthL, mats.rammedEarthL, mats.rammedEarthL, mats.rammedEarthL, mats.rammedEarthL], 'ramp-kerb');
    makeCollider(collisions, x - kerbW / 2, r.zTop, x + kerbW / 2, r.zBottom, '坡道挡墙');
  }
  // 木扶手与立柱
  const railY = 0.95;
  const zPosts = [8.25, 10.4, 12.55, 14.7, 16.85, 18.65];
  for (const x of [r.xMin + kerbW / 2, r.xMax - kerbW / 2]) {
    for (const z of zPosts) {
      const y = rampY(z);
      const h = railY - kerbH + 0.08;
      box(group, 0.06, h, 0.06, mats.oak, x, y + kerbH + h / 2 - 0.02, z, { unit: 1.1, name: 'rail-post' });
    }
    for (let i = 0; i < zPosts.length - 1; i++) {
      const z0 = zPosts[i];
      const z1 = zPosts[i + 1];
      const midZ = (z0 + z1) / 2;
      const midY = (rampY(z0) + rampY(z1)) / 2;
      const len = Math.hypot(z1 - z0, rampY(z0) - rampY(z1));
      const rail = box(group, 0.07, 0.07, len, mats.oakDark, x, midY + railY, midZ, { unit: 1.1, name: 'rail-top' });
      rail.rotation.x = angle;
      const midRail = box(group, 0.045, 0.045, len, mats.oakDark, x, midY + kerbH + 0.28, midZ, { unit: 1.1, name: 'rail-mid' });
      midRail.rotation.x = angle;
    }
  }
  // 底部小广场与入口步道
  box(group, 5.0, 0.03, 2.8, mats.stoneL, xc, 0.015, 20.2, { unit: 0.5, cast: false, name: 'ramp-landing' });
  box(group, 5.0, 0.03, 2.4, mats.stoneL, xc, 0.015, 22.8, { unit: 0.5, cast: false, name: 'arrival-path' });
  // 入口两侧矮石墩
  for (const x of [-1.35, 3.35]) {
    box(group, 0.36, 0.55, 0.36, mats.stoneDarkL, x, 0.275, 21.35, { unit: 0.8, name: 'entry-bollard' });
    makeCollider(collisions, x - 0.2, 21.17, x + 0.2, 21.53, '入口石墩');
  }
  return group;
}

function rampY(z) {
  const r = RAMP;
  return clamp(((r.zBottom - z) / r.run) * r.rise, 0, r.rise);
}

/* ————————————————————————————————————————————————
 * 景观：场地、树、花池、远山
 * ———————————————————————————————————————————————— */
function addBroadleafTree({ parent, mats, x, z, scale = 1, seed = 1, baseY = 0, colliders = null, name = 'tree', detail = 2 }) {
  const group = new THREE.Group();
  group.name = name;
  parent.add(group);
  const rand = rng(seed);
  const trunkH = 3.0 * scale;
  const trunkGeom = new THREE.CylinderGeometry(0.12 * scale, 0.23 * scale, trunkH, 9, 1);
  // 树干贴图不要一圈只铺一次，否则树皮纹会被拉成长木板。
  {
    const uv = trunkGeom.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 3, uv.getY(i) * 2.2);
  }
  const trunk = new THREE.Mesh(trunkGeom, mats.bark);
  trunk.position.set(x, baseY + trunkH / 2, z);
  trunk.castShadow = true;
  trunk.receiveShadow = true;
  group.add(trunk);
  // 主枝
  for (let i = 0; i < 3; i++) {
    const angle = rand() * Math.PI * 2;
    const tilt = 0.55 + rand() * 0.35;
    const len = (1.2 + rand() * 0.7) * scale;
    const branch = new THREE.Mesh(new THREE.CylinderGeometry(0.035 * scale, 0.085 * scale, len, 6), mats.bark);
    branch.position.set(
      x + Math.cos(angle) * Math.sin(tilt) * len * 0.45,
      baseY + trunkH * 0.78 + Math.cos(tilt) * len * 0.45,
      z + Math.sin(angle) * Math.sin(tilt) * len * 0.45,
    );
    branch.rotation.z = Math.cos(angle) * tilt;
    branch.rotation.x = Math.sin(angle) * tilt;
    branch.castShadow = true;
    group.add(branch);
  }
  const leafMats = [mats.foliageA, mats.foliageB, mats.foliageC, mats.foliageDark];
  const clusterCount = 6;
  for (let i = 0; i < clusterCount; i++) {
    const angle = (i / clusterCount) * Math.PI * 2 + rand() * 0.8;
    const radius = (0.35 + rand() * 0.7) * scale;
    const size = (1.0 + rand() * 0.55) * scale;
    const sphere = new THREE.Mesh(new THREE.IcosahedronGeometry(size, detail), leafMats[(rand() * leafMats.length) | 0]);
    sphere.position.set(
      x + Math.cos(angle) * radius,
      baseY + trunkH + (0.2 + rand() * 0.85) * scale,
      z + Math.sin(angle) * radius,
    );
    sphere.scale.y = 0.72 + rand() * 0.25;
    sphere.rotation.set(rand() * 2, rand() * 2, rand() * 2);
    sphere.castShadow = true;
    sphere.receiveShadow = true;
    group.add(sphere);
  }
  if (colliders) makeCollider(colliders, x - 0.28 * scale, z - 0.28 * scale, x + 0.28 * scale, z + 0.28 * scale, '树干');
  return group;
}

function addCourtyardTree({ parent, mats, x, z, baseY }) {
  const group = addBroadleafTree({ parent, mats, x, z, scale: 1.4, seed: 7, baseY, name: 'camphor-tree', detail: 2 });
  // 增加两团树冠，给庭院一个更饱满的顶
  const rand = rng(97);
  for (let i = 0; i < 2; i++) {
    const size = (1.05 + rand() * 0.35) * 1.25;
    const sphere = new THREE.Mesh(new THREE.IcosahedronGeometry(size, 2), [mats.foliageA, mats.foliageC, mats.foliageB][i]);
    sphere.position.set(x + (rand() - 0.5) * 1.9, baseY + 3.95 + rand() * 1.1, z + (rand() - 0.5) * 1.6);
    sphere.scale.y = 0.8;
    sphere.castShadow = true;
    sphere.receiveShadow = true;
    group.add(sphere);
  }
  return group;
}

function makeGrassTuftGeometry() {
  // 7 片三角草叶组成的簇，原点在根部；与锥体相比更像草而不是“小圣诞树”。
  const rand = rng(0x6a55);
  const pos = [];
  for (let i = 0; i < 7; i++) {
    const angle = rand() * Math.PI * 2;
    const radius = rand() * 0.34;
    const bx = Math.cos(angle) * radius;
    const bz = Math.sin(angle) * radius;
    const half = 0.022 + rand() * 0.022;
    const px = -Math.sin(angle) * half;
    const pz = Math.cos(angle) * half;
    const lean = 0.18 + rand() * 0.4;
    const tipX = bx + Math.cos(angle + 0.65) * lean;
    const tipZ = bz + Math.sin(angle + 0.65) * lean;
    const tipY = 0.62 + rand() * 0.36;
    pos.push(
      bx - px, 0, bz - pz,
      bx + px, 0, bz + pz,
      tipX, tipY, tipZ,
    );
  }
  const geom = new THREE.BufferGeometry();
  geom.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geom.computeVertexNormals();
  return geom;
}

function addPlanter({ parent, mats, x1, x2, z1, z2, colliders, seed = 1, planters }) {
  const h = 0.52;
  const base = F;
  box(parent, x2 - x1, h, z2 - z1, mats.rammedEarthL, (x1 + x2) / 2, base + h / 2, (z1 + z2) / 2, { unit: 0.55, cast: true, receive: true, name: 'planter' });
  // 土面
  box(parent, x2 - x1 - 0.16, 0.05, z2 - z1 - 0.16, mats.soil, (x1 + x2) / 2, base + h + 0.005, (z1 + z2) / 2, { unit: 0.7, cast: false });
  makeCollider(colliders, x1, z1, x2, z2, '花池');
  planters.push({ x1: x1 + 0.14, x2: x2 - 0.14, z1: z1 + 0.14, z2: z2 - 0.14, y: base + h + 0.03, seed });
}

function addMeadow({ root, mats, sceneReserved }) {
  const rnd = rng(0x51ee);
  const group = new THREE.Group();
  group.name = 'meadow';
  root.add(group);
  const positions = [];
  let guard = 0;
  while (positions.length < 480 && guard < 6000) {
    guard++;
    const x = -18 + rnd() * 36;
    const z = -18 + rnd() * 42;
    if (x > -13.6 && x < 13.6 && z > -8.6 && z < 8.6) continue;
    if (x > -2.0 && x < 4.0 && z > 7.6 && z < 24.4) continue;
    if (x > -2.2 && x < 4.2 && z > 6.6 && z < 22.0) continue;
    if (x > 3.4 && x < 11.0 && z > -9.0 && z < 0.0) continue;
    positions.push([x, z, 0.22 + rnd() * 0.34, 0.75 + rnd() * 0.55]);
  }
  const geom = makeGrassTuftGeometry();
  const mesh = new THREE.InstancedMesh(geom, mats.grassTuft, positions.length);
  const dummy = new THREE.Object3D();
  const color = new THREE.Color();
  for (let i = 0; i < positions.length; i++) {
    const [x, z, h, r] = positions[i];
    dummy.position.set(x, -0.01, z);
    dummy.scale.set(r, h, r);
    dummy.rotation.y = rnd() * Math.PI * 2;
    dummy.updateMatrix();
    mesh.setMatrixAt(i, dummy.matrix);
    color.setHSL(0.22 + rnd() * 0.05, 0.28 + rnd() * 0.14, 0.29 + rnd() * 0.13);
    mesh.setColorAt(i, color);
  }
  mesh.castShadow = false;
  mesh.receiveShadow = true;
  mesh.instanceMatrix.needsUpdate = true;
  if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  group.add(mesh);
  return group;
}

function addDistantForest({ root, mats }) {
  const rnd = rng(0xf0e57);
  const conifers = [];
  const rounds = [];
  for (let i = 0; i < 76; i++) {
    conifers.push({
      x: -80 + rnd() * 160,
      z: -128 + rnd() * 60,
      h: 5 + rnd() * 5,
      r: 1.2 + rnd() * 0.9,
    });
  }
  for (let i = 0; i < 72; i++) {
    rounds.push({
      x: -78 + rnd() * 156,
      z: -118 + rnd() * 62,
      h: 4.2 + rnd() * 3.0,
      r: 1.8 + rnd() * 1.3,
    });
  }
  const dummy = new THREE.Object3D();
  const color = new THREE.Color();
  const coneMesh = new THREE.InstancedMesh(new THREE.ConeGeometry(1, 1, 7, 1, false), mats.foliageDark, conifers.length);
  const coneTrunks = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.1, 0.14, 1, 5), mats.bark, conifers.length);
  for (let i = 0; i < conifers.length; i++) {
    const s = conifers[i];
    dummy.position.set(s.x, s.h / 2 + 0.8, s.z);
    dummy.scale.set(s.r, s.h, s.r);
    dummy.rotation.y = 0;
    dummy.updateMatrix();
    coneMesh.setMatrixAt(i, dummy.matrix);
    color.setHSL(0.28 + rnd() * 0.04, 0.17 + rnd() * 0.13, 0.18 + rnd() * 0.09);
    coneMesh.setColorAt(i, color);
    dummy.position.set(s.x, 0.75, s.z);
    dummy.scale.set(1, 1.1, 1);
    dummy.updateMatrix();
    coneTrunks.setMatrixAt(i, dummy.matrix);
  }
  coneMesh.instanceMatrix.needsUpdate = true;
  if (coneMesh.instanceColor) coneMesh.instanceColor.needsUpdate = true;
  coneMesh.castShadow = false;
  coneMesh.name = 'distant-conifers';
  coneTrunks.castShadow = false;

  const roundMesh = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), mats.foliageDark, rounds.length);
  const roundTrunks = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.12, 0.17, 1, 5), mats.bark, rounds.length);
  for (let i = 0; i < rounds.length; i++) {
    const s = rounds[i];
    dummy.position.set(s.x, s.h + 1.0, s.z);
    dummy.scale.set(s.r, s.h * 0.68, s.r);
    dummy.rotation.set(0, rnd() * Math.PI * 2, 0);
    dummy.updateMatrix();
    roundMesh.setMatrixAt(i, dummy.matrix);
    color.setHSL(0.26 + rnd() * 0.05, 0.19 + rnd() * 0.12, 0.2 + rnd() * 0.1);
    roundMesh.setColorAt(i, color);
    dummy.position.set(s.x, 1.4, s.z);
    dummy.scale.set(1, 2.8, 1);
    dummy.updateMatrix();
    roundTrunks.setMatrixAt(i, dummy.matrix);
  }
  roundMesh.instanceMatrix.needsUpdate = true;
  if (roundMesh.instanceColor) roundMesh.instanceColor.needsUpdate = true;
  roundMesh.castShadow = false;
  roundMesh.name = 'distant-broadleaf';
  roundTrunks.castShadow = false;

  root.add(coneMesh, coneTrunks, roundMesh, roundTrunks);
}

function addMountainRidge({ root, material, z, height, seed, width = 420 }) {
  const rnd = rng(seed);
  const n = 90;
  const positions = [];
  const indices = [];
  let y = height * 0.4;
  for (let i = 0; i <= n; i++) {
    const x = -width / 2 + (i / n) * width;
    y += (rnd() - 0.5) * height * 0.18;
    y = clamp(y, height * 0.18, height);
    // 多峰叠加，避免一条噪声线
    const peak = height * (0.55 + 0.35 * Math.sin(i * 0.17 + seed) * Math.sin(i * 0.051 + seed * 0.7));
    const top = Math.max(height * 0.15, peak + y * 0.32);
    positions.push(x, -1.5, z, x, top, z);
    if (i < n) {
      const a = i * 2;
      indices.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
    }
  }
  const geom = new THREE.BufferGeometry();
  geom.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geom.setIndex(indices);
  geom.computeVertexNormals();
  const mesh = new THREE.Mesh(geom, material);
  mesh.name = 'mountain';
  mesh.receiveShadow = false;
  mesh.castShadow = false;
  root.add(mesh);
}

function addRod(parent, mats, p1, p2, radius = 0.018, mat = mats.bronze, opts = {}) {
  const a = new THREE.Vector3(...p1);
  const b = new THREE.Vector3(...p2);
  const dir = b.clone().sub(a);
  const len = dir.length();
  const geom = new THREE.CylinderGeometry(radius, radius, len, 8);
  const mesh = new THREE.Mesh(geom, mat);
  mesh.position.copy(a).add(b).multiplyScalar(0.5);
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
  mesh.castShadow = opts.cast ?? false;
  mesh.receiveShadow = true;
  if (opts.name) mesh.name = opts.name;
  parent.add(mesh);
  return mesh;
}

function addCylinder(parent, rTop, rBottom, h, segments, mat, x, y, z, opts = {}) {
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(rTop, rBottom, h, segments), mat);
  mesh.position.set(x, y, z);
  mesh.castShadow = opts.cast ?? true;
  mesh.receiveShadow = true;
  if (opts.name) mesh.name = opts.name;
  parent.add(mesh);
  return mesh;
}

function addPendant(parent, mats, x, z, ceilingY, drop = 1.55, radius = 0.18) {
  const shadeY = ceilingY - drop;
  addCylinder(parent, 0.012, 0.012, drop - radius, 6, mats.black, x, shadeY + radius + (drop - radius) / 2 - 0.03, z, { cast: false, name: 'pendant-cord' });
  const shade = new THREE.Mesh(new THREE.SphereGeometry(radius, 20, 14), mats.lightWarm);
  shade.position.set(x, shadeY, z);
  shade.castShadow = false;
  parent.add(shade);
  addCylinder(parent, radius * 0.32, radius * 0.5, 0.07, 14, mats.bronze, x, shadeY + radius * 0.94, z, { cast: false });
}

function addLinearLight(parent, mats, x, y, z, length, axis = 'x') {
  if (axis === 'x') {
    box(parent, length, 0.035, 0.11, mats.lightWarm, x, y, z, { cast: false, receive: false });
    box(parent, length + 0.12, 0.045, 0.16, mats.bronze, x, y + 0.03, z, { cast: false });
    box(parent, length, 0.012, 0.13, mats.lightWarm, x, y - 0.025, z, { cast: false, receive: false });
  } else {
    box(parent, 0.11, 0.035, length, mats.lightWarm, x, y, z, { cast: false, receive: false });
    box(parent, 0.16, 0.045, length + 0.12, mats.bronze, x, y + 0.03, z, { cast: false });
    box(parent, 0.13, 0.012, length, mats.lightWarm, x, y - 0.025, z, { cast: false, receive: false });
  }
}

function addStool(parent, mats, x, z, topY = F + 0.46, mat = mats.fabric) {
  addCylinder(parent, 0.19, 0.21, 0.06, 16, mat, x, topY - 0.03, z, { name: 'stool-seat' });
  addCylinder(parent, 0.18, 0.18, 0.035, 16, mats.oak, x, topY - 0.078, z, { cast: false });
  for (const [dx, dz] of [[-0.13, -0.13], [0.13, -0.13], [-0.13, 0.13], [0.13, 0.13]]) {
    box(parent, 0.035, 0.4, 0.035, mats.oakDark, x + dx, topY - 0.28, z + dz, { unit: 1.1 });
  }
}

const VASE_PROFILES = [
  [[0.10, 0.0], [0.17, 0.01], [0.21, 0.08], [0.18, 0.28], [0.10, 0.42], [0.075, 0.5], [0.095, 0.54]],
  [[0.08, 0.0], [0.2, 0.02], [0.26, 0.14], [0.2, 0.22], [0.13, 0.26], [0.16, 0.3], [0.13, 0.31]],
  [[0.15, 0.0], [0.2, 0.04], [0.19, 0.2], [0.16, 0.42], [0.18, 0.5], [0.14, 0.48], [0.13, 0.4]],
  [[0.07, 0.0], [0.11, 0.02], [0.14, 0.2], [0.12, 0.36], [0.06, 0.46], [0.065, 0.5]],
];

function addVase(parent, mats, x, y, z, scale = 1, profile = 0, mat = mats.ceramic) {
  const pts = VASE_PROFILES[profile % VASE_PROFILES.length].map(([r, h]) => new THREE.Vector2(r * scale, h * scale));
  const geom = new THREE.LatheGeometry(pts, 14);
  const mesh = new THREE.Mesh(geom, mat);
  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

function addFramedArt(parent, mats, mat, w, h, x, y, z, rotY = 0) {
  const group = new THREE.Group();
  group.position.set(x, y, z);
  group.rotation.y = rotY;
  parent.add(group);
  // 背板
  box(group, w + 0.07, h + 0.07, 0.035, mats.ceramic, 0, 0, 0.004, { cast: false, receive: false });
  // 画芯
  const planeMesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
  planeMesh.position.z = 0.024;
  planeMesh.castShadow = false;
  group.add(planeMesh);
  // 木框
  box(group, w + 0.12, 0.055, 0.055, mats.oakDark, 0, h / 2 + 0.03, 0.022, { cast: false });
  box(group, w + 0.12, 0.055, 0.055, mats.oakDark, 0, -h / 2 - 0.03, 0.022, { cast: false });
  box(group, 0.055, h + 0.06, 0.055, mats.oakDark, -w / 2 - 0.03, 0, 0.022, { cast: false });
  box(group, 0.055, h + 0.06, 0.055, mats.oakDark, w / 2 + 0.03, 0, 0.022, { cast: false });
  return group;
}

function addBench(parent, mats, x1, x2, z, seatY, depth = 0.48) {
  const cx = (x1 + x2) / 2;
  const w = x2 - x1;
  box(parent, w, 0.07, depth, mats.oak, cx, seatY - 0.035, z, { unit: 0.6, name: 'bench-seat' });
  box(parent, 0.09, seatY - 0.04 - F, depth - 0.08, mats.oakDark, x1 + 0.26, F + (seatY - 0.04 - F) / 2, z, { unit: 0.8 });
  box(parent, 0.09, seatY - 0.04 - F, depth - 0.08, mats.oakDark, x2 - 0.26, F + (seatY - 0.04 - F) / 2, z, { unit: 0.8 });
  makeCollider(collisions, x1, z - depth / 2, x2, z + depth / 2, '长凳');
}

/* ————————————————————————————————————————————————
 * 室内陈设
 * ———————————————————————————————————————————————— */
function addReception(parent, mats) {
  const bodyW = 1.15;
  const bodyD = 2.25;
  const x = 2.62;
  const z = -3.58;
  box(parent, bodyW, 1.0, bodyD, mats.oak, x, F + 0.5, z, { unit: 0.55, name: 'reception-desk' });
  box(parent, bodyW + 0.16, 0.06, bodyD + 0.16, mats.stoneDarkB, x, F + 1.04, z, { unit: 0.7 });
  box(parent, bodyW - 0.1, 0.09, bodyD - 0.14, mats.oakDark, x, F + 0.075, z, { unit: 0.8 });
  for (let i = 0; i < 5; i++) {
    box(parent, 0.022, 0.72, 0.08, mats.oakDark, x - bodyW / 2 - 0.011, F + 0.52, z - 0.9 + i * 0.45, { unit: 1.2 });
  }
  makeCollider(collisions, x - bodyW / 2 - 0.08, z - bodyD / 2 - 0.08, x + bodyW / 2 + 0.08, z + bodyD / 2 + 0.08, '接待台');
  addStool(parent, mats, 3.55, -3.5, F + 0.48);
  // 台面物件：资料册、小灯
  box(parent, 0.28, 0.035, 0.36, mats.ceramic, 2.25, F + 1.09, -3.05, { cast: false });
  box(parent, 0.24, 0.03, 0.32, mats.bookB, 2.25, F + 1.115, -3.05, { cast: false });
  addCylinder(parent, 0.1, 0.12, 0.02, 16, mats.bronze, 2.95, F + 1.08, -4.35, { cast: false });
  addCylinder(parent, 0.015, 0.015, 0.3, 8, mats.bronze, 2.95, F + 1.22, -4.35, { cast: false });
  const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.11, 16, 10), mats.lightWarm);
  lamp.position.set(2.95, F + 1.36, -4.35);
  parent.add(lamp);
  // 入口侧的留言台/矮几
  box(parent, 0.5, 0.04, 1.5, mats.oak, -1.68, F + 0.78, -2.55, { unit: 0.7 });
  box(parent, 0.08, 0.74, 0.08, mats.oakDark, -1.68, F + 0.37, -3.18, { unit: 0.9 });
  box(parent, 0.08, 0.74, 0.08, mats.oakDark, -1.68, F + 0.37, -1.92, { unit: 0.9 });
  makeCollider(collisions, -1.95, -3.32, -1.4, -1.78, '留言台');
}

function addGallery(parent, mats) {
  addFramedArt(parent, mats, mats.art1, 1.88, 1.5, -6.2, F + 1.82, -0.865, 0);
  addFramedArt(parent, mats, mats.poster, 0.86, 1.16, -9.2, F + 1.66, 1.86, Math.PI);
  addBench(parent, mats, -7.1, -5.3, -0.53, F + 0.45, 0.46);
  // 建筑模型展台
  const px = -9.7;
  const pz = -0.36;
  box(parent, 0.86, 0.9, 0.86, mats.plasterWarm, px, F + 0.45, pz, { unit: 0.8, name: 'model-plinth' });
  box(parent, 0.92, 0.045, 0.92, mats.oak, px, F + 0.922, pz, { unit: 0.8 });
  makeCollider(collisions, px - 0.46, pz - 0.46, px + 0.46, pz + 0.46, '模型展台');
  // 小尺度建筑模型（原创）
  const my = F + 0.945;
  box(parent, 0.58, 0.025, 0.4, mats.stoneL, px, my + 0.012, pz, { cast: false, unit: 1 });
  box(parent, 0.42, 0.13, 0.08, mats.ceramic, px, my + 0.09, pz - 0.1, { unit: 1 });
  box(parent, 0.08, 0.16, 0.26, mats.ceramic, px - 0.17, my + 0.105, pz + 0.03, { unit: 1 });
  box(parent, 0.08, 0.16, 0.26, mats.ceramic, px + 0.17, my + 0.105, pz + 0.03, { unit: 1 });
  box(parent, 0.17, 0.06, 0.32, mats.oakDark, px, my + 0.17, pz + 0.03, { unit: 1, cast: false });
  addCylinder(parent, 0.008, 0.008, 0.14, 6, mats.black, px - 0.04, my + 0.22, pz + 0.1, { cast: false });
  const miniLeaf = new THREE.Mesh(new THREE.IcosahedronGeometry(0.055, 0), mats.hedge);
  miniLeaf.position.set(px - 0.04, my + 0.3, pz + 0.1);
  parent.add(miniLeaf);
  // 靠北墙的边柜
  box(parent, 0.34, 0.72, 1.4, mats.oak, -3.1, F + 0.36, -0.68, { unit: 0.8 });
  makeCollider(collisions, -3.29, -1.0, -2.9, -0.36, '边柜');
}

function addTeaTable(parent, mats, x, z) {
  const topY = F + 0.72;
  box(parent, 0.96, 0.06, 0.96, mats.oak, x, topY, z, { unit: 0.6 });
  for (const [dx, dz] of [[-0.38, -0.38], [0.38, -0.38], [-0.38, 0.38], [0.38, 0.38]]) {
    box(parent, 0.06, 0.68, 0.06, mats.oakDark, x + dx, F + 0.34, z + dz, { unit: 1.0 });
  }
  // 茶壶与杯
  addVase(parent, mats, x - 0.16, topY + 0.03, z + 0.05, 0.52, 1, mats.ceramicDark);
  addCylinder(parent, 0.055, 0.06, 0.012, 12, mats.ceramic, x + 0.12, topY + 0.035, z + 0.12, { cast: false });
  addCylinder(parent, 0.045, 0.05, 0.04, 12, mats.ceramic, x + 0.12, topY + 0.06, z + 0.12, { cast: false });
  addCylinder(parent, 0.045, 0.05, 0.04, 12, mats.ceramic, x + 0.26, topY + 0.06, z - 0.2, { cast: false });
  makeCollider(collisions, x - 0.5, z - 0.5, x + 0.5, z + 0.5, '茶桌');
  // 四个圆凳
  addStool(parent, mats, x - 0.78, z, F + 0.45, mats.fabricLight);
  addStool(parent, mats, x + 0.78, z, F + 0.45, mats.fabricLight);
  addStool(parent, mats, x, z - 0.78, F + 0.45, mats.fabricLight);
  addStool(parent, mats, x, z + 0.78, F + 0.45, mats.fabricLight);
}

function addTea(parent, mats) {
  addTeaTable(parent, mats, -8.55, 4.72);
  addTeaTable(parent, mats, -5.95, 4.72);
  // 西窗下的长坐凳
  box(parent, 0.42, 0.42, 3.0, mats.oak, -10.57, F + 0.21, 4.0, { unit: 0.6 });
  box(parent, 0.38, 0.045, 2.9, mats.fabricLight, -10.57, F + 0.4425, 4.0, { unit: 0.8 });
  makeCollider(collisions, -10.82, 2.5, -10.35, 5.5, '窗边坐凳');
  // 北墙茶柜
  box(parent, 2.25, 0.86, 0.48, mats.oak, -9.55, F + 0.43, 2.36, { unit: 0.65, name: 'tea-cabinet' });
  box(parent, 2.33, 0.055, 0.54, mats.stoneDarkB, -9.55, F + 0.887, 2.36, { unit: 0.8 });
  makeCollider(collisions, -10.68, 2.12, -8.42, 2.6, '茶柜');
  addCylinder(parent, 0.11, 0.12, 0.2, 16, mats.bronze, -10.15, F + 1.0, 2.36, { name: 'kettle' });
  addVase(parent, mats, -9.4, F + 0.915, 2.34, 0.55, 0, mats.ceramicOchre);
  addVase(parent, mats, -8.95, F + 0.915, 2.40, 0.4, 2, mats.ceramicDark);
  // 两盏纸灯
  addPendant(parent, mats, -8.55, 4.72, F + 3.24, 1.45, 0.17);
  addPendant(parent, mats, -5.95, 4.72, F + 3.24, 1.45, 0.17);
}

function addWorkshop(parent, mats) {
  const tx = 7.65;
  const tz = 0.68;
  box(parent, 3.3, 0.07, 1.1, mats.oak, tx, F + 0.9, tz, { unit: 0.55, name: 'worktable' });
  for (const [dx, dz] of [[-1.5, -0.42], [1.5, -0.42], [-1.5, 0.42], [1.5, 0.42]]) {
    box(parent, 0.1, 0.86, 0.1, mats.oakDark, tx + dx, F + 0.43, tz + dz, { unit: 0.9 });
  }
  box(parent, 3.0, 0.04, 0.8, mats.oakDark, tx, F + 0.2, tz, { unit: 0.8 });
  makeCollider(collisions, tx - 1.68, tz - 0.58, tx + 1.68, tz + 0.58, '工作台');
  addStool(parent, mats, 6.55, 0.68 - 0.88, F + 0.455);
  addStool(parent, mats, 7.65, 0.68 - 0.88, F + 0.455);
  addStool(parent, mats, 8.75, 0.68 - 0.88, F + 0.455);
  addStool(parent, mats, 6.55, 0.68 + 0.9, F + 0.455);
  addStool(parent, mats, 8.75, 0.68 + 0.9, F + 0.455);
  // 工作台上的陶坯与工具
  addVase(parent, mats, 6.3, F + 0.935, 0.5, 0.8, 0, mats.ceramicRust);
  addVase(parent, mats, 6.9, F + 0.935, 0.85, 0.6, 2, mats.ceramicOchre);
  addVase(parent, mats, 8.5, F + 0.935, 0.45, 0.7, 1, mats.ceramic);
  box(parent, 0.45, 0.06, 0.3, mats.ceramic, 7.7, F + 0.965, 0.9, { cast: false });
  box(parent, 0.28, 0.08, 0.18, mats.bookC, 7.7, F + 0.99, 0.9, { cast: false });
  // 靠北墙的陶架
  const sx1 = 6.32;
  const sx2 = 8.72;
  const sz = -0.7;
  box(parent, sx2 - sx1, 2.1, 0.03, mats.oakDark, (sx1 + sx2) / 2, F + 1.05, -0.855, { unit: 0.5, name: 'shelf-back' });
  box(parent, 0.045, 2.1, 0.32, mats.oakDark, sx1, F + 1.05, sz, { unit: 0.8 });
  box(parent, 0.045, 2.1, 0.32, mats.oakDark, sx2, F + 1.05, sz, { unit: 0.8 });
  const shelfYs = [0.36, 0.94, 1.52, 2.06];
  for (const sy of shelfYs) {
    box(parent, sx2 - sx1, 0.045, 0.34, mats.oak, (sx1 + sx2) / 2, F + sy, sz, { unit: 0.8 });
  }
  makeCollider(collisions, sx1 - 0.05, -0.9, sx2 + 0.05, -0.5, '陶架');
  const shelfItems = [
    [0.34, 6.55, 0, 0.9, mats.ceramicOchre], [0.34, 6.95, 2, 0.65, mats.ceramicDark], [0.34, 7.4, 1, 1.0, mats.ceramic], [0.34, 7.9, 3, 0.9, mats.ceramicRust], [0.34, 8.35, 0, 0.7, mats.ceramicDark],
    [0.92, 6.58, 2, 0.9, mats.ceramic], [0.92, 7.0, 1, 0.75, mats.ceramicOchre], [0.92, 7.55, 0, 0.85, mats.ceramicDark], [0.92, 8.05, 3, 0.8, mats.ceramicRust], [0.92, 8.45, 2, 0.6, mats.ceramic],
    [1.50, 6.6, 1, 0.75, mats.ceramicDark], [1.50, 7.0, 3, 0.8, mats.ceramicOchre], [1.50, 7.5, 0, 0.9, mats.ceramic], [1.50, 8.0, 2, 0.7, mats.ceramicRust], [1.50, 8.4, 1, 0.6, mats.ceramicDark],
    [2.04, 6.65, 0, 0.7, mats.ceramicOchre], [2.04, 7.1, 2, 0.65, mats.ceramic], [2.04, 7.65, 3, 0.8, mats.ceramicDark], [2.04, 8.2, 1, 0.6, mats.ceramicRust],
  ];
  for (const [sy, x, profile, scale, mat] of shelfItems) {
    addVase(parent, mats, x, F + sy + 0.025, sz + 0.02, scale * 0.8, profile, mat);
  }
  // 南墙铁件挂板（原木背板 + 工具剪影）
  box(parent, 1.05, 0.9, 0.035, mats.oakDark, 10.25, F + 1.55, 1.855, { unit: 0.7 });
  for (let i = 0; i < 4; i++) {
    box(parent, 0.035, 0.38 - i * 0.03, 0.03, mats.bronze, 9.98 + i * 0.17, F + 1.57, 1.83, { cast: false, unit: 1.2 });
    addRod(parent, mats, [9.98 + i * 0.17, F + 1.32, 1.83], [9.98 + i * 0.17, F + 1.38 + i * 0.012, 1.83], 0.022, mats.bronze);
  }
}

function addShop(parent, mats) {
  // 中央展台
  const tx = 8.25;
  const tz = 3.98;
  box(parent, 1.55, 0.75, 0.9, mats.oak, tx, F + 0.375, tz, { unit: 0.6, name: 'shop-table' });
  box(parent, 1.63, 0.045, 0.98, mats.stoneDarkB, tx, F + 0.7725, tz, { unit: 0.8 });
  makeCollider(collisions, tx - 0.84, tz - 0.52, tx + 0.84, tz + 0.52, '展售台');
  addVase(parent, mats, 7.72, F + 0.8, 3.95, 0.9, 0, mats.ceramic);
  addVase(parent, mats, 8.15, F + 0.8, 4.1, 0.72, 2, mats.ceramicOchre);
  addVase(parent, mats, 8.62, F + 0.8, 3.9, 1.0, 1, mats.ceramicRust);
  addVase(parent, mats, 8.92, F + 0.8, 4.12, 0.6, 3, mats.ceramicDark);
  // 西侧矮柜
  box(parent, 0.48, 0.72, 1.9, mats.oak, 4.34, F + 0.36, 3.15, { unit: 0.65 });
  box(parent, 0.54, 0.045, 1.98, mats.stoneDarkB, 4.34, F + 0.7425, 3.15, { unit: 0.8 });
  makeCollider(collisions, 4.08, 2.18, 4.6, 4.12, '矮柜');
  addVase(parent, mats, 4.34, F + 0.77, 2.55, 0.7, 0, mats.ceramicDark);
  addVase(parent, mats, 4.34, F + 0.77, 3.15, 0.9, 1, mats.ceramicOchre);
  addVase(parent, mats, 4.34, F + 0.77, 3.75, 0.6, 2, mats.ceramic);
  // 南窗下的低展架
  box(parent, 3.2, 0.7, 0.42, mats.oak, 7.5, F + 0.35, 5.58, { unit: 0.65, name: 'window-shelf' });
  box(parent, 3.28, 0.045, 0.48, mats.oakDark, 7.5, F + 0.7225, 5.58, { unit: 0.8 });
  makeCollider(collisions, 5.86, 5.34, 9.14, 5.8, '窗下展架');
  for (let i = 0; i < 4; i++) {
    addVase(parent, mats, 6.1 + i * 0.9, F + 0.75, 5.57, 0.65 + (i % 2) * 0.2, i, i % 2 ? mats.ceramicOchre : mats.ceramic);
  }
  // 挂画（商店）
  addFramedArt(parent, mats, mats.art2, 1.25, 1.0, 10.0, F + 1.72, 2.13, 0);
  // 入口内侧的纺织品叠放
  box(parent, 0.6, 0.16, 0.42, mats.fabric, 5.2, F + 0.95, 5.45, { unit: 0.9 });
  box(parent, 0.55, 0.12, 0.38, mats.fabricLight, 5.22, F + 1.09, 5.45, { unit: 0.9 });
}

function addWC(parent, mats) {
  // 马桶（靠北墙）
  box(parent, 0.66, 0.42, 0.48, mats.ceramic, -5.02, F + 0.38, -5.55, { unit: 1.0, name: 'wc-body' });
  const lid = new THREE.Mesh(new THREE.SphereGeometry(0.3, 18, 10), mats.ceramic);
  lid.scale.set(1.05, 0.28, 1.3);
  lid.position.set(-5.02, F + 0.55, -5.47);
  lid.castShadow = true;
  parent.add(lid);
  box(parent, 0.2, 0.1, 0.025, mats.bronze, -5.02, F + 1.01, -5.79, { cast: false });
  makeCollider(collisions, -5.38, -5.82, -4.66, -5.2, '马桶');
  // 洗手盆（西墙）
  box(parent, 0.46, 0.15, 0.58, mats.ceramic, -5.6, F + 0.82, -4.18, { unit: 1.0, name: 'basin' });
  box(parent, 0.32, 0.018, 0.4, mats.black, -5.6, F + 0.902, -4.18, { cast: false });
  addRod(parent, mats, [-5.76, F + 0.9, -4.18], [-5.6, F + 0.98, -4.18], 0.018, mats.bronze);
  addRod(parent, mats, [-5.6, F + 0.98, -4.18], [-5.6, F + 0.98, -4.05], 0.018, mats.bronze);
  makeCollider(collisions, -5.82, -4.5, -5.37, -3.88, '洗手盆');
  // 镜子
  const mirror = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.78), mats.mirror);
  mirror.rotation.y = Math.PI / 2;
  mirror.position.set(-5.805, F + 1.55, -4.18);
  parent.add(mirror);
  // 无障碍扶手
  addRod(parent, mats, [-5.4, F + 0.98, -5.76], [-4.66, F + 0.98, -5.76], 0.022, mats.bronze, { name: 'grab-bar' });
  addRod(parent, mats, [-4.66, F + 0.62, -5.76], [-4.66, F + 1.5, -5.76], 0.022, mats.bronze, { name: 'grab-bar' });
  addRod(parent, mats, [-5.77, F + 1.06, -4.62], [-5.77, F + 1.06, -3.78], 0.022, mats.bronze, { name: 'grab-bar' });
  // 纸巾架
  box(parent, 0.12, 0.12, 0.04, mats.bronze, -4.75, F + 0.95, -4.25, { cast: false });
}

function addSupportRooms(parent, mats) {
  // 档案室：靠西侧内墙的书架 + 阅览桌（书架整体在档案室一侧，不进入 archive-wc 墙体）
  const sx = ARCHIVE_SHELF.backCenterX;
  box(parent, ARCHIVE_SHELF.backThickness, 2.0, 4.0, mats.oakDark, sx, F + 1.0, -3.5, { unit: 0.7 });
  for (let i = 0; i < 5; i++) {
    box(parent, ARCHIVE_SHELF.shelfWidth, 0.045, 4.0, mats.oak, sx + ARCHIVE_SHELF.shelfCenterOffset, F + 0.15 + i * 0.44, -3.5, { unit: 0.8 });
    for (let j = 0; j < 6; j++) {
      if ((i + j) % 3 === 0) continue;
      const bw = 0.2 + ((i * 7 + j * 3) % 5) * 0.035;
      box(parent, ARCHIVE_SHELF.bookWidth, 0.3 + ((i + j) % 3) * 0.03, bw, [mats.bookA, mats.bookB, mats.bookC, mats.bookD][(i + j) % 4], sx + ARCHIVE_SHELF.bookCenterOffset, F + 0.34 + i * 0.44, -5.2 + j * 0.58, { cast: false, unit: 1.1 });
    }
  }
  box(parent, 1.5, 0.06, 0.75, mats.oak, -8.15, F + 0.74, -3.6, { unit: 0.7 });
  for (const [dx, dz] of [[-0.65, -0.3], [0.65, -0.3], [-0.65, 0.3], [0.65, 0.3]]) {
    box(parent, 0.08, 0.7, 0.08, mats.oakDark, -8.15 + dx, F + 0.35, -3.6 + dz, { unit: 0.9 });
  }
  // 备餐间：北墙操作台
  box(parent, 2.9, 0.86, 0.55, mats.oak, 5.65, F + 0.43, -5.5, { unit: 0.6 });
  box(parent, 2.98, 0.06, 0.61, mats.stoneDarkB, 5.65, F + 0.88, -5.5, { unit: 0.8 });
  box(parent, 0.6, 0.45, 0.4, mats.ceramic, 5.2, F + 1.13, -5.62, { unit: 0.9 });
  // 管理用房：桌与矮柜
  box(parent, 1.9, 0.06, 0.8, mats.oak, 9.35, F + 0.74, -4.35, { unit: 0.7 });
  for (const [dx, dz] of [[-0.8, -0.3], [0.8, -0.3], [-0.8, 0.3], [0.8, 0.3]]) {
    box(parent, 0.07, 0.7, 0.07, mats.oakDark, 9.35 + dx, F + 0.35, -4.35 + dz, { unit: 0.9 });
  }
  box(parent, 0.36, 1.7, 1.1, mats.oak, 7.74, F + 0.85, -5.1, { unit: 0.7 });
  box(parent, 0.45, 0.05, 0.45, mats.fabric, 9.3, F + 0.47, -4.35, { unit: 0.9 });
  // 设备间：水箱与管道
  for (const x of [-5.1, -3.9]) {
    addCylinder(parent, 0.38, 0.38, 1.5, 16, mats.ceramicDark, x, F + 0.75, -2.75, { name: 'tank' });
    addCylinder(parent, 0.12, 0.12, 0.16, 12, mats.bronze, x, F + 1.58, -2.75, { name: 'tank-cap' });
  }
  addRod(parent, mats, [-5.1, F + 1.4, -2.75], [-3.9, F + 1.4, -2.75], 0.045, mats.bronze, { name: 'pipe' });
}

function addCeilingsAndLights({ root, mats }) {
  const group = new THREE.Group();
  group.name = 'ceilings';
  root.add(group);
  // 侧翼平吊顶：让山墙内的屋面结构留给外观，室内得到稳定的 3.24m 净高
  const ceilingY = F + 3.3;
  box(group, 8.62, 0.06, 6.66, mats.timberSoffit, -6.49, ceilingY, 2.47, { unit: 0.3, cast: true, name: 'ceiling-west' });
  box(group, 8.62, 0.06, 6.66, mats.timberSoffit, 7.46, ceilingY, 2.47, { unit: 0.3, cast: true, name: 'ceiling-east' });
  // 北侧体量的平屋面底面本身就是木吊顶（见 roof），加通长木梁
  for (const z of [-5.2, -4.3, -3.4, -2.5, -1.6]) {
    box(group, 6.1, 0.14, 0.16, mats.oakDark, 1.0, F + 3.2, z, { unit: 0.35, name: 'lobby-beam' });
  }
  // 两翼梁
  for (const x of [-6.5, 7.5]) {
    for (const z of [-0.35, 0.9, 3.0, 4.4, 5.5]) {
      // 两翼宽度±4.3，分别处理
      if (x < 0) box(group, 8.4, 0.15, 0.14, mats.oakDark, -6.49, F + 3.17, z, { unit: 0.4, name: 'wing-beam' });
      else box(group, 6.2, 0.15, 0.14, mats.oakDark, 7.46, F + 3.17, z, { unit: 0.4, name: 'wing-beam' });
    }
  }
  // 灯具
  addLinearLight(group, mats, 1.0, F + 3.05, -4.3, 2.2, 'x');
  addLinearLight(group, mats, 1.0, F + 3.05, -2.5, 2.2, 'x');
  addLinearLight(group, mats, -8.1, F + 3.05, 0.5, 2.2, 'x');
  addLinearLight(group, mats, -4.6, F + 3.05, 0.5, 2.2, 'x');
  addLinearLight(group, mats, 7.46, F + 3.05, 0.25, 1.9, 'z');
  addLinearLight(group, mats, 7.46, F + 3.05, 1.25, 1.9, 'z');
  addLinearLight(group, mats, 6.0, F + 3.05, 4.0, 2.1, 'z');
  addLinearLight(group, mats, 8.9, F + 3.05, 4.0, 2.1, 'z');
  addLinearLight(group, mats, -4.0, F + 2.95, -4.65, 0.75, 'x');
  // 茶室两盏吊灯（在 addTea 里已做）
}

function addInteriors({ root, mats }) {
  const group = new THREE.Group();
  group.name = 'interiors';
  root.add(group);
  addReception(group, mats);
  addGallery(group, mats);
  addTea(group, mats);
  addWorkshop(group, mats);
  addShop(group, mats);
  addWC(group, mats);
  addSupportRooms(group, mats);
  addCeilingsAndLights({ root, mats });
  return group;
}

function buildSite({ root, mats, planters }) {
  const group = new THREE.Group();
  group.name = 'site';
  root.add(group);

  // 草地大面：远到地平线之外，草叶贴图保持约每 8m 一个循环。
  const groundGeom = new THREE.PlaneGeometry(4500, 4500);
  const uv = groundGeom.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 540, uv.getY(i) * 540);
  const ground = new THREE.Mesh(groundGeom, mats.grass);
  ground.rotation.x = -Math.PI / 2;
  ground.position.set(0, -0.03, -600);
  ground.receiveShadow = true;
  ground.name = 'meadow-ground';
  group.add(ground);

  // 远山三层
  addMountainRidge({ root: group, material: mats.mountainFar, z: -310, height: 72, seed: 31, width: 3600 });
  addMountainRidge({ root: group, material: mats.mountainMid, z: -225, height: 50, seed: 53, width: 2200 });
  addMountainRidge({ root: group, material: mats.mountainNear, z: -155, height: 32, seed: 71, width: 1600 });
  addDistantForest({ root: group, mats });

  // 入口前场：碎石带 + 两侧树
  box(group, 9, 0.025, 3.2, mats.gravel, 1, 0.012, 22.2, { unit: 0.55, cast: false, receive: true, name: 'arrival-gravel' });

  // 场地乔木
  for (const tree of SITE_TREES) {
    addBroadleafTree({ parent: group, mats, x: tree.x, z: tree.z, scale: tree.scale, seed: tree.seed, baseY: -0.02, colliders: collisions });
  }
  addMeadow({ root: group, mats, sceneReserved: true });

  // 台地边缘花池：同时作为安全边界和视觉收口
  TERRACE_PLANTERS.forEach((r, i) => addPlanter({
    parent: group, mats,
    x1: r.xMin, x2: r.xMax, z1: r.zMin, z2: r.zMax,
    colliders: collisions, seed: 200 + i, planters,
  }));

  // 花池植物：观赏草 + 低矮灌木
  const grassPositions = [];
  const shrubPositions = [];
  const rnd = rng(0x9a31);
  for (const p of planters) {
    const area = (p.x2 - p.x1) * (p.z2 - p.z1);
    const grassCount = Math.max(8, Math.floor(area * 4.5));
    const shrubCount = Math.max(3, Math.floor(area * 1.1));
    for (let i = 0; i < grassCount; i++) {
      grassPositions.push([p.x1 + rnd() * (p.x2 - p.x1), p.z1 + rnd() * (p.z2 - p.z1), 0.25 + rnd() * 0.34, 0.7 + rnd() * 0.5]);
    }
    for (let i = 0; i < shrubCount; i++) {
      shrubPositions.push([p.x1 + rnd() * (p.x2 - p.x1), p.z1 + rnd() * (p.z2 - p.z1), 0.18 + rnd() * 0.22]);
    }
  }
  const grassMatrices = new THREE.InstancedMesh(makeGrassTuftGeometry(), mats.grassTuft, grassPositions.length);
  const dummy = new THREE.Object3D();
  const grassColor = new THREE.Color();
  for (let i = 0; i < grassPositions.length; i++) {
    const [x, z, h, r] = grassPositions[i];
    dummy.position.set(x, 1.44, z);
    dummy.scale.set(r, h, r);
    dummy.rotation.y = rnd() * Math.PI * 2;
    dummy.updateMatrix();
    grassMatrices.setMatrixAt(i, dummy.matrix);
    grassColor.setHSL(0.23 + rnd() * 0.05, 0.32 + rnd() * 0.14, 0.32 + rnd() * 0.12);
    grassMatrices.setColorAt(i, grassColor);
  }
  grassMatrices.castShadow = true;
  grassMatrices.instanceMatrix.needsUpdate = true;
  if (grassMatrices.instanceColor) grassMatrices.instanceColor.needsUpdate = true;
  group.add(grassMatrices);

  const shrubs = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), mats.hedge, shrubPositions.length);
  for (let i = 0; i < shrubPositions.length; i++) {
    const [x, z, s] = shrubPositions[i];
    dummy.position.set(x, 1.44 + s * 0.55, z);
    dummy.scale.set(s * 1.3, s, s * 1.2);
    dummy.rotation.set(0, rnd() * Math.PI, 0);
    dummy.updateMatrix();
    shrubs.setMatrixAt(i, dummy.matrix);
  }
  shrubs.castShadow = true;
  shrubs.receiveShadow = true;
  shrubs.instanceMatrix.needsUpdate = true;
  group.add(shrubs);

  // 入口步道两侧的低草
  addCourtyardTree({ parent: root, mats, x: TREE.center.x, z: TREE.center.z, baseY: F + 0.38 });

  return group;
}

/* ————————————————————————————————————————————————
 * 光照与天空
 * ———————————————————————————————————————————————— */
export function getSunDirection(hour) {
  const h = clamp(hour, LIGHTING.dayStart, LIGHTING.dayEnd);
  // 教学化轨迹：6 点日出、18 点日落，轨迹略偏南；并非日照分析。
  const t = ((h - 6) / 12) * Math.PI;
  return new THREE.Vector3(Math.cos(t) * 0.95, 0.18 + 0.82 * Math.sin(t), 0.46).normalize();
}

function addInteriorLights(root) {
  const group = new THREE.Group();
  group.name = 'interior-lights';
  root.add(group);
  const specs = [
    { x: 1.0, y: F + 2.85, z: -3.2, intensity: 28, distance: 10, name: 'lobby-fill' },
    { x: -6.3, y: F + 2.7, z: 0.4, intensity: 30, distance: 9, name: 'gallery-fill' },
    { x: -8.55, y: F + 2.55, z: 4.72, intensity: 12, distance: 6, name: 'tea-fill-a' },
    { x: -5.95, y: F + 2.55, z: 4.72, intensity: 12, distance: 6, name: 'tea-fill-b' },
    { x: 7.5, y: F + 2.7, z: 0.6, intensity: 26, distance: 9, name: 'workshop-fill' },
    { x: 7.5, y: F + 2.7, z: 3.9, intensity: 22, distance: 9, name: 'shop-fill' },
    { x: -4.0, y: F + 2.3, z: -4.6, intensity: 9, distance: 5, name: 'wc-fill' },
  ];
  const lights = [];
  for (const s of specs) {
    const light = new THREE.PointLight(0xffd6aa, s.intensity, s.distance, 2);
    light.position.set(s.x, s.y, s.z);
    light.name = s.name;
    light.castShadow = false;
    group.add(light);
    lights.push(light);
  }
  return { group, lights };
}

function addSkyAndSun({ scene, renderer }) {
  // 天空
  const sky = new Sky();
  sky.scale.setScalar(650);
  sky.name = 'sky';
  scene.add(sky);
  const skyUniforms = sky.material.uniforms;
  skyUniforms.turbidity.value = 2.0;
  skyUniforms.rayleigh.value = 1.25;
  skyUniforms.mieCoefficient.value = 0.003;
  skyUniforms.mieDirectionalG.value = 0.8;

  // 环境反射（程序化室内环境，不加载贴图）
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envScene = new RoomEnvironment();
  const envTex = pmrem.fromScene(envScene, 0.04).texture;
  scene.environment = envTex;
  scene.environmentIntensity = 0.3;
  pmrem.dispose();
  envScene.dispose?.();

  const hemi = new THREE.HemisphereLight(0xc6d5de, 0x57513f, 0.42);
  hemi.name = 'hemi';
  scene.add(hemi);

  const sun = new THREE.DirectionalLight(0xfff0db, 3.7);
  sun.name = 'sun';
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.camera.left = -30;
  sun.shadow.camera.right = 30;
  sun.shadow.camera.top = 30;
  sun.shadow.camera.bottom = -30;
  sun.shadow.camera.near = 1;
  sun.shadow.camera.far = 220;
  sun.shadow.bias = -0.00035;
  sun.shadow.normalBias = 0.028;
  sun.target.position.set(0, 1.2, -1.0);
  scene.add(sun);
  scene.add(sun.target);

  // 轻微的环境底光，保证吊顶下没有纯黑
  const ambient = new THREE.AmbientLight(0xffffff, 0.08);
  ambient.name = 'ambient';
  scene.add(ambient);

  const dir = getSunDirection(LIGHTING.defaultHour);
  sun.position.copy(dir).multiplyScalar(LIGHTING.sunDistance).add(sun.target.position);
  skyUniforms.sunPosition.value.copy(dir);

  scene.fog = new THREE.FogExp2(0xc6cec4, 0.0034);

  return { sky, sun, hemi, ambient, envTex, dir };
}

/* ————————————————————————————————————————————————
 * 静态几何合并：同材质 + 同阴影标记的静态网格合成一个 draw call。
 * 玻璃、水面、剖切盖板、标签、实例化网格以及自定义着色器不参与。
 * ———————————————————————————————————————————————— */
function mergeStaticGeometry({ root, excludeGroups = [] }) {
  root.updateMatrixWorld(true);
  const candidates = [];
  const excluded = new Set(excludeGroups);
  root.traverse((obj) => {
    if (!obj.isMesh) return;
    if (obj.isInstancedMesh || obj.isSkinnedMesh) return;
    if (Array.isArray(obj.material)) return;
    const mat = obj.material;
    if (!mat || mat.isShaderMaterial) return;
    if (mat.transparent || mat.opacity < 1 || mat.depthWrite === false) return;
    if (obj.renderOrder !== 0) return;
    let p = obj.parent;
    while (p) {
      if (excluded.has(p)) return;
      p = p.parent;
    }
    candidates.push(obj);
  });

  const groups = new Map();
  for (const mesh of candidates) {
    const key = `${mesh.material.uuid}|${mesh.castShadow ? 1 : 0}|${mesh.receiveShadow ? 1 : 0}`;
    if (!groups.has(key)) groups.set(key, { material: mesh.material, cast: mesh.castShadow, receive: mesh.receiveShadow, meshes: [] });
    groups.get(key).meshes.push(mesh);
  }

  let mergedGroups = 0;
  let mergedMeshes = 0;
  for (const group of groups.values()) {
    if (group.meshes.length < 2) continue;
    const geoms = [];
    for (const mesh of group.meshes) {
      let g = mesh.geometry.clone();
      if (g.index) {
        const nonIndexed = g.toNonIndexed();
        g.dispose();
        g = nonIndexed;
      }
      if (!g.attributes.normal) g.computeVertexNormals();
      if (!g.attributes.uv) {
        const count = g.attributes.position.count;
        g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(count * 2), 2));
      }
      // 只保留合并所需的属性，避免不同几何的属性集合不一致。
      for (const name of Object.keys(g.attributes)) {
        if (name !== 'position' && name !== 'normal' && name !== 'uv') g.deleteAttribute(name);
      }
      // 若有索引则转成非索引，保证所有待合并几何的形态一致。
      g.applyMatrix4(mesh.matrixWorld);
      geoms.push(g);
    }
    const mergedGeom = mergeGeometries(geoms, false);
    if (!mergedGeom) {
      console.warn('[Xishan] 合并几何失败，保留原网格');
      for (const g of geoms) g.dispose();
      continue;
    }
    // 合并成功后释放临时几何。
    for (const g of geoms) g.dispose();
    const merged = new THREE.Mesh(mergedGeom, group.material);
    merged.castShadow = group.cast;
    merged.receiveShadow = group.receive;
    merged.name = `merged-${group.material.name || group.material.uuid.slice(0, 6)}`;
    root.add(merged);
    for (const mesh of group.meshes) {
      mesh.parent?.remove(mesh);
      // 原始几何不再被渲染，释放其 GPU 资源。
      mesh.geometry.dispose();
    }
    mergedGroups++;
    mergedMeshes += group.meshes.length;
  }
  return { mergedGroups, mergedMeshes, sourceMeshes: candidates.length };
}

/* ————————————————————————————————————————————————
 * 世界装配
 * ———————————————————————————————————————————————— */
export function buildWorld({ scene, renderer }) {
  collisions.length = 0;
  const root = new THREE.Group();
  root.name = 'world';
  scene.add(root);

  const tex = createTextureLibrary(renderer);
  const mats = createMaterials(tex);
  const capsGroup = new THREE.Group();
  capsGroup.name = 'section-caps';
  capsGroup.visible = false;
  root.add(capsGroup);
  const glassMeshes = [];

  buildWalls({ scene, mats, colliders: collisions, glassMeshes, capsGroup, root });
  buildRoofs({ root, mats });
  const floors = buildFloors({ root, mats });
  buildRamp({ root, mats });
  buildGateWall({ root, mats, colliders: collisions, capsGroup });
  const site = buildSite({ root, mats, planters: [] });
  addInteriors({ root, mats });
  const { group: lightGroup, lights } = addInteriorLights(root);

  const labelsGroup = new THREE.Group();
  labelsGroup.name = 'labels';
  labelsGroup.visible = false;
  root.add(labelsGroup);
  for (const [index, label] of LABELS.entries()) {
    // 空间锚点只放编号；名称与关键数据由左侧固定清单承载，彻底避免大标签互相遮挡。
    const el = document.createElement('div');
    el.className = 'label-pin';
    el.textContent = String(index + 1).padStart(2, '0');
    el.setAttribute('aria-hidden', 'true');
    const obj = new CSS2DObject(el);
    obj.position.set(label.pos[0], label.pos[1], label.pos[2]);
    obj.name = `label-${label.id}`;
    labelsGroup.add(obj);
  }

  const skyAndSun = addSkyAndSun({ scene, renderer });

  // 合并静态网格；保留透明材质、实例化网格、剖切盖板与标签。
  const mergeStats = mergeStaticGeometry({
    root,
    excludeGroups: [capsGroup, labelsGroup],
  });

  return {
    root,
    mats,
    tex,
    capsGroup,
    labelsGroup,
    glassMeshes,
    colliders: collisions,
    waterNormal: tex.waterNormal,
    waterMesh: floors.water,
    lights,
    lightsGroup: lightGroup,
    mergeStats,
    ...skyAndSun,
    daylight: {
      min: LIGHTING.dayStart,
      max: LIGHTING.dayEnd,
    },
  };
}

export function floorHeightAt(x, z) {
  const t = SITE.terrace;
  if (x >= t.xMin && x <= t.xMax && z >= t.zMin && z <= t.zMax) return LEVELS.floor;
  const r = SITE.ramp;
  if (x >= r.xMin && x <= r.xMax && z >= r.zTop && z <= r.zBottom) {
    return clamp(((r.zBottom - z) / r.run) * r.rise, 0, r.rise);
  }
  return 0;
}



