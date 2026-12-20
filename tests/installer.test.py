from pathlib import Path
import shutil
import subprocess
import xml.etree.ElementTree as ET

ROOT = Path(__file__).resolve().parents[1]
SANDBOX = ROOT / "tests" / "sandbox"
PUBLISH = SANDBOX / "publish.xml"


def run_ps(script: str) -> None:
    command = [
        "powershell.exe",
        "-NoProfile",
        "-ExecutionPolicy",
        "Bypass",
        "-File",
        str(ROOT / "installer" / script),
        "-AddonRoot",
        str(SANDBOX),
    ]
    result = subprocess.run(command, capture_output=True)
    if result.returncode:
        output = (result.stdout + result.stderr).decode("utf-8", errors="replace")
        raise AssertionError(f"{script} 失败：\n{output}")


def plugins():
    return ET.parse(PUBLISH).getroot().findall("jsplugin")


if SANDBOX.exists():
    shutil.rmtree(SANDBOX)
SANDBOX.mkdir(parents=True)
PUBLISH.write_text(
    '<?xml version="1.0" encoding="utf-8"?>\n'
    '<jsplugins><jsplugin name="OtherPlugin" type="wpp" '
    'url="OtherPlugin_2.0.0/" version="2.0.0" enable="enable_dev" /></jsplugins>',
    encoding="utf-8",
)
legacy = []
for version in ("1.0.0", "1.1.0", "1.2.0", "1.3.0"):
    directory = SANDBOX / f"WpsLineGoto_{version}"
    directory.mkdir()
    (directory / "legacy.txt").write_text("old version", encoding="utf-8")
    legacy.append(directory)

run_ps("install.ps1")
run_ps("install.ps1")
items = plugins()
own = [item for item in items if item.get("name") == "WpsLineGoto"]
other = [item for item in items if item.get("name") == "OtherPlugin"]
assert len(own) == 1, "重复安装后本插件注册项不唯一"
assert len(other) == 1, "安装器未保留其他插件"
assert own[0].get("type") == "wps"
assert own[0].get("url") == "WpsLineGoto_1.3.1/"
assert own[0].get("version") == "1.3.1"
assert (SANDBOX / "WpsLineGoto_1.3.1" / "index.html").is_file()
assert (SANDBOX / "WpsLineGoto_1.3.1" / "taskpane.html").is_file()
assert all(not directory.exists() for directory in legacy), "升级安装未清理旧版本目录"
assert (SANDBOX / "publish.xml.before-WpsLineGoto.xml").is_file()

run_ps("uninstall.ps1")
items = plugins()
assert not [item for item in items if item.get("name") == "WpsLineGoto"]
assert len([item for item in items if item.get("name") == "OtherPlugin"]) == 1
assert not (SANDBOX / "WpsLineGoto_1.3.1").exists()
assert (SANDBOX / "publish.xml.before-WpsLineGoto-uninstall.xml").is_file()

print("installer.test.py：安装、重复安装、卸载及其他插件保留检查全部通过")
