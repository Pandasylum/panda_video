import math, random, subprocess, glob
from multiprocessing import Pool
W,H,FPS=1080,1920,30
DUR=14.027750
AUDIO=glob.glob("/mnt/user-data/uploads/*Voix_reseau*.mp3")[0]
K="#14081f"
COL={"jaune":"#ffd60a","vert":"#22c55e","rouge":"#f4313f","rose":"#ff6ec7","bleu":"#2e8bff","violet":"#8b2cf5"}
HZ,M,SC=620,.9,1.1/980
POS={n:(x,y,SC*(y-HZ)) for n,(x,y) in {"rouge":(230,1160),"jaune":(540,1140),"bleu":(850,1160),"vert":(215,1590),"violet":(540,1640),"rose":(865,1590)}.items()}
# calage sur les silences du mp3 (début de chaque prise de parole)
DEATH={"jaune":4.62,"vert":6.22,"rouge":7.04,"rose":7.83,"bleu":9.57}
ONO={"jaune":"FSSH !","vert":"SHLAK !","rouge":"CRAC !","rose":"PFFF !","bleu":"PLOF !"}
SKY={0:("#12c9a0","#d4f94a"),1:("#ff8a1f","#ffe14d"),2:("#00b4d8","#b8ffcb"),3:("#ff3d8b","#ffc15e"),4:("#5b2be0","#ff77c8"),5:("#232046","#7a6fb0")}
CAPS=[(0,1.10,"CHOISIS UNE COULEUR"),(1.10,1.70,"VITE !"),(1.70,2.78,"LES GRIS ARRIVENT"),(2.78,4.62,"S'ILS TE TOUCHENT..."),
(4.62,6.22,"JAUNE ÉLIMINÉ"),(6.22,7.04,"VERT"),(7.04,7.83,"ROUGE"),(7.83,8.64,"ROSE"),(8.64,9.57,"ET BLEU..."),(9.57,10.51,"ÉLIMINÉ"),
(10.51,12.12,"LE VIOLET FUIT !"),(12.12,13.03,"C'ÉTAIT TOI ?"),(13.03,DUR+1,"DIS-MOI TA COULEUR")]
ease=lambda x:max(0,min(1,x))**2*(3-2*max(0,min(1,x)))
def text(x,y,t,size,fill,rot=0,sw=20,mx=990):
    size=min(size,mx/(0.52*len(t)))
    return f'<text transform="translate({x:.1f} {y:.1f}) rotate({rot:.1f})" font-family="Anton" font-size="{size:.0f}" text-anchor="middle" fill="{fill}" stroke="{K}" stroke-width="{sw}" paint-order="stroke" stroke-linejoin="round">{t}</text>'
def limb(pts,c,w):
    d="M"+" L".join(f"{x:.1f} {y:.1f}" for x,y in pts)
    return f'<path d="{d}" fill="none" stroke="{K}" stroke-width="{w+16}" stroke-linecap="round" stroke-linejoin="round"/><path d="{d}" fill="none" stroke="{c}" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round"/>'
