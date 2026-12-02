/* resultats.js — affichage des résultats de vote, identique d'un épisode à l'autre.
   Une seule source pour la carte « VOUS AVEZ CHOISI » (vidéo) et la story. Ne pas styliser ailleurs.
   Données : { a, b } = nombres de votes (des pourcentages marchent aussi), la, lb = noms courts des choix
   (obligatoires), tirage: 'A'|'B' si égalité. */
(function () {
  const COL = { A: '#ff8a2a', B: '#3a77f5' };

  function calc(V) {
    const a = +V.a, b = +V.b, n = a + b;
    if (!(a >= 0 && b >= 0 && n > 0)) throw new Error('resultats : votes a / b invalides');
    const pa = Math.round(100 * a / n), egalite = a === b;
    const tirage = egalite && (V.tirage === 'A' || V.tirage === 'B') ? V.tirage : null;
    return { a, b, pct: { A: pa, B: 100 - pa }, egalite, gagnant: egalite ? tirage : (a > b ? 'A' : 'B') };
  }

  const css = `
#vc{position:absolute;color:#fff;top:26%;left:15%;right:15%;opacity:0;text-align:center;background:rgba(8,6,16,.5);border-radius:3cqw;padding:1.1cqw 2cqw 1.5cqw;box-shadow:0 .8cqw 2.4cqw rgba(0,0,0,.45)}
#vc .vt{font-weight:700;font-size:2.8cqw;letter-spacing:.2em;padding-left:.2em;margin-bottom:.8cqw;text-shadow:0 .3cqw 1cqw rgba(0,0,0,.8)}
.vb{position:relative;height:4cqw;border-radius:1.2cqw;background:rgba(255,255,255,.14);margin-top:.8cqw;color:#fff}
.vb i{position:absolute;left:0;top:0;bottom:0;border-radius:1.2cqw;width:0}
.vb b{position:absolute;left:1.6cqw;top:0;line-height:4cqw;font-size:2.8cqw;font-weight:700;white-space:nowrap;text-shadow:0 .3cqw 1cqw rgba(0,0,0,.8)}
.vb b span{text-transform:uppercase}
.vb em{position:absolute;right:1.6cqw;top:0;line-height:4cqw;font-size:3.3cqw;font-weight:700;font-style:normal;font-variant-numeric:tabular-nums}
.vb.w{box-shadow:0 0 0 .4cqw #fff}
.vb b span{position:absolute;left:4.4cqw;top:0;letter-spacing:.04em}
.rs{--c:#ff7a3a;position:absolute;inset:0;container-type:inline-size;color:#fff;text-align:center;font-family:Osw,Impact,sans-serif;font-weight:700;
  background:radial-gradient(ellipse 60% 30% at 50% 42%,color-mix(in srgb,var(--c) 17%,transparent),transparent 100%),radial-gradient(ellipse 55% 35% at 50% 96%,rgba(120,28,36,.4),transparent 100%),radial-gradient(ellipse 100% 75% at 50% 45%,#211513,#0a0708 100%)}
.rs>div{position:absolute;left:0;right:0;line-height:9cqw;white-space:nowrap}
.rs .sig{top:26.8cqw;font-size:4.3cqw;letter-spacing:.22em;padding-left:.22em}.rs .sig span{color:#e8323a}
.rs .badge{top:35.6cqw;height:16.4cqw}
.cle{display:block;width:46cqw;height:20cqw;overflow:visible}
.rs .badge>div{position:absolute;left:50%;top:50%;line-height:normal;transform:translate(-50%,-50%) scale(var(--k,1))}
.rs .simple{box-sizing:border-box;height:10.9cqw;line-height:10.1cqw;padding:0 5cqw;border:.37cqw solid var(--c);border-radius:1.3cqw;background:#150b09;color:var(--c);font-size:5.6cqw;letter-spacing:.1em;text-shadow:0 0 2.4cqw var(--c)}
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
.rs .tit{top:53.5cqw;left:8%;right:8%;height:19cqw;display:flex;align-items:center;justify-content:center;white-space:normal;text-wrap:balance;color:var(--c);font-size:8.9cqw;line-height:8.5cqw;letter-spacing:.03em}
.rs .vous{top:77.7cqw;font-size:6.1cqw;letter-spacing:.24em;padding-left:.24em}
.rs .bars{top:89.5cqw;left:8.33%;right:8.33%}
.rs .vb{height:13.9cqw;border-radius:3.2cqw;margin:0 0 3.1cqw}
.rs .vb i{border-radius:3.2cqw}
.rs .vb b,.rs .vb em{line-height:13.9cqw;font-size:7.2cqw}
.rs .vb em{right:4.2cqw;font-size:8.3cqw;text-shadow:0 .3cqw 1.2cqw rgba(0,0,0,.7)}
.rs .vb b{left:4.1cqw;text-shadow:none}
.rs .vb b span{left:12.1cqw;text-shadow:none}
.rs .vb.w{box-shadow:0 0 0 .65cqw #fff}
.rs .nv{top:120.6cqw;font-size:3.5cqw;letter-spacing:.09em;opacity:.8}
.rs .fin{top:134.1cqw;font-size:6.6cqw;letter-spacing:.04em}
.rs .suite{top:142.9cqw;font-size:3.8cqw;letter-spacing:.12em;opacity:.87}`;
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  const barre = L => `<div class="vb" data-k="${L}"><i style="background:${COL[L]}"></i><b>${L}<span></span></b><em></em></div>`;
  // noms des choix : corps réduit pour les noms longs, jamais sous le pourcentage
  function nommer(root, V, corps, largeur) {
    root.querySelectorAll('.vb').forEach(r => {
      const L = r.dataset.k, nom = V['l' + L.toLowerCase()];
      if (!nom) throw new Error('resultats : nom du choix ' + L + ' manquant (l' + L.toLowerCase() + ')');
      const s = r.querySelector('b span'); s.textContent = nom;
      s.style.fontSize = Math.min(corps, largeur / (nom.length * .55)) + 'cqw';
    });
  }
  function remplir(root, R, g) {
    root.querySelectorAll('.vb').forEach(r => {
      const L = r.dataset.k;
      r.classList.toggle('w', R.gagnant === L);
      r.querySelector('i').style.width = (R.pct[L] * g) + '%';
      r.querySelector('em').textContent = Math.round(R.pct[L] * g) + ' %';
    });
  }

  // Carte vidéo : fonction du temps. V = CFG.prevVote ({ a, b, tirage, t: [début, fin] }) ou null.
  const ramp = (t, a, b) => Math.min(1, Math.max(0, (t - a) / (b - a)));
  const ease = x => 1 - Math.pow(1 - x, 3);
  function carte(t, V) {
    const vc = document.getElementById('vc');
    if (!V) { vc.style.opacity = 0; return; }
    if (!vc.firstElementChild) {
      vc.innerHTML = '<div class="vt">VOUS AVEZ CHOISI</div>' + barre('A') + barre('B');
      nommer(vc, V, 2.6, 48);
    }
    const [v0, v1] = V.t || [.3, 2.8], a = ease(ramp(t, v0, v0 + .35)), b = 1 - ramp(t, v1 - .3, v1);
    vc.style.opacity = a * b; vc.style.transform = `translateY(${(1 - a) * -1.5}cqw)`;
    remplir(vc, calc(V), ease(ramp(t, v0 + .25, v0 + 1.4)));
  }

  // Emblèmes repris des couvertures v3 (kit_complements.md §3)
  function emblemHTML(type, ep) {
    const n = String(ep);
    switch (type) {
      case 'lift': return `<div class="lift"><div class="scr"><div class="row"><span class="arr">▲</span><span class="ep">EP</span><span class="num">${n}</span></div></div><div class="cap">ÉPISODE</div></div>`;
      case 'plaque': return `<div class="plaque"><div class="glow"></div>${[[2.6, 2.6], [2.6, null], [null, 2.6], [null, null]].map(([l, t]) => `<i class="scw" style="${l != null ? 'left:2.6cqw' : 'right:2.6cqw'};${t != null ? 'top:2.6cqw' : 'bottom:2.6cqw'}"></i>`).join('')}<div class="l1">ÉPISODE</div><div class="num">${n}</div><div class="l2">PHARE DU ROCHER</div></div>`;
      case 'roundel': return `<div class="roundel"><div class="rd"><small>ÉPISODE</small><b>${n}</b></div></div>`;
      case 'crt': return `<div class="crt"><div class="l1">CANAL 09 · ÉPISODE</div><div class="num">${n.padStart(2, '0')}</div><div class="wave"></div></div>`;
      case 'cal': return `<div class="cal"><div class="hd">MARDI</div><div class="num">${n}</div><div class="ft">ÉPISODE</div></div>`;
      case 'cle': return `<div><svg class="cle" viewBox="0 0 460 200"><g fill="none" stroke="var(--c)" stroke-width="20" stroke-linecap="round" stroke-linejoin="round"><circle cx="70" cy="80" r="52"/><path d="M122 80H250M206 80v40M240 80v54"/></g><path d="M70 28C100 -4 190 2 262 52" fill="none" stroke="#d8cbb8" stroke-width="5"/><path d="M262 52l42-34h136a12 12 0 0 1 12 12v140a12 12 0 0 1-12 12H274a12 12 0 0 1-12-12z" fill="#efe6d6"/><circle cx="283" cy="52" r="9" fill="#2a1c14"/><g fill="#2a1c14" text-anchor="middle" font-family="Osw,Impact,sans-serif"><text x="378" y="62" font-size="26" font-weight="600" letter-spacing="3">ÉPISODE</text><text x="365" y="162" font-size="104" font-weight="700">${n}</text></g></svg></div>`;
    default: return `<div class="simple">EP ${n}</div>`;   // histoire sans emblème défini
    }
  }

  // Story 1080×1920, modèle « Ascenseur EP4 ». J = { nom, ep, a, b, la, lb, tirage, couleur, embleme (lift | plaque | roundel | crt | cal | cle), suite }
  function story(J, parent) {
    const R = calc(J);
    if (R.egalite && !R.gagnant) throw new Error('resultats : égalité, indiquer le tirage au sort (A ou B)');
    const d = document.createElement('div'); d.className = 'rs';
    if (J.couleur) d.style.setProperty('--c', J.couleur);
    d.innerHTML = `<div class="sig">— ET SI C'ÉTAIT <span>TOI ?</span> —</div><div class="badge"></div><div class="tit"></div>
      <div class="vous">${R.egalite ? 'ÉGALITÉ !' : 'VOUS AVEZ VOTÉ'}</div>
      <div class="bars">${barre('A') + barre('B')}</div>
      <div class="nv">${R.a} VOTE${R.a > 1 ? 'S' : ''} POUR A · ${R.b} POUR B</div>
      <div class="fin">${R.egalite ? 'TIRAGE : ' : ''}<span style="color:${COL[R.gagnant]}">${R.gagnant}</span> L'EMPORTE</div>
      <div class="suite"></div>`;
    d.querySelector('.badge').innerHTML = emblemHTML(J.embleme, +J.ep);
    d.querySelector('.tit').textContent = J.nom.toUpperCase();
    d.querySelector('.suite').textContent = `Épisode ${+J.ep + 1}${J.suite ? ' · ' + J.suite : ''}`.toUpperCase();
    nommer(d, J, 3.8, 43);
    remplir(d, R, 1);
    parent.appendChild(d);
    const slot = d.querySelector('.badge'), e = slot.firstElementChild;
    e.style.setProperty('--k', Math.min(1, slot.clientHeight / e.offsetHeight));
    return R;
  }

  window.Resultats = { calc, carte, story };
})();
