import { access, readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import katex from "../vendor/katex/katex.min.js";

const root = resolve(fileURLToPath(new URL("..", import.meta.url)));
const dataPath = resolve(root, "data/questions.json");
const errors = [];
const expectedChapters = [
  "第一章 钢的热处理原理",
  "第二章 钢的热处理工艺",
  "第三章 工业用钢",
  "第四章 有色金属及合金"
];
const expectedTypes = ["名词解释", "选择题", "填空题", "判断题", "综合题"];

function asArray(value) {
  if (Array.isArray(value)) return value;
  if (value && typeof value === "object") return [value];
  return [];
}

function checkMath(text, location) {
  if (typeof text !== "string") return;
  const remaining = text.replace(/\\\[([\s\S]*?)\\\]|\\\(([\s\S]*?)\\\)/g, (_, display, inline) => {
    try {
      katex.renderToString(display ?? inline, { displayMode: display !== undefined, throwOnError: true, strict: "ignore" });
    } catch (error) {
      errors.push(location + " 的公式无法显示：" + error.message);
    }
    return "";
  });
  if (/\\[()[\]]/.test(remaining)) errors.push(location + " 的公式定界符不匹配");
}

function collectImages(question, parts) {
  const directFields = [
    "image",
    "images",
    "formulaImages",
    "answerImage",
    "answerImages",
    "answerFormulaImages",
    "analysisImages",
    "analysisFormulaImages"
  ];
  const images = directFields.flatMap((field) => {
    const value = question[field];
    if (!value) return [];
    return Array.isArray(value) ? value : [value];
  });
  for (const part of parts) {
    for (const field of ["images", "formulaImages"]) {
      const value = part?.[field];
      if (value) images.push(...(Array.isArray(value) ? value : [value]));
    }
  }
  return images.map((image) => typeof image === "string" ? image : image?.src).filter(Boolean);
}

let questions;
try {
  questions = JSON.parse(await readFile(dataPath, "utf8"));
} catch (error) {
  console.error(`无法解析 ${dataPath}: ${error.message}`);
  process.exit(1);
}

if (!Array.isArray(questions)) {
  console.error("题库根节点必须是数组");
  process.exit(1);
}

const ids = new Set();
const normalizedQuestions = new Map();
for (const [index, question] of questions.entries()) {
  const location = `第 ${index + 1} 条`;
  for (const field of ["id", "chapter", "type"]) {
    if (typeof question[field] !== "string" || !question[field].trim()) {
      errors.push(`${location} 缺少有效的 ${field}`);
    }
  }
  if (question.id !== String(index + 1)) {
    errors.push(`${location} 的编号应为 ${index + 1}，实际为 ${question.id || "空"}`);
  }
  if (Object.hasOwn(question, "source") || Object.hasOwn(question, "sourceUrl")) {
    errors.push(`${location}（${question.id || "无 ID"}）不应包含来源字段`);
  }
  if (!question.question && !question.questionMath && !question.questionBlocks) {
    errors.push(`${location}（${question.id || "无 ID"}）缺少题目内容`);
  }
  if (!question.answer && !question.answerMath && !question.answerBlocks) {
    errors.push(`${location}（${question.id || "无 ID"}）缺少答案`);
  }
  if (!question.analysis && !question.analysisMath && !question.analysisBlocks) {
    errors.push(`${location}（${question.id || "无 ID"}）缺少解析`);
  }
  if (/\[\[(?:EQ|IMG):/i.test(JSON.stringify(question))) {
    errors.push(`${location}（${question.id || "无 ID"}）仍含未转换的 Word 对象占位符`);
  }
  for (const [field, value] of Object.entries(question)) {
    if (typeof value === "string" && [...value].some((character) => character.charCodeAt(0) < 32)) {
      errors.push(`${location}（${question.id || "无 ID"}）的 ${field} 含控制字符`);
    }
  }
  if (ids.has(question.id)) errors.push(`${location} 存在重复 ID：${question.id}`);
  ids.add(question.id);

  const normalizedQuestion = String(question.questionMath || question.question || "")
    .replace(/\\[()[\]]/g, "")
    .replace(/[\s，。、“”‘’；：？！,.!?;:'\"（）()【】[\]]/g, "")
    .toLowerCase();
  if (normalizedQuestion) {
    if (normalizedQuestions.has(normalizedQuestion)) {
      errors.push(question.id + " 与 " + normalizedQuestions.get(normalizedQuestion) + " 的题干重复");
    } else {
      normalizedQuestions.set(normalizedQuestion, question.id);
    }
  }

  const labels = asArray(question.options).map((option, optionIndex) => typeof option === "string" ? String.fromCharCode(65 + optionIndex) : String(option.label || ""));
  if (labels.some((label) => !label)) errors.push(`${question.id} 存在无标签选项`);
  if (new Set(labels).size !== labels.length) errors.push(`${question.id} 存在重复选项标签`);
  if (question.type === "选择题") {
    const answers = [...new Set(String(question.answer || "").toUpperCase().match(/[A-Z]/g) || [])];
    if (!answers.length || answers.some((answer) => !labels.includes(answer))) {
      errors.push(`${question.id} 的选择题答案与选项标签不匹配`);
    }
  }
  if (question.type === "判断题" && !["对", "错"].includes(String(question.answer || "").trim())) {
    errors.push(`${question.id} 的判断题答案必须是“对”或“错”`);
  }

  const parts = ["questionBlocks", "answerBlocks", "analysisBlocks", "options"].flatMap((field) => asArray(question[field]));
  for (const field of ["question", "answer", "analysis"]) {
    checkMath(question[field + "Math"] || question[field], location + " " + field);
  }
  for (const part of parts) {
    checkMath(typeof part === "string" ? part : part?.mathText || part?.text, location);
  }
  for (const imagePath of collectImages(question, parts)) {
    if (/^(?:https?:|data:)/i.test(imagePath)) continue;
    try {
      await access(resolve(root, imagePath));
    } catch {
      errors.push(`${question.id} 引用了不存在的图片：${imagePath}`);
    }
  }
}

if (errors.length) {
  console.error(`题库检查失败，共 ${errors.length} 个问题：`);
  errors.forEach((error) => console.error(`- ${error}`));
  process.exit(1);
}

const chapters = new Set(questions.map((question) => question.chapter));
const types = new Set(questions.map((question) => question.type));
if (chapters.size !== expectedChapters.length || expectedChapters.some((chapter) => !chapters.has(chapter))) {
  console.error(`章节设置不符合要求：应为 ${expectedChapters.join("、")}`);
  process.exit(1);
}
if (types.size !== expectedTypes.length || expectedTypes.some((type) => !types.has(type))) {
  console.error(`题型设置不符合要求：应为 ${expectedTypes.join("、")}`);
  process.exit(1);
}
console.log(`题库检查通过：${questions.length} 题，${chapters.size} 章，${types.size} 种题型。`);
