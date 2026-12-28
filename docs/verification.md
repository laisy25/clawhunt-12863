# 验证记录

记录时间：2026-12-28（Asia/Shanghai）
版本：v1.5.1（交付 tag；根目录 `package.json` 包版本为 1.5.1）

## 1. 环境

| 项 | 值 |
|---|---|
| 操作系统 | Microsoft Windows 11 家庭版 中文版，10.0.26300（64 位） |
| Node.js | v24.14.0（`package.json` 的 `engines` / `.nvmrc` 固定为 Vite 7 兼容范围 `^20.19.0 || >=22.12.0`；本机版本 24.14.0） |
| npm | 11.9.0 |
| 浏览器 | Google Chrome 159.0.8154.113（Playwright-core 1.56.1 驱动，Headless） |
| WebGL | WebGL2（Headless 下使用 `--enable-unsafe-swiftshader`） |
| 视口 | 桌面 1440×900；移动 390×844（`isMobile/hasTouch` 仿真） |

## 2. 复现步骤（本次实际执行）

```powershell
npm ci --no-audit --no-fund          # added 16 packages in 6s
npm run verify:manifest              # 59/59 files matched（必须在测试前）
npm test                             # 9 tests, 9 pass
npm run build                        # built in 1.39s
npm run sample:test                  # 13 checks, 13 pass（独立能力样例）
npm run test:e2e                     # 39 checks, 39 pass
```

本节是本次最终交付树的复验记录。`verify:manifest` 必须在 `test:e2e`/`sample:test` 之前运行：这些测试会重写截图与测试报告，故运行后清单中相应证据哈希会变化（预期），不是源码变化。E2E 会自行启动 Vite preview（临时端口 4317），测试结束后关闭；不需要保留另一个常驻服务。

- 单元测试：`tests/geometry.test.js`，Node 内置 test runner。
- 浏览器 E2E：`scripts/e2e.mjs`，Playwright-core + 本机 Chrome；截图写入 `docs/images/`，报告写入 `docs/test-report.json`。
- 测试脚本不修改业务数据；所有值来自 `src/data.js` 与 DOM/页面状态。

## 3. 结果摘要

| 检查 | 结果 |
|---|---|
| `npm test` | 9 / 9 PASS |
| `npm run test:e2e` | 39 / 39 PASS |
| `npm run sample:test` | 13 / 13 PASS（能力附件，不进入本单验收） |
| `npm run verify:manifest` | 59 / 59 文件哈希匹配 |
| 控制台 error 级消息 | 0 |
| 未捕获页面异常（桌面 + 移动） | 0 |
| 运行时外部网络请求 | 0 |
| `E2E` 报告 `ok` | `true` |
| 报告时间 | 2026-12-28T14:34:29Z（本机 2026-12-28 22:34 +08:00） |

### 3.1 单元测试（9 项）

1. 建筑包络 22 × 12 m、庭院 6 × 7 m、264 − 42 = 222 m² 自洽；
2. 10 个房间面积、边界、与庭院不重叠、合计 222 m²；
3. 公共房间（门厅、展厅、茶室、工坊、展售、无障碍卫生间）齐全；
4. 所有墙洞落在家墙内、洞高不超墙高、同墙洞口不重叠；
5. 关键净宽与数据表一致（入口 2.4 m、展厅 1.5、茶室 1.6、工坊 1.4、展售 1.6、卫生间 1.0）；另断言档案室书架/书籍不进入 archive-wc 墙体（防共面 z-fighting）；
6. 门洞与坡道满足无障碍设定（1:12、净宽 2.4 m、长 10.8 m、高差 0.9 m）；
7. 月拱门、檐口、屋脊、剖切高度自洽；
8. 树池/水镜/步道不侵占主要通行带；树池南缘至茶室门垛净距 ≥ 1.2 m（实际 1.35 m）；
9. 标注 8 个、导览 8 段共 90 秒、题面核验值完整。

### 3.2 浏览器端到端（39 项，节选关键证据）

