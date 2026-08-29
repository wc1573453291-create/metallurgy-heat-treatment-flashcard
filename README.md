# 金属学与热处理刷题卡片

面向“金属学与热处理”课程复习的独立静态刷题网站。页面布局、视觉风格和学习流程均参考材科基刷题卡片，但代码、题库、图片和浏览器学习记录独立维护，不依赖也不修改原材科基网站。

在线访问：[https://metallurgy-heat-treatment-flashcard.pages.dev/](https://metallurgy-heat-treatment-flashcard.pages.dev/)

推送到 GitHub 的 `main` 分支后，`.github/workflows/cloudflare-pages.yml` 会检查题库、生成精简的 `dist/` 发布目录，并自动部署到现有 Cloudflare Pages 项目。

## 当前题库

已整理 257 道可核对题目，全部带答案和解析。其中 181 题来自上传的《金属学与热处理习题（仅热处理部分）》，另有 76 题根据高校公开课程、实验资源与公开教材习题重新编写：

- 第一章 钢的热处理原理：78 题；合并原书第 7、8 章
- 第二章 钢的热处理工艺：79 题；以原书第 9 章为主
- 第三章 工业用钢：54 题；从综合练习筛选选材与热处理题
- 第四章 有色金属及合金：46 题；从合金时效和综合练习筛选

题型统一为名词解释、选择题、填空题、判断题和综合题；原“简答题、画图题、分析题、计算题、综合题”已合并为“综合题”。所有题目按当前题库顺序使用 `1`～`257` 的连续编号，网页和正式题库不展示来源信息。补充题参考多所高校及 MIT OpenCourseWare 的公开教学资源，题干、选项、答案和解析均按本题库的中文复习场景重新组织。

原 Word 文档中的旧 Equation 3.0 公式已重写为 KaTeX；可恢复且与热处理直接相关的曲线图已复制到本仓库。材科基相图、凝固、晶体结构等题目，以及文本或图像无法可靠恢复的题目，没有导入。具体整理记录见 [data/import-report.md](data/import-report.md)。

## 功能

- 按章节、按题型及全题库随机练习
- 薄弱题标记与专项重刷
- 不学题库、单题恢复与整库恢复
- 题目列表、章节/题型筛选和全文搜索
- 单选、多选、判断题即时判题
- 本地 KaTeX 公式与题目/答案/解析图片
- 移动端适配和本地浏览器学习记录

## 本地运行

需要 Node.js 18 或更新版本。

```powershell
npm run check
npm run dev
```

打开 `http://127.0.0.1:4173`。由于浏览器安全限制，不建议直接双击 `index.html`。

如需从维护脚本重新生成题库：

```powershell
npm run build:data
npm run check
```

## 目录结构

```text
.
├─ index.html
├─ assets/
│  ├─ styles.css
│  ├─ app.js
│  └─ images/                 本仓库题图
├─ data/
│  ├─ questions.json         正式独立题库
│  └─ import-report.md       导入与修订记录
├─ scripts/
│  ├─ build-question-bank.mjs
│  ├─ serve.mjs
│  └─ validate-data.mjs
└─ vendor/katex/             本地 KaTeX 及许可证
```

## 题库格式

每题至少包含 `id`、`chapter`、`type`、题干、答案和解析。公式字段使用 `questionMath`、`answerMath` 或 `analysisMath`，以 `\\(...\\)` 表示行内公式、`\\[...\\]` 表示独立公式；图片路径必须位于本仓库。

## 数据隔离

学习记录使用 `metallurgy-heat-treatment-flashcard:v1:*` 命名空间写入浏览器 `localStorage`，不会读取或覆盖材科基网站的记录。

## 宣传封面

适用于短视频和图文平台的 4:3、16:9、3:4 宣传封面位于 `assets/covers/`。对外发布建议使用文件名带 `-v2` 的网页风格版；具体尺寸与用途见 [封面说明](assets/covers/README.md)。
