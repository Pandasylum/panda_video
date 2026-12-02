# check_lieux.ps1 — verrouillage des lieux SANS Python (même rôle que check_lieux.py).
#   .\check_lieux.ps1                         vérifie tous les lieux (lieux\*.js)
#   .\check_lieux.ps1 qvcm_appartement        vérifie un lieu
#   .\check_lieux.ps1 -Valider <id> [-Force]  enregistre l'empreinte et les vues de référence (lieux\ref\) après validation à l'œil
# Vérification : empreinte = registre (sinon REFUSÉ, avec la liste des objets ajoutés / déplacés), puis chaque vue de référence
# est re-rendue et comparée (écart signalé au-delà du seuil ; carte des écarts dans lieux\ref\ecarts\). Code de sortie 1 si refus.
param([Parameter(Position = 0)][string[]]$Ids, [switch]$Valider, [switch]$Force, [double]$Pct = 0.5, [double]$Moy = 1.5)
Set-Location $PSScriptRoot; . .\edge.ps1
$regFile = 'lieux\registre.json'
$reg = [ordered]@{}
if (Test-Path $regFile) { (Get-Content $regFile -Raw -Encoding utf8 | ConvertFrom-Json).PSObject.Properties | ForEach-Object { $reg[$_.Name] = $_.Value } }
if (-not $Ids) { $Ids = Get-ChildItem lieux -Filter *.js | Where-Object { $_.Name -ne 'registre.js' } | ForEach-Object { $_.BaseName } }
New-Item -ItemType Directory -Force lieux\ref | Out-Null
$utf8 = New-Object Text.UTF8Encoding $false
function Save-Registre {
  $o = [ordered]@{}; foreach ($k in ($reg.Keys | Sort-Object)) { $o[$k] = $reg[$k] }
  [IO.File]::WriteAllText((Join-Path $PWD $regFile), ($o | ConvertTo-Json -Depth 6), $utf8)
  $js = "// registre.js — généré par check_lieux (ne pas modifier à la main) : empreintes des lieux validés, lu par core3d.js`nwindow.REGISTRE = {`n"
  $js += (($o.Keys | ForEach-Object { "  '$_': { hash: '$($o[$_].hash)', valide_le: '$($o[$_].valide_le)' }" }) -join ",`n") + "`n};`n"
  [IO.File]::WriteAllText((Join-Path $PWD 'lieux\registre.js'), $js, $utf8)
}
$refus = 0
$s = Start-Edge 1100 1000
try {
  foreach ($id in $Ids) {
    Open-Page $s voir_lieu.html "?lieu=$id&export"
    $r = Invoke-Js $s 'VOIR.report()'
    if (-not $r) { Write-Host "$id : le lieu ne se charge pas ($($s.Errors -join ' | '))" -ForegroundColor Red; $refus++; continue }
    foreach ($e in $r.erreurs) { Write-Host "  ! $e" -ForegroundColor Yellow }
    $old = $reg[$id]
    $cur = @{}; foreach ($o in $r.objets) { $cur[$o[0]] = $o[1] }
    $oldSet = @{}; if ($old) { foreach ($o in $old.objets) { $oldSet[$o[0]] = $o[1] } }
    $ajout = @($cur.Keys | Where-Object { -not $oldSet.ContainsKey($_) })
    $perdu = @($oldSet.Keys | Where-Object { -not $cur.ContainsKey($_) })
    if ($Valider) {
      if ($old -and $perdu.Count -and -not $Force) {
        Write-Host "$id : $($perdu.Count) élément(s) validé(s) déplacé(s) ou supprimé(s) — refusé sans -Force :" -ForegroundColor Red
        $perdu | Select-Object -First 12 | ForEach-Object { Write-Host "    - $($oldSet[$_])" }; $refus++; continue
      }
      foreach ($v in $r.vues) { Save-DataUrl (Invoke-Js $s "VOIR.vue('$v')") "lieux\ref\$($id)_$v.png" }
      $reg[$id] = [ordered]@{ nom = $r.nom; serie = $r.serie; version = $r.version; hash = $r.hash; valide_le = (Get-Date -Format 'yyyy-MM-dd HH:mm');
        vues = @($r.vues); seuil = [ordered]@{ pct = $Pct; moyenne = $Moy }; objets = @($r.objets) }
      Save-Registre
      Write-Host "$id : VALIDÉ — empreinte $($r.hash), $($r.objets.Count) éléments, $($r.vues.Count) vues de référence (lieux\ref\)" -ForegroundColor Green
      continue
    }
    if (-not $old) { Write-Host "$id : NON VALIDÉ (empreinte $($r.hash)) — regarder voir_lieu.html?lieu=$id puis .\check_lieux.ps1 -Valider $id" -ForegroundColor Red; $refus++; continue }
    $ok = $true
    if ($old.hash -ne $r.hash) {
      $ok = $false
      if ($perdu.Count) { Write-Host "$id : REFUSÉ — $($perdu.Count) élément(s) validé(s) déplacé(s), modifié(s) ou supprimé(s) :" -ForegroundColor Red; $perdu | Select-Object -First 12 | ForEach-Object { Write-Host "    - $($oldSet[$_])" } }
      else { Write-Host "$id : REFUSÉ — décor modifié sans validation ($($ajout.Count) ajout(s), rien de déplacé)" -ForegroundColor Red }
      if ($ajout.Count) { $ajout | Select-Object -First 12 | ForEach-Object { Write-Host "    + $($cur[$_])" } }
    }
    $p = if ($old.seuil) { $old.seuil.pct } else { $Pct }; $m = if ($old.seuil) { $old.seuil.moyenne } else { $Moy }
    $res = Invoke-Js $s "VOIR.check($p, $m)"
    foreach ($v in $res.PSObject.Properties) {
      $x = $v.Value
      if ($x.manque) { Write-Host "  vue $($v.Name) : image de référence absente" -ForegroundColor Red; $ok = $false }
      elseif ($x.taille) { Write-Host "  vue $($v.Name) : taille différente ($($x.taille -join ' '))" -ForegroundColor Red; $ok = $false }
      elseif (-not $x.ok) {
        New-Item -ItemType Directory -Force lieux\ref\ecarts | Out-Null; Save-DataUrl $x.carte "lieux\ref\ecarts\$($id)_$($v.Name).png"
        Write-Host ("  vue {0} : ÉCART {1} % des pixels, moyenne {2} (seuil {3} % / {4}) → lieux\ref\ecarts\{5}_{0}.png" -f $v.Name, $x.pct, $x.moyenne, $p, $m, $id) -ForegroundColor Red; $ok = $false
      } else { Write-Host ("  vue {0} : ok ({1} %, {2})" -f $v.Name, $x.pct, $x.moyenne) }
    }
    $art = Invoke-Js $s 'VOIR.artefacts()'
    if ($art.zfighting.Count) { $ok = $false; Write-Host "  Z-FIGHTING : $($art.zfighting.Count) paire(s) de faces confondues (matières différentes) :" -ForegroundColor Red; $art.zfighting | Select-Object -First 8 | ForEach-Object { Write-Host "    · $_" } }
    else { Write-Host '  z-fighting : aucun' }
    foreach ($v in $art.acne.PSObject.Properties) { if (-not $v.Value.ok) { $ok = $false; New-Item -ItemType Directory -Force lieux\ref\ecarts | Out-Null; Save-DataUrl $v.Value.carte "lieux\ref\ecarts\$($id)_$($v.Name)_acne.png"
        Write-Host ("  ACNÉ D'OMBRE vue {0} : {1} % → lieux\ref\ecarts\{2}_{0}_acne.png" -f $v.Name, $v.Value.pct, $id) -ForegroundColor Red } else { Write-Host ("  acné d'ombre vue {0} : {1} %" -f $v.Name, $v.Value.pct) } }
    if ($ok) { Write-Host "$id : OK (empreinte $($r.hash), validée le $($old.valide_le))" -ForegroundColor Green } else { $refus++ }
  }
} finally { Stop-Edge $s }
if ($refus) { exit 1 }
