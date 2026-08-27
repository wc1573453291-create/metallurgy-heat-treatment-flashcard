# 金属学与热处理刷题卡片

面向“金属学与热处理”课程复习的独立静态刷题网站。项目参考了材科基刷题卡片的使用流程，但代码、题库和浏览器数据均独立维护，不依赖也不修改原网站。

## 当前阶段

已完成基础框架，包含：

- 按章节练习、按题型练习和全题库随机练习
- 薄弱题标记与专项重刷
- 不学题库、单题恢复与整库恢复
- 题目列表、章节/题型筛选和关键词搜索
- 单选、多选、判断题即时判题
- KaTeX 公式渲染
- 题目、选项、答案、解析图片渲染
- 移动端适配和本地浏览器学习记录

`data/questions.json` 当前只放置少量框架验收题，正式题库将在后续阶段单独整理、校对和导入。

## 本地运行

需要 Node.js 18 或更新版本。

```powershell
npm run check
npm run dev
```

然后打开 `http://127.0.0.1:4173`。由于浏览器安全限制，不建议直接双击 `index.html` 打开。

## 目录结构

```text
.
├─ index.html                 页面结构
├─ assets/
│  ├─ styles.css              视觉样式
│  ├─ app.js                  刷题逻辑
│  └─ images/                 题目图片
├─ data/questions.json        独立题库
├─ scripts/
│  ├─ serve.mjs               本地静态服务器
│  └─ validate-data.mjs       题库结构检查
└─ vendor/katex/              本地 KaTeX 依赖及许可证
```

## 题库格式

基础字段如下：

```json
{
  "id": "mht-01-choice-001",
  "chapter": "第一章 金属与合金的晶体结构",
  "type": "选择题",
  "question": "题目纯文本",
  "questionMath": "含 \\(LaTeX\\) 的题目文本",
  "options": [{ "label": "A", "text": "选项" }],
  "answer": "A",
  "answerMath": "含 \\(LaTeX\\) 的答案文本",
  "analysis": "解析",
  "images": ["assets/images/example.svg"],
  "answerImages": []
}
```

公式使用 `\\(...\\)` 表示行内公式，使用 `\\[...\\]` 表示独立公式。图片路径应放在本仓库内，避免依赖原材科基网站。

## 数据隔离

学习记录使用 `metallurgy-heat-treatment-flashcard:v1:*` 命名空间写入浏览器 `localStorage`，不会读取或覆盖材科基网站的记录。

