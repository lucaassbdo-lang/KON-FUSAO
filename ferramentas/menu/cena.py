"""Desenha o interior do bondinho do teleférico (menu cinematográfico).
Traçador de raios pequeno, em numpy: caixas, cilindros, sol de fim de tarde com sombra dura,
veio de madeira, contorno de tinta e furo transparente nas janelas (é por ali que passa o fundo do site).

uso: python3 cena.py pc|cel saida.webp [--rapido]
A câmera daqui é a MESMA de fonte/menu-cena.js (MC_CAM). Mudou aqui, muda lá.
Mundo em cm: x corre a parede (cresce pra longe), y sobe, z sai da parede pra dentro do bondinho."""
import sys, numpy as np
from PIL import Image, ImageFilter
F = np.float32
CAM = {
  # w,h = quadro inteiro com sobra; f = distância focal em px; cx,cy = onde fica o eixo da câmera; hor = linha do horizonte (px)
  'pc':  dict(w=2400, h=1350, f=1410, ax=1200, hor=640, x=0, y=100, z=292, yaw=40, larg=2160, q=72),
  'cel': dict(w=1100, h=1900, f=1180, ax=520, hor=800, x=0, y=128, z=300, yaw=27, larg=1100, q=70),
}
def rgb(h): h=h.lstrip('#'); return np.array([int(h[i:i+2],16)/255 for i in (0,2,4)],F)

# ---------- cenário ----------
P=[]
def caixa(a,b,cor,luz,veio='x',tab=0,rx=0,piv=None,mat='mad',som=1): P.append(dict(t='c',a=np.array(a,F),b=np.array(b,F),s=rgb(cor),l=rgb(luz),veio=veio,tab=tab,rx=rx,piv=piv,mat=mat,som=som))
def cil(eixo,c,r,a,b,cor,luz,mat='mad',som=1): P.append(dict(t='y',e='xyz'.index(eixo),c=c,r=r,a=a,b=b,s=rgb(cor),l=rgb(luz),veio=eixo,tab=0,rx=0,mat=mat,som=som))

ESC=('#241722','#8a4a30')   # viga escura
PAR=('#4b2f3a','#d98a4a')   # tábua da parede
VER=('#7a2a22','#ff7a35')   # vermelhão
PRE=('#1d141c','#5d3326')   # laca preta do encosto
CHA=('#4a3034','#ffc071')   # chão

