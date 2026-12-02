# Kit — compléments (20/11/2026) : pastille à deux lignes, carte de résultat, couvertures v3

À utiliser avec `kit_code.md`. Les §1 et §2 s'appliquent à `index.html` pour tout épisode produit à partir du 20/11. Le §3 remplace `cover2.py` (obsolète). Règles de placement et de durée : `guide_production.md` §3 et §5.

## 1. Pastille à deux lignes (« ÉPISODE N · TITRE » + « TU CHOISIS LA SUITE À LA FIN »)
**CSS** : remplacer la ligne `#pill{...}` par :
```css
#pill{position:absolute;top:18.4%;left:50%;white-space:nowrap;text-align:center;font-weight:700;color:#fff;background:rgba(10,8,20,.6);border:.35cqw solid rgba(232,50,58,.9);border-radius:6cqw;padding:1cqw 3.2cqw 1.1cqw 3.6cqw;opacity:0;box-shadow:0 .8cqw 2.4cqw rgba(0,0,0,.45);transform:translateX(-50%)}
#pill .l1{display:block;font-size:2.5cqw;letter-spacing:.3em;padding-left:.3em;margin-bottom:.5cqw}
#pill .l2{display:block;font-size:3.1cqw;letter-spacing:.12em}
```
**HTML** : remplacer `<div id="pill">TU CHOISIS LA SUITE À LA FIN</div>` par :
```html
<div id="pill"><span class="l1" id="pillEp"></span><span class="l2" id="pillTx">TU CHOISIS LA SUITE À LA FIN</span></div>
```
**JS** : remplacer `if (CFG.pillText) pill.textContent = CFG.pillText;` par :
```javascript
if (CFG.pillText) document.getElementById('pillTx').textContent = CFG.pillText;
{ const pe = document.getElementById('pillEp'); if (CFG.pillEp) { pe.textContent = CFG.pillEp; pe.style.color = CFG.pillEpCol || '#fff'; } else pe.style.display = 'none'; }
```
**CFG** : `pillEp: 'ÉPISODE 4 · L\'ASCENSEUR'`, `pillEpCol: '#ff7a3a'`.

## 2. Carte « VOUS AVEZ CHOISI » (EP2 et suivants, 26 % du haut)
**CSS** (avant `#sub{`) :
```css
#vc{position:absolute;color:#fff;top:26%;left:15%;right:15%;opacity:0;text-align:center;background:rgba(8,6,16,.5);border-radius:3cqw;padding:1.1cqw 2cqw 1.5cqw;box-shadow:0 .8cqw 2.4cqw rgba(0,0,0,.45)}
#vc .vt{font-weight:700;font-size:2.8cqw;letter-spacing:.2em;padding-left:.2em;margin-bottom:.8cqw;text-shadow:0 .3cqw 1cqw rgba(0,0,0,.8)}
#vc .vb{position:relative;height:4cqw;border-radius:1.2cqw;background:rgba(255,255,255,.14);overflow:hidden;margin-top:.8cqw}
#vc .vb i{position:absolute;left:0;top:0;bottom:0;border-radius:1.2cqw;width:0}
#vc .vb b{position:absolute;left:1.6cqw;top:0;line-height:4cqw;font-size:2.8cqw;font-weight:700}
#vc .vb em{position:absolute;right:1.6cqw;top:0;line-height:4cqw;font-size:3.3cqw;font-weight:700;font-style:normal;font-variant-numeric:tabular-nums}
#vc .vb.w{box-shadow:0 0 0 .4cqw #fff}
```
**HTML** (avant `<div id="sub">`) :
```html
<div id="vc"><div class="vt">VOUS AVEZ CHOISI</div><div class="vb" id="vbA"><i style="background:#ff8a2a"></i><b>A</b><em></em></div><div class="vb" id="vbB"><i style="background:#3a77f5"></i><b>B</b><em></em></div></div>
```
**JS** (dans `render(t)`, avant le bloc « sous-titres ») :
```javascript
{ const vc = document.getElementById('vc'), V = CFG.prevVote;
  if (V && FX) {
    const [v0, v1] = V.t || [.3, 4.4], a = easeOut(prog(t, v0, v0 + .35)), b = 1 - prog(t, v1 - .3, v1), g = easeOut(prog(t, v0 + .25, v0 + 1.4));
    vc.style.opacity = a * b; vc.style.transform = `translateY(${(1 - a) * -1.5}cqw)`;
    [['vbA', V.a, V.a >= V.b], ['vbB', V.b, V.b > V.a]].forEach(([id, v, w]) => { const r = document.getElementById(id); r.classList.toggle('w', w); r.querySelector('i').style.width = (v * g) + '%'; r.querySelector('em').textContent = Math.round(v * g) + ' %'; });
  } else vc.style.opacity = 0; }
```
**CFG** : `prevVote: { a: 40, b: 60, t: [.3, 4.2] }` (pourcentages réels du décompte de 10 h). Absente à l'EP1. Égalité : `a: 50, b: 50`.

