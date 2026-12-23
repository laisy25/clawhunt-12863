import * as THREE from 'three';

/**
 * 所有材质贴图均由 Canvas 程序化绘制，不加载任何外部图片。
 * 贴图以固定种子生成：相同构建在不同机器上结果一致。
 */

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function makeCanvas(size) {
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  return c;
}

function toTexture(canvas, { srgb = true, anisotropy = 8 } = {}) {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.anisotropy = anisotropy;
  tex.needsUpdate = true;
  return tex;
}

function speckle(ctx, rnd, w, h, count, colors, sizeMin = 0.5, sizeMax = 2.2, alpha = 0.3) {
  for (let i = 0; i < count; i++) {
    const x = rnd() * w;
    const y = rnd() * h;
    const r = sizeMin + rnd() * (sizeMax - sizeMin);
    ctx.globalAlpha = alpha * (0.35 + rnd() * 0.65);
    ctx.fillStyle = colors[(rnd() * colors.length) | 0];
    ctx.beginPath();
    ctx.ellipse(x, y, r, r * (0.6 + rnd() * 0.8), rnd() * Math.PI, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function grain(ctx, rnd, w, h, count, color, maxLength = 26, alpha = 0.12) {
  ctx.lineCap = 'round';
  for (let i = 0; i < count; i++) {
    const x = rnd() * w;
    const y = rnd() * h;
    const len = 4 + rnd() * maxLength;
    ctx.globalAlpha = alpha * (0.3 + rnd() * 0.7);
    ctx.strokeStyle = color;
    ctx.lineWidth = 0.4 + rnd() * 1.2;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + len * 0.5, y + (rnd() - 0.5) * 4, x + len, y + (rnd() - 0.5) * 2);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
}

function drawPlaster(ctx, rnd, w, h) {
  ctx.fillStyle = '#d9ccb6';
  ctx.fillRect(0, 0, w, h);
  // 大块云雾状色差
  for (let i = 0; i < 60; i++) {
    const x = rnd() * w;
    const y = rnd() * h;
    const r = 40 + rnd() * 120;
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    const tone = rnd() > 0.5 ? '205,190,166' : '226,214,194';
    g.addColorStop(0, `rgba(${tone},${0.16 + rnd() * 0.2})`);
    g.addColorStop(1, 'rgba(220,207,186,0)');
    ctx.fillStyle = g;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
  }
  // 调子很淡的竖向雨痕
  for (let i = 0; i < 60; i++) {
    ctx.globalAlpha = 0.025 + rnd() * 0.04;
    ctx.strokeStyle = rnd() > 0.5 ? '#b3a48d' : '#f0e7d7';
    ctx.lineWidth = 1 + rnd() * 3;
    const x = rnd() * w;
    const y = rnd() * h;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + (rnd() - 0.5) * 4, y + 40 + rnd() * 120);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
  speckle(ctx, rnd, w, h, 900, ['#c8b99f', '#e9dfcd', '#b7a68c'], 0.4, 1.4, 0.2);
}

function drawRammedEarth(ctx, rnd, w, h) {
  const base = ['#b98a60', '#ad7c53', '#c1966e', '#a57650', '#bb8d63', '#b0825a'];
  let y = 0;
  while (y < h) {
    const bh = 10 + rnd() * 22;
    ctx.fillStyle = base[(rnd() * base.length) | 0];
    ctx.fillRect(0, y, w, bh + 1);
    // 每一夯层内部的颗粒与细层理
    ctx.globalAlpha = 0.16;
    for (let k = 0; k < 6; k++) {
      ctx.fillStyle = rnd() > 0.5 ? '#7f5b3e' : '#d1a57c';
      const ly = y + rnd() * bh;
      ctx.fillRect(0, ly, w, 0.6 + rnd() * 1.2);
    }
    ctx.globalAlpha = 0.4;
    ctx.fillStyle = '#7e5b40';
    ctx.fillRect(0, y, w, 1.2);
    ctx.globalAlpha = 0.18;
    ctx.fillStyle = '#e1b88d';
    ctx.fillRect(0, y + bh - 1, w, 0.8);
    ctx.globalAlpha = 1;
    y += bh;
  }
  speckle(ctx, rnd, w, h, 2200, ['#8f6747', '#d6ad82', '#6e5038', '#c19469'], 0.5, 2.3, 0.42);
  // 粗骨料颗粒
  for (let i = 0; i < 160; i++) {
    ctx.globalAlpha = 0.3 + rnd() * 0.3;
    ctx.fillStyle = rnd() > 0.5 ? '#d8c0a1' : '#77573d';
    const x = rnd() * w;
    const y2 = rnd() * h;
    ctx.beginPath();
    ctx.ellipse(x, y2, 1 + rnd() * 2.6, 0.8 + rnd() * 1.8, rnd() * 3, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawStone(ctx, rnd, w, h) {
  ctx.fillStyle = '#8f8d84';
  ctx.fillRect(0, 0, w, h);
  const cols = 4;
  const rows = 4;
  const sw = w / cols;
  const sh = h / rows;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const x = c * sw;
      const y = r * sh;
      const lum = 0.88 + rnd() * 0.2;
      ctx.fillStyle = `rgb(${Math.round(152 * lum)},${Math.round(147 * lum)},${Math.round(134 * lum)})`;
      ctx.fillRect(x + 1.5, y + 1.5, sw - 3, sh - 3);
      // 石块内部云雾
      for (let k = 0; k < 6; k++) {
        const gx = x + rnd() * sw;
        const gy = y + rnd() * sh;
        const gr = 10 + rnd() * 40;
        const g = ctx.createRadialGradient(gx, gy, 0, gx, gy, gr);
        g.addColorStop(0, rnd() > 0.5 ? 'rgba(209,204,190,0.16)' : 'rgba(103,99,88,0.16)');
        g.addColorStop(1, 'rgba(150,145,132,0)');
        ctx.fillStyle = g;
        ctx.fillRect(gx - gr, gy - gr, gr * 2, gr * 2);
      }
      // 边缘高光与缝隙
      ctx.strokeStyle = 'rgba(224,219,205,0.22)';
      ctx.lineWidth = 1;
      ctx.strokeRect(x + 2.5, y + 2.5, sw - 5, sh - 5);
      ctx.strokeStyle = '#5c5a53';
      ctx.lineWidth = 2.2;
      ctx.strokeRect(x + 1, y + 1, sw - 2, sh - 2);
    }
  }
  speckle(ctx, rnd, w, h, 1800, ['#6f6c63', '#b8b2a4', '#d4cfbf'], 0.4, 1.5, 0.2);
}

function drawConcrete(ctx, rnd, w, h) {
  ctx.fillStyle = '#b3aea3';
  ctx.fillRect(0, 0, w, h);
  for (let i = 0; i < 70; i++) {
    const x = rnd() * w;
    const y = rnd() * h;
    const r = 20 + rnd() * 120;
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, rnd() > 0.5 ? 'rgba(216,210,198,0.12)' : 'rgba(129,124,112,0.12)');
    g.addColorStop(1, 'rgba(179,174,163,0)');
    ctx.fillStyle = g;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
  }
  // 抹刀弧痕
  ctx.globalAlpha = 0.08;
  for (let i = 0; i < 30; i++) {
    ctx.strokeStyle = rnd() > 0.5 ? '#e4dfd3' : '#777268';
    ctx.lineWidth = 1 + rnd() * 2;
    ctx.beginPath();
    const x = rnd() * w;
    const y = rnd() * h;
    ctx.arc(x, y, 30 + rnd() * 90, rnd() * 2, rnd() * 2 + 0.5 + rnd() * 2);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
  speckle(ctx, rnd, w, h, 1600, ['#9a958a', '#cbc5b8', '#888378'], 0.4, 1.6, 0.22);
}

function drawTerrazzo(ctx, rnd, w, h) {
  ctx.fillStyle = '#d6cdbc';
  ctx.fillRect(0, 0, w, h);
  const chips = ['#7b7568', '#a58c70', '#5e655f', '#c2a37e', '#8b7d6e', '#e7dfd0', '#6f6357', '#b58d67'];
  for (let i = 0; i < 2300; i++) {
    const x = rnd() * w;
    const y = rnd() * h;
    const r = 0.8 + rnd() * 4.4;
    ctx.globalAlpha = 0.35 + rnd() * 0.55;
    ctx.fillStyle = chips[(rnd() * chips.length) | 0];
    ctx.beginPath();
    // 不规则碎石
    const n = 4 + ((rnd() * 3) | 0);
    for (let k = 0; k < n; k++) {
      const a = (k / n) * Math.PI * 2 + rnd() * 0.6;
      const rr = r * (0.6 + rnd() * 0.7);
      const px = x + Math.cos(a) * rr;
      const py = y + Math.sin(a) * rr;
      if (k === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawOak(ctx, rnd, w, h, planks = true) {
  ctx.fillStyle = '#b07d49';
  ctx.fillRect(0, 0, w, h);
  const boards = planks ? 9 : 1;
  const bw = w / boards;
  for (let i = 0; i < boards; i++) {
    const tone = 0.82 + rnd() * 0.34;
    ctx.fillStyle = `rgb(${Math.round(181 * tone)},${Math.round(128 * tone)},${Math.round(78 * tone)})`;
    ctx.fillRect(i * bw, 0, bw, h);
    if (planks) {
      ctx.strokeStyle = 'rgba(70,45,24,0.55)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(i * bw, 0);
      ctx.lineTo(i * bw, h);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(248,215,162,0.22)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(i * bw + 2, 0);
      ctx.lineTo(i * bw + 2, h);
      ctx.stroke();
    }
    // 木纹
    for (let k = 0; k < 34; k++) {
      const gx = i * bw + 6 + rnd() * (bw - 12);
      const gy = rnd() * h;
      const len = 30 + rnd() * 230;
      ctx.globalAlpha = 0.06 + rnd() * 0.16;
      ctx.strokeStyle = rnd() > 0.45 ? '#5e3d20' : '#e3b77f';
      ctx.lineWidth = 0.5 + rnd() * 1.5;
      ctx.beginPath();
      ctx.moveTo(gx, gy);
      ctx.bezierCurveTo(gx + 4 + rnd() * 6, gy + len * 0.3, gx - 4 - rnd() * 5, gy + len * 0.7, gx + (rnd() - 0.5) * 8, gy + len);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
    // 板端接缝
    if (planks && rnd() > 0.35) {
      const seamY = rnd() * h;
      ctx.strokeStyle = 'rgba(62,40,22,0.45)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(i * bw, seamY);
      ctx.lineTo((i + 1) * bw, seamY);
      ctx.stroke();
    }
  }
  grain(ctx, rnd, w, h, 400, '#6d4a29', 40, 0.12);
}

function drawZinc(ctx, rnd, w, h) {
  ctx.fillStyle = '#3c4245';
  ctx.fillRect(0, 0, w, h);
  for (let i = 0; i < 40; i++) {
    const x = rnd() * w;
    const g = ctx.createRadialGradient(x, rnd() * h, 0, x, rnd() * h, 60 + rnd() * 140);
    g.addColorStop(0, rnd() > 0.5 ? 'rgba(116,124,128,0.18)' : 'rgba(21,25,28,0.22)');
    g.addColorStop(1, 'rgba(60,66,69,0)');
    ctx.fillStyle = g;
    ctx.fillRect(x - 150, 0, 300, h);
  }
  // 立边咬合缝：沿 v 方向等距，即每 0.55m 一道。
  const seams = 8;
  for (let i = 0; i <= seams; i++) {
    const y = (i / seams) * h;
    ctx.strokeStyle = 'rgba(15,18,20,0.6)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(w, y);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(155,164,168,0.28)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(0, y + 3);
    ctx.lineTo(w, y + 3);
    ctx.stroke();
  }
  speckle(ctx, rnd, w, h, 800, ['#22282b', '#697277', '#4e565a'], 0.4, 2.0, 0.2);
}

function drawSedum(ctx, rnd, w, h) {
  ctx.fillStyle = '#5e6e45';
  ctx.fillRect(0, 0, w, h);
  speckle(ctx, rnd, w, h, 3800, ['#7f935d', '#4b5a39', '#93a26e', '#6b7c4d', '#40502f', '#a2a274'], 1.0, 5.0, 0.6);
  speckle(ctx, rnd, w, h, 240, ['#b08a6e', '#8a6f5a', '#c0a587'], 1.0, 4.0, 0.28);
}

function drawGravel(ctx, rnd, w, h) {
  ctx.fillStyle = '#9d988d';
  ctx.fillRect(0, 0, w, h);
  speckle(ctx, rnd, w, h, 5200, ['#bdb8ab', '#807c73', '#cbc6b9', '#6f6b62', '#a9a293'], 1.2, 5.2, 0.55);
  // 细缝
  ctx.globalAlpha = 0.25;
  for (let i = 0; i < 18; i++) {
    ctx.strokeStyle = '#6a655c';
    ctx.lineWidth = 1.6;
    const x = rnd() * w;
    ctx.beginPath();
    ctx.arc(x, rnd() * h, 30 + rnd() * 90, 0, 1 + rnd() * 2);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
}

function drawGrass(ctx, rnd, w, h) {
  ctx.fillStyle = '#5c6d42';
  ctx.fillRect(0, 0, w, h);
  for (let i = 0; i < 90; i++) {
    const x = rnd() * w;
    const y = rnd() * h;
    const r = 30 + rnd() * 100;
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, rnd() > 0.5 ? 'rgba(133,146,90,0.25)' : 'rgba(63,79,45,0.25)');
    g.addColorStop(1, 'rgba(92,109,66,0)');
    ctx.fillStyle = g;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
  }
  grain(ctx, rnd, w, h, 1400, '#8a9a61', 14, 0.28);
  grain(ctx, rnd, w, h, 900, '#37492b', 12, 0.22);
  speckle(ctx, rnd, w, h, 900, ['#b3a66d', '#d0c58f', '#6f8050'], 0.5, 1.8, 0.2);
}

function drawBark(ctx, rnd, w, h) {
  ctx.fillStyle = '#5d4a39';
  ctx.fillRect(0, 0, w, h);
  for (let i = 0; i < 130; i++) {
    const x = rnd() * w;
    ctx.globalAlpha = 0.15 + rnd() * 0.28;
    ctx.strokeStyle = rnd() > 0.5 ? '#2f251c' : '#8f755d';
    ctx.lineWidth = 1 + rnd() * 5;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    for (let y = 0; y <= h; y += 32) {
      ctx.lineTo(x + Math.sin(y * 0.02 + i) * 8 + (rnd() - 0.5) * 4, y);
    }
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
  speckle(ctx, rnd, w, h, 500, ['#3c3025', '#8e775f'], 0.5, 2.2, 0.28);
}

function drawTile(ctx, rnd, w, h) {
  const n = 4;
  const s = w / n;
  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      const tone = 0.9 + rnd() * 0.16;
      ctx.fillStyle = `rgb(${Math.round(190 * tone)},${Math.round(182 * tone)},${Math.round(167 * tone)})`;
      ctx.fillRect(c * s, r * s, s, s);
      ctx.strokeStyle = 'rgba(112,105,95,0.65)';
      ctx.lineWidth = 3;
      ctx.strokeRect(c * s, r * s, s, s);
      ctx.strokeStyle = 'rgba(242,236,223,0.3)';
      ctx.lineWidth = 1;
      ctx.strokeRect(c * s + 4, r * s + 4, s - 8, s - 8);
    }
  }
  speckle(ctx, rnd, w, h, 500, ['#b7ad9d', '#e0d8c8'], 0.5, 1.6, 0.2);
}

function drawWaterNormal(ctx, size = 256) {
  // 先生成高度场，再用中心差分转成切线空间法线。
  const rnd = mulberry32(0x51a7);
  const height = new Float32Array(size * size);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const u = x / size;
      const v = y / size;
      height[y * size + x] =
        Math.sin((u * 6 + Math.sin(v * 5.2) * 0.8) * Math.PI * 2) * 0.5 +
        Math.sin((v * 9 + Math.sin(u * 3.1) * 0.6) * Math.PI * 2) * 0.3 +
        Math.sin((u * 13 - v * 11) * Math.PI) * 0.12 +
        (rnd() - 0.5) * 0.12;
    }
  }
  const img = ctx.createImageData(size, size);
  const strength = 2.1;
  const at = (x, y) => height[((y + size) % size) * size + ((x + size) % size)];
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const dx = at(x + 1, y) - at(x - 1, y);
      const dy = at(x, y + 1) - at(x, y - 1);
      let nx = -dx * strength;
      let ny = -dy * strength;
      let nz = 1;
      const len = Math.hypot(nx, ny, nz) || 1;
      nx /= len; ny /= len; nz /= len;
      const i = (y * size + x) * 4;
      img.data[i] = (nx * 0.5 + 0.5) * 255;
      img.data[i + 1] = (ny * 0.5 + 0.5) * 255;
      img.data[i + 2] = (nz * 0.5 + 0.5) * 255;
      img.data[i + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
}

function drawPlaque(ctx, w, h) {
  const g = ctx.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, '#3f3325');
  g.addColorStop(0.5, '#2a231b');
  g.addColorStop(1, '#3a2f22');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = '#b28a55';
  ctx.lineWidth = 4;
  ctx.strokeRect(8, 8, w - 16, h - 16);
  ctx.strokeStyle = 'rgba(190,151,95,0.35)';
  ctx.lineWidth = 1;
  ctx.strokeRect(14, 14, w - 28, h - 28);
  ctx.fillStyle = '#e3c48e';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '600 74px "Songti SC", "SimSun", "Noto Serif SC", serif';
  ctx.fillText('溪山访客中心', w / 2, h * 0.44);
  ctx.font = '500 19px "Segoe UI", "Microsoft YaHei", sans-serif';
  ctx.fillStyle = 'rgba(227,196,142,0.78)';
  ctx.fillText('X I S H A N   V A L L E Y   V I S I T O R   C E N T R E', w / 2, h * 0.72);
}

function drawArt(ctx, w, h, variant = 0) {
  // 两幅原创抽象“山雨”系列，供展厅使用。
  ctx.fillStyle = variant === 0 ? '#e5d9c4' : '#c9b79f';
  ctx.fillRect(0, 0, w, h);
  const rnd = mulberry32(0x0a77 + variant * 17);
  if (variant === 0) {
    // 山脊与雨线
    ctx.fillStyle = '#2f3b33';
    ctx.beginPath();
    ctx.moveTo(0, h * 0.7);
    ctx.lineTo(w * 0.2, h * 0.46);
    ctx.lineTo(w * 0.38, h * 0.6);
    ctx.lineTo(w * 0.55, h * 0.32);
    ctx.lineTo(w * 0.75, h * 0.55);
    ctx.lineTo(w, h * 0.4);
    ctx.lineTo(w, h);
    ctx.lineTo(0, h);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#a96733';
    ctx.beginPath();
    ctx.arc(w * 0.73, h * 0.25, w * 0.09, 0, Math.PI * 2);
    ctx.fill();
    for (let i = 0; i < 35; i++) {
      ctx.strokeStyle = `rgba(49,58,50,${0.15 + rnd() * 0.35})`;
      ctx.lineWidth = 1 + rnd() * 2;
      ctx.beginPath();
      const x = rnd() * w;
      const y = h * (0.1 + rnd() * 0.3);
      ctx.moveTo(x, y);
      ctx.lineTo(x - 16 - rnd() * 30, y + 86 + rnd() * 130);
      ctx.stroke();
    }
  } else {
    // 梯田与月
    const bands = 8;
    for (let i = 0; i < bands; i++) {
      ctx.fillStyle = ['#3e4a3a', '#525e44', '#7b7d50', '#a88b58', '#c3a36a', '#6b6f4d', '#9a8d5a', '#d4b47c'][i];
      ctx.beginPath();
      const y0 = h * (0.25 + i * 0.085);
      ctx.moveTo(0, y0);
      for (let x = 0; x <= w; x += 16) {
        ctx.lineTo(x, y0 + Math.sin((x / w) * Math.PI * 1.6 + i * 0.8) * 22 + rnd() * 6);
      }
      ctx.lineTo(w, h);
      ctx.lineTo(0, h);
      ctx.closePath();
      ctx.fill();
    }
    ctx.fillStyle = '#efe1c2';
    ctx.beginPath();
    ctx.arc(w * 0.68, h * 0.17, w * 0.14, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#a96733';
    ctx.fillRect(w * 0.12, h * 0.2, w * 0.2, h * 0.02);
  }
}

function drawPoster(ctx, w, h) {
  ctx.fillStyle = '#e9dfcd';
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = '#26332b';
  ctx.fillRect(0, 0, w, 12);
  ctx.fillStyle = '#b0773f';
  ctx.fillRect(0, 12, w, 3);
  ctx.fillStyle = '#28342c';
  ctx.font = '600 38px "Songti SC", "SimSun", serif';
  ctx.textAlign = 'left';
  ctx.fillText('山雨之后', 34, 88);
  ctx.font = '500 16px "Segoe UI", "Microsoft YaHei", sans-serif';
  ctx.fillStyle = '#6d6a5d';
  ctx.fillText('陶、土与山的四种温度', 34, 120);
  ctx.fillStyle = '#b37d48';
  ctx.fillRect(34, 142, 44, 3);
  ctx.fillStyle = '#8c8b7c';
  ctx.font = '400 12px "Segoe UI", "Microsoft YaHei", sans-serif';
  ctx.fillText('2026.06.21 — 09.20', 34, 176);
  ctx.fillText('溪山访客中心 · 主题展厅', 34, 200);
  ctx.strokeStyle = 'rgba(38,51,43,0.35)';
  ctx.lineWidth = 1;
  ctx.strokeRect(34, 222, w - 68, h - 256);
  ctx.fillStyle = '#d7c6a9';
  ctx.beginPath();
  ctx.arc(w / 2, 222 + (h - 256) * 0.42, 48, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#384236';
  ctx.beginPath();
  ctx.moveTo(34, h - 56);
  ctx.lineTo(34 + w * 0.3, h - 140);
  ctx.lineTo(34 + w * 0.55, h - 110);
  ctx.lineTo(w - 34, h - 170);
  ctx.lineTo(w - 34, h - 56);
  ctx.closePath();
  ctx.fill();
}

/**
 * @param {import('three').WebGLRenderer} renderer
 */
export function createTextureLibrary(renderer) {
  const anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  const size = 512;
  const draw = (fn, opts = {}) => {
    const w = opts.size || size;
    const h = Math.round(w / (opts.aspect || 1));
    const c = makeCanvas(1);
    c.width = w;
    c.height = h;
    const ctx = c.getContext('2d');
    fn(ctx, opts.seed || mulberry32(1), w, h);
    return toTexture(c, { srgb: opts.srgb !== false, anisotropy });
  };

  const textures = {
    plaster: draw((c, rnd, w, h) => drawPlaster(c, rnd, w, h), { seed: mulberry32(11) }),
    rammedEarth: draw((c, rnd, w, h) => drawRammedEarth(c, rnd, w, h), { seed: mulberry32(22) }),
    stone: draw((c, rnd, w, h) => drawStone(c, rnd, w, h), { seed: mulberry32(33) }),
    concrete: draw((c, rnd, w, h) => drawConcrete(c, rnd, w, h), { seed: mulberry32(44) }),
    terrazzo: draw((c, rnd, w, h) => drawTerrazzo(c, rnd, w, h), { seed: mulberry32(55) }),
    oak: draw((c, rnd, w, h) => drawOak(c, rnd, w, h, false), { seed: mulberry32(66) }),
    oakFloor: draw((c, rnd, w, h) => drawOak(c, rnd, w, h, true), { seed: mulberry32(67) }),
    zinc: draw((c, rnd, w, h) => drawZinc(c, rnd, w, h), { seed: mulberry32(77) }),
    sedum: draw((c, rnd, w, h) => drawSedum(c, rnd, w, h), { seed: mulberry32(88) }),
    gravel: draw((c, rnd, w, h) => drawGravel(c, rnd, w, h), { seed: mulberry32(99) }),
    grass: draw((c, rnd, w, h) => drawGrass(c, rnd, w, h), { seed: mulberry32(101) }),
    bark: draw((c, rnd, w, h) => drawBark(c, rnd, w, h), { seed: mulberry32(111) }),
    tile: draw((c, rnd, w, h) => drawTile(c, rnd, w, h), { seed: mulberry32(121) }),
    plaque: draw((c, rnd, w, h) => drawPlaque(c, w, h), { seed: mulberry32(131), size: 1024, aspect: 2.8, srgb: true }),
    art1: draw((c, rnd, w, h) => drawArt(c, w, h, 0), { seed: mulberry32(141), size: 1024, aspect: 1.25 }),
    art2: draw((c, rnd, w, h) => drawArt(c, w, h, 1), { seed: mulberry32(151), size: 1024, aspect: 1.25 }),
    poster: draw((c, rnd, w, h) => drawPoster(c, w, h), { seed: mulberry32(161), size: 1024, aspect: 0.74 }),
    waterNormal: draw((c, rnd, w, h) => drawWaterNormal(c, w), { seed: mulberry32(171), size: 256, srgb: false }),
  };
  for (const key of ['plaque', 'art1', 'art2', 'poster']) {
    textures[key].wrapS = THREE.ClampToEdgeWrapping;
    textures[key].wrapT = THREE.ClampToEdgeWrapping;
  }
  textures.waterNormal.repeat.set(2.4, 1.3);
  return textures;
}