def monta(v):
    cel=v=='cel'
    W0,W1=(-60,300) if not cel else (-90,150)      # janela
    S0,S1=(98,205) if not cel else (128,238)       # peitoril e topo
    D0,D1=(396,540) if not cel else (216,330)      # vão da porta
    PD=205 if not cel else 244
    X0,X1,T=-420,980,(236 if not cel else 292)
    # parede
    caixa((X0,0,-9),(X1,S0,0),*PAR,veio='x',tab=16)
    caixa((X0,S1,-9),(X1,T+30,0),*PAR,veio='x',tab=16)
    caixa((X0,S0,-9),(W0,S1,0),*PAR,veio='y',tab=18)
    caixa((W1,S0,-9),(D0,S1,0),*PAR,veio='y',tab=18)
    # vão da porta recorta a parede de baixo: refaz por cima com um fundo de luz
    J0,J1=D1+52,D1+190
    caixa((D1,S0,-9),(J0,S1,0),*PAR,veio='y',tab=18)
    caixa((J1,S0,-9),(X1,S1,0),*PAR,veio='y',tab=18)
    caixa((J0-4,S0-30,-40),(J1+260,S1+10,-39),'#ffd08a','#ffd08a',mat='ceu',som=0)
    caixa((D0,2,.05),(D1,S1+.05,.3),'#ffe0a0','#ffe0a0',mat='ceu',som=0)
    for x in (D0,D1): caixa((x-7,0,0),(x+7,PD+6,9),*VER,veio='y')
    caixa((D0-16,PD,0),(D1+16,PD+13,12),*VER)
    caixa((D0+7,0,0),(D1-7,6,14),*ESC)
    # noren: quatro panos no vão
    n=4; lw=(D1-D0-14)/n
    for i in range(n): caixa((D0+7+i*lw+1.6,PD-(46 if i%2 else 43),9),(D0+7+(i+1)*lw-1.6,PD+2,10.2),'#a83412','#ff7a2a',mat='noren',som=0)
    P[-1]['meio']=P[-2]['meio']=P[-3]['meio']=P[-4]['meio']=((D0+D1)/2,PD-23)
    # moldura da janela
    for x in ((W0,W1) ): caixa((x-6,S0-3,-8),(x+6,S1+4,6),*ESC,veio='y')
    n=3 if not cel else 2
    for i in range(1,n):
        x=W0+(W1-W0)*i/n; caixa((x-3.2,S0,-7),(x+3.2,S1,3),*ESC,veio='y')
    caixa((W0,S1-26,-6),(W1,S1-23,-2),*ESC)        # bandeira da janela
    caixa((W0-12,S1,-6),(W1+12,S1+9,9),*ESC)
    caixa((W0-12,S0-6,-8),(W1+12,S0,13),*ESC)
    for x in (J0,J1): caixa((x-5,S0,-6),(x+5,S1,5),*ESC,veio='y')
    # banco: encosto (a placa onde as opções são pintadas), assento e saia
    B0,B1=(-300,332) if not cel else (-300,176)
    et=S0-2; as_=47 if not cel else 34
    caixa((B0,as_,6),(B1,et,15),*PRE,veio='x',tab=0,mat='laca')
    caixa((B0-2,et,4),(B1+3,et+4.5,18),*VER)                       # friso de cima
    caixa((B0,as_-5,10),(B1+2,as_,58),'#6d3a30','#ffb765')          # assento
    caixa((B0,3,16),(B1,as_-5,52),'#30202a','#6b3a2c',veio='x',tab=0,mat='laca')
    caixa((B1-1,0,6),(B1+7,as_+16,59),*ESC,veio='y')
    for x in range(-280,B1-10,150): caixa((x,0,20),(x+9,as_-5,53.5),*ESC,veio='y')
    # chão e teto
    caixa((X0,-6,-9),(X1,0,520),*CHA,veio='x',tab=19)
    caixa((X0,T,-9),(X1,T+6,520),'#2a1c28','#6b3f31',veio='x',tab=24)
    for x in range(-340,960,120):
        caixa((x,T-15,0),(x+13,T,520),*ESC,veio='z')
        caixa((x-1,T-34,0),(x+14,T-15,15),*VER,veio='z')            # ponta da mísula
    caixa((X0,S1+11,0),(X1,S1+17,7),*VER)
    cil('x',(T-22,96),2.6,X0,X1,'#3a2023','#d9793a')                  # varão dos selos
    # fundo do bondinho e parede do lado de cá (só pra fechar o quadro)
    caixa((X1-8,0,0),(X1,T,520),*PAR,veio='y',tab=20)
    # esteio vermelho do fundo
    cil('y',(D1+30,150),8,0,T,*VER)
    caixa((D1+18,0,138),(D1+42,9,162),*ESC)

# ---------- raio x cena ----------
def acerta(o,d,pr,tmin):
    if pr['t']=='c':
        a,b=pr['a'],pr['b']; t0=np.full(d.shape[0],1e-3,F); t1=tmin.copy(); ax=np.zeros(d.shape[0],np.int8)
        for k in range(3):
            iv=1/np.where(np.abs(d[:,k])<1e-7,1e-7,d[:,k]); q=(a[k]-o[:,k])*iv; r=(b[k]-o[:,k])*iv
            lo=np.minimum(q,r); hi=np.maximum(q,r); m=lo>t0; t0=np.where(m,lo,t0); ax=np.where(m,k,ax); t1=np.minimum(t1,hi)
        return (t0<t1)&(t0>2e-3),t0,ax
    e=pr['e']; u,v=[k for k in range(3) if k!=e]; cu,cv=pr['c']
    ou=o[:,u]-cu; ov=o[:,v]-cv; A=d[:,u]**2+d[:,v]**2+1e-9; B=ou*d[:,u]+ov*d[:,v]; C=ou*ou+ov*ov-pr['r']**2; D=B*B-A*C
    t=(-B-np.sqrt(np.maximum(D,0)))/A; p=o[:,e]+t*d[:,e]
    return (D>0)&(t>2e-3)&(t<tmin)&(p>pr['a'])&(p<pr['b']),t,np.full(d.shape[0],3,np.int8)

