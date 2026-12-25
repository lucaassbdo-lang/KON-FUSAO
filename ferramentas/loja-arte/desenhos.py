"""Artes próprias da loja (nada recortado de pacote pago): cada função devolve SVG 600x600, traço de nanquim e três tons."""
import subprocess,cv2,numpy as np,math
T='#160f14';_n=[0]
def rot(g,s,x=300,y=300):return f'<g transform="rotate({g} {x} {y})">{s}</g>'
def forma(d,cor,sombra=(),luz=(),e=8,extra='',so=.24,lu=.34):
    """forma pintada: cor lisa, sombra e luz presas dentro do contorno, nanquim por cima"""
    _n[0]+=1;i=f'c{_n[0]}'
    return (f'<clipPath id="{i}"><path d="{d}"/></clipPath><path d="{d}" fill="{cor}"/><g clip-path="url(#{i})">'+extra+''.join(f'<path d="{s}" fill="#1b0f1e" opacity="{so}"/>' for s in sombra)+''.join(f'<path d="{s}" fill="#fff6dc" opacity="{lu}"/>' for s in luz)+f'</g><path d="{d}" fill="none" stroke="{T}" stroke-width="{e}" stroke-linejoin="round" stroke-linecap="round"/>')
def risco(d,e=6,cor=T,op=1,extra=''):return f'<path d="{d}" fill="none" stroke="{cor}" stroke-width="{e}" stroke-linecap="round" stroke-linejoin="round" opacity="{op}" {extra}/>'
def corda(d,e,cor,borda=7):return risco(d,e+borda*2)+risco(d,e,cor)
def circ(x,y,r):return f'M{x-r} {y}a{r} {r} 0 1 0 {2*r} 0a{r} {r} 0 1 0 {-2*r} 0Z'
def elip(x,y,a,b):return f'M{x-a} {y}a{a} {b} 0 1 0 {2*a} 0a{a} {b} 0 1 0 {-2*a} 0Z'
def ret(x,y,w,h,r=0):
    r=min(r,w/2,h/2);return f'M{x+r} {y}H{x+w-r}Q{x+w} {y} {x+w} {y+r}V{y+h-r}Q{x+w} {y+h} {x+w-r} {y+h}H{x+r}Q{x} {y+h} {x} {y+h-r}V{y+r}Q{x} {y} {x+r} {y}Z'
def vazada(d,cor,*a,**k):return forma(d,cor,*a,**k).replace('<path d=','<path fill-rule="evenodd" clip-rule="evenodd" d=')
def bambu(x,y,w,h,nos=3):
    s=forma(ret(x,y,w,h,10),'#b7b35a',[ret(x,y+h*.6,w,h*.4)],[ret(x+12,y+7,w-24,5)],e=8)
    for i in range(1,nos+1):
        X=x+w*i/(nos+1);s+=forma(ret(X-6,y-4,12,h+8,5),'#cfca78',[ret(X-6,y+h*.6,12,h*.5)],e=5)
    return s
def cruz(x,y,t,cor='#c8321f'):
    a=t*.34;return forma(f'M{x-a} {y-t}H{x+a}V{y-a}H{x+t}V{y+a}H{x+a}V{y+t}H{x-a}V{y+a}H{x-t}V{y-a}H{x-a}Z',cor,e=6)
def kanji(t,x,y,s,cor=T,g=0):return f'<text x="{x}" y="{y}" font-family="Noto Serif CJK JP" font-weight="700" font-size="{s}" fill="{cor}" text-anchor="middle" transform="rotate({g} {x} {y})">{t}</text>'
D={}
def arte(f):D[f.__name__.replace('_','-')]=f;return f
def ponto(d,cor='#f3e6c4',e=4):return risco(d,e,cor,.85,'stroke-dasharray="13 11"')
def fivela(x,y,w=40,h=32):return forma(ret(x-w/2,y-h/2,w,h,5),'#d0a243',[ret(x-w/2,y+2,w,h)],e=6)+risco(f'M{x-w/2+10} {y}H{x+w/2-8}',5)

@arte
def rem_kit_pequeno():
    C='#a8623a';return (corda('M150 250C40 250 60 60 300 74C540 60 560 250 450 250',20,'#7b4326')
     +forma('M128 226Q124 200 150 200H450Q476 200 472 226L486 470Q488 506 450 508H150Q112 506 114 470Z',C,['M114 430Q300 480 490 420V520H100Z','M420 190H500V520H440Z'])
     +forma('M118 214Q120 184 152 184H448Q480 184 482 214L486 330Q400 380 300 380Q200 380 114 330Z','#c07a49',['M114 300Q300 372 486 300V390H110Z'],['M140 196H460V212H140Z'])
     +ponto('M136 320Q300 380 464 320')+forma(circ(300,284,62),'#f4ead2',['M238 300Q300 350 362 300V350H238Z'],e=7)+kanji('医',300,314,82,'#b8281a')+forma(ret(278,362,44,64,8),'#7b4326',e=7)+forma(circ(300,404,10),'#e0b04a',e=5))
@arte
def rem_kit_medio():
    V='#5f8a5a';return (forma('M150 150Q150 92 196 92H404Q450 92 450 150V206H150Z','#efe3c6',['M150 160H450V210H150Z'],['M190 104H410V118H190Z'])+forma(elip(172,150,30,56),'#fbf3dc',e=7)+risco('M172 122Q190 150 172 176Q160 150 172 138',5)
     +forma('M66 230Q66 192 104 192H496Q534 192 534 230L546 456Q546 504 500 504H100Q54 504 54 456Z',V,['M54 420Q300 470 546 410V510H54Z','M480 190H550V510H500Z'],['M90 204H500V220H90Z'])
     +risco('M62 300Q300 336 540 300',7)+ponto('M76 318Q300 354 526 318')+''.join(forma(ret(x,150,46,300,8),'#8a5a34',[ret(x+28,150,20,300)],e=7)+fivela(x+23,372,58,44) for x in (118,436))
     +forma(ret(232,250,136,136,14),'#f6ecd4',['M232 350H368V390H232Z'],e=7)+kanji('医',300,354,100,'#b8281a'))
@arte
def fer_mochila_campo():
    C='#c0793e';return (corda('M452 220C560 240 560 420 470 470',22,'#6d4a2c')
     +forma(ret(112,64,376,92,46),'#6f8a4e',['M112 118H488V160H112Z'],['M150 74H450V86H150Z'])+forma(elip(142,110,30,46),'#8ba765',e=7)+risco('M142 86Q160 110 142 132Q130 112 142 102',5)
     +forma('M136 190Q140 140 200 140H400Q460 140 464 190L482 480Q484 536 430 536H170Q116 536 118 480Z',C,['M118 470Q300 520 484 460V540H118Z','M424 140H490V540H444Z'])
     +forma('M128 176Q132 128 200 128H400Q468 128 472 176L478 280Q390 326 300 326Q210 326 122 280Z','#d68f50',['M120 250Q300 330 480 250V330H120Z'],['M170 140H430V154H170Z'])+ponto('M142 272Q300 334 458 272')
     +''.join(forma(ret(x,60,38,100,6),'#6d4a2c',e=7)+forma(ret(x,200,38,190,6),'#6d4a2c',[ret(x+22,200,20,190)],e=7)+fivela(x+19,340,50,38) for x in (180,382))
     +forma('M196 404H404L412 500Q412 514 396 514H204Q188 514 188 500Z','#b06a34',['M188 476H412V520H188Z'],e=7)+forma('M190 394H410V436Q300 466 190 436Z','#cf8748',['M190 424Q300 454 410 424V470H190Z'],e=7)+forma(circ(300,442,9),'#e0b04a',e=5))
