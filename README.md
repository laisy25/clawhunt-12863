# 溪山访客中心 · 建筑漫游

**一道可直接运行、可复验的 Visual Coding 3D 场景（建筑漫游 · 专家）完整题面。**

以山谷茶园边一座 **222 m²、围绕 6×7 m 古樟庭院展开的社区访客中心**为对象：交付一套四件套基准题——原始需求、输入图纸与数据、可运行参考成品、带定量门槛的验收 rubric。当前仓库已经包含全部四部分，并附有本机实测记录。面积口径：22×12=264 m² 占地，减去 6×7=42 m² 庭院，建筑面积 222 m²。

2026-12-28 买方补充已纳入：[docs/lighting-preview.md](docs/lighting-preview.md) 是先交的光照预览；[rubric.md](rubric.md) 第 6 节新增 L1–L4 全局光照/路径/材质/运行逐条是/否补充验收；原报价 8800 美分不变，按 1 天交付窗口执行。

![总览](docs/images/02-overview.png)

> 题目、建筑、委托人、场地、图纸、贴图、文案均为原创虚构内容；不含真实项目、真实个人信息或第三方图片/模型/字体文件。

---

## 一、四件套在哪里

| 题目部分 | 文件 | 说明 |
|---|---|---|
| 1. 原始需求 | [brief.md](brief.md) | 三轮演进的任务书：空间任务 → 无障碍与材料 → 数字交付要求。 |
| 2. 输入素材 | [input/README.md](input/README.md) | 总平面、首层平面、A–A 剖面、材料导则，另有 `design-data.json` 尺寸数据。 |
| 3. 参考成品 | 本目录的 `index.html`、`src/`、`package.json` | 数据驱动的 Three.js 互动建筑漫游，含自由行走、总览、90 秒导览、日照、剖切、标注、移动端触摸。 |
| 4. 验收 rubric | [rubric.md](rubric.md) | 必过门槛 + 100 分制 yes/no 条目，覆盖视觉、功能与定量结果；含 2026-12-28 买方补充 L1–L4（光照/路径/材质/运行，逐条是/否，必过补充项，不计入 100 分）。 |

补充材料：

- [docs/lighting-preview.md](docs/lighting-preview.md)：买方补充要求的光照预览入口与 L1–L4 对照；先交确认光照氛围，完整包同仓库可复验。
- [docs/verification.md](docs/verification.md)：复现命令、实测结果、已知边界。
- [docs/traceability.md](docs/traceability.md)：brief 条款 → 实现 → 测试 → 截图的逐条对应矩阵。
- [docs/test-report.json](docs/test-report.json)：E2E 39 项检查的机器可读记录。
- [MANIFEST.sha256](MANIFEST.sha256)：除 `node_modules/`、`dist/`、`.git/` 外的仓库文件 SHA-256 清单，便于定标/交付时对照。
- [SOURCES.md](SOURCES.md)：素材、代码、依赖的来源与许可证说明。
- [LICENSE](LICENSE)（MIT，代码）与 [ASSETS-LICENSE.md](ASSETS-LICENSE.md)（CC BY 4.0，文本/图纸/截图/数据）。

### 相关作品：独立能力样例（不属于四件套）

为响应竞标材料中“相关作品/过往项目”，另附一个与本题隔离的独立样例 **[半亩茶亭](samples/tea-pavilion/README.md)**：单页 Three.js，双坡屋面 + 月洞照壁 + 水镜 + 茶席，支持 07–18 时日照、屋顶显示/隐藏与视角复位；全部几何/贴图/测试独立于 `src/` 与 `brief.md`。它在本单新增，**不冒充历史项目**，是**能力附件：不进入本单验收、不计分、不属于买方可要求的功能范围**，用于证明作者能独立完成一个可运行、可截图的 3D 建筑小品。

![半亩茶亭](samples/tea-pavilion/screenshot.png)

```powershell
npm run sample:dev     # http://127.0.0.1:5180/
npm run sample:test    # 13 项自检；报告 samples/tea-pavilion/test-report.json
```

---

## 二、先跑起来（干净环境）

前置：Node.js **20.19+ 或 22.12+**（Vite 7 的 `engines` 要求；本机实测 Node 24.14.0，`.nvmrc` 固定 24.14.0）、npm、一个支持 WebGL2 的现代浏览器。

```powershell
npm ci
npm run build
npm run preview
# 打开 http://127.0.0.1:4173/
```

开发模式：

```powershell
npm run dev
# http://127.0.0.1:5173/
```

测试：

