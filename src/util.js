import * as THREE from 'three';

/** 生成带世界尺度 UV 的盒体：x/z 用平面投影，保证不同尺寸墙面的贴图密度一致。 */
export function boxGeometry(w, h, d, uvUnit = 0.5) {
  const geom = new THREE.BoxGeometry(w, h, d);
  applyBoxUV(geom, uvUnit);
  return geom;
}

export function applyBoxUV(geom, uvUnit = 0.5) {
  const pos = geom.attributes.position;
  const nor = geom.attributes.normal;
  const uv = geom.attributes.uv;
  for (let i = 0; i < pos.count; i++) {
    const nx = Math.abs(nor.getX(i));
    const ny = Math.abs(nor.getY(i));
    const nz = Math.abs(nor.getZ(i));
    let u;
    let v;
    if (nx > ny && nx > nz) {
      u = pos.getZ(i);
      v = pos.getY(i);
    } else if (ny > nx && ny > nz) {
      u = pos.getX(i);
      v = pos.getZ(i);
    } else {
      u = pos.getX(i);
      v = pos.getY(i);
    }
    uv.setXY(i, u * uvUnit, v * uvUnit);
  }
  uv.needsUpdate = true;
}

/** 平面几何的世界尺度 UV（PlaneGeometry 默认 0~1；这里按宽高换算）。 */
export function planeGeometry(w, h, uvUnit = 0.5) {
  const geom = new THREE.PlaneGeometry(w, h);
  const uv = geom.attributes.uv;
  for (let i = 0; i < uv.count; i++) {
    uv.setXY(i, uv.getX(i) * w * uvUnit, uv.getY(i) * h * uvUnit);
  }
  uv.needsUpdate = true;
  return geom;
}

export function scaleUV(geom, factor) {
  const uv = geom.attributes.uv;
  if (!uv) return geom;
  for (let i = 0; i < uv.count; i++) {
    uv.setXY(i, uv.getX(i) * factor, uv.getY(i) * factor);
  }
  uv.needsUpdate = true;
  return geom;
}

export function clamp(v, min, max) {
  return Math.min(max, Math.max(min, v));
}

export function lerp(a, b, t) {
  return a + (b - a) * t;
}

export function smoothstep(t) {
  const x = clamp(t, 0, 1);
  return x * x * (3 - 2 * x);
}

export function formatClock(hour) {
  let h = Math.floor(hour + 1e-6);
  let m = Math.round((hour - h) * 60);
  if (m >= 60) {
    m = 0;
    h += 1;
  }
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

export function formatSeconds(sec) {
  const s = Math.max(0, Math.floor(sec));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

/** 供 E2E 或场景内使用的确定性随机。 */
export function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