rng=np.random.default_rng(7)
GR=rng.random((256,256)).astype(F)
def ruido(u,v):
    i=np.floor(u).astype(int);j=np.floor(v).astype(int);a=u-i;b=v-j;a=a*a*(3-2*a);b=b*b*(3-2*b);g=lambda p,q:GR[p&255,q&255]
    return (g(i,j)*(1-a)+g(i+1,j)*a)*(1-b)+(g(i,j+1)*(1-a)+g(i+1,j+1)*a)*b
SOL=np.array([.36,-1,.60],F); SOL/=np.linalg.norm(SOL)

def tiro(c,px,py,sem_sombra=False):
    yaw=np.radians(c['yaw']); co,si=F(np.cos(yaw)),F(np.sin(yaw))
    vx=(px-c['ax'])/c['f']; vy=-(py-c['hor'])/c['f']
    # frente = (sen,0,-cos); direita = (cos,0,sen)
    d=np.stack([si+vx*co,vy,-co+vx*si],1).astype(F); dl=np.linalg.norm(d,axis=1,keepdims=True); d/=dl
    o=np.broadcast_to(np.array([c['x'],c['y'],c['z']],F),d.shape)
    n=len(px); t=np.full(n,1e9,F); idp=np.full(n,-1,np.int16); ax=np.zeros(n,np.int8)
    for i,pr in enumerate(P):
        h,tt,aa=acerta(o,d,pr,t); t=np.where(h,tt,t); idp=np.where(h,i,idp); ax=np.where(h,aa,ax)
    p=o+d*t[:,None]; ok=idp>=0
    # sombra do sol
    lit=np.zeros(n,F); so=p-SOL*.05-d*.02; sd=np.broadcast_to(-SOL,d.shape)
    k=np.where(ok)[0]; tt=np.full(len(k),1e9,F); livre=np.ones(len(k),bool)
    for pr in P:
        if not pr['som']: continue
        h,_,_=acerta(so[k],sd[k],pr,tt); livre&=~h
    lit[k]=livre
    return d,p,t,idp,ax,lit

