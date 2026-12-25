"""Recorte e acabamento das artes da loja (frente 10).
Cada peça vira RGBA grande, limpa halo, gira pra diagonal da prateleira, ganha nanquim e sai em 192 e 640 px.
Coordenadas sempre em pixel da imagem original."""
import cv2,json,math,os,numpy as np
RAIZ=os.environ.get('LOJA_ORIGINAIS','/home/claude/expansao');SUMI=(22,15,20)  # BGR do nanquim
_inv=None
def original(i):
    global _inv
    if _inv is None:_inv={x['id']:x for x in json.load(open(RAIZ+'/inventario-bruto.json'))}
    p=RAIZ+'/'+_inv[i]['arq'];im=cv2.imdecode(np.fromfile(p,np.uint8),cv2.IMREAD_COLOR);assert im is not None,p
    return im
def choque(im,n=6,dt=.35,s=1.2):
    """filtro de choque: devolve borda seca pra desenho ampliado"""
    f=im.astype(np.float32)
    for _ in range(n):
        g=cv2.GaussianBlur(f,(0,0),s);y=cv2.cvtColor(np.clip(g,0,255).astype(np.uint8),cv2.COLOR_BGR2GRAY).astype(np.float32)
        lap=cv2.Laplacian(y,cv2.CV_32F,ksize=3);lap=cv2.GaussianBlur(lap,(0,0),s);k=np.ones((3,3),np.uint8)
        up=cv2.dilate(f,k)-f;dn=f-cv2.erode(f,k);w=np.clip(np.abs(lap)/3,0,1)[...,None]
        f=np.where((lap<0)[...,None],f+dt*w*up,f-dt*w*dn)
    return np.clip(f,0,255).astype(np.uint8)
def amplia(im,k,limpa=1,seco=1):
    if limpa:im=cv2.bilateralFilter(im,5,14*limpa,2)
    if k!=1:im=cv2.resize(im,None,fx=k,fy=k,interpolation=cv2.INTER_CUBIC)
    if limpa:im=cv2.bilateralFilter(im,7,16*limpa,3)
    return choque(im,int(2+2*min(k,4)),s=max(.8,k*.45)) if seco and k>1.3 else im
def poligono(sh,pts,k=1,o=(0,0)):
    m=np.zeros(sh[:2],np.uint8);P=np.array([[(x-o[0])*k,(y-o[1])*k] for x,y in pts],np.float32);cv2.fillPoly(m,[np.round(P*16).astype(np.int32)],255,cv2.LINE_8,4);return m
def curva(pts,n=16,fecha=True):
    """Catmull-Rom: contorno suave a partir de poucos pontos"""
    P=[np.array(p,float) for p in pts];N=len(P);R=[]
    for i in range(N if fecha else N-1):
        a,b,c,d=(P[(i-1)%N],P[i],P[(i+1)%N],P[(i+2)%N]) if fecha else (P[max(i-1,0)],P[i],P[i+1],P[min(i+2,N-1)])
        for t in np.linspace(0,1,n,endpoint=False):R.append(tuple(.5*((2*b)+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3)))
    if not fecha:R.append(tuple(P[-1]))
    return R
def componentes(m,pts,k,o,min_area=0):
    n,lab,st,_=cv2.connectedComponentsWithStats(m,connectivity=8)
    if n<2:raise SystemExit('máscara vazia')
    if pts=='tudo':ids=[i for i in range(1,n) if st[i,4]>=min_area]
    elif pts:
        ids=set()
        for x,y in pts:
            X,Y=int((x-o[0])*k),int((y-o[1])*k);r=int(6*k);v=lab[max(0,Y-r):Y+r,max(0,X-r):X+r];v=v[v>0]
            if v.size:ids.add(int(np.bincount(v).argmax()))
            else:print('   semente vazia',x,y)
    else:ids=[1+int(np.argmax(st[1:,4]))]
    return np.isin(lab,list(ids)).astype(np.uint8)*255
