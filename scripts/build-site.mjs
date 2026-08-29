import { cp, mkdir, rm } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(fileURLToPath(new URL("../", import.meta.url)));
const output = path.join(root, "dist");

const publishPaths = [
  "index.html",
  "assets/app.js",
  "assets/styles.css",
  "assets/images",
  "data/questions.json",
  "vendor/katex"
];

await rm(output, { recursive: true, force: true });
await mkdir(output, { recursive: true });

for (const relativePath of publishPaths) {
  const source = path.join(root, relativePath);
  const destination = path.join(output, relativePath);
  await mkdir(path.dirname(destination), { recursive: true });
  await cp(source, destination, { recursive: true });
}

console.log(`网站发布文件已生成：${output}`);
