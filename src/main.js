import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { CSS2DRenderer } from 'three/addons/renderers/CSS2DRenderer.js';
import './style.css';
import {
  BUILDING,
  ROOMS,
  WALLS,
  ACCESS_CHECKS,
  TOUR,
  LIGHTING,
  SITE,
  LEVELS,
  LABELS,
} from './data.js';
import { buildWorld, floorHeightAt, getSunDirection } from './scene.js';
import { clamp, smoothstep, formatClock, formatSeconds } from './util.js';

const container = document.getElementById('scene');
const loading = document.getElementById('loading');

/* ————————————————————————————————————————————————
 * 渲染器与场景
 * ———————————————————————————————————————————————— */
const renderer = new THREE.WebGLRenderer({
  antialias: true,
  alpha: false,
  powerPreference: 'high-performance',
  stencil: false,
});
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, window.innerWidth < 760 ? 1.5 : 1.8));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.02;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.localClippingEnabled = true;
container.appendChild(renderer.domElement);

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(55, window.innerWidth / window.innerHeight, 0.08, 1200);
camera.rotation.order = 'YXZ';

const labelRenderer = new CSS2DRenderer();
labelRenderer.setSize(window.innerWidth, window.innerHeight);
labelRenderer.domElement.className = 'label-layer';
Object.assign(labelRenderer.domElement.style, {
  position: 'fixed',
  inset: '0',
  pointerEvents: 'none',
  zIndex: '5',
  overflow: 'hidden',
});
document.body.appendChild(labelRenderer.domElement);

const world = buildWorld({ scene, renderer });

const controls = new OrbitControls(camera, renderer.domElement);
controls.enabled = false;
controls.enableDamping = true;
controls.dampingFactor = 0.07;
controls.minDistance = 5;
controls.maxDistance = 62;
controls.maxPolarAngle = Math.PI * 0.492;
controls.target.set(0, 2.35, 0);

/* ————————————————————————————————————————————————
 * 状态与 UI
 * ———————————————————————————————————————————————— */
const state = {
  mode: 'walk',
  hour: LIGHTING.defaultHour,
  labels: false,
  section: false,
  tourElapsed: 0,
  tourPlaying: false,
  tourShot: 0,
  tourCaptionShot: -1,
  fps: 0,
  infoOpen: false,
};

const walk = {
  x: SITE.controls.start.x,
  z: SITE.controls.start.z,
  yaw: SITE.controls.start.yaw || 0,
  pitch: 0,
};

const keys = new Set();
const touchMove = { forward: false, back: false, left: false, right: false };

const modeButtons = [...document.querySelectorAll('[data-mode]')];
const walkHint = document.getElementById('walkHint');
const tourCaption = document.getElementById('tourCaption');
const tourTitle = document.getElementById('tourTitle');
const tourText = document.getElementById('tourText');
const tourBar = document.getElementById('tourBar');
const tourTime = document.getElementById('tourTime');
const tourPlay = document.getElementById('tourPlay');
const tourReplay = document.getElementById('tourReplay');
const labelToggle = document.getElementById('labelToggle');
const sectionToggle = document.getElementById('sectionToggle');
const resetBtn = document.getElementById('resetBtn');
const sunSlider = document.getElementById('sunSlider');
const sunTime = document.getElementById('sunTime');
const infoToggle = document.getElementById('infoToggle');
const infoPanel = document.getElementById('infoPanel');
const infoClose = document.getElementById('infoClose');
const touchPad = document.getElementById('touchPad');
const fadeEl = document.getElementById('fade');

