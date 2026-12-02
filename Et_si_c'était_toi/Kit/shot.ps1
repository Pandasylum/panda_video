# shot.ps1 — captures de contrôle SANS Python (même rôle que shot.py) : .\shot.ps1 prev/a 1.5 4.3 ...   (v2 en 1er temps : .\shot.ps1 prev/b v2 1.5)
# Options : -Page autre.html (par défaut index3d.html s'il existe, sinon index.html) ; -Query '&scenes=scenes3d_test_appart.js&tm=aces' (réglages ajoutés à l'adresse).
param([Parameter(Mandatory = $true, Position = 0)][string]$Prefix, [Parameter(ValueFromRemainingArguments = $true)][string[]]$Rest, [string]$Page = '', [string]$Query = '')
Set-Location $PSScriptRoot; . .\edge.ps1
$q = '?export'; if ($Rest -and $Rest[0] -eq 'v2') { $q = '?export&v2'; $Rest = $Rest[1..($Rest.Count)] }
if (-not $Page) { $Page = if (Test-Path index3d.html) { 'index3d.html' } else { 'index.html' } }
$dir = Split-Path $Prefix -Parent; if ($dir) { New-Item -ItemType Directory -Force $dir | Out-Null }
$s = Start-Edge 540 960
try {
  Open-Page $s $Page ($q + $Query)
  foreach ($t in $Rest) {
    $tt = [double]::Parse($t, [Globalization.CultureInfo]::InvariantCulture)
    Invoke-Js $s "render($tt), 1" | Out-Null
    Save-Shot $s ("{0}_{1}.png" -f $Prefix, $tt.ToString('000.0', [Globalization.CultureInfo]::InvariantCulture))
  }
  if ($s.Errors.Count) { $s.Errors | Select-Object -First 5 } else { 'aucune erreur' }
  $av = Invoke-Js $s 'JSON.stringify(window.LIEUX_AVERT || [])' | ConvertFrom-Json; if ($av.Count) { 'Avertissements :'; $av | Select-Object -First 10 | ForEach-Object { "  ! $_" } }
} finally { Stop-Edge $s }
