/**
 * 溪山访客中心 — 原创题面数据源（单位：米；坐标：x 东、z 南、y 上）
 * 这份数据同时驱动参考实现场景、图纸生成脚本和自动化核验。
 * 所有尺寸均为本题原创设定，不对应任何真实项目。
 */

export const PROJECT = {
  id: 'xishan-visitor-centre',
  title: '溪山访客中心',
  subtitle: '山地茶园边的社区访客中心 · 建筑漫游',
  author: 'ClawHunt 原创题面组',
  license: 'CC BY 4.0（文本、图纸）；MIT（代码）',
  units: 'm',
  coordinateNote: 'x 向东，z 向南，y 向上；场地南侧为到达面，北侧为茶山。',
};

export const LEVELS = {
  site: 0,
  floor: 0.9,
  eave: 4.4,              // 檐口完成面 = floor + 3.5
  ridge: 6.2,             // 屋脊完成面 = floor + 5.3
  ceiling: 4.2,           // 侧翼平吊顶底面 = floor + 3.3
  northBarRoof: 4.4,      // 北侧通长体量屋面完成面
  gateTop: 5.0,           // 入口照壁墙顶 = floor + 4.1
};

export const SITE = {
  bounds: { xMin: -18, xMax: 18, zMin: -18, zMax: 24 },
  terrace: { xMin: -13, xMax: 13, zMin: -8, zMax: 8, top: 0.9 },
  ramp: {
    xMin: -0.5,
    xMax: 2.5,
    zBottom: 18.8,
    zTop: 8.0,
    width: 3.0,
    clearWidth: 2.4,
    kerb: 0.3,
    rise: 0.9,
    run: 10.8,
    grade: '1:12',
  },
  controls: {
    eyeHeight: 1.62,
    playerRadius: 0.26,
    walkSpeed: 2.5,
    runSpeed: 4.0,
    start: { x: 1.0, z: 20.6, yaw: 0 },
  },
};

/** 建筑占地 22×12，庭院 6×7，建筑面积（轴线）222㎡。 */
export const BUILDING = {
  envelope: { xMin: -11, xMax: 11, zMin: -6, zMax: 6 },
  courtyard: { xMin: -2, xMax: 4, zMin: -1, zMax: 6, area: 42 },
  grossFloorArea: 222,
  wallHeight: 3.5,
  exteriorWallThickness: 0.36,
  interiorWallThickness: 0.24,
  roofOverhang: 0.6,
};

export const SITE_TREES = [
  { x: -14.6, z: 11.2, scale: 1.2, seed: 101 },
  { x: -15.8, z: 2.4, scale: 1.05, seed: 102 },
  { x: -14.6, z: -10.6, scale: 1.3, seed: 103 },
  { x: -8.6, z: -12.0, scale: 1.15, seed: 104 },
  { x: 15.7, z: 3.2, scale: 1.05, seed: 105 },
  { x: 14.4, z: -10.4, scale: 1.25, seed: 106 },
  { x: 8.4, z: -12.8, scale: 1.1, seed: 107 },
  { x: -10.4, z: 17.6, scale: 0.98, seed: 108 },
  { x: 11.6, z: 18.1, scale: 1.0, seed: 109 },
  { x: -15.0, z: 17.0, scale: 0.9, seed: 110 },
];

export const GATE = {
  wall: { xMin: -2, xMax: 4, z: 6, thickness: 0.35, height: 4.1 },
  arch: { xCenter: 1.0, width: 3.4, spring: 2.2, rise: 1.7 },
  clearWidth: 3.4,
  clearHeightSpring: 2.2,
  clearHeightApex: 3.9,
};

export const TREE = {
  center: { x: -1.1, z: 2.9 },
  planter: { xMin: -1.85, xMax: -0.35, zMin: 2.15, zMax: 3.65, height: 0.35 },
  trunkRadius: 0.32,
};

export const POOL = {
  xMin: 2.5,
  xMax: 3.5,
  zMin: 1.8,
  zMax: 3.8,
  kerb: 0.1,
  waterY: 0.884,
};

