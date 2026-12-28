import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  BUILDING,
  ROOMS,
  WALLS,
  PATH,
  TREE,
  POOL,
  SITE,
  SITE_TREES,
  GATE,
  RAMP,
  LEVELS,
  ACCESS_CHECKS,
  LABELS,
  TOUR,
  LIGHTING,
  ARCHIVE_SHELF,
  VERIFY,
} from '../src/data.js';

const near = (a, b, eps = 1e-6) => Math.abs(a - b) <= eps;
const intersects = (a, b) => a.xMin < b.xMax && a.xMax > b.xMin && a.zMin < b.zMax && a.zMax > b.zMin;

test('建筑包络、庭院和面积自洽', () => {
  const e = BUILDING.envelope;
  const c = BUILDING.courtyard;
  assert.equal(e.xMax - e.xMin, 22);
  assert.equal(e.zMax - e.zMin, 12);
  assert.equal((e.xMax - e.xMin) * (e.zMax - e.zMin), 264);
  assert.equal(c.xMax - c.xMin, 6);
  assert.equal(c.zMax - c.zMin, 7);
  assert.equal(c.area, 42);
  assert.equal(BUILDING.grossFloorArea, 222);
});

test('房间面积与房间边界一致，总和为 222㎡', () => {
  let sum = 0;
  for (const room of ROOMS) {
    const area = (room.xMax - room.xMin) * (room.zMax - room.zMin);
    assert.ok(near(area, room.area), `${room.id} 面积不符: ${area} vs ${room.area}`);
    sum += room.area;
    assert.ok(room.xMin >= BUILDING.envelope.xMin && room.xMax <= BUILDING.envelope.xMax, `${room.id} x 越界`);
    assert.ok(room.zMin >= BUILDING.envelope.zMin && room.zMax <= BUILDING.envelope.zMax, `${room.id} z 越界`);
    assert.ok(!intersects(room, BUILDING.courtyard), `${room.id} 与庭院重叠`);
  }
  assert.ok(near(sum, 222, 1e-9), `房间面积合计 ${sum}`);
});

test('公共房间全部在首层，且没有缺项', () => {
  const required = ['lobby', 'gallery', 'tea', 'workshop', 'shop', 'wc'];
  for (const id of required) {
    const room = ROOMS.find((r) => r.id === id);
    assert.ok(room, `缺少房间 ${id}`);
    assert.equal(room.public, true, `${id} 应为公共房间`);
  }
  const wc = ROOMS.find((r) => r.id === 'wc');
  assert.equal(wc.area, 10);
  assert.ok((wc.xMax - wc.xMin) >= 1.5 + 0.24 && (wc.zMax - wc.zMin) >= 1.5 + 0.24, '卫生间轴线净尺寸应容纳 1.5m 回转圆（洁具净空不在本断言内）');
});

test('墙洞都落在墙内，洞高不超过墙高，且同墙不重叠', () => {
  for (const wall of WALLS) {
    const lo = wall.from;
    const hi = wall.to;
    assert.ok(hi > lo, `${wall.id} 长度无效`);
    assert.ok(wall.height > 0, `${wall.id} 高度无效`);
    const spans = [];
    for (const op of wall.openings) {
      assert.ok(op.a >= lo - 1e-9 && op.b <= hi + 1e-9, `${wall.id} 洞口 ${op.a}-${op.b} 越界`);
      assert.ok(op.b > op.a, `${wall.id} 洞口宽度无效`);
      assert.ok(op.head > (op.sill || 0), `${wall.id} 洞口高度无效`);
      assert.ok(op.head <= wall.height + 1e-9, `${wall.id} 洞口高过墙`);
      spans.push([op.a, op.b, op.kind]);
    }
    spans.sort((x, y) => x[0] - y[0]);
    for (let i = 1; i < spans.length; i++) {
      assert.ok(spans[i][0] >= spans[i - 1][1] - 1e-9, `${wall.id} 洞口重叠: ${spans[i - 1]} / ${spans[i]}`);
    }
  }
});

