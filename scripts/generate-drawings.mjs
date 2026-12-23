/**
 * 生成题目输入素材：首层平面、总平面、剖面 A-A、材料板与设计数据表。
 * 所有图形由 src/data.js 的同一份数据生成，保证与参考实现一致。
 * 运行：npm run drawings
 */
import { mkdir, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import {
  PROJECT, LEVELS, SITE, BUILDING, GATE, TREE, POOL, PATH, ROOMS, WALLS,
  RAMP, ACCESS_CHECKS, LABELS, TOUR, LIGHTING, TERRACE_PLANTERS, SITE_TREES,
} from '../src/data.js';

const OUT = fileURLToPath(new URL('../input/drawings/', import.meta.url));
const INPUT = fileURLToPath(new URL('../input/', import.meta.url));
await mkdir(OUT, { recursive: true });
await mkdir(INPUT, { recursive: true });

const C = {
  paper: '#fbfaf6',
  ink: '#202820',
  muted: '#747b70',
  faint: '#b8b4a7',
  line: '#27312a',
  accent: '#a66d3b',
  accentSoft: '#d8ad7c',
  room: '#f4f0e6',
  roomConcrete: '#efede6',
  roomOak: '#f6ecdc',
  roomTile: '#eaf1ef',
  court: '#edf0e4',
  path: '#e3d7c4',
  water: '#c8dddf',
  tree: '#dce7d1',
  planter: '#dfe7d1',
  earth: '#b98a60',
  plaster: '#e2d8c5',
  zinc: '#3a4144',
  oak: '#b07d49',
  stone: '#96948a',
  glazing: '#698d99',
  cutWall: '#2b352d',
  cutRoof: '#3b4346',
  cutSlab: '#8f8c82',
};

const F = LEVELS.floor;

const esc = (s) => String(s).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
const fmt = (n, digits = 0) => Number(n).toFixed(digits);

function txt(x, y, s, o = {}) {
  const {
    size = 11, fill = C.ink, anchor = 'start', weight = 400, family = 'sans',
    rotate = 0, spacing = 0, opacity = 1, italic = false,
  } = o;
  const fontFamily = family === 'serif'
    ? '"Songti SC","Noto Serif SC","SimSun",serif'
    : '"Segoe UI","Microsoft YaHei","Noto Sans SC",sans-serif';
  const attrs = [
    `x="${fmt(x, 2)}"`, `y="${fmt(y, 2)}"`, `fill="${fill}"`, `font-size="${size}"`,
    `font-family='${fontFamily}'`, `font-weight="${weight}"`, `text-anchor="${anchor}"`,
    `opacity="${opacity}"`,
  ];
  if (spacing) attrs.push(`letter-spacing="${spacing}"`);
  if (italic) attrs.push('font-style="italic"');
  if (rotate) attrs.push(`transform="rotate(${rotate} ${fmt(x, 2)} ${fmt(y, 2)})"`);
  return `<text ${attrs.join(' ')}>${esc(s)}</text>`;
}
const ln = (x1, y1, x2, y2, o = {}) => {
  const { stroke = C.line, width = 1, dash = '', opacity = 1, cap = 'butt' } = o;
  return `<line x1="${fmt(x1, 2)}" y1="${fmt(y1, 2)}" x2="${fmt(x2, 2)}" y2="${fmt(y2, 2)}" stroke="${stroke}" stroke-width="${width}" stroke-linecap="${cap}" ${dash ? `stroke-dasharray="${dash}"` : ''} opacity="${opacity}"/>`;
};
const rect = (x, y, w, h, o = {}) => {
  const { fill = 'none', stroke = 'none', width = 1, rx = 0, dash = '', opacity = 1 } = o;
  return `<rect x="${fmt(x, 2)}" y="${fmt(y, 2)}" width="${fmt(w, 2)}" height="${fmt(h, 2)}" rx="${rx}" fill="${fill}" stroke="${stroke}" stroke-width="${width}" ${dash ? `stroke-dasharray="${dash}"` : ''} opacity="${opacity}"/>`;
};
const circle = (cx, cy, r, o = {}) => {
  const { fill = 'none', stroke = C.line, width = 1, dash = '', opacity = 1 } = o;
  return `<circle cx="${fmt(cx, 2)}" cy="${fmt(cy, 2)}" r="${fmt(r, 2)}" fill="${fill}" stroke="${stroke}" stroke-width="${width}" ${dash ? `stroke-dasharray="${dash}"` : ''} opacity="${opacity}"/>`;
};
const path = (d, o = {}) => {
  const { fill = 'none', stroke = C.line, width = 1, dash = '', opacity = 1 } = o;
  return `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${width}" ${dash ? `stroke-dasharray="${dash}"` : ''} opacity="${opacity}"/>`;
};

function sheet({ width, height, title, en, sheetNo, scale, content }) {
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}">
  <defs>
    <pattern id="pEarth" width="12" height="12" patternUnits="userSpaceOnUse" patternTransform="rotate(0)">
      <rect width="12" height="12" fill="${C.earth}"/>
      <path d="M0 3h12M0 8h12M0 11h12" stroke="#8f6644" stroke-width="0.8" opacity="0.45"/>
      <path d="M3 0v12M9 0v12" stroke="#d2ab80" stroke-width="0.7" opacity="0.35"/>
    </pattern>
    <pattern id="pRoof" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
      <rect width="10" height="10" fill="${C.zinc}"/>
      <path d="M0 5h10" stroke="#687276" stroke-width="0.8" opacity="0.55"/>
    </pattern>
    <pattern id="pPlanter" width="9" height="9" patternUnits="userSpaceOnUse">
      <rect width="9" height="9" fill="${C.planter}"/>
      <circle cx="2.5" cy="2.5" r="1" fill="#8b9c70" opacity="0.65"/>
      <circle cx="7" cy="6.5" r="1.2" fill="#6f855d" opacity="0.55"/>
      <path d="M1 7.5l2-2M5 3l2 2" stroke="#9aae7e" stroke-width="0.8" opacity="0.55"/>
    </pattern>
    <pattern id="pGravel" width="7" height="7" patternUnits="userSpaceOnUse">
      <rect width="7" height="7" fill="#d7d0c1"/>
      <circle cx="1.6" cy="1.8" r="0.7" fill="#a8a08f" opacity="0.65"/>
      <circle cx="5" cy="4.6" r="0.8" fill="#b8b09e" opacity="0.65"/>
      <circle cx="2.8" cy="6" r="0.5" fill="#8b8578" opacity="0.5"/>
    </pattern>
    <pattern id="pStone" width="12" height="12" patternUnits="userSpaceOnUse">
      <rect width="12" height="12" fill="#d6d1c4"/>
      <path d="M0 6h12M6 0v6M2 6v6M9 6v6" stroke="#a6a092" stroke-width="0.8" opacity="0.75"/>
    </pattern>
    <pattern id="pWater" width="14" height="14" patternUnits="userSpaceOnUse">
      <rect width="14" height="14" fill="${C.water}"/>
      <path d="M0 4q3.5-3 7 0t7 0M0 10q3.5-3 7 0t7 0" fill="none" stroke="#7fa9ad" stroke-width="0.9" opacity="0.7"/>
    </pattern>
    <pattern id="pFoliage" width="14" height="14" patternUnits="userSpaceOnUse">
      <rect width="14" height="14" fill="${C.tree}"/>
      <circle cx="3" cy="4" r="2" fill="#b6c8a3" opacity="0.7"/>
      <circle cx="10" cy="9" r="2.8" fill="#c5d4b4" opacity="0.7"/>
      <circle cx="7" cy="2" r="1.2" fill="#9bb188" opacity="0.5"/>
    </pattern>
    <pattern id="pSlatted" width="6" height="6" patternUnits="userSpaceOnUse">
      <rect width="6" height="6" fill="#c9a67b"/>
      <path d="M3 0v6" stroke="#8d6a46" stroke-width="1" opacity="0.6"/>
    </pattern>
    <marker id="arrow" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto">
      <path d="M0 0L8 4L0 8Z" fill="${C.accent}"/>
    </marker>
    <marker id="arrowInk" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto">
      <path d="M0 0L8 4L0 8Z" fill="${C.ink}"/>
    </marker>
  </defs>
  <rect width="${width}" height="${height}" fill="${C.paper}"/>
  ${content}
  <g id="title-block">
    <rect x="90" y="${height - 190}" width="${width - 180}" height="150" fill="${C.paper}" stroke="${C.line}" stroke-width="1.4"/>
    <line x1="90" y1="${height - 130}" x2="${width - 90}" y2="${height - 130}" stroke="${C.line}" stroke-width="0.8"/>
    <line x1="570" y1="${height - 190}" x2="570" y2="${height - 40}" stroke="${C.line}" stroke-width="0.8"/>
    <line x1="${width - 270}" y1="${height - 190}" x2="${width - 270}" y2="${height - 40}" stroke="${C.line}" stroke-width="0.8"/>
    <line x1="1180" y1="${height - 130}" x2="${width - 270}" y2="${height - 130}" stroke="${C.line}" stroke-width="0.8"/>
    <text x="120" y="${height - 155}" font-family='"Songti SC","SimSun",serif' font-size="30" fill="${C.ink}" letter-spacing="6">${esc(title)}</text>
    <text x="122" y="${height - 112}" font-family='"Segoe UI",sans-serif' font-size="11" fill="${C.muted}" letter-spacing="2.3">${esc(en)}</text>
    <text x="122" y="${height - 76}" font-family='"Microsoft YaHei",sans-serif' font-size="11" fill="${C.muted}">原创设计题面素材 · 2026.06 · 单位：米</text>
    <text x="122" y="${height - 55}" font-family='"Microsoft YaHei",sans-serif' font-size="10" fill="${C.muted}" opacity="0.85">本图不用于施工；空间尺寸、标高与洞口以配套数据表和参考实现核验为准。</text>
    <text x="600" y="${height - 153}" font-family='"Microsoft YaHei",sans-serif' font-size="16" fill="${C.ink}">${esc(title)}</text>
    <text x="600" y="${height - 122}" font-family='"Segoe UI",sans-serif' font-size="11" fill="${C.muted}" letter-spacing="1.8">${esc(en)}</text>
    <text x="600" y="${height - 86}" font-family='"Microsoft YaHei",sans-serif' font-size="11" fill="${C.muted}">比例 ${esc(scale)} · A3 横向打印适配</text>
    <text x="600" y="${height - 63}" font-family='"Microsoft YaHei",sans-serif' font-size="11" fill="${C.muted}">图号 ${esc(sheetNo)}</text>
    <text x="${width - 245}" y="${height - 153}" font-family='"Segoe UI",sans-serif' font-size="11" fill="${C.muted}" letter-spacing="1.6">SHEET</text>
    <text x="${width - 245}" y="${height - 120}" font-family='"Segoe UI",sans-serif' font-size="26" fill="${C.ink}">${esc(sheetNo)}</text>
    <text x="${width - 245}" y="${height - 84}" font-family='"Microsoft YaHei",sans-serif' font-size="11" fill="${C.muted}">授权：CC BY 4.0</text>
    <text x="${width - 245}" y="${height - 62}" font-family='"Microsoft YaHei",sans-serif' font-size="11" fill="${C.muted}">参考代码：MIT</text>
  </g>
</svg>`;
}

function northArrow(x, y, s = 30) {
  return `<g id="north">
    <circle cx="${x}" cy="${y}" r="${s}" fill="none" stroke="${C.ink}" stroke-width="1"/>
    <path d="M${x} ${y - s + 4} L${x + 7} ${y + 5} L${x} ${y + 1} L${x - 7} ${y + 5} Z" fill="${C.ink}"/>
    <text x="${x}" y="${y + s + 16}" text-anchor="middle" font-family='"Segoe UI",sans-serif' font-size="11" fill="${C.ink}" letter-spacing="1">N</text>
  </g>`;
}

function scaleBar(x, y, pxPerMeter, meters = 4) {
  const seg = pxPerMeter;
  const parts = [];
  parts.push(txt(x, y - 10, '比例尺 SCALE', { size: 9, fill: C.muted, spacing: 1.5 }));
  for (let i = 0; i < meters; i++) {
    parts.push(rect(x + i * seg, y, seg, 5, { fill: i % 2 === 0 ? C.ink : C.paper, stroke: C.ink, width: 0.8 }));
  }
  parts.push(rect(x + meters * seg, y, seg / 2, 5, { fill: C.ink, stroke: C.ink, width: 0.8 }));
  for (let i = 0; i <= meters; i += 1) {
    parts.push(txt(x + i * seg, y + 19, String(i), { size: 9, fill: C.ink, anchor: 'middle' }));
  }
  parts.push(txt(x + meters * seg + seg / 2, y + 19, 'm', { size: 9, fill: C.ink, anchor: 'middle' }));
  return parts.join('');
}

function legendHeader(x, y, cn, en) {
  return txt(x, y, cn, { size: 12, weight: 600, spacing: 2 }) + txt(x, y + 15, en, { size: 8, fill: C.muted, spacing: 2 });
}

/* ————————————————————————————————————————————————
 * 01 首层平面图
 * ———————————————————————————————————————————————— */
{
  const W = 1600;
  const H = 1180;
  const xMin = -14;
  const zMin = -8;
  const S = 44;
  const X0 = 100;
  const Y0 = 148;
  const px = (x) => X0 + (x - xMin) * S;
  const py = (z) => Y0 + (z - zMin) * S;
  const w = (m) => m * S;
  const out = [];

  out.push(txt(100, 52, '溪山访客中心 · 首层平面图', { size: 25, family: 'serif', weight: 600, spacing: 3 }));
  out.push(txt(102, 74, 'XISHAN VALLEY VISITOR CENTRE — GROUND FLOOR PLAN', { size: 10, fill: C.muted, spacing: 2.2 }));
  out.push(txt(102, 100, '方案设计输入 / DESIGN INPUT', { size: 10, fill: C.accent, spacing: 2 }));

  // 台地、铺装、花池
  out.push(rect(px(-13), py(-8), w(26), w(16), { fill: '#e9e7e0', stroke: C.line, width: 1.2 }));
  for (const p of TERRACE_PLANTERS) {
    out.push(rect(px(p.xMin), py(p.zMin), w(p.xMax - p.xMin), w(p.zMax - p.zMin), { fill: 'url(#pPlanter)', stroke: '#6f7b62', width: 0.9 }));
  }
  // 坡道（图中显示台地内的一段）
  out.push(rect(px(RAMP.xMin), py(8), w(RAMP.xMax - RAMP.xMin), w(2), { fill: 'url(#pStone)', stroke: C.line, width: 1 }));
  out.push(rect(px(-0.5), py(8), w(3), w(2), { fill: 'url(#pStone)', stroke: C.line, width: 1 }));
  out.push(ln(px(1.0), py(9.7), px(1.0), py(8.35), { stroke: C.accent, width: 1.6, dash: '5 5' }));
  out.push(txt(px(1.15), py(9.15), '↑ 无障碍坡道 1:12 · 净宽 2.4m', { size: 10, fill: C.accent, weight: 600 }));
  out.push(txt(px(1.15), py(9.55), '至南侧场地 ±0.000', { size: 9, fill: C.muted }));

  // 庭院铺地与室内地面
  out.push(rect(px(-2), py(-1), w(6), w(7), { fill: 'url(#pStone)', stroke: '#8d897e', width: 0.8 }));
  for (const room of ROOMS) {
    const fill = room.finish === 'oak' ? C.roomOak : room.finish === 'tile' ? C.roomTile : room.finish === 'concrete' ? C.roomConcrete : C.room;
    out.push(rect(px(room.xMin), py(room.zMin), w(room.xMax - room.xMin), w(room.zMax - room.zMin), { fill }));
  }
  // 庭院步道
  for (const p of Object.values(PATH)) {
    out.push(rect(px(p.xMin), py(p.zMin), w(p.xMax - p.xMin), w(p.zMax - p.zMin), { fill: C.path }));
  }
  // 水镜
  out.push(rect(px(POOL.xMin), py(POOL.zMin), w(POOL.xMax - POOL.xMin), w(POOL.zMax - POOL.zMin), { fill: 'url(#pWater)', stroke: '#66878a', width: 1 }));
  out.push(rect(px(POOL.xMin + 0.1), py(POOL.zMin + 0.1), w(POOL.xMax - POOL.xMin - 0.2), w(POOL.zMax - POOL.zMin - 0.2), { fill: 'url(#pWater)', stroke: C.glazing, width: 0.7 }));
  // 古樟树池与树冠
  const tp = TREE.planter;
  out.push(rect(px(tp.xMin), py(tp.zMin), w(tp.xMax - tp.xMin), w(tp.zMax - tp.zMin), { fill: '#ead8bd', stroke: C.accent, width: 1.2 }));
  out.push(rect(px(tp.xMin + 0.24), py(tp.zMin + 0.24), w(tp.xMax - tp.xMin - 0.48), w(tp.zMax - tp.zMin - 0.48), { fill: 'url(#pFoliage)', stroke: 'none' }));
  out.push(circle(px(TREE.center.x), py(TREE.center.z), w(2.45), { fill: 'none', stroke: '#7d9470', width: 1.1, dash: '5 4' }));
  out.push(circle(px(TREE.center.x), py(TREE.center.z), w(0.18), { fill: '#6a5440', stroke: C.ink, width: 0.7 }));

  // 墙体：整体实填
  for (const wall of WALLS) {
    const th = wall.thickness;
    if (wall.axis === 'x') {
      out.push(rect(px(wall.from), py(wall.at) - w(th) / 2, w(wall.to - wall.from), w(th), { fill: C.cutWall }));
    } else {
      out.push(rect(px(wall.at) - w(th) / 2, py(wall.from), w(th), w(wall.to - wall.from), { fill: C.cutWall }));
    }
  }

  // 门洞、窗、闭门
  const cutKinds = new Set(['doorOpen', 'window', 'entry', 'portal']);
  for (const wall of WALLS) {
    for (const op of wall.openings) {
      const th = wall.thickness;
      const a = op.a;
      const b = op.b;
      const len = b - a;
      const mid = (a + b) / 2;
      if (cutKinds.has(op.kind)) {
        // 开洞：白色覆盖墙厚，再画窗线/门框
        if (wall.axis === 'x') {
          out.push(rect(px(a), py(wall.at) - w(th) / 2, w(len), w(th), { fill: '#faf9f5' }));
          out.push(ln(px(a), py(wall.at) - w(th) / 2, px(a), py(wall.at) + w(th) / 2, { width: 0.7, stroke: C.muted }));
          out.push(ln(px(b), py(wall.at) - w(th) / 2, px(b), py(wall.at) + w(th) / 2, { width: 0.7, stroke: C.muted }));
          if (op.kind === 'window') {
            out.push(ln(px(a + 0.05), py(wall.at), px(b - 0.05), py(wall.at), { stroke: C.glazing, width: 1.6 }));
            out.push(ln(px(a + 0.05), py(wall.at) - w(th) * 0.18, px(b - 0.05), py(wall.at) - w(th) * 0.18, { stroke: C.glazing, width: 0.7 }));
            out.push(ln(px(a + 0.05), py(wall.at) + w(th) * 0.18, px(b - 0.05), py(wall.at) + w(th) * 0.18, { stroke: C.glazing, width: 0.7 }));
          }
          if (op.kind === 'entry') {
            const doorHalf = ACCESS_CHECKS.entranceClearWidth / 2;
            const left = mid - doorHalf;
            const right = mid + doorHalf;
            for (const [g1, g2] of [[a, left], [right, b]]) {
              out.push(ln(px(g1 + 0.03), py(wall.at), px(g2), py(wall.at), { stroke: C.glazing, width: 1.5 }));
            }
            for (const x of [a, left, right, b]) {
              out.push(ln(px(x), py(wall.at) - w(th) * 0.34, px(x), py(wall.at) + w(th) * 0.34, { stroke: C.ink, width: 1.2 }));
            }
            out.push(ln(px(left), py(wall.at) - w(th) * 0.34, px(right), py(wall.at) - w(th) * 0.34, { stroke: C.ink, width: 0.7, dash: '3 3' }));
          }
          if (op.kind === 'doorOpen') {
            out.push(ln(px(a + 0.02), py(wall.at) - w(th) * 0.28, px(b - 0.02), py(wall.at) - w(th) * 0.28, { stroke: C.accent, width: 0.9, dash: '2 3' }));
          }
        } else {
          out.push(rect(px(wall.at) - w(th) / 2, py(a), w(th), w(len), { fill: '#faf9f5' }));
          out.push(ln(px(wall.at) - w(th) / 2, py(a), px(wall.at) + w(th) / 2, py(a), { width: 0.7, stroke: C.muted }));
          out.push(ln(px(wall.at) - w(th) / 2, py(b), px(wall.at) + w(th) / 2, py(b), { width: 0.7, stroke: C.muted }));
          if (op.kind === 'window') {
            out.push(ln(px(wall.at), py(a + 0.05), px(wall.at), py(b - 0.05), { stroke: C.glazing, width: 1.6 }));
            out.push(ln(px(wall.at) - w(th) * 0.18, py(a + 0.05), px(wall.at) - w(th) * 0.18, py(b - 0.05), { stroke: C.glazing, width: 0.7 }));
            out.push(ln(px(wall.at) + w(th) * 0.18, py(a + 0.05), px(wall.at) + w(th) * 0.18, py(b - 0.05), { stroke: C.glazing, width: 0.7 }));
          }
          if (op.kind === 'doorOpen') {
            out.push(ln(px(wall.at) - w(th) * 0.28, py(a + 0.02), px(wall.at) - w(th) * 0.28, py(b - 0.02), { stroke: C.accent, width: 0.9, dash: '2 3' }));
          }
        }
      } else if (op.kind === 'closedDoor') {
        // 闭门：墙上加一道门扇线和把手点
        if (wall.axis === 'x') {
          out.push(rect(px(a + 0.04), py(wall.at) - w(th) * 0.32, w(len - 0.08), w(th) * 0.64, { fill: '#d8b487', stroke: C.ink, width: 0.8 }));
          out.push(circle(px(b - 0.16), py(wall.at), 1.4, { fill: C.ink, stroke: 'none' }));
        } else {
          out.push(rect(px(wall.at) - w(th) * 0.32, py(a + 0.04), w(th) * 0.64, w(len - 0.08), { fill: '#d8b487', stroke: C.ink, width: 0.8 }));
          out.push(circle(px(wall.at), py(b - 0.16), 1.4, { fill: C.ink, stroke: 'none' }));
        }
      }
    }
  }

  // 门框小细节：南侧及庭院界面的木框
  for (const wall of WALLS) {
    if (!['courtyard-west', 'courtyard-east', 'courtyard-north'].includes(wall.id)) continue;
    for (const op of wall.openings) {
      if (op.kind !== 'doorOpen') continue;
      if (wall.axis === 'z') {
        out.push(rect(px(wall.at) - w(0.05), py(op.a) - 1, w(0.1), w(op.b - op.a) + 2, { fill: 'none', stroke: C.oak, width: 1.2, opacity: 0.8 }));
      } else {
        out.push(rect(px(op.a) - 1, py(wall.at) - w(0.05), w(op.b - op.a) + 2, w(0.1), { fill: 'none', stroke: C.oak, width: 1.2, opacity: 0.8 }));
      }
    }
  }

  // 房间标注
  for (const room of ROOMS) {
    const cx = px((room.xMin + room.xMax) / 2);
    const cy = py((room.zMin + room.zMax) / 2);
    const small = room.area <= 10;
    const dark = room.public ? C.ink : '#6d7268';
    const areaText = Number.isInteger(room.area) ? `${room.area} m²` : `${room.area.toFixed(1)} m²`;
    out.push(txt(cx, cy - (small ? 2 : 5), room.name, { size: small ? 9.5 : 12, anchor: 'middle', fill: dark, weight: 600 }));
    out.push(txt(cx, cy + (small ? 11 : 13), areaText, { size: small ? 8.5 : 9.5, anchor: 'middle', fill: C.muted }));
  }
  // 庭院、坡道、入口标注
  out.push(txt(px(1.0), py(3.9), '古樟庭院', { size: 12, anchor: 'middle', fill: C.ink, weight: 600 }));
  out.push(txt(px(1.0), py(4.25), '42 m² · 保留香樟', { size: 9, anchor: 'middle', fill: C.muted }));
  out.push(txt(px(1.0), py(-0.9), '入口玻璃门 4.8m / 净口 2.4m', { size: 8.5, anchor: 'middle', fill: C.ink }));
  // 茶室门前净距标注
  out.push(txt(px(-3.4), py(4.15), '茶室门净宽 1.6m', { size: 8.5, anchor: 'middle', fill: C.muted }));
  out.push(txt(px(-3.4), py(4.45), '树池南缘至门垛净距 1.35m', { size: 8.5, anchor: 'middle', fill: C.muted }));

  // 尺寸：顶部
  const dimY1 = 104;
  const dimY2 = 128;
  for (const x of [-11, 11]) out.push(ln(px(x), py(-6) - 12, px(x), dimY1, { stroke: C.muted, width: 0.6 }));
  out.push(ln(px(-11), dimY1, px(11), dimY1, { stroke: C.ink, width: 0.9 }));
  for (const x of [-11, 11]) out.push(ln(px(x), dimY1 - 4, px(x), dimY1 + 4, { stroke: C.ink, width: 1 }));
  out.push(txt(px(0), dimY1 - 7, '22 000', { size: 11, anchor: 'middle', fill: C.ink, weight: 600 }));
  for (const x of [-11, -2, 4, 11]) out.push(ln(px(x), py(-6) - 10, px(x), dimY2, { stroke: C.muted, width: 0.5 }));
  out.push(ln(px(-11), dimY2, px(11), dimY2, { stroke: C.ink, width: 0.8 }));
  for (const [x1, x2, label] of [[-11, -2, '9 000'], [-2, 4, '6 000'], [4, 11, '7 000']]) {
    out.push(ln(px(x1), dimY2 - 4, px(x1), dimY2 + 4, { stroke: C.ink, width: 0.9 }));
    out.push(ln(px(x2), dimY2 - 4, px(x2), dimY2 + 4, { stroke: C.ink, width: 0.9 }));
    out.push(txt(px((x1 + x2) / 2), dimY2 - 6, label, { size: 10, anchor: 'middle', fill: C.ink }));
  }
  out.push(ln(px(11), dimY2 - 4, px(11), dimY2 + 4, { stroke: C.ink, width: 0.9 }));

  // 左侧竖向尺寸
  const xDim = 76;
  for (const z of [-6, 6]) out.push(ln(px(-11) - 10, py(z), xDim, py(z), { stroke: C.muted, width: 0.6 }));
  out.push(ln(xDim, py(-6), xDim, py(6), { stroke: C.ink, width: 0.9 }));
  for (const z of [-6, 6]) out.push(ln(xDim - 4, py(z), xDim + 4, py(z), { stroke: C.ink, width: 1 }));
  out.push(txt(xDim - 8, py(0), '12 000', { size: 11, anchor: 'middle', fill: C.ink, weight: 600, rotate: -90 }));
  const xDim2 = 55;
  for (const z of [-6, -1, 6]) out.push(ln(px(-11) - 8, py(z), xDim2, py(z), { stroke: C.muted, width: 0.5 }));
  out.push(ln(xDim2, py(-6), xDim2, py(6), { stroke: C.ink, width: 0.8 }));
  for (const [z1, z2, label] of [[-6, -1, '5 000'], [-1, 6, '7 000']]) {
    out.push(ln(xDim2 - 4, py(z1), xDim2 + 4, py(z1), { stroke: C.ink, width: 0.9 }));
    out.push(ln(xDim2 - 4, py(z2), xDim2 + 4, py(z2), { stroke: C.ink, width: 0.9 }));
    out.push(txt(xDim2 - 7, py((z1 + z2) / 2), label, { size: 10, anchor: 'middle', fill: C.ink, rotate: -90 }));
  }

  // 标高
  out.push(txt(px(11.9), py(9.5), '+0.900 室内完成面', { size: 9.5, fill: C.muted }));
  out.push(txt(px(-13.8), py(9.5), '±0.000 室外地坪', { size: 9.5, fill: C.muted }));
  out.push(ln(px(11.3), py(9.5) - 3, px(11.75), py(9.5) - 3, { stroke: C.muted, width: 0.6 }));

  // 右侧图例
  const lx = 1372;
  let ly = 122;
  out.push(legendHeader(lx, ly, '图例', 'LEGEND'));
  ly += 34;
  const swatches = [
    ['墙体（剖切）', C.cutWall],
    ['室内地面', C.room],
    ['庭院 / 铺地', 'url(#pStone)'],
    ['水镜', 'url(#pWater)'],
    ['树冠投影', 'url(#pFoliage)'],
    ['花池 / 种植', 'url(#pPlanter)'],
    ['玻璃', C.glazing],
  ];
  for (const [name, fill] of swatches) {
    out.push(rect(lx, ly, 18, 12, { fill, stroke: C.line, width: 0.7 }));
    out.push(txt(lx + 26, ly + 10, name, { size: 9.5, fill: C.ink }));
    ly += 23;
  }
  ly += 12;
  out.push(legendHeader(lx, ly, '材料', 'MATERIALS'));
  ly += 32;
  const mats = [
    ['夯土', 'url(#pEarth)'],
    ['石灰抹灰', C.plaster],
    ['深灰钛锌板', 'url(#pRoof)'],
    ['白橡木', C.oak],
    ['本地青石', C.stone],
  ];
  for (const [name, fill] of mats) {
    out.push(rect(lx, ly, 18, 12, { fill, stroke: C.line, width: 0.7 }));
    out.push(txt(lx + 26, ly + 10, name, { size: 9.5, fill: C.ink }));
    ly += 23;
  }
  out.push(northArrow(1540, 140, 24));
  out.push(scaleBar(1372, 780, S, 4));
  out.push(txt(lx, 852, '说明 NOTES', { size: 11, weight: 600, spacing: 1.5 }));
  const notes = [
    '1. 尺寸以毫米计，标高以米计；图中尺寸为轴线/洞口尺寸。',
    '2. 室内完成面 +0.900；庭院与门厅同标高，不设台阶。',
    '3. 公共门均为开启或推拉状态；闭门为后勤房间门。',
    '4. 月拱门净宽 3.4m，拱顶 +4.800；照壁顶 +5.000。',
    '5. 坡道 1:12，净宽 2.4m，总长 10.8m，高差 0.9m。',
    '6. 南侧两翼为双坡屋面，北侧体量为种植平屋面；详见剖面。',
  ];
  notes.forEach((n, i) => out.push(txt(lx, 874 + i * 17, n, { size: 8.5, fill: C.muted })));

  const svg = sheet({
    width: W, height: H, title: '首层平面图', en: 'GROUND FLOOR PLAN', sheetNo: 'XSC-A-01', scale: '1:100',
    content: out.join('\n  '),
  });
  await writeFile(`${OUT}01-ground-floor-plan.svg`, svg, 'utf8');
}

/* ————————————————————————————————————————————————
 * 02 总平面图
 * ———————————————————————————————————————————————— */
{
  const W = 1500;
  const H = 1180;
  const xMin = -21;
  const zMin = -22;
  const S = 18.5;
  const X0 = 110;
  const Y0 = 100;
  const px = (x) => X0 + (x - xMin) * S;
  const py = (z) => Y0 + (z - zMin) * S;
  const w = (m) => m * S;
  const out = [];

  out.push(txt(110, 50, '溪山访客中心 · 总平面图', { size: 25, family: 'serif', weight: 600, spacing: 3 }));
  out.push(txt(112, 72, 'SITE PLAN — ARRIVAL, TERRACE & LANDSCAPE', { size: 10, fill: C.muted, spacing: 2 }));
  out.push(txt(112, 96, '场地 36 × 42m · 茶园台地边缘', { size: 10, fill: C.accent, spacing: 1.2 }));

  // 远山与茶田示意
  out.push(path(`M${px(-21)} ${py(-14)} C${px(-12)} ${py(-19)}, ${px(-4)} ${py(-17)}, ${px(2)} ${py(-15)} S${px(12)} ${py(-13)}, ${px(21)} ${py(-17)} L${px(21)} ${py(-22)} L${px(-21)} ${py(-22)} Z`, { fill: '#dfe7da', stroke: 'none' }));
  out.push(path(`M${px(-21)} ${py(-10)} C${px(-13)} ${py(-14)}, ${px(-6)} ${py(-12)}, ${px(0)} ${py(-10)} S${px(12)} ${py(-9)}, ${px(21)} ${py(-12)} L${px(21)} ${py(-21)} L${px(-21)} ${py(-21)} Z`, { fill: '#d5e0cd', stroke: 'none', opacity: 0.8 }));
  for (let i = 0; i < 5; i++) {
    out.push(path(`M${px(-20)} ${py(-11 - i * 1.6)} C${px(-10)} ${py(-14 - i * 1.6)}, ${px(2)} ${py(-10 - i * 1.6)}, ${px(20)} ${py(-12 - i * 1.6)}`, { stroke: '#a7b99a', width: 0.8, opacity: 0.6 }));
  }
  out.push(txt(px(15.5), py(-15.5), '茶山', { size: 13, family: 'serif', fill: '#5e7257', spacing: 3 }));

  // 场地边界
  const sb = SITE.bounds;
  out.push(rect(px(sb.xMin), py(sb.zMin), w(sb.xMax - sb.xMin), w(sb.zMax - sb.zMin), { fill: 'none', stroke: '#6e7568', width: 1.2, dash: '7 5' }));
  out.push(txt(px(sb.xMin + 0.4), py(sb.zMin - 0.8), '用地红线 · 36 × 42 m', { size: 9, fill: C.muted }));

  // 台地
  out.push(rect(px(-13), py(-8), w(26), w(16), { fill: '#e9e7e0', stroke: C.line, width: 1.2 }));
  for (const p of TERRACE_PLANTERS) {
    out.push(rect(px(p.xMin), py(p.zMin), w(p.xMax - p.xMin), w(p.zMax - p.zMin), { fill: 'url(#pPlanter)', stroke: '#6f7b62', width: 0.8 }));
  }
  // 建筑屋顶轮廓
  out.push(rect(px(-11.6), py(-6.6), w(23.2), w(5.6), { fill: '#8d9a81', stroke: C.line, width: 1, opacity: 0.72 }));
  out.push(rect(px(-11.6), py(-1), w(10.2), w(7.7), { fill: 'url(#pRoof)', stroke: C.line, width: 1 }));
  out.push(rect(px(3.4), py(-1), w(8.2), w(7.7), { fill: 'url(#pRoof)', stroke: C.line, width: 1 }));
  out.push(rect(px(-2), py(-1), w(6), w(7), { fill: 'url(#pStone)', stroke: C.line, width: 0.8 }));
  out.push(ln(px(-6.5), py(-1), px(-6.5), py(6.7), { stroke: '#252d2f', width: 1.5, dash: '8 4' }));
  out.push(ln(px(7.5), py(-1), px(7.5), py(6.7), { stroke: '#252d2f', width: 1.5, dash: '8 4' }));
  out.push(txt(px(0), py(-3.8), '种植屋面 · 北侧通长体量', { size: 10, fill: '#f4f0e5', anchor: 'middle', spacing: 1 }));
  out.push(txt(px(-6.5), py(2.8), '双坡 · 西翼', { size: 9, fill: '#f0eadf', anchor: 'middle', rotate: -90, spacing: 1 }));
  out.push(txt(px(7.5), py(2.8), '双坡 · 东翼', { size: 9, fill: '#f0eadf', anchor: 'middle', rotate: -90, spacing: 1 }));
  out.push(txt(px(-1), py(2.2), '庭院', { size: 10, fill: C.ink, anchor: 'middle', family: 'serif' }));
  out.push(txt(px(1), py(1.2), '古樟', { size: 8.5, fill: C.ink, anchor: 'middle' }));

  // 坡道、入口广场、步道
  out.push(rect(px(RAMP.xMin), py(8), w(3), w(10.8), { fill: 'url(#pStone)', stroke: C.line, width: 1 }));
  out.push(ln(px(1), py(18.2), px(1), py(9), { stroke: C.accent, width: 1.3, dash: '5 5' }));
  out.push(txt(px(1.4), py(13.0), '无障碍坡道 1:12', { size: 9.5, fill: C.accent, weight: 600 }));
  out.push(txt(px(1.4), py(14.2), '净宽 2.4m · 长 10.8m', { size: 8.5, fill: C.muted }));
  out.push(rect(px(-2.5), py(18.8), w(7), w(3.2), { fill: 'url(#pGravel)', stroke: '#9b9587', width: 0.8 }));
  out.push(txt(px(1), py(20.6), '入口广场', { size: 9.5, fill: C.ink, anchor: 'middle' }));
  out.push(rect(px(-1.5), py(22), w(5), w(2.2), { fill: 'url(#pGravel)', stroke: 'none' }));
  out.push(txt(px(1), py(23.4), '村道', { size: 10, fill: C.muted, anchor: 'middle', spacing: 2 }));
  // 铺地：台地到坡道
  out.push(rect(px(-0.5), py(8), w(3), w(0.4), { fill: 'url(#pStone)', stroke: C.line, width: 0.8 }));

  // 乔木
  for (const t of SITE_TREES) {
    out.push(circle(px(t.x), py(t.z), w(2.4 * t.scale), { fill: 'url(#pFoliage)', stroke: '#718667', width: 1, opacity: 0.8 }));
    out.push(circle(px(t.x), py(t.z), w(0.16), { fill: '#5c4938', stroke: 'none' }));
    out.push(circle(px(t.x), py(t.z), w(2.4 * t.scale), { fill: 'none', stroke: '#819475', width: 0.7, dash: '3 3' }));
  }
  // 庭院古樟
  out.push(circle(px(TREE.center.x), py(TREE.center.z), w(2.4), { fill: 'url(#pFoliage)', stroke: '#718667', width: 1 }));
  out.push(circle(px(TREE.center.x), py(TREE.center.z), w(0.25), { fill: '#5c4938', stroke: 'none' }));
  // 水镜
  out.push(rect(px(POOL.xMin), py(POOL.zMin), w(1), w(2), { fill: 'url(#pWater)', stroke: '#66878a', width: 0.8 }));

  // 标注
  out.push(txt(px(-16.8), py(9.5), '西侧台地 / 保留林', { size: 9, fill: C.muted }));
  out.push(txt(px(13.2), py(9.5), '东侧入口对景', { size: 9, fill: C.muted }));
  out.push(txt(px(0), py(-7.5), '访客中心 · 222 m²', { size: 11, fill: C.ink, anchor: 'middle', family: 'serif', spacing: 2 }));
  // 剖切符号
  out.push(ln(px(-14), py(2.9), px(-12.6), py(2.9), { stroke: C.accent, width: 1.4 }));
  out.push(ln(px(-14), py(2.9) - 8, px(-14), py(2.9) + 8, { stroke: C.accent, width: 1.4 }));
  out.push(txt(px(-14.4), py(2.9) + 22, 'A', { size: 13, fill: C.accent, weight: 700, rotate: -90 }));
  out.push(ln(px(14), py(2.9), px(12.6), py(2.9), { stroke: C.accent, width: 1.4 }));
  out.push(ln(px(14), py(2.9) - 8, px(14), py(2.9) + 8, { stroke: C.accent, width: 1.4 }));
  out.push(txt(px(14.4), py(2.9) + 22, 'A', { size: 13, fill: C.accent, weight: 700, rotate: -90 }));
  out.push(txt(px(8.5), py(8.7), 'A–A 剖面见 XSC-A-03', { size: 9, fill: C.accent, anchor: 'middle' }));

  // 尺寸（竖向）
  for (const z of [-18, 24]) out.push(ln(50, py(z), 62, py(z), { stroke: C.ink, width: 1 }));
  out.push(txt(46, py(3), '42 000', { size: 10, anchor: 'middle', fill: C.ink, weight: 600, rotate: -90 }));

  // 图例
  const lx = 1010;
  let ly = 112;
  out.push(legendHeader(lx, ly, '图例', 'LEGEND'));
  ly += 32;
  for (const [label, fill] of [
    ['用地红线', 'none'], ['台地 / 铺地', '#e9e7e0'], ['花池', 'url(#pPlanter)'],
    ['建筑屋面', 'url(#pRoof)'], ['种植屋面', '#8d9a81'], ['水镜', 'url(#pWater)'], ['乔木', 'url(#pFoliage)'],
  ]) {
    out.push(rect(lx, ly, 20, 13, { fill, stroke: label === '用地红线' ? '#6e7568' : C.line, width: 0.8, dash: label === '用地红线' ? '4 3' : '' }));
    out.push(txt(lx + 29, ly + 11, label, { size: 9.5, fill: C.ink }));
    ly += 24;
  }
  ly += 10;
  out.push(legendHeader(lx, ly, '数据', 'KEY DATA'));
  ly += 30;
  const data = [
    ['用地面积', '1 512 m²'],
    ['建筑占地', '264 m²'],
    ['建筑面积', '222 m²'],
    ['庭院', '42 m²'],
    ['檐口 / 屋脊', '+4.400 / +6.200'],
    ['坡道', '1:12 · 净宽 2.4m'],
    ['室内完成面', '+0.900'],
    ['主入口净高', '2.400m（门扇净口）'],
  ];
  for (const [k, v] of data) {
    out.push(txt(lx, ly, k, { size: 9, fill: C.muted }));
    out.push(txt(lx + 96, ly, v, { size: 9, fill: C.ink, anchor: 'end' }));
    ly += 21;
  }
  out.push(northArrow(1388, 142, 27));
  out.push(scaleBar(1010, 690, S, 4));
  out.push(txt(1010, 740, '说明：场地与建筑为原创设定；未使用真实地理、管线或个人数据。', { size: 8.5, fill: C.muted }));

  const svg = sheet({
    width: W, height: H, title: '总平面图', en: 'SITE PLAN', sheetNo: 'XSC-A-00', scale: '1:200',
    content: out.join('\n  '),
  });
  await writeFile(`${OUT}00-site-plan.svg`, svg, 'utf8');
}

/* ————————————————————————————————————————————————
 * 03 剖面 A-A（穿过庭院古樟与水镜，z=2.9）
 * ———————————————————————————————————————————————— */
{
  const W = 1600;
  const H = 1020;
  const xMin = -14.5;
  const xMax = 14.5;
  const yMax = 8.4;
  const S = 46;
  const X0 = 110;
  const Ytop = 108;
  const px = (x) => X0 + (x - xMin) * S;
  const py = (y) => Ytop + (yMax - y) * S;
  const w = (m) => m * S;
  const out = [];

  out.push(txt(110, 50, '溪山访客中心 · A–A 剖面图', { size: 25, family: 'serif', weight: 600, spacing: 3 }));
  out.push(txt(112, 72, 'SECTION A–A — THROUGH COURTYARD, CAMPOR TREE & WATER TABLE', { size: 10, fill: C.muted, spacing: 2 }));
  out.push(txt(112, 96, '剖切位置见总平面 XSC-A-00；z = 2.9m，向北看', { size: 10, fill: C.accent }));

  // 背景地层
  out.push(rect(px(-14.5), py(0), w(29), py(-1.2) - py(0), { fill: '#e8ebe1', stroke: 'none' }));
  out.push(ln(px(-14.5), py(0), px(14.5), py(0), { stroke: C.line, width: 1.2 }));
  out.push(ln(px(-14.5), py(0) + 1, px(14.5), py(0) + 1, { stroke: C.accentSoft, width: 0.8, opacity: 0.6 }));

  // 台地与室内地坪
  out.push(rect(px(-13), py(0.86), w(26), w(0.04), { fill: '#c9c4b7', stroke: C.line, width: 0.8 }));
  out.push(rect(px(-11), py(0.86), w(22), w(0.04), { fill: '#cfcac0', stroke: C.line, width: 0.8 }));

  // 墙（剖切）与屋面
  const wallPieces = [
    { x1: -11.18, x2: -10.82, label: '西外墙' },
    { x1: -2.15, x2: -1.85, label: '庭院西墙' },
    { x1: 3.85, x2: 4.15, label: '庭院东墙' },
    { x1: 10.82, x2: 11.18, label: '东外墙' },
  ];
  for (const wall of wallPieces) {
    out.push(rect(px(wall.x1), py(4.4), w(wall.x2 - wall.x1), py(0.9) - py(4.4), { fill: C.cutWall, stroke: C.line, width: 0.8 }));
  }

  // 侧翼屋顶（坡屋面，厚度按 0.16 法向）
  const roofThickness = 0.17;
  function drawRoof(xLeft, xRight, xRidge) {
    const yEave = 4.4;
    const yRidge = 6.2;
    // 左坡
    out.push(`<polygon points="${px(xLeft - 0.6)},${py(yEave - 0.24)} ${px(xRidge)},${py(yRidge)} ${px(xRidge)},${py(yRidge - roofThickness)} ${px(xLeft - 0.6)},${py(yEave - 0.24 - roofThickness)}" fill="url(#pRoof)" stroke="${C.line}" stroke-width="1"/>`);
    out.push(`<polygon points="${px(xRight + 0.6)},${py(yEave - 0.24)} ${px(xRidge)},${py(yRidge)} ${px(xRidge)},${py(yRidge - roofThickness)} ${px(xRight + 0.6)},${py(yEave - 0.24 - roofThickness)}" fill="url(#pRoof)" stroke="${C.line}" stroke-width="1"/>`);
    // 平吊顶与梁
    out.push(rect(px(xLeft - 0.18), py(4.23), w((xRight + 0.18) - (xLeft - 0.18) - 0.36), 4, { fill: '#cfa878', stroke: C.line, width: 0.7 }));
    out.push(ln(px(xLeft), py(4.17), px(xRight), py(4.17), { stroke: C.line, width: 0.9 }));
    // 室内地面
    out.push(rect(px(xLeft - 0.18), py(0.9), w(xRight - xLeft + 0.36), w(0.04), { fill: '#f3e5cf', stroke: C.line, width: 0.7 }));
  }
  drawRoof(-11, -2, -6.5);
  drawRoof(4, 11, 7.5);

  // 庭院：树池、古樟、水镜
  out.push(rect(px(-1.85), py(1.27), w(1.5), py(0.9) - py(1.27), { fill: 'url(#pEarth)', stroke: C.line, width: 0.8 }));
  out.push(rect(px(-1.75), py(1.31), w(1.3), 3, { fill: '#7d7a6d', stroke: 'none' }));
  out.push(rect(px(TREE.center.x - 0.24), py(6.6), w(0.48), py(1.3) - py(6.6), { fill: '#6b5140', stroke: C.line, width: 0.8 }));
  out.push(circle(px(TREE.center.x), py(6.15), w(2.0), { fill: 'url(#pFoliage)', stroke: '#7d9470', width: 1, opacity: 0.9 }));
  out.push(circle(px(TREE.center.x + 0.8), py(5.55), w(1.3), { fill: 'url(#pFoliage)', stroke: '#7d9470', width: 0.8, opacity: 0.85 }));
  out.push(rect(px(TREE.center.x - 0.18), py(3.3), w(0.36), py(1.35) - py(3.3), { fill: '#6b5140', stroke: C.line, width: 0.7 }));
  out.push(txt(px(-1.2), py(7.75), '保留古樟（示意）', { size: 9, fill: C.muted, anchor: 'middle' }));

  // 水镜
  out.push(rect(px(POOL.xMin), py(1.0), 3, py(0.9) - py(1.0), { fill: '#9d9a8d', stroke: C.line, width: 0.8 }));
  out.push(rect(px(POOL.xMin + 0.1), py(1.0), w(0.8), py(0.95) - py(1.0), { fill: 'url(#pWater)', stroke: 'none' }));
  out.push(rect(px(POOL.xMin + 0.9), py(1.0), w(0.1), py(0.9) - py(1.0), { fill: '#9d9a8d', stroke: C.line, width: 0.7 }));
  out.push(txt(px(3.0), py(1.55), '水镜', { size: 9, fill: C.muted, anchor: 'middle' }));

  // 台地挡土/花池
  out.push(rect(px(-13), py(1.42), w(0.85), py(0.86) - py(1.42), { fill: 'url(#pPlanter)', stroke: C.line, width: 0.8 }));
  out.push(rect(px(12.15), py(1.42), w(0.85), py(0.86) - py(1.42), { fill: 'url(#pPlanter)', stroke: C.line, width: 0.8 }));
  // 剖切面填充（用斜线标识建筑范围以外）
  // 楼层标注
  out.push(txt(px(-7.7), py(4.32), '茶室', { size: 10, fill: C.muted, anchor: 'middle' }));
  out.push(txt(px(-7.7), py(0.5), '木地板', { size: 9, fill: C.muted, anchor: 'middle' }));
  out.push(txt(px(7.5), py(4.32), '展售', { size: 10, fill: C.muted, anchor: 'middle' }));
  out.push(txt(px(7.5), py(0.5), '木地板', { size: 9, fill: C.muted, anchor: 'middle' }));
  out.push(txt(px(1), py(1.65), '庭院 +0.900', { size: 9, fill: C.muted, anchor: 'middle' }));

  // 标高符号
  const levelMark = (x, y, label) => {
    out.push(`<path d="M${px(x)} ${py(y)} L${px(x) - 9} ${py(y) - 7} L${px(x) + 9} ${py(y) - 7} Z" fill="${C.ink}"/>`);
    out.push(txt(px(x) + 14, py(y) - 2, label, { size: 9, fill: C.ink }));
  };
  levelMark(-12.3, 0.9, '+0.900 室内');
  levelMark(-12.3, 4.4, '+4.400 檐口');
  levelMark(-12.3, 6.2, '+6.200 屋脊');
  levelMark(9.0, 0, '±0.000 室外');
  levelMark(-3.6, 4.2, '+4.200 吊顶');

  // 竖向尺寸
  out.push(ln(px(13.8), py(0.9), px(13.8), py(6.2), { stroke: C.ink, width: 0.8 }));
  for (const y of [0.9, 4.4, 6.2]) out.push(ln(px(13.8) - 5, py(y), px(13.8) + 5, py(y), { stroke: C.ink, width: 0.9 }));
  out.push(ln(px(13.2), py(0.9), px(13.8), py(0.9), { stroke: C.muted, width: 0.5 }));
  out.push(ln(px(13.2), py(4.4), px(13.8), py(4.4), { stroke: C.muted, width: 0.5 }));
  out.push(ln(px(13.2), py(6.2), px(13.8), py(6.2), { stroke: C.muted, width: 0.5 }));
  out.push(txt(px(13.8) + 8, py(2.65), '3 500', { size: 9, fill: C.ink, rotate: -90 }));
  out.push(txt(px(13.8) + 8, py(5.3), '1 800', { size: 9, fill: C.ink, rotate: -90 }));

  // 水平尺寸
  const dimY = 780;
  for (const [x1, x2, label] of [[-11, -2, '9 000'], [-2, 4, '6 000'], [4, 11, '7 000']]) {
    out.push(ln(px(x1), py(0.86) + 14, px(x1), dimY, { stroke: C.muted, width: 0.5 }));
    out.push(ln(px(x2), py(0.86) + 14, px(x2), dimY, { stroke: C.muted, width: 0.5 }));
    out.push(ln(px(x1), dimY, px(x2), dimY, { stroke: C.ink, width: 0.8 }));
    out.push(ln(px(x1), dimY - 4, px(x1), dimY + 4, { stroke: C.ink, width: 0.9 }));
    out.push(ln(px(x2), dimY - 4, px(x2), dimY + 4, { stroke: C.ink, width: 0.9 }));
    out.push(txt(px((x1 + x2) / 2), dimY - 7, label, { size: 10, anchor: 'middle', fill: C.ink }));
  }
  out.push(ln(px(-11), dimY + 24, px(11), dimY + 24, { stroke: C.ink, width: 0.8 }));
  for (const x of [-11, 11]) out.push(ln(px(x), dimY + 20, px(x), dimY + 28, { stroke: C.ink, width: 0.9 }));
  out.push(txt(px(0), dimY + 42, '22 000', { size: 10, anchor: 'middle', fill: C.ink, weight: 600 }));

  // 图例与说明
  const lx = 1190;
  let ly = 112;
  out.push(legendHeader(lx, ly, '图例', 'LEGEND'));
  ly += 32;
  for (const [label, fill] of [
    ['剖切墙体', C.cutWall], ['钛锌屋面', 'url(#pRoof)'], ['木吊顶', '#cfa878'],
    ['夯土 / 花池', 'url(#pEarth)'], ['种植土', '#7d7a6d'], ['青石', '#9d9a8d'], ['水镜', 'url(#pWater)'], ['古樟（示意）', 'url(#pFoliage)'],
  ]) {
    out.push(rect(lx, ly, 20, 12, { fill, stroke: C.line, width: 0.7 }));
    out.push(txt(lx + 28, ly + 10, label, { size: 9.5, fill: C.ink }));
    ly += 23;
  }
  out.push(txt(lx, 560, '构造说明', { size: 11, weight: 600, spacing: 1.5 }));
  const notes = [
    '1. 两翼檐口 +4.400，屋脊 +6.200，室内吊顶 +4.200。',
    '2. 屋面为深灰钛锌板双坡，出檐 0.6m；南端山墙为抹灰面。',
    '3. 庭院与室内同标高 +0.900；月拱门、坡道与庭院无台阶。',
    '4. 古樟树池 1.5×1.5m，树池兼作坐凳；水镜 1.0×2.0m。',
    '5. 树冠为示意，参考实现以程序化低模表达；不纳入结构计算。',
  ];
  notes.forEach((n, i) => out.push(txt(lx, 584 + i * 18, n, { size: 8.7, fill: C.muted })));
  out.push(scaleBar(1190, 738, S, 4));
  out.push(txt(1190, 770, 'A–A 剖面 · 向北看 · 原创设计题面素材', { size: 8.5, fill: C.muted }));

  const svg = sheet({
    width: W, height: H, title: 'A–A 剖面图', en: 'SECTION A–A', sheetNo: 'XSC-A-03', scale: '1:50',
    content: out.join('\n  '),
  });
  await writeFile(`${OUT}02-section-a-a.svg`, svg, 'utf8');
}

/* ————————————————————————————————————————————————
 * 04 材料与色彩导则
 * ———————————————————————————————————————————————— */
{
  const W = 1400;
  const H = 920;
  const out = [];
  out.push(txt(90, 60, '溪山访客中心 · 材料与色彩导则', { size: 27, family: 'serif', weight: 600, spacing: 3 }));
  out.push(txt(92, 84, 'MATERIAL & COLOUR PALETTE — DESIGN INPUT', { size: 10, fill: C.muted, spacing: 2.2 }));
  out.push(txt(92, 112, '所有材料以程序化方式表达；下表给出设计意图与色彩倾向，不要求逐像素复刻。', { size: 11, fill: C.muted }));

  const cards = [
    { name: '夯土', en: 'Rammed earth', color: C.earth, fill: 'url(#pEarth)', note: '入口照壁、树池与花池；水平夯层清晰，颜色从暖赭到浅土。' },
    { name: '石灰抹灰', en: 'Lime plaster', color: C.plaster, fill: C.plaster, note: '外墙与室内墙面；暖白、哑光，允许轻微色差与雨痕。' },
    { name: '深灰钛锌板', en: 'Zinc', color: C.zinc, fill: 'url(#pRoof)', note: '双坡屋面与北侧种植屋面收边；立边咬合，低反射。' },
    { name: '白橡木', en: 'Oak', color: C.oak, fill: C.oak, note: '檐底、吊顶、门窗框与固定家具；木纹方向一致、不油亮。' },
    { name: '本地青石', en: 'Stone', color: C.stone, fill: 'url(#pStone)', note: '台地、庭院铺地与水池压顶；大块、错缝、哑光。' },
    { name: '透明 / 磨砂玻璃', en: 'Glass', color: C.glazing, fill: C.glazing, note: '外窗、入口固定扇与门；透明为主，卫生间高窗磨砂。' },
    { name: '植被', en: 'Planting', color: '#7f9367', fill: 'url(#pFoliage)', note: '古樟、场地乔木、观赏草与低矮灌木；季相以常绿为主。' },
    { name: '水', en: 'Water', color: '#3b6a68', fill: 'url(#pWater)', note: '庭院水镜；浅色水面、细波纹，可反射天光与檐口。' },
  ];
  const cardW = 294;
  const cardH = 210;
  const gap = 24;
  cards.forEach((card, i) => {
    const col = i % 4;
    const row = Math.floor(i / 4);
    const x = 90 + col * (cardW + gap);
    const y = 150 + row * (cardH + gap);
    out.push(rect(x, y, cardW, cardH, { fill: '#f7f4ec', stroke: C.line, width: 0.9, rx: 3 }));
    out.push(rect(x + 16, y + 16, cardW - 32, 86, { fill: card.fill, stroke: C.line, width: 0.7, rx: 2 }));
    out.push(txt(x + 16, y + 124, card.name, { size: 17, family: 'serif', weight: 600, spacing: 1 }));
    out.push(txt(x + 16 + (card.name.length + 2) * 13, y + 124, card.en.toUpperCase(), { size: 8.5, fill: C.muted, spacing: 1.4 }));
    out.push(txt(x + 16, y + 144, card.color, { size: 9, fill: C.muted, spacing: 1 }));
    // 自动折行
    const chars = [...card.note];
    let line = '';
    let lineY = y + 166;
    for (const ch of chars) {
      line += ch;
      if (line.length >= 17) {
        out.push(txt(x + 16, lineY, line, { size: 9, fill: C.muted }));
        line = '';
        lineY += 16;
      }
    }
    if (line) out.push(txt(x + 16, lineY, line, { size: 9, fill: C.muted }));
  });

  out.push(rect(90, 700, 1220, 1, { fill: C.line, opacity: 0.45 }));
  out.push(txt(90, 736, '表达要求', { size: 14, weight: 600, spacing: 2 }));
  const guide = [
    '光影：默认 10:30 的南向日光，长阴影、冷暖对比清晰；室内用暖色点光补足，不出现纯黑死角。',
    '比例：低模允许，但门高 / 墙高 / 屋顶坡度 / 洞口宽度要能读出建筑尺度；家具服务于空间，不喧宾夺主。',
    '克制：同一画面主色不超过三种；木、土、石、金属、玻璃各自有清楚的触感，避免整屏高饱和橙色。',
    '来源：全部几何、贴图与文字由本题原创生成，不加载外部模型 / 图片 / 字体；可安全用于 AI 训练与评测。',
  ];
  guide.forEach((g, i) => out.push(txt(90, 766 + i * 24, g, { size: 11, fill: C.muted })));
  out.push(txt(90, 878, '素材授权：CC BY 4.0（文本、图纸、材质板）；参考实现代码：MIT；允许改写与 AI 训练 / 评测。', { size: 10, fill: C.ink }));
  out.push(txt(1230, 878, 'PALETTE / 2026.06', { size: 9, fill: C.muted, spacing: 1.5, anchor: 'end' }));

  const svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">
  <defs>
    <pattern id="pEarth" width="12" height="12" patternUnits="userSpaceOnUse">
      <rect width="12" height="12" fill="${C.earth}"/>
      <path d="M0 3h12M0 8h12M0 11h12" stroke="#8f6644" stroke-width="0.8" opacity="0.45"/>
    </pattern>
    <pattern id="pRoof" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
      <rect width="10" height="10" fill="${C.zinc}"/>
      <path d="M0 5h10" stroke="#687276" stroke-width="0.8" opacity="0.55"/>
    </pattern>
    <pattern id="pStone" width="12" height="12" patternUnits="userSpaceOnUse">
      <rect width="12" height="12" fill="#d6d1c4"/>
      <path d="M0 6h12M6 0v6M2 6v6M9 6v6" stroke="#a6a092" stroke-width="0.8" opacity="0.75"/>
    </pattern>
    <pattern id="pFoliage" width="14" height="14" patternUnits="userSpaceOnUse">
      <rect width="14" height="14" fill="${C.tree}"/>
      <circle cx="3" cy="4" r="2" fill="#b6c8a3" opacity="0.7"/>
      <circle cx="10" cy="9" r="2.8" fill="#c5d4b4" opacity="0.7"/>
    </pattern>
    <pattern id="pWater" width="14" height="14" patternUnits="userSpaceOnUse">
      <rect width="14" height="14" fill="${C.water}"/>
      <path d="M0 4q3.5-3 7 0t7 0M0 10q3.5-3 7 0t7 0" fill="none" stroke="#7fa9ad" stroke-width="0.9" opacity="0.7"/>
    </pattern>
  </defs>
  <rect width="${W}" height="${H}" fill="${C.paper}"/>
  ${out.join('\n  ')}
</svg>`;
  await writeFile(`${OUT}03-material-palette.svg`, svg, 'utf8');
}

/* 设计数据表：供解题者读取，不包含参考实现代码 */
const designData = {
  project: PROJECT,
  note: '尺度依次为：xMin, xMax, zMin, zMax；高度单位为米；标高为绝对标高。',
  units: 'm',
  levels: LEVELS,
  site: SITE,
  building: BUILDING,
  rooms: ROOMS,
  walls: WALLS,
  gate: GATE,
  tree: TREE,
  pool: POOL,
  paths: PATH,
  terracesPlanters: TERRACE_PLANTERS,
  ramp: RAMP,
  accessChecks: ACCESS_CHECKS,
  labels: LABELS,
  tour: TOUR,
  lighting: LIGHTING,
  siteTrees: SITE_TREES,
};
await writeFile(`${INPUT}design-data.json`, JSON.stringify(designData, null, 2), 'utf8');

console.log('drawings written to', OUT);
console.log('design data written to', `${INPUT}design-data.json`);
