(function () {
  "use strict";

  var form = document.getElementById("line-form");
  var inputs = document.querySelectorAll(".line-number");
  var status = document.getElementById("status");
  var openTimer = document.getElementById("open-timer");
  var lastTimerDocumentKey;

  function getApplication() {
    if (typeof Application !== "undefined" && Application) {
      return Application;
    }
    if (typeof wps !== "undefined" && wps) {
      if (typeof wps.WpsApplication === "function") {
        return wps.WpsApplication();
      }
      return wps;
    }
    return null;
  }

  function getActiveDocument(app) {
    try {
      return app && app.ActiveDocument ? app.ActiveDocument : null;
    } catch (error) {
      return null;
    }
  }

  function setStatus(message, type) {
    status.textContent = message;
    status.className = "status" + (type ? " " + type : "");
  }

  function focusInput(input, selectText) {
    input.focus();
    if (selectText) {
      input.select();
    }
  }

  function refreshPosition() {
    var result = LineGoto.getPosition(getApplication());
    if (result.ok) {
      setStatus("当前第" + result.line + "行，共" + result.total + "行", "");
    } else {
      setStatus(result.message, "");
    }
  }

  function updateOpenTimer() {
    try {
      var app = getApplication();
      var doc = getActiveDocument(app);
      var key = DocumentTimer.getDocumentKey(doc);
      if (key !== lastTimerDocumentKey) {
        lastTimerDocumentKey = key;
        refreshPosition();
      }

      if (!doc || !key) {
        openTimer.textContent = "--:--:--";
        return;
      }

      var storage = app.PluginStorage;
      var now = Date.now();
      var elapsed = DocumentTimer.getElapsedMilliseconds(storage, doc, now);
      if (elapsed === null) {
        DocumentTimer.registerOpenTime(storage, doc, now, false);
        elapsed = DocumentTimer.getElapsedMilliseconds(storage, doc, now);
      }
      openTimer.textContent = DocumentTimer.formatDuration(elapsed || 0);
    } catch (error) {
      openTimer.textContent = "--:--:--";
    }
  }

  function handleJump(event, input) {
    if (event) {
      event.preventDefault();
    }
    if (!input) {
      return;
    }

    input.classList.remove("invalid");
    var result = LineGoto.jumpToLine(getApplication(), input.value);
    if (result.ok) {
      setStatus("当前第" + result.line + "行，共" + result.total + "行", "");
    } else {
      input.classList.add("invalid");
      setStatus(result.message, "error");
    }
    focusInput(input, true);
  }

  form.addEventListener("submit", function (event) {
    var active = document.activeElement;
    handleJump(event, active && active.classList.contains("line-number") ? active : inputs[0]);
  });

  Array.prototype.forEach.call(inputs, function (input) {
    input.addEventListener("keydown", function (event) {
      if (event.key === "Enter" || event.keyCode === 13) {
        handleJump(event, input);
      }
    });
    input.addEventListener("input", function () {
      input.classList.remove("invalid");
    });
  });

  updateOpenTimer();
  window.setInterval(updateOpenTimer, 1000);
  window.setTimeout(function () {
    focusInput(inputs[0], false);
  }, 100);
}());