@arte
def rem_frasco_antidoto():
    return rot(38,forma('M258 40H342V112H258Z','#b98247',['M312 40H350V112H312Z'],['M268 40H280V112H268Z'])+forma('M246 118H354V470Q354 548 300 548Q246 548 246 470Z','#d9efe6',e=9,extra='<path d="M240 236Q300 214 360 236V560H240Z" fill="#5fc04a"/><path d="M240 236Q300 214 360 236Q300 258 240 236Z" fill="#a8ea7c"/><circle cx="284" cy="330" r="11" fill="#c8f7a0"/><circle cx="318" cy="392" r="8" fill="#c8f7a0"/><circle cx="292" cy="446" r="13" fill="#c8f7a0"/>',sombra=['M326 110H360V560H318Z'],luz=['M260 140H274V460H260Z'])
     +forma(ret(228,100,144,34,14),'#c4ded6',['M228 120H372V140H228Z'],e=8)+forma('M250 290H350V400H250Z','#f3e3bd',['M326 290H350V400H326Z'],e=7)+kanji('解',300,368,66))
@arte
def rem_seringa():
    L='#cf9a3c'
    return rot(45,risco('M300 592V470',13)+risco('M300 590V474',6,'#e6c878')+forma('M272 436H328L314 486H286Z',L,['M304 436H330L316 486H304Z'],e=8)
     +forma(ret(280,20,40,190,6),'#c9b25e',['M304 20H324V210H304Z'],['M285 24H292V206H285Z'],e=8)+risco('M280 82H320M280 90H320M280 146H320M280 154H320',4)
     +forma('M250 190Q236 316 250 440H350Q364 316 350 190Z','#dff0ea',e=9,extra='<path d="M230 300H370V450H230Z" fill="#3aa79a"/><path d="M230 290H370V308H230Z" fill="#5b3a22"/><circle cx="284" cy="350" r="8" fill="#a6e6da"/><circle cx="312" cy="392" r="6" fill="#a6e6da"/>',sombra=['M330 180H372V450H326Q340 316 330 180Z'],luz=['M262 204H276Q264 316 274 428H262Q250 316 262 204Z'])
     +forma(ret(236,170,128,34,8),L,['M236 188H364V206H236Z'],['M246 176H350V182H246Z'],e=8)+forma(ret(240,420,120,28,8),L,['M240 436H360V450H240Z'],['M250 425H346V430H250Z'],e=8)+risco('M238 232H362M238 244H362',5,'#7b4326')
     +vazada(circ(300,0,40)+circ(300,0,19),L,[elip(300,26,44,18)],e=8))
@arte
def rem_bandagem():
    C='#f3e8cf';return (forma('M392 262Q470 330 524 440Q540 476 500 494L424 522Q396 470 330 430Z',C,['M330 400Q440 440 470 520L400 540Z'],e=8)+risco('M430 470L506 440',4,T,.5)
     +forma('M96 238V382Q96 470 250 470Q404 470 404 382V238Z',C,['M330 230H410V480H320Z','M96 400Q250 480 404 390V480H96Z'])+forma(elip(250,238,154,92),'#fffaf0',e=9)
     +risco('M250 238m-108 0a108 62 0 1 0 216 0a104 58 0 1 0 -196 6a84 44 0 1 0 160 -4a62 32 0 1 0 -116 2a40 20 0 1 0 74 -2',6)+forma(elip(250,238,24,12),'#8d7a5c',e=6)
     +''.join(risco(f'M{100+i*3} {290+i*38}Q250 {388+i*36} {400-i*3} {290+i*36}',4,T,.35) for i in range(3))+rot(-14,forma(ret(300,330,84,34,8),'#d9b37c',e=6),342,347))
@arte
def rem_soro():
    L='#cf9a3c'
    return (corda('M250 486C250 590 400 590 420 480C436 392 400 330 452 270C470 250 500 262 506 300',10,'#d9c79a',5)+rot(-14,forma('M496 296H524L516 330H504Z',L,e=6)+risco('M510 330V392',10)+risco('M510 330V390',4,'#e6c878'),510,300)
     +bambu(70,14,380,42)+corda('M250 40C200 70 150 90 136 170M250 40C300 70 350 90 364 170',8,'#b98a4a',5)
     +forma('M226 440V396Q104 358 104 246Q104 122 250 122Q396 122 396 246Q396 358 274 396V440Z','#dcefe6',e=9,extra='<path d="M90 226Q250 206 410 226V450H90Z" fill="#e9b24a"/><path d="M90 226Q250 206 410 226Q250 248 90 226Z" fill="#fbe0a0"/><circle cx="160" cy="300" r="8" fill="#fbe6a8"/><circle cx="342" cy="286" r="6" fill="#fbe6a8"/>',sombra=['M330 120Q380 250 270 400H410V120Z'],luz=['M134 250Q134 170 200 148Q160 190 156 262Z'],lu=.6)
     +corda('M112 200Q250 238 388 200',8,'#b98a4a',5)+corda('M250 40V214',8,'#b98a4a',5)+forma(circ(250,284,54),'#f7eed8',[elip(250,334,60,24)],e=7)+kanji('医',250,312,76,'#b8281a')
     +forma(ret(212,432,76,34,7),L,['M212 450H288V468H212Z'],['M220 437H280V442H220Z'],e=8)+forma('M228 464H272L262 496H238Z','#9a6538',['M250 464H274V498H250Z'],e=7))
@arte
def fer_cantil():
    return (corda('M170 210C60 60 540 60 430 210',24,'#8a5a34')+forma('M256 92H344V160H256Z','#97a5a8',['M316 92H350V160H316Z'],e=8)+forma(ret(244,58,112,50,12),'#4b5358',['M244 86H356V110H244Z'],['M256 66H340V74H256Z'],e=8)
     +forma(circ(300,350,196),'#6e8250',['M120 400Q300 560 500 380V560H100Z','M420 180Q520 340 420 520L520 520V180Z'],['M150 270Q200 180 300 172Q220 210 170 300Z'])+risco(circ(300,350,160),5,T,.55)+ponto(circ(300,350,176),'#dfe0ae')
     +forma('M104 330Q300 366 496 330L494 386Q300 424 106 386Z','#8a5a34',['M104 368Q300 404 496 368V430H104Z'],e=8)+fivela(300,378,80,62)+forma(circ(300,266,36),'#e9dcb6',e=6)+kanji('水',300,286,54))
@arte
def fer_lanterna():
    M='#3c4148';return (corda('M206 170C190 20 410 20 394 170',12,'#6a7178',6)+forma('M236 112H364L386 168H214Z',M,['M320 112H390V170H330Z'],['M244 120H300V130H240Z'])+forma(ret(186,164,228,30,8),'#565d66',['M186 182H414V200H186Z'],e=8)
     +forma('M206 194H394L414 440H186Z','#ffd668',e=9,extra=f'<path d="{elip(300,340,110,130)}" fill="#ffe9a0"/><path d="M300 236Q366 330 340 386Q326 420 300 420Q274 420 260 386Q246 330 300 236Z" fill="#f07a1e"/><path d="M300 300Q332 356 320 390Q312 410 300 410Q288 410 280 390Q270 360 300 300Z" fill="#fff4c4"/>',luz=['M222 200H240L228 436H208Z'])
     +risco('M246 196L232 438M354 196L368 438',9)+risco('M196 318H404',9)+forma('M176 436H424L440 500H160Z','#565d66',['M160 474H440V504H160Z'],e=9)+forma(ret(146,496,308,44,12),M,['M146 522H454V544H146Z'],['M160 502H420V510H160Z'])+forma(circ(434,462,20),'#c8321f',e=7))
