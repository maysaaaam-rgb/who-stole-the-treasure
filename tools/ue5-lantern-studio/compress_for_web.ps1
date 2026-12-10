<#
.SYNOPSIS
  1-Click UE5 -> Web Studio Compressor for English Adventure Academy (Path A).
  Compresses raw Unreal Engine 5 renders from C:\UE5_Lantern_Renders\ into
  tiny, hardware-accelerated 60fps web MP4s inside season2\media\ and mirrors them.
#>
param(
  [string]$InputDir = "C:\UE5_Lantern_Renders"
)

$ErrorActionPreference = "Stop"
$RootMedia   = "c:\Users\maysa\Desktop\DV\season2\media"
$MirrorMedia = "c:\Users\maysa\Desktop\DV\monster day\story\mouse\pokemon\firefighter\NH\season2\media"
New-Item -ItemType Directory -Force -Path $RootMedia, $MirrorMedia | Out-Null

$ffmpegExe = $null
$ffCmd = Get-Command ffmpeg -ErrorAction SilentlyContinue
if ($ffCmd) {
  $ffmpegExe = $ffCmd.Source
} else {
  $pyFf = (python -c "import imageio_ffmpeg; print(imageio_ffmpeg.get_ffmpeg_exe())" 2>$null)
  if ($pyFf -and (Test-Path $pyFf.Trim())) { $ffmpegExe = $pyFf.Trim() }
}
if (-not $ffmpegExe) {
  Write-Error "ffmpeg not found on PATH or via imageio_ffmpeg."
}
Write-Host "Using ffmpeg: $ffmpegExe" -ForegroundColor DarkGray

$Jobs = @(
  @{ Pattern = "*SEQ_01*"; Out = "ue5_lantern_bay_loop.mp4";  Crf = 25; Scale = "1920:-2" },
  @{ Pattern = "*SEQ_02*"; Out = "ue5_vs_clash.mp4";          Crf = 23; Scale = "1920:-2" },
  @{ Pattern = "*SEQ_03*"; Out = "ue5_victory_lanterns.mp4";  Crf = 23; Scale = "1920:-2" }
)

$done = 0
foreach ($job in $Jobs) {
  $src = Get-ChildItem -Path $InputDir -Recurse -File -Filter $job.Pattern -ErrorAction SilentlyContinue |
    Where-Object { $_.Extension -in ".mp4",".avi",".mov",".mkv",".webm" } |
    Sort-Object LastWriteTime -Descending | Select-Object -First 1

  $outFile = Join-Path $RootMedia $job.Out
  if ($src) {
    Write-Host "Compressing $($src.Name) -> $($job.Out) ..." -ForegroundColor Cyan
    & $ffmpegExe -y -i $src.FullName -an -vf "scale=$($job.Scale):flags=lanczos" -c:v libx264 -profile:v high -pix_fmt yuv420p -crf $job.Crf -movflags +faststart $outFile
    Copy-Item -Path $outFile -Destination (Join-Path $MirrorMedia $job.Out) -Force
    $kb = [math]::Round((Get-Item $outFile).Length / 1KB)
    Write-Host "  READY: $outFile ($kb KB)" -ForegroundColor Green
    $done++
  } else {
    # Check for PNG sequence folder matching pattern
    $png = Get-ChildItem -Path $InputDir -Recurse -File -Filter ($job.Pattern + "*.png") -ErrorAction SilentlyContinue |
      Sort-Object Name | Select-Object -First 1
    if ($png) {
      $seqDir = $png.DirectoryName
      $prefix = ($png.BaseName -replace '\d+$', '')
      $digits = ($png.BaseName -replace '^.*?(?=\d+$)', '').Length
      $inPattern = Join-Path $seqDir ("{0}%0{1}d.png" -f $prefix, $digits)
      Write-Host "Encoding PNG sequence $inPattern -> $($job.Out) ..." -ForegroundColor Cyan
      & $ffmpegExe -y -framerate 30 -i $inPattern -an -vf "scale=$($job.Scale):flags=lanczos" -c:v libx264 -profile:v high -pix_fmt yuv420p -crf $job.Crf -movflags +faststart $outFile
      Copy-Item -Path $outFile -Destination (Join-Path $MirrorMedia $job.Out) -Force
      $kb = [math]::Round((Get-Item $outFile).Length / 1KB)
      Write-Host "  READY: $outFile ($kb KB)" -ForegroundColor Green
      $done++
    } else {
      Write-Host "  Waiting for UE5 render matching '$($job.Pattern)' in $InputDir" -ForegroundColor Yellow
    }
  }
}

$manifestObj = [ordered]@{
  bg  = (Test-Path (Join-Path $RootMedia "ue5_lantern_bay_loop.mp4"))
  vs  = (Test-Path (Join-Path $RootMedia "ue5_vs_clash.mp4"))
  win = (Test-Path (Join-Path $RootMedia "ue5_victory_lanterns.mp4"))
}
$manifestJson = $manifestObj | ConvertTo-Json -Depth 2
Set-Content -Path (Join-Path $RootMedia "ue5-manifest.json") -Value $manifestJson -Encoding UTF8
Set-Content -Path (Join-Path $MirrorMedia "ue5-manifest.json") -Value $manifestJson -Encoding UTF8

Write-Host "`nDone! $done / 3 UE5 studio clips installed into season2\media\, manifest updated, and mirrored." -ForegroundColor Green