- **启动与初始状态**：生产构建 HTTP 200；初始为自由漫游、位于 (1, 20.6)、默认 10:30、标注/剖切关闭；加载遮罩结束。
- **真实键盘行走**：`Shift+W` 持续 6.8 s，从 (1, 20.6) 走到 (1, −5.55)，相机高度 2.52 m；继续 0.8 s 位置不再变化（墙体阻挡）。这验证了坡道、月拱门、入口净口、门厅地坪与北墙碰撞的连续性。
- **鼠标视角**：拖动 120 px，yaw 从 0 变到 −0.384。
- **总览**：模式切换成功；滚轮缩放使相机距离 28.71 → 20.05；轨道模式不污染漫游位姿。
- **标注**：开启后左侧固定清单显示 8 条（名称与关键数据），3D 编号锚点 8 个；清单 DOM 包围盒两两重叠数为 0；关闭后状态为 false。3D 锚点不与 3D 文本盒混排，避免投影重叠。
- **剖切**：开启时 `capsVisible=true`、36 个建筑材质挂载裁剪平面，切面盖板材质不参与裁剪（`sectionCapClipped=0`）；墙顶盖板连续，关闭恢复。
- **日照**：滑杆设为 16.5，状态 `hour=16.5`，界面时间“16:30”。
- **90 秒导览**：入场自动播放；0:45 位于第 5 段“主题展厅”，时间“0:45 / 1:30”；89.9 s 为第 8 段“山谷剖面”；播放到 90 s 停止并出现“重播”；点击后从头播放；结束时时间戳停在 90。
- **可达性 BFS**：`window.__XISHAN__.reachability()` 以 0.12 m 网格、0.26 m 玩家半径检查 6 个公共空间，结果 6/6，耗时 19 ms。
- **渲染预算**：151 draw calls（门槛 260/300）；50,438 triangles（门槛 150k）；20 textures；初始总览 geometries 90，开过剖切后为 133（切面盖板等延迟创建）；39 组合并、合并 777/794 个网格。
- **无外部依赖**：请求均同源；无 CDN、在线字体或远程 API。
- **移动端**：390×844 下 `scrollWidth=390`；四向触摸键显示；触摸键底 738 px < 控制条顶 749 px；顶部模式与数据按钮在视口内；触摸方向键按下 0.8 s 使 z 从 20.60 → 18.56；总览自动采用 FOV 60、机位 (28, 21, 38)。
- **错误检查**：桌面/移动端 `pageerror` 0；控制台 error 0。

完整 39 条检查名称、每条结果与诊断指标见 [test-report.json](test-report.json)。关键字段：`ok=true`、`passed=39`、`failed=0`、`metrics.render.calls=151`、`metrics.reachability.reached=6`。买方补充 L1–L4 的逐条对照与光照预览见 [lighting-preview.md](lighting-preview.md) 与 `rubric.md` 第 6 节。

## 4. 构建产物

来自 `npm run build`（Vite 7.1.7）本次输出：

| 产物 | 原始 | gzip |
|---|---:|---:|
| `dist/assets/index-*.js` | 629.13 kB | **169.02 kB** |
| `dist/assets/index-*.css` | 14.24 kB | **3.76 kB** |
| `dist/index.html` | 5.91 kB | 2.29 kB |

初始 JS+CSS gzip 合计约 **172.8 kB**，低于 350 KB 的预算。bundle 内已包含 Three.js 与程序化场景代码；运行时不再下载。

## 5. 截图与固定机位

| 文件 | 机位/状态 |
|---|---|
| [01-walk-arrival.png](images/01-walk-arrival.png) | 自由漫游，南侧起点，默认 10:30 |
| [02-overview.png](images/02-overview.png) | 总览初始机位，默认 10:30，未开标签/剖切 |
| [02b-overview-labels.png](images/02b-overview-labels.png) | 同上，开启 8 个标注：3D 编号点 + 左侧清单 |
| [03-section.png](images/03-section.png) | 总览，水平剖切 1.35 m（室内完成面以上），墙顶盖板不参与裁剪 |
| [06-overview-1630.png](images/06-overview-1630.png) | 总览同一机位，日照 16:30（光照预览）；买方补充 L1 证据 |
| [07-wc-west-wall.png](images/07-wc-west-wall.png) | 无障碍卫生间西墙固定复验：书架退入档案室后的墙面 |
| [04-tour-gallery.png](images/04-tour-gallery.png) | 导览 0:45 第 5 段“主题展厅” |
| [05-mobile-walk.png](images/05-mobile-walk.png) | 390×844 移动端自由漫游 |
| [05b-mobile-orbit.png](images/05b-mobile-orbit.png) | 390×844 移动端总览 |
| [drawing-00-site-plan.png](images/drawing-00-site-plan.png) | 输入图纸渲染预览 |
| [drawing-01-ground-floor-plan.png](images/drawing-01-ground-floor-plan.png) | 同上 |
| [drawing-02-section-a-a.png](images/drawing-02-section-a-a.png) | 同上 |
| [drawing-03-material-palette.png](images/drawing-03-material-palette.png) | 同上 |

