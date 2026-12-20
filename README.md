# WPS 行号跳转

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![Release](https://img.shields.io/badge/release-v1.3.1-blue.svg)](https://github.com/feeuoo/wps-line-goto/releases/tag/v1.3.1)

一个离线 WPS 文字加载项：在窗口底部的横向工具栏中输入行号并按 **Enter**，立即跳转到当前文档的对应行。无需点击跳转按钮，不联网，也不会修改文档内容。

![三输入框、行号提示与打开时长计时器](docs/images/toolbar.png)

## 功能

- **3 个独立输入框**：每个宽 100 像素、字体 11 pt，任意一个都支持回车跳转，互不清空。
- **实时位置提示**：显示“当前第1行，共645行”格式的当前行号和总行数。
- **文档打开时长**：最右侧按 `01:10:10` 格式正计时，使用马尔斯绿 `#008C8C`、Arial 粗体 16 pt；每个文档独立计时。
- **紧凑横栏**：默认高 28 像素，最低可压至 22 像素，停靠在 WPS 原生状态栏正上方。
- **输入保护**：空值、负数、小数、非数字和超出文档总行数时显示提示，不移动光标。
- **完全离线**：不发送文档内容，不依赖网络服务。

## 下载与安装

1. 下载最新安装包：[WPS行号跳转_1.3.1.zip](https://github.com/feeuoo/wps-line-goto/releases/download/v1.3.1/wps-line-goto-1.3.1.zip)。
2. 解压安装包，完全退出 WPS 文字、表格和演示。
3. 双击 `安装.bat`，无需管理员权限；安装器仅为当前 Windows 用户安装。
4. 重新启动 WPS，打开一个文字文档。
5. 点击顶部 **行号工具 → 行号跳转**，在底部横栏的任意输入框中输入正整数并按 **Enter**。

安装器仅修改当前用户的 `%APPDATA%\Kingsoft\wps\jsaddons`，保留其他加载项，并在修改前备份 `publish.xml`。升级时会自动清理本插件的旧版本目录。

## 使用环境

- Windows 桌面版 WPS 文字（WPS Writer），需支持 JSAPI 加载项。
- 不适用于 Microsoft Word、WPS 网页版或移动端。
- WPS 没有公开原生底部状态栏的可输入控件接口，因此本插件使用停靠在原生状态栏正上方的底部横向任务窗格。
- 行号按当前排版后的显示行计算，不等同于段落号；修改字体、页宽或缩放后排版行数可能变化。

## 卸载

完全退出 WPS 后双击 `卸载.bat`，再重新启动 WPS。卸载器只删除本插件的目录和注册项，保留其他加载项。

## 从源码构建

无需 Node.js 依赖。使用 Python 运行：

```bash
python build.py
```

构建结果位于：

- `release/WPS行号跳转_1.3.1/`：可直接安装的发布目录。
- `WPS行号跳转_1.3.1.zip`：用于分发的离线安装包。

## 测试

```bash
python tests/static.test.py
python tests/installer.test.py
node tests/navigation.test.js
node tests/timer.test.js
node tests/taskpane.test.js
```

WPS COM 行跳转实测（需要本机安装 WPS 文字）：

```powershell
powershell -ExecutionPolicy Bypass -File tests/wps-com-smoke.ps1
```

## 源码结构

- `addon/ribbon.xml`：功能区入口。
- `addon/main.js`：创建底部任务窗格，监听文档打开和关闭事件。
- `addon/taskpane.html`、`styles.css`、`taskpane.js`：三输入框、行号提示和计时器交互。
- `addon/navigation.js`：输入校验、行数检查和 WPS 行跳转。
- `addon/timer.js`：文档打开时间记录与时长格式化。
- `installer/`：离线安装与卸载脚本。
- `packaging/`：安装入口和简明使用说明。
- `tests/`：JavaScript 单元测试、WPS COM 实测和安装器沙箱测试。

## 无法看到插件时

1. 确认安装后已完全退出并重新启动 WPS，而不只是关闭当前文档。
2. 如果 WPS 弹出加载项安全提示，请允许加载。
3. 检查 `%APPDATA%\Kingsoft\wps\jsaddons\WpsLineGoto_1.3.1` 是否存在，以及 `publish.xml` 是否包含 `WpsLineGoto`。
4. 在 WPS 功能区点击插件标签后，可将鼠标放在任务窗格内并按 `Alt+F12` 打开调试器查看错误。

## 许可证

本项目采用 [MIT 许可证](LICENSE)。
