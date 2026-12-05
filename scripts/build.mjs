import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";

const root = fileURLToPath(new URL("../", import.meta.url));
const output = path.join(root, "dist");
// Never clobber plugin data: refuse a symlinked dist or a misplaced dist/data.
try {
  if (fs.lstatSync(output).isSymbolicLink()) throw new Error("Refusing to build into a symlinked dist directory.");
  try { fs.lstatSync(path.join(output, "data")); throw new Error("Refusing to build over dist/data."); }
  catch (error) { if (error.code !== "ENOENT") throw error; }
} catch (error) { if (error.code !== "ENOENT") throw error; }
fs.rmSync(output, { recursive: true, force: true });
fs.mkdirSync(output, { recursive: true });

const common = { absWorkingDir: root, bundle: true, target: "es2022", minify: true, legalComments: "eof",
  define: { "process.env.NODE_ENV": '"production"' }, jsx: "automatic" };
await build({ ...common, entryPoints: ["src/main.tsx"], outfile: path.join(output, "main.js"), format: "esm", platform: "browser" });
await build({ ...common, entryPoints: ["src/backend.ts"], outfile: path.join(output, "backend.cjs"), format: "cjs", platform: "node" });

// React Flow base styles first, then ours.
const flowCss = fs.readFileSync(path.join(root, "node_modules/@xyflow/react/dist/style.css"), "utf8");
fs.writeFileSync(path.join(output, "styles.css"), flowCss + "\n" + fs.readFileSync(path.join(root, "src/styles.css"), "utf8"));
for (const file of ["manifest.json", "README.md", "LICENSE", "THIRD-PARTY.md"]) fs.copyFileSync(path.join(root, file), path.join(output, file));
console.log(`Flowpad construído em ${output}`);
