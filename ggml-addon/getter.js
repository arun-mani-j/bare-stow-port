"use strict";

function load() {
  return require("./binding");
}

module.exports = {
  load,
  get modelFile() {
    return require.addon.resolve(".");
  },
};
