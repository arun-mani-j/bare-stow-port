import probe from "ggml-addon/top.js";

export default function start(ipc, ready) {
  console.log("resolved:", probe.modelFile);
  ready();
}
