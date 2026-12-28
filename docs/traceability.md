# 原始需求 → 实现 → 验证 追溯矩阵

本表把 [brief.md](../brief.md) 的主要硬性要求逐条映射到实现、自动化检查与可查看证据。条款编号为本表自编，便于复核；不是新增强制要求。测试名称可在 `tests/geometry.test.js` 与 `docs/test-report.json` 中检索到。

| # | brief 条款 | 实现 / 数据 | 自动化或可复跑证据 | 截图 / 产物 |
|---|---|---|---|---|
| 1 | 四件套、一个仓库 | `brief.md`、`input/`、`index.html`、`src/`、`scripts/`、`tests/`、`rubric.md` | Git 仓库；`MANIFEST.sha256` 列出全部文件哈希 | `README.md` 四件套清单 |
| 2 | 包络 22×12m、GFA 222㎡、庭院 6×7m | `src/data.js` `BUILDING`、`ROOMS` | 数据测试「建筑包络、庭院和面积自洽」「房间面积…总和为 222㎡」 | `input/drawings/01-ground-floor-plan.svg` |
| 3 | 房间与面积（门厅 30、展厅 27、茶室 36、工坊 21、展售 28、卫生间 10、后勤…） | `ROOMS`；墙体 `WALLS` | 数据测试「房间面积与房间边界一致，总和为 222㎡」「公共房间全部在首层…」 | 首层平面图、`02-overview.png` |
| 4 | 10 个房间位置关系与北侧体量/两翼 | `WALLS`、`ROOMS`、`src/scene.js` 墙生成器 | 数据测试房间边界与洞口；E2E 可达性 6/6 | `02-overview.png`、`03-section.png` |
| 5 | 室内 +0.900、室外 ±0.000、无台阶公共路线 | `LEVELS.floor`、`floorHeightAt`、`SITE.ramp` | E2E「沿坡道/月拱门/入口可连续走到大厅北侧」；实际 Shift+W | `01-walk-arrival.png`、`03-section.png` |
| 6 | 两翼双坡：檐口 +4.400、屋脊 +6.200、挑檐 0.6m、木吊顶/梁 | `gableRoof()`、`addGableVent()`、`LEVELS` | 数据测试「月拱门、檐口、屋脊和剖切高度自洽」 | `02-overview.png`、剖面图 |
| 7 | 北侧通长种植平屋面 | `buildRoofs()` 平屋面 + `sedum` 材质 | 数据测试/目视；E2E 总览 | `02-overview.png` |
| 8 | 月拱门净宽 3.4m、起拱 2.2m、拱顶 3.9m、照壁顶 +5.000 | `GATE`、`buildGateWall()` Shape 轮廓 | 数据测试「月拱门…自洽」；E2E 实际从门洞走到大厅 | `01-walk-arrival.png`、首层平面图 |
| 9 | 入口总宽 4.8m、净口 2.4m、两侧 1.2m 固定扇 | `WALLS` courtyard-north `entry`；`addEntry()` | 数据测试「关键净宽与数据表一致」；E2E 穿越入口 | 入口截图/平面图 |
| 10 | 展厅门 1.5、茶室门 1.6、工坊门 1.4、展售门 1.6、卫生间门 1.0 | `WALLS` 门洞；`ACCESS_CHECKS` | 数据测试「关键净宽与数据表一致」；可达性 BFS | 首层平面图 |
| 11 | 南侧坡道 1:12、净宽 2.4m、长 10.8m、高差 0.9m | `RAMP`、`buildRamp()`、`floorHeightAt` | 数据测试「门洞与坡道满足无障碍设定」；E2E 实际行走 | 首层平面图、`01-walk-arrival.png` |
| 12 | 树池 1.5×1.5m、0.35m 高、可坐；水镜 1.0×2.0m；步道可辨 | `TREE`、`POOL`、`PATH`、`buildFloors()`、`buildSite()` | 数据测试「场地树、树池、水池与步道不相互侵占…」；E2E 可达性 | 首层平面图、`02-overview.png` |
| 13 | 树池南缘至茶室门垛净距 1.35m；茶室门 1.6m 可通行 | `TREE.planter`、`PATH.tea`、`WALLS` | 数据测试净距断言；可达性 BFS 6/6（目标含茶室）；开发时另以键盘实走茶室门 | 首层平面图、`04-tour-gallery.png` 邻近室内机位 |
| 14 | 无障碍卫生间约 4×2.5m，1.0m 门，1.5m 回转，洁具/扶手/镜面 | `ROOMS.wc`、`addWC()`、`WALLS.lobby-west` | 数据测试校验房间轴线净尺寸可容纳 1.5m 圆（洁具净空不在该断言内）；BFS 证明卫生间可达 | 首层平面图、`03-section.png` |
| 15 | 材料体系：夯土、抹灰、钛锌、白橡、青石、玻璃、植被、水 | `src/textures.js` 全部程序化；`createMaterials()` | E2E 无外部请求；视觉 rubric D2 | 全部渲染截图、材料导则 |
| 16 | 三模式：自由漫游、总览、8 段 90 秒导览 | `src/main.js` `walk/orbit/tour` 状态；`TOUR` | E2E 模式切换、总览缩放、导览 0:45 与 1:30；数据测试总时长 90s | `01`、`02`、`04` 截图 |
| 17 | 自由漫游：WASD、Shift、Q/E、鼠标拖动、眼高 1.62m | `updateWalk()`、输入监听、`SITE.controls` | E2E 实际 Shift+W 6.8s、鼠标拖动改变朝向、碰撞；数据测试眼高 | `01` 截图 |
| 18 | 移动端 390×844、四向触摸键、布局不重叠 | `style.css` 媒体查询、`touchMove` | E2E 布局测量、触摸 pointerdown 驱动 z 20.60→18.58、桌面/移动视口 | `05-mobile-walk.png`、`05b-mobile-orbit.png` |
| 19 | 日照 07:00–18:00，默认 10:30，阴影/天空变化 | `setHour()`、`getSunDirection()`、`Sky` | E2E 滑杆到 16:30、状态读数；`07`/`16:30` 自检截图 | `02-overview.png`、`docs/verification.md` |
| 20 | 水平剖切 1.35m，去屋面/墙身上部，显示切面填充，可恢复 | `sectionPlane`、材质 `clippingPlanes`、`capsGroup`；切面盖板使用不参与裁剪的 `sectionCap` | E2E 开/关；诊断 `clippedMaterials=36`、`capsVisible`、`sectionCapClipped=0`；数据测试剖切高度 | `03-section.png` |
| 21 | 8 个标注，可开关，名称与关键数据 | `LABELS`、8 个 CSS2D 编号锚点 + 左侧固定标注清单、`setLabels()` | 数据测试 8 个 label；E2E 开关后 8 个清单项 + 8 个编号点可见，DOM 包围盒两两无重叠 | `02b-overview-labels.png` |
| 22 | 重置恢复起点、10:30、关闭标注/剖切、停止导览 | `resetBtn` 处理与 `reset()` | E2E 重置后状态断言 | — |
| 23 | 运行时零外部网络；本地资源；无控制台 error | `index.html` 无外链；程序化材质；字体栈 | E2E 请求监听 0 外部，`consoleErrors=0`，`pageErrors=0`；SOURCES 检索 | `docs/test-report.json` |
| 24 | 性能：≤300 draw calls、≤150k 三角面、≤350KB gzip | 静态合并 `mergeStaticGeometry()`；`build` 输出 | E2E 诊断 151 calls/50,438 tris；Vite 构建 JS 168.63KB gzip + CSS 3.56KB | `docs/verification.md` §4 |
| 25 | 至少 8 株场地乔木（不含古樟）+ 远景层次 | `SITE_TREES`（10 株）、`addDistantForest`、`addMountainRidge` | 数据测试「…场地树…」内断言 `SITE_TREES.length >= 8`；视觉 rubric D4 | `02-overview.png`、总平面图 |
| 26 | 数据/浏览器测试与结果 | `tests/geometry.test.js`、`scripts/e2e.mjs` | 9/9、39/39；`npm test`、`npm run test:e2e` | `docs/test-report.json` |
| 27 | 来源、许可、字体/依赖边界 | `SOURCES.md`、`ASSETS-LICENSE.md`、`LICENSE` | 检索无外部图片/模型/字体；依赖版本锁定；双许可 | 源文件表 |
| 28 | 独立能力附件（非本单验收） | `samples/tea-pavilion/` | `npm run sample:test` 13/13；0 外部请求 | `samples/tea-pavilion/screenshot*.png` |
| 29 | 内装避免墙面穿模/共面（卫生间西墙）与书架朝向 | `ARCHIVE_SHELF` 数据集、`src/scene.js` 书架背板靠墙、层板/书向西展开 | 单元测试断言书架/书/背板不越过 archive-wc 墙内面，并校验向西展开；E2E 固定机位截图 | `07-wc-west-wall.png` |