截图由 `scripts/e2e.mjs` 在生产构建上生成，除图纸预览外不经过后期修图。

## 6. 已核验与未核验

### 已核验

- 干净 `node_modules` 重装（`npm ci`）后可从源码构建与启动；
- 单元测试与 39 项浏览器 E2E 在桌面/移动仿真下全部通过；
- 上述尺寸/净宽/高度/面积/导览时长等数值与输入数据一致；
- 运行时无外部网络、无控制台错误；
- 设计输入与参考实现同源（图纸脚本、`src/data.js`、UI 与数据表一致）；
- 许可与来源说明覆盖项目全部自有素材、依赖与截图。

### 未核验（不能据此宣称）

- 未在实体手机上测试；移动端为 Headless Chromium 的触摸/视口仿真。
- 未在 Safari、Firefox 或移动端真实 GPU 上做完整交互/性能测试。
- Headless 的 FPS 读数（约 148–240）受软件渲染调度影响，不作为性能结论；只把确定性的 draw calls / 三角面 / 包体大小作为预算证据。
- 视觉 D 类 rubric 由项目组按固定机位自检；**不是独立专业评审**，也不是建筑/结构/消防或专业日照审查。
- 未做屏幕阅读器实测；只验证了按钮语义、`aria-*`、键盘焦点样式与布局。
- 未验证多人协作、持久化、网络部署或 VR/音频场景。
- 太阳轨迹是展示用的简化模型，未经天文/日照软件校核。

### 非目标

- 不用于施工或报建；所有图纸标注为“不用于施工”。
- 不追求照片级写实；木、土、石、金属的贴图是程序化风格化表达。

## 7. 复验时的最小动作

1. `npm ci && npm run build`，按 README 启动，确认页面出现且控制台无错；
2. 以 `Shift+W` 从起点走至大厅北窗，确认经过坡道/月拱门/入口、被北墙挡住；
3. 打开标注、剖切，各开关一次；切到 16:30 再切回 10:30；
4. 进入导览，检查 0:45 第 5 段、90 秒末帧与重播；
5. 打开 390×844 设备仿真，检查方向键、总览取景、无横向滚动；
6. 打开 `docs/test-report.json` 或重跑 `npm run test:e2e` 对照 39 项结果。

参考实现提供了 `window.__XISHAN__` 仅用于此类复验；它不是 brief 对其它提交物的接口要求。

---

## 8. 独立能力样例验证（不属于四件套）

竞标材料中的“相关作品/过往项目”由 [samples/tea-pavilion](../samples/tea-pavilion/README.md)（半亩茶亭）单独响应。它为本单投标新写，不冒充历史项目，也不引用 `src/`、`brief.md` 或主参考场景代码。

执行：

```powershell
npm run sample:test       # 自行启动临时 Vite dev 服务与 Chrome
```

结果（2026-12-28，Node 24.14.0，Chrome 159.0.8154.113，Headless + SwiftShader）：

| 检查 | 结果 |
|---|---|
| 自检项 | **13 / 13 PASS** |
| 初始状态 / 标题 / WebGL2 | 10:30、屋顶可见；标题“半亩茶亭 · 建筑小品”；WebGL2 |
| 渲染统计（1280×800 默认机位） | 143 draw calls；7,250 triangles |
| 交互 | 滚轮缩放 19.40→15.40；日照 10:30→16:30；屋顶隐藏/恢复 |
| 控制台 error / 页面异常 / 外部请求 | 0 / 0 / 0 |
| 截图 | `samples/tea-pavilion/screenshot.png`（屋顶可见）、`screenshot-open.png`（屋顶隐藏） |

未验证事项同样适用于该样例：只测了 Chromium；未做实体手机、Safari/Firefox 或专业视觉评审。完整记录见 `samples/tea-pavilion/test-report.json`。
