"""Marionetes e ninken da criação guiada: desenho próprio, no traço da loja.
Uso: python3 ferramentas/equip-arte/bonecos.py   ->  assets/equip/<id>.webp (192) e assets/equip/g/<id>.webp (640)"""
import os,sys,math,io
import numpy as np
from PIL import Image
aqui=os.path.dirname(os.path.abspath(__file__));raiz=os.path.join(aqui,'..','..');sys.path.insert(0,os.path.join(aqui,'..','loja-arte'))
import desenhos as K
from desenhos import forma,risco,corda,circ,elip,ret,rot,kanji,ponto,D,T
W0='#c79a5f';W1='#a8713f';W2='#7b4a2c';AC='#cdd6da';FR='#6f7a82';VM='#b8281a'
def junta(x,y,r=17,c='#d0a243'):return forma(circ(x,y,r),c,[f'M{x-r} {y+3}H{x+r}V{y+r}H{x-r}Z'],e=7)+forma(circ(x,y,r*.32),T,e=2)
def osso(x0,y0,x1,y1,l0=34,l1=26,c=W0):
    a=math.atan2(y1-y0,x1-x0);s,k=math.sin(a),math.cos(a);p=lambda x,y,l:(x-s*l/2,y+k*l/2)
    A,B=p(x0,y0,l0),p(x1,y1,l1);C,E=p(x1,y1,-l1),p(x0,y0,-l0);M=((x0+x1)/2,(y0+y1)/2)
    f=lambda q:f'{q[0]:.0f} {q[1]:.0f}'
    return forma(f'M{f(A)}L{f(B)}L{f(C)}L{f(E)}Z',c,[f'M{f(A)}L{f(B)}L{x1:.0f} {y1:.0f}L{x0:.0f} {y0:.0f}Z'],e=8)+risco(f'M{M[0]+s*l0*.42:.0f} {M[1]-k*l0*.42:.0f}L{M[0]-s*l0*.42:.0f} {M[1]+k*l0*.42:.0f}',4,T,.6)
def fios(L):return ''.join(risco(f'M{x} -50Q{(x+a)/2+8} {b*.4:.0f} {a} {b}',3,'#5fb6d8',.75) for x,a,b in L)
def lamina(x0,y0,x1,y1,l=30):
    a=math.atan2(y1-y0,x1-x0);s,k=math.sin(a),math.cos(a);mx,my=x0+(x1-x0)*.72,y0+(y1-y0)*.72
    q=lambda x,y,t:f'{x-s*t:.0f} {y+k*t:.0f}'
    return forma(f'M{q(x0,y0,l/2)}L{q(mx,my,l/2)}L{x1} {y1}L{q(mx,my,-l/2)}L{q(x0,y0,-l/2)}Z',AC,[f'M{q(x0,y0,l/2)}L{q(mx,my,l/2)}L{x1} {y1}L{x0} {y0}Z'],e=8,so=.3)