/** 台地边缘花池（同时是安全边界）；南侧留出 3m 宽的坡道入口。 */
export const TERRACE_PLANTERS = [
  { xMin: -13, xMax: 13, zMin: -8, zMax: -7.15 },
  { xMin: -13, xMax: -12.15, zMin: -7.15, zMax: 7.15 },
  { xMin: 12.15, xMax: 13, zMin: -7.15, zMax: 7.15 },
  { xMin: -13, xMax: -0.5, zMin: 7.15, zMax: 8 },
  { xMin: 2.5, xMax: 13, zMin: 7.15, zMax: 8 },
];

export const PATH = {
  spine: { xMin: 0, xMax: 2, zMin: -1, zMax: 6 },
  gallery: { xMin: -2, xMax: 0, zMin: 0.35, zMax: 1.35 },
  tea: { xMin: -2, xMax: 0, zMin: 3.8, zMax: 4.8 },
  workshop: { xMin: 2, xMax: 4, zMin: 0.05, zMax: 1.05 },
  shop: { xMin: 2, xMax: 4, zMin: 4.55, zMax: 5.55 },
};

/** 房间：用于面积核对、地面材质、图例和导览文案。 */
export const ROOMS = [
  { id: 'lobby', name: '接待厅', en: 'Lobby', xMin: -2, xMax: 4, zMin: -6, zMax: -1, area: 30, finish: 'terrazzo', public: true },
  { id: 'gallery', name: '主题展厅', en: 'Gallery', xMin: -11, xMax: -2, zMin: -1, zMax: 2, area: 27, finish: 'concrete', public: true },
  { id: 'tea', name: '茶室', en: 'Tea room', xMin: -11, xMax: -2, zMin: 2, zMax: 6, area: 36, finish: 'oak', public: true },
  { id: 'workshop', name: '手作工坊', en: 'Workshop', xMin: 4, xMax: 11, zMin: -1, zMax: 2, area: 21, finish: 'concrete', public: true },
  { id: 'shop', name: '展售', en: 'Shop', xMin: 4, xMax: 11, zMin: 2, zMax: 6, area: 28, finish: 'oak', public: true },
  { id: 'archive', name: '档案室', en: 'Archive', xMin: -11, xMax: -6, zMin: -6, zMax: -1, area: 25, finish: 'concrete', public: false },
  { id: 'wc', name: '无障碍卫生间', en: 'Accessible WC', xMin: -6, xMax: -2, zMin: -6, zMax: -3.5, area: 10, finish: 'tile', public: true },
  { id: 'plant', name: '设备间', en: 'Plant', xMin: -6, xMax: -2, zMin: -3.5, zMax: -1, area: 10, finish: 'concrete', public: false },
  { id: 'pantry', name: '备餐间', en: 'Pantry', xMin: 4, xMax: 7.5, zMin: -6, zMax: -1, area: 17.5, finish: 'concrete', public: false },
  { id: 'office', name: '管理用房', en: 'Office', xMin: 7.5, xMax: 11, zMin: -6, zMax: -1, area: 17.5, finish: 'concrete', public: false },
];

/**
 * 墙体数据。axis='x' 表示墙沿 x 方向、固定在 z=at；axis='z' 表示沿 z、固定在 x=at。
 * openings 的 a/b 为绝对坐标（x 或 z），sill/head 为高出楼面（0.9m）的高度。
 * kind: doorOpen（净口）、window（窗）、entry（4.8m 玻璃入口，中间 2.4m 净口）、
 *       portal（无门宽洞）、closedDoor（不切墙，只画门扇）。
 */
