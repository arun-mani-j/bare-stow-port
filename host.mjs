import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const variants = ["getter", "fn", "top"];

for (const name of variants) {
  const harness = require(`./out/${name}/harness.cjs`);
  try {
    const { ipc } = await harness.start();
    await ipc.terminate();
    console.log(`${name}: OK`);
  } catch (err) {
    console.log(`${name}: FAILED: ${String(err.message || err).split("\n")[0]}`);
  }
}
