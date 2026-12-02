# sheet.ps1 — planche contact SANS Python (même rôle que sheet.py) : .\sheet.ps1 prev/a prev/sheet.png 5 [-W 270]
# Prend toutes les images dont le nom commence par le préfixe, triées, et les range en grille (n colonnes), légende = nom.
param([Parameter(Mandatory = $true)][string]$Prefix, [Parameter(Mandatory = $true)][string]$Out, [int]$Cols = 5, [int]$W = 270)
Add-Type -AssemblyName System.Drawing
if ($Prefix -match '[\\/]$') { $dir = $Prefix.TrimEnd('\','/'); $base = '' } else { $dir = Split-Path $Prefix -Parent; if (-not $dir) { $dir = '.' }; $base = Split-Path $Prefix -Leaf }
$files = Get-ChildItem $dir -File | Where-Object { $_.Name -like "$base*" -and $_.Extension -match 'png|jpg' -and $_.FullName -ne (Join-Path (Resolve-Path $dir) (Split-Path $Out -Leaf)) } | Sort-Object Name
if (-not $files) { throw "Aucune image pour $Prefix" }
$first = [Drawing.Image]::FromFile($files[0].FullName); $H = [int]($W * $first.Height / $first.Width); $first.Dispose()
$rows = [Math]::Ceiling($files.Count / $Cols)
$bmp = New-Object Drawing.Bitmap ($Cols * $W), ($rows * ($H + 22)); $g = [Drawing.Graphics]::FromImage($bmp)
$g.Clear([Drawing.Color]::Black); $g.InterpolationMode = 'HighQualityBicubic'
$font = New-Object Drawing.Font 'Segoe UI', 10; $br = [Drawing.Brushes]::Yellow
for ($i = 0; $i -lt $files.Count; $i++) {
  $im = [Drawing.Image]::FromFile($files[$i].FullName); $x = ($i % $Cols) * $W; $y = [Math]::Floor($i / $Cols) * ($H + 22)
  $g.DrawImage($im, $x, $y + 22, $W, $H); $g.DrawString($files[$i].BaseName, $font, $br, $x + 3, $y + 3); $im.Dispose()
}
$g.Dispose(); $bmp.Save((Join-Path (Resolve-Path (Split-Path $Out -Parent)) (Split-Path $Out -Leaf)), [Drawing.Imaging.ImageFormat]::Png); $bmp.Dispose()
"$($files.Count) images → $Out"
