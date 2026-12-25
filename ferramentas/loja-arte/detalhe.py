"""Versão grande (g/, 640 px) dos itens antigos, com o mesmo enquadramento e acabamento da miniatura.
Uso: node gera.mjs CRUS itens 1280 && python3 detalhe.py CRUS"""
import sys,os,glob;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from recorte import *
D=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../assets/loja')
for a in sorted(glob.glob(sys.argv[1]+'/it-*.png')):
    i=os.path.basename(a)[3:-4]
    if not os.path.exists(f'{D}/{i}.webp'):print('sem miniatura, pulei',i);continue
    r=cv2.imread(a,cv2.IMREAD_UNCHANGED);b=r[...,:3].copy()
    r[...,:3]=cv2.addWeighted(cv2.bilateralFilter(b,9,38,7),.8,b,.2,0)  # mesma conta do pinta.py
    r=despre(cv2.resize(premul(r),(640,640),interpolation=cv2.INTER_AREA));r[r[...,3]<3]=0
    for q in range(84,49,-6):
        ok,buf=cv2.imencode('.webp',r,[cv2.IMWRITE_WEBP_QUALITY,q])
        if len(buf)<60*1024:break
    buf.tofile(f'{D}/g/{i}.webp');print(i,'%.0f KB'%(len(buf)/1024))
