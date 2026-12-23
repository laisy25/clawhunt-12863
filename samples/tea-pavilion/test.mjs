/**
 * 能力样例自检：node samples/tea-pavilion/test.mjs
 * 仅依赖根项目的 vite + playwright-core；不需要先启动服务。
 */
import { existsSync } from 'node:fs';
import { writeFile, mkdir } from 'node:fs/promises';
import path from 'node:path';
import process from 'node:process';
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';
import { chromium } from 'playwright-core';

const dir = path.dirname(fileURLToPath(import.meta.url));
const chromeCandidates = [
  process.env.CHROME_PATH,
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
].filter(Boolean);
const chromePath = chromeCandidates.find((p) => existsSync(p));
if (!chromePath) {
  console.error('No Chrome/Chromium. Set CHROME_PATH.');
  process.exit(1);
}

const report = {
  name: '半亩茶亭（独立能力样例）',
  runAt: new Date().toISOString(),
  environment: { node: process.version, platform: process.platform, chrome: chromePath },
  checks: [],
  metrics: {},
  artifacts: [],
  errors: [],
};
let server;
let browser;
let failed = false;
function check(name, pass, detail = '') {
  report.checks.push({ name, pass: !!pass, detail });
  if (!pass) failed = true;
  console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${detail ? ` — ${detail}` : ''}`);
}
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

try {
  server = await createServer({
    configFile: path.join(dir, 'vite.config.js'),
    server: { host: '127.0.0.1', port: 5193, strictPort: false },
    logLevel: 'error',
  });
  await server.listen();
  const base = server.resolvedUrls.local[0];
  const origin = new URL(base).origin;
  browser = await chromium.launch({
    executablePath: chromePath,
    headless: true,
    args: ['--enable-webgl', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader'],
  });
  report.environment.chromeVersion = browser.version();
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 1 });
  const consoleErrors = [];
  const pageErrors = [];
  const external = [];
  page.on('pageerror', (e) => pageErrors.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') consoleErrors.push(m.text()); });
  page.on('request', (req) => {
    if (req.url().startsWith('http') && new URL(req.url()).origin !== origin) external.push(req.url());
  });
  const res = await page.goto(base, { waitUntil: 'load' });
  check('能力样例页面 HTTP 200', res && res.status() === 200, `status=${res?.status()}`);
  await page.waitForFunction(() => document.documentElement.dataset.ready === 'true' && !!window.__PAVILION__, null, { timeout: 60000 });
  await sleep(900);
  check('页面标题正确', (await page.title()).includes('半亩茶亭'), await page.title());
  const initial = await page.evaluate(() => window.__PAVILION__.getState());
  report.metrics.initial = initial;
  check('初始状态为 10:30、屋顶可见', Math.abs(initial.hour - 10.5) < 1e-6 && initial.roofVisible === true);
  const diag = await page.evaluate(() => window.__PAVILION__.diagnostics());
  report.metrics.render = diag;
  check('独立样例渲染预算：calls ≤ 160', diag.calls <= 160, `calls=${diag.calls}`);
  check('独立样例三角面 ≤ 120 000', diag.triangles <= 120000, `triangles=${diag.triangles}`);
  check('WebGL2 正常运行', diag.webgl === 'webgl2', diag.webgl);
  check('无外部资源请求', external.length === 0, external.join(', '));

  const dist0 = await page.evaluate(() => {
    const c = window.__PAVILION__.getState().camera;
    return Math.hypot(c[0], c[1] - 2.25, c[2] + 1.0);
  });
  await page.mouse.move(640, 400);
  await page.mouse.wheel(0, -450);
  await sleep(500);
  const dist1 = await page.evaluate(() => {
    const c = window.__PAVILION__.getState().camera;
    return Math.hypot(c[0], c[1] - 2.25, c[2] + 1.0);
  });
  check('滚轮缩放有效', Math.abs(dist1 - dist0) > 0.4, `${dist0.toFixed(2)} → ${dist1.toFixed(2)}`);
  await page.click('#resetView');
  await sleep(400);

  await page.evaluate(() => window.__PAVILION__.setHour(16.5));
  await sleep(300);
  const hourState = await page.evaluate(() => ({ state: window.__PAVILION__.getState(), text: document.getElementById('sunTime').textContent }));
  check('日照滑杆到 16:30', Math.abs(hourState.state.hour - 16.5) < 1e-6 && hourState.text === '16:30', hourState.text);
  await page.evaluate(() => window.__PAVILION__.setHour(10.5));
  await sleep(200);
  await page.screenshot({ path: path.join(dir, 'screenshot.png') });
  report.artifacts.push('samples/tea-pavilion/screenshot.png');

  await page.click('#roofToggle');
  await sleep(250);
  check('屋顶可隐藏/显示', await page.evaluate(() => window.__PAVILION__.getState().roofVisible === false));
  await page.screenshot({ path: path.join(dir, 'screenshot-open.png') });
  report.artifacts.push('samples/tea-pavilion/screenshot-open.png');
  await page.click('#roofToggle');
  await sleep(250);
  check('屋顶可恢复', await page.evaluate(() => window.__PAVILION__.getState().roofVisible === true));

  check('页面无未捕获异常', pageErrors.length === 0, JSON.stringify(pageErrors));
  check('控制台无 error 日志', consoleErrors.length === 0, JSON.stringify(consoleErrors));
  report.errors = { pageErrors, consoleErrors, external };
} catch (err) {
  check('能力样例测试完整执行', false, err.message);
  report.fatal = err.stack || String(err);
} finally {
  try { await browser?.close(); } catch { /* ignore */ }
  try { await server?.close(); } catch { /* ignore */ }
}
report.passed = report.checks.filter((c) => c.pass).length;
report.failed = report.checks.filter((c) => !c.pass).length;
report.total = report.checks.length;
report.ok = report.failed === 0;
report.finishedAt = new Date().toISOString();
await mkdir(dir, { recursive: true });
await writeFile(path.join(dir, 'test-report.json'), JSON.stringify(report, null, 2) + '\n', 'utf8');
console.log(`\nSAMPLE ${report.ok ? 'PASS' : 'FAIL'}: ${report.passed}/${report.total}`);
process.exitCode = report.ok ? 0 : 1;
