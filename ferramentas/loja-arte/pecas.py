def sem_vermelho(im):
    """tira os respingos vermelhos que vieram na referência"""
    f=im.astype(int);m=((f[...,2]-f[...,1]>22)&(f[...,2]-f[...,0]>16)).astype(np.uint8);m[760:]=0;m[:,:85]*=(np.arange(m.shape[0])<232)[:,None].astype(np.uint8);return cv2.inpaint(im,cv2.dilate(m,np.ones((5,5))),4,cv2.INPAINT_TELEA)
# ---------- folha I001: três adagas ----------
peca('arm-adaga-garra-lunar','I001','Garra Lunar','adaga','lâmina dupla azulada com gancho, joia no punho',pecas=[(396,142)],cabo=(721,270),ponta=(6,14))
peca('arm-adaga-labareda','I001','Adaga Labareda','adaga','lâmina rubra de dentes de chama, argola no pomo',pecas=[(417,498)],cabo=(711,731),ponta=(10,325))
peca('arm-adaga-escama','I001','Adaga de Escama','adaga','lâmina de escama negra com guarda em garra de cobre',pecas=[(335,985)],cabo=(711,1225),ponta=(18,762))
peca('arm-cutelo-sangria','I004','Cutelo Sangria','espadao','espadão curvo de dorso negro e cabo enfaixado',caixa=(3,3,297,397),cabo=(263,22),ponta=(50,368),come=1.5,faixa=2.5,poli=[[(259.5,20.5),(266,23),(229,89),(221,86)],[(221,85),(228,88),(223,95),(223,102),(233,109.5),(255.5,118.5)]+curva([(255.5,118.5),(222,170),(182,232),(140,290),(100,327),(66,354),(50,367.5)],10,False)+[(50,367.5),(66,342),(120,252),(180,152)]],limpa=2,ton=dict(sobe=.1,gama=.8,sat=.08))
peca('arm-laminas-vazadas','I019','Lâminas Vazadas','laminas','par de facões com furos no lugar do cabo, fio em degraus',pecas='tudo',furo_auto=100,g=180,tol=26,ton=dict(gama=.85))
peca('arm-hiramekarei','I021','Hiramekarei','espadao','a espada-linguado da Névoa, dois punhos',pecas=[(300,380)],furos=[(457,134),(598,257)],cabo=(110,709),ponta=(638,55),tol=120,come=1.4)
peca('arm-samehada','I026','Samehada','espadao','pele de tubarão enfaixada, com as escamas de fora',caixa=(0,30,720,742),pecas='tudo',fora=[[(0,0),(190,0),(190,112),(0,112)]],min_area=6,cabo=(696,71),ponta=(63,661))
peca('fer-saque','I033','Garrafa de Saquê','bebida','garrafa de cerâmica com o kanji de saquê',tol=26,come=.4,suave=.9,so=curva([(140,14),(154,13),(169,24),(166,40),(158,54),(159,72),(163,97),(158,124),(146,150),(128,178),(112,200),(98,206),(74,203),(54,188),(55,172),(64,130),(76,90),(95,71),(121,66),(133,55),(141,42),(134,28)],8))
peca('arm-shibuki','I042','Shibuki','espadao','a lâmina explosiva da Névoa, forrada de selos',cabo=(16,10),ponta=(300,300),tol=45,come=1)
peca('arm-tanto-jade','I050','Tantō de Jade','tanto','lâmina reta de um fio, cabo verde com losangos',cabo=(299,1178),ponta=(299,14),tol=14,come=1.6)
peca('arm-kiba','I072','Kiba','laminas','as presas do trovão, par cruzado com ganchos',caixa=(0,30,720,740),pecas=[(200,420),(520,420),(100,680)],tol=14,g=0)
peca('arm-adaga-corvo','I076','Adaga Corvo','adaga','lâmina negra curva de fio branco, cabo enfaixado',cabo=(135,118),ponta=(364,1303),tol=50)
peca('arm-tanto-cedro','I084','Tantō de Cedro','tanto','tantō guardado em bainha de cedro',cabo=(367,58),ponta=(367,979),tol=90,come=1)
peca('arm-katana-lua-negra','I088','Katana Lua Negra','katana','lâmina toda negra com dentes no dorso e guarda em gancho',pecas=[(500,330)],furo_auto=8,cabo=(682,85),ponta=(79,747),tol=70,ton=dict(gama=.62,sobe=.07))
peca('arm-katanas-gemeas','I117','Katanas Gêmeas','katana','par de lâminas negras de fio rubro, guarda dourada',furo_auto=12,tapa=[[(560,195),(625,195),(612,280),(538,268)],[(680,195),(752,220),(725,290),(655,270)]],cabo=(770,40),ponta=(80,1430),tol=22)
peca('arm-katana-violeta','I118','Katana Violeta','katana','lâmina carmesim de guarda espinhada, sem a aura',caixa=(0,930,955,1110),pecas=[(400,985)],cabo=(950,990),ponta=(5,975),tol=100,come=1,suave=.9,ton=dict(gama=.85))
peca('arm-sabre-nuvem','I119','Sabre da Nuvem','sabre','lâmina reta de guarda em espiral de pedra',caixa=(66,20,252,610),pecas=[(200,400)],cabo=(169,42),ponta=(190,587),tol=22,suave=1.1,come=.8)
peca('fer-bainha-nuvem','I119','Bainha da Nuvem','bainha','bainha azul com ponteira de pedra, faz par com o Sabre da Nuvem',caixa=(66,20,252,610),pecas=[(142,450)],cabo=(143,585),ponta=(150,185),tol=22,suave=1.1,come=.8)
peca('arm-espada-serpente','I120','Espada Serpente','katana','lâmina ondulada, guarda e pomo dourados',pecas=[(180,300)],cabo=(374,831),ponta=(101,10),tol=22,come=.8,antes=sem_vermelho)
peca('fer-bainha-serpente','I120','Bainha da Serpente','bainha','bainha branca com cobra dourada, faz par com a Espada Serpente',pecas=[(130,480)],cabo=(250,800),ponta=(32,245),tol=60,come=.8,furos=[(32,250)])
peca('fer-lasca-serpente','I120','Lasca da Serpente','material','pedaço da lâmina ondulada, com lascas no fio',pecas=[(113,290)],cabo=(142,368),ponta=(85,208),tol=20,suave=1.2,come=.8,antes=sem_vermelho)
peca('arm-bastao-tres-secoes','I121','Bastão de Três Seções','bastao','três bastões negros com dragão dourado, ligados por corrente',furo_auto=6,tol=30)
peca('fer-mochila-expedicao','I128','Mochila de Expedição','mochila','mochilão aberto, com bolso lateral',caixa=(26,40,860,540),pecas=[(266,416)],tol=30)
peca('fer-mochila-lateral','I128','Mochila Lateral','mochila','bolsa de costas com correia e bolsos',caixa=(26,40,840,540),pecas=[(594,416)],tol=30,furo_auto=30)
peca('fer-pinca','I128','Pinça de Campo','ferramenta','pinça comprida de ferro',caixa=(720,280,860,535),pecas=[(792,416)],tol=40,cabo=(765,310),ponta=(800,525),alvo=-60,furos=[(764,303)])
peca('fer-selos-barreira','I129','Selos de Barreira','selo','maço de selos de borda verde',tol=60,so=[(88,33),(168,41),(167,66),(205,74),(203,88),(218,92),(219,97),(139,220),(66,187),(68,181),(56,178)])
peca('fer-pesos-treino','I130','Pesos de Treino','treino','caneleiras de chumbo com o kanji de garra',pecas='tudo',tol=40)
peca('ard-colete-chunin','I044','Colete Chūnin da Folha','colete','colete verde com porta-pergaminhos no peito',pecas=[(228,263)],tol=60,come=.9,fora=[[(0,100),(110,100),(111,200),(113,250),(113,330),(116,385),(0,420)],[(160,0),(186,0),(180,36),(171,54),(160,54)]])
# ---------- cortes à mão (fundo difícil) ----------
_p18=[(333,48),(312,60),(300,85),(295,115),(281,128),(288,145),(294,187),(293,290),(290,305),(284,340),(286,352),(284,400),(286,425),(276,437),(283,470),(277,482),(264,500),(217,488),(235,540),(251,578),(245,592),(262,608),(264,640),(260,672),(253,675),(267,733),(273,690),(276,720),(280,745),(291,800),(293,850),(277,860),(281,913),(285,930),(283,982),(278,1003),(283,1037),(292,1103),(286,1113),(299,1165),(326,1230),(362,1290),(347,1251),(333,1196),(326,1148),(328,1106),(326,1072),(319,1037),(314,1017),(316,1003),(331,1017),(326,968),(326,906),(331,844),(335,837),(326,813),(320,734),(323,665),(329,579),(317,565),(310,544),(312,530),(324,516),(328,496),(348,461),(368,427),(345,442),(341,427),(334,406),(326,379),(323,344),(323,330),(319,296),(319,165),(315,144),(326,123),(323,103),(324,75)]
def _sem_assinatura(im):
    """apaga o nome do autor gravado em cima da lâmina: cada linha herda a cor lisa vizinha"""
    for esp in (0,1):
        q=im[:,::-1] if esp else im;d=(im.shape[1]-1-750+0) if esp else 0
        z=q[612:790,276:308].copy();b=cv2.GaussianBlur(cv2.medianBlur(cv2.medianBlur(z,25),25),(0,0),2.5);m=np.zeros(z.shape[:2],np.float32)
        m[4:174,5:28]=1;m=cv2.GaussianBlur(m,(0,0),1.4)[...,None];q[612:790,276:308]=(z*(1-m)+b*m).astype(np.uint8)
    return im
