(function (root, factory) {
  var api = factory();
  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  }
  root.LineGoto = api;
}(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  var WD_GOTO_LINE = 3;
  var WD_GOTO_ABSOLUTE = 1;
  var WD_STATISTIC_LINES = 1;
  var WD_FIRST_CHARACTER_LINE_NUMBER = 10;

  function parseLineNumber(value) {
    var text = String(value == null ? "" : value).replace(/^\s+|\s+$/g, "");
    if (!/^[1-9]\d*$/.test(text)) {
      return null;
    }

    var line = Number(text);
    if (!isFinite(line) || line > 9007199254740991) {
      return null;
    }
    return line;
  }

  function errorMessage(error) {
    return error && error.message ? error.message : String(error);
  }

  function getPosition(app) {
    try {
      if (!app || !app.ActiveDocument) {
        return { ok: false, code: "NO_DOCUMENT", message: "请先打开一个 WPS 文字文档。" };
      }

      var total = Number(app.ActiveDocument.ComputeStatistics(WD_STATISTIC_LINES));
      var current = Number(app.Selection.Information(WD_FIRST_CHARACTER_LINE_NUMBER));
      return { ok: true, line: current, total: total };
    } catch (error) {
      return { ok: false, code: "WPS_ERROR", message: "读取文档位置失败：" + errorMessage(error) };
    }
  }

  function jumpToLine(app, value) {
    var line = parseLineNumber(value);
    if (line === null) {
      return { ok: false, code: "INVALID_LINE", message: "请输入大于 0 的整数行号。" };
    }

    try {
      if (!app || !app.ActiveDocument) {
        return { ok: false, code: "NO_DOCUMENT", message: "请先打开一个 WPS 文字文档。" };
      }

      var total = Number(app.ActiveDocument.ComputeStatistics(WD_STATISTIC_LINES));
      if (!isFinite(total) || total < 1) {
        return { ok: false, code: "NO_LINES", message: "当前文档没有可跳转的行。" };
      }
      if (line > total) {
        return {
          ok: false,
          code: "OUT_OF_RANGE",
          message: "行号超出范围，当前文档共 " + total + " 行。",
          total: total
        };
      }

      var target = app.Selection.GoTo(WD_GOTO_LINE, WD_GOTO_ABSOLUTE, line);
      if (target && typeof target.Select === "function") {
        target.Select();
      }
      var current = Number(app.Selection.Information(WD_FIRST_CHARACTER_LINE_NUMBER));
      return {
        ok: true,
        line: isFinite(current) && current > 0 ? current : line,
        total: total
      };
    } catch (error) {
      return { ok: false, code: "WPS_ERROR", message: "跳转失败：" + errorMessage(error) };
    }
  }

  return {
    parseLineNumber: parseLineNumber,
    getPosition: getPosition,
    jumpToLine: jumpToLine,
    constants: {
      WD_GOTO_LINE: WD_GOTO_LINE,
      WD_GOTO_ABSOLUTE: WD_GOTO_ABSOLUTE,
      WD_STATISTIC_LINES: WD_STATISTIC_LINES,
      WD_FIRST_CHARACTER_LINE_NUMBER: WD_FIRST_CHARACTER_LINE_NUMBER
    }
  };
}));
