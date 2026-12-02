import sys, glob
from PIL import Image
fs=sorted(glob.glob(sys.argv[1]+'_*.png'))
ims=[Image.open(f).convert('RGB') for f in fs]
sc=float(sys.argv[4]) if len(sys.argv)>4 else .5
ims=[im.resize((int(im.width*sc),int(im.height*sc))) for im in ims]
w,h=ims[0].size; cols=int(sys.argv[3]) if len(sys.argv)>3 else 4
rows=(len(ims)+cols-1)//cols
S=Image.new('RGB',(w*cols,h*rows))
for i,im in enumerate(ims):S.paste(im,((i%cols)*w,(i//cols)*h))
S.save(sys.argv[2]); print(S.size,[f[-9:-4] for f in fs])
