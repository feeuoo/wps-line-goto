[CmdletBinding()]
param(
    [string]$AddonRoot = (Join-Path $env:APPDATA "Kingsoft\wps\jsaddons")
)

$ErrorActionPreference = "Stop"
$pluginName = "WpsLineGoto"
$folderName = "WpsLineGoto_1.3.1"

try {
    $publishPath = Join-Path $AddonRoot "publish.xml"
    if (Test-Path -LiteralPath $publishPath) {
        Copy-Item -LiteralPath $publishPath -Destination "$publishPath.before-WpsLineGoto-uninstall.xml" -Force
        [xml]$doc = Get-Content -LiteralPath $publishPath -Raw -Encoding UTF8
        if ($null -eq $doc.DocumentElement -or $doc.DocumentElement.LocalName -ne "jsplugins") {
            throw "现有 publish.xml 格式无法识别，未做任何修改。"
        }

        $existing = @($doc.SelectNodes("/jsplugins/jsplugin") | Where-Object { $_.GetAttribute("name") -eq $pluginName })
        foreach ($node in $existing) {
            $node.ParentNode.RemoveChild($node) | Out-Null
        }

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
    }

    $destinations = @(
        (Join-Path $AddonRoot $folderName),
        (Join-Path $AddonRoot "WpsLineGoto_1.0.0"),
        (Join-Path $AddonRoot "WpsLineGoto_1.1.0"),
        (Join-Path $AddonRoot "WpsLineGoto_1.2.0"),
        (Join-Path $AddonRoot "WpsLineGoto_1.3.0")
    )
    foreach ($destination in $destinations) {
        if (Test-Path -LiteralPath $destination) {
            Remove-Item -LiteralPath $destination -Recurse -Force
        }
    }

    Write-Host "卸载完成。请完全退出并重新启动 WPS。" -ForegroundColor Green
}
catch {
    Write-Host "卸载失败：$($_.Exception.Message)" -ForegroundColor Red
    exit 1
}
