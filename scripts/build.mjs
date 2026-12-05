/**
 * Zero-dependency build: Node 22's module.stripTypeScriptTypes() turns the
 * TypeScript slice into runnable ESM. No tsc/esbuild dependency needed, so the
 * package stays lightweight and every release's prepack build is instant.
 */
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { stripTypeScriptTypes } from "node:module";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const srcDir = join(root, "src");
const libDir = join(root, "lib");

mkdirSync(libDir, { recursive: true });

let count = 0;
for (const name of readdirSync(srcDir)) {
  if (!name.endsWith(".ts")) continue;
  const source = readFileSync(join(srcDir, name), "utf8");
  const js = stripTypeScriptTypes(source, { mode: "strip" });
  writeFileSync(join(libDir, name.replace(/\.ts$/, ".js")), js);
  count += 1;
}

// Keep the legacy placeholder entry so `main` remains valid.
writeFileSync(join(libDir, "index.js"), 'export * from "./editable-viewer-url.js";\n');
console.log(`built ${count} TS slice(s) into lib/`);