/* 左侧固定标注清单：与 3D 编号点一一对应，不依赖投影重叠，任何视角都能读。 */
const labelPanel = document.createElement('aside');
labelPanel.id = 'labelPanel';
labelPanel.className = 'label-panel';
labelPanel.hidden = true;
labelPanel.setAttribute('aria-label', '空间标注');
{
  const head = document.createElement('div');
  head.className = 'label-panel-head';
  const headTitle = document.createElement('span');
  headTitle.textContent = '空间标注';
  const headCount = document.createElement('span');
  headCount.textContent = `${LABELS.length} 项`;
  head.append(headTitle, headCount);
  const list = document.createElement('ol');
  list.className = 'label-list';
  LABELS.forEach((label, i) => {
    const item = document.createElement('li');
    item.className = 'label3d';
    const num = document.createElement('span');
    num.className = 'label-num';
    num.textContent = String(i + 1).padStart(2, '0');
    const body = document.createElement('span');
    body.className = 'label-body';
    const name = document.createElement('strong');
    name.textContent = label.text;
    const sub = document.createElement('small');
    sub.textContent = label.sub;
    body.append(name, sub);
    item.append(num, body);
    list.append(item);
  });
  labelPanel.append(head, list);
}
document.getElementById('hud').appendChild(labelPanel);
labelToggle.setAttribute('aria-controls', 'labelPanel');

/* ————————————————————————————————————————————————
 * 剖切与标签
 * ———————————————————————————————————————————————— */
const sectionPlane = new THREE.Plane(
  new THREE.Vector3(0, -1, 0),
  LEVELS.floor + LIGHTING.sectionCutHeight,
);

function setSection(on) {
  state.section = !!on;
  for (const mat of world.mats.building) {
    mat.clippingPlanes = state.section ? [sectionPlane] : [];
    mat.needsUpdate = true;
  }
  world.capsGroup.visible = state.section;
  sectionToggle.setAttribute('aria-pressed', String(state.section));
  sectionToggle.textContent = state.section ? '恢复' : '剖切';
}

function setLabels(on) {
  state.labels = !!on;
  world.labelsGroup.visible = state.labels;
  labelPanel.hidden = !state.labels;
  labelToggle.setAttribute('aria-pressed', String(state.labels));
  labelToggle.textContent = state.labels ? '收起标注' : '标注';
  if (state.labels && window.innerWidth <= 860) setInfoOpen(false);
}

/* ————————————————————————————————————————————————
 * 日照
 * ———————————————————————————————————————————————— */
const lowSunColor = new THREE.Color();
const highSunColor = new THREE.Color(0xfff0db);
const lowColor = new THREE.Color(0xffc88a);

function setHour(hour) {
  state.hour = clamp(Number(hour), LIGHTING.dayStart, LIGHTING.dayEnd);
  const dir = getSunDirection(state.hour);
  world.sun.position.copy(dir).multiplyScalar(LIGHTING.sunDistance).add(world.sun.target.position);
  world.sky.material.uniforms.sunPosition.value.copy(dir);
  const low = clamp((0.62 - dir.y) / 0.42, 0, 1);
  lowSunColor.copy(highSunColor).lerp(lowColor, low * 0.8);
  world.sun.color.copy(lowSunColor);
  world.sun.intensity = 3.7 * (0.76 + 0.24 * clamp(dir.y / 0.72, 0, 1));
  world.hemi.intensity = 0.42 * (0.82 + 0.18 * clamp(dir.y / 0.72, 0, 1));
  world.sky.material.uniforms.rayleigh.value = 1.25 + low * 0.45;
  world.sky.material.uniforms.turbidity.value = 2.0 + low * 1.6;
  world.sky.material.uniforms.mieCoefficient.value = 0.003 + low * 0.002;
  sunSlider.value = String(state.hour);
  const p = ((state.hour - LIGHTING.dayStart) / (LIGHTING.dayEnd - LIGHTING.dayStart)) * 100;
  sunSlider.style.setProperty('--progress', `${p}%`);
  sunTime.textContent = formatClock(state.hour);
}

/* ————————————————————————————————————————————————
 * 相机模式
 * ———————————————————————————————————————————————— */
function applyWalkCamera() {
  camera.fov = 55;
  camera.updateProjectionMatrix();
  camera.rotation.set(walk.pitch, walk.yaw, 0, 'YXZ');
  camera.position.set(walk.x, floorHeightAt(walk.x, walk.z) + SITE.controls.eyeHeight, walk.z);
}