## 3. Couvertures v3 : `cover.html` + `cover3.py`
Dans le dossier de l'épisode (avec `core.js`, le fichier de scènes et `node_modules/@fontsource/oswald`) : `python3 cover3.py jobs.json`, un job par épisode :
`{"story":"asc","ep":4,"hook":"LA RUE EST DÉSERTE.<br>TU <em>SORS</em> ?","scenes":"scenes_ep4.js","timing":"timing.js","bg":{"t":2.2,"z":1,"dy":4},"out":"couverture_ascenseur_ep4.png"}`
`bg.t` = temps de l'image de fond (mise en place) ; `z`, `dx`, `dy` (%) recadrent ; `bg.dark` = variante sans lumière (Phare). `timing` = le vrai `timing.js` de l'épisode (sinon un calage factice est utilisé).

### `cover.html`
```html
<!DOCTYPE html>
<html lang="fr"><head><meta charset="utf-8"><title>Couverture v3 — Et si c'était toi ?</title>
<style>
@font-face{font-family:Osw;font-weight:700;src:url(node_modules/@fontsource/oswald/files/oswald-latin-700-normal.woff2)}
@font-face{font-family:Osw;font-weight:600;src:url(node_modules/@fontsource/oswald/files/oswald-latin-600-normal.woff2)}
html,body{margin:0;height:100%;background:#000;overflow:hidden}
.stage{position:relative;width:100vw;height:100vh;margin:auto;overflow:hidden;container-type:inline-size;background:#05040c;font-family:Osw,Impact,sans-serif}
#scene{position:absolute;inset:0;width:100%;height:100%;transform-origin:50% 50%;filter:brightness(1.12)}
.fx{position:absolute;inset:0;pointer-events:none}
#grade{mix-blend-mode:soft-light}
#tex{mix-blend-mode:overlay;background-size:100% 100%}
#grain{inset:-2%;mix-blend-mode:overlay;background-size:34cqw 34cqw}
.cv{position:absolute;inset:0;pointer-events:none;text-align:center;color:#fff;--c:#ff7a3a;--c2:#ffb54a}
.cv .wash{position:absolute;inset:0;background:linear-gradient(to bottom,rgba(4,3,10,.92) 0%,rgba(4,3,10,.55) 22%,rgba(4,3,10,0) 34%,rgba(4,3,10,0) 46%,rgba(4,3,10,.72) 58%,rgba(4,3,10,.96) 72%,rgba(4,3,10,.98) 100%)}
.cv .tint{position:absolute;inset:0;background:radial-gradient(ellipse 90% 40% at 50% 100%,var(--c) 0%,rgba(0,0,0,0) 70%);mix-blend-mode:screen;opacity:.22}
.cv .tint2{position:absolute;inset:0;background:var(--c);mix-blend-mode:color;opacity:.16}
.cv .sig{position:absolute;top:13.4%;left:0;right:0;font-weight:700;font-size:4.5cqw;letter-spacing:.14em;padding-left:.14em;white-space:nowrap;display:flex;align-items:center;justify-content:center;gap:2.4cqw;text-shadow:0 .4cqw 1.6cqw rgba(0,0,0,.9)}
.cv .sig b{color:#e8323a;font-weight:700}
.cv .sig i{display:block;width:9cqw;height:.35cqw;background:rgba(255,255,255,.55)}
.cv .emb{position:absolute;top:18.2%;left:50%;transform:translateX(-50%)}
.cv .bot{position:absolute;top:var(--bt,55.4%);left:0;right:0;display:flex;flex-direction:column;align-items:center}
.cv .pre{font-weight:600;font-size:4.2cqw;letter-spacing:.42em;padding-left:.42em;color:rgba(255,255,255,.88);text-shadow:0 .4cqw 1.6cqw rgba(0,0,0,.9)}
.cv .title{margin-top:.4cqw;font-weight:700;font-size:var(--ts,15.5cqw);line-height:1;letter-spacing:.02em;white-space:nowrap;color:var(--c);
  -webkit-text-stroke:1.2cqw #0a0608;paint-order:stroke fill;text-shadow:0 0 5cqw color-mix(in srgb,var(--c) 45%,transparent),0 1.2cqw 3cqw rgba(0,0,0,.9)}
.cv .prog{margin-top:2.4cqw;display:flex;gap:1.6cqw;align-items:center}
.cv .prog span{display:block;width:var(--sw,9.5cqw);height:1.3cqw;border-radius:1cqw;background:rgba(255,255,255,.16);box-shadow:inset 0 0 0 .25cqw rgba(255,255,255,.28)}
.cv .prog span.on{background:var(--c);box-shadow:none;opacity:.55}
.cv .prog span.cur{background:var(--c);box-shadow:0 0 3cqw var(--c);opacity:1;height:2cqw}
.cv .hook{margin-top:2.6cqw;padding:0 5%;font-weight:700;font-size:6.2cqw;line-height:1.14;letter-spacing:.03em;color:#fff;
  -webkit-text-stroke:.9cqw #000;paint-order:stroke fill;text-shadow:0 .6cqw 2cqw rgba(0,0,0,.85)}
.cv .hook em{font-style:normal;color:var(--c2)}
.cv .ab{margin-top:2.6cqw;display:flex;gap:2.4cqw;justify-content:center;align-items:center}
.cv .ab .k{width:9.6cqw;height:9.6cqw;border-radius:2.4cqw;font-weight:700;font-size:7cqw;line-height:9.6cqw;box-shadow:0 1cqw 3cqw rgba(0,0,0,.6)}
.cv .ab .a{background:#ff8a2a}.cv .ab .b{background:#3a77f5}
.cv .ab .ou{font-weight:700;font-size:5cqw;letter-spacing:.08em;-webkit-text-stroke:.8cqw #000;paint-order:stroke fill}
.lift{position:relative;width:46cqw;padding:1.6cqw;border-radius:3.2cqw;background:linear-gradient(160deg,#77736a,#3b3933 45%,#24221e);box-shadow:0 2cqw 5cqw rgba(0,0,0,.7),inset 0 .3cqw 0 rgba(255,255,255,.25)}
.lift .scr{position:relative;border-radius:2cqw;background:radial-gradient(ellipse at 50% 40%,#1a0d07,#050303 70%);padding:2.2cqw 0 1.6cqw;overflow:hidden;box-shadow:inset 0 0 0 .4cqw #000}
.lift .scr::after{content:'';position:absolute;inset:0;background:repeating-linear-gradient(to bottom,rgba(0,0,0,0) 0 .55cqw,rgba(0,0,0,.35) .55cqw .8cqw)}
.lift .row{display:flex;align-items:center;justify-content:center;gap:2.2cqw}
.lift .arr{font-size:7cqw;color:var(--c);text-shadow:0 0 2.5cqw var(--c);line-height:1}
.lift .ep{font-weight:700;font-size:6.6cqw;letter-spacing:.06em;color:var(--c);text-shadow:0 0 2.5cqw var(--c);line-height:1;align-self:flex-end;margin-bottom:2.6cqw}
.lift .num{position:relative;font-weight:700;font-size:21cqw;line-height:.86;color:var(--c);text-shadow:0 0 3cqw var(--c),0 0 1cqw var(--c);font-variant-numeric:tabular-nums}
.lift .cap{margin-top:1.2cqw;font-weight:600;font-size:2.6cqw;letter-spacing:.5em;padding-left:.5em;color:rgba(255,190,150,.55)}
.plaque{position:relative;width:48cqw;padding:2.4cqw 0 2cqw;border-radius:1.4cqw;background:linear-gradient(165deg,#d9c07a 0%,#a8873e 38%,#7a5d22 70%,#c2a25a 100%);box-shadow:0 2cqw 5cqw rgba(0,0,0,.7),inset 0 0 0 .5cqw #5a4214,inset 0 0 0 1.2cqw rgba(255,240,190,.25)}
.plaque::before{content:'';position:absolute;inset:2cqw;border:.35cqw solid rgba(60,40,8,.75);border-radius:.6cqw}
.plaque .scw{position:absolute;width:2.2cqw;height:2.2cqw;border-radius:50%;background:radial-gradient(circle at 35% 35%,#f3e2a8,#6a4f18);box-shadow:0 .2cqw .4cqw rgba(0,0,0,.6)}
.plaque .l1{font-weight:600;font-size:3.1cqw;letter-spacing:.42em;padding-left:.42em;color:#3a2808;text-shadow:0 .2cqw 0 rgba(255,240,190,.45)}
.plaque .num{font-weight:700;font-size:19cqw;line-height:.95;color:#2c1d05;text-shadow:0 .3cqw 0 rgba(255,240,190,.5),0 -.2cqw 0 rgba(0,0,0,.35)}
.plaque .l2{font-weight:600;font-size:2.5cqw;letter-spacing:.36em;padding-left:.36em;color:#3a2808;opacity:.85}
.plaque .glow{position:absolute;left:-30%;right:-30%;top:-40%;bottom:-40%;background:radial-gradient(ellipse at 50% 50%,rgba(255,210,90,.35),rgba(255,210,90,0) 60%);z-index:-1}
.roundel{display:flex;align-items:center;gap:3cqw}
.roundel .rd{width:30cqw;height:30cqw;border-radius:50%;background:#0d1a14;box-shadow:0 0 0 2.2cqw var(--c),0 0 6cqw color-mix(in srgb,var(--c) 60%,transparent),0 2cqw 5cqw rgba(0,0,0,.7);display:flex;flex-direction:column;align-items:center;justify-content:center}
.roundel .rd small{font-weight:600;font-size:3.2cqw;letter-spacing:.3em;padding-left:.3em;color:var(--c)}
.roundel .rd b{font-weight:700;font-size:17cqw;line-height:.95;color:#f2f5ee}
.crt{position:relative;width:48cqw;padding:2.4cqw 0 2cqw;border-radius:3cqw;background:radial-gradient(ellipse at 50% 45%,#0e2a33,#03090c 75%);box-shadow:0 0 0 1.2cqw #1b2226,0 0 0 1.6cqw #000,0 2cqw 5cqw rgba(0,0,0,.7);overflow:hidden}
.crt::after{content:'';position:absolute;inset:0;background:repeating-linear-gradient(to bottom,rgba(0,0,0,0) 0 .5cqw,rgba(0,0,0,.4) .5cqw .75cqw)}
.crt .l1{font-weight:600;font-size:3cqw;letter-spacing:.34em;padding-left:.34em;color:var(--c);opacity:.8}
.crt .num{font-weight:700;font-size:18cqw;line-height:1;color:var(--c);text-shadow:0 0 3cqw var(--c)}
.crt .wave{height:3cqw;margin:0 4cqw;background:linear-gradient(90deg,transparent,var(--c),transparent);mask:repeating-linear-gradient(90deg,#000 0 1cqw,transparent 1cqw 1.6cqw);opacity:.7}
.cal{width:40cqw;border-radius:2cqw;overflow:hidden;background:#f1ece0;box-shadow:0 2cqw 5cqw rgba(0,0,0,.7)}
.cal .hd{background:#c8302f;color:#fff;font-weight:700;font-size:5.4cqw;letter-spacing:.24em;padding:1.2cqw 0 1cqw .24em}
.cal .num{font-weight:700;font-size:20cqw;line-height:1.05;color:#1d1a16}
.cal .ft{font-weight:600;font-size:2.6cqw;letter-spacing:.36em;padding:0 0 1.6cqw .36em;color:#6b6358}
</style></head>
<body>
<div class="stage" id="stage">
<svg id="scene" viewBox="0 0 540 960" preserveAspectRatio="xMidYMid slice">
<defs>
<linearGradient id="gNight" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0a0820"/><stop offset="1" stop-color="#1c1340"/></linearGradient>
<linearGradient id="gNight2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#070612"/><stop offset="1" stop-color="#1a1236"/></linearGradient>
<linearGradient id="gDusk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1a1238"/><stop offset=".45" stop-color="#4a2358"/><stop offset=".8" stop-color="#b13a4c"/><stop offset="1" stop-color="#f08a42"/></linearGradient>
<linearGradient id="gSea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a1d4c"/><stop offset="1" stop-color="#0b091e"/></linearGradient>
<linearGradient id="gBeam" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="rgba(255,225,140,.85)"/><stop offset="1" stop-color="rgba(255,225,140,0)"/></linearGradient>
<linearGradient id="gBeamL" x1="1" y1="0" x2="0" y2="0"><stop offset="0" stop-color="rgba(255,225,140,.8)"/><stop offset="1" stop-color="rgba(255,225,140,0)"/></linearGradient>
<radialGradient id="rGlow"><stop offset="0" stop-color="rgba(255,214,110,.9)"/><stop offset=".4" stop-color="rgba(255,190,80,.3)"/><stop offset="1" stop-color="rgba(255,190,80,0)"/></radialGradient>
<radialGradient id="rGlowO"><stop offset="0" stop-color="rgba(255,150,60,.75)"/><stop offset="1" stop-color="rgba(255,120,60,0)"/></radialGradient>
<radialGradient id="rGlowW"><stop offset="0" stop-color="rgba(235,245,200,.8)"/><stop offset="1" stop-color="rgba(235,245,200,0)"/></radialGradient>
<radialGradient id="rRed"><stop offset="0" stop-color="rgba(255,50,60,.75)"/><stop offset="1" stop-color="rgba(255,40,60,0)"/></radialGradient>
<radialGradient id="gVig"><stop offset=".55" stop-color="rgba(0,0,0,0)"/><stop offset="1" stop-color="rgba(0,0,0,.6)"/></radialGradient>
</defs>
<g id="rig"><g id="root"></g></g>
</svg>
<div class="fx" id="grade"></div><div class="fx" id="tex"></div><div class="fx" id="grain"></div>
</div>
<script>
// calage : le vrai timing.js de l'épisode si JOB.timing est fourni, sinon un calage factice (34 phrases de 8 mots)
const J0 = window.JOB || {};
if (!J0.timing) window.TIMING = Array.from({ length: 34 }, (_, i) => ({ start: i * 1.9, end: i * 1.9 + 1.5, words: Array.from({ length: 8 }, (_, k) => ['w', i * 1.9 + k * .18]) }));
document.write((J0.timing ? `<script src="${J0.timing}"><\/script>` : '') + `<script src="core.js"><\/script><script src="${J0.scenes || 'scenes2.js'}"><\/script>`);
</script>
<script>
// moteur allégé : même étalonnage que index.html (sat, lift, grade froid, texture, grain), sans HUD ni sous-titres
const root = document.getElementById('root');
const shotObjs = shots.map(s => { const g = el('g', { display: 'none' }, root), cam = el('g', {}, g); return { s, g, cam, upd: s.build(cam) }; });
(function () {
  const defs = document.querySelector('#scene defs'), f = el('filter', { id: 'post', x: '-5%', y: '-5%', width: '110%', height: '110%', 'color-interpolation-filters': 'sRGB' }, defs);
  const sat = .74, gm = 1.05, lf = .035, fn = (e, o) => `type="gamma" amplitude="${(1 - lf).toFixed(3)}" exponent="${e}" offset="${o.toFixed(3)}"`;
  f.innerHTML = `<feColorMatrix in="SourceGraphic" type="saturate" values="${sat}" result="s"/><feComponentTransfer in="s"><feFuncR ${fn(gm, lf)}/><feFuncG ${fn(gm, lf)}/><feFuncB ${fn(gm * .96, lf * 1.25)}/></feComponentTransfer>`;
  document.getElementById('rig').setAttribute('filter', 'url(#post)');
  const gr = document.getElementById('grade'); gr.style.background = 'linear-gradient(to bottom,#5a6478 0%,rgba(128,128,128,0) 45%,#1c2a40 100%)'; gr.style.opacity = .4;
  const W = 270, H = 480, c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'), im = x.createImageData(W, H), r = rng(5);
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const v = 128 + noise1(i * .035 + noise1(j * .02, 9) * 3, j * .7 % 97) * 10 + noise1(i * .11, j * .13 % 50 + 3) * 6 + (r() - .5) * 14, p = (j * W + i) * 4; im.data[p] = im.data[p + 1] = im.data[p + 2] = v; im.data[p + 3] = 255; }
  x.putImageData(im, 0, 0); const te = document.getElementById('tex'); te.style.backgroundImage = `url(${c.toDataURL()})`; te.style.opacity = .45;
  const c2 = document.createElement('canvas'); c2.width = c2.height = 256; const x2 = c2.getContext('2d'), im2 = x2.createImageData(256, 256), r2 = rng(11);
  for (let i = 0; i < im2.data.length; i += 4) { const v = 128 + (r2() + r2() + r2() - 1.5) * 120; im2.data[i] = im2.data[i + 1] = im2.data[i + 2] = v; im2.data[i + 3] = 255; }
  x2.putImageData(im2, 0, 0); const gn = document.getElementById('grain'); gn.style.backgroundImage = `url(${c2.toDataURL()})`; gn.style.opacity = .06;
})();
window.FIG_RIM = .35;
window.renderBG = function (t) {
  window.__T = t; let idx = 0; shotObjs.forEach((o, i) => { if (t >= o.s.t0) idx = i; });
  shotObjs.forEach((o, i) => A(o.g, { display: i === idx ? 'inline' : 'none' }));
  const o = shotObjs[idx], lt = t - o.s.t0, c = Object.assign({ z: 1, ox: 270, oy: 480, px: 0, py: 0, rot: 0 }, o.s.cam(lt, 5));
  A(o.cam, { transform: `translate(${c.ox},${c.oy}) rotate(${c.rot}) scale(${c.z}) translate(${-c.ox},${-c.oy}) translate(${c.px},${c.py})` });
  o.upd(lt, t);
};
const STORIES = {
  asc:    { pre: 'UNE NUIT DANS', title: "L'ASCENSEUR", c: '#ff7a3a', c2: '#ffb54a', emblem: 'lift', total: 6 },
  phare:  { pre: '', title: 'LE PHARE', c: '#ffcf4d', c2: '#ffd98a', emblem: 'plaque', total: 8, ts: '19cqw' },
  ligne:  { pre: '', title: 'LIGNE ZÉRO', c: '#3fd08a', c2: '#8af0bf', emblem: 'roundel', total: 10, ts: '16.5cqw' },
  signal: { pre: '', title: 'LE SIGNAL 9', c: '#4fd6ff', c2: '#a6ecff', emblem: 'crt', total: 6, ts: '15.5cqw' },
  mardi:  { pre: '', title: 'LE MÊME MARDI', c: '#f2c14e', c2: '#ffe08a', emblem: 'cal', total: 6, ts: '13cqw' }
};
function emblemHTML(S, ep) {
  const n = String(ep);
  switch (S.emblem) {
    case 'lift': return `<div class="lift"><div class="scr"><div class="row"><span class="arr">▲</span><span class="ep">EP</span><span class="num">${n}</span></div></div><div class="cap">ÉPISODE</div></div>`;
    case 'plaque': return `<div class="plaque"><div class="glow"></div>${[[2.6, 2.6], [2.6, null], [null, 2.6], [null, null]].map(([l, t]) => `<i class="scw" style="${l != null ? 'left:2.6cqw' : 'right:2.6cqw'};${t != null ? 'top:2.6cqw' : 'bottom:2.6cqw'}"></i>`).join('')}<div class="l1">ÉPISODE</div><div class="num">${n}</div><div class="l2">PHARE DU ROCHER</div></div>`;
    case 'roundel': return `<div class="roundel"><div class="rd"><small>ÉPISODE</small><b>${n}</b></div></div>`;
    case 'crt': return `<div class="crt"><div class="l1">CANAL 09 · ÉPISODE</div><div class="num">${n.padStart(2, '0')}</div><div class="wave"></div></div>`;
    case 'cal': return `<div class="cal"><div class="hd">MARDI</div><div class="num">${n}</div><div class="ft">ÉPISODE</div></div>`;
  }
}
window.renderCover = function (J) {
  const S = STORIES[J.story], st = document.getElementById('stage');
  const b = J.bg || {}; document.getElementById('scene').style.transform = `translate(${b.dx || 0}%,${b.dy || 0}%) scale(${b.z || 1})`;
  renderBG(b.t || 0);
  const tot = Math.max(S.total, J.ep), seg = Array.from({ length: tot }, (_, i) => `<span class="${i + 1 < J.ep ? 'on' : i + 1 === J.ep ? 'cur' : ''}"></span>`).join('');
  const d = document.createElement('div'); d.className = 'cv';
  d.style.setProperty('--c', S.c); d.style.setProperty('--c2', S.c2); if (S.ts) d.style.setProperty('--ts', S.ts);
  d.style.setProperty('--sw', Math.min(9.5, 64 / tot - 1.6) + 'cqw'); if (!S.pre) d.style.setProperty('--bt', '57.6%');
  d.innerHTML = `<div class="tint2"></div><div class="wash"></div><div class="tint"></div>
    <div class="sig"><i></i><span>ET SI C'ÉTAIT <b>TOI ?</b></span><i></i></div>
    <div class="emb">${emblemHTML(S, J.ep)}</div>
    <div class="bot">${S.pre ? `<div class="pre">${S.pre}</div>` : ''}<div class="title">${S.title}</div>
    <div class="prog">${seg}</div>
    <div class="hook">${J.hook}</div>
    <div class="ab"><div class="k a">A</div><div class="ou">OU</div><div class="k b">B</div><div class="ou">?</div></div></div>`;
  st.appendChild(d);
};
</script>
</body></html>
```

