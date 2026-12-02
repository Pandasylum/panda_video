# sfx.py — bruitages synthétiques (numpy/scipy) calés sur events.json. Modèle (Ascenseur EP1) à adapter événement par événement.
# Lit la durée totale dans dur.txt (écrit par render.py) et finit par master() de sfxlib.py.
# Pour la fin en boucle, reprendre en fin de fichier la même nappe d'ambiance que dans les premières secondes.
import numpy as np, json
from scipy.signal import butter, lfilter
from scipy.io import wavfile
from sfxlib import master   # v3 : réverbération + stéréo + limiteur doux
ev=json.load(open('events.json'))
sr=44100; DUR=float(open('dur.txt').read()); N=int(DUR*sr); T=np.arange(N)/sr; rs=np.random.RandomState(7)   # v3 : durée totale écrite par render.py (boucle comprise)
def lp(x,f): b,a=butter(2,f/(sr/2),'low'); return lfilter(b,a,x)
def bp(x,f1,f2): b,a=butter(2,[f1/(sr/2),f2/(sr/2)],'band'); return lfilter(b,a,x)
def env(t0,t1,a=.05,r=.05):
    e=np.zeros(N); i0,i1=int(t0*sr),int(t1*sr); e[i0:i1]=1; ia,ir=int(a*sr),int(r*sr)
    e[i0:i0+ia]=np.linspace(0,1,ia); e[i1-ir:i1]=np.minimum(e[i1-ir:i1],np.linspace(1,0,ir)); return e
def add(sig,t0,x):
    i=int(t0*sr);
    if i>=N: return
    n=min(len(x),N-i); sig[i:i+n]+=x[:n]
out=np.zeros(N); noise=rs.randn(N)
# silence parfait : ambiances coupées entre « Et ce silence… » et « trop parfait »
s0,s1=ev['s'][8]-.1,ev['s'][10]
quiet=np.ones(N); quiet[(T>s0)&(T<s1)]=0
for edge,sgn in ((s0,1),(s1,-1)): pass
quiet=lp(quiet,30)
# ville / rue 0 - 9.6
out+=lp(noise,400)*.06*env(0,9.6,.5,.8)*(.6+.4*np.sin(2*np.pi*.15*T))
# pas dans la rue
t=ev['s'][2]+.1
while t<ev['s'][4]-.2:
    n=int(.14*sr); tt=np.arange(n)/sr; add(out,t,(np.sin(2*np.pi*95*tt)*np.exp(-tt*30)*.4+lp(noise[:n],1200)*np.exp(-tt*45)*.3)); t+=.62
# horloge tic-tac 2.6 - 4.4
t=ev['s'][1]
while t<ev['s'][2]:
    n=int(.04*sr); add(out,t,rs.randn(n)*np.exp(-np.linspace(0,10,n))*.35); t+=1.0
# bouton 7
n=int(.12*sr); tt=np.arange(n)/sr; add(out,ev['press'],np.sin(2*np.pi*1800*tt)*np.exp(-tt*40)*.35+lp(rs.randn(n),2500)*np.exp(-tt*60)*.3)
# portes (glissement) à la fermeture et à l'ouverture
def slide(t0,d=.9):
    n=int(d*sr); x=bp(rs.randn(n),200,1400)*np.sin(np.pi*np.arange(n)/n)*.28; add(out,t0,x)
slide(ev['close']); slide(ev['open']+.0,1.3)
# cabine : ronronnement + montée
mo=env(ev['close']+.8,ev['stop'],.8,.15)
f=55+10*np.clip((T-ev['close'])/8,0,1); out+=np.sin(2*np.pi*np.cumsum(f)/sr)*.07*mo
# néon qui grésille 15.5-17.8 puis bourdonnement
nz=bp(noise,2000,6000)*(rs.rand(N)>.97)*0;
bz=np.sin(2*np.pi*100*T)*.03*(.6+.4*np.sin(2*np.pi*23*T)); out+=bz*env(ev['s'][7],ev['s'][8],.1,.1)
cr=bp(noise,1500,5000)*(np.sin(2*np.pi*13*T)>.7)*.09*env(ev['s'][7],ev['s'][8],.1,.1); out+=cr
# bourdonnement de fond du néon (cabine) jusqu'à l'extinction
out+=np.sin(2*np.pi*100*T)*.012*env(ev['s'][10],ev['off'],.3,.02)
# ding à l'arrêt
n=int(1.6*sr); tt=np.arange(n)/sr; add(out,ev['stop'],(np.sin(2*np.pi*880*tt)+.5*np.sin(2*np.pi*1320*tt))*np.exp(-tt*3)*.28)
# clic
n=int(.04*sr); add(out,ev['click'],rs.randn(n)*np.exp(-np.linspace(0,9,n))*.7+0)
n=int(.12*sr); tt=np.arange(n)/sr; add(out,ev['click'],np.sin(2*np.pi*2200*tt)*np.exp(-tt*50)*.3)
# le 13 s'allume
n=int(1.2*sr); tt=np.arange(n)/sr; add(out,ev['b13'],np.sin(2*np.pi*(660+200*tt)*tt)*np.exp(-tt*4)*.25)
# extinction
n=int(1.6*sr); tt=np.arange(n)/sr; add(out,ev['off'],np.sin(2*np.pi*(60-25*tt/1.6)*tt)*np.exp(-tt*2)*.7+lp(rs.randn(n),300)*np.exp(-tt*6)*.45)
# drone sombre après extinction + tension finale
out+=(np.sin(2*np.pi*(42+6*np.clip((T-ev['off'])/12,0,1))*T)*.06+np.sin(2*np.pi*(311+3*np.sin(T))*T)*.008)*env(ev['off'],DUR,2,.4)
# coeur à partir de « Alors, dis-moi »
t=ev['s'][28]
while t<DUR-.6:
    for d,g in [(0,.5),(.22,.35)]:
        n=int(.2*sr); tt=np.arange(n)/sr; add(out,t+d,np.sin(2*np.pi*52*tt)*np.exp(-tt*16)*g)
    t+=.85
out=out*np.maximum(quiet,0.0) if False else out
master(out, sr, 'sfx.wav')   # v3 (remplace la normalisation + wavfile.write)