function updateModeUI() {
  for (const btn of modeButtons) {
    const on = btn.dataset.mode === state.mode;
    btn.classList.toggle('is-active', on);
    btn.setAttribute('aria-pressed', String(on));
  }
  walkHint.classList.toggle('is-hidden', state.mode !== 'walk');
  touchPad.classList.toggle('is-hidden', state.mode !== 'walk');
  tourCaption.hidden = state.mode !== 'tour';
  if (state.mode !== 'tour') fadeEl.style.opacity = '0';
}

function enterWalk() {
  state.mode = 'walk';
  state.tourPlaying = false;
  controls.enabled = false;
  applyWalkCamera();
  updateModeUI();
}

function enterOrbit() {
  state.mode = 'orbit';
  state.tourPlaying = false;
  controls.enabled = true;
  const portrait = window.innerWidth / window.innerHeight < 0.82;
  if (portrait) {
    camera.fov = 60;
    camera.position.set(28, 21, 38);
    controls.target.set(0, 2.2, 0);
  } else {
    camera.fov = 49;
    camera.position.set(16.5, 10.6, 22.0);
    controls.target.set(0, 2.35, 0);
  }
  camera.updateProjectionMatrix();
  controls.update();
  updateModeUI();
}

function showTourShot(index) {
  const shot = TOUR.shots[index];
  if (!shot) return;
  state.tourCaptionShot = index;
  tourTitle.textContent = shot.title;
  tourText.textContent = shot.caption;
}

function enterTour() {
  state.mode = 'tour';
  controls.enabled = false;
  state.tourElapsed = 0;
  state.tourPlaying = true;
  state.tourShot = 0;
  state.tourCaptionShot = -1;
  updateModeUI();
  showTourShot(0);
  updateTourCamera(0);
}

function updateTourCamera(dt) {
  if (state.tourPlaying) {
    state.tourElapsed = Math.min(TOUR.total, state.tourElapsed + dt);
    if (state.tourElapsed >= TOUR.total) {
      state.tourPlaying = false;
    }
  }
  let acc = 0;
  let index = TOUR.shots.length - 1;
  let local = TOUR.shots[index].duration;
  for (let i = 0; i < TOUR.shots.length; i++) {
    const shot = TOUR.shots[i];
    if (state.tourElapsed < acc + shot.duration || i === TOUR.shots.length - 1) {
      index = i;
      local = clamp(state.tourElapsed - acc, 0, shot.duration);
      break;
    }
    acc += shot.duration;
  }
  const shot = TOUR.shots[index];
  state.tourShot = index;
  const u = smoothstep(local / shot.duration);
  const pA = new THREE.Vector3(...shot.from);
  const pB = new THREE.Vector3(...shot.to);
  const tA = new THREE.Vector3(...shot.targetFrom);
  const tB = new THREE.Vector3(...shot.targetTo);
  camera.position.lerpVectors(pA, pB, u);
  const target = new THREE.Vector3().lerpVectors(tA, tB, u);
  camera.lookAt(target);
  if (camera.fov !== shot.fov) {
    camera.fov = shot.fov;
    camera.updateProjectionMatrix();
  }
  if (state.tourCaptionShot !== index) showTourShot(index);
  // 段间 0.35s 黑场；最后一段不回黑，以便停在航拍定格。
  let fade = 0;
  if (local < 0.35) fade = 1 - local / 0.35;
  if (index < TOUR.shots.length - 1 && local > shot.duration - 0.35) {
    fade = (local - (shot.duration - 0.35)) / 0.35;
  }
  if (state.tourElapsed >= TOUR.total) fade = 0;
  fadeEl.style.opacity = String(clamp(fade, 0, 1));
  tourBar.style.width = `${(state.tourElapsed / TOUR.total) * 100}%`;
  tourTime.textContent = `${formatSeconds(state.tourElapsed)} / ${formatSeconds(TOUR.total)}`;
  tourPlay.textContent = state.tourPlaying ? '暂停' : state.tourElapsed >= TOUR.total ? '重播' : '继续';
}