## 未覆盖 / 仅人工或未验证的项

- D 类视觉审美由独立评审者按固定机位判定；作者自检不等同于独立专业评审（见 rubric 第 5 节）。
- 实体手机、Safari/Firefox、真实 GPU 性能、屏幕阅读器未实测（见 `docs/verification.md` §6）。
- 施工图、BIM、结构/机电/能耗与专业日照分析不在范围；太阳轨迹为教学化展示。
- 独立能力样例是能力附件，不进入本单验收、不计分，也不替代主交付的 32 项计分条目与必过项。

## 2026-12-28 买方补充：L1–L4 映射

买方补充的全局光照与交付验收（详见 `rubric.md` 第 6 节、`docs/lighting-preview.md`）逐条映射为是/否必过补充项：

- L1 间接光/室内外过渡：`src/scene.js` 的 PMREM 环境、半球/环境底光、7 盏室内补光与太阳软阴影；证据 `02-overview.png`、`06-overview-1630.png`、`04-tour-gallery.png`。
- L2 漫游不穿墙/空间连贯：`scripts/e2e.mjs` 的真实 Shift+W 行走、碰撞检查与 `reachability()` BFS；证据见 `docs/test-report.json`。
- L3 材质比例与层次：`src/textures.js`、`input/drawings/03-material-palette.svg`、D1–D4 视觉评审表。
- L4 干净环境运行：README 的 `npm ci → build → preview`、`npm test`、`npm run test:e2e`、`npm run sample:test`、`npm run verify:manifest`；默认 151 calls / 50,438 triangles。

这四项按 `rubric.md` 第 6 节只记是/否，全部为“是”才通过，不改变原 100 分制。
