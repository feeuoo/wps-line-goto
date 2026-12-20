@echo off
chcp 65001 >nul
title 安装 WPS 行号跳转
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%~dp0scripts\install.ps1"
if errorlevel 1 (
  echo.
  echo 安装未完成，请查看上方错误信息。
) else (
  echo.
  echo 安装成功，请重启 WPS 后使用。
)
echo.
pause