function setMode(mode) {
  if (mode === 'walk') enterWalk();
  else if (mode === 'orbit') enterOrbit();
  else if (mode === 'tour') enterTour();
}

/* ————————————————————————————————————————————————
 * 自由漫游
 * ———————————————————————————————————————————————— */
function collides(x, z) {
  const r = SITE.controls.playerRadius;
  for (const c of world.colliders) {
    if (x > c.x1 - r && x < c.x2 + r && z > c.z1 - r && z < c.z2 + r) return true;
  }
  return false;
}

function moveWalk(dx, dz) {
  const nx = walk.x + dx;
  if (!collides(nx, walk.z)) walk.x = nx;
  const nz = walk.z + dz;
  if (!collides(walk.x, nz)) walk.z = nz;
  // 场地边界：只允许在场地内活动
  walk.x = clamp(walk.x, -17.55, 17.55);
  walk.z = clamp(walk.z, -17.55, 23.55);
}

function updateWalk(dt) {
  const turn = (keys.has('q') || keys.has('arrowleft') ? 1 : 0) - (keys.has('e') || keys.has('arrowright') ? 1 : 0);
  if (turn) walk.yaw += turn * 1.45 * dt;

  let f = (keys.has('w') || keys.has('arrowup') || touchMove.forward ? 1 : 0) - (keys.has('s') || keys.has('arrowdown') || touchMove.back ? 1 : 0);
  let s = (keys.has('d') || touchMove.right ? 1 : 0) - (keys.has('a') || touchMove.left ? 1 : 0);
  if (f !== 0 || s !== 0) {
    const len = Math.hypot(f, s);
    f /= len;
    s /= len;
    const speed = keys.has('shift') ? SITE.controls.runSpeed : SITE.controls.walkSpeed;
    const sin = Math.sin(walk.yaw);
    const cos = Math.cos(walk.yaw);
    // 相机默认朝 -z；航向 yaw 的正方向向左。
    const fx = -sin;
    const fz = -cos;
    const rx = cos;
    const rz = -sin;
    moveWalk((fx * f + rx * s) * speed * dt, (fz * f + rz * s) * speed * dt);
  }
  camera.position.set(walk.x, floorHeightAt(walk.x, walk.z) + SITE.controls.eyeHeight, walk.z);
  camera.rotation.set(walk.pitch, walk.yaw, 0, 'YXZ');
}

/* ————————————————————————————————————————————————
 * 输入
 * ———————————————————————————————————————————————— */
let dragging = false;
let dragX = 0;
let dragY = 0;

renderer.domElement.addEventListener('pointerdown', (e) => {
  if (state.mode !== 'walk') return;
  dragging = true;
  dragX = e.clientX;
  dragY = e.clientY;
  try {
    renderer.domElement.setPointerCapture?.(e.pointerId);
  } catch {
    // 某些合成事件或旧浏览器没有可捕获的指针；拖拽逻辑仍可工作。
  }
});
renderer.domElement.addEventListener('pointermove', (e) => {
  if (!dragging || state.mode !== 'walk') return;
  const dx = e.clientX - dragX;
  const dy = e.clientY - dragY;
  dragX = e.clientX;
  dragY = e.clientY;
  walk.yaw -= dx * 0.0032;
  walk.pitch = clamp(walk.pitch - dy * 0.0028, -1.05, 1.0);
});
const endDrag = (e) => {
  dragging = false;
  if (e.pointerId !== undefined) {
    try {
      renderer.domElement.releasePointerCapture?.(e.pointerId);
    } catch {
      // 同上：未捕获的指针在 release 时可能抛错，不影响结束拖拽。
    }
  }
};
renderer.domElement.addEventListener('pointerup', endDrag);
renderer.domElement.addEventListener('pointercancel', endDrag);
renderer.domElement.addEventListener('contextmenu', (e) => e.preventDefault());