peca('arm-presas-carmesim','I018','Presas Carmesim','laminas','par de lâminas rubras com punho de prata',cabo=(375,50),ponta=(375,1290),antes=_sem_assinatura,poli=[_p18,[(750-x,y) for x,y in _p18]],come=.3,ton=dict(gama=.85),mont=dict(margem=.05))
_tubo=[(49.5,131),(54,127),(62.5,124),(62.5,119),(67.5,119),(67.5,110),(76,104.5),(84,105.5),(94,96),(107.5,91),(109,87.5),(121,84),(125,87.5),(126,92.5),(137.5,89),(138,81),(149,76),(157.5,77),(170,73),(185,73),(200,77),(215,86),(226,100),(232,112.5),(241,120),(242.5,125),(240,131),(241,140),(466,551),(478,552),(516,630),(585,745),(656,869),(667,899),(664,913),(648,925),(633,919),(624,905),(618,896),(530,745),(470,640),(433,572),(436,561),(217,151),(211,144),(209,136),(202,135),(202,125),(190,121),(175,125),(166,129),(155,132),(140,140),(135,141),(105,147),(91,151),(77.5,147),(60,152)]
_laco=[[(459,549),(453,535),(454,515),(462,500),(470,496),(477,508),(476,530),(490,500),(497,494),(503,499),(490,528),(476,553),(470,552),(471,520),(469,506),(462,516),(461,532),(466,549)]]
peca('arm-cachimbo-ferro','I023','Cachimbo de Ferro','bastao','cachimbo de combate: cano de ferro com joelho pesado e cabo de corda',poli=[_tubo]+_laco,cabo=(645,915),ponta=(170,90),come=.2,antes=lambda im:gravura((255*(im/255.)**.72).astype(np.uint8),7,3),limpa=1,ton=dict(sat=.8))
peca('arm-adaga-carmim','I054','Adaga Carmim','adaga','lâmina vermelha comprida com anel de dedo em garra',cabo=(413,1150),ponta=(469,15),come=.8,pecas=None,poli=[(469,15),(437,40),(403,107),(377,160),(350,220),(333,273),(329,295),(333,303),(341,333),(342,453),(331,591),(320,688),(319,694),(330,701),(347,724),(360,764),(361,791),(350,821),(333,801),(323,780),(320,798),(319,838),(313,851),(307,871),(305,911),(310,951),(327,991),(353,1021),(383,1036),(367,1011),(340,971),(330,938),(333,918),(353,910),(363,911),(380,924),(391,938),(393,971),(400,991),(405,1031),(403,1071),(400,1118),(395,1121),(400,1148),(413,1158),(430,1158),(447,1148),(455,1144),(450,1131),(433,1111),(427,1058),(423,1018),(420,984),(423,964),(417,918),(427,919),(432,901),(430,878),(442,880),(427,854),(428,798),(417,758),(410,734),(412,711),(410,691),(405,658),(405,591),(400,560),(403,520),(405,460),(400,427),(404,393),(397,347),(410,293),(419,247),(419,223),(430,167),(447,87)],fora=[[(316,872),(320,858),(328,851),(343,857),(353,869),(354,884),(343,893),(326,894),(318,887)]])
def _cabo_inteiro(im):
    """o logo cobria a ponta do cabo: repete o gomo de baixo no lugar"""
    im=im.copy();fonte=im.copy();im[:113,:205]=255;m=poligono(im.shape,[(84,153),(101,138),(127,166),(110,182)]);ys,xs=np.where(m>0);im[ys-47,xs-37]=np.minimum(fonte[ys,xs],255);return im