export const WALLS = [
  // ——— 北立面 z=-6 ———
  {
    id: 'north-facade', axis: 'x', at: -6, from: -11, to: 11, thickness: 0.36, height: 3.5, exterior: true,
    openings: [
      { a: -10.2, b: -7.8, sill: 1.0, head: 2.8, kind: 'window' },
      { a: -5.2, b: -4.2, sill: 1.9, head: 2.6, kind: 'window', frosted: true },
      { a: -0.9, b: 2.9, sill: 0.9, head: 3.0, kind: 'window' },
      { a: 5.2, b: 6.6, sill: 1.4, head: 2.4, kind: 'window' },
      { a: 8.0, b: 10.2, sill: 0.9, head: 2.8, kind: 'window' },
    ],
  },
  // ——— 南立面 z=6（两翼） ———
  {
    id: 'south-west', axis: 'x', at: 6, from: -11, to: -2, thickness: 0.36, height: 3.5, exterior: true,
    openings: [
      { a: -10.6, b: -8.2, sill: 0.9, head: 2.9, kind: 'window' },
      { a: -7.2, b: -6.0, sill: 0, head: 2.4, kind: 'doorOpen' },
    ],
  },
  {
    id: 'south-east', axis: 'x', at: 6, from: 4, to: 11, thickness: 0.36, height: 3.5, exterior: true,
    openings: [
      { a: 5.8, b: 9.2, sill: 0.9, head: 2.9, kind: 'window' },
    ],
  },
  // ——— 西立面 / 东立面 ———
  {
    id: 'west-facade', axis: 'z', at: -11, from: -6, to: 6, thickness: 0.36, height: 3.5, exterior: true,
    openings: [
      { a: -5.2, b: -3.6, sill: 1.0, head: 2.8, kind: 'window' },
      { a: -0.6, b: 1.6, sill: 0.9, head: 3.0, kind: 'window' },
      { a: 2.8, b: 5.4, sill: 0.7, head: 3.1, kind: 'window' },
    ],
  },
  {
    id: 'east-facade', axis: 'z', at: 11, from: -6, to: 6, thickness: 0.36, height: 3.5, exterior: true,
    openings: [
      { a: -5.2, b: -3.8, sill: 0.9, head: 2.8, kind: 'window' },
      { a: -0.7, b: 1.5, sill: 0.9, head: 3.0, kind: 'window' },
      { a: 2.7, b: 5.3, sill: 0.9, head: 3.0, kind: 'window' },
    ],
  },
  // ——— 庭院界面 ———
  {
    id: 'courtyard-west', axis: 'z', at: -2, from: -1, to: 6, thickness: 0.3, height: 3.5, exterior: false,
    openings: [
      { a: 0.4, b: 1.9, sill: 0, head: 2.4, kind: 'doorOpen' },
      { a: 3.4, b: 5.0, sill: 0, head: 2.4, kind: 'doorOpen' },
    ],
  },
  {
    id: 'courtyard-east', axis: 'z', at: 4, from: -1, to: 6, thickness: 0.3, height: 3.5, exterior: false,
    openings: [
      { a: 0.0, b: 1.4, sill: 0, head: 2.4, kind: 'doorOpen' },
      { a: 4.1, b: 5.7, sill: 0, head: 2.4, kind: 'doorOpen' },
    ],
  },
  {
    id: 'courtyard-north', axis: 'x', at: -1, from: -2, to: 4, thickness: 0.3, height: 3.5, exterior: false,
    openings: [
      { a: -1.4, b: 3.4, sill: 0, head: 2.7, kind: 'entry' },
    ],
  },
  // ——— 北侧体量内的隔墙 ———
  {
    id: 'north-support-west', axis: 'x', at: -1, from: -11, to: -2, thickness: 0.24, height: 3.5, exterior: false,
    openings: [
      { a: -8.9, b: -7.9, sill: 0, head: 2.2, kind: 'closedDoor' },
      { a: -4.4, b: -3.4, sill: 0, head: 2.2, kind: 'closedDoor' },
    ],
  },
  {
    id: 'north-support-east', axis: 'x', at: -1, from: 4, to: 11, thickness: 0.24, height: 3.5, exterior: false,
    openings: [
      { a: 5.2, b: 6.2, sill: 0, head: 2.2, kind: 'closedDoor' },
      { a: 8.8, b: 9.8, sill: 0, head: 2.2, kind: 'closedDoor' },
    ],
  },
  {
    id: 'lobby-west', axis: 'z', at: -2, from: -6, to: -1, thickness: 0.24, height: 3.5, exterior: false,
    openings: [
      { a: -5.2, b: -4.2, sill: 0, head: 2.2, kind: 'doorOpen' },
      { a: -2.4, b: -1.4, sill: 0, head: 2.2, kind: 'closedDoor' },
    ],
  },
  {
    id: 'archive-wc', axis: 'z', at: -6, from: -6, to: -1, thickness: 0.24, height: 3.5, exterior: false, openings: [],
  },
  {
    id: 'wc-plant', axis: 'x', at: -3.5, from: -6, to: -2, thickness: 0.24, height: 3.5, exterior: false, openings: [],
  },
  {
    id: 'lobby-east', axis: 'z', at: 4, from: -6, to: -1, thickness: 0.24, height: 3.5, exterior: false, openings: [],
  },
  {
    id: 'pantry-office', axis: 'z', at: 7.5, from: -6, to: -1, thickness: 0.24, height: 3.5, exterior: false, openings: [],
  },
  // ——— 两翼的功能分隔 ———
  {
    id: 'gallery-tea', axis: 'x', at: 2, from: -11, to: -2, thickness: 0.24, height: 3.5, exterior: false,
    openings: [
      { a: -7.0, b: -3.4, sill: 0, head: 2.8, kind: 'portal' },
    ],
  },
  {
    id: 'workshop-shop', axis: 'x', at: 2, from: 4, to: 11, thickness: 0.24, height: 3.5, exterior: false,
    openings: [
      { a: 4.9, b: 9.1, sill: 0, head: 2.8, kind: 'portal' },
    ],
  },
];