window.addEventListener('keydown', (e) => {
  const tag = e.target && e.target.tagName;
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
  const k = e.key.toLowerCase();
  if (['w', 'a', 's', 'd', 'q', 'e', 'shift', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(k)) {
    if (k.startsWith('arrow')) e.preventDefault();
    keys.add(k);
  }
  if (k === 'escape') {
    setInfoOpen(false);
  }
});
window.addEventListener('keyup', (e) => {
  keys.delete(e.key.toLowerCase());
});
window.addEventListener('blur', () => {
  keys.clear();
  dragging = false;
});

for (const btn of modeButtons) {
  btn.addEventListener('click', () => {
    const mode = btn.dataset.mode;
    if (mode === state.mode && mode !== 'tour') return;
    setMode(mode);
  });
}

labelToggle.addEventListener('click', () => setLabels(!state.labels));
sectionToggle.addEventListener('click', () => setSection(!state.section));
sunSlider.addEventListener('input', () => setHour(Number(sunSlider.value)));
resetBtn.addEventListener('click', () => {
  keys.clear();
  Object.assign(touchMove, { forward: false, back: false, left: false, right: false });
  walk.x = SITE.controls.start.x;
  walk.z = SITE.controls.start.z;
  walk.yaw = SITE.controls.start.yaw || 0;
  walk.pitch = 0;
  setHour(LIGHTING.defaultHour);
  setLabels(false);
  setSection(false);
  state.tourElapsed = 0;
  state.tourPlaying = false;
  state.tourCaptionShot = -1;
  fadeEl.style.opacity = '0';
  setMode('walk');
});

tourPlay.addEventListener('click', () => {
  if (state.mode !== 'tour') return;
  if (state.tourElapsed >= TOUR.total) {
    state.tourElapsed = 0;
    state.tourPlaying = true;
  } else {
    state.tourPlaying = !state.tourPlaying;
  }
});
tourReplay.addEventListener('click', () => {
  if (state.mode !== 'tour') return;
  state.tourElapsed = 0;
  state.tourPlaying = true;
  state.tourCaptionShot = -1;
});

for (const btn of touchPad.querySelectorAll('[data-move]')) {
  const key = btn.dataset.move;
  const on = (e) => {
    e.preventDefault();
    touchMove[key] = true;
    try {
      btn.setPointerCapture?.(e.pointerId);
    } catch {
      // 合成 pointer 事件没有可捕获的指针；保持按住状态即可。
    }
  };
  const off = (e) => {
    e.preventDefault();
    touchMove[key] = false;
  };
  btn.addEventListener('pointerdown', on);
  btn.addEventListener('pointerup', off);
  btn.addEventListener('pointercancel', off);
  btn.addEventListener('lostpointercapture', off);
}

function setInfoOpen(open) {
  state.infoOpen = !!open;
  if (state.infoOpen && window.innerWidth <= 860 && state.labels) setLabels(false);
  infoPanel.classList.toggle('is-open', state.infoOpen);
  infoToggle.setAttribute('aria-expanded', String(state.infoOpen));
}
infoToggle.addEventListener('click', () => setInfoOpen(!state.infoOpen));
infoClose.addEventListener('click', () => setInfoOpen(false));

window.addEventListener('resize', () => {
  const w = window.innerWidth;
  const h = window.innerHeight;
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, w < 760 ? 1.5 : 1.8));
  renderer.setSize(w, h);
  labelRenderer.setSize(w, h);
});

/* ————————————————————————————————————————————————
 * 主循环
 * ———————————————————————————————————————————————— */
let last = performance.now();
let frameCount = 0;
let fpsWindow = 0;
let rendered = false;

function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000));
  last = now;

  if (state.mode === 'walk') updateWalk(dt);
  else if (state.mode === 'orbit') controls.update();
  else if (state.mode === 'tour') updateTourCamera(dt);

  // 水面的法线纹理缓慢漂移，给庭院一点活气。
  world.waterNormal.offset.x += dt * 0.018;
  world.waterNormal.offset.y += dt * 0.011;

  renderer.render(scene, camera);
  labelRenderer.render(scene, camera);

  frameCount++;
  fpsWindow += dt;
  if (fpsWindow >= 1) {
    state.fps = Math.round((frameCount / fpsWindow) * 10) / 10;
    frameCount = 0;
    fpsWindow = 0;
  }

  if (!rendered) {
    rendered = true;
    document.documentElement.dataset.ready = 'true';
    loading.classList.add('is-done');
    setTimeout(() => loading.setAttribute('aria-hidden', 'true'), 900);
  }
}