def pinta(c,px,py):
    d,p,t,idp,ax,lit=tiro(c,px,py); n=len(px); cor=np.zeros((n,4),F); pid=np.full(n,-1,np.int32)
    for i,pr in enumerate(P):
        m=np.where(idp==i)[0]
        if not len(m): continue
        q=p[m]; a=ax[m]; vx='xyz'.index(pr['veio'])
        nor=np.zeros((len(m),3),F)
        if pr['t']=='c':
            for k in range(3): nor[a==k,k]=np.where(d[m][a==k,k]>0,-1,1)
        else:
            u,v=[k for k in range(3) if k!=pr['e']]; nor[:,u]=(q[:,u]-pr['c'][0])/pr['r']; nor[:,v]=(q[:,v]-pr['c'][1])/pr['r']
        if pr['mat']=='ceu':
            g=np.clip((q[:,1]-20)/200,0,1)[:,None]; c0=rgb('#ffe9b8')*(1-g)+rgb('#ff9a4a')*g
            x,y=q[:,0],q[:,1]; mx=pr['a'][0]+(pr['b'][0]-pr['a'][0])*.40
            r=np.hypot((x-mx)*1.0,y-118); r=np.where(pr['a'][1]>20,999,r); c0=np.where((r<62)[:,None],rgb('#ffdf9a'),c0); c0=np.where((r<40)[:,None],rgb('#fffbe6'),c0)
            m1=58+26*ruido(x/46+3,x*0+1.5)+7*ruido(x/9,x*0+7); m2=30+30*ruido(x/30+11,x*0+4.5)+9*ruido(x/6,x*0+2)
            c0=np.where((y<m1)[:,None],rgb('#f08a3c'),c0); c0=np.where((y<m2)[:,None],rgb('#b9502c'),c0)
            cor[m,:3]=c0; cor[m,3]=1; pid[m]=i*1000; continue
        if pr['mat']=='noren':
            x,y=q[:,0]-pr['meio'][0],q[:,1]-pr['meio'][1]; b=pr['s'][None]*(.92+.5*np.clip((y+23)/46,0,1))[:,None]+rgb('#ff6a13')*.38
            r=np.hypot(x,y); b=np.where((r<16)[:,None],rgb('#f0dfba'),b); sl=x-y*.42
            b=np.where(((r<16)&(((sl>-7.5)&(sl<-2))|((sl>2)&(sl<7.5)))&(np.abs(y)<11))[:,None],rgb('#a5231c'),b)
            cor[m,:3]=np.where((y<-19.5)[:,None],rgb('#f0dfba')*.9,b); cor[m,3]=1; pid[m]=i*1000; continue
        # tábuas: índice, tom de cada uma e junta
        al=q[:,vx]; ou=[k for k in range(3) if k!=vx]; tb=np.zeros(len(m)); junta=np.zeros(len(m),bool)
        cr=np.where(a==ou[0],q[:,ou[1]],q[:,ou[0]])
        if pr['tab']:
            w=cr/pr['tab']; tb=np.floor(w); fr=w-tb; junta=(fr<.045)|(fr>.985)
        tom=.90+.2*((np.sin(tb*12.9898+i*3.1)*43758.5453)%1)
        ve=ruido(al/26+tb*17.3+i*5,cr/1.35+tb*7.7); v2=ruido(al/70+i*9+tb*3,cr/3.4+tb)
        risco=(np.abs(ve-.5)<(.028 if pr['mat']!='laca' else .013))&(v2>.42)
        ndl=np.clip(-(nor@SOL),0,1); L=lit[m]*(ndl>.03)
        # luz de céu: faces viradas pra cima e pra câmera clareiam em degraus
        amb=.80+.26*np.clip(nor[:,1],0,1)-.20*np.clip(-nor[:,1],0,1)+.10*(np.abs(nor[:,0])>.5)
        # clarão que rebate perto da janela e some pro fundo do bondinho
        reb=np.clip(1.16-q[:,2]/520,.62,1.16)
        sh=pr['s'][None]*(amb*reb*tom)[:,None]
        # rebatida morna em degrau
        quente=np.clip(1-np.abs(q[:,2]-110)/260,0,1)*np.clip(1-q[:,1]/170,0,1)*np.clip(-nor[:,1]+.35+np.abs(nor[:,2])*.4,0,1)
        sh=sh+rgb('#ff7a2a')[None]*(np.floor(quente*5)/5*.13)[:,None]
        li=pr['l'][None]*(.9+.2*(tom-.9))[:,None]
        g=(L*(.55+.45*np.minimum(1,ndl*1.8)))[:,None]
        x=sh*(1-g)+li*g
        x=np.where((risco)[:,None],x*.72,x); x=np.where(junta[:,None],x*.42,x)
        if pr['mat']=='laca': # reflexo comprido da laca
            r=ruido(al/150+3,cr/2.6); x=x+(rgb('#a4524a')[None]*np.where(r>.68,.055,0)[:,None])
        cor[m,:3]=x; cor[m,3]=1; pid[m]=i*1000+(a.astype(int)*200)
    # vidro: riscos claros na diagonal, quase nada
    v=np.where(idp<0)[0]
    if len(v):
        s=(px[v]*.9+py[v]*.62)/c['f']; a1=((s%1.05)>.62)&((s%1.05)<.80); a2=((s%1.05)>.835)&((s%1.05)<.862)
        cor[v,:3]=rgb('#fff1d2'); cor[v,3]=np.where(a1,.085,np.where(a2,.12,0))
    return cor,pid,t,p,lit

