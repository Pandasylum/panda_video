# Bruitages EP4 « Elle attend » : sons Earshot (dossier fx/), discrets, calés sur timing.json (mêmes formules que scenes_ep4.js)
import numpy as np, json, soundfile as sf, soxr
from scipy.signal import butter, sosfilt
T_=json.load(open('timing.json')); Ts=lambda i:T_[i]['start']; Te=lambda i:T_[i]['end']
Wd=lambda i,w:next((a[1] for a in T_[i]['words'] if w in a[0].lower()),Ts(i))
sr=44100; DUR=float(open('dur.txt').read()); N=int(DUR*sr); T=np.arange(N)/sr
def load(n):
    x,r=sf.read(f'fx/{n}.wav',always_2d=True)
    if r!=sr: x=soxr.resample(x,r,sr)
    if x.shape[1]==1: x=np.repeat(x,2,1)
    return x/(np.abs(x).max()+1e-9)
def filt(x,f,kind='low'): return sosfilt(butter(4,f,kind,fs=sr,output='sos'),x,axis=0)
out=np.zeros((N,2))
def add(t,n,g,lp=None,maxd=None):
    x=load(n) if isinstance(n,str) else n
    if lp: x=filt(x,lp); x=x/(np.abs(x).max()+1e-9)
    if maxd:
        x=x[:int(maxd*sr)].copy(); k=min(len(x),int(.15*sr)); x[-k:]*=np.linspace(1,0,k)[:,None]
    i=max(0,int(t*sr)); m=min(len(x),N-i)
    if m>0: out[i:i+m]+=x[:m]*g
def curve(pts): return np.interp(T,[p[0] for p in pts],[p[1] for p in pts])[:,None]
def loop(n):
    x=load(n); return np.tile(x,(int(np.ceil(N/len(x))),1))[:N]
stops,voix,jail=Wd(4,'cesse'),Ts(7),Ts(8)
# ambiance : vent dans la tour + mer lointaine ; coupée net quand le bruit cesse et sur « Je t'entends »
amb=loop('wind')*.028+filt(loop('sea'),700)*.025   # vent léger : accepté par l'auteur
amb*=curve([(0,1),(stops,1),(stops+.06,.08),(Ts(5),.15),(voix,.05),(jail,.05),(jail+.1,.8),(Ts(16),.8),(Ts(16)+.2,.35),(Ts(19),.5),(DUR-1.2,1),(DUR,1)])
out+=amb
# nappe grave : monte avec la tension, se retire quand la pression retombe
d=filt(loop('drone'),900)
out+=d*curve([(0,.03),(Ts(1),.06),(stops,.1),(stops+.08,0),(Ts(5),.05),(voix,.09),(jail,.12),(Ts(10),.12),(Ts(13),.17),(Ts(16),.12),(Ts(16)+.4,.03),(Ts(19),.07),(Ts(24),.08),(Ts(26),.1),(Ts(28),.16),(DUR-1,.04),(DUR,.03)])
add(.2,'step',.16); add(.75,'step',.2)
add(Wd(1,'craquement'),'step_floorboard',.26); add(Wd(1,'craquement')+.05,'ice_crack',.07); add(Wd(1,'dernières'),'step_floorboard',.18,lp=1800)
add(Te(1)+.15,'step_floorboard',.13,lp=1500)
[add(Ts(2)+k,'step',.17) for k in (.05,.21,.37,.53)]; add(Ts(2)+.78,'cloth_rustle',.32)
add(stops-.7,'step_floorboard',.17,lp=1500); add(stops-.15,'step_floorboard',.24,lp=1200)
add(Wd(5,'souffle'),'breath',.2,lp=2500,maxd=1.9)
add(jail,'boom_heavy',.3,lp=160,maxd=1.0); add(jail,'cloth_rustle',.35); [add(jail+.12+k*.12,'step',.3) for k in range(5)]; add(jail+.05,'door_creak',.25); [add(jail+.82+k*.13,'step',.3) for k in range(4)]; [add(jail+1.95+k*.2,'step',.2) for k in range(4)]
add(Wd(9,'battant')+.1,'door_slam',.55); add(Wd(9,'sac')-.25,'bag_drop',.3); add(Wd(9,'sac')+.35,'lock_latch',.35)
p=Wd(10,'pousse')
for k,g in ((0,.45),(.75,.4),(1.35,.5),(1.85,.55)): add(p+k,'boom_heavy',g,lp=190,maxd=.5)
add(Wd(11,'grince')-.1,'metal',.4); add(Te(11)-.2,'door_creak',.2)
g=Wd(12,'glissent'); add(g,'step',.35); add(g+.18,'cloth_rustle',.4); add(g+.35,'step',.25); add(g+.1,'boom_heavy',.5,lp=150,maxd=.9)
add(Wd(13,'s\''),'door_creak',.4)
add(Wd(14,'lueur'),'switch_industrial',.4,maxd=2.0); add(Wd(15,'rallumée'),'switch_industrial',.18,lp=900,maxd=1.4)
add(Ts(19)+.2,'cloth_rustle',.18); add(Wd(19,'découvres'),'swell_gong',.1,lp=500,maxd=3.5)
add(Ts(23)+.55,'switch_industrial',.07,lp=2000,maxd=.25)
add(Ts(25)+.4,'cloth_rustle',.18)
h=load('heart_beat'); t=Ts(26); i=0
while t<Ts(28)-.5:
    add(t,h,.3,maxd=min(3.4,Ts(28)-t)); t+=3.4
add(Ts(28),h,.14,maxd=.9); add(Te(28)+.05,'step_floorboard',.14)
y=np.tanh(out*1.1)/1.1
sf.write('sfx.wav',y,sr,subtype='PCM_16'); print('sfx',DUR,np.abs(y).max())
