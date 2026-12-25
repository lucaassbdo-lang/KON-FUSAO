"""Recorta os ícones de elemento das três imagens do Lucas e monta assets/elementos.webp (8 colunas, 96 px).
uso: python3 recorta.py TABELA.jpg RODA.jpg MAPA.jpg SAIDA.webp"""
import sys,re,numpy as np
from PIL import Image,ImageDraw,ImageFilter
T,R,M=[Image.open(p).convert('RGB') for p in sys.argv[1:4]]
# centro aproximado (px da imagem original), raio
t=lambda x,y:(T,x/2,y/2,50)
r=lambda x,y:(R,x*736/1100,y*734/1097,53)
m=lambda x,y,q=17:(M,x/2,y/2,q)
C=dict(raiton=t(318,194),doton=t(552,196),suiton=t(784,196),fuuton=t(1020,196),katon=t(1256,196),enton=t(324,538),shouton=t(558,538),mokuton=t(792,538),hyoton=t(1026,538),aco=t(1260,538),
 yoton=t(214,821),ranton=t(447,821),futton=t(680,820),po=t(914,820),veloz=t(1148,820),treva=t(1382,820),yang=t(574,1192),yinyang=t(808,1192),yin=t(1046,1194),
 shakuton=r(947,440),jiton=r(884,674),bakuton=r(750,887),taiton=r(519,78),
 crepusculo=m(819,40),astral=m(328,246,18),abismo=m(1311,246,18),vibracao=m(820,328),gravidade=m(820,448),tfuuton=m(615,410),tkaton=m(1028,410),nuvem=m(449,490),thyoton=m(234,520,18),tyoton=m(1404,520,18),
 tluz=m(210,733,18),mkaton=m(1271,698),tsombra=m(1430,733,18),luz=m(614,861),sombra=m(1025,861),tsuiton=m(81,1030,18),tdoton=m(1557,1030,18),areia=m(449,1067),plasma=m(326,1148),
 ssuiton=m(339,1351,18),mdoton=m(1299,1350,18),mfuuton=m(129,1457,18),sangue=m(440,1467),tinta=m(1197,1467),skaton=m(1507,1454,18),sdoton=m(363,1640,18),msuiton=m(1274,1637,18),traiton=m(1025,1681),implosao=m(819,1804))
BAS={'raiton','doton','suiton','fuuton','katon','yang','yin'}
N=[(.28,0),(.72,0),(.72,.06),(.82,.06),(.94,.18),(.94,.28),(1,.28),(1,.72),(.94,.72),(.94,.82),(.82,.94),(.72,.94),(.72,1),(.28,1),(.28,.94),(.18,.94),(.06,.82),(.06,.72),(0,.72),(0,.28),(.06,.28),(.06,.18),(.18,.06),(.28,.06)]
O=[(.293,0),(.707,0),(1,.293),(1,.707),(.707,1),(.293,1),(0,.707),(0,.293)]
# a linha '0,' da lista é casa vazia: fica sem desenho, mas segura o lugar dos outros
ids=[a or None for a,z in re.findall(r'^\s*(?:\["(\w+)"|(0),$)',open(__file__.rsplit('/',3)[0]+'/fonte/elementos-dados.js').read(),re.M)]
assert set(ids)-{None}==set(C),set(ids)^set(C)
S=96;out=Image.new('RGBA',(S*8,S*7))
for k,(im,cx,cy,q) in ((i,C[i]) for i in ids if i):
    g=np.asarray(im.convert('L'),float);best=None
    for rr in np.arange(q-2.5,q+3,.5):
        a=np.array([0,90,180,270])*np.pi/180
        for dx in np.arange(-4,4.1,.5):
            for dy in np.arange(-4,4.1,.5):
                # meio de cada lado reto: por dentro é tinta, por fora é papel
                s=0
                for A in a:
                    for d in np.linspace(-.33,.33,7)*rr:
                        ux,uy=np.cos(A),np.sin(A);f=lambda z:g[int(np.clip(round(cy+dy+uy*z+ux*d),0,g.shape[0]-1)),int(np.clip(round(cx+dx+ux*z-uy*d),0,g.shape[1]-1))]
                        s+=f(rr+1.2)-f(rr-.8)
                if best is None or s>best[0]:best=(s,cx+dx,cy+dy,rr)
    _,x,y,rr=best;rr+=.25
    m=6;L=S*4;e=rr*(1+m*2/S)
    c=im.transform((L,L),Image.EXTENT,(x+.5-e,y+.5-e,x+.5+e,y+.5+e),Image.BICUBIC)
    # tira tudo que é claro e chega pela borda: o contorno preto segura o que é do ícone
    esc=np.asarray(c.convert('L'))<(150 if im is M else 88);fora=Image.fromarray(np.where(esc,0,255).astype('uint8')).convert('L').copy()
    q4=Image.new('L',(L+2,L+2),255);q4.paste(fora,(1,1));ImageDraw.floodfill(q4,(0,0),128);liv=np.asarray(q4)[1:-1,1:-1]!=128
    pol=Image.new('L',(L,L));w=L*(1-m*2/S);o=L*m/S;ImageDraw.Draw(pol).polygon([(o+a*w,o+b*w) for a,b in (O if k in BAS else N)],fill=255)
    mk=Image.fromarray((liv&(np.asarray(pol)>0)).astype('uint8')*255).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(1.6))
    c=c.resize((S,S),Image.LANCZOS);c.putalpha(mk.resize((S,S),Image.LANCZOS))
    i=ids.index(k);out.paste(c,(i%8*S,i//8*S));print(k,round(x-cx,1),round(y-cy,1),rr,end=' | ')
out.save(sys.argv[4],quality=88,method=6)
bg=Image.new('RGB',out.size,'#1c2a22');bg.paste(out,(0,0),out);bg.resize((S*16,S*14)).save('/tmp/ar/spr.png')