/* ————————————————————————————————————————————————
 * 启动
 * ———————————————————————————————————————————————— */
setHour(LIGHTING.defaultHour);
setLabels(false);
setSection(false);
enterWalk();
updateModeUI();
requestAnimationFrame(frame);

/* ————————————————————————————————————————————————
 * 无障碍路径自检：在 0.12m 网格上做 4 邻域 BFS，玩家半径 0.26m。
 * 这不是渲染循环的一部分，只在显式调用时计算，用来证明公共房间可达。
 * ———————————————————————————————————————————————— */
function computeReachability() {
  const t0 = performance.now();
  const step = 0.12;
  const r = SITE.controls.playerRadius;
  const minX = -14;
  const maxX = 14;
  const minZ = -8.5;
  const maxZ = 23.5;
  const W = Math.floor((maxX - minX) / step) + 1;
  const H = Math.floor((maxZ - minZ) / step) + 1;
  const colliders = world.colliders;
  const idx = (ix, iz) => iz * W + ix;
  const toIX = (x) => Math.round((x - minX) / step);
  const toIZ = (z) => Math.round((z - minZ) / step);
  const isFree = (ix, iz) => {
    if (ix < 0 || iz < 0 || ix >= W || iz >= H) return false;
    const x = minX + ix * step;
    const z = minZ + iz * step;
    for (let i = 0; i < colliders.length; i++) {
      const c = colliders[i];
      if (x > c.x1 - r && x < c.x2 + r && z > c.z1 - r && z < c.z2 + r) return false;
    }
    return true;
  };
  const free = new Uint8Array(W * H);
  for (let iz = 0; iz < H; iz++) {
    for (let ix = 0; ix < W; ix++) free[idx(ix, iz)] = isFree(ix, iz) ? 1 : 0;
  }
  const nearestFree = (x, z, maxR = 14) => {
    const cx = clamp(toIX(x), 0, W - 1);
    const cz = clamp(toIZ(z), 0, H - 1);
    if (free[idx(cx, cz)]) return [cx, cz];
    for (let rr = 1; rr <= maxR; rr++) {
      for (let dx = -rr; dx <= rr; dx++) {
        for (let dz = -rr; dz <= rr; dz++) {
          if (Math.max(Math.abs(dx), Math.abs(dz)) !== rr) continue;
          const nx = cx + dx;
          const nz = cz + dz;
          if (nx < 0 || nz < 0 || nx >= W || nz >= H) continue;
          if (free[idx(nx, nz)]) return [nx, nz];
        }
      }
    }
    return null;
  };
  const targets = [
    { id: 'lobby', name: '接待厅', x: 1.0, z: -3.2 },
    { id: 'gallery', name: '主题展厅', x: -6.5, z: 0.5 },
    { id: 'tea', name: '茶室', x: -6.5, z: 4.2 },
    { id: 'workshop', name: '手作工坊', x: 7.5, z: 0.5 },
    { id: 'shop', name: '展售', x: 7.5, z: 4.0 },
    { id: 'wc', name: '无障碍卫生间', x: -4.1, z: -4.75 },
  ];
  const start = nearestFree(SITE.controls.start.x, SITE.controls.start.z);
  if (!start) return { ok: false, error: 'start not free', step };
  const visited = new Uint8Array(W * H);
  const queue = new Int32Array(W * H);
  let head = 0;
  let tail = 0;
  const startIndex = idx(start[0], start[1]);
  visited[startIndex] = 1;
  queue[tail++] = startIndex;
  const targetCells = new Map();
  for (const t of targets) {
    const cell = nearestFree(t.x, t.z);
    if (cell) targetCells.set(idx(cell[0], cell[1]), t.id);
  }
  const found = new Map();
  while (head < tail) {
    const cur = queue[head++];
    if (targetCells.has(cur)) found.set(targetCells.get(cur), true);
    if (found.size === targets.length) break;
    const cx = cur % W;
    const cz = (cur - cx) / W;
    const next = [
      [cx + 1, cz], [cx - 1, cz], [cx, cz + 1], [cx, cz - 1],
    ];
    for (const [nx, nz] of next) {
      if (nx < 0 || nz < 0 || nx >= W || nz >= H) continue;
      const ni = idx(nx, nz);
      if (visited[ni] || !free[ni]) continue;
      visited[ni] = 1;
      queue[tail++] = ni;
    }
  }
  return {
    ok: found.size === targets.length,
    step,
    radius: r,
    reached: found.size,
    total: targets.length,
    targets: targets.map((t) => ({ id: t.id, name: t.name, reachable: found.has(t.id) })),
    ms: Math.round(performance.now() - t0),
  };
}

