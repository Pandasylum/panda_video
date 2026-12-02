# Montage voix EP6 + timing.json / env.js calculés à partir des morceaux de voix du mp3 d'origine
import subprocess as sp, numpy as np, json, re
from scipy.io import wavfile
from scipy.signal import butter, sosfilt, fftconvolve
sr=44100
def dec(path, af=None):
    cmd=['ffmpeg','-v','error','-i',path]+(['-af',af] if af else [])+['-ac','1','-ar',str(sr),'-f','f32le','-']
    return np.frombuffer(sp.run(cmd,capture_output=True,check=True).stdout,np.float32).astype(np.float64)
S=lambda t:int(round(t*sr))
x=dec('voix_orig.mp3'); co=dec('corr.mp3')
def fit(a,n): return a[:n] if len(a)>=n else np.pad(a,(0,n-len(a)))
EQ='equalizer=f=180:t=q:w=1:g=3,equalizer=f=3000:t=q:w=1.2:g=-3,aecho=0.8:0.5:28|61:0.22|0.12'
man=fit(dec('voix_orig.mp3','rubberband=pitch=0.86:tempo=1,'+EQ),len(x))           # réglage EP5
tired=fit(dec('voix_orig.mp3','rubberband=pitch=0.84:tempo=1,'+EQ+',lowpass=f=4800'),len(x))
def rms(a): v=a[np.abs(a)>.01]; return np.sqrt(np.mean(v**2))
# voix « souvenir » : bande étroite, léger flottement, grande réverbération + souffle inversé avant l'attaque
wob=fit(dec('voix_orig.mp3','vibrato=f=3.2:d=0.07'),len(x))
rs=np.random.RandomState(4); t=np.arange(S(2.0))/sr
ir=rs.randn(len(t))*np.exp(-t*3.2); ir=sosfilt(butter(2,3500,'low',fs=sr,output='sos'),ir); ir[:S(.025)]=0; ir/=np.sqrt(np.sum(ir**2))
def memory(a,b,wet=.55,rev=True):
    seg=wob[S(a):S(b)].copy(); k=S(.02); seg[:k]*=np.linspace(0,1,k); seg[-k:]*=np.linspace(1,0,k)
    seg=sosfilt(butter(4,[280,3600],'band',fs=sr,output='sos'),seg)*1.35
    w=fftconvolve(seg,ir); w*=rms(seg)/(rms(w)+1e-9)
    out=np.zeros(len(w)); out[:len(seg)]+=seg*(1-wet*.4); out+=w*wet
    pre=np.zeros(S(.5))
    if rev:
        head=seg[:S(.35)]; r=fftconvolve(head[::-1],ir[:S(.6)])[::-1][-S(.85):-S(.35)]
        r=fit(r,S(.5)); pre=r/(np.max(np.abs(r))+1e-9)*.07*np.linspace(0,1,S(.5))**2
    return pre,out
y=x.copy()
def swap(a,b,src,g=1.0):
    i,j=S(a),S(b); m=np.zeros(j-i)+1; k=S(.03); m[:k]=np.linspace(0,1,k); m[-k:]=np.linspace(1,0,k)
    s=src[i:j]*g*(rms(x[i:j])/(rms(src[i:j])+1e-9)); y[i:j]=y[i:j]*(1-m)+s*m
def add(at,sig,g=1.0):
    i=S(at); n=min(len(sig),len(y)-i); y[i:i+n]+=sig[:n]*g
# 1) voix de l'homme (ses citations)
swap(12.00,15.90,man,1.05); swap(17.85,20.75,man,1.05); swap(32.15,34.35,man,1.0)
swap(29.55,32.12,tired,.98)
# 2) « L'ascenseur n'aime pas le chaos » : souvenir (appliqué après les coupes, pour que la traîne remplisse le silence)
pre_ch,mem_ch=memory(24.30,26.15,.6)
y[S(24.30):S(26.15)]=0
# 3) « Surtout… ne pas dormir » : ta propre voix, en écho, qui monte sous la sienne puis finit seule
_,m1=memory(29.80,30.60,.5,False); _,m2=memory(30.95,31.98,.6,False)
add(29.80+.13,m1,.18); add(30.95+.12,m2,.55)
_,m3=memory(31.30,31.98,.9,False); add(32.02,m3,.17)     # « dormir » qui revient, loin
# 4) « Un ding » dit : retiré (remplacé par le vrai ding)
a,b=S(36.20),S(37.05); y[a:b]=0
# 5) correction A / B, au même niveau que la prise principale
co=co[:S(9.18)]*(rms(x[S(53.2):S(62.3)])/rms(co)); k=S(.015); co[:k]*=np.linspace(0,1,k); co[-k:]*=np.linspace(1,0,k)
# 6) assemblage : segments (a,b) du montage d'origine, silences insérés
CUT=[('x',0,1.00),('x',1.28,2.72),('x',3.10,26.20),('sil',.76),('x',26.20,36.00),('sil',.16),('x',36.00,52.29),('corr',),('sil',1.10),('x',63.05,len(x)/sr)]
parts=[]; MAP=[]; pos=0.0; corr_at=0
for c in CUT:
    if c[0]=='x': seg=y[S(c[1]):S(c[2])]; MAP.append((c[1],c[2],pos))
    elif c[0]=='sil': seg=np.zeros(S(c[1]))
    else: seg=co; corr_at=pos
    parts.append(seg); pos+=len(seg)/sr