def mar_corvo():
    capa=forma('M206 208Q300 168 394 208Q470 300 500 452L462 430L452 500L410 458L388 538L346 474L300 556L254 474L212 538L190 458L148 500L138 430L100 452Q130 300 206 208Z','#33303c',['M300 180Q470 260 500 452L462 430L452 500L410 458L388 538L346 474L300 556Z'],['M214 222Q250 200 290 194Q180 290 150 410Q160 300 214 222Z'],e=10,lu=.13)
    pen=''.join(risco(f'M{x} {y}L{x+d} {y+62}',5,'#5c5868') for x,y,d in ((180,340,-10),(232,370,-6),(300,390,0),(368,370,6),(420,340,10)))
    br=osso(196,250,96,330)+osso(96,330,70,430)+junta(196,250)+junta(96,330)+lamina(76,398,24,572)+osso(404,250,504,330)+osso(504,330,530,430)+junta(404,250)+junta(504,330)+lamina(524,398,576,572)
    tronco=forma('M250 236H350L338 398Q300 420 262 398Z',W0,['M304 236H350L338 398Q320 410 304 410Z'],e=8)+risco('M258 286H342M260 330H340',5)+forma(circ(300,308,15),VM,e=6)
    cab=forma('M222 128Q222 40 300 40Q378 40 378 128Q378 184 336 208H264Q222 184 222 128Z',W0,['M310 40Q378 44 378 128Q378 184 336 208H310Z'],['M240 116Q244 66 286 58Q254 84 254 128Z'],e=9)
    cara=forma('M246 118L290 132L282 152L250 140Z','#17131a',e=5)+forma('M354 118L310 132L318 152L350 140Z','#17131a',e=5)+forma(circ(272,138,5),'#f4c44c',e=0)+forma(circ(328,138,5),'#f4c44c',e=0)+forma('M282 150L318 150L300 226Z','#d0a243',['M300 150H318L300 226Z'],e=7)
    crina=forma('M222 122Q190 60 214 14L244 44L256 -6L286 34L312 -14L330 34L364 0L366 48L398 30Q404 80 378 122Q360 66 300 64Q240 66 222 122Z','#33303c',['M312 -14L330 34L364 0L366 48L398 30Q404 80 378 122Q360 72 312 64Z'],e=9)
    return fios([(230,96,320),(270,240,40),(330,360,40),(370,504,320)])+capa+pen+br+tronco+cab+crina+cara

def mar_muralha():
    per=''.join(osso(x,430,x+d,536,66,60,W1)+forma(ret(x+d-46,524,92,42,10),W2,[ret(x+d-46,546,92,22)],e=8) for x,d in ((232,-16),(368,16)))
    tr=forma('M150 196Q150 160 190 160H410Q450 160 450 196L436 420Q430 456 390 456H210Q170 456 164 420Z',W0,['M340 160H450L436 420Q430 456 390 456H340Z'],['M168 186Q176 176 200 176H330V190H176Z'],e=10)+''.join(risco(f'M160 {y}H440',5) for y in (250,340))+''.join(forma(ret(x,166,26,286,3),FR,[ret(x+14,166,12,286)],e=6) for x in (204,370))+''.join(forma(circ(x,y,6),'#d0a243',e=4) for x in (217,383) for y in (196,296,404))
    cab=forma('M232 70Q300 34 368 70V146Q368 172 340 172H260Q232 172 232 146Z',W1,['M312 44Q344 52 368 70V146Q368 172 340 172H312Z'],e=9)+forma(ret(246,96,108,26,4),'#17131a',e=6)+forma(circ(276,109,6),'#f4c44c',e=0)+forma(circ(324,109,6),'#f4c44c',e=0)+risco('M264 142H336M276 132V152M300 132V152M324 132V152',5)+forma('M216 76Q300 10 384 76L372 86Q300 48 228 86Z',FR,['M300 26Q350 40 384 76L372 86Q340 62 300 58Z'],e=8)
    bd=osso(444,206,520,300,56,48,W1)+junta(448,208,26)+forma('M474 300Q474 276 500 276H548Q574 276 574 304V378Q574 402 548 402H500Q474 402 474 378Z',FR,['M524 276H548Q574 276 574 304V378Q574 402 548 402H524Z'],['M486 296Q492 288 508 288H540V298H492Z'],e=10)+risco('M474 340H574M508 276V340M540 276V340',5)
    esc=osso(156,206,104,268,56,48,W1)+junta(152,208,26)+forma('M-6 200Q82 160 170 200V434Q170 498 82 548Q-6 498 -6 434Z',W2,['M82 176Q126 180 170 200V434Q170 498 82 548Z'],e=11)+risco('M38 188V520M126 188V520',5)+forma('M-6 288H170V326H-6Z',FR,['M82 288H170V326H82Z'],e=7)+forma(circ(82,307,46),'#efe0b8',['M82 261A46 46 0 0 1 82 353Z'],e=8)+kanji('守',82,328,58,VM)
    return fios([(200,150,200),(270,264,40),(330,336,40),(400,450,200)])+per+bd+tr+cab+esc