peca('arm-kubikiribocho','I079','Kubikiribōchō','espadao','a lâmina do carrasco, com furo e meia-lua no fio',antes=_cabo_inteiro,caixa=(0,40,720,870),pecas=[(400,500)],furos=[(476,657)],tol=80,come=.8,cabo=(60,98),ponta=(669,791))
def _cordao(im):
    im=im.copy()
    for L in ([(541,18),(550,6),(562,2),(574,7),(580,20),(581,38),(577,54),(570,66),(574,86),(573,118),(566,150),(565,195),(567,240),(569,258)],[(543,32),(554,46),(566,62),(548,82),(530,110),(518,140),(511,165),(509,188),(514,208),(528,228),(546,246),(560,258)]):cv2.polylines(im,[np.round(np.array(curva(L,10,False))*16).astype(np.int32)],False,(38,30,34),3,cv2.LINE_AA,4)
    return im
peca('arm-lamina-pingente','I089','Lâmina do Pingente','katana','lâmina reta negra com cordão e pingente vermelho e branco',antes=_cordao,pecas=[(300,480),(575,285)],furos=[(520,30),(365,319)],furo_auto=300,tapa=[[(556,262),(580,262),(597,282),(588,298),(598,310),(592,314),(584,300),(566,298)]],tol=60,cabo=(519,24),ponta=(5,972),ton=dict(gama=.8,sobe=.05))
_f1=[(612,32),(615,-4),(668,-4),(675,16),(669,38),(621,200),(606,268),(601,276),(562.5,405),(560,421),(580,436),(577,456),(538,460),(535,463),(502,566),(455,700),(413,800),(393,850),(376,900),(357,950),(338,1000),(314,1050),(294,1100),(271,1150),(251,1200),(226,1250),(202,1300),(177,1350),(151,1400),(126,1432),(100,1446),(92,1440),(114,1396),(138,1350),(165,1300),(188,1250),(210,1200),(233,1150),(257,1100),(279,1050),(299,1000),(319,950),(338,900),(352,850),(370,800),(378,784),(410,689),(444,595),(487,468),(491,447),(478,436),(460,418),(470,401),(490,403),(503,406),(504,389),(541,263),(562,195),(604,47)]
peca('arm-katana-fio-rubro','I117','Katana de Fio Rubro','katana','uma só do par: lâmina negra de fio rubro',poli=_f1,cabo=(640,20),ponta=(100,1440),come=1.2)
_s18=[(67,86),(64,119),(75,147),(106,181),(200,262),(300,334),(400,400),(500,459),(600,519),(728,584),(719,600),(728,625),(704,646),(744,639),(769,639),(777,656),(784,631),(803,616),(909,666),(919,662),(924,641),(916,636),(822,587),(824,550),(816,537),(841,509),(794,522),(772,525),(753,507),(753,531),(741,547),(675,509),(600,469),(500,409),(400,344),(300,275),(200,194),(100,112)]
def _aura():
    cx=(0,0,955,680);a=corta('I118',caixa=cx,k=1.6,tol=16,come=1.2,pecas=[(400,330)],furo_auto=25);e=corta('I118',caixa=cx,k=1.6,poli=_s18,come=.3)
    a[...,3]=(a[...,3]*.93).astype(np.uint8);a[poligono(a.shape,[(738,480),(955,480),(955,680),(690,680),(690,604),(722,596)],1.6)>0]=0;return sobrepoe(a,nanquim(e,3))