export const RAMP = {
  ...SITE.ramp,
  // 两侧 0.3m 宽挡墙/栏杆占据净宽之外的余量。
  clearXMin: -0.2,
  clearXMax: 2.2,
};

export const ACCESS_CHECKS = {
  entranceClearWidth: 2.4,
  galleryDoorClearWidth: 1.5,
  teaDoorClearWidth: 1.6,
  workshopDoorClearWidth: 1.4,
  shopDoorClearWidth: 1.6,
  wcDoorClearWidth: 1.0,
  rampClearWidth: 2.4,
  rampGrade: 1 / 12,
  wcTurningCircleDiameter: 1.5,
};

export const ARCHIVE_SHELF = {
  // 档案室与卫生间之间是 archive-wc 墙（x=-6，厚 0.24 m，档案室侧内面 x=-6.12）。
  // 背板靠近墙（东面 -6.1425，留 0.0225 m 灰缝），层板和书向西（档案室）伸出；
  // 书架组整体位于档案室侧，东侧不进入墙体，也不与墙面共面产生 z-fighting。
  backCenterX: -6.16,
  backThickness: 0.035,
  shelfCenterOffset: -0.1975,
  shelfWidth: 0.36,
  bookCenterOffset: -0.19,
  bookWidth: 0.24,
};

export const LABELS = [
  { id: 'gate', text: '月拱门', sub: '净宽 3.4 m · 净高 3.9 m', pos: [1.7, 4.35, 6.1] },
  { id: 'courtyard', text: '古樟庭院', sub: '42 ㎡ · 树池坐凳', pos: [0.9, 2.0, 2.8] },
  { id: 'lobby', text: '接待厅', sub: '30 ㎡ · 3.3 m 净高', pos: [1.0, 2.2, -2.4] },
  { id: 'gallery', text: '主题展厅', sub: '27 ㎡ · 夯土展墙', pos: [-6.5, 2.4, 0.5] },
  { id: 'tea', text: '茶室', sub: '36 ㎡ · 朝南', pos: [-6.5, 2.4, 4.0] },
  { id: 'workshop', text: '手作工坊', sub: '21 ㎡', pos: [7.5, 2.4, 0.5] },
  { id: 'shop', text: '展售', sub: '28 ㎡', pos: [7.5, 2.4, 4.0] },
  { id: 'wc', text: '无障碍卫生间', sub: 'Ø1.5 m 回转 · 门净宽 1.0 m', pos: [-4.0, 2.2, -4.7] },
];

/**
 * 导览镜头。每段在两个机位之间缓慢推进；段间以 0.35s 黑场切换。
 * 总时长 90s。所有机位为相机位置与注视点。
 */
