import stow from "bare-stow";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { mkdirSync, copyFileSync } from "node:fs";

const root = import.meta.dirname;
const platform = `${process.platform}-${process.arch}`;
const base = pathToFileURL(root + path.sep);
const hosts = [platform];

const src = path.join(root, "node_modules/bare-os/prebuilds", platform, "bare-os.bare");
const dst = path.join(root, "node_modules/ggml-addon/prebuilds", platform, "ggml-addon.bare");
mkdirSync(path.dirname(dst), { recursive: true });
copyFileSync(src, dst);
console.log("prebuild:", dst);

const variants = [
  { name: "getter", entry: "worker-getter.mjs" },
  { name: "fn", entry: "worker-fn.mjs" },
  { name: "top", entry: "worker-top.mjs" },
];

for (const v of variants) {
  const outDir = path.join(root, "out", v.name);
  mkdirSync(outDir, { recursive: true });
  const entry = pathToFileURL(path.join(root, v.entry));
  const out = pathToFileURL(path.join(outDir, "harness.cjs"));
  for await (const artifact of stow(entry, "bare-sidecar", out, { base, hosts })) {
    console.log(v.name, "wrote", artifact.url.href);
  }
}