def man(x,y,s,c,phase,fear=0,grey=False,reach=0):
    """x,y = pieds"""
    sw=math.sin(phase); b=-abs(math.cos(phase))*22
    o=[f'<ellipse cx="{x}" cy="{y+8}" rx="{95*s}" ry="{22*s}" fill="{K}" opacity=".35"/>',f'<g transform="translate({x:.1f} {y:.1f}) scale({s:.3f})">']
    hip=-120+b; sh=-215+b
    for d in (-1,1):
        k=sw*d
        o.append(limb([(d*25,hip),(d*45+k*28,-62-max(0,k)*30),(d*42+k*52,-6-max(0,k)*45)],c,34))
    for d in (-1,1):
        if reach: pts=[(d*40,sh),(d*75+reach*60,sh+25),(reach*145+d*25,sh-5+sw*d*12)]
        elif fear: pts=[(d*40,sh),(d*105,sh-20),(d*100+sw*20,sh-110)]
        else: pts=[(d*40,sh),(d*92,sh+45-sw*d*35),(d*75,sh-5-sw*d*65)]
        o.append(limb(pts,c,28))
    o.append(f'<path d="M-52 {sh-25} L52 {sh-25} L36 {hip+22} L-36 {hip+22}Z" fill="{c}" stroke="{K}" stroke-width="9" stroke-linejoin="round"/>')
    hy=sh-118
    o.append(f'<path d="M-82 {hy-35} L-55 {hy-86} L20 {hy-96} L76 {hy-55} L84 {hy+20} L46 {hy+78} L0 {hy+96} L-48 {hy+76} L-86 {hy+15}Z" fill="{c}" stroke="{K}" stroke-width="10" stroke-linejoin="round"/>')
    o.append(f'<path d="M40 {hy-76} L76 {hy-55} L84 {hy+20} L46 {hy+78} L8 {hy+93} L48 {hy+30}Z" fill="{K}" opacity=".24"/>')
    for i in range(4): o.append(f'<path d="M{-70+i*13} {hy+22} l-8 30" stroke="{K}" stroke-width="4"/>')
    for d in (-1,1):
        o.append(f'<path d="M{d*62} {hy-14} L{d*14} {hy+2} L{d*18} {hy+22} L{d*52} {hy+18}Z" fill="white" stroke="{K}" stroke-width="6" stroke-linejoin="round"/>')
        if not grey: o.append(f'<circle cx="{d*33}" cy="{hy+9}" r="{6 if fear else 10}" fill="{K}"/>')
        o.append(f'<path d="M{d*68} {hy-(18 if fear else 40)} L{d*10} {hy-(38 if fear else 12)}" stroke="{K}" stroke-width="12" stroke-linecap="round"/>')
    if fear: o.append(f'<ellipse cx="0" cy="{hy+55}" rx="20" ry="26" fill="{K}"/>')
    else: o.append(f'<path d="M-24 {hy+55} Q0 {hy+(44 if grey else 66)} 26 {hy+50}" fill="none" stroke="{K}" stroke-width="8" stroke-linecap="round"/>')
    o.append('</g>'); return "".join(o)
def poly(pts,c,w=7,ex=""):
    return f'<polygon points="{" ".join(f"{x:.1f},{y:.1f}" for x,y in pts)}" fill="{c}" stroke="{K}" stroke-width="{w}" stroke-linejoin="round" {ex}/>'
def decor(t,level):
    a,b=SKY[level]
    o=[f'<defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="{a}"/><stop offset=".35" stop-color="{b}"/></linearGradient></defs><rect x="-300" y="-300" width="1680" height="2520" fill="url(#sky)"/>']
    for i in range(28):
        g=i*math.tau/28+t*.22
        o.append(f'<path d="M540 {HZ} L{540+2200*math.cos(g):.0f} {HZ+2200*math.sin(g):.0f} L{540+2200*math.cos(g+.09):.0f} {HZ+2200*math.sin(g+.09):.0f}Z" fill="white" opacity=".16"/>')
    ground="#4d4770" if level==5 else "#a45cf0"; walk="#6d678c" if level==5 else "#ffd9a0"
    o.append(f'<rect x="-300" y="{HZ}" width="1680" height="1600" fill="{ground}"/>')
    P=lambda x,d:(540+x*d,HZ+d)
    for side in (-1,1):
        o.append(poly([P(side*.68,6),P(side*M,6),P(side*M,1700),P(side*.68,1700)],walk,7))
    for k in range(12):
        z=(k-t*2.2)%12
        d1=1500/(1+z); d2=1500/(1.45+z)
        o.append(poly([P(-.018,d2),P(.018,d2),P(.018,d1),P(-.018,d1)],"white",3))
    cols=[("#ff5fa2","#ff8a1f","#3aa0ff","#8affc1","#ffd23f","#ff5fa2","#3aa0ff"),("#ff8a1f","#3aa0ff","#ff5fa2","#ffd23f","#8affc1","#ff8a1f","#ff5fa2")]
    depth=[1500,820,540,360,245,170,115,75]
    hs=[(2.1,1.7,2.4,1.8,2.2,1.9,2.3),(1.8,2.3,1.9,2.4,1.7,2.2,1.8)]
    for j,side in enumerate((-1,1)):
        for k in range(len(depth)-2,-1,-1):
            d1,d2,h=depth[k],depth[k+1],hs[j][k]
            def q(u,v):
                d=1/((1-u)/d1+u/d2)
                return (540+side*M*d,HZ+d-v*h*d)
            o.append(poly([q(0,0),q(1,0),q(1,1),q(0,1)],cols[j][k],8))
            o.append(poly([q(0,.93),q(1,.93),q(1,1),q(0,1)],"#7b2ff7",6))
            for u in (.14,.56):
                for v in (.18,.44,.70):
                    o.append(poly([q(u,v),q(u+.28,v),q(u+.28,v+.16),q(u,v+.16)],"#4b1d7a" if v<.2 else "#fff1a8",5))
    # fond de rue
    o.append(poly([(468,HZ+75),(468,HZ-70),(520,HZ-70),(520,HZ-115),(575,HZ-115),(575,HZ-45),(612,HZ-45),(612,HZ+75)],"#e6246e",6))
    o.append(poly([(466,HZ+75),(614,HZ+75),(614,HZ+82),(466,HZ+82)],ground,3))
    return "".join(o)
