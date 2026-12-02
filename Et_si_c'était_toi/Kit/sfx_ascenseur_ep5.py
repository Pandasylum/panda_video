# Bruitages EP5 (Ascenseur) : calés sur timing.json, mêmes formules que scenes_ep5.js
import numpy as np, json
from scipy.signal import butter, lfilter
from sfxlib import master
T_=json.load(open('timing.json')); Ts=lambda i:T_[i]['start']; Te=lambda i:T_[i]['end']; Wd=lambda i,k:T_[i]['words'][k][1]
sr=44100; DUR=float(open('dur.txt').read()); N=int(DUR*sr); T=np.arange(N)/sr; rs=np.random.RandomState(5)
FR=T_[23]; E=dict(play=.45,restart=Wd(1,2)-.05,climb=Wd(1,8),glitch=Ts(4),ding=FR['words'][1][2]+.1,cut=FR['words'][1][2],off=Wd(6,2)+.1,open=Wd(7,7)-.25,
 heads=Wd(10,4),out0=Wd(11,2),out1=Te(11)+.3,back0=Ts(12)+.05,back1=Te(12)+.15,adv0=Ts(12)+.1,adv1=Te(12)+.2,stop0=Ts(15)+.05,stop1=Wd(15,1)+.45)
json.dump(E,open('events.json','w'))
def lp(x,f): b,a=butter(2,f/(sr/2),'low'); return lfilter(b,a,x)
def hp(x,f): b,a=butter(2,f/(sr/2),'high'); return lfilter(b,a,x)
def bp(x,f1,f2): b,a=butter(2,[f1/(sr/2),f2/(sr/2)],'band'); return lfilter(b,a,x)
def env(t0,t1,a=.05,r=.05):
    e=np.zeros(N); i0,i1=max(0,int(t0*sr)),min(N,int(t1*sr)); e[i0:i1]=1; ia,ir=int(a*sr),int(r*sr)
    if i1-i0>ia: e[i0:i0+ia]=np.linspace(0,1,ia)
    if i1-i0>ir: e[i1-ir:i1]=np.minimum(e[i1-ir:i1],np.linspace(1,0,ir))
    return e
def add(t0,x,g=1):
    i=int(t0*sr)
    if i>=N or i<0: return
    n=min(len(x),N-i); out[i:i+n]+=x[:n]*g
tt_=lambda d: np.arange(int(d*sr))/sr
out=np.zeros(N); noise=rs.randn(N)
# ambiance du hall (souffle grave + bourdon), coupée net sur le silence fort avant le ding, reprise identique en fin (boucle)
amb=lp(noise,260)*.05+np.sin(2*np.pi*50*T)*.006
mask=np.ones(N); mask[(T>Te(4)+.05)&(T<E['ding'])]=0   # la voix du répondeur et son grésillement restent seuls; mask=lp(lp(mask,25),25)
out+=amb*mask
# souffle de bande du répondeur pendant la lecture
out+=bp(noise,2500,7000)*.012*env(E['play']+.1,E['cut'],.2,.02)
# bouton ▶ + moteur de cassette
t=tt_(.12); add(E['play'],np.sin(2*np.pi*1500*t)*np.exp(-t*45)*.3+lp(rs.randn(len(t)),3000)*np.exp(-t*60)*.35)
t=tt_(.5); add(E['play']+.05,np.sin(2*np.pi*90*t)*np.exp(-t*8)*.15)
# le « mais » : choc métallique sourd + câbles qui se tendent
t=tt_(1.2); add(E['restart'],(np.sin(2*np.pi*(70-20*t)*t)*np.exp(-t*4)*.8+lp(rs.randn(len(t)),500)*np.exp(-t*7)*.6+bp(rs.randn(len(t)),900,2400)*np.exp(-t*10)*.25))
# moteur de l'ascenseur qui monte (ronronnement qui grimpe) jusqu'au ding
mo=env(E['restart']+.3,E['ding']+.2,1.0,.25); f=48+22*np.clip((T-E['restart'])/(E['ding']-E['restart']),0,1)
out+=(np.sin(2*np.pi*np.cumsum(f)/sr)*.07+lp(noise,180)*.05)*mo
# portes qui vibrent pendant la montée (cliquetis métallique irrégulier)
rr=np.random.RandomState(9); k=E['restart']+.4
while k<E['ding']-.1:
    t=tt_(.05); add(k,bp(rr.randn(len(t)),1500,4500)*np.exp(-t*80)*(.08+.06*rr.rand())); k+=.07+rr.rand()*.18
