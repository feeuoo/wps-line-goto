"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const LineGoto = require("../addon/navigation.js");
const DocumentTimer = require("../addon/timer.js");

function createInput(id) {
  return {
    id,
    value: "",
    listeners: {},
    selected: false,
    classList: {
      values: new Set(),
      add(name) { this.values.add(name); },
      remove(name) { this.values.delete(name); },
      contains(name) { return this.values.has(name); }
    },
    addEventListener(name, handler) { this.listeners[name] = handler; },
    focus() { document.activeElement = this; },
    select() { this.selected = true; }
  };
}

const inputs = [1, 2, 3].map(createInput);
const form = { addEventListener() {} };
const status = { textContent: "", className: "" };
const openTimer = { textContent: "" };
const document = {
  activeElement: null,
  getElementById(id) {
    if (id === "line-form") return form;
    if (id === "status") return status;
    if (id === "open-timer") return openTimer;
    return null;
  },
  querySelectorAll(selector) {
    assert.equal(selector, ".line-number");
    return inputs;
  }
};

const calls = [];
let currentLine = 1;
const storageValues = new Map();
const doc = {
  FullName: "C:\\mock\\example.docx",
  ComputeStatistics() { return 645; }
};
const Application = {
  ActiveDocument: doc,
  PluginStorage: {
    getItem(key) { return storageValues.get(key) || null; },
    setItem(key, value) { storageValues.set(key, String(value)); }
  },
  Selection: {
    GoTo(what, which, line) {
      calls.push([what, which, line]);
      currentLine = line;
      return { Select() {} };
    },
    Information() { return currentLine; }
  }
};

const context = {
  document,
  window: {
    setInterval(handler) { context.interval = handler; },
    setTimeout(handler) { handler(); }
  },
  Application,
  LineGoto,
  DocumentTimer,
  console
};
vm.runInNewContext(fs.readFileSync(require.resolve("../addon/taskpane.js"), "utf8"), context);

inputs[0].value = "7";
inputs[1].value = "10";
inputs[1].listeners.keydown({ key: "Enter", preventDefault() {} });
assert.deepEqual(calls.at(-1), [3, 1, 10]);
assert.equal(status.textContent, "当前第10行，共645行");
assert.equal(inputs[0].value, "7");
assert.equal(inputs[2].value, "");
assert.equal(inputs[1].selected, true);

inputs[2].value = "25";
inputs[2].listeners.keydown({ key: "Enter", preventDefault() {} });
assert.deepEqual(calls.at(-1), [3, 1, 25]);
assert.equal(status.textContent, "当前第25行，共645行");
assert.equal(inputs[0].value, "7");
assert.equal(inputs[1].value, "10");

inputs[0].listeners.keydown({ key: "Enter", preventDefault() {} });
assert.deepEqual(calls.at(-1), [3, 1, 7]);
assert.match(openTimer.textContent, /^\d{2}:\d{2}:\d{2}$/);
assert.equal(calls.length, 3);

console.log("taskpane.test.js：三个输入框独立回车跳转及计时器检查全部通过");
