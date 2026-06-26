"use strict";

function load() {
  return require("./binding");
}

const modelFile = require.addon.resolve(".");

module.exports = { load, modelFile };
