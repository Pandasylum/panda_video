# timing.py — calage des phrases sur la voix (modèle mis à jour : Ascenseur EP5, 23/11). À adapter : liste phr (texte, pause en s) et dur.
# Détecte les silences du mp3, assigne les phrases du script aux morceaux de voix (programmation dynamique).
# Produit timing.json et timing.js.
import re, json, subprocess, itertools
phr = [
("Vous avez choisi : écouter le message…",.4),
("mais un bruit mécanique retentit déjà derrière toi : l'ascenseur se remet en marche.",.8),
("« Si tu écoutes ce message, c'est que tu as essayé de sortir. »",.8),
("« Ne cherche plus à partir.",.35),("Ils sont déjà là. »",.3),("« Ne ch— »",1.2),
("Le message se coupe brutalement.",.35),("Le répondeur s'éteint.",.8),
("Dans ton dos, les portes de l'ascenseur s'ouvrent.",.6),
("Plusieurs clients se tiennent debout à l'intérieur, immobiles.",.8),("Certains te sont familiers, sans que tu saches d'où.",.8),
("D'un seul mouvement, ils tournent tous la tête vers toi.",.8),
("L'un d'eux sort de la cabine et s'avance.",.5),("Tu recules jusqu'au comptoir.",.7),
("Les autres ne bougent pas.",.5),("Ils attendent.",.9),
("L'homme s'arrête à quelques pas.",.6),("« Tu ne te souviens vraiment pas de nous ? »",1.2),
("Il te reste deux choix.",.6),
("A : t'approcher de cet homme pour savoir ce qu'il sait de toi.",1.0),
("B : foncer vers l'escalier avant que les autres ne bougent.",1.2),
("Alors, dis-moi : A ou B ?",.4),("Réponds en commentaire.",.4),("Parce que…",0)]
out=subprocess.run("ffmpeg -v info -i voix.mp3 -af silencedetect=noise=-32dB:d=0.25 -f null - 2>&1",shell=True,capture_output=True,text=True).stdout
st=[float(x) for x in re.findall(r"silence_start: ([\d.]+)",out)]
en=[float(x) for x in re.findall(r"silence_end: ([\d.]+)",out)]
dur=float(subprocess.run("ffprobe -v error -show_entries format=duration -of csv=p=0 voix.mp3",shell=True,capture_output=True,text=True).stdout)
# chunks voiced: [0,st0],[en0,st1],...,[en_last,dur]
ch=[(0,st[0])]+[(en[i],st[i+1]) for i in range(len(st)-1)]+[(en[-1],dur)]
# drop tiny tail chunk
ch=[c for c in ch if c[1]-c[0]>0.15]
n=len(ch); m=len(phr)
sil=[ch[i+1][0]-ch[i][1] for i in range(n-1)]
L=[len(p[0]) for p in phr]
tot=sum(c[1]-c[0] for c in ch); rate=tot/sum(L)
INF=1e18
import functools
@functools.lru_cache(None)
def best(j,i):  # phrases j.. assigned starting at chunk i
    if j==m: return (0,()) if i==n else (INF,())
    res=(INF,())
    for k in range(i+1,n+1):
        if n-k < 0: break
        d=sum(c[1]-c[0] for c in ch[i:k])
        cost=(d-L[j]*rate)**2*4
        # inner silences are short pauses (comma), boundary silence should be ~ break
        if k<n and j<m-1: cost+=(sil[k-1]-(phr[j][1]+0.15))**2*3
        rest=best(j+1,k)
        if rest[0]<INF and cost+rest[0]<res[0]: res=(cost+rest[0],(k,)+rest[1])
    return res
c,ks=best(0,0)
print("chunks",n,"cost",c)
res=[];i=0
for j,k in enumerate(ks):
    seg=ch[i:k]; text=phr[j][0]
    words=text.split(" ")
    wl=[len(w)+1 for w in words]; tl=sum(wl)
    # voiced time cursor across segments
    vt=sum(s[1]-s[0] for s in seg)
    def at(x):
        for s in seg:
            d=s[1]-s[0]
            if x<=d: return s[0]+x
            x-=d
        return seg[-1][1]
    acc=0;ws=[]
    for w,l in zip(words,wl):
        ws.append([w,round(at(acc/tl*vt),3),round(at((acc+l)/tl*vt),3)]);acc+=l
    res.append({"text":text,"start":round(seg[0][0],3),"end":round(seg[-1][1],3),"words":ws})
    print(f"{j:2d} {seg[0][0]:5.1f}-{seg[-1][1]:5.1f} ({k-i}) {text}")
    i=k
json.dump(res,open("timing.json","w"),ensure_ascii=False)
open("timing.js","w").write("window.TIMING="+json.dumps(res,ensure_ascii=False)+";")   # v3 : timing.js écrit directement
# EP5 : le fragment coupé « Ne ch— » est rangé en fin de liste (les numéros des phrases ne bougent pas)
import os as _os
FRAG = next((i for i, p in enumerate(phr) if '—' in p[0]), None)   # phrase coupée (« Ne ch— ») : rangée en fin de liste
if FRAG is not None: res.append(res.pop(FRAG))
# EP5 : retire les jetons de ponctuation seuls (« » : ?) des mots (sous-titres propres)
import re as _re
for p in res: p["words"]=[w for w in p["words"] if not _re.fullmatch(r"[«»:?!…;,.]+",w[0])]
json.dump(res,open("timing.json","w"),ensure_ascii=False)
open("timing.js","w").write("window.TIMING="+json.dumps(res,ensure_ascii=False)+";")
# EP5 : mots du fragment calés sur le montage (frag_times.txt : début, fin de la voix, fin du grésillement)
if FRAG is not None and _os.path.exists('frag_times.txt'):
  f0,f1,f2=[float(x) for x in open('frag_times.txt').read().split()]
  res[-1].update(start=f0,end=f1+.12,words=[["Ne",f0,f0+.13],["ch—",f0+.13,f1]])
json.dump(res,open("timing.json","w"),ensure_ascii=False)
open("timing.js","w").write("window.TIMING="+json.dumps(res,ensure_ascii=False)+";")