def grey_target(name,t):
    x,y,s=POS[name]; td=DEATH[name]; side=-1 if x<540 or name=="jaune" else 1
    sx=-220 if side<0 else 1300
    ex=x+side*175*s
    p=ease((t-(td-.55))/.55)
    wait=ease((t-1.7)/1.2); wx=sx+(( 55 if side<0 else 1025)-sx)*wait
    if name=="jaune": wx=sx+(35-sx)*wait
    gx=wx+(ex-wx)*p
    gy=y-130+115*p+(1-wait)*-120
    if t>td+.5:
        q=ease((t-td-.5)/.5); gx=ex+((-260 if side<0 else 1340)-ex)*q
    return gx,gy,SC*(gy-HZ),-side
def burst(x,y,r,c):
    pts=[]
    for i in range(24):
        a=i*math.tau/24; rr=r if i%2==0 else r*.55
        pts.append(f"{x+rr*math.cos(a):.0f},{y+rr*math.sin(a):.0f}")
    return f'<polygon points="{" ".join(pts)}" fill="{c}" stroke="{K}" stroke-width="10" stroke-linejoin="round"/>'
def dying(name,t,i):
    x,y,s=POS[name]; c=COL[name]; d=t-DEATH[name]; G="#b9b6bd"; rng=random.Random(name); o=[]
    if d<.18: return man(x+(15 if i%2 else -15),y,s,G if int(d*30)%2 else c,0,1)
    p=(d-.18)/.8
    if p>=1.15: return ""
    q=min(p,1)
    if name=="jaune":
        for k in range(110):
            px=x+rng.uniform(-90,90)*s+rng.uniform(-340,340)*q; py=y-rng.uniform(0,420)*s-rng.uniform(100,750)*q+500*q*q
            r=rng.uniform(12,30)*(1-q*.6)
            o.append(f'<rect x="{px:.0f}" y="{py:.0f}" width="{r:.0f}" height="{r:.0f}" transform="rotate({rng.randint(0,90)+q*300:.0f} {px:.0f} {py:.0f})" fill="{rng.choice([G,"#e4e2e6","#8d8993"])}" stroke="{K}" stroke-width="4"/>')
    elif name=="vert":
        h=470*s*(1-q)
        o.append(f'<clipPath id="g"><rect x="{x-200}" y="{y-h:.0f}" width="400" height="{h+40:.0f}"/></clipPath><g clip-path="url(#g)">{man(x,y,s,G,0,1)}</g>')
        o.append(f'<rect x="{x-110+math.sin(d*40)*70:.0f}" y="{y-h-60:.0f}" width="170" height="80" rx="12" transform="rotate(-12 {x} {y-h:.0f})" fill="#ff9ecb" stroke="{K}" stroke-width="10"/>')
    elif name=="rouge":
        for k in range(46):
            px=x+rng.uniform(-80,80)*s; py=y-rng.uniform(10,420)*s
            vx=(px-x)*4*q+rng.uniform(-90,90)*q; vy=-200*q+900*q*q
            r=rng.uniform(30,62)*s
            o.append(f'<polygon points="{px+vx:.0f},{py+vy-r:.0f} {px+vx+r*.8:.0f},{py+vy+r*.3:.0f} {px+vx-r*.6:.0f},{py+vy+r*.6:.0f}" fill="{rng.choice([G,"#8d8993"])}" stroke="{K}" stroke-width="6" opacity="{1-max(0,p-.8)*2.8:.2f}"/>')
    elif name=="rose":
        sx=1+.5*math.sin(q*math.pi); sy=max(.04,1-q)
        wob=math.sin(d*35)*60*q
        o.append(f'<g transform="translate({x+wob:.0f} {y}) rotate({math.sin(d*25)*25*q:.0f}) scale({sx*max(.15,1-q*.7):.3f} {sy:.3f}) translate({-x} {-y})">{man(x,y,s,G,0,1)}</g>')
    else:
        sy=max(.03,1-q)
        o.append(f'<ellipse cx="{x}" cy="{y}" rx="{60+190*q:.0f}" ry="{12+42*q:.0f}" fill="{G}" stroke="{K}" stroke-width="9"/><g transform="translate({x} {y}) scale({1+q*.6:.3f} {sy:.3f}) translate({-x} {-y})">{man(x,y,s,G,0,1)}</g>')
    return "".join(o)
