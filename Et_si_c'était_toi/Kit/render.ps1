# render.ps1 — rendu image par image SANS Python (même rôle que render.py, un seul processus : la carte graphique fait le travail).
# Usage : .\render.ps1 [-Fps 30] [-Start 0] [-Dur D] [-Q 95] [-Out frames] [-Page index3d.html] [-Force] [-SS 1.5] [-Query '&scenes=autre.js']
#   -SS 1.5 : la 3D est rendue 1,5 fois plus grande puis réduite (bords lisses) — version finale seulement, les aperçus restent à 1×.
#   Refuse de rendre si un lieu n'est pas validé ou a été modifié (check_lieux) ; -Force pour passer outre (essais).
param([int]$Fps = 30, [double]$Start = 0, [double]$Dur = 0, [int]$Q = 95, [string]$Out = 'frames', [string]$Page = '', [switch]$Force, [double]$SS = 1, [string]$Query = '')
Set-Location $PSScriptRoot; . .\edge.ps1
if (-not $Page) { $Page = if (Test-Path index3d.html) { 'index3d.html' } else { 'index.html' } }
New-Item -ItemType Directory -Force $Out | Out-Null; Get-ChildItem $Out -Filter *.jpg | Remove-Item
$s = Start-Edge 1080 1920
try {
  $qs = '?export' + $Query; if ($SS -ne 1) { $qs += '&ss=' + $SS.ToString([Globalization.CultureInfo]::InvariantCulture) }
  Open-Page $s $Page $qs
  $le = Invoke-Js $s 'JSON.stringify(window.LIEUX_ERREURS || [])' | ConvertFrom-Json
  if ($le.Count -and -not $Force) { $le | ForEach-Object { Write-Host $_ -ForegroundColor Red }; throw 'Rendu refusé : lieu non validé ou modifié (voir check_lieux). -Force pour un essai.' }
  if (-not $Dur) { $Dur = [double](Invoke-Js $s 'window.DUR_TOTAL') - $Start }
  Set-Content dur.txt ($Dur.ToString('0.000', [Globalization.CultureInfo]::InvariantCulture)) -Encoding ascii -NoNewline
  $n = [int][Math]::Round($Dur * $Fps); $t0 = Get-Date
  for ($i = 0; $i -lt $n; $i++) {
    $t = ($Start + $i / $Fps).ToString([Globalization.CultureInfo]::InvariantCulture)
    Invoke-Js $s "render($t), 1" | Out-Null
    Save-Shot $s ("{0}\f_{1:D5}.jpg" -f $Out, $i) 'jpeg' $Q
  }
  $sec = ((Get-Date) - $t0).TotalSeconds
  "{0} images ({1:0.00} s à {2} i/s) en {3:0} s — {4:0} ms par image" -f $n, $Dur, $Fps, $sec, (1000 * $sec / [Math]::Max(1, $n))
  if ($s.Errors.Count) { 'Erreurs JS :'; $s.Errors | Select-Object -First 5 }
  $av = Invoke-Js $s 'JSON.stringify(window.LIEUX_AVERT || [])' | ConvertFrom-Json; if ($av.Count) { 'Avertissements :'; $av | Select-Object -First 10 | ForEach-Object { "  ! $_" } }
} finally { Stop-Edge $s }