peca('arm-katana-violeta-aura','I118','Katana Violeta (aura acesa)','katana','a mesma katana coberta de chama violeta; serve de estado ativado',faz=_aura,cabo=(919,656),ponta=(67,86),mont=dict(traco=0,cheio=.5))
# ---------- folha I124 (fundo xadrez) ----------
X=dict(xadrez=212,croma=20,suave=.8,come=1.1)
def x124(ide,nome,tipo,nota,caixa,seed,**k):peca(ide,'I124',nome,tipo,nota,caixa=caixa,pecas=[seed],**{**X,**k})
x124('arm-leque-ameixeira','Leque da Ameixeira','leque','leque roxo de flores brancas e varetas claras',(142,62,308,176),(200,110),tapa=[[(160,118),(180,92),(205,78),(228,74),(255,80),(280,98),(292,116),(262,133),(190,136)]])
x124('arm-tanto-estojo','Tantō de Estojo','tanto','lâmina curta em estojo rígido com presilhas',(146,182,260,234),(220,207),tapa=[[(157,203),(188,202),(189,216),(158,217)]],cabo=(152,210),ponta=(252,205))
x124('arm-katana-vigia','Katana do Vigia','katana','katana embainhada, cabo enfaixado de branco e presilha de metal',(124,238,168,492),(145,440),tapa=[[(139,290),(147,290),(147,336),(137,336)],[(130.5,346.5),(151,343.5),(152,353),(131.5,356)]],cabo=(145,247),ponta=(156,485))
x124('arm-wakizashi-cinza','Wakizashi Cinza','wakizashi','wakizashi embainhada de cabo cinza',(166,242,194,388),(180,340),cabo=(177,250),ponta=(180,380))
x124('arm-lamina-gemea-jade','Lâmina Dupla de Jade','lanca','arma de duas lâminas verdes com arabescos dourados',(278,8,412,418),(345,100),fora=[[(391,380),(470,330),(470,430),(408,403),(396,395)]],cabo=(348,410),ponta=(348,15))
x124('arm-clava-cravos','Clava de Cravos','clava','bastão curto cravejado',(382,92,418,262),(400,140),cabo=(401,255),ponta=(400,98))
peca('arm-gunbai-branco','I124','Gunbai Branco','leque','grande leque de guerra branco com haste enfaixada e etiqueta',caixa=(424,16,534,426),suave=.8,come=.4,poli=[(437,25),(432,55),(435,68),(441,72),(447,73),(447,229),(444,229),(436,209),(431,234),(435,249),(444,254),(474,253),(474.5,353),(478,359),(478,369),(469,370),(469,419),(490,417),(490,369),(481,369),(481,359),(483.5,353),(483.5,252),(513,249),(523,238),(526,228),(525,214),(521,203),(518,219),(511,224),(510,224),(510,69),(520,64),(525,53),(523,38),(520,23),(513,39),(508,49),(484,50),(473,49),(451,49),(444,38)],cabo=(479,350),ponta=(479,50),ton=dict(gama=1.7))
def _facetas(r):
    """meia lâmina de cada ponta na sombra, pra dobra aparecer"""
    c=(420,310.5);m=np.zeros(r.shape[:2],np.uint8)
    for a in ([(432,262),(434,295),c],[(466,321),(435,323),c],[(409,360),(408,324),c],[(375,300),(408,297),c]):m|=poligono(r.shape,a,5,(376,260))
    m=cv2.GaussianBlur(m,(0,0),1.2).astype(np.float32)[...,None]/255;r=r.copy();r[...,:3]=(r[...,:3]*(1-.22*m)).astype(np.uint8);return r