def scene(t,i):
    dead=[n for n,td in DEATH.items() if t>=td]; level=len(dead)
    o=[decor(t,level)]
    run=t*13
    # horde du fond
    if t>1.7:
        a=ease((t-1.7)/1.0)
        for k,x in enumerate([90,250,400,560,700,860,1000]):
            d=90+270*a+(k%2)*35; u=(k-3)*.19
            o.append(man(540+u*d,HZ+d,SC*d,"#8d8993",run*.8+k,grey=True))
    items=[]
    for k,(n,(x,y,s)) in enumerate(POS.items()):
        if t<DEATH.get(n,1e9):
            if n=="violet" and t>=10.51: continue
            jit=math.sin(t*5+k*2)*20
            fear=1 if t>1.7 else 0
            if n=="bleu" and t>8.64: jit=math.sin(t*50)*9
            items.append((y,man(x+jit,y,s,COL[n],run+k*1.3,fear)))
        else:
            items.append((y,dying(n,t,i)))
    for n in DEATH:
        if t>1.7 and t<DEATH[n]+1.0:
            gx,gy,s,r=grey_target(n,t)
            items.append((gy,man(gx,gy,s,"#8d8993",run+2,grey=True,reach=r)))
    for _,v in sorted(items,key=lambda a:a[0]): o.append(v)
    return o,level
def fuite(t):
    o=[decor(t*3,5)]
    p=ease((t-10.51)/1.5)
    for k in range(26):
        rng=random.Random(k+int(t*12)*31); x=rng.randint(0,1080); y=rng.randint(480,1800)
        o.append(f'<path d="M{x} {y} L{540+(x-540)*1.5:.0f} {880+(y-880)*1.5:.0f}" stroke="white" stroke-width="{rng.randint(3,9)}" opacity=".7"/>')
    for k,(x,ph) in enumerate([(120,0),(330,1),(760,2),(960,3),(540,4)]):
        yy=1080+300*p+(k%2)*70
        o.append(man(x,yy,SC*(yy-HZ),"#8d8993",t*14+ph,grey=True,reach=.01))
    o.append(man(540+math.sin(t*8)*55,1650+120*p,SC*(1650+120*p-HZ)*1.15,COL["violet"],t*18,1))
    return o
def closeup(t):
    o=[decor(t,5)]
    p=ease((t-12.12)/1.9)
    o.append(man(795,1900-60*p,2.1+.35*p,"#8d8993",.2,grey=True))
    o.append(man(430,2300,3.3+.25*p,COL["violet"],.1+math.sin(t*30)*.03,1 if t>13.03 else 0))
    if t>12.6:
        q=ease((t-12.6)/1.3)
        hx=1250-500*q; hy=1450-60*q
        o.append(limb([(1300,1750),(hx+130,hy+40),(hx,hy)],"#b9b6bd",110))
        for k in range(4): o.append(limb([(hx,hy-60+k*40),(hx-90,hy-95+k*55),(hx-165,hy-70+k*62)],"#b9b6bd",36))
    return o