test('关键净宽与数据表一致', () => {
  const entry = WALLS.find((w) => w.id === 'courtyard-north').openings.find((o) => o.kind === 'entry');
  assert.ok(entry, '缺少主入口');
  assert.equal(entry.b - entry.a, 4.8);
  assert.equal(ACCESS_CHECKS.entranceClearWidth, 2.4);
  assert.equal((entry.b - entry.a - ACCESS_CHECKS.entranceClearWidth) / 2, 1.2);

  const expected = {
    'courtyard-west': 'galleryDoorClearWidth',
    'courtyard-east': 'workshopDoorClearWidth',
    'lobby-west': 'wcDoorClearWidth',
  };
  assert.equal(ACCESS_CHECKS.galleryDoorClearWidth, 1.5);
  assert.equal(ACCESS_CHECKS.teaDoorClearWidth, 1.6);
  assert.equal(ACCESS_CHECKS.workshopDoorClearWidth, 1.4);
  assert.equal(ACCESS_CHECKS.shopDoorClearWidth, 1.6);
  assert.equal(ACCESS_CHECKS.wcDoorClearWidth, 1.0);

  const gallery = WALLS.find((w) => w.id === 'courtyard-west').openings.find((o) => o.kind === 'doorOpen' && near(o.b - o.a, 1.5));
  assert.ok(gallery, '展厅门净宽 1.5m 缺失');
  const tea = WALLS.find((w) => w.id === 'courtyard-west').openings.find((o) => near(o.b - o.a, 1.6));
  assert.ok(tea, '茶室门净宽 1.6m 缺失');
  const workshop = WALLS.find((w) => w.id === 'courtyard-east').openings.find((o) => near(o.b - o.a, 1.4));
  assert.ok(workshop, '工坊门净宽 1.4m 缺失');
  const shop = WALLS.find((w) => w.id === 'courtyard-east').openings.find((o) => near(o.b - o.a, 1.6));
  assert.ok(shop, '展售门净宽 1.6m 缺失');
  const wcDoor = WALLS.find((w) => w.id === 'lobby-west').openings.find((o) => o.kind === 'doorOpen');
  assert.ok(wcDoor, '无障碍卫生间门缺失');
  assert.equal(wcDoor.b - wcDoor.a, 1.0);
  assert.equal(expected['lobby-west'], 'wcDoorClearWidth');

  const archiveWall = WALLS.find((w) => w.id === 'archive-wc');
  assert.ok(archiveWall, '缺少档案室-卫生间隔墙');
  const archiveSideFace = archiveWall.at - archiveWall.thickness / 2;
  const shelfEastFace = ARCHIVE_SHELF.backCenterX + ARCHIVE_SHELF.shelfCenterOffset + ARCHIVE_SHELF.shelfWidth / 2;
  const bookEastFace = ARCHIVE_SHELF.backCenterX + ARCHIVE_SHELF.bookCenterOffset + ARCHIVE_SHELF.bookWidth / 2;
  const backEastFace = ARCHIVE_SHELF.backCenterX + ARCHIVE_SHELF.backThickness / 2;
  const backWestFace = ARCHIVE_SHELF.backCenterX - ARCHIVE_SHELF.backThickness / 2;
  assert.ok(shelfEastFace <= archiveSideFace - 0.02, `书架应整体退入档案室（东侧面 ${shelfEastFace}，墙内面 ${archiveSideFace}）`);
  assert.ok(bookEastFace < archiveSideFace, `书籍不应进入 archive-wc 墙（东侧面 ${bookEastFace}）`);
  assert.ok(backEastFace <= archiveSideFace - 0.02, `背板与墙之间应留灰缝（背板东面 ${backEastFace}）`);
  assert.ok(ARCHIVE_SHELF.shelfCenterOffset < 0 && ARCHIVE_SHELF.bookCenterOffset < 0, '层板/书应向西（档案室）展开');
  assert.ok(bookEastFace <= backWestFace, '书块不得穿出背板（应在背板以西）');
});

test('门洞与坡道满足无障碍设定', () => {
  assert.equal(ACCESS_CHECKS.rampClearWidth, 2.4);
  assert.ok(near(ACCESS_CHECKS.rampGrade, 1 / 12));
  assert.ok(near(RAMP.rise / RAMP.run, 1 / 12));
  assert.equal(RAMP.xMax - RAMP.xMin - 2 * RAMP.kerb, RAMP.clearWidth);
  assert.equal(RAMP.clearWidth, 2.4);
  assert.equal(RAMP.zTop, SITE.terrace.zMax);
  assert.ok(near(RAMP.rise, SITE.terrace.top - LEVELS.site));
  for (const key of ['entranceClearWidth', 'galleryDoorClearWidth', 'teaDoorClearWidth', 'workshopDoorClearWidth', 'shopDoorClearWidth', 'wcDoorClearWidth']) {
    assert.ok(ACCESS_CHECKS[key] >= 0.9, `${key} 小于 0.9m`);
  }
  assert.equal(ACCESS_CHECKS.wcTurningCircleDiameter, 1.5);
});