### `cover3.py`
```python
# cover3.py — couvertures v3 « Et si c'était toi ? » (1080x1920). Usage : python3 cover3.py jobs.json
# Job : story (asc | phare | ligne | signal | mardi), ep, hook (HTML : <em> = mot en couleur, <br> = retour),
#       scenes (fichier de scènes de l'épisode), timing (timing.js de l'épisode, conseillé),
#       bg = {t: temps de l'image de fond, z: zoom, dx/dy: décalage en %, dark: variante éteinte}, out
import json, os, sys
from playwright.sync_api import sync_playwright

jobs = json.load(open(sys.argv[1]))
here = os.path.dirname(os.path.abspath(__file__))
with sync_playwright() as p:
    b = p.chromium.launch()
    for J in jobs:
        os.makedirs(os.path.dirname(J['out']) or '.', exist_ok=True)
        ctx = b.new_context(viewport={'width': 1080, 'height': 1920})
        ctx.add_init_script(f"window.JOB = {json.dumps({'scenes': J['scenes'], 'timing': J.get('timing'), 'dark': J.get('bg', {}).get('dark', False)})};")
        pg = ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.goto(f'file://{here}/cover.html'); pg.evaluate('document.fonts.ready'); pg.wait_for_timeout(400)
        pg.evaluate('J => renderCover(J)', J); pg.wait_for_timeout(250)
        pg.screenshot(path=J['out']); ctx.close()
        print(J['out'], errs[:2] or 'ok')
    b.close()
```
Aperçu 3:4 de contrôle : recadrer l'image entre 240 et 1680 px de hauteur (`PIL.Image.crop((0, 240, 1080, 1680))`) et la regarder avant de livrer.
