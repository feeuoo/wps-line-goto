"use strict";

const assert = require("node:assert/strict");
const timer = require("../addon/timer.js");

assert.equal(timer.formatDuration(0), "00:00:00");
assert.equal(timer.formatDuration(4210000), "01:10:10");
assert.equal(timer.formatDuration(36610000), "10:10:10");
assert.equal(timer.formatDuration(359999999), "99:59:59");
assert.equal(timer.formatDuration(360000000), "100:00:00");
assert.equal(timer.formatDuration(-1000), "00:00:00");

function createStorage() {
  const values = new Map();
  return {
    getItem(key) {
      return values.has(key) ? values.get(key) : null;
    },
    setItem(key, value) {
      values.set(key, String(value));
    }
  };
}

const storage = createStorage();
const doc = { FullName: "C:\\docs\\example.docx", Name: "example.docx" };
const openedAt = 1700000000000;

assert.equal(timer.registerOpenTime(storage, doc, openedAt, false), openedAt);
assert.equal(timer.getElapsedMilliseconds(storage, doc, openedAt + 4210000), 4210000);
assert.equal(timer.formatDuration(timer.getElapsedMilliseconds(storage, doc, openedAt + 4210000)), "01:10:10");

timer.registerOpenTime(storage, doc, openedAt + 5000000, false);
assert.equal(timer.getElapsedMilliseconds(storage, doc, openedAt + 4210000), 4210000, "普通切换不得重置打开时间");

timer.registerOpenTime(storage, doc, openedAt + 5000000, true);
assert.equal(timer.getElapsedMilliseconds(storage, doc, openedAt + 5001000), 1000, "重新打开文档应重新开始计时");

timer.removeOpenTime(storage, doc);
assert.equal(timer.getElapsedMilliseconds(storage, doc, openedAt + 5001000), null);
assert.equal(timer.getDocumentKey({ Name: "文档1" }), "unsaved:文档1");
assert.equal(timer.getDocumentKey(null), null);

console.log("timer.test.js：全部通过");