peca('arm-shuriken-vento','I124','Shuriken do Vento','arremesso','shuriken branca de quatro pontas dobradas',caixa=(376,260,466,360),suave=.8,come=.4,poli=[(432,267),(434,295),(460,321),(435,323),(409,354),(408,324),(381,300),(408,297)],ton=dict(gama=1.5),k=5,pos=_facetas,mont=dict(cheio=.3))
x124('arm-shuriken-gigante','Shuriken Gigante','arremesso','fūma shuriken aberta, quatro lâminas curvas',(612,6,918,360),(650,185),furos=[(766,186)])
x124('arm-shuriken','Shuriken','arremesso','shurikens de aço com fio claro',(684,338,828,510),(750,380),furos=[(752,430)],tapa=[[(692,372),(712,368),(712,430)],[(765,372),(808,348),(804,362)],[(800,450),(815,477),(800,476)],[(700,503),(750,476),(700,490)]],ton=dict(gama=.8))
def _rolo_mudo(im):
    im=im.copy();m=poligono(im.shape,[(632,113),(716,107),(717,142),(633,147)]);im[m>0]=(212,226,232)
    for i in range(5):
        x=646+i*14;P=[(x,117-i*.7),(x-2,123-i*.7),(x+2,129-i*.7),(x-1,136-i*.7)];cv2.polylines(im,[np.round(np.array(curva(P,8,False))*16).astype(np.int32)],False,(70,72,78),1,cv2.LINE_AA,4)
    return im
x124('per-rolos-viagem','Rolos de Viagem','pergaminho','três pergaminhos grandes empilhados, estampas diferentes',(580,0,752,160),(640,45),antes=_rolo_mudo,tapa=[[(606,8),(728,2),(737,28),(730,60),(732,140),(610,148),(604,100),(596,80)]])
x124('per-hiden','Pergaminho Hiden','pergaminho','pergaminho de técnica secreta, faixas de dentes laranja',(500,324,556,472),(530,400),tapa=[[(512,340),(546,340),(546,455),(512,455)]],g=-12)
_cab=curva([(541,476),(565,481),(582,489),(596,502),(601.5,517),(601,534),(598,549),(587,575),(588,602),(588,625),(580,645),(562,660),(550,665),(546,674),(540,674),(536,665),(520,657),(505,642),(497,625),(497,600),(500,580),(486,550),(484,522),(487,505),(497,490),(515,481)],6)
peca('fer-cabaca','I124','Cabaça','recipiente','cabaça de bico com faixa vinho',caixa=(478,470,610,682),poli=_cab,suave=.8,come=.5)
def _sem_cabaca(im):
    im=im.copy();f=im.astype(int);m=(f[...,2]-f[...,0]>14);m[:, :588]=0;m[:,612:]=0;m[:476]=0;m[556:]=0;im[cv2.dilate(m.astype(np.uint8),np.ones((3,3)))>0]=(104,104,104);return im