def mar_aranha():
    L=''
    for (a,b),(c,d),(e,f) in (((236,250),(120,150),(40,250)),((226,290),(92,270),(10,390)),((236,330),(120,390),(70,520)),((364,250),(480,150),(560,250)),((374,290),(508,270),(590,390)),((364,330),(480,390),(530,520))):
        L+=osso(a,b,c,d,24,20)+osso(c,d,e,f,20,12,W1)+junta(c,d,14)+lamina(e,f,e+(-10 if e<300 else 10),f+52,16)
    ab=forma('M210 380Q210 300 300 300Q390 300 390 380Q390 520 300 548Q210 520 210 380Z',W2,['M304 300Q390 304 390 380Q390 520 304 546Z'],['M228 370Q234 324 280 316Q246 344 246 400Z'],e=10)+forma('M246 392H354V470Q354 488 336 488H264Q246 488 246 470Z','#efe0b8',['M300 392H354V470Q354 488 336 488H300Z'],e=7)+''.join(risco(f'M{250+i*22} 394L{240+i*22+26} 486M{350-i*22} 394L{360-i*22-26} 486',3.5,W2,.9) for i in range(1,5))
    tr=forma('M232 226Q232 200 260 200H340Q368 200 368 226L356 330Q350 352 300 352Q250 352 244 330Z',W0,['M304 200H340Q368 200 368 226L356 330Q350 352 304 352Z'],e=9)+kanji('糸',300,304,66,VM)
    cab=forma('M218 130Q218 50 300 50Q382 50 382 130Q382 206 300 206Q218 206 218 130Z','#efe0b8',['M308 50Q382 54 382 130Q382 206 308 206Z'],['M236 118Q242 78 276 68Q250 92 250 126Z'],e=9)+''.join(forma(circ(x,y,r),VM,[f'M{x} {y-r}A{r} {r} 0 0 1 {x} {y+r}Z'],e=5) for x,y,r in ((266,130,17),(334,130,17),(240,96,9),(360,96,9),(286,88,9),(314,88,9)))+risco('M272 176Q300 164 328 176M282 170V190M300 168V190M318 170V190',5)
    co=forma('M250 60Q236 10 300 6Q364 10 350 60Q300 34 250 60Z','#17131a',e=8)+risco('M196 22L404 40',10)+risco('M196 22L404 40',4,VM)
    return fios([(160,120,140),(220,92,262),(270,250,60),(330,350,60),(380,508,262),(440,480,140)])+L+ab+tr+co+cab