@arte
def fer_corda():
    s='';C='#d2ab66'
    cam='M110 300C110 150 490 150 490 300C490 450 110 450 110 300Z'
    for i in (3,2,1,0):
        y=i*42-50;q=f'<g transform="translate(0 {y})">'+risco(cam,54)+risco(cam,38,C)+risco(cam,38,'#7b5326',.75,'stroke-dasharray="5 21"')+risco(cam,10,'#f2dba0',.4)+'</g>';s+=q
    ponta='M470 360C560 420 520 540 400 520';s+=risco(ponta,52)+risco(ponta,36,C)+risco(ponta,36,'#7b5326',.75,'stroke-dasharray="5 20"')+rot(8,forma(ret(368,494,46,54,8),'#c8321f',[ret(368,522,46,30)],e=7),391,520)
    fx='M262 366L268 492Q300 502 332 492L338 366Q300 376 262 366Z';return s+forma(fx,'#c8321f',['M310 360H345V505H312Z'],e=8)+risco('M266 410Q300 420 334 410M267 450Q300 460 333 450',5,T,.6)
@arte
def fer_mapa():
    P='#ecd9a8';return rot(-6,forma('M60 150L190 110L310 156L430 110L546 152V470L430 430L310 476L190 430L60 470Z',P,e=9,extra='<path d="M190 100L310 146V490L190 440Z" fill="#cdb37a"/><path d="M430 100L560 146V490L430 440Z" fill="#cdb37a"/><path d="M60 330Q140 300 196 350T330 360T450 390T560 360V500H60Z" fill="#7fb0ac" opacity=".75"/><path d="M60 330Q140 300 196 350T330 360T450 390T560 360" fill="none" stroke="#2e5d66" stroke-width="5"/><path d="M96 262L128 206L160 262ZM140 270L176 214L208 270ZM386 236L420 176L456 236ZM436 250L468 196L500 250Z" fill="#8a7a4c" stroke="#160f14" stroke-width="5" stroke-linejoin="round"/>')
     +risco('M190 112V430M310 156V474M430 112V430',5,T,.5)+risco('M110 410Q190 380 230 300T350 270T470 320',9,'#c8321f',1,'stroke-dasharray="20 17"')+risco('M450 302L496 346M496 302L450 346',14)+risco('M450 302L496 346M496 302L450 346',8,'#c8321f')+forma(circ(110,408,13),'#c8321f',e=5)+forma('M332 186L346 214L332 206L318 214Z','#c8321f',e=4))
@arte
def fer_bussola():
    s=''.join(risco(f'M{300+138*math.cos(a):.1f} {330+138*math.sin(a):.1f}L{300+(118 if i%4 else 104)*math.cos(a):.1f} {330+(118 if i%4 else 104)*math.sin(a):.1f}',5 if i%4 else 8) for i in range(16) if i not in (4,12) for a in [i*math.pi/8])
    return (forma(circ(300,74,42)+circ(300,74,20),'#d0a243',e=8,extra='').replace('<path d="'+circ(300,74,42)+circ(300,74,20)+'" fill="#d0a243"/>','<path fill-rule="evenodd" d="'+circ(300,74,42)+circ(300,74,20)+'" fill="#d0a243"/>')+forma(ret(272,106,56,44,8),'#b9822f',e=8)
     +forma(circ(300,330,210),'#d8aa4a',['M100 380Q300 600 500 380V560H90Z'],['M130 250Q180 150 300 138Q190 180 150 290Z'],e=10)+forma(circ(300,330,164),'#f5ead0',['M136 330A164 164 0 0 1 464 330A164 140 0 0 0 136 330Z'],e=8)+s
     +kanji('北',300,250,44)+kanji('南',300,444,38,'#6a5a48')+rot(38,forma('M300 196L332 330H268Z','#c8321f',['M300 196L332 330H300Z'],e=7)+forma('M300 464L332 330H268Z','#54636c',['M300 464L332 330H300Z'],e=7),300,330)+forma(circ(300,330,16),'#e0b04a',e=7))
@arte
def fer_picareta():
    return rot(45,forma('M272 110H328L322 560Q300 574 278 560Z','#a8713f',['M304 110H334V570H304Z'],['M282 200H290V520H282Z'])+risco('M288 250V330M312 380V450',4,T,.45)+forma('M274 440H326L324 540H276Z','#7a3f2a',['M304 440H330V540H304Z'],e=7)+risco('M275 466H325M275 492H325M276 518H324',5)
     +forma('M20 214Q110 78 250 70H350Q490 78 580 214Q470 142 350 146H250Q130 142 20 214Z','#7d8a92',['M20 214Q130 130 250 126H350Q470 130 580 214L580 230H20Z'],['M120 118Q190 84 260 82H340Q300 92 250 96Q180 100 120 130Z'])+forma(ret(252,54,96,108,10),'#565f68',['M306 54H350V164H306Z'],['M262 62H280V152H262Z'])+forma(circ(300,108,11),'#c3ced2',e=5))
@arte
def arm_lamina_sobrevivencia():
    d='M262 356V120Q266 60 330 14Q346 60 342 130V356Z'
    return rot(45,forma(d,'#aebcc2',['M262 356V120Q264 90 280 66V356Z'],['M322 40Q334 90 330 350H318Q322 120 314 60Z'])+forma('M262 340L246 326L262 312L246 298L262 284L246 270L262 256L246 242L262 228V340Z','#7f8d94',e=6)+risco('M286 330V150',6,T,.7)
     +forma(ret(220,350,164,34,12),'#4b525c',['M220 368H384V390H220Z'],['M232 356H350V362H232Z'],e=8)+forma('M260 384H344Q334 460 346 548Q302 572 258 548Q270 460 260 384Z','#59683f',['M312 384H350V560H316Z'],e=9)+''.join(risco(f'M264 {410+i*30}Q302 {424+i*30} 340 {410+i*30}',6) for i in range(5))+forma(circ(302,548,10),'#d8e0e2',e=5)+corda('M302 556Q340 600 376 560',7,'#c8321f',4))
@arte
def ard_colete_leve():
    A='#55688a';return (forma('M214 60Q300 120 386 60L470 96Q462 190 506 262L492 510Q300 560 108 510L94 262Q138 190 130 96Z',A,['M94 460Q300 520 506 450V570H94Z','M430 90L520 250V540H440Q470 300 430 90Z'],e=10)
     +forma('M214 60Q300 120 386 60L372 34Q300 70 228 34Z','#3b4a66',['M228 50Q300 90 372 50V90H228Z'],e=8)+''.join(risco(f'M{108-0*i} {250+i*62}Q300 {292+i*62} {492} {250+i*62}',5,T,.6) for i in range(5))+risco('M300 96V542',8)
     +''.join(forma(ret(x,y,96,92,8),'#46587a',[ret(x,y+66,96,30)],e=7)+forma(ret(x-5,y-8,106,34,8),'#6c80a4',e=7)+forma(circ(x+48,y+14,7),'#e0b04a',e=4) for x,y in ((160,380),(344,380),(344,214)))
     +forma('M150 110L212 82L236 178L168 206Z','#6c80a4',['M150 150L240 150V210H160Z'],e=7)+''.join(forma(ret(286,y,28,22,5),'#d0a243',e=5) for y in (170,270,350,470))+forma('M92 330H140V366H92ZM460 330H508V366H460Z','#8a5a34',e=7))
