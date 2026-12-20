from pathlib import Path
import shutil
import zipfile

ROOT = Path(__file__).resolve().parent
PACKAGE_NAME = "WPS行号跳转_1.3.1"
RELEASE_ROOT = ROOT / "release"
PACKAGE_DIR = RELEASE_ROOT / PACKAGE_NAME
ZIP_PATH = ROOT / f"{PACKAGE_NAME}.zip"

if PACKAGE_DIR.exists():
    shutil.rmtree(PACKAGE_DIR)
PACKAGE_DIR.mkdir(parents=True)

shutil.copytree(ROOT / "addon", PACKAGE_DIR / "addon")
shutil.copytree(ROOT / "installer", PACKAGE_DIR / "scripts")
for name in ("install.bat", "uninstall.bat", "使用说明.txt"):
    shutil.copy2(ROOT / "packaging" / name, PACKAGE_DIR / name)

if ZIP_PATH.exists():
    ZIP_PATH.unlink()
with zipfile.ZipFile(ZIP_PATH, "w", compression=zipfile.ZIP_DEFLATED, compresslevel=9) as archive:
    for file in sorted(PACKAGE_DIR.rglob("*")):
        if file.is_file():
            archive.write(file, Path(PACKAGE_NAME) / file.relative_to(PACKAGE_DIR))

print(f"发布目录：{PACKAGE_DIR}")
print(f"安装包：{ZIP_PATH}")
