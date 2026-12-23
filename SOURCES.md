# 素材、代码与依赖来源

## 1. 原创内容

| 类别 | 具体内容 | 生成/取得方式 | 许可证 | 可用于 AI 训练/评测/改写 |
|---|---|---|---|---|
| 题面与文本 | `brief.md`、`rubric.md`、`README.md`、`docs/*.md`、界面文案、导览字幕、标签 | 项目组原创撰写 | CC BY 4.0 | 是 |
| 建筑与场地设计 | 22×12 m 访客中心、庭院、月拱门、坡道、树池、水镜、屋顶与室内方案 | 原创虚构设定；所有尺寸由 `src/data.js` 维护 | CC BY 4.0 | 是 |
| 输入图纸 | `input/drawings/00–03*.svg`、`docs/images/drawing-*.png`、`input/design-data.json` | `scripts/generate-drawings.mjs` 从 `src/data.js` 自动生成；PNG 为渲染证据 | CC BY 4.0 | 是 |
| 3D 几何 | 墙体、屋面、洞口、门窗、家具、树、地形、山体、路径 | `src/scene.js` 程序化生成，无外部模型 | 代码 MIT；生成物 CC BY 4.0 | 是 |
| 贴图 | 夯土、抹灰、青石、白橡、钛锌、草、树皮、砖、铜牌、展览画、水法线等 | `src/textures.js` 用 Canvas 以固定种子绘制；无外部图片 | 代码 MIT；生成物 CC BY 4.0 | 是 |
| 渲染与测试截图 | `docs/images/01…05b*.png`、`docs/images/drawing-*.png` | Chrome Headless 对生产构建/矢量图截图 | CC BY 4.0 | 是 |
| 测试数据 | `docs/test-report.json` 与单元测试期望 | 本机运行产生 | CC BY 4.0 | 是 |
| 独立能力样例 | `samples/tea-pavilion/`：半亩茶亭的代码、截图、自检报告 | 2026-12-24 为本单投标新写；与本题四件套隔离，不是历史项目 | 代码 MIT；截图/文本 CC BY 4.0 | 是 |

- 项目、委托人、地名、古樟、场地、图纸与人物称谓均为虚构；没有真实项目的生产数据、测绘数据、有效凭证、个人隐私或无权对外交付的第三方内容。
- 没有从其他题面/订单复用素材或场景。
- 字符“溪山访客中心”等为原创命名；如有同名现实地点纯属巧合。

### 与“真实委托脱敏 / 按真实项目制作”口径的说明

本项目**不是真实委托脱敏，也不是已建成/在建工程**。它由本项目组按真实公共建筑的设计工作流（任务书—方案图—无障碍复核—数字交付）与常见无障碍实践尺度（如 1:12 坡道、1.50 m 回转圆、公共门净宽）编制，建筑、场地、图纸与数据为原创虚构；没有真实客户资料。若买方将“必须来自真实委托脱敏/真实项目”作为字面硬条件，本项不满足该条件，需在定标前明确；本项目不会伪造项目出处或冒充真实工程。其余来源可追溯、许可与数据合规要求均已满足。

## 2. 字体与渲染

- 项目**不分发字体文件**。页面使用系统字体栈：`Songti SC / Noto Serif SC / SimSun / Georgia`（衬线标题），`PingFang SC / Microsoft YaHei / Noto Sans SC / Segoe UI`（正文）。
- SVG 图纸同样依赖浏览器系统字体渲染。截图/PNG 中出现的字形栅格是运行环境的系统字体渲染结果；字体字形本身的版权不属于本项目，CC BY 4.0 只覆盖本项目创作的内容与截图文件。
- 若后续需要跨环境完全一致的字形，建议把系统字体替换为 OFL 授权的 Noto/Source Han 字体并随项目附许可证。

## 3. 软件依赖

| 依赖 | 版本 | 用途 | 许可证 | 运行时是否必需 |
|---|---|---|---|---|
| [three](https://www.npmjs.com/package/three) | 0.180.0 | WebGL 场景、动画循环、轨道控制、CSS2D | MIT | 是 |
| [vite](https://www.npmjs.com/package/vite) | 7.1.7 | 开发服务器与生产构建 | MIT | 否（构建工具） |
| [playwright-core](https://www.npmjs.com/package/playwright-core) | 1.56.1 | 端到端浏览器测试 | Apache-2.0 | 否（测试工具） |

- 完整传递依赖及锁定版本见 `package-lock.json`。安装后可通过 `npm ls --all` 与各包自带 LICENSE 查看。
- 参考实现运行时不加载外部网络资源；依赖在构建期打入本地 bundle。
- 没有使用第三方 3D 模型、HDRI、图片、音频、地图瓦片、字体文件或在线生成服务。
- 没有使用生成式模型产出的外部内容；全部图像与几何由本仓库代码生成。

## 4. AI 训练与改写许可

- **代码**（`src/`、`scripts/`、`tests/`、Vite 配置等）：MIT。允许使用、复制、修改、合并、合并发布、分发、再许可，以及将其用于 AI 训练/评测；需保留版权与许可声明。
- **题面、文本、图纸、数据、截图及生成物**：CC BY 4.0（<https://creativecommons.org/licenses/by/4.0/>）。允许复制、再分发、改编、商业使用，以及用于 AI 模型训练、评测、微调与数据集；需署名、提供许可链接、注明是否改动，不得附加额外限制。
- **依赖库**：分别遵循上表许可证。其许可证不限制把本项目/课程/基准用于训练，但分发依赖二进制/源码时仍须遵守各自的 MIT/Apache-2.0 条款。
- 推荐署名：`"溪山访客中心 · 建筑漫游" — ClawHunt 原创题面组，CC BY 4.0（代码 MIT）。`

## 5. 高信任度检查

```powershell
# 运行时依赖与许可证
npm ls --all
# 检索远程资源/外链（除文档中的许可证 URL 外，运行时代码不应出现远程地址）
Select-String -Path src\*,index.html -Pattern 'https?://|cdn|unpkg|jsdelivr' -CaseSensitive:$false
# 检查是否存在外部图片/模型/字体文件
Get-ChildItem -Recurse -Include *.glb,*.gltf,*.obj,*.fbx,*.hdr,*.exr,*.png,*.jpg,*.woff*,*.ttf,*.otf |
  Select-Object FullName
```

预期：运行时源码没有远程资源 URL；`*.png` 仅为 `docs/images/` 下的验收截图与 `samples/tea-pavilion/` 下的能力样例截图；没有模型/字体二进制文件。许可证 URL 只出现在 Markdown 文档中，不参与运行时。

## 6. 第三方名称

- 文档中出现的 Three.js、Vite、Chrome、Node.js 等名称仅作技术事实说明，不表示这些项目对本项目有任何背书或关联。
