/* ===== LOTE A · KEKKEI GENKAI =====
   Formato em jutsus-novos.js. Nome de obra quando existe (Kagutsuchi, Omiwatari, Genkai Hakuri...), nosso quando não existe. */
jtNovos([
  /* ---------- Shakuton · calor ---------- */
  {el:'shakuton',n:'Shakuton: Kagerō',r:'D',tipo:'habil',d:'O ar quente treme e deixa uma imagem sua meio passo ao lado.',alc:'você',alv:'você',copias:{chance:.5},
    cena:'De longe, o mestre decide quem confunde a miragem com você.',contra:'Um golpe fraco primeiro gasta a miragem. Quem enxerga chakra não cai.'},
  {el:'shakuton',n:'Shakuton: Shakunetsu Shō',r:'C',tipo:'tecnica',d:'Palma aberta no peito, com o calor de uma fornalha guardado nela.',alc:'corpo a corpo',alv:'1 inimigo',conds:['Queimado (Katon)'],recarga:1,
    contra:'Manter distância. Bloquear segura a queimadura.'},
  {el:'shakuton',n:'Shakuton: Kassui',r:'B',tipo:'jutsu',d:'Uma esfera de calor passa perto e bebe a água do corpo. A garganta fecha, o fôlego some.',alc:'até 15 m',alv:'1 inimigo',conds:['Exausto'],recarga:2,
    contra:'Gastar o chakra antes que ela chegue, ou desviar: a esfera é lenta.'},
  {el:'shakuton',n:'Shakuton: Enrin',r:'B',tipo:'apoio',d:'Esferas de calor giram em volta de você como luas.',alc:'você',alv:'você',proprio:true,efeito:{reducao:15,queima:1,t:2},recarga:3,
    contra:'Atacar de longe: as esferas só queimam quem encosta.'},
  {el:'shakuton',n:'Shakuton: Hiderigami',r:'S',tipo:'jutsu',area:true,d:'Um sol pequeno sobe e seca o campo inteiro. Poça vira sal, folha vira pó.',alc:'até 40 m, área grande',alv:'os marcados na área',elem:'katon',conds:['Exausto'],recarga:3,
    contra:'Chuva tira força do golpe. São 2 ações de preparo: dá tempo de se abrigar.'},

  /* ---------- Yōton · lava ---------- */
  {el:'yoton',n:'Yōton: Gomuheki',r:'C',tipo:'apoio',d:'Uma parede de borracha quente se levanta e devolve o impacto pro chão.',alc:'até 8 m',alv:'você ou 1 aliado',efeito:{escudo:12,t:2},recarga:2,
    contra:'Golpes em sequência furam a borracha. Dura pouco.'},
  {el:'yoton',n:'Yōton: Sekkaigyō no Jutsu',r:'B',tipo:'controle',d:'Cospe cal viva. Encostou em água ou suor, endurece feito pedra.',alc:'até 12 m',alv:'1 inimigo',controle:['Preso',2],recarga:3,
    contra:'Desviar ou trocar por um tronco. Preso, gaste 1 ação pra tentar quebrar a crosta.'},
  {el:'yoton',n:'Yōton: Shakugaryūgan no Jutsu',r:'A',tipo:'jutsu',area:true,d:'Uma rajada de rochas acesas amolece armadura e pele de pedra.',alc:'até 25 m, em cone',alv:'os marcados no cone',elem:'katon',noAlvo:{resist:-20,t:2},recarga:2,
    contra:'Sair do cone antes do sopro. Quem já tem pouca resistência perde pouco.'},

  /* ---------- Futton · vapor ---------- */
  {el:'futton',n:'Futton: Yukemuri',r:'D',tipo:'jutsu',semDano:true,d:'Vapor de banho na cara de quem estava mirando.',alc:'até 5 m',alv:'1 inimigo',conds:['Cego'],dura:{Cego:1},
    contra:'Bloquear cobre os olhos. Quem ouve ou sente chakra continua desviando.'},
  {el:'futton',n:'Futton: Jōki Suishin',r:'C',tipo:'habil',desloca:true,d:'As caldeiras do corpo soltam pressão e jogam você pra frente.',alc:'até 15 m em linha reta',alv:'você',
    cena:'O mestre move a peça e diz se algo no caminho segura o impulso.',contra:'Só anda em linha reta. Quem está preso não sai do lugar com ela.',falha:'Preso, não funciona. Usou no turno, o Shunshin também não sai.'},
  {el:'futton',n:'Futton: Kairiki Musō',r:'S',tipo:'tecnica',d:'Todo o vapor do corpo num golpe só. O chão racha antes do punho chegar.',alc:'corpo a corpo',alv:'1 inimigo',ignora:.3,conds:['Derrubado'],recarga:3,
    contra:'O vapor assobia antes. Recuar, bloquear ou trocar por um tronco.'},

  /* ---------- Hyōton · gelo ---------- */
  {el:'hyoton',n:'Hyōton: Hakuhyō',r:'D',tipo:'jutsu',d:'Uma lâmina de gelo fino cobre o chão e o pé de apoio vai embora.',alc:'até 8 m',alv:'1 inimigo',conds:['Derrubado'],recarga:1,
    contra:'Chakra nos pés ou um pulo na hora certa.'},
  {el:'hyoton',n:'Hyōton: Tsubame Fubuki',r:'C',tipo:'jutsu',elem:'suiton',d:'Andorinhas de gelo que mudam de rumo no meio do voo.',alc:'até 20 m',alv:'até 3 inimigos',projeteis:3,mult:.5,distintos:true,
    contra:'Cada andorinha é fraca: resistência alta segura quase tudo.'},
  {el:'hyoton',n:'Hyōton: Hyōrō no Jutsu',r:'B',tipo:'controle',d:'O gelo sobe pelos tornozelos e fecha no pescoço.',alc:'até 12 m',alv:'1 inimigo',controle:['Preso',2],recarga:3,
    contra:'Sair do chão antes que ele congele. Já preso, 1 ação tenta quebrar.'},
  {el:'hyoton',n:'Hyōton: Ikkaku Hakugei',r:'S',tipo:'jutsu',area:true,elem:'suiton',d:'Uma baleia de gelo com um chifre salta do nada e cai com o peso de uma casa.',alc:'até 40 m, área grande',alv:'os marcados na área',conds:['Derrubado'],recarga:3,
    contra:'A sombra dela aparece antes. Correr pra fora, ou Kawarimi.'},

  /* ---------- Mokuton · madeira ---------- */
  {el:'mokuton',n:'Mokuton: Mokujōheki',r:'B',tipo:'apoio',d:'Vigas se cruzam e fecham uma meia cúpula de madeira viva.',alc:'até 15 m',alv:'você ou 1 aliado',efeito:{escudo:20,t:2},recarga:2,
    contra:'Dano alto num golpe só gasta a cúpula. Ou espere ela murchar.'},

  /* ---------- Ranton · tempestade ---------- */
  {el:'ranton',n:'Ranton: Shiden Ito',r:'D',tipo:'jutsu',elem:'raiton',atk:1,d:'Um fio de luz roxa que faz a curva atrás do alvo.',alc:'até 10 m',alv:'1 inimigo',
    contra:'Fraco de dano. Bloquear resolve melhor que correr.'},
  {el:'ranton',n:'Ranton: Raiun Shōheki',r:'C',tipo:'apoio',d:'Uma nuvem carregada se enrola num aliado e engole parte de cada golpe.',alc:'até 10 m',alv:'você ou 1 aliado',efeito:{reducao:15,t:2},recarga:2,
    contra:'Não segura condição. Prenda ou cegue em vez de bater.'},
  {el:'ranton',n:'Ranton: Kokuun',r:'A',tipo:'jutsu',area:true,elem:'suiton',d:'Uma nuvem preta desce até o chão e despeja água sem deixar ver nada.',alc:'até 25 m, área grande',alv:'os marcados na área',conds:['Cego'],dura:{Cego:1},recarga:2,
    contra:'Quem ouve ou sente chakra ainda desvia. Saia molhado de perto de quem usa raio.'},
  {el:'ranton',n:'Ranton: Tenrai Gōu',r:'S',tipo:'jutsu',area:true,elem:'raiton',ignora:.2,d:'Raios grossos como troncos descem e escorrem pelo chão atrás de quem corre.',alc:'até 50 m, área grande',alv:'os marcados na área',recarga:3,
    contra:'Estar seco: em alvo molhado ele bate ainda mais. Kawarimi tira você do lugar.'},

  /* ---------- Bakuton · explosão ---------- */
  {el:'bakuton',n:'Bakuton: Hibana',r:'D',tipo:'jutsu',d:'Estala os dedos na cara do alvo. O clarão chega antes do barulho.',alc:'até 3 m',alv:'1 inimigo',conds:['Cego'],dura:{Cego:1},recarga:1,
    contra:'Fechar os olhos e bloquear. O alcance é curto.'},
  {el:'bakuton',n:'Bakuton: Nendo Bunshin',r:'C',tipo:'habil',copias:{chance:1,t:3},d:'Um clone de argila que anda, fala e amassa quando apanha.',alc:'colado em você',alv:'você',
    cena:'Na cena, o clone leva recado e segura conversa: o mestre decide se alguém percebe a argila.',contra:'Qualquer acerto desmancha o clone. Acerte duas vezes.'},
  {el:'bakuton',n:'Bakuton: C2 Doragon',r:'A',tipo:'jutsu',projeteis:3,mult:.4,d:'O dragão de argila cospe mísseis que voltam se errarem a primeira volta.',alc:'até 40 m',alv:'1 a 3 inimigos',recarga:2,
    contra:'Cada míssil passa sozinho pela resistência. Armadura boa segura bem.'},
  {el:'bakuton',n:'Bakuton: C3',r:'S',tipo:'jutsu',area:true,elem:'doton',d:'Uma estátua de argila cai do céu. Depois dela, o mapa muda.',alc:'até 60 m, área enorme',alv:'os marcados na área',conds:['Derrubado'],recarga:3,
    cena:'O mestre diz o que sobrou de pé em volta.',contra:'Ela cai devagar. Sair da área ou derrubar quem moldou antes.'},

  /* ---------- Jiton · magnetismo ---------- */
  {el:'jiton',n:'Jiton: Tetsubari',r:'D',tipo:'jutsu',ignora:.1,d:'Agulhas de ferro finas como cabelo entram pelas frestas da roupa.',alc:'até 10 m',alv:'1 inimigo',
    contra:'Uma parede ou um manto grosso basta.'},
  {el:'jiton',n:'Jiton: Hikiyose',r:'C',tipo:'jutsu',d:'Puxa todo o metal do alvo de uma vez. A lâmina vem junto, a mão nem sempre.',alc:'até 12 m',alv:'1 inimigo',conds:['Desarmado'],recarga:2,
    contra:'Quem luta sem metal só leva o tranco.'},
  {el:'jiton',n:'Jiton: Sakin no Tate',r:'B',tipo:'apoio',d:'Pó de ouro pesado se junta na frente do golpe e fica brilhando no ar.',alc:'até 15 m',alv:'você ou 1 aliado',efeito:{escudo:18,t:2},recarga:2,
    contra:'Desgastar com golpes baratos antes do ataque grande.'},
  {el:'jiton',n:'Jiton: Ōgon Sarō',r:'A',tipo:'controle',d:'Uma onda de ouro cobre o alvo até os ombros e endurece com o peso de um cofre.',alc:'até 20 m',alv:'1 inimigo',controle:['Preso',2],tiraAcao:1,recarga:4,
    contra:'Desviar ou negar antes que feche. Um aliado pode proteger quem ficou preso.'},
  {el:'jiton',n:'Jiton: Kurogane no Umi',r:'S',tipo:'jutsu',area:true,d:'Um mar de areia de ferro lixa couro, placa e osso até afinar.',alc:'até 40 m, área grande',alv:'os marcados na área',noAlvo:{resist:-25,t:2},recarga:3,
    contra:'Subir. A areia corre pelo chão. Depois dela, evite trocar golpe por 2 turnos.'},

  /* ---------- Shōton · cristal ---------- */
  {el:'shouton',n:'Shōton: Suishōtō',r:'D',tipo:'tecnica',d:'Uma lâmina de cristal nasce no braço, corta e se desfaz.',alc:'corpo a corpo',alv:'1 inimigo',conds:['Sangrando'],recarga:1,
    contra:'Aparar quebra a lâmina. Bloqueio também segura o corte.'},
  {el:'shouton',n:'Shōton: Shuriken Ranbu',r:'C',tipo:'jutsu',projeteis:3,mult:.5,distintos:true,elem:'doton',d:'Estrelas de cristal de seis pontas dançam em volta antes de sair.',alc:'até 20 m',alv:'até 3 inimigos',
    contra:'São leves. Resistência e bloqueio tiram quase tudo.'},
  {el:'shouton',n:'Shōton: Omiwatari no Jutsu',r:'B',tipo:'jutsu',elem:'doton',d:'Uma fileira de espigões de cristal corre pelo chão e levanta quem estiver em cima.',alc:'até 20 m em linha',alv:'1 inimigo, ou os marcados na linha',conds:['Derrubado'],recarga:1,
    contra:'Andar pro lado: a fileira só vai reto.'},
  {el:'shouton',n:'Shōton: Suishōheki Hachi no Jin',r:'B',tipo:'apoio',d:'Oito paredes de cristal fecham em volta de quem precisa.',alc:'até 10 m',alv:'você ou 1 aliado',efeito:{escudo:20,t:2},recarga:2,
    contra:'Golpe forte gasta o escudo de uma vez. Ou espere acabar.'},
  {el:'shouton',n:'Shōton: Suishōrō no Jutsu',r:'A',tipo:'controle',d:'O ar em volta do alvo cristaliza com ele dentro, no meio do gesto.',alc:'até 10 m',alv:'1 inimigo',controle:['Preso',2],tiraAcao:1,recarga:4,
    contra:'Kawarimi no susto. O cristal não fecha em quem envolve o corpo de chakra e nega.'},
  {el:'shouton',n:'Shōton: Hashō Kōryū',r:'S',tipo:'jutsu',elem:'doton',ignora:.2,d:'Um dragão de cristal rosa desce em espiral e quebra em cima do alvo.',alc:'até 40 m',alv:'1 inimigo',recarga:3,
    contra:'Ele mira um só. Dividam o time e deixem quem esquiva melhor na frente.'},

  /* ---------- Enton · chama negra. Sem elemento katon de propósito: chuva não tira força ---------- */
  {el:'enton',n:'Enton: Kurohi',r:'D',tipo:'jutsu',bloqueado:true,d:'Uma fagulha preta do tamanho de uma unha. Grudou, não sai com tapa.',alc:'até 5 m',alv:'1 inimigo',conds:['Queimado (Katon)'],
    contra:'Desviar. Bloquear com a mão só muda onde ela gruda.'},
  {el:'enton',n:'Enton: Kokuen Ya',r:'C',tipo:'jutsu',bloqueado:true,ignora:.15,d:'Uma flecha de fogo negro que atravessa a água sem chiar.',alc:'até 30 m em linha',alv:'1 inimigo',conds:['Queimado (Katon)'],recarga:1,
    contra:'Vai reto. Esquiva ou Kawarimi. Parede de água não adianta.'},
  {el:'enton',n:'Enton: Kagutsuchi',r:'B',tipo:'apoio',d:'A chama negra toma forma na sua mão: lâmina, espinho ou manto.',alc:'você',alv:'você',proprio:true,efeito:{danoFisico:20,queima:1,t:2},recarga:3,
    contra:'Lutar de longe até apagar. O fogo só cobra de quem encosta.'},
  {el:'enton',n:'Enton: Kokuen Rō',r:'A',tipo:'jutsu',d:'Barras de fogo negro nascem do chão e fecham em volta do alvo.',alc:'até 15 m',alv:'1 inimigo',conds:['Preso','Queimado (Katon)'],recarga:3,
    contra:'Bloquear evita a jaula. Dentro dela, use 1 ação pra sair antes que queime mais.'},
  {el:'enton',n:'Enton: Kuroi Taiyō',r:'S',tipo:'jutsu',area:true,bloqueado:true,d:'Um disco preto abre no céu e pinga fogo. Onde cai, continua aceso.',alc:'até 40 m, área grande',alv:'os marcados na área',conds:['Queimado (Katon)'],dura:{'Queimado (Katon)':4},recarga:3,
    cena:'O mestre marca o que continua queimando no mapa depois da luta.',contra:'Não ficar embaixo. Um médico apaga a queimadura antes dos 4 turnos.'},

  /* ---------- Jinton · poeira ---------- */
  {el:'po',n:'Jinton: Chiri no Maku',r:'C',tipo:'jutsu',semDano:true,furtivo:2,d:'Um véu de pó claro sobe do chão e apaga você da vista.',alc:'até 8 m',alv:'1 inimigo',conds:['Cego'],dura:{Cego:1},recarga:1,
    contra:'Ouvir, farejar ou sentir chakra. Vento forte limpa a cena.'},
  {el:'po',n:'Jinton: Fūka',r:'B',tipo:'jutsu',d:'Um toque de luz e a superfície vira areia: placa, casca, pele.',alc:'até 12 m',alv:'1 inimigo',noAlvo:{resist:-20,t:2},recarga:2,
    contra:'Desviar. Se pegou, recue até a pele parar de esfarelar.'},
  {el:'po',n:'Jinton: Enchū no Jutsu',r:'A',tipo:'jutsu',ignora:.3,d:'Um cilindro de luz atravessa tudo em linha. O buraco fica redondo e limpo.',alc:'até 40 m em linha',alv:'1 inimigo, ou os marcados na linha',recarga:2,
    contra:'A forma aparece entre as mãos antes do tiro. Saia da linha.'},
  {el:'po',n:'Jinton: Hakuri no Tate',r:'A',tipo:'apoio',d:'Uma placa de luz que desfaz o que encosta nela.',alc:'até 5 m',alv:'você ou 1 aliado',efeito:{escudo:25,t:2},recarga:3,
    contra:'Ela some por excesso. Muitos golpes no mesmo turno abrem caminho.'},
  {el:'po',n:'Jinton: Genkai Hakuri no Jutsu',r:'S',tipo:'jutsu',area:true,ignora:.3,custaVida:.05,d:'Um cubo de luz cresce em volta do alvo e separa tudo em pó.',alc:'até 30 m',alv:'1 inimigo, ou os marcados dentro do cubo',recarga:3,
    contra:'Kawarimi antes do cubo fechar. Quem usa também se machuca: force o erro.'},

  /* ---------- Kōton · aço ---------- */
  {el:'aco',n:'Kōton: Tekken',r:'D',tipo:'tecnica',ignora:.1,d:'O punho escurece, pesa e soa como sino.',alc:'corpo a corpo',alv:'1 inimigo',
    contra:'Punho pesado é punho lento. Esquive em vez de bloquear.'},
  {el:'aco',n:'Kōton: Kōhada',r:'C',tipo:'apoio',proprio:true,d:'A pele inteira vira metal fosco. Kunai bate e cai.',alc:'você',alv:'você',efeito:{reducao:20,t:2},recarga:2,
    contra:'Genjutsu e condição passam pela pele de metal. Ou espere 2 turnos.'},
  {el:'aco',n:'Kōton: Kusari Shibari',r:'B',tipo:'controle',d:'Os dedos se soltam em correntes e enrolam o alvo.',alc:'até 10 m',alv:'1 inimigo',controle:['Preso',2],recarga:3,
    contra:'Desviar do primeiro elo. Preso, 1 ação tenta soltar.'},
  {el:'aco',n:'Kōton: Daitettsui',r:'A',tipo:'tecnica',ignora:.2,d:'O braço vira um martelo maior que o dono.',alc:'corpo a corpo',alv:'1 inimigo',conds:['Derrubado'],recarga:2,
    contra:'O balanço é largo. Ficar colado ou bem longe.'},
  {el:'aco',n:'Kōton: Kongō Fudō',r:'S',tipo:'apoio',proprio:true,d:'Estátua por fora, guerreiro por dentro. Nada empurra, nada entorta.',alc:'você',alv:'você',efeito:{reducao:30,danoFisico:25,t:2},recarga:4,
    contra:'Não troque golpe. Prenda, use genjutsu ou corra 2 turnos.'},

  /* ---------- Velocidade ---------- */
  {el:'veloz',n:'Jinton Veloz: Hayatezuki',r:'D',tipo:'tecnica',atk:1,d:'Um soco que chega junto com a intenção.',alc:'corpo a corpo, vindo de até 5 m',alv:'1 inimigo',
    contra:'É rápido, mas é leve. Bloqueie.'},
  {el:'veloz',n:'Jinton Veloz: Muei',r:'C',tipo:'habil',desloca:true,d:'Você sai de um ponto e aparece em outro. Nem a sombra acompanha.',alc:'até 20 m',alv:'você',
    cena:'O mestre move a peça. Porta fechada e parede ainda param você.',contra:'Terreno apertado, fio esticado e prisão seguram.',falha:'Preso, não funciona. Usou no turno, o Shunshin também não sai.'},
  {el:'veloz',n:'Jinton Veloz: Zanzō',r:'C',tipo:'habil',copias:{chance:1,t:2},d:'O corpo já saiu, a imagem ainda está lá levando o golpe.',alc:'você',alv:'você',
    cena:'Fora da luta, o mestre decide quem ficou conversando com a imagem.',contra:'Atacar duas vezes: a primeira pega a imagem.'},
  {el:'veloz',n:'Jinton Veloz: Kasoku',r:'B',tipo:'apoio',proprio:true,d:'O mundo fica lento. Você, não.',alc:'você',alv:'você',efeito:{dado:1,t:2},recarga:3,
    contra:'Passa em 2 turnos. Segure a defesa e guarde o ataque.'},
  {el:'veloz',n:'Jinton Veloz: Senjin Renzan',r:'A',tipo:'tecnica',projeteis:3,mult:.45,d:'Três cortes de três lados, um segundo só.',alc:'corpo a corpo, vindo de até 10 m',alv:'1 a 3 inimigos',recarga:2,
    contra:'Cada corte passa sozinho pela resistência. Armadura e bloqueio valem três vezes.'},
  {el:'veloz',n:'Jinton Veloz: Hikari no Ato',r:'S',tipo:'tecnica',soKawarimi:true,d:'Primeiro o corte. Depois o vento. Por último, o barulho.',alc:'até 30 m em linha reta',alv:'1 inimigo',recarga:3,
    contra:'Guardar 50 de chakra pro Kawarimi quando ele parar de se mexer.'},

  /* ---------- Taiton · tufão ---------- */
  {el:'taiton',n:'Taiton: Yokoame',r:'D',tipo:'jutsu',elem:'suiton',d:'Chuva que vem de lado, dura como cascalho.',alc:'até 10 m',alv:'1 inimigo',
    contra:'Uma parede qualquer serve. Seque-se antes de enfrentar raio.'},
  {el:'taiton',n:'Taiton: Oikaze',r:'C',tipo:'apoio',d:'Um vento a favor empurra cada passo e cada golpe do aliado.',alc:'até 15 m',alv:'você ou 1 aliado',efeito:{dado:1,t:1},recarga:3,
    contra:'Dura um turno só. Recue e deixe o vento passar.'},
  {el:'taiton',n:'Taiton: Tatsumaki Otoshi',r:'B',tipo:'jutsu',elem:'fuuton',d:'Um funil de água e vento ergue o alvo e solta lá de cima.',alc:'até 15 m',alv:'1 inimigo',conds:['Derrubado'],recarga:1,
    contra:'Prender os pés com chakra ou sair do funil antes que feche.'},
  {el:'taiton',n:'Taiton: Taifū no Me',r:'A',tipo:'jutsu',area:true,elem:'fuuton',d:'Você fica no olho calmo do tufão. Em volta, ninguém acerta o passo.',alc:'20 m em volta de você',alv:'os marcados na área',noAlvo:{dado:-1,t:1},recarga:3,
    contra:'Atravessar rápido até o centro, onde não venta. Ou sair de vez.'},
  {el:'taiton',n:'Taiton: Ōarashi',r:'S',tipo:'jutsu',area:true,elem:'suiton',d:'O céu desce. Telhado, barco e gente vão na mesma direção.',alc:'até 60 m, área enorme',alv:'os marcados na área',conds:['Derrubado'],recarga:3,
    cena:'A onda arrasta quem foi pego: o mestre move as peças.',contra:'Abrigo de pedra ou subsolo. Depois dela, todo mundo molhado teme raio.'},
]);
