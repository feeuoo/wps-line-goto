[CmdletBinding()]
param(
    [string]$AddonRoot = (Join-Path $env:APPDATA "Kingsoft\wps\jsaddons")
)

$ErrorActionPreference = "Stop"
$pluginName = "WpsLineGoto"
$version = "1.3.1"
$folderName = "${pluginName}_${version}"

try {
    $source = [System.IO.Path]::GetFullPath((Join-Path $PSScriptRoot "..\addon"))
    if (-not (Test-Path -LiteralPath (Join-Path $source "index.html"))) {
        throw "找不到插件文件：$source"
    }

    New-Item -ItemType Directory -Path $AddonRoot -Force | Out-Null
    $destination = Join-Path $AddonRoot $folderName
    if (Test-Path -LiteralPath $destination) {
        Remove-Item -LiteralPath $destination -Recurse -Force
    }
    $legacyDestinations = @(
        (Join-Path $AddonRoot "WpsLineGoto_1.0.0"),
        (Join-Path $AddonRoot "WpsLineGoto_1.1.0"),
        (Join-Path $AddonRoot "WpsLineGoto_1.2.0"),
        (Join-Path $AddonRoot "WpsLineGoto_1.3.0")
    )
    foreach ($legacyDestination in $legacyDestinations) {
        if (Test-Path -LiteralPath $legacyDestination) {
            Remove-Item -LiteralPath $legacyDestination -Recurse -Force
        }
    }
    Copy-Item -LiteralPath $source -Destination $destination -Recurse -Force

    $publishPath = Join-Path $AddonRoot "publish.xml"
    if (Test-Path -LiteralPath $publishPath) {
        Copy-Item -LiteralPath $publishPath -Destination "$publishPath.before-WpsLineGoto.xml" -Force
        [xml]$doc = Get-Content -LiteralPath $publishPath -Raw -Encoding UTF8
        if ($null -eq $doc.DocumentElement -or $doc.DocumentElement.LocalName -ne "jsplugins") {
            throw "现有 publish.xml 格式无法识别，已停止修改。备份保存在 $publishPath.before-WpsLineGoto.xml"
        }
    }
    else {
        $doc = New-Object System.Xml.XmlDocument
        $declaration = $doc.CreateXmlDeclaration("1.0", "UTF-8", $null)
        $doc.AppendChild($declaration) | Out-Null
        $root = $doc.CreateElement("jsplugins")
        $doc.AppendChild($root) | Out-Null
    }

    $existing = @($doc.SelectNodes("/jsplugins/jsplugin") | Where-Object { $_.GetAttribute("name") -eq $pluginName })
    foreach ($node in $existing) {
        $node.ParentNode.RemoveChild($node) | Out-Null
    }

    $plugin = $doc.CreateElement("jsplugin")
    $plugin.SetAttribute("name", $pluginName)
    $plugin.SetAttribute("type", "wps")
    $plugin.SetAttribute("url", "$folderName/")
    $plugin.SetAttribute("version", $version)
    $plugin.SetAttribute("enable", "enable_dev")
    $plugin.SetAttribute("install", "null")
    $plugin.SetAttribute("debug", "")
    $doc.DocumentElement.AppendChild($plugin) | Out-Null

    $settings = New-Object System.Xml.XmlWriterSettings
    $settings.Indent = $true
    $settings.IndentChars = "  "
    $settings.Encoding = New-Object System.Text.UTF8Encoding($false)
    $writer = [System.Xml.XmlWriter]::Create($publishPath, $settings)
    try {
        $doc.Save($writer)
    }
    finally {
        $writer.Close()
    }

    Write-Host "安装完成：$destination" -ForegroundColor Green
    Write-Host "请完全退出并重新启动 WPS，然后在 WPS 文字的“行号工具”选项卡中打开“行号跳转”。"
}
catch {
    Write-Host "安装失败：$($_.Exception.Message)" -ForegroundColor Red
    exit 1
}