# grésillement de l'afficheur qui s'affole
out+=bp(noise,1800,5000)*(np.sin(2*np.pi*17*T)>.6)*.05*env(E['glitch'],E['ding'],.05,.02)
# DING d'ascenseur (remplace le « Ding » dit) : deux notes de carillon, dans le silence
t=tt_(2.2); ding=(np.sin(2*np.pi*988*t)+.45*np.sin(2*np.pi*1976*t)+.2*np.sin(2*np.pi*2964*t))*np.exp(-t*2.4)
t2=tt_(2.2); ding2=(np.sin(2*np.pi*784*t2)+.4*np.sin(2*np.pi*1568*t2))*np.exp(-t2*2.2)
add(E['ding'],ding*.55); add(E['ding']+.32,ding2*.5)
# coupure brutale : arrêt de bande + clic ; extinction : choc grave + chute
t=tt_(.25); add(E['cut'],np.sin(2*np.pi*(400-1400*t)*t)*np.exp(-t*14)*.3+rs.randn(len(t))*np.exp(-t*40)*.25)
t=tt_(1.4); add(E['off'],np.sin(2*np.pi*(65-30*t/1.4)*t)*np.exp(-t*2.4)*.6+lp(rs.randn(len(t)),300)*np.exp(-t*7)*.4)
# portes qui glissent + néon de la cabine
n=int(1.3*sr); add(E['open'],bp(rs.randn(n),180,1300)*np.sin(np.pi*np.arange(n)/n)*.32)
out+=(np.sin(2*np.pi*100*T)*.012+bp(noise,3000,6000)*.004)*env(E['open']+.3,DUR-1.2,.6,.4)
# les têtes qui se tournent ensemble : froissement bref + coup sourd
t=tt_(.45); add(E['heads'],bp(rs.randn(len(t)),600,3000)*np.sin(np.pi*t/.45)*.25)
t=tt_(.9); add(E['heads']+.12,np.sin(2*np.pi*45*t)*np.exp(-t*5)*.7)
# pas : l'homme (lents, lourds) et toi (en arrière), coup contre le comptoir
def step(t0,g=1,f=85):
    t=tt_(.16); add(t0,(np.sin(2*np.pi*f*t)*np.exp(-t*28)*.45+lp(rs.randn(len(t)),1300)*np.exp(-t*40)*.3)*g)
for a,b in [(E['out0'],E['out1']),(E['adv0'],E['adv1']),(E['stop0'],E['stop1'])]:
    k=a+.15
    while k<b: step(k,.8,75); k+=.62
k=E['back0']+.1
while k<E['back1']-.1: step(k,.7,95); k+=.42
t=tt_(.5); add(E['back1']-.05,np.sin(2*np.pi*110*t)*np.exp(-t*12)*.5+lp(rs.randn(len(t)),700)*np.exp(-t*16)*.4)
# drone qui monte à partir du choix, battements dès « Alors, dis-moi », estompés sur « Parce que… »
dr=env(Ts(17)-.3,Ts(22)+.6,2.5,.8)*(np.sin(2*np.pi*(41+7*np.clip((T-Ts(17))/12,0,1))*T)*.08+np.sin(2*np.pi*(247+2*np.sin(T))*T)*.006)
out+=dr
k=Ts(20); fade=lambda x: 1-np.clip((x-Ts(22))/.8,0,1)
while k<Te(22)+.4:
    for d,g in [(0,.55),(.22,.38)]:
        t=tt_(.2); add(k+d,np.sin(2*np.pi*52*t)*np.exp(-t*16)*g*fade(k))
    k+=.82
master(out,sr,'sfx.wav')
