# edge.ps1 — pilote Edge sans fenêtre (protocole DevTools), pour les machines SANS Python : même rôle que Playwright dans
# shot.py / render.py / check_lieux.py. À charger avec « . .\edge.ps1 » (utilisé par shot.ps1, render.ps1, check_lieux.ps1).
# Ne touche à rien d'autre : profil Edge temporaire, fermé à la fin.
$ErrorActionPreference = 'Stop'
$EDGE = @("$env:ProgramFiles\Microsoft\Edge\Application\msedge.exe", "${env:ProgramFiles(x86)}\Microsoft\Edge\Application\msedge.exe") | Where-Object { Test-Path $_ } | Select-Object -First 1
if (-not $EDGE) { throw 'Microsoft Edge introuvable.' }

function Start-Edge([int]$W = 540, [int]$H = 960, [int]$Port = 0) {
  if (-not $Port) { $Port = Get-Random -Minimum 9300 -Maximum 9800 }
  $prof = Join-Path $env:TEMP ("edge_kit_" + $Port)
  $a = @('--headless=new', "--remote-debugging-port=$Port", "--user-data-dir=`"$prof`"", "--window-size=$W,$H", '--hide-scrollbars',
         '--allow-file-access-from-files', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader', '--disable-gpu-vsync', '--disable-frame-rate-limit',
         '--no-first-run', '--disable-extensions', 'about:blank')
  $p = Start-Process -FilePath $EDGE -ArgumentList $a -PassThru -WindowStyle Hidden
  $tab = $null
  for ($i = 0; $i -lt 100 -and -not $tab; $i++) {
    Start-Sleep -Milliseconds 150
    try { $tab = (Invoke-RestMethod "http://127.0.0.1:$Port/json" -TimeoutSec 2) | Where-Object { $_.type -eq 'page' } | Select-Object -First 1 } catch { }
  }
  if (-not $tab) { throw 'Edge ne répond pas sur le port de débogage.' }
  $ws = New-Object System.Net.WebSockets.ClientWebSocket
  $ws.Options.KeepAliveInterval = [TimeSpan]::FromSeconds(30)
  $ws.ConnectAsync([uri]$tab.webSocketDebuggerUrl, [Threading.CancellationToken]::None).Wait()
  $s = [pscustomobject]@{ P = $p; WS = $ws; Id = 0; Prof = $prof; Errors = New-Object System.Collections.ArrayList; W = $W; H = $H }
  Invoke-Cdp $s 'Runtime.enable' @{} | Out-Null
  Invoke-Cdp $s 'Page.enable' @{} | Out-Null
  Invoke-Cdp $s 'Emulation.setDeviceMetricsOverride' @{ width = $W; height = $H; deviceScaleFactor = 1; mobile = $false } | Out-Null
  return $s
}

function Receive-Msg($s) {
  $buf = New-Object byte[] 1048576; $ms = New-Object System.IO.MemoryStream
  do {
    $seg = New-Object System.ArraySegment[byte] -ArgumentList (, $buf)
    $r = $s.WS.ReceiveAsync($seg, [Threading.CancellationToken]::None).GetAwaiter().GetResult()
    $ms.Write($buf, 0, $r.Count)
  } while (-not $r.EndOfMessage)
  return [Text.Encoding]::UTF8.GetString($ms.ToArray())
}

# Envoie une commande et renvoie la réponse brute (texte JSON). Les événements reçus entre-temps sont lus :
# les erreurs JS (exceptions, console.error) sont gardées dans $s.Errors.
function Invoke-Cdp($s, [string]$method, $params) {
  $s.Id++; $id = $s.Id
  $msg = @{ id = $id; method = $method; params = $params } | ConvertTo-Json -Depth 8 -Compress
  $b = [Text.Encoding]::UTF8.GetBytes($msg)
  $s.WS.SendAsync((New-Object System.ArraySegment[byte] -ArgumentList (, $b)), 'Text', $true, [Threading.CancellationToken]::None).GetAwaiter().GetResult() | Out-Null
  while ($true) {
    $t = Receive-Msg $s
    if ($t.StartsWith("{`"id`":$id,")) { return $t }
    if ($t -match '"method":"Runtime.exceptionThrown"') { if ($t -match '"description":"((?:[^"\\]|\\.)*)"') { [void]$s.Errors.Add($matches[1]) } else { [void]$s.Errors.Add('exception JS') } }
    elseif ($t -match '"method":"Runtime.consoleAPICalled"' -and $t -match '"type":"error"') {
      if ($t -match '"value":"((?:[^"\\]|\\.)*)"') { $v = $matches[1]; if ($v -notmatch 'voix.mp3|ERR_FILE') { [void]$s.Errors.Add($v) } } }
  }
}

# Évalue une expression JS (await permis) ; renvoie la valeur (texte, nombre ou objet décodé).
function Invoke-Js($s, [string]$expr) {
  $r = Invoke-Cdp $s 'Runtime.evaluate' @{ expression = $expr; awaitPromise = $true; returnByValue = $true }
  $o = $r | ConvertFrom-Json
  if ($o.result.exceptionDetails) { throw ('JS : ' + $o.result.exceptionDetails.exception.description) }
  return $o.result.result.value
}

function Open-Page($s, [string]$path, [string]$query = '') {
  $u = ([uri](Resolve-Path $path).Path).AbsoluteUri + $query
  Invoke-Cdp $s 'Page.navigate' @{ url = $u } | Out-Null
  for ($i = 0; $i -lt 200; $i++) { Start-Sleep -Milliseconds 100; if ((Invoke-Js $s 'document.readyState') -eq 'complete') { break } }
  Invoke-Js $s 'document.fonts.ready.then(() => 1)' | Out-Null
  Start-Sleep -Milliseconds 300
}

# Capture de la page (format jpeg|png). clip = @(x, y, w, h) facultatif.
function Save-Shot($s, [string]$file, [string]$fmt = 'png', [int]$q = 95, $clip = $null) {
  $p = @{ format = $fmt; optimizeForSpeed = $true }
  if ($fmt -eq 'jpeg') { $p.quality = $q }
  if ($clip) { $p.clip = @{ x = $clip[0]; y = $clip[1]; width = $clip[2]; height = $clip[3]; scale = 1 } }
  $r = Invoke-Cdp $s 'Page.captureScreenshot' $p
  $i = $r.IndexOf('"data":"') + 8; $j = $r.IndexOf('"', $i)
  [IO.File]::WriteAllBytes($file, [Convert]::FromBase64String($r.Substring($i, $j - $i)))
}

# Écrit une image envoyée par la page en dataURL (canvas.toDataURL) dans un fichier.
function Save-DataUrl([string]$dataUrl, [string]$file) {
  $k = $dataUrl.IndexOf(','); [IO.File]::WriteAllBytes($file, [Convert]::FromBase64String($dataUrl.Substring($k + 1)))
}

function Stop-Edge($s) {
  try { Invoke-Cdp $s 'Browser.close' @{} | Out-Null } catch { }
  try { $s.WS.Dispose() } catch { }
  Start-Sleep -Milliseconds 300
  try { if (-not $s.P.HasExited) { Stop-Process -Id $s.P.Id -Force } } catch { }
  Remove-Item -Recurse -Force $s.Prof -ErrorAction SilentlyContinue
}
