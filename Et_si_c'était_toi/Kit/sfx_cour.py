# Bruitages et musique : sons Earshot (es/), calés sur timing.json
import json, numpy as np, soundfile as sf, soxr
from scipy.signal import butter, sosfilt
T=json.load(open('timing.json')); Ts=lambda i:T[i]['start']; Te=lambda i:T[i]['end']
sr=44100; DUR=108.686; N=int(DUR*sr)
db=lambda d:10**(d/20)
C={}
def load(n):
    if n not in C:
        x,s=sf.read(f'es/{n}.wav',always_2d=True)
        if x.shape[1]==1: x=np.repeat(x,2,1)
        if s!=sr: x=soxr.resample(x,s,sr)
        C[n]=x/(np.abs(x).max()+1e-9)
    return C[n]
fx=np.zeros((N,2)); mu=np.zeros((N,2))
def put(bus,n,t,g,dur=None,fade=.12,pan=0.):
    x=load(n)
    if dur: x=x[:int(dur*sr)].copy(); f=min(len(x),int(fade*sr)); x[-f:]*=np.linspace(1,0,f)[:,None]
    i=int(t*sr)
    if i<0 or i>=N: return
    x=x*db(g)*np.array([1-max(0,pan),1+min(0,pan)]); m=min(len(x),N-i); bus[i:i+m]+=x[:m]
# ---- bruitages
put(fx,'glas',0,-17,dur=2.4,fade=.8); put(fx,'glas',Ts(2)+2.0,-15,dur=2.2,fade=.6); put(fx,'glas',Ts(2)+2.9,-18,dur=1.8,fade=.6)
put(fx,'pas',Ts(3),-18); put(fx,'pas',Ts(3)+.5,-18); put(fx,'pas',Ts(3)+1.0,-19); put(fx,'grille',Ts(3)+1.7,-9)
put(fx,'craie',Ts(8),-26,dur=.9); put(fx,'craie',Ts(9),-26,dur=1.2); put(fx,'craie',Ts(10),-26,dur=1.5)
put(fx,'souffle',Ts(13)-.05,-15); put(fx,'impact',Ts(13)+.9,-20,dur=1.6,fade=.8)
for k,d in enumerate((2.0,2.45,2.9)): put(fx,'chaine',Ts(14)+d,-19,dur=.4); put(fx,'loquet',Ts(14)+d+.05,-18)
put(fx,'sifflet',Ts(16)+.75,-9); put(fx,'boom',Te(16)-.05,-14,dur=1.8,fade=.8)
t=Ts(17)+.1
while t<Ts(19)+.9: put(fx,'tom',t,-15); put(fx,'ding',t+.04,-27,dur=.6,fade=.3); t+=.95
put(fx,'glas',Ts(18)+.6,-12,dur=2.0,fade=.7); put(fx,'glas',Ts(28)+.6,-12,dur=2.0,fade=.7)
put(fx,'whoosh',Ts(24),-18); put(fx,'impact',Ts(26)+.05,-14,dur=2,fade=.9)
put(fx,'tic',Ts(30),-14); put(fx,'tic',Ts(32),-14); put(fx,'coeur',Ts(33)-.1,-14,dur=1.6,fade=.4)
put(fx,'braam',Te(34)-.05,-15,dur=1.8,fade=.8)
# la cloche s'affole
t=Ts(38); k=0
while t<Te(38)-.15:
    u=(t-Ts(38))/(Te(38)-Ts(38)); put(fx,'glas',t,-17+9*u,dur=.9,fade=.4,pan=.3 if k%2 else -.3); t+=.55-.38*u; k+=1
cut=int(Te(38)*sr); fx[cut:int((Te(38)+.35)*sr)]=0
put(fx,'grille',Ts(40)+.15,-17)
for i in range(7): put(fx,'pas',Ts(41)+.9+i*.28,-21,pan=(-1)**i*.4)
put(fx,'pas',Ts(42),-20); put(fx,'sifflet',Ts(43)+1.2,-22,dur=.35); put(fx,'craie',Ts(44)+.3,-23,dur=1.3)
put(fx,'impact',Te(45)+.1,-9); put(fx,'glas',Te(45)+.15,-11)
# ---- musique : bourdon + pulsation (112 bpm) + ostinato au piano feutré (version d'origine, baissée de 6 dB)
pad=load('pad'); t=0
while t<DUR:
    x=pad.copy(); f=int(2*sr); x[:f]*=np.linspace(0,1,f)[:,None]; x[-f:]*=np.linspace(1,0,f)[:,None]
    i=int(t*sr); m=min(len(x),N-i); mu[i:i+m]+=x[:m]*db(-21); t+=len(x)/sr-2
beat=60/112
def level(t):
    for a,b,l in [(0,Ts(3)+1.7,2),(Ts(3)+1.7,Ts(6),1),(Ts(6),Ts(11),2),(Ts(11),Te(13)+.2,1),(Te(13)+.2,Ts(16),2),(Ts(16),Ts(17),0),(Ts(17),Ts(20),3),(Ts(20),Ts(24),1),(Ts(24),Ts(29),2),(Ts(29),Ts(33),3),(Ts(33),Te(34),0),(Te(34),Ts(38),3),(Ts(38),Te(38),3),(Te(38),Ts(40),0),(Ts(40),Ts(44),2),(Ts(44),DUR,1)]:
        if a<=t<b: return l
    return 0
notes=['p_D3','p_D3','p_F3','p_D3','p_C3','p_D3','p_F3','p_C3']
n=0; t=0
while t<DUR-.5:
    l=level(t); s=n%8
    if l:
        put(mu,notes[(n//1)%8],t,-19 if l>1 else -23,dur=beat*1.6,fade=.25,pan=.15 if n%2 else -.15)
        if l>=2:
            if s%4==0: put(mu,'kick',t,-13,dur=.5)
            if s%4==2: put(mu,'cadre',t,-16)
            put(mu,'tic',t+beat/2,-25)
        if l>=3:
            put(mu,'kick',t+beat/2,-19,dur=.3) if s%2 else None
            put(mu,'tom',t+beat*.75,-20) if s in (3,7) else None
            put(mu,'hat',t+beat/4,-30); put(mu,'hat',t+beat*.75,-30)
    n+=1; t+=beat
put(mu,'rise',Ts(34)-2.6,-20,dur=3.9,fade=.1)
mu=sosfilt(butter(2,5000/(sr/2),'low',output='sos'),mu,axis=0)
mu*=db(-6)
mu[-sr:]*=np.linspace(1,.4,sr)[:,None]
out=fx+mu; p=np.abs(out).max()
if p>.8: out=np.tanh(out/.8)*.8
sf.write('sfx.wav',out.astype(np.float32),sr,subtype='PCM_16')
r=lambda x:20*np.log10(np.sqrt((x**2).mean())+1e-9)
v,_=sf.read('brut.wav'); print('voix',round(r(v),1),'musique',round(r(mu),1),'bruitages',round(r(fx),1),'crête',round(float(p),2))
