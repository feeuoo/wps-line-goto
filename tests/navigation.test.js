"use strict";

const assert = require("node:assert/strict");
const navigation = require("../addon/navigation.js");

const validInputs = new Map([
  ["1", 1],
  ["25", 25],
  ["  108  ", 108],
  ["000", null],
  ["01", null],
  ["0", null],
  ["-1", null],
  ["1.5", null],
  ["1e2", null],
  ["abc", null],
  ["", null],
  [null, null]
]);

for (const [input, expected] of validInputs) {
  assert.equal(navigation.parseLineNumber(input), expected, `parseLineNumber(${input})`);
}

function createApp(total = 20) {
  const calls = [];
  return {
    calls,
    ActiveDocument: {
      ComputeStatistics(kind) {
        assert.equal(kind, 1);
        return total;
      }
    },
    Selection: {
      GoTo(...args) {
        calls.push(args);
        return { Select() {} };
      },
      Information(kind) {
        assert.equal(kind, 10);
        return calls.length ? calls[calls.length - 1][2] : 1;
      }
    }
  };
}

const app = createApp();
const jumped = navigation.jumpToLine(app, "10");
assert.equal(jumped.ok, true);
assert.equal(jumped.line, 10);
assert.equal(jumped.total, 20);
assert.deepEqual(app.calls, [[3, 1, 10]]);

const outOfRange = navigation.jumpToLine(app, "21");
assert.equal(outOfRange.ok, false);
assert.equal(outOfRange.code, "OUT_OF_RANGE");
assert.equal(app.calls.length, 1, "越界时不得调用 GoTo");

const invalid = navigation.jumpToLine(app, "abc");
assert.equal(invalid.code, "INVALID_LINE");
assert.equal(app.calls.length, 1, "输入无效时不得调用 GoTo");

const noDocument = navigation.jumpToLine({ ActiveDocument: null }, "1");
assert.equal(noDocument.code, "NO_DOCUMENT");

const position = navigation.getPosition(app);
assert.deepEqual(position, { ok: true, line: 10, total: 20 });

const brokenApp = createApp();
brokenApp.Selection.GoTo = () => { throw new Error("模拟 COM 错误"); };
const failed = navigation.jumpToLine(brokenApp, "2");
assert.equal(failed.ok, false);
assert.equal(failed.code, "WPS_ERROR");
assert.match(failed.message, /模拟 COM 错误/);

console.log("navigation.test.js：全部通过");
