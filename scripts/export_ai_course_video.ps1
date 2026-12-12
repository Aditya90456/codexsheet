$ErrorActionPreference = 'Stop'
$root = (Resolve-Path (Join-Path $PSScriptRoot '..')).Path
$deckPath = Join-Path $root 'ai_course_aarav_bitto_source.pptx'
$videoPath = Join-Path $root 'ai_course_aarav_bitto.mp4'
$app = $null
$presentation = $null

try {
    $app = New-Object -ComObject PowerPoint.Application
    $presentation = $app.Presentations.Open($deckPath, -1, 0, 0)

    for ($i = 1; $i -le $presentation.Slides.Count; $i++) {
        $transition = $presentation.Slides.Item($i).SlideShowTransition
        $transition.EntryEffect = 1793
        $transition.Duration = 0.75
        $transition.AdvanceOnClick = 0
        $transition.AdvanceOnTime = -1
        $transition.AdvanceTime = 9
    }

    $presentation.CreateVideo($videoPath, $true, 9, 720, 24, 85)
    $started = Get-Date
    while ($presentation.CreateVideoStatus -eq 1) {
        Start-Sleep -Seconds 2
        if (((Get-Date) - $started).TotalMinutes -gt 5) {
            throw 'PowerPoint video export exceeded five minutes.'
        }
    }
    if ($presentation.CreateVideoStatus -ne 2) {
        throw "PowerPoint video export stopped with status $($presentation.CreateVideoStatus)."
    }
    Write-Output "Created $videoPath"
}
finally {
    if ($presentation -ne $null) { try { $presentation.Close() } catch {} }
    if ($app -ne $null) { try { $app.Quit() } catch {} }
    if ($presentation -ne $null) { [void][System.Runtime.InteropServices.Marshal]::ReleaseComObject($presentation) }
    if ($app -ne $null) { [void][System.Runtime.InteropServices.Marshal]::ReleaseComObject($app) }
    [GC]::Collect()
    [GC]::WaitForPendingFinalizers()
}