x124('arm-kubikiribocho-correia','Kubikiribōchō com Correia','espadao','versão da mesma lâmina com correia de couro',(536,66,678,582),(600,420),antes=_sem_cabaca,fora=[[(470,440),(583,440),(592,490),(601,541),(604,577),(590,690),(470,690)]],furos=[(625,505)],tapa=[[(612,256),(626,254),(629,285),(618,288)],[(615,325),(626,338),(634,334),(672,530),(668,548),(655,562),(655,545)]],cabo=(549,76),ponta=(620,572))
def _sem_nome(im):
    im=im.copy();im[poligono(im.shape,[(356,598),(378,598),(376,662),(358,662)])>0]=(104,104,104);return im
x124('arm-machado-carmesim','Machado Carmesim','machado','machado largo com protetor vermelho no fio e ponta de lança',(300,350,470,752),(380,600),antes=_sem_nome,furos=[(415,625),(362,675)],fora=[[(270,300),(390,300),(391,393),(396,396),(404,401.5),(404,425),(270,425)]],tapa=[[(330,552),(337,560),(332,590),(339,630),(336,660),(343,690),(342,716),(337,722),(326,695),(319,650),(319,610),(323,575)]],cabo=(440,380),ponta=(442,745))
x124('arm-machado-espiral','Machado da Espiral','machado','machado negro de meia-lua com espiral vinho',(108,488,250,820),(200,700),tapa=[[(160,638),(150,646),(133,667),(122,694),(117,728),(117,758),(122,783),(131,803),(139,812),(150,799),(140,770),(145,700),(165,650)],[(207,522),(226,522),(233,626),(206,626)]],cabo=(216,500),ponta=(222,795))
peca('arm-garrote','I124','Garrote de Fio','corrente','dois punhos vermelhos ligados por fio de aço',caixa=(172,414,316,450),suave=.8,come=.3,poli=[(180,435.5),(220.5,430.5),(222,432.5),(267,428),(268.5,425),(306.5,420.5),(308,427),(269,432.5),(267,430),(222,435),(221.5,437),(181.5,442.5)],g=35,mont=dict(traco=4))
peca('arm-leque-penas','I124','Leque de Penas','leque','leque de penas brancas com pontas vermelhas',caixa=(250,456,312,556),suave=.8,come=.2,poli=[(255.5,497),(258,504),(262,511),(275,517),(280.5,519),(281,546),(280,549),(283,551),(285.5,548),(284,544),(284,519),(292,515),(300,508),(307,493),(302,494),(304,478),(300,483),(297,472),(293,479),(287,462.5),(282,476),(275,464),(272,478),(265,475.5),(265,486),(258,483),(260.5,494)])
x124('per-sapo','Pergaminho do Sapo','pergaminho','rolo verde com o kanji de sapo',(476,652,700,752),(560,690),g=12)
# ---------- itens de cena ----------
peca('rem-pilulas-soldado','I125','Pílulas do Soldado','remedio','três pílulas escuras num papel dobrado',come=1.5,poli=[(56,244),(79,232),(143,196),(214,161),(271,139),(307,132),(329,107),(386,64),(436,32),(473,11),(521,54),(564,100),(604,150),(627,184),(639,187),(686,221),(729,254),(814,289),(857,323),(800,375),(743,421),(696,450),(671,471),(607,543),(550,607),(483,689),(429,636),(357,564),(300,511),(250,475),(229,436),(186,371),(150,329),(100,282)],ton=dict(gama=.85))
peca('fer-bomba-selos','I126','Bomba de Selos','explosivo','esfera forrada de selos explosivos',poli=[(606+274*math.cos(t),310+277*math.sin(t)) for t in np.linspace(0,2*math.pi,160,False)],come=1,ton=dict(cont=1.5,gama=1.15,sat=1.4),mont=dict(cheio=.4))
def _sem_logo(im):
    im=im.copy();m=np.zeros(im.shape[:2],np.uint8);m[276:378,322:368]=255;return cv2.inpaint(im,m,5,cv2.INPAINT_TELEA)
