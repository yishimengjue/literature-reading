# 文献阅读

面向没有读过论文的读者，用简短中文、框架图和可追溯证据解释预测研究。

首页直接展示第一篇论文，不设概览页。导航仅保留两个论文页面及充电负荷预测文献表；旧的第一篇论文链接继续有效。

网站：https://yishimengjue.github.io/literature-reading/

## 阅读内容

- **T-DGCN**：交通流周期特征与时空联合建模。出版社全文访问受限，明确标注为摘要级核验，不推测内部结构。
- **Context Parroting**：上下文检索与复制的强基线、贡献和边界。核对 arXiv v3（2026-03-29）。
- **充电负荷预测时长**：9篇全文核验文献，区分功率、能量、占用和车辆计数；每条时长有原句及定位。

本项目不是系统综述或实验复现。框架图为解读重绘。主表排除了数据源无法确认是EV充电的特征融合论文；详情见 research/crosscheck.json。

## 本地构建

需要 Node.js 22 或更新版本，无构建依赖安装步骤。

```sh
npm test
python3 -m http.server 4173 --directory dist
```

打开 http://localhost:4173 。GitHub Actions会在main推送后测试、构建并发布到GitHub Pages。

## 文件组织

- `src/pages/`：低阅读成本的页面正文。
- `src/assets/`：共享样式、图标和渐进式筛选逻辑。
- `content/charging.json`：发布表格使用的精选证据条目。
- `research/`：原始检索记录和交叉核验；检索到不代表入选，以content为准。
- `scripts/build.mjs`：静态生成。
- `tests/`：结构、证据完整性、时间换算、链接及浏览器行为测试。

浏览器测试使用Playwright。通过环境变量 `PLAYWRIGHT_MODULE` 指定可用的模块路径，`CHROME_PATH` 指定可用Chrome可执行文件，再运行 `node tests/browser.cjs`。也可在已安装Playwright及其浏览器的环境直接运行。设置 `SITE_URL` 可复核已发布站点。

## 来源与使用

内容核验日期：2026-12-08。仅保存必要短摘录和自行撰写的解读，不重新分发出版商全文。论文著作权归原作者/出版商，链接直达出版商或作者公开稿。
