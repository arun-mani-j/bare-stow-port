import probe from "ggml-addon/fn.js";

export default function start(ipc, ready) {
  console.log("resolved:", probe.modelFile());
  ready();
}
