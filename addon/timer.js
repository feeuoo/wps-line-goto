(function (root, factory) {
  var api = factory();
  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  }
  root.DocumentTimer = api;
}(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  var STORAGE_KEY = "documentOpenTimes";

  function pad2(value) {
    return value < 10 ? "0" + value : String(value);
  }

  function formatDuration(milliseconds) {
    var totalSeconds = Math.max(0, Math.floor(Number(milliseconds) / 1000) || 0);
    var hours = Math.floor(totalSeconds / 3600);
    var minutes = Math.floor((totalSeconds % 3600) / 60);
    var seconds = totalSeconds % 60;
    return pad2(hours) + ":" + pad2(minutes) + ":" + pad2(seconds);
  }

  function getDocumentKey(doc) {
    if (!doc) {
      return null;
    }
    try {
      if (doc.FullName) {
        return String(doc.FullName);
      }
    } catch (ignoreFullName) {}
    try {
      if (doc.Name) {
        return "unsaved:" + String(doc.Name);
      }
    } catch (ignoreName) {}
    return null;
  }

  function readOpenTimes(storage) {
    if (!storage) {
      return {};
    }
    try {
      var raw = storage.getItem(STORAGE_KEY);
      if (!raw) {
        return {};
      }
      var times = JSON.parse(raw);
      return times && typeof times === "object" ? times : {};
    } catch (error) {
      return {};
    }
  }

  function writeOpenTimes(storage, times) {
    if (!storage) {
      return;
    }
    try {
      storage.setItem(STORAGE_KEY, JSON.stringify(times));
    } catch (error) {}
  }

  function registerOpenTime(storage, doc, now, overwrite) {
    var key = getDocumentKey(doc);
    if (!key) {
      return null;
    }
    var times = readOpenTimes(storage);
    var timestamp = Number(now);
    if (!isFinite(timestamp) || timestamp <= 0) {
      timestamp = Date.now();
    }
    if (overwrite || !isFinite(Number(times[key])) || Number(times[key]) <= 0) {
      times[key] = timestamp;
      writeOpenTimes(storage, times);
    }
    return Number(times[key]);
  }

  function removeOpenTime(storage, doc) {
    var key = getDocumentKey(doc);
    if (!key) {
      return;
    }
    var times = readOpenTimes(storage);
    if (Object.prototype.hasOwnProperty.call(times, key)) {
      delete times[key];
      writeOpenTimes(storage, times);
    }
  }

  function getElapsedMilliseconds(storage, doc, now) {
    var key = getDocumentKey(doc);
    if (!key) {
      return null;
    }
    var times = readOpenTimes(storage);
    var openedAt = Number(times[key]);
    if (!isFinite(openedAt) || openedAt <= 0) {
      return null;
    }
    return Math.max(0, Number(now) - openedAt);
  }

  return {
    formatDuration: formatDuration,
    getDocumentKey: getDocumentKey,
    readOpenTimes: readOpenTimes,
    registerOpenTime: registerOpenTime,
    removeOpenTime: removeOpenTime,
    getElapsedMilliseconds: getElapsedMilliseconds,
    storageKey: STORAGE_KEY
  };
}));
