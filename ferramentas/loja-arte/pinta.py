"""Acabamento das imagens da loja: brilho das lanternas, fachos de luz, grão de papel. Uso: python3 pinta.py CRUS ../../assets/loja"""
import sys,glob,os,json,cv2,numpy as np
d,o=sys.argv[1:3];os.makedirs(o,exist_ok=True);rng=np.random.default_rng(7)
def grao(h,w,f):
    a=cv2.resize(rng.normal(0,1,(h//2,w//2)).astype(np.float32),(w,h),interpolation=cv2.INTER_CUBIC);b=cv2.resize(rng.normal(0,1,(h//40+2,w//40+2)).astype(np.float32),(w,h),interpolation=cv2.INTER_CUBIC);return (a*.7+b*.28)*f
def pinta(bgr):  # chapa a cor como guache sem perder o nanquim
    return cv2.addWeighted(cv2.bilateralFilter(bgr,9,38,7),.8,bgr,.2,0)
def salva(n,im,q=84):cv2.imwrite(f'{o}/{n}.webp',im,[cv2.IMWRITE_WEBP_QUALITY,q])
f=cv2.imread(d+'/fundo.png');h,w=f.shape[:2];f=pinta(f).astype(np.float32)/255
yy,xx=np.mgrid[0:h,0:w].astype(np.float32);luz=np.zeros((h,w),np.float32)
for i in range(4): # fachos vindo da porta, no alto à esquerda
    c=(xx+yy*.62)-(w*(.10+i*.16));luz+=np.exp(-(c/(46+16*i))**2)*np.clip(1.15-yy/h,0,1)*.5
luz=cv2.GaussianBlur(luz,(0,0),14)
q=cv2.resize(f,(w//4,h//4));q=np.clip(q-.62,0,1);q=cv2.resize(cv2.GaussianBlur(q,(0,0),16),(w,h));f=f+q*1.5
f+=luz[...,None]*np.array([.10,.20,.30],np.float32)
v=1-.42*np.clip(((xx-w*.3)/(w*.62))**2+((yy-h*.48)/(h*.72))**2-.25,0,1);f*=v[...,None];f+=grao(h,w,.016)[...,None]
salva('fundo',np.clip(f*255,0,255).astype(np.uint8),80)
pos={}
def corta(n,arq,q=86,esc=1,m=3):
    im=cv2.imread(f'{d}/{arq}.png',cv2.IMREAD_UNCHANGED);y,x=np.where(im[...,3]>12);y0,y1,x0,x1=max(0,y.min()-m),min(h,y.max()+m),max(0,x.min()-m),min(w,x.max()+m);im=im[y0:y1,x0:x1];im[...,:3]=pinta(im[...,:3].copy());salva(n,im,q);return x0/w,y0/h,(x1-x0)/w,(y1-y0)/h
# as poses do dono dividem o mesmo recorte
L=['normal','pisca','fala','feliz','seco'];I={n:cv2.imread(f'{d}/dono-{n}.png',cv2.IMREAD_UNCHANGED) for n in L};u=np.max([i[...,3] for i in I.values()],0);y,x=np.where(u>12);y0,y1,x0,x1=y.min(),y.max()+1,x.min(),x.max()+1
for n,i in I.items():
    i=i[y0:y1,x0:x1].copy();i[...,:3]=pinta(i[...,:3].copy());salva('dono-'+n,i,86)
pos['dono']=[x0/w,y0/h,(x1-x0)/w,(y1-y0)/h]
for g in glob.glob(d+'/seg-*.png'):
    n=os.path.basename(g)[4:-4];pos[n]=corta('seg-'+n,'seg-'+n)
e=cv2.imread(d+'/estante.png');e=pinta(e).astype(np.float32)/255;eh,ew=e.shape[:2];e+=grao(eh,ew,.014)[...,None];salva('estante',np.clip(e*255,0,255).astype(np.uint8),80)
for g in glob.glob(d+'/it-*.png'):
    im=cv2.imread(g,cv2.IMREAD_UNCHANGED);im=cv2.resize(im,(340,340),interpolation=cv2.INTER_AREA);salva(os.path.basename(g)[3:-4],im,84)
print(json.dumps({k:[round(float(a)*100,2) for a in v] for k,v in pos.items()}))