export const TOUR = {
  total: 90,
  shots: [
    {
      id: 'approach', duration: 12, title: '01 / 抵达', caption: '从南侧村道沿 1:12 坡道上行，夯土照壁与低檐先于人出现。',
      from: [6.5, 5.2, 23.0], to: [4.0, 3.6, 12.5], targetFrom: [1.0, 2.5, 8.0], targetTo: [1.0, 2.4, 6.5], fov: 52,
    },
    {
      id: 'gate', duration: 10, title: '02 / 月拱门', caption: '3.4 m 宽的月拱门把茶山框成一幅竖轴。门槛与庭院同高，不设台阶。',
      from: [1.3, 2.2, 11.0], to: [1.1, 2.2, 7.2], targetFrom: [1.0, 2.8, 4.5], targetTo: [1.0, 2.6, 2.2], fov: 55,
    },
    {
      id: 'tree', duration: 11, title: '03 / 古樟庭院', caption: '保留的香樟是全场的坐标原点；树池兼作坐凳，水镜把檐口与天光收进院子。',
      from: [3.2, 3.9, 5.5], to: [2.35, 3.45, 4.9], targetFrom: [-0.55, 3.35, 2.7], targetTo: [-0.5, 3.05, 2.5], fov: 55,
    },
    {
      id: 'lobby', duration: 11, title: '04 / 接待厅', caption: '4.8 m 玻璃入口中部留出 2.4 m 净口；北窗正对茶山。',
      from: [1.0, 2.45, 1.3], to: [1.0, 2.45, -1.3], targetFrom: [1.2, 2.55, -5.5], targetTo: [1.2, 2.45, -5.5], fov: 55,
    },
    {
      id: 'gallery', duration: 11, title: '05 / 主题展厅', caption: '侧高窗与西窗把一天的光影慢慢推移过夯土展墙；南侧宽洞与茶室串成一条回游。',
      from: [-2.8, 2.4, 0.9], to: [-4.3, 2.4, 0.6], targetFrom: [-8.5, 2.45, -0.2], targetTo: [-8.5, 2.45, -0.2], fov: 55,
    },
    {
      id: 'tea', duration: 11, title: '06 / 茶室', caption: '朝南茶室用一片通长木窗和地台收住光线；窗外是坡道与村道，窗内是长桌与炉台。',
      from: [-2.8, 2.4, 4.3], to: [-4.3, 2.4, 4.3], targetFrom: [-8.5, 2.35, 4.2], targetTo: [-8.5, 2.35, 4.2], fov: 55,
    },
    {
      id: 'workshop', duration: 11, title: '07 / 手作工坊', caption: '4.2 m 宽洞把工坊与展售连成一体，长桌、陶架和可以推开的工作台面向庭院。',
      from: [5.2, 2.4, 0.65], to: [6.6, 2.4, 0.55], targetFrom: [9.4, 2.4, 0.55], targetTo: [9.4, 2.4, 0.55], fov: 55,
    },
    {
      id: 'aerial', duration: 13, title: '08 / 山谷剖面', caption: '通长北体量压住屋面，两翼双坡向院子落下；222 ㎡ 建筑面积围绕 42 ㎡ 庭院展开。',
      from: [12.0, 8.0, 14.0], to: [18.0, 15.0, 22.0], targetFrom: [0.0, 2.4, 0.0], targetTo: [0.0, 1.4, 0.0], fov: 48,
    },
  ],
};

export const LIGHTING = {
  dayStart: 7,
  dayEnd: 18,
  defaultHour: 10.5,
  sectionCutHeight: 1.35,
  sunDistance: 70,
};

/** 平台/场景元数据，供 E2E 断言。 */
export const VERIFY = {
  expected: {
    envelope: [22, 12],
    courtyard: [6, 7],
    grossFloorArea: 222,
    courtyardArea: 42,
    eavesAbs: 4.4,
    ridgeAbs: 6.2,
    gateClearWidth: 3.4,
    gateApexAboveFloor: 3.9,
    rampClearWidth: 2.4,
    rampRun: 10.8,
    rampRise: 0.9,
    rampGrade: 1 / 12,
    entranceWidth: 2.4,
    wcDoorWidth: 1.0,
  },
  importMap: {
    three: '0.180.0',
  },
};