/* ————————————————————————————————————————————————
 * 自动化核验接口（只读状态 + 确定性操作）
 * ———————————————————————————————————————————————— */
window.__XISHAN__ = {
  getState() {
    return {
      mode: state.mode,
      hour: state.hour,
      labels: state.labels,
      section: state.section,
      tourElapsed: state.tourElapsed,
      tourPlaying: state.tourPlaying,
      tourShot: state.tourShot,
      fps: state.fps,
      walk: { x: walk.x, z: walk.z, yaw: walk.yaw, pitch: walk.pitch },
      camera: camera.position.toArray().map((v) => Math.round(v * 1000) / 1000),
      fov: camera.fov,
    };
  },
  setMode,
  setHour,
  setLabels,
  setSection,
  reset() {
    resetBtn.click();
  },
  teleport(x, z, yaw = 0) {
    if (state.mode !== 'walk') enterWalk();
    walk.x = clamp(Number(x), -17.55, 17.55);
    walk.z = clamp(Number(z), -17.55, 23.55);
    walk.yaw = Number(yaw);
    walk.pitch = 0;
    if (collides(walk.x, walk.z)) return false;
    applyWalkCamera();
    return true;
  },
  reachability: computeReachability,
  tourSeek(sec) {
    state.mode = 'tour';
    controls.enabled = false;
    state.tourPlaying = false;
    state.tourElapsed = clamp(sec, 0, TOUR.total);
    state.tourCaptionShot = -1;
    updateModeUI();
    updateTourCamera(0);
  },
  diagnostics() {
    const info = renderer.info;
    return {
      ready: rendered,
      fps: state.fps,
      calls: info.render.calls,
      triangles: info.render.triangles,
      geometries: info.memory.geometries,
      textures: info.memory.textures,
      colliders: world.colliders.length,
      glassPanes: world.glassMeshes.length,
      labels: world.labelsGroup.children.length,
      labelsVisible: world.labelsGroup.visible,
      capsVisible: world.capsGroup.visible,
      clippedMaterials: world.mats.building.filter((m) => m.clippingPlanes && m.clippingPlanes.length > 0).length,
      sectionCapClipped: world.mats.sectionCap.clippingPlanes?.length || 0,
      pointLights: world.lights.length,
      camera: camera.position.toArray(),
      cameraFov: camera.fov,
      size: renderer.getSize(new THREE.Vector2()).toArray(),
      pixelRatio: renderer.getPixelRatio(),
      webgl: renderer.capabilities.isWebGL2 ? 'webgl2' : 'webgl1',
      buildingMaterials: world.mats.building.length,
      merge: world.mergeStats,
    };
  },
  async screenshotReady() {
    return new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
  },
  data: {
    project: BUILDING,
    access: ACCESS_CHECKS,
    roomCount: ROOMS.length,
    wallCount: WALLS.length,
    site: SITE,
    levels: LEVELS,
  },
};

// 便于人工在控制台确认场景是否可用。
console.info('[Xishan] reference scene ready', world.colliders.length, 'colliders');