peca('ard-capa-sombra','I045','Capa da Sombra','capa','capa preta assimétrica de gola alta',antes=_sem_logo,tol=60,come=1,ton=dict(gama=.62,sobe=.05))
peca('ard-traje-viajante','I071','Traje do Viajante','traje','túnica clara, faixa e calça cinza',caixa=(28,100,206,622),pecas=[(120,250),(100,420)],tol=10,come=.6,suave=.8,tapa=[[(84,120),(97,117),(108,130),(125,118),(142,122),(140,135),(166,150),(176,190),(185,214),(156,240),(155,260),(161,300),(160,375),(118,330),(78,380),(72,310),(75,240),(40,221),(52,185),(57,152),(82,137)],[(62,308),(72,300),(76,306),(64,320)],[(160,305),(172,308),(168,318)],[(78,598),(106,598),(106,607),(78,609)],[(164,600),(195,600),(195,610),(166,611)]])
peca('ard-traje-noite','I071','Traje da Noite','traje','túnica escura de gola alta, faixa cinza',caixa=(186,100,362,622),pecas=[(280,200),(250,420)],tol=14,furo_auto=20,come=.6,suave=.8,ton=dict(gama=.72,sobe=.04),tapa=[[(222,308),(230,300),(234,306),(224,320)],[(319,305),(330,308),(326,318)],[(237,600),(265,600),(265,608),(237,609)],[(324,602),(352,602),(352,611),(324,612)]])
peca('ard-traje-anbu-peitoral','I127','Traje ANBU com Peitoral','traje','uniforme ANBU de peitoral largo e braçadeiras',pecas=[(530,250),(445,330),(637,330)],tol=30,come=.8,suave=.8,ton=dict(gama=.78),fora=[[(480,90),(582,90),(582,131),(565,137),(535,138.5),(515,137),(503,132.5),(480,131)],[(579,146),(612,146),(612,176),(597,171),(583,169),(579,163)],[(649.5,398),(700,398),(700,430),(649.5,430)],[(440,456),(474,456),(474,490),(440,490)],[(622,505),(660,505),(660,535),(622,535)]],furo_auto=25,tapa=[[(474,416),(528,420),(528,458),(474,455)]])
peca('ard-traje-anbu-faixa','I127','Traje ANBU com Faixa','traje','uniforme ANBU de faixa vermelha cruzada',pecas=[(170,350),(92,370),(245,370)],tol=30,come=.8,suave=.8,ton=dict(gama=.78),fora=[[(125,120),(210,120),(202,156),(195,161),(170,164.5),(145,162),(135,157)],[(203,170),(235,170),(235,196),(219,196),(215,193),(203,188)],[(50,415),(79,415),(79,446),(50,446)],[(95,460),(123,460),(123,480),(95,480)],[(182,625),(210,625),(210,655),(182,655)]],furo_auto=25,tapa=[[(112,413),(167,415),(167,458),(122,458)]])
peca('ard-colete-cinza','I085','Colete Cinza de Campo','colete','colete longo de gola alta com bolsa nas costas, visto de trás',come=1.2,ton=dict(gama=.75,sat=.25),poli=[(515,10),(560,7),(601,10),(607,30),(614,48),(645,57),(652,68),(657,100),(659,140),(663,196),(664,310),(655,345),(648,394),(640,396),(495,393),(492,382),(490,308),(485,268),(492,263),(490,222),(478,190),(479,150),(466,122),(465,80),(480,66),(513,49)])
# ---------- arte própria (desenhos.py) ----------
from desenhos import desenha
def des(ide,origem,nome,tipo,nota,**k):peca(ide,origem,nome,tipo,nota,faz=lambda:desenha(ide),**{'mont':dict(traco=3),**k})
des('arm-kabutowari','I055','Kabutowari','machado','machado e martelo ligados por corda, redesenhado pela silhueta I055 e pela cena I131')
des('arm-nuibari','I098','Nuibari','agulha','a agulha da Névoa com carretel de fio, redesenhada por cima do rascunho a lápis')
des('arm-ninjato-enfaixado','I020','Ninjatō Enfaixado','ninjato','lâmina reta, cabo escuro com faixa clara; redesenhado com as medidas da foto',cabo=(40,30),ponta=(762,1014))
des('fer-bainha-ninjato','I020','Bainha do Ninjatō','bainha','bainha escura com presilha de metal, par do Ninjatō Enfaixado',cabo=(280,905),ponta=(358,248))
des('fer-selo-vermelho','I124','Selo Vermelho','selo','etiqueta vermelha de selamento, redesenhada (a da folha tem 35 px)')
des('fer-selo-explosivo','I124','Selo Explosivo','selo','etiqueta explosiva avulsa, redesenhada (a da folha tem 35 px)')
des('fer-selo-oliva','I124','Selo Oliva','selo','etiqueta verde de contenção, redesenhada (a da folha tem 35 px)')
des('per-rolos-correia','I124','Trio de Rolos na Correia','pergaminho','três pergaminhos laranja presos por correias de couro, redesenhados (os da folha têm 80 px)')
for a in (('rem-kit-pequeno','Kit Pequeno','remedio','bolsinha de couro com o kanji de medicina'),('rem-kit-medio','Kit Médio','remedio','bolsa de lona com faixa enrolada em cima e o kanji de medicina'),('fer-mochila-campo','Mochila de Campo','mochila','mochila de couro com esteira enrolada'),('rem-frasco-antidoto','Frasco de Antídoto','remedio','tubo de vidro com líquido verde e rolha'),('rem-seringa','Seringa','remedio','seringa de vidro soprado, latão e êmbolo de bambu'),('rem-bandagem','Bandagem','remedio','rolo de faixa com ponta solta'),('rem-soro','Soro','remedio','frasco de vidro soprado pendurado em bambu, com agulha de latão'),('fer-cantil','Cantil','recipiente','cantil redondo de lona com alça'),('fer-lanterna','Lanterna','ferramenta','lampião de ferro aceso'),('fer-corda','Corda','ferramenta','rolo de corda grossa'),('fer-mapa','Mapa','ferramenta','mapa dobrado com rota marcada'),('fer-bussola','Bússola','ferramenta','bússola de latão'),('fer-picareta','Picareta','ferramenta','picareta de ferro com cabo de madeira'),('arm-lamina-sobrevivencia','Lâmina de Sobrevivência','faca','faca de campo com serra no dorso'),('ard-colete-leve','Colete Leve','colete','colete acolchoado azul com bolsos'),('ard-luvas','Luvas','luva','par de luvas sem dedo com placa de metal'),('ard-mascara-gas','Máscara de Gás','mascara','máscara de dois filtros e lentes âmbar'),('fer-sinalizador','Sinalizador','sinal','tubo vermelho aceso')):des(a[0],'propria',*a[1:])
# ---------- segunda leva, arte própria ----------
for a in (
 ('fer-mochila-medica', 'Mochila Médica', 'mochila', 'caixa de madeira de curandeiro, com gavetas e alças'),
 ('rem-pilulas-ervas', 'Pote de Pílulas de Ervas', 'remedio', 'pote de cerâmica tampado com pano, pílulas verdes do lado'),
 ('rem-antidoto-verde', 'Antídoto Verde', 'remedio', 'frasco redondo de líquido verde, etiqueta com o kanji de erva'),
 ('rem-antidoto-vermelho', 'Antídoto Vermelho', 'remedio', 'frasco em gota de líquido vermelho, etiqueta com o kanji de cobra'),
 ('rem-antidoto-azul', 'Antídoto Azul', 'remedio', 'frasco quadrado de líquido azul, etiqueta com o kanji de mar'),
 ('rem-antidoto-roxo', 'Antídoto Roxo', 'remedio', 'frasco em cabaça de líquido roxo, etiqueta com o kanji de inseto'),
 ('rem-antidoto-amarelo', 'Antídoto Amarelo', 'remedio', 'frasco em tubo de líquido amarelo, etiqueta com o kanji de fungo'),
 ('fer-pederneira', 'Pederneira', 'ferramenta', 'pedra e fuzil de aço soltando faísca'),
 ('fer-pa-dobravel', 'Pá Dobrável', 'ferramenta', 'pá de campo com dobra de latão'),
 ('ard-botas-viagem', 'Botas de Viagem', 'bota', 'par de botas de couro com faixa enrolada'),
 ('fer-luneta', 'Luneta', 'ferramenta', 'luneta de latão e couro, três estágios'),
 ('fer-panela-campo', 'Panela de Campo', 'ferramenta', 'panela de ferro com alça, caldo e concha'),
 ('ard-capa-palha', 'Capa de Palha', 'capa', 'capa de chuva de palha em três camadas'),
 ('arm-soqueira', 'Soqueira', 'soqueira', 'soqueira de aço com quatro pontas e palma de couro'),
 ('arm-machadinha', 'Machadinha', 'machado', 'machadinha de uma mão, cabo com couro vermelho'),
 ('per-armazenamento', 'Pergaminho de Armazenamento', 'pergaminho', 'pergaminho aberto com o selo de guardar itens'),
):des(a[0],'propria',*a[1:])

des('arm-pistola-chakra','propria','Pistola de Chakra','pistola','pistola laqueada de vermelho com tambor de selos')
des('arm-pistolas-gemeas','propria','Pistolas Gêmeas da Ibara','pistola','par de pistolas de chakra, uma cinza e uma vermelha')
