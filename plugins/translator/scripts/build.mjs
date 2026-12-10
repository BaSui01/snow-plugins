// Bundles src/index.ts -> index.js and src/runtime.ts -> runtime.js.
// Both outputs are self-contained ESM files loaded from Blob URLs by Snow App.
import { build } from "esbuild";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const check = process.argv.includes("--check");

const targets = [
  {
    entry: path.join(root, "src/index.ts"),
    outfile: path.join(root, "index.js"),
    name: "index.js",
  },
  {
    entry: path.join(root, "src/runtime.ts"),
    outfile: path.join(root, "runtime.js"),
    name: "runtime.js",
  },
];

const baseOptions = {
  bundle: true,
  format: "esm",
  platform: "browser",
  target: "es2022",
  jsx: "transform",
  jsxFactory: "h",
  legalComments: "none",
  charset: "utf8",
  logLevel: "warning",
  banner: {
    js: "// Generated from src/ by scripts/build.mjs — edit the TypeScript sources, not this file.",
  },
};

const normalize = (text) => text.replaceAll("\r\n", "\n");

for (const target of targets) {
  const options = {
    ...baseOptions,
    entryPoints: [target.entry],
    outfile: target.outfile,
  };
  if (check) {
    const result = await build({ ...options, write: false });
    const built = normalize(result.outputFiles[0].text);
    let current = "";
    try {
      current = normalize(await readFile(target.outfile, "utf8"));
    } catch {
      console.error(`${target.name} is missing: run \`npm run build\`.`);
      process.exit(1);
    }
    if (built !== current) {
      console.error(
        `${target.name} is out of date with src/: run \`npm run build\` and commit the result.`,
      );
      process.exit(1);
    }
    console.log(`${target.name} matches the TypeScript sources.`);
  } else {
    await build(options);
    console.log(`Built ${target.name} from src/.`);
  }
}
