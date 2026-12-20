[CmdletBinding()]
param(
    [string]$ResultPath = ""
)

if ([string]::IsNullOrWhiteSpace($ResultPath)) {
    $ResultPath = Join-Path $PSScriptRoot "wps-com-result.json"
}

$ErrorActionPreference = "Stop"
$app = $null
$doc = $null

try {
    try {
        $app = New-Object -ComObject KWPS.Application
    }
    catch {
        $app = New-Object -ComObject WPS.Application
    }

    $app.Visible = $false
    $doc = $app.Documents.Add()
    $lines = 1..30 | ForEach-Object { "行号跳转测试第 $_ 行" }
    $doc.Content.Text = [string]::Join("`r", $lines)

    $total = $doc.ComputeStatistics(1)
    $target10 = $app.Selection.GoTo(3, 1, 10)
    $target10.Select()
    $line10 = $app.Selection.Information(10)
    $start10 = $app.Selection.Start
    $target25 = $app.Selection.GoTo(3, 1, 25)
    $target25.Select()
    $line25 = $app.Selection.Information(10)
    $start25 = $app.Selection.Start

    $result = @{
        success = ($line10 -eq 10 -and $line25 -eq 25)
        totalLines = $total
        requestedLine10 = $line10
        requestedLine25 = $line25
        selectionStart10 = $start10
        selectionStart25 = $start25
        wpsVersion = $app.Version
    } | ConvertTo-Json -Compress
    if (-not ($line10 -eq 10 -and $line25 -eq 25)) {
        Write-Host $result
        throw "WPS 行跳转结果不符：第 10 行返回 $line10，第 25 行返回 $line25"
    }
    [System.IO.File]::WriteAllText($ResultPath, $result, (New-Object System.Text.UTF8Encoding($false)))
    Write-Host $result
}
catch {
    Write-Host "WPS COM 实测失败：$($_.Exception.Message)" -ForegroundColor Red
    exit 1
}
finally {
    if ($null -ne $doc) {
        $doc.Close($false)
        [void][System.Runtime.InteropServices.Marshal]::FinalReleaseComObject($doc)
    }
    if ($null -ne $app) {
        $app.Quit()
        [void][System.Runtime.InteropServices.Marshal]::FinalReleaseComObject($app)
    }
    [GC]::Collect()
    [GC]::WaitForPendingFinalizers()
}
