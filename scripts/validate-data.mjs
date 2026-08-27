import { access, readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(fileURLToPath(new URL("..", import.meta.url)));
const dataPath = resolve(root, "data/questions.json");
const errors = [];

function asArray(value) {
  if (Array.isArray(value)) return value;
  if (value && typeof value === "object") return [value];
  return [];
}

function collectImages(question) {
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
  ["questionBlocks", "answerBlocks", "analysisBlocks"].forEach((field) => {
    asArray(question[field]).forEach((block) => {
      images.push(...asArray(block.images), ...asArray(block.formulaImages));
    });
  });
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
for (const [index, question] of questions.entries()) {
  const location = `第 ${index + 1} 条`;
  for (const field of ["id", "chapter", "type"]) {
    if (typeof question[field] !== "string" || !question[field].trim()) {
      errors.push(`${location} 缺少有效的 ${field}`);
    }
  }
  if (!question.question && !question.questionMath && !question.questionBlocks) {
    errors.push(`${location}（${question.id || "无 ID"}）缺少题目内容`);
  }
  if (ids.has(question.id)) errors.push(`${location} 存在重复 ID：${question.id}`);
  ids.add(question.id);

  const labels = asArray(question.options).map((option, optionIndex) => typeof option === "string" ? String.fromCharCode(65 + optionIndex) : String(option.label || ""));
  if (labels.some((label) => !label)) errors.push(`${question.id} 存在无标签选项`);
  if (new Set(labels).size !== labels.length) errors.push(`${question.id} 存在重复选项标签`);

  for (const imagePath of collectImages(question)) {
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
console.log(`题库检查通过：${questions.length} 题，${chapters.size} 章，${types.size} 种题型。`);