test('月拱门、檐口、屋脊和剖切高度自洽', () => {
  assert.equal(GATE.wall.xMax - GATE.wall.xMin, 6);
  assert.equal(GATE.arch.width, 3.4);
  assert.equal(GATE.wall.height, 4.1);
  assert.ok(near(GATE.arch.spring + GATE.arch.rise, 3.9));
  assert.ok(GATE.arch.spring + GATE.arch.rise < GATE.wall.height, '拱顶必须低于照壁顶');
  assert.ok(near(LEVELS.eave - LEVELS.floor, 3.5));
  assert.ok(near(LEVELS.ridge - LEVELS.eave, 1.8));
  assert.ok(near(LEVELS.gateTop - LEVELS.floor, 4.1));
  assert.ok(near(LIGHTING.sectionCutHeight, 1.35));
  assert.equal(LEVELS.eave, 4.4);
  assert.equal(LEVELS.ridge, 6.2);
  assert.ok(LIGHTING.sectionCutHeight < 3.5, '剖切高度应低于墙高');
});

test('场地树、树池、水池与步道不相互侵占主要通行带', () => {
  assert.ok(TREE.planter.xMin >= BUILDING.courtyard.xMin && TREE.planter.xMax <= BUILDING.courtyard.xMax);
  assert.ok(TREE.planter.zMin >= BUILDING.courtyard.zMin && TREE.planter.zMax <= BUILDING.courtyard.zMax);
  assert.ok(POOL.xMin >= BUILDING.courtyard.xMin && POOL.xMax <= BUILDING.courtyard.xMax);
  assert.ok(POOL.zMin >= BUILDING.courtyard.zMin && POOL.zMax <= BUILDING.courtyard.zMax);
  assert.ok(!intersects(TREE.planter, POOL), '树池不应压住水镜');
  for (const [name, p] of Object.entries(PATH)) {
    assert.ok(p.xMin >= BUILDING.courtyard.xMin && p.xMax <= BUILDING.courtyard.xMax, `${name} 越出庭院`);
    assert.ok(p.zMin >= BUILDING.courtyard.zMin && p.zMax <= BUILDING.courtyard.zMax, `${name} 越出庭院`);
    assert.ok(!intersects(p, TREE.planter), `${name} 步道压住树池`);
    assert.ok(!intersects(p, POOL), `${name} 步道压住水镜`);
  }
  // 茶室门前留出至少 1.2m 宽的净通行带：树池南缘到茶室门北侧门垛。
  const teaDoor = WALLS.find((w) => w.id === 'courtyard-west').openings.filter((o) => o.kind === 'doorOpen').sort((a, b) => b.b - a.b)[0];
  const gap = teaDoor.b - TREE.planter.zMax;
  assert.ok(gap >= 1.2, `茶室门前树池净距仅 ${gap.toFixed(2)}m`);
  for (const tree of SITE_TREES) {
    assert.ok(!(tree.x > SITE.terrace.xMin - 1 && tree.x < SITE.terrace.xMax + 1 && tree.z > SITE.terrace.zMin - 1 && tree.z < SITE.terrace.zMax + 1), `场地树 ${tree.seed} 侵入台地`);
  }
  assert.ok(SITE_TREES.length >= 8, '场地乔木应至少 8 株（不含庭院古樟）');
});

test('图纸标注、导览和题面核验值完整', () => {
  assert.equal(LABELS.length, 8);
  assert.equal(new Set(LABELS.map((l) => l.id)).size, 8);
  assert.equal(TOUR.shots.length, 8);
  assert.equal(TOUR.total, 90);
  const sum = TOUR.shots.reduce((s, shot) => s + shot.duration, 0);
  assert.equal(sum, 90);
  for (const shot of TOUR.shots) {
    assert.equal(shot.from.length, 3);
    assert.equal(shot.to.length, 3);
    assert.equal(shot.targetFrom.length, 3);
    assert.equal(shot.targetTo.length, 3);
    assert.ok(shot.duration > 0);
    assert.ok(shot.title && shot.caption);
  }
  assert.equal(VERIFY.expected.envelope[0], 22);
  assert.equal(VERIFY.expected.envelope[1], 12);
  assert.equal(VERIFY.expected.grossFloorArea, 222);
  assert.equal(VERIFY.expected.gateClearWidth, GATE.arch.width);
  assert.equal(VERIFY.expected.rampClearWidth, RAMP.clearWidth);
  assert.equal(VERIFY.expected.rampRun, RAMP.run);
  assert.equal(VERIFY.expected.rampRise, RAMP.rise);
  assert.equal(VERIFY.expected.entranceWidth, ACCESS_CHECKS.entranceClearWidth);
});
