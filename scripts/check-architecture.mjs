import { readdir, readFile } from "node:fs/promises";
import { dirname, isAbsolute, join, relative, resolve, sep } from "node:path";
import ts from "typescript";

const root = resolve("src");
const layers = ["shared", "entities", "features", "widgets", "views", "app"];
const slices = new Set(["entities", "features", "widgets", "views"]);
const controls = new Set(["button", "input", "select", "textarea", "dialog"]);
const errors = [];

async function scan(dir) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const file = join(dir, entry.name);
    if (entry.isDirectory()) await scan(file);
    else if (/\.(ts|tsx)$/.test(file)) await check(file);
  }
}
async function check(file) {
  const parts = relative(root, file).split(sep);
  const [from, slice] = parts;
  const source = ts.createSourceFile(file, await readFile(file, "utf8"), ts.ScriptTarget.Latest, true, file.endsWith(".tsx") ? ts.ScriptKind.TSX : ts.ScriptKind.TS);
  function dependency(specifier) {
    const targetPath = specifier.startsWith("@/") ? resolve(root, specifier.slice(2)) : specifier.startsWith(".") ? resolve(dirname(file), specifier) : null;
    if (!targetPath) return;
    const rel = relative(root, targetPath);
    if (rel.startsWith("..") || isAbsolute(rel)) return;
    const [to, targetSlice, ...rest] = rel.split(sep);
    if (!layers.includes(from) || !layers.includes(to)) return;
    const internalSlice = from === to && slice === targetSlice;
    const crossEntityApi = from === "entities" && to === "entities" && rest.length === 2 && rest[0] === "@x" && rest[1] === slice;
    if (layers.indexOf(to) > layers.indexOf(from) || (from === to && slices.has(from) && !internalSlice && !crossEntityApi) || (slices.has(to) && !internalSlice && !crossEntityApi && rest.length > 0))
      errors.push(`${file}: invalid dependency ${specifier}`);
  }
  function visit(node) {
    if ((ts.isImportDeclaration(node) || ts.isExportDeclaration(node)) && node.moduleSpecifier && ts.isStringLiteral(node.moduleSpecifier)) dependency(node.moduleSpecifier.text);
    if (ts.isCallExpression(node) && (node.expression.kind === ts.SyntaxKind.ImportKeyword || (ts.isIdentifier(node.expression) && node.expression.text === "require")) && node.arguments.length === 1 && ts.isStringLiteral(node.arguments[0])) dependency(node.arguments[0].text);
    if (!file.startsWith(join(root, "shared", "ui") + sep) && (ts.isJsxOpeningElement(node) || ts.isJsxSelfClosingElement(node)) && ts.isIdentifier(node.tagName) && controls.has(node.tagName.text)) errors.push(`${file}: use a shared interactive control instead of <${node.tagName.text}>`);
    ts.forEachChild(node, visit);
  }
  visit(source);
}
await scan(root);
if (errors.length) { console.error(errors.join("\n")); process.exitCode = 1; }
else console.log("Architecture boundaries and shared interactive controls: OK");
