@echo off
chcp 65001 >nul
title 卸载 WPS 行号跳转
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%~dp0scripts\uninstall.ps1"
if errorlevel 1 (
  echo.
  echo 卸载未完成，请查看上方错误信息。
) else (
  echo.
  echo 卸载成功，请重启 WPS。
)
echo.
pause