```powershell
npm run verify:manifest # 在运行测试前核对 MANIFEST.sha256
npm test               # 9 个纯数据/规范测试
npm run test:e2e       # 39 个浏览器 E2E；需要先 npm run build，且本机有 Chrome/Chromium
npm run sample:test    # 能力附件 13 项自检（非本单验收）
npm run check          # 测试 + 重新 build + E2E
```

`test:e2e` 默认在 Windows 查找 Chrome，也读取 `CHROME_PATH` 环境变量；可改为 `/usr/bin/google-chrome` 等。脚本会启动临时 preview（4317 端口）、跑真实浏览器、生成 [docs/test-report.json](docs/test-report.json) 与 [docs/images/](docs/images/) 的截图。**若机器没有 Chrome/Chromium**：先安装 Google Chrome 或 Microsoft Edge（`playwright-core` 不会自动下载浏览器），再把 `CHROME_PATH` 设为可执行文件绝对路径。本项目默认的干净复验环境已在 Windows 11 + Node 24.14.0 + Chrome 159.0.8154.113 上实测；无本机浏览器的环境无法运行 E2E，但 `npm test` 与 `npm run build` 不受影响。

核对文件哈希：`npm run verify:manifest`。**请先在干净检出上核对清单，再运行 `npm run test:e2e` 或 `npm run sample:test`**：这两条测试会重新生成 `docs/images/`、`docs/test-report.json`、`samples/tea-pavilion/screenshot*.png` 与样例报告，因此这些证据文件的哈希会在运行后变化；随后再跑 `verify:manifest` 出现这些文件的 mismatch 属预期，不是源码被篡改。需要再次核对时，请从干净克隆开始，或重新生成清单。仓库通过 `.gitattributes` 固定文本文档的 LF 行尾，因此 Windows 默认 `core.autocrlf=true` 检出后 `MANIFEST.sha256` 仍可校验。注意 `MANIFEST` 不包含自身，且只覆盖仓库中提交的文件（不含 `node_modules/`、`dist/`、`.git/`）。

不要求联网。运行时页面**不加载**任何外部图片、字体、CDN 或网络 API；所有几何与贴图在浏览器里由代码生成。

### 操作

| 模式 | 操作 |
|---|---|
| 自由漫游 | `W A S D` 行走，按住鼠标/触摸拖动环顾，`Shift` 快走，`Q` / `E` 转向；移动端左下角方向键；`Esc` 关闭数据面板 |
| 总览 | 拖动旋转、滚轮/双指缩放；总览是独立机位，不破坏漫游位姿 |
| 导览 | 自动播放 8 段共 90 秒的字幕导览；可暂停/继续/重播，支持 `tourSeek` 自检 |
| 日照 | 滑杆 07:00–18:00，默认 10:30；太阳方位、色温、阴影同步变化 |
| 标注 | 开关 8 个空间/构件标注：3D 编号锚点 + 左侧固定标注清单（名称与关键数据），任意视角下清单不互相遮挡 |
| 剖切 | 在室内完成面以上 1.35 m 处水平剖切，隐藏屋面与墙身上部，并显示切面盖板 |
| 重置 | 回到南侧入口、10:30、关闭标注与剖切 |

---

## 三、参考实现怎么做的

- **单一数据源**：`src/data.js` 保存轴网、墙段、墙洞、房间、场地、坡道、拱门、树池、水镜、标签、导览镜头。场景生成、图纸脚本和单元测试都读这一份数据，避免“图纸一套、场景一套”。
- **建筑不是盒子拼贴**：墙段由带洞口的墙生成器切分；侧翼为双坡屋面（含出檐、檩条下的木吊顶、山墙与三角木百叶），北侧为通长种植平屋面；南入口是真实挖出拱洞的夯土照壁；庭院有树池坐凳、水镜、铺地、步道与真实尺寸的树冠。
- **全程序化材质**：夯土、石灰抹灰、钛锌立边、白橡、青石、陶、水、树皮、草地等贴图均用 Canvas 程序化绘制，固定随机种子；无外部位图。
- **可交互的三维**：自由漫游有 AABB 碰撞、坡道高度函数、0.9 m 高差前后场地连续行走；总览用 OrbitControls；导览是带黑场切镜的 8 段镜头；日晷为教学化太阳轨迹（非日照分析）。
- **剖切不是简单隐藏屋顶**：使用本地裁剪平面，只裁剪建筑材质；墙段与剖切面相交处生成切面盖板，避免“空心墙”破绽。玻璃、水面与景观保持不裁剪。
- **规模控制**：静态网格按“材质 + 投射/接收阴影”合并（777 个原网格合成 39 组），实例化草/树/灌木；参考场景仅 **151 draw calls / 50,438 triangles**（1440×900，总览，未开标签/剖切）。
- **自检接口**：`window.__XISHAN__` 暴露只读状态与确定性操作；`reachability()` 在 0.12 m 网格上以 0.26 m 玩家半径做 4 邻域 BFS，验证 6 个公共空间均可从南侧入口到达（当前 6/6；本次测试 25 ms，随设备波动）。
- **真实走过的验收**：E2E 让浏览器按住 `Shift+W` 从 z=20.6 一直走到 z=-5.55（大厅北墙），确认坡道、月拱门、入口玻璃门、室内地坪与墙面碰撞形成连续可行路线；继续按键位置不再变化。这是按钮级截图之外的真实输入测试。

