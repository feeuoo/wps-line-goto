var lineGotoTaskPane = null;

function GetAddonUrl() {
  var href = String(window.location.href);
  return href.substring(0, href.lastIndexOf("/") + 1);
}

function AddDocumentEventListener(eventName, handler) {
  try {
    Application.ApiEvent.AddApiEventListener(eventName, handler);
  } catch (error) {
    console.error("注册文档事件失败：" + eventName, error);
  }
}

function InitializeDocumentTimer() {
  try {
    DocumentTimer.registerOpenTime(
      Application.PluginStorage,
      Application.ActiveDocument,
      Date.now(),
      false
    );
  } catch (error) {}

  AddDocumentEventListener("DocumentOpen", function (doc) {
    DocumentTimer.registerOpenTime(Application.PluginStorage, doc, Date.now(), true);
  });
  AddDocumentEventListener("NewDocument", function (doc) {
    DocumentTimer.registerOpenTime(Application.PluginStorage, doc, Date.now(), true);
  });
  AddDocumentEventListener("DocumentChange", function () {
    try {
      DocumentTimer.registerOpenTime(
        Application.PluginStorage,
        Application.ActiveDocument,
        Date.now(),
        false
      );
    } catch (error) {}
  });
  AddDocumentEventListener("DocumentAfterClose", function (doc) {
    DocumentTimer.removeOpenTime(Application.PluginStorage, doc);
  });
}

function OnAddinLoad(ribbonUI) {
  InitializeDocumentTimer();
  return true;
}

function GetImage(control) {
  if (control && control.Id === "btnShowLineGoto") {
    return "images/line-goto.png";
  }
  return "";
}

function ConfigureBottomTaskPane(taskPane) {
  taskPane.DockPosition = 3;
  taskPane.MinHeight = 22;
  taskPane.Height = 28;
}

function OnShowLineGoto(control) {
  try {
    if (!lineGotoTaskPane) {
      lineGotoTaskPane = Application.CreateTaskPane(GetAddonUrl() + "taskpane.html");
    }

    if (!lineGotoTaskPane) {
      alert("无法创建行号输入栏，请确认当前 WPS 版本支持加载项任务窗格。");
      return;
    }

    ConfigureBottomTaskPane(lineGotoTaskPane);
    lineGotoTaskPane.Visible = true;
  } catch (error) {
    alert("打开行号输入栏失败：" + (error.message || error));
  }
}