@arte
def ard_luvas():
    def l():
        d='M196 560L186 380Q150 330 118 296Q100 270 124 254Q146 244 172 274L196 298V176Q196 152 220 152Q240 152 242 176V130Q244 106 268 106Q290 106 292 130V150Q294 128 316 128Q338 128 340 152V178Q342 160 360 160Q380 160 380 184L384 330Q384 400 356 444L362 560Z'
        return forma(d,'#3a3f49',['M330 100H400V570H320Q350 400 330 100Z'],['M210 170H220V300H210Z'],e=10)+risco('M242 176V286M292 150V286M340 178V288',7)+''.join(rot(g,forma(elip(x,y,a,11),'#15131a',e=7),x,y) for x,y,a,g in ((219,158,22,0),(267,112,24,0),(316,134,23,0),(360,166,20,0),(146,268,28,-38)))+forma('M214 300H370L362 410Q290 432 222 410Z','#aab8be',['M214 370Q290 400 370 360V440H214Z'],['M226 310H350V322H226Z'],e=8)+''.join(forma(circ(x,y,7),'#5b656c',e=4) for x,y in ((234,322),(350,322),(240,394),(346,394)))+forma('M184 462H366V506H184Z','#c8321f',['M184 488H366V510H184Z'],e=8)
    a=l();b=re_id(l());return '<g transform="translate(-60 30) rotate(-13 300 300) scale(.84)">'+a+'</g><g transform="translate(596 116) rotate(11 0 300) scale(-.84 .84)">'+b+'</g>'
def re_id(s):return s
@arte
def ard_mascara_gas():
    C='#59636b';f=lambda x:forma(circ(x,424,78),'#8b979c',[f'M{x-80} 440Q{x} 520 {x+80} 440V510H{x-80}Z'],e=9)+forma(circ(x,424,50),'#474f56',e=7)+''.join(risco(f'M{x-34+abs(i)*7} {424+i*17}H{x+34-abs(i)*7}',6,'#aab6ba') for i in (-1,0,1))
    return (corda('M120 200C40 180 40 330 116 330M480 200C560 180 560 330 484 330',20,'#8a5a34')+forma('M300 56Q470 56 492 230Q500 340 430 420Q380 520 300 520Q220 520 170 420Q100 340 108 230Q130 56 300 56Z',C,['M100 300Q200 440 300 420Q400 440 500 300V530H100Z','M410 60H510V360H440Q470 200 410 60Z'],['M170 130Q220 76 300 72Q220 100 180 170Z'],e=10)
     +''.join(forma(circ(x,226,74),'#3a4147',e=9)+forma(circ(x,226,54),'#e9a63a',[f'M{x-54} 240Q{x} 290 {x+54} 240V290H{x-54}Z'],[f'M{x-36} 212Q{x-24} 184 {x+4} 182L{x-20} 232Z'],e=6,lu=.65) for x in (206,394))+risco('M300 80V170',6,T,.6)+f(166)+f(434)
     +forma('M246 350H354L366 470Q300 506 234 470Z','#737f86',['M234 440Q300 476 366 440V510H234Z'],e=8)+''.join(risco(f'M262 {384+i*24}H338',8) for i in range(4)))
@arte
def fer_sinalizador():
    return rot(40,'<path d="M300 18L322 86L388 50L352 112L420 134L350 152L372 206H228L250 152L180 134L248 112L212 50L278 86Z" fill="#ff8a2a" stroke="#160f14" stroke-width="8" stroke-linejoin="round"/><path d="M300 62L314 114L350 104L328 136L344 200H256L272 136L250 104L286 114Z" fill="#fff0b0"/>'
     +forma(ret(250,190,100,300,8),'#c8321f',['M318 180H352V500H318Z'],['M262 196H274V480H262Z'],e=9)+forma(ret(242,176,116,34,8),'#3d434b',e=8)+forma('M250 270H350V372H250Z','#f3e3bd',['M322 270H350V372H322Z'],e=7)+kanji('火',300,346,68)+forma(ret(240,470,120,64,10),'#e0b04a',['M240 508H360V540H240Z'],['M252 478H350V486H252Z'],e=8)+corda('M300 534Q262 566 300 586Q330 572 310 552',7,'#efe3c6',4))
# ---------- redesenhos fiéis de referência que não dava pra recortar ----------
@arte
def arm_kabutowari():
    ab='#c3cdd2';W='#a9774b'
    mach=(forma('M262 104L300 92L306 470H262Z','#6f7a82',['M286 90H310V480H286Z'],e=8)+forma('M262 122Q214 176 158 164Q110 150 74 92Q40 200 58 300Q74 392 128 452Q150 380 196 366Q236 360 262 392Z','#8f9ba3',['M150 164Q200 180 262 122V392Q236 360 196 366Q190 250 150 164Z'],e=9,so=.13)
      +forma('M74 92Q40 200 58 300Q74 392 128 452Q136 420 152 396Q108 340 98 262Q92 180 108 134Z',ab,luz=['M74 110Q52 200 68 300L82 296Q70 200 86 120Z'],e=7)+forma('M268 470H300L298 590Q283 600 270 590Z',W,['M286 470H304V600H286Z'],e=8)+''.join(risco(f'M269 {492+i*20}L299 {482+i*20}',5) for i in range(6)))
    mart=(forma('M330 160Q296 250 330 342Q420 376 510 342Q544 250 510 160Q420 126 330 160Z','#7b858d',['M440 120H560V370H450Q490 250 440 120Z'],['M344 176Q380 162 420 158V172Q380 176 350 190Z'],e=9)+forma('M317 214Q420 184 523 214Q530 250 523 290Q420 262 317 290Q310 250 317 214Z','#e0c795',['M450 190H530V300H460Z'],e=7)
      +''.join(risco(f'M{330+i*38} {208-min(i,5-i)*5}L{352+i*38} {272-min(i,5-i)*3}M{352+i*38} {272-min(i,5-i)*3}L{368+i*36} {206-min(i,5-i)*4}',4,T,.6) for i in range(5))+forma('M404 358H436L434 488Q420 496 406 488Z',W,['M424 358H440V496H424Z'],e=8)+''.join(risco(f'M405 {380+i*20}L435 {370+i*20}',5) for i in range(6)))
    cab=corda('M283 604C290 700 420 700 420 520',9,'#d8c08c',5)
    arg=forma(circ(283,612,20),'#aab6ba',e=7)+f'<path d="{circ(283,612,8)}" fill="{T}"/>'+forma(circ(420,508,20),'#aab6ba',e=7)+f'<path d="{circ(420,508,8)}" fill="{T}"/>'
    return f'<g transform="translate(16 -30) scale(.92)">{cab}{mach}{mart}{arg}</g>'