def corta(img,caixa=None,k=None,fundo=None,tol=26,pecas=None,furos=(),furo_auto=0,so=None,fora=(),poli=None,grab=None,come=.6,xadrez=0,limpa=1,seco=1,antes=None,suave=.5,tapa=(),min_area=60,alvo=1500,faixa=0,croma=9):
    """devolve RGBA ampliado. come = quantos px originais a borda recua pra matar halo"""
    im=original(img) if isinstance(img,str) else img.copy()
    if antes:im=antes(im)
    x0,y0,x1,y1=caixa or (0,0,im.shape[1],im.shape[0]);im=im[y0:y1,x0:x1];o=(x0,y0)
    if k is None:k=float(np.clip(alvo/max(im.shape[:2]),1,5))
    crua=cv2.resize(im,None,fx=k,fy=k,interpolation=cv2.INTER_CUBIC) if k!=1 else im
    G=amplia(im,k,limpa,seco);h,w=G.shape[:2]
    if poli:
        m=np.zeros((h,w),np.uint8)
        for t in (poli if isinstance(poli[0][0],(list,tuple)) else [poli]):m|=poligono(G.shape,t,k,o)
        for t in fora:m[poligono(G.shape,t,k,o)>0]=0
        pecas=pecas or 'tudo'
    elif grab:
        P=poligono(im.shape,grab,1,o);r=np.full(P.shape,cv2.GC_BGD,np.uint8);r[cv2.dilate(P,np.ones((5,5)))>0]=cv2.GC_PR_BGD;r[P>0]=cv2.GC_PR_FGD;r[cv2.erode(P,np.ones((7,7)))>0]=cv2.GC_FGD
        cv2.grabCut(im,r,None,np.zeros((1,65)),np.zeros((1,65)),6,cv2.GC_INIT_WITH_MASK);m=(((r==1)|(r==3))*255).astype(np.uint8);m=cv2.resize(m,(w,h),interpolation=cv2.INTER_CUBIC);m=((cv2.GaussianBlur(m,(0,0),k*.8)>127)*255).astype(np.uint8)
    else:
        f=cv2.GaussianBlur(crua,(0,0),max(.6,k*.3)).astype(np.int16)
        if xadrez:livre=((f.min(2)>=xadrez)&(f.max(2)-f.min(2)<croma)).astype(np.uint8)
        else:
            if fundo is None:fundo=np.median(np.concatenate([im[:3].reshape(-1,3),im[-3:].reshape(-1,3),im[:,:3].reshape(-1,3),im[:,-3:].reshape(-1,3)]),axis=0)
            livre=(np.abs(f-np.array(fundo,np.int16)).max(2)<tol).astype(np.uint8)
        for t in tapa:livre[poligono(G.shape,t,k,o)>0]=0
        livre=cv2.copyMakeBorder(livre,1,1,1,1,cv2.BORDER_CONSTANT,value=1);n,lab,st,_=cv2.connectedComponentsWithStats(livre,connectivity=4)
        some=lab==lab[0,0]
        for x,y in furos:
            q=lab[1+int((y-y0)*k),1+int((x-x0)*k)]
            if q and livre[1+int((y-y0)*k),1+int((x-x0)*k)]:some|=lab==q
            else:print('   furo não achado',x,y)
        if furo_auto:
            for i in range(1,n):
                if st[i,4]>furo_auto*k*k:some|=lab==i
        m=((~some)*255).astype(np.uint8)[1:-1,1:-1]
    if so:m&=poligono(G.shape,so,k,o)
    for t in fora:m[poligono(G.shape,t,k,o)>0]=0
    if come:m=(cv2.distanceTransform(cv2.copyMakeBorder(m,1,1,1,1,cv2.BORDER_CONSTANT),cv2.DIST_L2,5)[1:-1,1:-1]>come*k).astype(np.uint8)*255
    m=componentes(m,pecas,k,o,min_area*k*k)
    a=cv2.GaussianBlur(m,(0,0),max(.7,k*suave)).astype(np.float32)/255;a=np.clip((a-.5)*max(2,k*suave*1.6)+.5,0,1)
    return firma(G,a,(faixa or (2.2 if not poli else 1.5))*k,None if poli else ((243,243,243) if xadrez else fundo))
def firma(G,a,faixa,fundo=None):
    """cor da borda vem de dentro da peça, assim não sobra franja do fundo"""
    miolo=(a>.98).astype(np.uint8);d=cv2.distanceTransform(miolo,cv2.DIST_L2,5);forte=d>faixa*.45
    if forte.sum()<50:forte=miolo>0
    _,lab=cv2.distanceTransformWithLabels((~forte).astype(np.uint8),cv2.DIST_L2,5,labelType=cv2.DIST_LABEL_PIXEL)
    ys,xs=np.where(forte);mapa=np.zeros(lab.max()+1,np.int64);mapa[lab[ys,xs]]=np.arange(len(ys));q=mapa[lab];C=G.copy();fora=~forte;C[fora]=G[ys[q[fora]],xs[q[fora]]]
    # onde a borda de dentro é só miúda (linha fina), preserva a cor original
    perto=cv2.distanceTransform((~forte).astype(np.uint8),cv2.DIST_L2,3)>faixa*1.2
    if fundo is not None:perto&=np.abs(G.astype(np.int16)-np.array(fundo,np.int16)).max(2)>70
    C[perto]=G[perto]
    return np.dstack([C,(a*255).astype(np.uint8)])
def nanquim(r,e):
    """contorno direto na peça ampliada (pra peça que vai por cima de outra camada)"""
    d=cv2.distanceTransform((r[...,3]<128).astype(np.uint8),cv2.DIST_L2,5);o=np.clip(e-d+.5,0,1).astype(np.float32);f=premul(r)
    b=np.dstack([np.full(o.shape,c/255,np.float32)*o for c in SUMI]+[o]);return despre(f+b*(1-f[...,3:]))
