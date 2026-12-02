# Bruitages EP6 (Earshot + synthèse) discrets + lit Interloper lissé (sans aigu, sans pic). Calés sur timing.json.
import numpy as np, json, subprocess
import soundfile as sf, soxr
from scipy.signal import butter, sosfilt
from scipy.ndimage import uniform_filter1d
TM=json.load(open('timing.json')); Ts=lambda i:TM[i]['start']; Te=lambda i:TM[i]['end']
Wf=lambda i,w: next((x[1] for x in TM[i]['words'] if x[0].lower().startswith(w)), TM[i]['start'])
sr=44100; DUR=float(open('dur.txt').read()); N=int(DUR*sr); T=np.arange(N)/sr; rs=np.random.RandomState(6)
DING=json.load(open('voix_ev.json'))['ding']
out=np.zeros((N,2)); db=lambda d:10**(d/20)
def add(t0,x,g=1,pan=0.):
    if x.ndim==1: x=np.stack([x,x],1)
    i=int(t0*sr)
    if i>=N or i<0: return
    n=min(len(x),N-i); y=x[:n]*g; y=y*np.array([1-max(0,pan),1+min(0,pan)]); out[i:i+n]+=y
def put(n,t0,g_db,dur=None,fade=.1,pan=0.,lp=None):
    x,s=sf.read(f'es/{n}.wav',always_2d=True)
    if x.shape[1]==1: x=np.repeat(x,2,1)
    if s!=sr: x=soxr.resample(x,s,sr)
    x=x/(np.max(np.abs(x))+1e-9)
    if lp: x=sosfilt(butter(2,lp,'low',fs=sr,output='sos'),x,axis=0)
    if dur: x=x[:int(dur*sr)].copy(); f=min(len(x),int(fade*sr)); x[-f:]*=np.linspace(1,0,f)[:,None]
    add(t0,x,db(g_db),pan)
tt=lambda d:np.arange(int(d*sr))/sr
bp=lambda x,a,b: sosfilt(butter(2,[a,b],'band',fs=sr,output='sos'),x)
lpf=lambda x,f: sosfilt(butter(2,f,'low',fs=sr,output='sos'),x)
# ouverture : tes pas vers lui
for k in (.35,.9,1.45): put('e_step',k,-24,lp=1800)
# le carnet s'ouvre, pages
put('e_bopen',Ts(1),-17); put('e_page',Wf(1,'ouvre')-.05,-20); put('e_page',Wf(1,'dernière'),-24,dur=.8)
# les quatre paires d'yeux : grondement sourd
t=tt(2.4); add(Ts(2),np.sin(2*np.pi*46*t)*np.sin(np.pi*t/2.4)**2*.09)
put('e_page',Ts(4)-.05,-26,dur=.7)
# le papier : tendu puis déplié
put('e_cloth',Wf(5,'donner')-.15,-27,dur=.6); put('e_page',Ts(6)+.05,-21)
# « chaos » : souffle grave de souvenir avant la phrase
t=tt(2.4); add(Ts(7)-.5,(np.sin(2*np.pi*58*t)+.5*np.sin(2*np.pi*87*t))*np.sin(np.pi*t/2.4)**2*.055)
# silence fort : la lampe 13 palpite
t=tt(.9); add(Te(7)+.45,np.sin(2*np.pi*41*t)*np.exp(-t*5)*.28)
# horloge qui ralentit avec sa voix
k=Ts(8); step=.5
while k<Ts(10)-.2: put('e_tick',k,-29,dur=.3); k+=step; step*=1.2
# le doigt sur « ne pas dormir »
t=tt(.7); add(Wf(10,'ne'),np.sin(2*np.pi*52*t)*np.exp(-t*8)*.3)
put('e_page',Wf(12,'regard')+.15,-28,dur=.8)
# DING (même carillon qu'à l'EP5)
t=tt(2.2); add(DING,(np.sin(2*np.pi*988*t)+.45*np.sin(2*np.pi*1976*t)+.2*np.sin(2*np.pi*2964*t))*np.exp(-t*2.4),.2)
add(DING+.32,(np.sin(2*np.pi*784*t)+.4*np.sin(2*np.pi*1568*t))*np.exp(-t*2.2),.17)
# les autres sortent : pas décalés vers l'escalier (à droite)
k=Ts(13)-.1; i=0
while k<Te(15)+.6:
    if not (Ts(14)-.05<k<Ts(14)+.45): put('e_step',k,-28-4*max(0,(k-Te(14))/4)+rs.rand()*2,pan=min(.6,(k-Ts(13))/7),lp=1600)
    k+=.3+rs.rand()*.18; i+=1
