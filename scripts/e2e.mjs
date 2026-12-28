/**
 * 端到端验收：npm run build && npm run test:e2e
 * 在 Chrome（可用 CHROME_PATH 覆盖）中以生产构建运行参考实现。
 * 输出 docs/test-report.json 与 docs/images 下的验收截图。
 */
import { existsSync } from 'node:fs';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import process from 'node:process';
import { preview } from 'vite';
import { chromium } from 'playwright-core';

const root = process.cwd();
const distIndex = path.join(root, 'dist', 'index.html');
if (!existsSync(distIndex)) {
  console.error('未找到 dist/index.html，请先运行 npm run build');
  process.exit(1);
}

const chromeCandidates = [
  process.env.CHROME_PATH,
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
  '/usr/bin/chromium-browser',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
].filter(Boolean);
const chromePath = chromeCandidates.find((p) => existsSync(p));
if (!chromePath) {
  console.error('未找到可用的 Chrome/Chromium。请设置 CHROME_PATH 后重试。');
  process.exit(1);
}

const report = {
  runAt: new Date().toISOString(),
  environment: {
    node: process.version,
    platform: process.platform,
    chrome: chromePath,
    chromeVersion: null,
    build: 'vite production build',
  },
  checks: [],
  metrics: {},
  artifacts: [],
  consoleErrors: [],
  pageErrors: [],
  externalRequests: [],
};
const screenshotsDir = path.join(root, 'docs', 'images');
await mkdir(screenshotsDir, { recursive: true });

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const near = (a, b, eps = 1e-6) => Math.abs(a - b) <= eps;
let failed = false;
function check(name, pass, detail = '') {
  report.checks.push({ name, pass: !!pass, detail });
  if (!pass) failed = true;
  console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${detail ? ` — ${detail}` : ''}`);
}

function instrument(page, bucket) {
  page.setDefaultTimeout(30000);
  page.on('pageerror', (err) => {
    report.pageErrors.push({ page: bucket, message: err.message });
  });
  page.on('console', (msg) => {
    if (msg.type() === 'error') {
      report.consoleErrors.push({ page: bucket, text: msg.text() });
    }
  });
  page.on('request', (req) => {
    const url = req.url();
    if (!url.startsWith('http')) return;
    if (!report.__origin) return;
    try {
      if (new URL(url).origin !== report.__origin) report.externalRequests.push(url);
    } catch {
      // 忽略异常 URL
    }
  });
  return page;
}

let browser;
let server;
let desktop;
let mobile;
let context;
let mobileContext;

try {
  server = await preview({
    preview: { host: '127.0.0.1', port: 4317, strictPort: false },
    logLevel: 'error',
  });
  const base = server.resolvedUrls.local[0];
  report.__origin = new URL(base).origin;
  report.environment.baseUrl = base;

  browser = await chromium.launch({
    executablePath: chromePath,
    headless: true,
    args: ['--enable-webgl', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader'],
  });
  report.environment.chromeVersion = browser.version();

  context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    deviceScaleFactor: 1,
    locale: 'zh-CN',
  });
  desktop = await instrument(await context.newPage(), 'desktop');
  const response = await desktop.goto(base, { waitUntil: 'load' });
  check('生产构建返回 200', response && response.status() === 200, `status=${response?.status()}`);
  await desktop.waitForFunction(
    () => document.documentElement.dataset.ready === 'true' && !!window.__XISHAN__,
    null,
    { timeout: 60000 },
  );
  await sleep(900);

  // ——— 基础状态 ———
  const initial = await desktop.evaluate(() => window.__XISHAN__.getState());
  report.metrics.initial = initial;
  check('初始为自由漫游并位于南侧入口', initial.mode === 'walk' && near(initial.walk.x, 1, 1e-6) && near(initial.walk.z, 20.6, 1e-6), JSON.stringify(initial.walk));
  check('初始日照为 10:30（7–18 可调中的默认值）', near(initial.hour, 10.5, 1e-6));
  check('默认不显示标注与剖切', initial.labels === false && initial.section === false);
  check('加载遮罩已结束', await desktop.evaluate(() => document.getElementById('loading').classList.contains('is-done')));
  const initialDiag = await desktop.evaluate(() => window.__XISHAN__.diagnostics());
  check('8 个空间标注已定义（开启后挂载到 CSS2D 层）', initialDiag.labels === 8, `labels=${initialDiag.labels}`);
  check('页面没有横向溢出（1440×900）', await desktop.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1));

  const title = await desktop.title();
  check('页面标题为溪山访客中心建筑漫游', title.includes('溪山访客中心') && title.includes('建筑漫游'), title);

  // ——— 自由漫游可用性与碰撞 ———
  await desktop.screenshot({ path: path.join(screenshotsDir, '01-walk-arrival.png') });
  report.artifacts.push('docs/images/01-walk-arrival.png');
  await desktop.keyboard.down('Shift');
  await desktop.keyboard.down('w');
  await sleep(6800);
  await desktop.keyboard.up('w');
  await desktop.keyboard.up('Shift');
  await sleep(250);
  const afterWalk = await desktop.evaluate(() => window.__XISHAN__.getState());
  report.metrics.afterWalk = afterWalk;
  check(
    '沿坡道/月拱门/入口可连续走到大厅北侧（y 0.9→2.52）',
    afterWalk.walk.x > -0.2 && afterWalk.walk.x < 2.2 && afterWalk.walk.z < -4.8 && near(afterWalk.camera[1], 2.52, 0.02),
    `walk=(${afterWalk.walk.x.toFixed(2)}, ${afterWalk.walk.z.toFixed(2)}), camY=${afterWalk.camera[1]}`,
  );
  const beforePush = afterWalk.walk.z;
  await desktop.keyboard.down('w');
  await sleep(800);
  await desktop.keyboard.up('w');
  await sleep(150);
  const afterPush = await desktop.evaluate(() => window.__XISHAN__.getState());
  check('墙体碰撞有效（继续前进不再穿墙）', Math.abs(afterPush.walk.z - beforePush) < 0.02, `${beforePush.toFixed(3)} → ${afterPush.walk.z.toFixed(3)}`);

  await desktop.click('#resetBtn');
  await sleep(350);
  const afterReset = await desktop.evaluate(() => window.__XISHAN__.getState());
  check('重置恢复南侧起点、默认日照与全部开关', afterReset.mode === 'walk' && near(afterReset.walk.x, 1, 1e-6) && near(afterReset.walk.z, 20.6, 1e-6) && near(afterReset.hour, 10.5) && !afterReset.labels && !afterReset.section);

  // 鼠标拖动环顾
  await desktop.mouse.move(720, 450);
  await desktop.mouse.down();
  await desktop.mouse.move(840, 450, { steps: 8 });
  await desktop.mouse.up();
  await sleep(200);
  const afterDrag = await desktop.evaluate(() => window.__XISHAN__.getState());
  check('鼠标拖动可以改变漫游朝向', Math.abs(afterDrag.walk.yaw) > 0.12, `yaw=${afterDrag.walk.yaw.toFixed(3)}`);
  await desktop.click('#resetBtn');
  await sleep(300);

  // ——— 总览与 OrbitControls ———
  await desktop.click('[data-mode="orbit"]');
  await sleep(650);
  const orbitState = await desktop.evaluate(() => window.__XISHAN__.getState());
  report.metrics.orbit = orbitState;
  check('总览模式启用并切到轴测机位', orbitState.mode === 'orbit' && orbitState.fov < 55 && orbitState.camera[1] > 9);
  const distBefore = Math.hypot(orbitState.camera[0], orbitState.camera[1] - 2.35, orbitState.camera[2]);
  await desktop.mouse.move(720, 450);
  await desktop.mouse.wheel(0, -700);
  await sleep(700);
  const orbitZoom = await desktop.evaluate(() => window.__XISHAN__.getState());
  const distAfter = Math.hypot(orbitZoom.camera[0], orbitZoom.camera[1] - 2.35, orbitZoom.camera[2]);
  check('总览滚轮缩放改变相机距离', Math.abs(distAfter - distBefore) > 0.5, `${distBefore.toFixed(2)} → ${distAfter.toFixed(2)}`);
  await desktop.click('#resetBtn');
  await sleep(300);
  await desktop.click('[data-mode="orbit"]');
  await sleep(650);
  const diagOrbit = await desktop.evaluate(() => window.__XISHAN__.diagnostics());
  report.metrics.overview = diagOrbit;
  await desktop.screenshot({ path: path.join(screenshotsDir, '02-overview.png') });
  report.artifacts.push('docs/images/02-overview.png');

  // ——— 标注 ———
  await desktop.click('#labelToggle');
  await sleep(300);
  const labelState = await desktop.evaluate(() => {
    const items = [...document.querySelectorAll('#labelPanel .label3d')].map((el) => {
      const r = el.getBoundingClientRect();
      return { x: r.x, y: r.y, right: r.right, bottom: r.bottom, display: getComputedStyle(el).display };
    });
    let overlaps = 0;
    for (let i = 0; i < items.length; i++) {
      for (let j = i + 1; j < items.length; j++) {
        const a = items[i];
        const b = items[j];
        if (Math.min(a.right, b.right) > Math.max(a.x, b.x) && Math.min(a.bottom, b.bottom) > Math.max(a.y, b.y)) overlaps++;
      }
    }
    return {
      state: window.__XISHAN__.getState(),
      labels: items.filter((el) => el.display !== 'none').length,
      overlaps,
      pins: [...document.querySelectorAll('.label-pin')].filter((el) => getComputedStyle(el).display !== 'none').length,
      panelVisible: !document.getElementById('labelPanel').hidden,
      diag: window.__XISHAN__.diagnostics(),
    };
  });
  check(
    '标注开关显示 8 个空间标注且清单互不重叠',
    labelState.state.labels === true && labelState.panelVisible === true && labelState.labels === 8 && labelState.pins === 8 && labelState.overlaps === 0 && labelState.diag.labelsVisible === true,
    `visible=${labelState.labels}, pins=${labelState.pins}, overlaps=${labelState.overlaps}`,
  );
  await desktop.screenshot({ path: path.join(screenshotsDir, '02b-overview-labels.png') });
  report.artifacts.push('docs/images/02b-overview-labels.png');
  await desktop.click('#labelToggle');
  await sleep(200);
  check('标注可再次关闭', await desktop.evaluate(() => window.__XISHAN__.getState().labels === false));

  // ——— 剖切 ———
  await desktop.click('#sectionToggle');
  await sleep(500);
  const sectionState = await desktop.evaluate(() => ({ state: window.__XISHAN__.getState(), diag: window.__XISHAN__.diagnostics() }));
  check(
    '剖切模式关闭墙体上部/屋面并显示切面盖板（盖板不参与裁剪）',
    sectionState.state.section === true && sectionState.diag.capsVisible === true && sectionState.diag.clippedMaterials > 20 && sectionState.diag.sectionCapClipped === 0,
    `clipped=${sectionState.diag.clippedMaterials}, capClipped=${sectionState.diag.sectionCapClipped}`,
  );
  await desktop.screenshot({ path: path.join(screenshotsDir, '03-section.png') });
  report.artifacts.push('docs/images/03-section.png');
  await desktop.click('#sectionToggle');
  await sleep(250);
  check('剖切模式可恢复完整建筑', await desktop.evaluate(() => window.__XISHAN__.getState().section === false));

  // ——— 日照 ———
  await desktop.evaluate(() => {
    const el = document.getElementById('sunSlider');
    el.value = '16.5';
    el.dispatchEvent(new Event('input', { bubbles: true }));
  });
  await sleep(300);
  const sunState = await desktop.evaluate(() => ({ state: window.__XISHAN__.getState(), text: document.getElementById('sunTime').textContent }));
  check('日照滑杆更新到 16:30', near(sunState.state.hour, 16.5, 1e-6) && sunState.text === '16:30', sunState.text);
  await desktop.screenshot({ path: path.join(screenshotsDir, '06-overview-1630.png') });
  report.artifacts.push('docs/images/06-overview-1630.png');
  await desktop.evaluate(() => window.__XISHAN__.setHour(10.5));
  await sleep(150);

  // ——— 90 秒导览 ———
  await desktop.click('[data-mode="tour"]');
  await sleep(1300);
  const tourStart = await desktop.evaluate(() => ({
    state: window.__XISHAN__.getState(),
    title: document.getElementById('tourTitle').textContent,
    captionVisible: !document.getElementById('tourCaption').hidden,
  }));
  check('进入导览后自动播放并显示第一段字幕', tourStart.state.mode === 'tour' && tourStart.state.tourPlaying === true && tourStart.title.startsWith('01 /') && tourStart.captionVisible, tourStart.title);
  await desktop.evaluate(() => window.__XISHAN__.tourSeek(45));
  await sleep(350);
  const tour45 = await desktop.evaluate(() => ({
    state: window.__XISHAN__.getState(),
    title: document.getElementById('tourTitle').textContent,
    time: document.getElementById('tourTime').textContent,
  }));
  report.metrics.tour45 = tour45;
  check('导览在 0:45 位于第 5 段展厅', tour45.state.tourShot === 4 && tour45.title.includes('05 / 主题展厅') && tour45.time === '0:45 / 1:30', `${tour45.title} | ${tour45.time}`);
  await desktop.screenshot({ path: path.join(screenshotsDir, '04-tour-gallery.png') });
  report.artifacts.push('docs/images/04-tour-gallery.png');
  await desktop.evaluate(() => window.__XISHAN__.tourSeek(89.9));
  await sleep(250);
  const tourEnd = await desktop.evaluate(() => ({
    state: window.__XISHAN__.getState(),
    title: document.getElementById('tourTitle').textContent,
    play: document.getElementById('tourPlay').textContent,
  }));
  check('导览第 8 段为 1:30 前的航拍定格', tourEnd.state.tourShot === 7 && tourEnd.title.includes('08 / 山谷剖面'), tourEnd.title);
  await desktop.click('#tourPlay');
  await sleep(700);
  const tourFinished = await desktop.evaluate(() => ({
    state: window.__XISHAN__.getState(),
    play: document.getElementById('tourPlay').textContent,
  }));
  check('导览在 90 秒结束并停在末帧', !tourFinished.state.tourPlaying && near(tourFinished.state.tourElapsed, 90, 0.25) && tourFinished.play === '重播', `elapsed=${tourFinished.state.tourElapsed}, play=${tourFinished.play}`);
  await desktop.click('#tourPlay');
  await sleep(400);
  const tourReplay = await desktop.evaluate(() => window.__XISHAN__.getState());
  check('末帧点击重播可重新开始', tourReplay.tourPlaying === true && tourReplay.tourElapsed < 2, `elapsed=${tourReplay.tourElapsed.toFixed(2)}`);

  await desktop.click('#resetBtn');
  await sleep(350);

  // ——— 浏览器内可达性 BFS ———
  const reach = await desktop.evaluate(() => window.__XISHAN__.reachability());
  report.metrics.reachability = reach;
  check('6 个公共空间均可从南侧入口步行到达（0.12m 网格，0.26m 半径）', reach.ok === true && reach.reached === 6, `reached=${reach.reached}/${reach.total}, ${reach.ms}ms`);

  // ——— 渲染预算 ———
  await desktop.click('[data-mode="orbit"]');
  await sleep(600);
  const diag = await desktop.evaluate(() => window.__XISHAN__.diagnostics());
  report.metrics.render = diag;
  check('渲染预算：draw calls ≤ 260', diag.calls <= 260, `calls=${diag.calls}`);
  check('渲染预算：三角面 ≤ 160 000', diag.triangles <= 160000, `triangles=${diag.triangles}`);
  check('WebGL2 上下文与合并后的几何数量健康', diag.webgl === 'webgl2' && diag.geometries < 220, `geometries=${diag.geometries}, textures=${diag.textures}`);
  check('静态合并生效（合并了 700+ 个原网格）', diag.merge && diag.merge.mergedMeshes >= 700, JSON.stringify(diag.merge));
  check('页面未加载任何外部网络资源', report.externalRequests.length === 0, report.externalRequests.join(', '));

  // 无障碍卫生间西墙固定复验机位：档案室书架退入档案室后，不得再有共面条带。
  await desktop.evaluate(() => window.__XISHAN__.teleport(-3.0, -4.7, Math.PI / 2));
  await sleep(400);
  await desktop.screenshot({ path: path.join(screenshotsDir, '07-wc-west-wall.png') });
  report.artifacts.push('docs/images/07-wc-west-wall.png');
  await desktop.click('#resetBtn');
  await sleep(250);

  // ——— 移动端布局与触摸 ———
  mobileContext = await browser.newContext({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 1,
    isMobile: true,
    hasTouch: true,
    locale: 'zh-CN',
  });
  mobile = await instrument(await mobileContext.newPage(), 'mobile');
  await mobile.goto(base, { waitUntil: 'load' });
  await mobile.waitForFunction(() => document.documentElement.dataset.ready === 'true' && !!window.__XISHAN__, null, { timeout: 60000 });
  await sleep(900);
  const mobileLayout = await mobile.evaluate(() => {
    const rect = (sel) => {
      const el = document.querySelector(sel);
      if (!el) return null;
      const r = el.getBoundingClientRect();
      return { x: r.x, y: r.y, width: r.width, height: r.height, right: r.right, bottom: r.bottom };
    };
    const style = (sel) => getComputedStyle(document.querySelector(sel));
    return {
      innerWidth: window.innerWidth,
      innerHeight: window.innerHeight,
      scrollWidth: document.documentElement.scrollWidth,
      scrollHeight: document.documentElement.scrollHeight,
      touchPadDisplay: style('.touch-pad').display,
      dock: rect('.bottom-dock'),
      touchPad: rect('.touch-pad'),
      tabs: rect('.mode-tabs'),
      info: rect('.info-toggle'),
      controls: [...document.querySelectorAll('.touch-pad button')].map((b) => ({ label: b.getAttribute('aria-label'), r: b.getBoundingClientRect().toJSON() })),
    };
  });
  report.metrics.mobileLayout = mobileLayout;
  check('移动端无横向溢出', mobileLayout.scrollWidth <= mobileLayout.innerWidth + 1, `${mobileLayout.scrollWidth}/${mobileLayout.innerWidth}`);
  check('移动端显示四向触摸方向键', mobileLayout.touchPadDisplay === 'grid' && mobileLayout.controls.length === 4);
  check('移动端方向键与底部控制条不重叠', mobileLayout.touchPad && mobileLayout.dock && mobileLayout.touchPad.bottom <= mobileLayout.dock.y + 1, `${mobileLayout.touchPad?.bottom} ≤ ${mobileLayout.dock?.y}`);
  check('移动端顶部模式与数据按钮在视口内', mobileLayout.tabs.right <= mobileLayout.innerWidth && mobileLayout.info.right <= mobileLayout.innerWidth);
  await mobile.screenshot({ path: path.join(screenshotsDir, '05-mobile-walk.png') });
  report.artifacts.push('docs/images/05-mobile-walk.png');

  await mobile.click('[data-mode="orbit"]');
  await sleep(700);
  const mobileOrbit = await mobile.evaluate(() => ({ state: window.__XISHAN__.getState(), diag: window.__XISHAN__.diagnostics() }));
  check('移动端总览使用竖屏远机位', mobileOrbit.state.mode === 'orbit' && mobileOrbit.state.fov >= 58 && mobileOrbit.state.camera[1] > 15, `fov=${mobileOrbit.state.fov}, cam=${mobileOrbit.state.camera.map((n) => n.toFixed(1))}`);
  await mobile.screenshot({ path: path.join(screenshotsDir, '05b-mobile-orbit.png') });
  report.artifacts.push('docs/images/05b-mobile-orbit.png');
  await mobile.click('[data-mode="walk"]');
  await sleep(400);
  const beforeTouch = await mobile.evaluate(() => window.__XISHAN__.getState());
  const forward = mobile.locator('[data-move="forward"]');
  await forward.dispatchEvent('pointerdown', { pointerId: 17, pointerType: 'touch', isPrimary: true, bubbles: true });
  await sleep(800);
  await forward.dispatchEvent('pointerup', { pointerId: 17, pointerType: 'touch', isPrimary: true, bubbles: true });
  await sleep(200);
  const afterTouch = await mobile.evaluate(() => window.__XISHAN__.getState());
  check('移动端方向键可驱动行走', afterTouch.walk.z < beforeTouch.walk.z - 0.8, `${beforeTouch.walk.z.toFixed(2)} → ${afterTouch.walk.z.toFixed(2)}`);

  // ——— 运行错误 ———
  await sleep(500);
  check('桌面端无未捕获页面异常', report.pageErrors.filter((e) => e.page === 'desktop').length === 0, JSON.stringify(report.pageErrors.filter((e) => e.page === 'desktop')));
  check('移动端无未捕获页面异常', report.pageErrors.filter((e) => e.page === 'mobile').length === 0, JSON.stringify(report.pageErrors.filter((e) => e.page === 'mobile')));
  check('控制台无 error 级日志', report.consoleErrors.length === 0, JSON.stringify(report.consoleErrors));
} catch (err) {
  report.fatal = { message: err?.message || String(err), stack: err?.stack || '' };
  check('E2E 测试完整执行', false, err?.message || String(err));
  console.error(err);
} finally {
  try { await mobileContext?.close(); } catch { /* ignore */ }
  try { await context?.close(); } catch { /* ignore */ }
  try { await browser?.close(); } catch { /* ignore */ }
  try { await server?.close(); } catch { /* ignore */ }
}

// 去掉内部字段后写报告
const { __origin, ...cleanReport } = report;
cleanReport.passed = cleanReport.checks.filter((c) => c.pass).length;
cleanReport.failed = cleanReport.checks.filter((c) => !c.pass).length;
cleanReport.total = cleanReport.checks.length;
cleanReport.ok = cleanReport.failed === 0;
cleanReport.finishedAt = new Date().toISOString();
await writeFile(path.join(root, 'docs', 'test-report.json'), JSON.stringify(cleanReport, null, 2), 'utf8');
console.log(`\n${cleanReport.ok ? 'E2E PASS' : 'E2E FAIL'}: ${cleanReport.passed}/${cleanReport.total} checks`);
console.log('report:', path.join(root, 'docs', 'test-report.json'));
process.exitCode = cleanReport.ok ? 0 : 1;
