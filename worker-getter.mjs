import probe from "ggml-addon/getter.js";

export default function start(ipc, ready) {
  console.log("resolved:", probe.modelFile);
  ready();
}