put('e_cloth',Ts(13),-28)
put('e_book',Ts(14)+.12,-19)
# la clé 412
put('keys_jingle',Wf(15,'clé')-.05,-24,fade=.3,pan=.2); put('keys_jingle',Ts(16),-21,fade=.4)
# l'ascenseur vide : câble grave
t=tt(2.2); add(Ts(17),bp(rs.randn(len(t)),90,300)*np.sin(np.pi*t/2.2)*.07)
# A : deux boutons ; B : la clé s'éloigne
for k,f in ((Wf(20,'boutons')+.1,880),(Wf(20,'boutons')+.17,660)):
    t=tt(.18); add(k,np.sin(2*np.pi*f*t)*np.exp(-t*26)*.09+lpf(rs.randn(len(t)),2500)*np.exp(-t*60)*.1)
for j,g in enumerate((-24,-28,-33)): put('keys_jingle',Ts(21)+.1+j*1.15,g,dur=.9,fade=.3,pan=.2+.2*j,lp=5000)
# battements pendant l'appel final
hb,s=sf.read('es/heart_beat.wav',always_2d=True)
t=Ts(22)-.2
while t<Ts(24)-.1:
    d=min(len(hb)/s,Ts(24)+.4-t); put('heart_beat',t,-23,dur=d,fade=.5); t+=len(hb)/s
t=tt(1.2); add(Te(24)+.05,np.sin(2*np.pi*43*t)*np.exp(-t*4)*.22)
# ---------- musique ----------
subprocess.run(f'ffmpeg -v error -y -ss 2 -t {DUR+2:.1f} -i /mnt/user-data/uploads/Kit/musique/Interloper.mp3 -ac 2 -ar {sr} _seg.wav',shell=True,check=True)
m,_=sf.read('_seg.wav',always_2d=True); m=m[:N] if len(m)>=N else np.pad(m,((0,N-len(m)),(0,0)))
m=sosfilt(butter(4,650,'low',fs=sr,output='sos'),m,axis=0); m/=np.sqrt(np.mean(m**2))+1e-9
e=np.sqrt(uniform_filter1d((m**2).mean(1),int(.6*sr))+1e-12); g=np.clip(np.median(e)/e,.15,2.0); m=m*uniform_filter1d(g,int(.3*sr))[:,None]
m=np.tanh(m/2.2)*2.2                                     # aucun pic
KP=[(0,-36),(10,-35),(Ts(7)-1,-33),(Ts(7),-36),(Te(7)+.4,-40),(Ts(8),-34),(Ts(11),-33),(DING-.3,-38),(DING+1,-33),(Ts(15),-31),(Ts(19),-33),(Ts(20),-32),(Ts(22),-30),(DUR,-33)]
c=uniform_filter1d(np.interp(T,[p[0] for p in KP],[p[1] for p in KP]),int(1.2*sr))
amp=10**(c/20)*.7*np.clip(T/1.5,0,1)
amp*=np.where(T>DUR-1.0,np.clip((DUR-T),0,1)*.5+.5,1)
out+=m*amp[:,None]
peak=np.max(np.abs(out)); out=out/peak*.7 if peak>.7 else out
sf.write('sfx.wav',out.astype(np.float32),sr,subtype='PCM_16'); print('sfx ok',round(DUR,2),round(float(peak),2))
