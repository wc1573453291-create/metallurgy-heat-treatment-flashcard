# 金属学与热处理刷题卡片

面向“金属学与热处理”课程复习的独立静态刷题网站。页面布局、视觉风格和学习流程均参考材科基刷题卡片，但代码、题库、图片和浏览器学习记录独立维护，不依赖也不修改原材科基网站。

## 当前题库

已从《金属学与热处理习题（仅热处理部分）》整理 181 道可核对题目，全部带答案和解析：

- 第一章 钢的热处理原理：62 题；合并原书第 7、8 章
- 第二章 钢的热处理工艺：57 题；以原书第 9 章为主
- 第三章 工业用钢：34 题；从综合练习筛选选材与热处理题
- 第四章 有色金属及合金：28 题；从合金时效和综合练习筛选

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
