# Rendu SVG -> image avec Microsoft Edge sans fenêtre (déjà présent sur Windows, rien à installer ;
# même principe que Kit/edge.ps1) piloté par le protocole DevTools. Client WebSocket minimal en Python standard.
import os, json, time, base64, socket, struct, subprocess, tempfile, pathlib, shutil, urllib.request

def _edge():
    for v in ("ProgramFiles(x86)", "ProgramFiles", "LocalAppData"):
        p = pathlib.Path(os.environ.get(v, "")) / "Microsoft/Edge/Application/msedge.exe"
        if p.is_file(): return str(p)
    p = shutil.which("msedge")
    if p: return p
    raise SystemExit("Microsoft Edge introuvable.")

class _WS:
    def __init__(self, url):
        hp, chemin = url[len("ws://"):].split("/", 1); h, p = hp.split(":")
        self.s = socket.create_connection((h, int(p)), timeout=120)
        cle = base64.b64encode(os.urandom(16)).decode()
        self.s.sendall((f"GET /{chemin} HTTP/1.1\r\nHost: {hp}\r\nUpgrade: websocket\r\nConnection: Upgrade\r\n"
                        f"Sec-WebSocket-Key: {cle}\r\nSec-WebSocket-Version: 13\r\n\r\n").encode())
        rep = b""
        while b"\r\n\r\n" not in rep: rep += self.s.recv(4096)
        if b" 101 " not in rep.split(b"\r\n")[0]: raise RuntimeError(rep.decode(errors="replace"))
        self.reste = rep.split(b"\r\n\r\n", 1)[1]
    def _lire(self, n):
        while len(self.reste) < n:
            b = self.s.recv(1 << 20)
            if not b: raise ConnectionError("Edge a fermé la connexion")
            self.reste += b
        d, self.reste = self.reste[:n], self.reste[n:]; return d
    def envoyer(self, texte):
        d = texte.encode(); n = len(d); m = os.urandom(4)
        tete = bytes([0x81]) + (bytes([0x80 | n]) if n < 126 else bytes([0x80 | 126]) + struct.pack(">H", n) if n < 65536 else bytes([0x80 | 127]) + struct.pack(">Q", n))
        x = int.from_bytes(d, "little") ^ int.from_bytes((m * (n // 4 + 1))[:n], "little") if n else 0
        self.s.sendall(tete + m + (x.to_bytes(n, "little") if n else b""))
    def recevoir(self):
        msg = b""
        while True:
            a, b = self._lire(2); n = b & 0x7f
            if n == 126: n = struct.unpack(">H", self._lire(2))[0]
            elif n == 127: n = struct.unpack(">Q", self._lire(8))[0]
            d = self._lire(n); op = a & 0x0f
            if op == 8: raise ConnectionError("fermeture WebSocket")
            if op in (9, 10): continue
            msg += d
            if a & 0x80: return msg.decode()

class Navigateur:
    """Un Edge sans fenêtre, une page à la taille demandée. n.png(svg) -> octets PNG/JPEG."""
    def __init__(self, w, h):
        self.tmp = tempfile.mkdtemp(prefix="moteur_court_")
        self.p = subprocess.Popen([_edge(), "--headless=new", "--remote-debugging-port=0", f"--user-data-dir={self.tmp}", "--disable-gpu",
                                   "--hide-scrollbars", "--no-first-run", "--disable-extensions", "--force-device-scale-factor=1",
                                   f"--window-size={w},{h}", "about:blank"], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        f = pathlib.Path(self.tmp) / "DevToolsActivePort"
        port = None
        for _ in range(400):
            try: port = int(f.read_text().split()[0]); break
            except (OSError, ValueError, IndexError): time.sleep(.05)
        if not port: raise SystemExit("Edge n'a pas ouvert son port de débogage.")
        for _ in range(100):
            try:
                pages = [p for p in json.load(urllib.request.urlopen(f"http://127.0.0.1:{port}/json/list", timeout=2)) if p["type"] == "page"]
                if pages: break
            except OSError: pass
            time.sleep(.05)
        self.ws = _WS(pages[0]["webSocketDebuggerUrl"]); self.n = 0
        for _ in range(200):   # attendre que la page vierge soit chargée
            r = self.cmd("Runtime.evaluate", {"expression": "document.readyState==='complete'&&!!document.body", "returnByValue": True})
            if r.get("result", {}).get("value") is True: break
            time.sleep(.05)
        self.cmd("Emulation.setDeviceMetricsOverride", {"width": w, "height": h, "deviceScaleFactor": 1, "mobile": False})
        self.cmd("Runtime.evaluate", {"expression": "document.documentElement.style.cssText='margin:0;overflow:hidden;background:#000';"
                                                    "document.body.style.cssText='margin:0';"})
        self.w, self.h = w, h
    def cmd(self, methode, params=None):
        self.n += 1; i = self.n
        self.ws.envoyer(json.dumps({"id": i, "method": methode, "params": params or {}}))
        while True:
            m = json.loads(self.ws.recevoir())
            if m.get("id") == i:
                if "error" in m: raise RuntimeError(f"{methode} : {m['error']}")
                return m.get("result", {})
    def image(self, svg, fmt="png", qualite=92):
        js = f"(document.body||document.documentElement.appendChild(document.createElement('body'))).innerHTML={json.dumps(svg)};document.fonts.ready.then(()=>1)"
        for essai in range(20):   # une page qui se recharge au démarrage d'Edge : on réessaie
            r = self.cmd("Runtime.evaluate", {"expression": js, "awaitPromise": True})
            if not r.get("exceptionDetails"): break
            time.sleep(.1)
        else: raise RuntimeError(r["exceptionDetails"].get("exception", {}).get("description", str(r["exceptionDetails"]))[:300])
        p = {"format": fmt, "clip": {"x": 0, "y": 0, "width": self.w, "height": self.h, "scale": 1}}
        if fmt == "jpeg": p["quality"] = qualite
        return base64.b64decode(self.cmd("Page.captureScreenshot", p)["data"])
    def fermer(self):
        try: self.p.kill(); self.p.wait(5)
        except Exception: pass
        shutil.rmtree(self.tmp, ignore_errors=True)
    def __enter__(self): return self
    def __exit__(self, *a): self.fermer()

def png(svg, w, h, sortie):
    sortie = pathlib.Path(sortie).resolve(); sortie.parent.mkdir(parents=True, exist_ok=True)
    with Navigateur(w, h) as n: sortie.write_bytes(n.image(svg))
    return sortie
