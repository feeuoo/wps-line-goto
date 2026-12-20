from html.parser import HTMLParser
from pathlib import Path
import xml.etree.ElementTree as ET

ROOT = Path(__file__).resolve().parents[1]
ADDON = ROOT / "addon"

ET.parse(ADDON / "ribbon.xml")
required = {
    "index.html",
    "main.js",
    "ribbon.xml",
    "taskpane.html",
    "taskpane.js",
    "navigation.js",
    "timer.js",
    "styles.css",
    "images/line-goto.png",
}
for name in required:
    assert (ADDON / name).is_file(), f"缺少文件：{name}"


class PanelInspector(HTMLParser):
    def __init__(self):
        super().__init__()
        self.buttons = 0
        self.inputs = 0
        self.input_ids = []
        self.scripts = []

    def handle_starttag(self, tag, attrs):
        attributes = dict(attrs)
        if tag == "button":
            self.buttons += 1
        if tag == "input":
            self.inputs += 1
            self.input_ids.append(attributes.get("id"))
            assert attributes.get("class") == "line-number"
            assert attributes.get("type") == "text"
        if tag == "script" and attributes.get("src"):
            self.scripts.append(attributes["src"])


inspector = PanelInspector()
inspector.feed((ADDON / "taskpane.html").read_text(encoding="utf-8"))
assert inspector.buttons == 0, "输入栏不得包含跳转按钮"
assert inspector.inputs == 3, "输入栏必须包含三个行号输入框"
assert inspector.input_ids == ["line-number-1", "line-number-2", "line-number-3"]
assert inspector.scripts == ["navigation.js", "timer.js", "taskpane.js"]

script = (ADDON / "taskpane.js").read_text(encoding="utf-8")
assert 'event.key === "Enter"' in script
assert "jumpToLine" in script
assert "preventDefault" in script
assert 'querySelectorAll(".line-number")' in script

main = (ADDON / "main.js").read_text(encoding="utf-8")
assert "DockPosition = 3" in main
assert "MinHeight = 22" in main
assert "Height = 28" in main
assert "MaxHeight" not in main, "不得限制工具栏最大高度"

styles = (ADDON / "styles.css").read_text(encoding="utf-8")
assert "display: flex" in styles
assert "align-items: center" in styles
assert "overflow: hidden" in styles
assert "width: 100px" in styles
assert "width: 200px" not in styles
assert "font-size: 11pt" in styles
assert "enter-hint" not in styles
assert "color: #008C8C" in styles
assert "margin-left: auto" in styles
assert "text-align: right" in styles
assert "font-family: Arial, sans-serif" in styles
assert "font-size: 16pt" in styles
assert "font-weight: 700" in styles

html = (ADDON / "taskpane.html").read_text(encoding="utf-8")
assert "<header" not in html
assert "enter-hint" not in html
assert 'placeholder="输入行号"' in html
assert 'id="open-timer"' in html
assert (ADDON / "index.html").read_text(encoding="utf-8").index('src="timer.js"') < (ADDON / "index.html").read_text(encoding="utf-8").index('src="main.js"')

navigation = (ADDON / "navigation.js").read_text(encoding="utf-8")
assert "WD_GOTO_LINE = 3" in navigation
assert "WD_GOTO_ABSOLUTE = 1" in navigation
assert "WD_STATISTIC_LINES = 1" in navigation
assert "WD_FIRST_CHARACTER_LINE_NUMBER = 10" in navigation
assert "target.Select()" in navigation

print("static.test.py：结构、XML、三输入框、计时器及回车处理检查全部通过")
