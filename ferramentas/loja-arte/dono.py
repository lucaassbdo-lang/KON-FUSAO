"""Junta as partes do vendedor em folhas: dono-corpo, dono-cab (11 giros x 4 caras) e dono-bd (12 passos). Uso: python3 dono.py CRUS ../../assets/loja"""
import sys,json,cv2,numpy as np
d,o=sys.argv[1:3];K=float(sys.argv[3]) if len(sys.argv)>3 else .8
rd=lambda n:cv2.imread(f'{d}/{n}.png',cv2.IMREAD_UNCHANGED)
def pinta(i):i=i.copy();b=i[...,:3].copy();i[...,:3]=cv2.addWeighted(cv2.bilateralFilter(b,9,38,7),.8,b,.2,0);return i
def folha(L,cols):
    u=np.max([i[...,3] for i in L],0);y,x=np.where(u>12);y0,y1,x0,x1=y.min()-2,y.max()+3,x.min()-2,x.max()+3;H,W=u.shape;w,h=round((x1-x0)*K),round((y1-y0)*K);rows=-(-len(L)//cols);F=np.zeros((rows*h,cols*w,4),np.uint8)
    for k,i in enumerate(L):
        q=pinta(i[y0:y1,x0:x1]).astype(np.float32);a=q[...,3:]/255;q[...,:3]*=a;q=cv2.resize(q,(w,h),interpolation=cv2.INTER_AREA);a=np.maximum(q[...,3:]/255,1e-4);q[...,:3]=np.clip(q[...,:3]/a,0,255);F[(k//cols)*h:(k//cols+1)*h,(k%cols)*w:(k%cols+1)*w]=q.astype(np.uint8)
    return F,[x0/W,y0/H,(x1-x0)/W,(y1-y0)/H],w,h
R={}
C={c:[rd(f'p-cab-{c}-{i}') for i in range(11)] for c in ['normal','pisca','feliz']}
# olhos: só o pedaço que muda entre uma cara e outra (opaco, por cima da cabeça)
dif=np.max([np.abs(C[c][i][...,:3].astype(int)-C['normal'][i][...,:3]).max(2)*(C['normal'][i][...,3]>200) for c in ['pisca','feliz'] for i in range(11)],0)
def soOlho(c,i):
    a,b=C[c][i],C['normal'][i];m=(np.abs(a[...,:3].astype(int)-b[...,:3]).max(2)>10).astype(np.uint8);m=cv2.dilate(m,np.ones((9,9),np.uint8));q=a.copy();q[...,3]=np.minimum(q[...,3],cv2.GaussianBlur(m*255,(0,0),1.2));return q
for n,L,c,q in [('corpo',[rd('p-corpo')],1,86),('cab',C['normal'],4,76),('olhos',[soOlho(c,i) for c in ['pisca','feliz'] for i in range(11)],11,80),('barba',[rd(f'p-barba-{i}') for i in range(11)],11,80),('bd',[rd(f'p-bd-{i}') for i in range(12)],6,78)]:
    F,b,w,h=folha(L,c);cv2.imwrite(f'{o}/dono-{n}.webp',F,[cv2.IMWRITE_WEBP_QUALITY,q]);R[n]=[round(float(v),5) for v in b]+[w,h,c];print(n,F.shape)
p=json.load(open(d+'/p.json'));R['eixos']={k:[round(x,5) for x in v] for k,v in p['eixos'].items()};R['cach']=[[round(x,5) for x in v] for v in p['cach']];json.dump(R,open(d+'/dono.json','w'),separators=(',',':'));print(json.dumps(R))