def frame(i):
    t=i/FPS
    o=[f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}"><defs><pattern id="dots" width="24" height="24" patternUnits="userSpaceOnUse" patternTransform="rotate(25)"><circle cx="6" cy="6" r="4" fill="{K}"/></pattern></defs>']
    zoom,cx,cy,rot,shake=1.0,540,960,-3,0
    if t<1.7: zoom=1.14-.1*ease(t/1.7)
    elif t<4.62:
        zoom=1.02+.1*ease((t-2.78)/1.8); shake=18*max(0,1-(t-1.7)/.9)
    last=None
    for n,td in DEATH.items():
        if t>=td-.2: last=(n,td)
    if last and t<10.51:
        n,td=last; x,y,s=POS[n]; d=t-td
        f=ease((d+.2)/.2)*(1-ease((d-.5)/.25))
        zoom=1+.48*f; cx=540+(x-540)*f; cy=960+(y-220*s-960)*f
        rot=-3+(7 if x<540 else -7)*f
        if 0<=d<.35: shake=34*(1-d/.35)
    if t>=10.51: zoom=1.0+.06*ease((t-10.51)/3.5); rot=4 if t<12.12 else -2
    zoom+=.02
    rng=random.Random(i); dx=rng.uniform(-shake,shake); dy=rng.uniform(-shake,shake)
    if t<10.51: body,level=scene(t,i)
    elif t<12.12: body,level=fuite(t),5
    else: body,level=closeup(t),5
    o.append(f'<g transform="translate({540+dx:.1f} {960+dy:.1f}) rotate({rot:.2f}) scale({zoom:.4f}) translate({-cx:.1f} {-cy:.1f})">')
    o+=body; o.append('</g>')
    o.append(f'<rect width="{W}" height="{H}" fill="url(#dots)" opacity=".09"/>')
    for n,td in DEATH.items():
        d=t-td
        if 0<=d<.6:
            k=1+.6*max(0,1-d/.12)
            side=700 if POS[n][0]<=540 else 380
            o.append(f'<g transform="translate({side} 740) scale({k:.2f})">{burst(0,-50,230,COL[n])}{text(0,0,ONO[n],150,"white",-12,22,520)}</g>')
        if 0<=d<.07: o.append(f'<rect width="{W}" height="{H}" fill="white" opacity=".75"/>')
    # texte calé sur la voix
    for a,b,c in CAPS:
        if a<=t<b:
            k=1+.28*max(0,1-(t-a)/.13)
            fill="#ffe14d"
            for n in COL:
                if c.startswith(n.upper()): fill=COL[n]
            if "BLEU" in c: fill=COL["bleu"]
            if "VIOLET" in c: fill="#c99cff"
            o.append(f'<g transform="translate(540 420) scale({k:.3f})"><path d="M-520 -125 L525 -150 L510 55 L-505 75Z" fill="{K}"/>{text(0,10,c,150,fill,-1.5,8,940)}</g>')
    # pastilles restantes
    if t<10.51:
        for k,n in enumerate(COL):
            x=290+k*100; gone=n in DEATH and t>=DEATH[n]
            o.append(f'<circle cx="{x}" cy="205" r="38" fill="{"#8d8993" if gone else COL[n]}" stroke="{K}" stroke-width="9"/>')
            if gone: o.append(f'<path d="M{x-20} 185 l40 40 M{x+20} 185 l-40 40" stroke="{K}" stroke-width="10"/>')
    if 1.10<=t<1.70: o.append(text(540,800,"!",420,"#ff2d55",8,26))
    if t>=13.03: o.append(text(540,640,"COMMENTE ▼",90,"white",-4,18))
    o.append('</svg>')
    p=f"frames/f{i:04d}"
    open(p+".svg","w").write("".join(o))
    subprocess.run(["rsvg-convert",p+".svg","-o",p+".png"],check=True)
def cover():
    o=[f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}">',decor(.3,0)]
    for k in range(5): o.append(man(540+(k-2)*75,900,SC*280,"#8d8993",k,grey=True))
    for k,(n,(x,y,s)) in enumerate(POS.items()): o.append(man(x,y,s,COL[n],k*1.4))
    o.append(f'<path d="M30 330 L1050 280 L1035 760 L50 790Z" fill="{K}" stroke="#ffe14d" stroke-width="12"/>')
    o.append(text(540,510,"CHOISIS TA",160,"white",-2,8,900)+text(540,715,"COULEUR",250,"#ffe14d",-2,8,900))
    o.append('</svg>')
    open("out/c.svg","w").write("".join(o))
    subprocess.run(["rsvg-convert","out/c.svg","-o","out/couverture_choisis_ta_couleur_v2.png"],check=True)
if __name__=="__main__":
    N=math.ceil(DUR*FPS)
    with Pool() as p: p.map(frame,range(N),chunksize=4)
    cover()
    subprocess.run(["ffmpeg","-y","-v","error","-framerate",str(FPS),"-i","frames/f%04d.png","-i",AUDIO,"-c:v","libx264","-crf","20","-pix_fmt","yuv420p","-c:a","aac","-b:a","192k","-movflags","+faststart","-shortest","out/choisis_ta_couleur_v2.mp4"],check=True)
    ev=[a for a,_,_ in CAPS]+list(DEATH.values())
    print("frames",N,"ecart max ms",round(max(abs(math.ceil(e*FPS-1e-9)/FPS-e) for e in ev)*1000,1))
