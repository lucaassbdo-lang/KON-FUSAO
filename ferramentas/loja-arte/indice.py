"""Escreve fonte/loja-artes.js a partir da lista de peças e das artes já geradas."""
import json,os
from recorta import P,DEST
import cv2,numpy as np
aqui=os.path.dirname(os.path.abspath(__file__));L=[]
for i in sorted(P,key=lambda k:({'arm':0,'ard':1,'fer':2,'per':3,'rem':4}[k[:3]],k)):
    p=P[i];r=cv2.imdecode(np.fromfile(f'{DEST}/g/{i}.webp',np.uint8),-1);j=lambda v:json.dumps(v,ensure_ascii=False).replace("'","\\'")
    q=lambda v:"'"+str(v).replace("\\","\\\\").replace("'","\\'")+"'"
    L.append(f" '{i}':{{origem:{q(p['img'])},nome:{q(p['nome'])},tipoArma:{q(p['tipo'])},nota:{q(p['nota'])},w:{r.shape[1]},h:{r.shape[0]}}}")
open(aqui+'/../../fonte/loja-artes.js','w',encoding='utf-8').write("/* Artes novas da loja (gerado por ferramentas/loja-arte/indice.py; não editar à mão).\n   id → miniatura assets/loja/<id>.webp (192 px) e detalhe assets/loja/g/<id>.webp (w x h). origem = imagem do pacote ou 'propria'. */\nconst LOJA_ARTES={\n"+',\n'.join(L)+"\n};\n");print(len(L))