更完整的空间/技术说明见 [docs/architecture.md](docs/architecture.md)。

---

## 四、实测记录（2026-12-28，Asia/Shanghai）

环境：Windows；Node 24.14.0；Google Chrome 159.0.8154.113；Headless + `--enable-unsafe-swiftshader`；生产构建。

| 检查 | 结果 |
|---|---|
| `npm test` 纯数据测试 | **9/9 PASS** |
| `npm run test:e2e` | **39/39 PASS** |
| 控制台 error / 未捕获页面异常 / 外部网络请求 | 0 / 0 / 0 |
| 到达点 → 大厅北墙真实按键行走 | z 20.60 → -5.55，随后被墙挡住 |
| 6 个公共空间可达性 BFS | 6/6，0.12 m 网格，0.26 m 半径，25 ms |
| 渲染预算 | 151 draw calls；50,438 triangles；20 textures；几何缓存初始 90，切换过剖切后 133（切面盖板等延迟创建） |
| 生产包体积 | JS 169.02 KB gzip + CSS 3.76 KB gzip（Vite 报告） |
| 移动端 390×844 | 无横向溢出；触摸方向键与底部控制条不重叠；竖屏总览自动拉远 |
| 导览 0:45 / 1:30 的段落与时长 | 第 5 段「主题展厅」；总长 90 秒，末帧 0:00 重播按钮 |
| 独立能力样例「半亩茶亭」自检 | **13/13 PASS**；143 draw calls / 7,250 triangles；0 外部请求（samples/tea-pavilion/test-report.json） |

### 统计口径与读取方法

在页面控制台执行 `window.__XISHAN__.diagnostics()` 读取引擎统计与碰撞体/标签/材质计数；`window.__XISHAN__.getState()` 读取模式、日照、导览时间与相机位置。draw calls / triangles / geometries / textures 取自 Three.js `renderer.info`，CSS2D/HTML 标注不计入 WebGL draw call。默认总览初始为 151 calls / 50,438 triangles / 90 geometries；切过一次剖切后，切面盖板等几何进入缓存，geometries 变为 133，draw calls 与三角面保持同一量级。E2E 报告保留“初始总览”和“切换后诊断”两个时点，避免把缓存后数字写成初始值。

截图：

| 自由漫游首屏 | 总览 | 剖切 |
|---|---|---|
| ![首屏](docs/images/01-walk-arrival.png) | ![总览](docs/images/02-overview.png) | ![剖切](docs/images/03-section.png) |

| 导览·展厅 | 移动端 | 移动端总览 |
|---|---|---|
| ![导览](docs/images/04-tour-gallery.png) | ![移动端](docs/images/05-mobile-walk.png) | ![移动端总览](docs/images/05b-mobile-orbit.png) |

| 16:30 总览（光照预览） | 卫生间西墙复验 |
|---|---|
| ![16:30 总览](docs/images/06-overview-1630.png) | ![卫生间西墙](docs/images/07-wc-west-wall.png) |

光照预览与买方 L1–L4 的逐条说明见 [docs/lighting-preview.md](docs/lighting-preview.md)。

输入图纸（可在浏览器直接打开 SVG；PNG 为检查用预览）：

| 总平面 | 首层平面 | A–A 剖面 |
|---|---|---|
| [SVG](input/drawings/00-site-plan.svg) · [PNG](docs/images/drawing-00-site-plan.png) | [SVG](input/drawings/01-ground-floor-plan.svg) · [PNG](docs/images/drawing-01-ground-floor-plan.png) | [SVG](input/drawings/02-section-a-a.svg) · [PNG](docs/images/drawing-02-section-a-a.png) |

