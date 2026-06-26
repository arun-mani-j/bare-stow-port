"use strict";

function load() {
  return require("./binding");
}

function modelFile() {
  return require.addon.resolve(".");
}

module.exports = { load, modelFile };
