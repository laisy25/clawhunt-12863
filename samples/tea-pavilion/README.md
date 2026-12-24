# 半亩茶亭 · 独立能力样例

> 这是为本次投标补充的**独立能力样例 / 能力附件**，不是「溪山访客中心」题面四件套的一部分，**不进入本单验收、不计分、不属于买方可要求的功能范围**，也不冒充任何历史项目或真实委托。它与主交付题隔离：不引用 `src/data.js`、`brief.md` 或主参考实现的场景代码，只有 Three.js 依赖与同一作者的制作方式相同。

一个可在浏览器中旋转、缩放、切换日照与屋顶的茶亭小品：

- 一榀双坡钛锌屋面（真实厚度、檐口、木椽、脊瓦）；
- 一片带真实圆形洞口的月洞照壁（Shape + hole + Extrude）；
- 木柱、梁、茶席、茶器、吊灯、坐凳；
- 石台地、台阶、水镜（程序化水面法线）、两株主树、低矮灌木与远处山体；
- 07:00–18:00 日照滑杆，屋顶显示/隐藏，视角复位；支持鼠标/触摸拖动与滚轮缩放。

没有外部图片、模型、字体、HDRI 或音频；所有几何与纹理均由 `main.js` 程序化生成。总代码约 1 个 HTML、1 个 CSS、1 个 JS，外加独立测试脚本。

![屋顶可见](screenshot.png)
![屋顶隐藏，月洞照壁与台地露出](screenshot-open.png)

## 运行

在仓库根目录执行（复用根项目已安装的 `three` 与 `vite`）：

```powershell
npm run sample:dev
# 打开 http://127.0.0.1:5180/
```

测试（自行启动临时 Vite 服务与 Chrome）：

```powershell
npm run sample:test
# 输出 13 项检查；报告写入 samples/tea-pavilion/test-report.json
```

需要 Node 20.19+ 或 22.12+（Vite 7 的 `engines` 要求，本机实测 24.14.0）与本机 Chrome/Chromium；可用 `CHROME_PATH` 指定浏览器。第一次运行已在 Windows 11 + Node 24.14.0 + Chrome 159.0.8154.113（Headless + SwiftShader）下实测通过。

## 实测结果

| 检查 | 结果 |
|---|---|
| `npm run sample:test` | **13/13 PASS** |
| 控制台 error / 未捕获页面异常 / 外部网络请求 | 0 / 0 / 0 |
| 渲染统计（默认机位） | 143 draw calls；7,250 triangles；WebGL2 |
| 交互 | 滚轮缩放 19.40 → 15.40；日照 10:30→16:30；屋顶显示/隐藏/恢复 |
| 视口 | 1280×800，设备像素比 1 |

完整记录见 [test-report.json](test-report.json)。这里不把性能数字当作建筑题的质量证明；它只说明样例可运行、可观察、可复验。

## 文件

| 文件 | 说明 |
|---|---|
| `index.html` | 页面与 UI；无外部资源 |
| `style.css` | 响应式界面、低动态偏好 |
| `main.js` | 全部几何、程序化贴图、灯光、交互、`window.__PAVILION__` 诊断接口 |
| `screenshot.png` / `screenshot-open.png` | 固定机位截图 |
| `test.mjs` | Playwright 自检（13 项） |
| `test-report.json` | 最近一次自检报告 |
| `vite.config.js` | 独立根目录、5180/5181 端口 |

## 来源与授权

本样例为本次投标新写，由题面项目组原创；没有外部素材。代码 MIT；截图与文档 CC BY 4.0，可用于 AI 训练、评测与改写。详见仓库根目录 [SOURCES.md](../../SOURCES.md) 与 [ASSETS-LICENSE.md](../../ASSETS-LICENSE.md)。