@arte
def arm_nuibari():
    # traço do rascunho original (I098), virado com a ponta pra cima
    fio='M686 285C620 256 560 246 520 256C470 280 460 320 470 350C484 388 508 400 518 410M536 422C556 440 574 476 573 496C570 520 552 530 540 532C500 512 470 500 444 508C420 520 420 550 423 574C420 660 370 700 300 728C250 746 220 752 196 754'
    s=risco(fio,11)+risco(fio,5,'#e8dcc0')
    for a in ('M32 822C60 750 150 720 196 754C190 800 120 830 32 822Z','M32 822C40 790 100 740 150 740C180 742 196 750 196 754C200 800 140 850 32 826Z','M32 822C80 760 130 746 192 758C180 800 120 822 32 822Z'):s+=risco(a,11)
    for a in ('M32 822C60 750 150 720 196 754C190 800 120 830 32 822Z','M32 822C40 790 100 740 150 740C180 742 196 750 196 754C200 800 140 850 32 826Z','M32 822C80 760 130 746 192 758C180 800 120 822 32 822Z'):s+=risco(a,5,'#e8dcc0')
    s+=forma('M20 785L432 474L446 490L250 624Z','#b9c6cc',['M20 785L440 484L450 494L250 630Z'],['M100 722L420 484L424 488L110 718Z'],e=7,so=.4)
    s+=forma('M432 474L676 298L688 312L446 490Z','#f0e6cf',['M440 484L684 306L690 316L448 494Z'],e=7)
    for i in range(12):
        x,y=444+i*20,474-i*14.4;s+=risco(f'M{x} {y-5}L{x+10} {y+7}',5)
    return f'<g transform="rotate(180 367 540) translate(0 -5)">'+s+forma(circ(696,298,17),'#8d999f',e=7)+f'<path d="{circ(696,298,6)}" fill="{T}"/></g>'
def _ninjato(parte):
    # medidas tiradas da foto I020 (776x1024)
    if parte=='bainha':
        s=forma('M335 247L381 249L300 896Q292 910 278 908Q258 906 259 896Z','#2c3040',['M362 246L384 249L300 912L282 908Z'],['M344 262L352 262L278 880L270 880Z'],e=7,lu=.2)
        return s+forma('M302 283L410 291L404 335L298 325Z','#b9c4d6',['M300 312L406 322L404 338L298 328Z'],['M306 288L400 295L399 301L305 294Z'],e=6)+risco('M321 285L317 326M382 289L378 332',5)+risco(circ(348,309,8),4)
    s=forma('M310 440L334 408L762 1014Q742 1014 720 992Q704 976 690 960L350 497Z','#d5dde2',['M334 408L762 1014L742 990L322 424Z'],['M322 448L700 962L692 956L316 446Z'],e=6,so=.3)
    s+=risco('M324 426L740 988',3,T,.45)+forma('M293 419L318 400L334 412L310 440Z','#8b8f96',e=6)+forma('M203 300L238 272L323 396L318 402L292 420L285 421Z','#efe2cc',['M238 272L323 396L306 410L226 282Z'],e=6)
    s+=risco('M217 321L238 314L256 298M238 346L254 300M236 346L270 318M250 364Q276 350 284 336M260 379Q290 362 298 350M272 398Q300 384 310 368',5)
    s+=forma('M24 44Q26 24 50 22Q60 24 66 34L238 272L203 300Z','#2c3040',['M50 22L238 272L224 284L40 34Z'],['M38 54L204 288L198 288L34 60Z'],e=7,lu=.2)
    return s+''.join(forma(f'M{x} {y-9}L{x+9} {y+2}L{x+2} {y+11}L{x-7} {y}Z','#6a6f94',e=3) for x,y in ((78,68),(94,92),(111,122),(132,152),(152,180),(173,208),(194,238),(214,268)))
@arte
def arm_ninjato_enfaixado():return _ninjato('espada')
@arte
def fer_bainha_ninjato():return _ninjato('bainha')
def _rab(x,y,s,k):
    G=['M0 0q8 -10 16 0t-4 18q-12 6 -6 14','M0 0h14q8 6 -2 14l-10 10','M2 0q-8 12 4 16t10 14','M0 6q10 -14 18 0q2 16 -14 22'];return f'<g transform="translate({x} {y}) scale({s})">'+risco(G[k%4],5)+'</g>'
def _selo(papel,borda,conteudo,g):
    d='M188 60L404 50L416 440Q414 520 352 534L196 546Z';return rot(g,forma(d,papel,['M188 470Q300 520 416 430V560H188Z','M380 40H420V560H372Z'],['M200 72H214L220 530H208Z'],e=9,so=.13)+risco('M210 84L382 76L392 436Q388 496 344 510L218 520Z',11,borda)+conteudo+forma('M416 440Q414 520 352 534Q372 486 416 440Z',papel,['M352 534Q380 480 416 440L416 540Z'],e=7))
@arte
def fer_selo_vermelho():
    r=''.join(risco(f'M{300+86*math.cos(a):.0f} {296+86*math.sin(a):.0f}L{300+(108+(i%2)*10)*math.cos(a):.0f} {296+(108+(i%2)*10)*math.sin(a):.0f}',8) for i in range(12) for a in [i*math.pi/6])
    return _selo('#c9443a','#160f14',''.join(risco(f'M{250+i*32} {108+abs(i-1.5)*8}L{262+i*24} 176M{262+i*24} 416L{250+i*32} {482-abs(i-1.5)*8}',8) for i in range(4))+risco(circ(300,296,74),9)+kanji('封',300,334,104)+r,-7)