def renderiza(v,larg,ss=2):
    c=CAM[v]; P.clear(); monta(v)
    k=c['w']/larg/ss; W,H=round(c['w']/k),round(c['h']/k)
    img=np.zeros((H,W,4),F); ID=np.zeros((H,W),np.int32); T=np.zeros((H,W),F); passo=200
    for y in range(0,H,passo):
        yy,xx=np.mgrid[y:min(H,y+passo),0:W]; X=((xx+.5)*k).astype(F).ravel(); Y=((yy+.5)*k).astype(F).ravel()
        # mão trêmula: a linha não sai de régua (menos de 1,3 px do quadro)
        nx=ruido(X/47,Y/47+9)-.5; ny=ruido(X/53+31,Y/53)-.5
        co,pi,tt,_,_=pinta(c,X+nx*2.4,Y+ny*2.4); h=yy.shape
        img[y:y+passo]=co.reshape(*h,4); ID[y:y+passo]=pi.reshape(h); T[y:y+passo]=np.minimum(tt,3000).reshape(h)
    # contorno de tinta: troca de peça/face e degrau de profundidade
    e=np.zeros((H,W),bool); f=np.zeros((H,W),bool)
    dv=ID[1:]!=ID[:-1]; dh=ID[:,1:]!=ID[:,:-1]; e[1:]|=dv; e[:,1:]|=dh
    f[1:]|=np.abs(T[1:]-T[:-1])>14; f[:,1:]|=np.abs(T[:,1:]-T[:,:-1])>14
    def engorda(m,r): return np.asarray(Image.fromarray((m*255).astype(np.uint8)).filter(ImageFilter.MaxFilter(r)))>0
    esc=ss/k*0+W/2400
    fina=engorda(e,3 if esc<1.4 else 5); grossa=engorda(f,5 if esc<1.4 else 9)
    longe=T>820; fina&=~(longe&~f)
    tin=rgb('#120b12')
    m=(fina|grossa); img[m,:3]=tin; img[m,3]=np.where(img[m,3]<.5,1,1)
    # sombra que fecha os cantos (o olho vai pro meio e as letras ganham contraste)
    yy,xx=np.mgrid[0:H,0:W]; u=xx/W; w=yy/H
    esq=np.clip(1-u/.30,0,1)**1.6*.42 if v=='pc' else np.clip(1-u/.2,0,1)**1.6*.25
    bai=np.clip((w-.72)/.28,0,1)**1.5*.55; cim=np.clip((.20-w)/.20,0,1)**1.3*.55
    img[...,:3]*=(1-np.clip(esq+bai+cim,0,.8))[...,None]
    im=Image.fromarray((np.clip(img,0,1)*255).astype(np.uint8),'RGBA')
    # reduz com alfa pré-multiplicado
    A=np.asarray(im).astype(F)/255; A[...,:3]*=A[...,3:]
    ch=[Image.fromarray(A[...,i]).resize((W//ss,H//ss),Image.BOX) for i in range(4)]
    A=np.stack([np.asarray(q) for q in ch],-1); al=np.maximum(A[...,3:],1e-4); A[...,:3]/=al
    return Image.fromarray((np.clip(A,0,1)*255).astype(np.uint8),'RGBA')

if __name__=='__main__':
    v,s=sys.argv[1:3]; rap='--rapido' in sys.argv; c=CAM[v]
    im=renderiza(v,c['larg']//2 if rap else c['larg'],1 if rap else 2)
    im.save(s,quality=c['q'],method=6,alpha_quality=80) if s.endswith('webp') else im.save(s)
    print(v,im.size)