z=np.concatenate(parts)
def M(t):
    for a,b,p in MAP:
        if t<b: return p+max(0,t-a)
    return pos
def put(at,sig):
    i=S(at); n=min(len(sig),len(z)-i); z[i:i+n]+=sig[:n]
put(M(24.30)-.5,pre_ch); put(M(24.30),mem_ch)
z=z/max(1,np.max(np.abs(z))/.98)
wavfile.write('voix.wav',sr,(z*32767).astype(np.int16))
sp.run('ffmpeg -v error -y -i voix.wav -b:a 192k voix.mp3',shell=True,check=True)
# ---------- calage ----------
o=lambda a,b:(M(a),M(b)); c=lambda a,b:(corr_at+a,corr_at+b)
P=[("Vous avez choisi : s'approcher de cet homme…",[o(0,.86),o(1.43,2.60)]),
("Avant ta première question, il ouvre un carnet à la dernière page.",[o(3.28,4.46),o(4.90,6.53)]),
("Derrière lui, quatre paires d'yeux suivent chacun de tes gestes.",[o(7.27,7.85),o(8.29,10.58)]),
("Il lit : « Quand le sweat jaune approche… dis que c'est la neuvième fois. »",[o(11.24,11.58),o(12.30,13.80),o(14.28,15.64)]),
("Son doigt descend d'une ligne.",[o(16.24,17.52)]),
("« Apparemment… je dois te donner ça. »",[o(18.17,18.94),o(19.52,20.46)]),
("C'est un papier plié en quatre, couvert de ton écriture.",[o(21.06,22.42),o(22.71,23.86)]),
("« L'ascenseur n'aime pas le chaos. »",[o(24.44,25.93)]),
("La voix de l'homme ralentit.",[o(26.47,27.60)]),
("Il montre son carnet :",[o(28.18,29.09)]),
("« Surtout… ne pas dormir. »",[o(29.92,30.48),o(31.06,31.87)]),
("« On compte… sur toi. »",[o(32.46,33.10),o(33.54,34.05)]),
("Et son regard se vide.",[o(34.70,35.75)]),
("Les autres quittent la cabine.",[o(37.52,38.73)]),
("Il referme son carnet et les suit vers l'escalier.",[o(39.26,41.57)]),
("La femme au chignon ferme la marche, une clé à la main :",[o(42.27,44.83)]),
("la quatre cent douze.",[o(45.52,46.53)]),
("L'ascenseur reste vide,",[o(47.20,48.38)]),
("portes ouvertes.",[o(48.76,49.52)]),
("Alors… tu fais quoi ?",[o(50.20,50.58),o(51.03,51.45)]),
("A : essayer de semer le chaos : deux boutons à la fois, quitte à finir n'importe où.",[c(0,.29),c(.80,2.04),c(2.44,3.52),c(3.78,4.96)]),
("B : suivre cette clé, sans savoir qui t'attend là-haut.",[c(5.73,5.97),c(6.45,7.38),c(7.69,9.13)]),
("A ou B ?",[o(63.10,63.75)]),("Réponds en commentaire.",[o(64.26,65.23)]),("Parce que…",[o(65.73,66.40)])]
res=[]
for text,seg in P:
    words=text.split(" "); wl=[len(w)+1 if not re.fullmatch(r"[«»:?!…;,.]+",w) else 0 for w in words]; tl=sum(wl); vt=sum(b-a for a,b in seg)
    def at(v,end=False):
        for a,b in seg:
            d=b-a
            if v<d or (end and v<=d+1e-6): return a+v
            v-=d
        return seg[-1][1]
    acc=0; ws=[]
    for w,l in zip(words,wl):
        if l: ws.append([w,round(at(acc/tl*vt),3),round(at((acc+l)/tl*vt,True),3)])
        acc+=l
    res.append({"text":text,"start":round(seg[0][0],3),"end":round(seg[-1][1],3),"words":ws})
json.dump(res,open('timing.json','w'),ensure_ascii=False)
open('timing.js','w').write('window.TIMING='+json.dumps(res,ensure_ascii=False)+';')
n=int(len(z)/sr*30); e=np.array([np.sqrt(np.mean(z[int(i*sr/30):int((i+1)*sr/30)]**2)+1e-12) for i in range(n)]); e=np.clip(e/np.percentile(e,95),0,1)
open('env.js','w').write('window.ENV='+json.dumps([round(float(v),3) for v in e])+';')
DING=M(36.00)+.55
json.dump(dict(ding=DING),open('voix_ev.json','w'))
print('durée',round(len(z)/sr,2),'ding',round(DING,2))
for i,r in enumerate(res): print(i,r['start'],r['end'],r['text'][:40])
