# Moves the base64 images out of index.html into assets/img/*.webp (one-time).
import re,base64,io,sys
from PIL import Image
src=open('index.html',encoding='utf-8').read()
def save(name,data):
    im=Image.open(io.BytesIO(base64.b64decode(data))).convert('RGB')
    if im.width>1600: im=im.resize((1600,round(im.height*1600/im.width)),Image.LANCZOS)
    im.save(f'assets/img/{name}.webp','WEBP',quality=80,method=6); return im.size
sizes={}
def repl_js(m):
    sizes[m.group(1)]=save(m.group(1),m.group(2)); return f'"{m.group(1)}": "assets/img/{m.group(1)}.webp"'
src=re.sub(r'"(\w+)": "data:image/[a-z]+;base64,([A-Za-z0-9+/=]+)"',repl_js,src)
n=[0]
def repl_tag(m):
    n[0]+=1; name='tile_nails' if n[0]==1 else f'inline{n[0]}'; sizes[name]=save(name,m.group(1)); return f'src="assets/img/{name}.webp"'
src=re.sub(r'src="data:image/[a-z]+;base64,([A-Za-z0-9+/=]+)"',repl_tag,src)
open('index.html','w',encoding='utf-8').write(src)
print(sizes, len(src))
