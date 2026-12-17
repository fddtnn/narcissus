import sys,glob,os
from PIL import Image
d,pre,out,cols=sys.argv[1],sys.argv[2],sys.argv[3],int(sys.argv[4])
fs=sorted(glob.glob(os.path.join(d,pre+'-*.jpg')))
ims=[Image.open(f) for f in fs];w,h=ims[0].size;s=float(sys.argv[5]) if len(sys.argv)>5 else .5
W,H=int(w*s),int(h*s);rows=(len(ims)+cols-1)//cols
S=Image.new('RGB',(cols*W+(cols-1)*6,rows*H+(rows-1)*6),'white')
for i,im in enumerate(ims):S.paste(im.resize((W,H)),((i%cols)*(W+6),(i//cols)*(H+6)))
S.save(out,quality=70);print(out,len(ims))
