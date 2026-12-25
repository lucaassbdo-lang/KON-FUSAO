"""Lista de peças da loja: imagem de origem, corte, giro e acabamento.
Uso: python3 recorta.py [id ...]   (sem id refaz tudo)"""
import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from recorte import *
DEST=os.environ.get('LOJA_DESTINO',os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../assets/loja'))
P={}
def peca(ide,img,nome,tipo,nota,cabo=None,ponta=None,alvo=45,g=0,espelha=False,ton=None,mont=None,pos=None,faz=None,**c):
    P[ide]=dict(img=img,nome=nome,tipo=tipo,nota=nota,cabo=cabo,ponta=ponta,alvo=alvo,g=g,espelha=espelha,ton=ton or {},mont=mont or {},pos=pos,faz=faz,c=c)
def roda(ide):
    p=P[ide];r=p['faz']() if p['faz'] else corta(p['img'],**p['c'])
    if p['pos']:r=p['pos'](r)
    g=p['g']+(aponta(p['cabo'],p['ponta'],p['alvo']) if p['cabo'] else 0);r=gira(r,g,p['espelha'])
    if p['ton']:r=tom(r,**p['ton'])
    return grava(monta(r,**p['mont']),DEST,ide)
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'pecas.py'),encoding='utf-8').read())
if __name__=='__main__':
    for i in (sys.argv[1:] or P):
        print(i,flush=True,end=' ');t=roda(i);print('g %.0f KB, mini %.1f KB'%tuple(t))