@arte
def fer_selo_explosivo():
    return _selo('#f1e6cc','#b8352c',''.join(_rab(232+(i%5)*30,106+(i//5)*42,.95,i) for i in range(10))+kanji('爆',300,346,142)+''.join(_rab(234+(i%5)*29,386+(i//5)*46,.95,i+2) for i in range(10)),6)
@arte
def fer_selo_oliva():return _selo('#8b8845','#6c6a30',kanji('封',298,250,150)+risco('M300 300V440',10,T,.55)+risco('M270 330Q300 316 330 330M270 370Q300 356 330 370M270 410Q300 396 330 410',7,T,.5),-4)

@arte
def per_rolos_correia():
    O='#e07a35'
    def rolo(y):
        return rot(-3,forma(ret(96,y,424,112,20),'#f1ead8',[ret(96,y+78,424,40)],[ret(150,y+10,330,10)],e=9)+risco(f'M196 {y+18}L250 {y+66}L304 {y+18}L358 {y+66}L412 {y+18}',4,'#a79f90')+forma(ret(172,y+78,276,18,3),O,e=5)
          +forma(ret(110,y-4,64,120,14),O,[ret(110,y+76,64,44)],e=8)+forma(ret(446,y-4,64,120,14),O,[ret(446,y+76,64,44)],e=8)+forma(elip(100,y+56,30,56),'#e9dfc8',e=8)+forma(elip(98,y+56,17,34),'#3a3634',e=5),300,y+56)
    def tira(d):return risco(d,58)+risco(d,42,'#8f4a26')+risco(d,42,'#5f2d16',.35,'stroke-dasharray="4 22"')
    tras=tira('M196 120C226 200 226 250 196 330S226 450 196 500')+tira('M430 120C460 200 460 250 430 330S460 450 430 500')
    frente=tira('M320 34V150')+tira('M206 200C228 240 228 300 206 340')+tira('M426 190C448 230 448 290 426 330')+tira('M318 430V552')
    return tras+tira('M322 130C290 180 290 210 300 240')+tira('M300 330C290 380 300 400 318 440')+rolo(38)+rolo(236)+rolo(434)+frente

@arte
def fer_mochila_medica():
    # caixa de vendedor de remédio, de carregar nas costas
    M='#b4763f';g=''
    for y in (300,384):
        for x in (150,256,362):g+=forma(ret(x,y,90,68,5),'#cd9156',[ret(x,y+46,90,24)],[ret(x+6,y+6,78,6)],e=6)+forma(circ(x+45,y+38,8),'#e0b04a',e=4)
    return (corda('M462 190C560 220 560 440 466 480M138 190C40 220 40 440 134 480',24,'#6d3f28')+forma('M196 78Q200 22 300 20Q400 22 404 78Z','#4f7f6e',['M196 60H410V82H196Z'],e=8)+forma('M284 34Q250 0 230 14Q236 38 284 40ZM316 34Q350 0 370 14Q364 38 316 40Z','#6a9c88',e=7)+forma(circ(300,40,16),'#6a9c88',e=6)
     +forma(ret(128,96,344,440,12),M,['M430 96H476V540H430Z','M128 500H472V540H128Z'],['M140 130H146V500H140Z'],e=10)+forma('M96 74H504L484 124H116Z','#8a5430',['M104 102H496L484 126H116Z'],['M112 82H480V88H112Z'],e=9)
     +forma(ret(152,144,296,138,8),'#f1e3c0',[ret(152,252,296,34)],e=7)+forma(circ(300,212,56),'#fbf5e4',e=6)+kanji('医',300,242,82,'#b8281a')+risco('M178 180V244M200 180V244M400 180V244M422 180V244',6,'#4f7f6e')+g
     +forma('M152 470H448V508H152Z','#8a5430',e=6)+''.join(forma(p,'#d0a243',e=5) for p in ('M124 300H140V340H124Z','M460 300H476V340H460Z')))
@arte
def rem_pilulas_ervas():
    P='#6f9a52';bola=lambda x,y,r:forma(circ(x,y,r),P,[elip(x,y+r*.75,r,r*.6)],[circ(x-r*.35,y-r*.35,r*.25)],e=7)
    return (forma('M170 214Q86 260 92 380Q98 500 180 524H380Q462 500 468 380Q474 260 390 214Z','#4c7480',['M92 420Q280 500 468 420V540H92Z','M400 210H480V530H390Q450 380 400 210Z'],['M126 360Q124 280 176 244Q150 300 150 380Z'],e=10)
     +risco('M100 330Q280 372 460 330',7,'#d9e2d2',.8)+forma('M176 226L130 252Q150 160 190 128Q280 70 370 128Q410 160 430 252L384 226Q280 262 176 226Z','#c8513a',['M300 100Q420 120 430 252L384 226Q340 240 300 242Z'],['M196 146Q240 112 290 110Q230 130 204 170Z'],e=9)
     +risco('M212 140L200 200M280 112V210M348 140L360 200',5,T,.45)+corda('M166 210Q280 258 394 210',11,'#e0c58a',5)+corda('M356 226Q400 270 380 306M356 226Q340 280 354 312',7,'#e0c58a',4)
     +forma(ret(214,318,132,140,8),'#f4e8c8',[ret(214,426,132,34)],e=7)+kanji('薬',280,424,100,'#2f5a2c')+bola(470,502,38)+bola(400,530,34)+bola(536,538,32)
     +forma('M448 440Q470 380 540 384Q536 440 462 452Z','#8cc06a',['M470 440Q500 420 540 384Q536 440 462 452Z'],e=6)+risco('M452 448Q490 420 522 398',4))
def _antidoto(cor,claro,kj,corpo,selo):
    F={'bola':'M262 190V150H338V190Q470 226 470 360Q470 510 300 510Q130 510 130 360Q130 226 262 190Z','gota':'M262 200V150H338V200Q360 280 430 380Q474 512 300 516Q126 512 170 380Q240 280 262 200Z','quadro':'M262 196V150H338V196H410Q444 198 444 232V474Q444 512 406 512H194Q156 512 156 474V232Q156 198 190 196Z','cabaca':'M262 176V150H338V176Q404 200 390 262Q384 290 372 300Q466 336 456 424Q446 516 300 516Q154 516 144 424Q134 336 228 300Q216 290 210 262Q196 200 262 176Z','tubo':'M256 176V150H344V176Q392 190 392 236V440Q392 516 300 516Q208 516 208 440V236Q208 190 256 176Z'}[corpo]
    y=404 if corpo in('cabaca','gota') else 372
    return (forma(F,'#dfeeea',e=10,extra=f'<path d="M100 262Q300 240 500 262V540H100Z" fill="{cor}"/><path d="M100 262Q300 240 500 262Q300 284 100 262Z" fill="{claro}"/><circle cx="238" cy="312" r="9" fill="{claro}"/><circle cx="366" cy="330" r="7" fill="{claro}"/><circle cx="352" cy="470" r="9" fill="{claro}"/>',sombra=['M372 150Q440 340 340 530H500V150Z','M120 484Q300 530 480 484V540H120Z'],luz=['M222 236H238Q226 340 236 470H222Q208 350 222 236Z'],lu=.5)
     +forma('M250 78H350L342 150H258Z','#b98247',['M306 78H352V152H306Z'],e=8)+forma('M238 96Q236 50 300 48Q364 50 362 96Q366 120 350 124Q340 104 326 122Q312 144 298 120Q282 102 270 124Q246 130 238 96Z',selo,['M310 48H366V126H310Z'],['M254 74Q270 58 296 58Q270 70 262 92Z'],e=8)
     +corda('M256 158Q300 176 344 158',9,'#d8c08c',5)+forma(circ(300,y,58),'#f7ecd0',[elip(300,y+52,62,24)],e=7)+kanji(kj,300,y+29,80))
@arte
def rem_antidoto_verde():return _antidoto('#4fa845','#a9e07e','草','bola','#3c6e36')
@arte
def rem_antidoto_vermelho():return _antidoto('#cf3b2c','#f49a7c','蛇','gota','#8c1f18')
@arte
def rem_antidoto_azul():return _antidoto('#2f7fc4','#93cdf0','海','quadro','#234f86')
@arte
def rem_antidoto_roxo():return _antidoto('#7f4bb0','#c7a0e6','虫','cabaca','#4e2c74')
@arte
def rem_antidoto_amarelo():return _antidoto('#e3b22c','#fbe79a','菌','tubo','#a8741a')
@arte
def fer_pederneira():
    f=lambda x,y,s,g:f'<g transform="translate({x} {y}) rotate({g}) scale({s})"><path d="M0 -44L11 -11L44 0L11 11L0 44L-11 11L-44 0L-11 -11Z" fill="#ffd668" stroke="{T}" stroke-width="7" stroke-linejoin="round"/><path d="M0 -20L6 -6L20 0L6 6L0 20L-6 6L-20 0L-6 -6Z" fill="#fff6d0"/></g>'
    return (corda('M150 180C60 140 40 300 110 330',12,'#8a5a34')+rot(-24,vazada(ret(110,120,330,112,52)+ret(168,158,214,40,18),'#8d9aa2',[ret(110,190,330,50)],[ret(150,130,250,8)],e=10)+''.join(risco(f'M{190+i*28} 226L{200+i*28} 208',5) for i in range(7)),275,176)
     +forma('M210 420L262 330L360 306L470 350L520 440L480 526L350 556L244 520Z','#4a4854',['M244 520L300 430L470 460L520 440L480 526L350 556Z'],['M262 330L360 306L330 370L286 392Z'],e=10)+risco('M286 392L330 370L360 306M330 370L470 460M300 430L286 392L210 420M330 370L300 430L350 556',5,T,.55)
     +f(446,262,1.25,10)+f(530,196,.8,30)+f(540,312,.6,0)+f(470,150,.55,20))
@arte
def fer_pa_dobravel():
    lam='M222 210V88Q226 4 300 -28Q374 4 378 88V210Q340 236 300 236Q260 236 222 210Z'
    return rot(45,forma(ret(280,250,40,236,8),'#a8713f',[ret(304,250,20,236)],[ret(286,262,6,210)],e=9)+forma(ret(270,330,60,30,6),'#cf9a3c',[ret(270,346,60,16)],e=7)
     +vazada('M300 470Q214 480 222 574Q226 596 250 596H350Q374 596 378 574Q386 480 300 470Z'+'M300 512Q262 518 262 558H338Q338 518 300 512Z','#8a5430',['M306 470H390V600H306Z'],e=9)
     +rot(-26,forma(lam,'#8a979e',['M310 -28H384V240H310Z'],['M240 90Q244 30 286 0Q258 44 256 190H240Z'],e=10)+risco('M300 30V200',7,T,.55)+forma(ret(276,190,48,86,8),'#565f68',[ret(304,190,22,86)],e=8),300,262)+forma(circ(300,264,30),'#cf9a3c',[elip(300,286,32,14)],e=8)+risco('M284 264H316',7))
@arte
def ard_botas_viagem():
    def b():
        return (forma('M190 70Q260 90 340 70L334 330Q352 372 424 388Q512 408 516 470H184Q200 330 190 70Z','#8a5430',['M184 430Q340 400 516 450V480H184Z','M300 70H344V330Q320 380 290 380Z'],['M206 96H220V400H206Z'],e=10)+forma('M176 462H522V500Q522 512 508 512H300L292 498H262L256 512H190Q176 512 176 498Z','#3d2a22',e=9)
         +forma('M184 60Q262 86 346 60V120Q262 144 184 120Z','#d8bf8c',['M184 98Q262 122 346 98V126Q262 146 184 124Z'],e=8)+''.join(forma(f'M194 {y}Q262 {y+22} 337 {y}V{y+34}Q262 {y+56} 196 {y+34}Z','#efe3c6',[f'M194 {y+20}Q262 {y+42} 337 {y+20}V{y+36}Q262 {y+58} 196 {y+36}Z'],e=6) for y in (170,214,258))
         +forma('M212 372Q290 392 352 366L372 384Q300 424 210 404Z','#6d3f28',e=7)+fivela(280,396,42,36)+ponto('M420 402Q470 414 492 440'))
    return '<g transform="translate(96 -34) scale(.92)">'+b()+'</g><g transform="translate(-78 46) scale(.96)">'+b()+'</g>'
@arte
def fer_luneta():
    L='#cf9a3c'
    return rot(45,forma(ret(264,420,72,130,6),L,[ret(306,420,34,130)],[ret(272,424,7,120)],e=9)+forma(ret(252,540,96,40,10),'#3c4148',[ret(306,540,46,40)],e=8)+forma(ret(246,250,108,180,6),'#b9822f',[ret(312,250,46,180)],[ret(256,256,9,166)],e=9)+forma(ret(236,412,128,28,8),L,[ret(312,412,56,28)],e=8)
     +forma(ret(222,40,156,220,8),'#7b4326',[ret(318,40,64,220)],[ret(234,50,10,200)],e=10)+ponto('M240 78H360M240 222H360')+forma(ret(210,240,180,32,9),L,[ret(318,240,76,32)],e=8)+forma(ret(204,10,192,48,10),L,[ret(318,10,80,48)],e=9)+forma(elip(300,12,94,34),'#8a6420',e=8)+forma(elip(300,12,70,23),'#a8dcea',[elip(320,22,60,14)],['M250 8Q270 -6 300 -6L276 24Q256 20 250 8Z'],e=6,lu=.7)
     +corda('M378 256C450 300 440 420 350 430',10,'#c8321f',5))
@arte
def fer_panela_campo():
    v=lambda x:risco(f'M{x} 150C{x-34} 110 {x+34} 80 {x} 34',13,'#efe6d2',.85)
    return (v(232)+v(300)+rot(28,forma(ret(384,30,28,240,10),'#a8713f',[ret(400,30,14,240)],e=8),398,250)+forma(elip(300,240,196,52),'#59636b',e=10)+forma(elip(300,246,166,36),'#c9853c',[],[elip(262,238,70,12)],e=7)
     +forma(circ(214,250,15),'#f3e3bd',e=5)+forma(elip(286,262,30,11),'#6f9a52',e=5)+forma('M330 236L366 246L336 262Z','#e0502e',e=5)
     +forma('M104 244Q300 324 496 244L478 440Q466 528 380 534H220Q134 528 122 440Z','#4b545c',['M116 420Q300 480 484 420V540H116Z','M420 250H500V540H400Q450 400 420 250Z'],['M132 290L144 430H158L148 296Z'],e=10)+risco('M112 312Q300 384 488 312',6,T,.6)
     +''.join(forma(circ(x,300,17),'#cf9a3c',e=7) for x in (112,488))+corda('M112 300C60 460 100 596 300 596C500 596 540 460 488 300',9,'#8d9aa2',6))
@arte
def ard_capa_palha():
    rg=np.random.default_rng(3);C=['#c79a45','#d6ad58','#e2bf70']
    def saia(x0,x1,y,X0,X1,Y,cor):
        n=22;p=f'M{x0} {y}Q300 {y+26} {x1} {y}L{X1} {Y}'
        for i in range(n+1):
            t=i/n;x=X1+(X0-X1)*t;b=Y+34*math.sin(math.pi*t);p+=f'L{x:.0f} {b-22+rg.integers(-6,6):.0f}'+(f'L{x+(X0-X1)/n/2:.0f} {b+24+rg.integers(-10,14):.0f}' if i<n else '')
        s=''.join(f'<path d="M{x0+(x1-x0)*t:.0f} {y}L{X0+(X1-X0)*t:.0f} {Y+30}" stroke="{c}" stroke-width="{w}" opacity=".55"/>' for t in np.linspace(.02,.98,30) for c,w in [(('#7b5326',4) if rg.random()<.55 else ('#f6dc98',5))])
        return forma(p+'Z',cor,[f'M{x1-50} {y}L{X1-90} {Y+60}H{X1+10}L{x1+10} {y}Z'],e=9,extra=s)
    return (saia(150,450,330,70,530,520,C[0])+saia(160,440,190,84,516,370,C[1])+saia(212,388,74,110,490,220,C[2])+forma('M206 62Q300 112 394 62L400 100Q300 150 200 100Z','#8a5430',['M200 84Q300 134 400 84V104Q300 152 200 104Z'],e=8)
     +corda('M286 122C250 170 262 220 240 262M314 122C346 170 330 230 352 270',9,'#c8321f',5)+forma(circ(300,122,18),'#c8321f',e=6))
@arte
def arm_soqueira():
    A='#97a5ac';aneis=[(142,214),(246,184),(354,184),(458,214)];furo=''.join(elip(x,y,34,40) for x,y in aneis)
    d='M142 142Q172 142 194 156Q214 112 246 112Q280 112 300 140Q320 112 354 112Q386 112 406 156Q428 142 458 142Q530 146 530 220Q530 282 482 304Q470 410 400 438Q300 466 200 438Q130 410 118 304Q70 282 70 220Q70 146 142 142Z'
    palma='M196 318Q300 286 404 318Q396 376 372 386Q300 404 228 386Q204 376 196 318Z'
    esp=''.join(forma(f'M{x-28} {y}L{x+dx} {y-86}L{x+28} {y}Z','#c9d4d8',[f'M{x} {y}L{x+dx} {y-86}L{x+28} {y}Z'],e=8) for x,y,dx in ((136,154,-14),(246,122,-4),(354,122,4),(464,154,14)))
    return rot(-10,esp+vazada(d+furo+palma,A,['M70 250Q300 330 530 250V470H70Z'],['M92 200Q100 162 142 158Q116 180 108 220Z','M214 160Q226 130 250 128Q232 144 226 166Z'],e=10)+forma('M164 388Q300 446 436 388L420 440Q300 480 180 440Z','#7b4326',['M172 420Q300 466 428 420L420 446Q300 486 180 446Z'],e=8)+''.join(risco(f'M{210+i*36} {414+7*math.sin(math.pi*i/5):.0f}L{196+i*36} {446+9*math.sin(math.pi*i/5):.0f}',5) for i in range(6)),300,300)
@arte
def arm_machadinha():
    return rot(45,forma('M276 30Q300 18 324 30L318 300Q336 460 330 560Q302 580 272 562Q284 440 280 300Z','#a8713f',['M304 24H330V576H304Z'],['M286 200H293V420H286Z'],e=9)
     +forma('M340 64Q356 60 362 76V156Q356 170 340 168L262 172Q200 184 168 250Q104 176 116 26Q128 8 146 20Q200 66 262 62Z','#7d8a92',['M116 120Q230 130 362 116V172H262Q200 184 168 250Q110 180 116 120Z'],['M190 72Q230 84 330 76V84Q230 96 180 84Z'],e=10)+forma('M116 26Q128 8 146 20Q128 130 180 228L168 250Q104 176 116 26Z','#d3dde0',e=7)
     +forma(circ(300,116,12),'#cf9a3c',e=5)+forma('M278 400H328L332 520H274Z','#c8321f',['M306 400H334V524H306Z'],e=8)+''.join(risco(f'M277 {424+i*24}L330 {412+i*24}',5) for i in range(5))+corda('M300 556Q352 592 384 548',8,'#e0c58a',4))
@arte
def per_armazenamento():
    def cil(y):return forma(ret(70,y+14,460,44,10),'#7b4326',[ret(70,y+38,460,22)],e=8)+forma(ret(122,y,356,72,14),'#4c6a86',[ret(122,y+44,356,30)],[ret(136,y+9,328,7)],e=9)+''.join(forma(ret(x,y+6,26,60,7),'#cf9a3c',[ret(x,y+42,26,26)],e=7) for x in (66,508))
    s=''.join(risco(f'M{300+128*math.cos(a):.0f} {300+128*math.sin(a):.0f}L{300+(150)*math.cos(a):.0f} {300+150*math.sin(a):.0f}',7,'#b8281a') for i in range(16) for a in [i*math.pi/8+.2])
    return rot(-8,forma('M146 80H454V520H146Z','#f1e4c0',['M146 80H454V124H146Z','M424 80H456V520H424Z'],e=9)+risco(circ(300,300,122),9,'#b8281a')+risco(circ(300,300,88),6,'#b8281a')+s+kanji('蔵',300,344,126)+''.join(_rab(x,y,.9,i) for i,(x,y) in enumerate([(168,140),(168,186),(420,140),(420,186),(168,412),(168,456),(420,412),(420,456)]))+cil(18)+cil(510))

def _pistola(cor,claro,kj):
    # coronha, corpo laqueado, tambor de selos e cano de boca larga; desenho próprio
    L='#cf9a3c'
    return (forma('M150 300L92 470Q88 500 116 508L176 520Q200 522 206 498L250 330Z','#5a3524',['M168 330L118 520H210L262 330Z'],['M150 316L112 440L124 444L168 318Z'],e=9)
     +risco('M136 380L204 398M124 416L194 434M112 452L184 470',6)+forma(circ(140,500,17),L,e=6)
     +vazada('M226 330H318Q330 410 262 410Q226 400 226 330ZM246 342Q246 386 264 390Q300 388 298 342Z',L,e=7)+risco('M272 342Q262 362 272 380',8)
     +forma('M128 214Q132 188 168 188H350V330H176Q132 326 124 290Z',cor,['M124 286Q240 306 350 290V340H124Z'],['M160 200H340V212H156Z'],e=9)
     +forma('M350 204H548L566 190V320L548 306H350Z','#3b3f4c',['M350 268H566V320H350Z'],['M356 214H540V224H356Z'],e=9)
     +forma(ret(540,182,26,146,7),L,['M540 264H566V328H540Z'],e=7)+''.join(forma(ret(x,198,18,116,5),L,[ret(x,264,18,50)],e=6) for x in (392,470))
     +forma('M160 188L140 146L176 150L200 188Z',L,['M170 170L200 188H160Z'],e=7)
     +forma(circ(268,258,60),claro,['M206 270Q268 306 330 270V322H206Z'],e=9)+forma(circ(268,258,42),'#f4e7c8',e=6)+kanji(kj,268,281,62,'#b8281a')
     +''.join(forma(circ(268+51*math.cos(a),258+51*math.sin(a),6),T,e=2) for a in [i*math.pi/3+.5 for i in range(6)])
     +risco('M584 234Q600 255 584 276',7,'#5fc7ee')+risco('M600 214Q626 255 600 296',6,'#5fc7ee',.7))
@arte
def arm_pistola_chakra():return rot(-24,_pistola('#8f2f22','#c9553a','気'),320,320)
@arte
def arm_pistolas_gemeas():
    return ('<g transform="translate(18 -46) scale(.84)">'+rot(-34,_pistola('#4d5361','#8b93a4','陰'),320,320)+'</g><g transform="translate(34 118) scale(.84)">'+rot(-14,_pistola('#8f2f22','#c9553a','陽'),320,320)+'</g>')

QUADRO={'arm-nuibari':'-20 200 780 680','arm-ninjato-enfaixado':'0 0 790 1040','fer-bainha-ninjato':'230 230 200 700'}
def desenha(ide,W=1300):
    vb=QUADRO.get(ide,'-60 -60 720 720');s=f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{vb}">{D[ide]()}</svg>'
    b=subprocess.run(['rsvg-convert','-w',str(W)],input=s.encode(),capture_output=True,check=True).stdout
    r=cv2.imdecode(np.frombuffer(b,np.uint8),cv2.IMREAD_UNCHANGED)
    # grão de guache, igual ao resto da estante
    h,w=r.shape[:2];g=np.random.default_rng(7).normal(0,1,(h//24+2,w//24+2)).astype(np.float32);g=cv2.resize(g,(w,h),interpolation=cv2.INTER_CUBIC);f=r[...,:3].astype(np.float32);r[...,:3]=np.clip(f*(1+g[...,None]*.022),0,255);return r