def cao(pelo,claro,orelha,marca,olho='#2a1a10',porte=1.0):
    def f():
        if orelha=='pe':o=forma('M146 230Q120 90 168 30Q236 86 254 178Z',pelo,['M168 30Q236 86 254 178L214 190Q206 100 168 30Z'],e=10)+forma('M454 230Q480 90 432 30Q364 86 346 178Z',pelo,['M432 30Q480 90 454 230L420 214Q450 120 432 30Z'],e=10)+forma('M168 190Q156 116 176 74Q212 116 222 176Z',claro,e=5)+forma('M432 190Q444 116 424 74Q388 116 378 176Z',claro,e=5)
        elif orelha=='caida':o=''
        else:o=forma('M152 220Q104 150 126 76Q206 96 244 168Z',pelo,['M126 76Q206 96 244 168L200 190Q180 120 126 76Z'],e=10)+forma('M448 220Q496 150 474 76Q394 96 356 168Z',pelo,['M474 76Q496 150 448 220L410 200Q460 150 474 76Z'],e=10)
        b='M300 116Q440 116 466 246Q500 300 480 356Q486 420 420 452Q380 520 300 524Q220 520 180 452Q114 420 120 356Q100 300 134 246Q160 116 300 116Z'
        s=o+forma('M170 452Q300 610 430 452L470 560Q300 640 130 560Z',VM,['M300 540Q380 530 430 452L470 560Q400 596 300 598Z'],e=10)
        s+=forma(b,pelo,['M340 116Q440 126 466 246Q500 300 480 356Q486 420 420 452Q380 520 330 524Q440 420 420 300Q410 180 340 116Z'],['M176 230Q200 160 262 146Q208 184 196 252Z'],e=11)
        s+=forma('M300 270Q352 290 384 356Q408 420 372 462Q340 496 300 498Q260 496 228 462Q192 420 216 356Q248 290 300 270Z',claro,['M310 276Q352 290 384 356Q408 420 372 462Q340 496 310 498Q370 400 310 276Z'],e=7)
        for x in (216,384):s+=forma(elip(x,284,25,23),'#fff8e6',e=7)+forma(elip(x+(6 if x<300 else -6),287,13,15),olho,e=3)+forma(circ(x+(1 if x<300 else -11),281,4),'#fff',e=0)
        s+=risco('M184 246Q214 226 246 250M416 246Q386 226 354 250',10)
        s+=forma('M262 346Q300 328 338 346Q340 384 300 396Q260 384 262 346Z','#17131a',(),['M276 350Q296 340 318 348Q300 352 284 362Z'],e=6)+risco('M300 396V426M300 426Q270 456 236 436M300 426Q330 456 364 436',8)+forma('M252 442L264 470L274 444Z','#fff8e6',e=5)+forma('M348 442L336 470L326 444Z','#fff8e6',e=5)
        for x,d in ((158,1),(442,-1)):s+=forma(f'M{x} 316L{x+d*34} 330L{x+d*8} 392Z',marca,e=4)
        if orelha=='caida':s+=forma('M176 170Q90 150 84 280Q84 372 126 390Q170 330 190 236Z',W2,['M130 180Q150 280 126 390Q170 330 190 236L176 170Z'],e=10)+forma('M424 170Q510 150 516 280Q516 372 474 390Q430 330 410 236Z',W2,['M470 176Q510 200 516 280Q516 372 474 390Q486 280 470 176Z'],e=10)
        s+=forma(ret(238,528,124,42,8),FR,[ret(238,550,124,20)],[ret(248,534,104,7)],e=7)+risco('M286 549Q300 536 312 549Q304 560 296 552',4)
        return s
    return f
D.update({'mar-corvo':mar_corvo,'mar-muralha':mar_muralha,'mar-aranha':mar_aranha,'nin-corredor':cao('#8f979d','#e9e2d2','pe',VM,'#3a2a12'),'nin-guarda':cao('#6b4a33','#c99a63','curta',VM),'nin-farejador':cao('#d8a864','#f4e4c2','caida',VM)})
IDS=['mar-corvo','mar-muralha','mar-aranha','nin-corredor','nin-guarda','nin-farejador']
def exporta(i):
    r=K.desenha(i,1300);im=Image.fromarray(r[...,[2,1,0,3]]);im=im.crop(im.getbbox())
    for lado,pasta,q in ((640,'g',84),(192,'',82)):
        m=int(lado*.88);e=min(m/im.width,m/im.height);t=im.resize((round(im.width*e),round(im.height*e)),Image.LANCZOS)
        S=Image.new('RGBA',(lado,lado),(0,0,0,0));S.paste(t,((lado-t.width)//2,(lado-t.height)//2),t)
        p=os.path.join(raiz,'assets','equip',pasta,i+'.webp');S.save(p,'WEBP',quality=q,method=6,alpha_quality=90);print(i,lado,os.path.getsize(p)//1024,'KB')
if __name__=='__main__':
    for i in (sys.argv[1:] or IDS):exporta(i)