def gravura(im,niveis=6,limpa=4):
    """foto vira guache chapado: tira textura miúda e junta os tons em degraus macios"""
    for _ in range(limpa):im=cv2.bilateralFilter(im,9,26,6)
    l=cv2.cvtColor(im,cv2.COLOR_BGR2LAB).astype(np.float32);y=l[...,0]/255*niveis;b=np.floor(y);t=np.clip((y-b-.5)*5+.5,0,1);l[...,0]=(b+t)/niveis*255
    return cv2.cvtColor(np.clip(l,0,255).astype(np.uint8),cv2.COLOR_LAB2BGR)
def corta_area(r,m=4):
    y,x=np.where(r[...,3]>16);h,w=r.shape[:2];return r[max(0,y.min()-m):min(h,y.max()+m+1),max(0,x.min()-m):min(w,x.max()+m+1)]
def premul(r):f=r.astype(np.float32)/255;f[...,:3]*=f[...,3:];return f
def despre(f):
    a=np.clip(f[...,3:],0,1);c=np.where(a>1e-3,f[...,:3]/np.maximum(a,1e-3),0);return (np.clip(np.dstack([c,a]),0,1)*255+.5).astype(np.uint8)
def gira(r,g,espelha=False):
    """g em graus, anti-horário"""
    if espelha:r=r[:,::-1]
    r=corta_area(r)
    if not g:return r
    h,w=r.shape[:2];M=cv2.getRotationMatrix2D((w/2,h/2),g,1);c,s=abs(M[0,0]),abs(M[0,1]);W,H=int(h*s+w*c)+8,int(h*c+w*s)+8;M[0,2]+=W/2-w/2;M[1,2]+=H/2-h/2
    return corta_area(despre(cv2.warpAffine(premul(r),M,(W,H),flags=cv2.INTER_CUBIC)))
def aponta(cabo,ponta,alvo=45):
    dx,dy=ponta[0]-cabo[0],-(ponta[1]-cabo[1]);return alvo-math.degrees(math.atan2(dy,dx))
def tom(r,sobe=0,gama=1,sat=1,cont=1):
    f=r[...,:3].astype(np.float32)/255
    if gama!=1:f=f**gama
    if cont!=1:f=(f-.5)*cont+.5
    if sat!=1:g=f.mean(2,keepdims=True);f=g+(f-g)*sat
    if sobe:f=f*(1-sobe)+sobe*np.array([1.0,.86,.88],np.float32)*.9
    r=r.copy();r[...,:3]=np.clip(f*255,0,255);return r
def monta(r,traco=5,cheio=.42,luz=0,T=640,margem=.06,ampara=0):
    """quadro T x T com margem fixa. cheio limita a mancha pra peça gorda não parecer maior que espada"""
    r=corta_area(r);h,w=r.shape[:2];util=T*(1-2*margem)-2*traco;s=util/max(h,w);A=(r[...,3]>127).sum()*s*s/T/T
    if A>cheio:s*=math.sqrt(cheio/A)
    W,H=max(1,round(w*s)),max(1,round(h*s));f=premul(r)
    f=cv2.resize(f,(W,H),interpolation=cv2.INTER_AREA if s<1 else cv2.INTER_CUBIC);q=np.zeros((T,T,4),np.float32);X,Y=(T-W)//2,(T-H)//2;q[Y:Y+H,X:X+W]=f;q=np.clip(q,0,1)
    if traco or luz:
        a4=cv2.resize(q[...,3],None,fx=3,fy=3,interpolation=cv2.INTER_LINEAR);d=cv2.distanceTransform((a4<.5).astype(np.uint8),cv2.DIST_L2,5)/3
        def aro(e):return cv2.resize(np.clip(e-d+.5,0,1).astype(np.float32),(T,T),interpolation=cv2.INTER_AREA)
        o=aro(traco);base=np.dstack([np.full((T,T),c/255,np.float32)*o for c in SUMI]+[o])
        if luz:
            l=aro(traco+luz)*.62;b2=np.dstack([np.full((T,T),c/255,np.float32)*l for c in (150,190,214)]+[l]);base=base+b2*(1-base[...,3:])
        q=q+base*(1-q[...,3:])
    return despre(q)
def sobrepoe(a,b):
    A,B=premul(a),premul(b);return despre(B+A*(1-B[...,3:]))
def grava(r,destino,ide,q=84):
    os.makedirs(destino+'/g',exist_ok=True);r[r[...,3]<3]=0;tam=[]
    for lado,sub,teto in ((640,'g/',60),(192,'',12)):
        f=premul(r);x=despre(cv2.resize(f,(lado,lado),interpolation=cv2.INTER_AREA)) if lado!=r.shape[0] else r
        if lado==192:b=cv2.GaussianBlur(x[...,:3],(0,0),.8);x=x.copy();x[...,:3]=cv2.addWeighted(x[...,:3],1.35,b,-.35,0)
        Q=q
        while True:
            ok,buf=cv2.imencode('.webp',x,[cv2.IMWRITE_WEBP_QUALITY,Q])
            if len(buf)<teto*1024 or Q<50:break
            Q-=6
        buf.tofile(f'{destino}/{sub}{ide}.webp');tam.append(len(buf)/1024)
    return tam