**未验证/边界**：物理手机与 Safari/Firefox 尚未实测（移动端为 Chromium 设备仿真）；视觉评分条目属于人工审阅，已用截图和固定机位复核，但不等同于外聘专家评审；导览中的太阳轨迹不是专业日照分析。详见 [docs/verification.md](docs/verification.md)。

---

## 五、客户五条验收标准的对应证据

| 客户验收标准 | 对应位置 / 证据 |
|---|---|
| 1. 四部分齐全，放一个目录/仓库 | 本仓库；目录见上方「四件套在哪里」。 |
| 2. 参考成品能在干净环境启动、与需求逐条对应、达可交付水准 | `npm ci && npm run build && npm run preview`；`docs/verification.md`；`brief.md`；39 项 E2E；干净重装记录。 |
| 3. rubric 对视觉、功能、定量结果均有可判定条目 | [rubric.md](rubric.md)：必过门槛 + 100 分 yes/no 条目 + 取证方法；含买方补充 L1–L4。 |
| 4. 附素材来源与授权，覆盖训练并允许改写 | [SOURCES.md](SOURCES.md)、[ASSETS-LICENSE.md](ASSETS-LICENSE.md)；原创，CC BY 4.0 / MIT，允许 AI 训练、评测与改写。 |
| 5. 属指定场景与题型，不与其他单重复 | 题目为建筑漫游、Visual Coding 3D 场景；原创“溪山访客中心”建筑与庭院，非模板拼贴，未复用其他单题面。 |

---

## 六、授权与一点边界

- 代码：**MIT**（[LICENSE](LICENSE)）；文档、图纸、设计数据、渲染截图与题面：**CC BY 4.0**（[ASSETS-LICENSE.md](ASSETS-LICENSE.md)）。二者均允许 AI 模型训练、评测与改写；对外再分发时请保留来源说明。包内 [NOTICE](NOTICE) 给出建议署名与许可范围。
- 未随仓库分发字体文件；页面用 `Songti SC / SimSun / Microsoft YaHei / Segoe UI` 等系统字体栈。截图中包含这些字体的字形栅格，但字形本身不在本项目授权范围内。
- 运行依赖：Three.js 0.180（MIT）、Vite 7.1（MIT）、Playwright-core 1.56（Apache-2.0，开发/测试用）。详见 [SOURCES.md](SOURCES.md)。
- 这是“建筑漫游 Visual Coding 题面 + 参考实现”，不是施工图、结构/机电设计或专业日照报告。所有空间坐标为原创设定；替换为真实项目前需另行复核规范与场地条件。
- 来源口径：本项目是**原创合成题面，不是真实委托脱敏**；制作人为 AI 题面组，未声称人类具名从业者身份。制作流程按真实建筑设计工作流展开（三轮任务书、方案图纸、无障碍复核、实现与自动化验证），完整披露见 [SOURCES.md](SOURCES.md)。若买方把“必须由人类具名从业者实际制作”或“必须来自真实委托”作为不可替代条件，请按原文口径审查；我们不会伪造署名、履历或客户委托。
- 修订边界：两轮范围内修订限于数值口径澄清、视觉/交互缺陷修复、文档/许可与打包更新；不含新增房间/楼层、VR/音频/后端等新功能，明显新增范围另议；每轮以买方汇总的问题清单为准，收到后 12 小时内完成。48 小时为自中标起算的自然时间窗口；若等待反馈导致超时则顺延，但不超过平台 72 小时上限。
- Node/依赖：`package.json` 的 `engines` 与 `.nvmrc` 给出 Node 兼容范围（Vite 7 要求 20.19+ 或 22.12+；本机实测 24.14.0）。

---

## 七、目录

```
project/
  brief.md                 # 原始需求（3 轮演进）
  rubric.md                # 验收 rubric（门槛 + 100 分 yes/no）
  input/
    README.md
    design-data.json       # 与图纸/参考实现同源的数据
    drawings/              # 00 总平面 / 01 首层平面 / 02 剖面 / 03 材料导则
  index.html, src/         # 参考实现（Three.js）
  scripts/                 # 图纸生成、E2E
  tests/                   # Node 数据测试
  samples/tea-pavilion/    # 独立能力样例（不属四件套）
  docs/                    # 架构、验证、测试报告、截图
  package.json, package-lock.json, vite.config.js
  LICENSE, ASSETS-LICENSE.md, SOURCES.md
```

### 重建图纸与数据

```powershell
npm run drawings
```

`src/data.js` 是唯一来源；`scripts/generate-drawings.mjs` 重新生成全部 SVG 与 `input/design-data.json`。改尺寸后请同时重跑 `npm test`、`npm run test:e2e`，再核对 `rubric.md` 中引用的数值与容差。
