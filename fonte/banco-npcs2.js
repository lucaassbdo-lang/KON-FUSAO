/* ===== Inimigos novos (pente fino 19/12): vilas que tinham pouca coisa, Akatsuki, Espadachins da Névoa, experimentos e bichos ===== */
const BANCO_NPC_MAIS2=[
  ['Academia e treino',[
    {id:'ac-aluno',nome:'Aluno da Academia (sparring)',rank:'D',nv:4,tipo:'tai',qtd:2,kanji:'学',tecs:'Socos, kunai de treino',texto:'Colega de turma no treino de luta. Bate com vontade e chora se perder.',jt:['Bunshin','Henge','Kawarimi']},
    {id:'ac-instrutor',nome:'Jounin instrutor',rank:'A',nv:48,tipo:'nin',qtd:1,kanji:'教',tecs:'Teste do sino, armadilhas, Doton',texto:'Sensei que testa o time novo. Não quer vencer: quer ver se eles trabalham juntos.',jt:['Doryūheki','Kage Bunshin','Shunshin','Kawarimi']},
  ]],
  ['Nuvem (Kumo) · mais',[
    {id:'ku-espada',nome:'Kunoichi espadachim de Kumo',rank:'B',nv:26,tipo:'ken',qtd:1,kanji:'雲',tecs:'Espada com corrente elétrica, saque rápido',texto:'Corta e já recua. Kumo treina espadachim desde cedo.',jt:['Raiton: Jibashi','Iai','Shunshin','Kawarimi']},
    {id:'ku-esq',nome:'Esquadrão Raiton de Kumo',rank:'B',nv:30,tipo:'nin',qtd:3,kanji:'雷',tecs:'Raiton em formação, cerco',texto:'Três ninjas que atacam juntos e cercam o alvo com descargas.',jt:['Raikyū','Raiton: Kangekiha','Kawarimi']},
    {id:'ku-guarda',nome:'Guarda-costas do Raikage',rank:'A',nv:58,tipo:'tai',qtd:1,chefe:1,kanji:'護',tecs:'Armadura de raio, golpe de ombro',texto:'Musculoso, fala pouco e corre mais rápido do que deveria.',jt:['Raiton no Yoroi','Gōken','Shunshin']},
  ]],
  ['Pedra (Iwa) · mais',[
    {id:'iw-sent',nome:'Sentinela de Iwa',rank:'C',nv:20,tipo:'nin',qtd:2,kanji:'岩',tecs:'Muralhas de pedra, pedradas',texto:'Fica parado no penhasco e levanta muro antes de você chegar perto.',jt:['Doryūheki','Doton: Iwa Tsubute','Kawarimi']},
    {id:'iw-bomba',nome:'Jounin da Divisão de Explosivos',rank:'A',nv:50,tipo:'nin',qtd:1,chefe:1,kanji:'爆',tecs:'Argila explosiva, soco explosivo',texto:'Arte é explosão, segundo ele. A divisão inteira pensa igual.',jt:['Bakuton: C1','Bakuton: Jiraiken','Doryūdan','Shunshin']},
  ]],
  ['Vilas menores',[
    {id:'vm-kusa',nome:'Ninja da Grama (Kusa)',rank:'C',nv:14,tipo:'gen',qtd:2,kanji:'草',tecs:'Ilusão no capim alto, kunai envenenada',texto:'Some no mato alto. Prefere armadilha a briga.',jt:['Kanashibari no Jutsu','Kasumi Jūsha','Kawarimi']},
    {id:'vm-taki',nome:'Ninja da Cachoeira (Taki)',rank:'C',nv:18,tipo:'nin',qtd:2,kanji:'滝',tecs:'Suiton, emboscada debaixo d’água',texto:'Vila pequena e desconfiada. Ataca de dentro do rio.',jt:['Suiton: Teppōdama','Mizu Bunshin','Kawarimi']},
    {id:'vm-yuki',nome:'Ninja da Neve com armadura de chakra',rank:'B',nv:34,tipo:'tai',qtd:1,chefe:1,kanji:'雪',tecs:'Armadura que segura ninjutsu, gelo',texto:'A armadura do País da Neve engole parte do chakra dos jutsus que acertam nela.',jt:['Hyōton: Hyōgan Dōmu','Raiton no Yoroi','Shunshin']},
    {id:'vm-oto',nome:'Mercenário da Vila do Arroz',rank:'C',nv:16,tipo:'ken',qtd:3,kanji:'米',tecs:'Lâminas curtas, trabalha em bando',texto:'Vila pobre que aluga ninja pra qualquer um. Ninguém pergunta o serviço.',jt:['Shunshin','Kawarimi']},
  ]],
  ['Akatsuki (ameaça de arco)',[
    {id:'ak-deidara',nome:'Deidara',rank:'S',nv:76,tipo:'nin',qtd:1,chefe:2,kanji:'爆',tecs:'Argila explosiva C1 a C4, pássaro de argila (voa)',texto:'Ex-ninja de Iwa. Acha que arte é um instante que explode. Luta voando e longe.',jt:['Bakuton: C1','Bakuton: Jiraiken','Doryūheki','Kawarimi'],segredo:'C4 Karura: nuvem de bombas microscópicas que só o Sharingan enxerga. O mestre decide quando ele usa.'},
    {id:'ak-sasori',nome:'Sasori da Areia Vermelha',rank:'S',nv:80,tipo:'nin',qtd:1,chefe:2,kanji:'蠍',tecs:'Marionetes com veneno, Hiruko, Terceiro Kazekage',texto:'Marionetista de Suna que virou marionete. Tudo nele tem veneno.',jt:['Dokugiri','Satetsu Shigure','Satetsu Kesshū','Kawarimi'],segredo:'O único ponto vivo é o coração no peito do corpo de marionete. Usa a marionete do Terceiro Kazekage (Areia de Ferro).'},
    {id:'ak-hidan',nome:'Hidan',rank:'S',nv:72,tipo:'ken',qtd:1,chefe:2,kanji:'邪',tecs:'Foice tripla, ritual de Jashin',texto:'Imortal fanático. Xinga a luta inteira e reza depois de matar.',jt:['Mikazuki no Mai','Shunshin','Kawarimi'],segredo:'Se provar o sangue do alvo e pisar no círculo, o dano que ele toma vai pro alvo. Não morre: só selando ou enterrando.'},
    {id:'ak-kakuzu',nome:'Kakuzu',rank:'S',nv:82,tipo:'nin',qtd:1,chefe:3,kanji:'角',tecs:'Cinco corações, fios, todos os elementos',texto:'Caçador de recompensas da Akatsuki. Só pensa em dinheiro e em quanto vale a sua cabeça.',jt:['Katon: Gōka Messhitsu','Fūton: Atsugai','Raiton: Kuropansa','Doton: Kengan no Jutsu','Suiton Suishōha'],segredo:'Cinco corações: cada um é uma vida. Perde um, segue com o resto.'},
    {id:'ak-konan',nome:'Konan',rank:'S',nv:78,tipo:'nin',qtd:1,chefe:2,kanji:'紙',tecs:'Papel que vira lâmina, asa e explosivo',texto:'O anjo de Amegakure. Vira uma nuvem de papel e se monta de novo.',jt:['Shunshin','Kawarimi','Fūton: Kaze no Tate'],segredo:'Tem seiscentos bilhões de selos explosivos guardados no mar de papel.'},
  ]],
  ['Espadachins da Névoa',[
    {id:'ne-kushimaru',nome:'Kushimaru Kuriarare',rank:'A',nv:62,tipo:'ken',qtd:1,chefe:1,kanji:'針',tecs:'Nuibari (agulha longa com fio), Silent Killing',texto:'Costura as vítimas umas nas outras com a Nuibari. Usa máscara e não fala.',jt:['Silent Killing','Kirigakure','Shunshin']},
    {id:'ne-jinpachi',nome:'Jinpachi Munashi',rank:'A',nv:60,tipo:'ken',qtd:1,chefe:1,kanji:'爆',tecs:'Shibuki (espada de pergaminhos explosivos)',texto:'Cada golpe da Shibuki explode. Ele se diverte com a fumaça.',jt:['Bakuton: Jiraiken','Shunshin','Kawarimi']},
    {id:'ne-ameyuri',nome:'Ameyuri Ringo',rank:'A',nv:60,tipo:'ken',qtd:1,chefe:1,kanji:'牙',tecs:'Kiba (espadas gêmeas de relâmpago)',texto:'Dona anterior das Kiba. Rápida, sorridente e mais perigosa no chão molhado.',jt:['Raiton: Jibashi','Raiton: Kangekiha','Shunshin']},
    {id:'ne-mangetsu',nome:'Mangetsu Hōzuki',rank:'S',nv:72,tipo:'ken',qtd:1,chefe:2,kanji:'鬼',tecs:'Usa as sete espadas, vira água (Hōzuki)',texto:'O gênio da Névoa que dominou as sete espadas. O corpo vira água quando acertam ele.',jt:['Suiton: Teppōdama','Kirigakure','Mikazuki no Mai','Shunshin'],segredo:'Hidrificação: golpe físico sem chakra atravessa ele. Raiton desfaz a defesa.'},
  ]],
  ['Experimentos e mortos-vivos',[
    {id:'ex-selo',nome:'Cobaia com selo amaldiçoado',rank:'B',nv:32,tipo:'tai',qtd:1,chefe:1,kanji:'呪',tecs:'Selo nível 1, força e velocidade a mais',texto:'Fugiu de um laboratório do Som. O selo queima a pele quando ativa.',jt:['Shishi Rendan','Shunshin']},
    {id:'ex-zetsu',nome:'Zetsu branco',rank:'C',nv:22,tipo:'shi',qtd:4,kanji:'白',tecs:'Brota do chão, se agarra e suga chakra',texto:'Aparecem em grupo e não têm medo de morrer. Um se gruda em você e os outros cercam.',jt:['Moku Bunshin','Chakra Kyūshū']},
    {id:'ex-marionete',nome:'Marionete humana',rank:'B',nv:40,tipo:'nin',qtd:1,chefe:1,kanji:'傀',tecs:'Braços com lâmina, veneno, guarda o jutsu de quem era',texto:'Um ninja morto que virou boneco e ainda usa a técnica que tinha em vida.',jt:['Dokugiri','Satetsu Shigure']},
    {id:'ex-edo',nome:'Shinobi reanimado (Edo Tensei)',rank:'A',nv:50,tipo:'nin',qtd:1,chefe:1,kanji:'穢',tecs:'Corpo que se refaz, chakra infinito',texto:'Volta inteiro depois de cada golpe. Não quer lutar, mas o corpo obedece.',jt:['Doryūdan','Suiryūdan','Shunshin'],segredo:'Não morre: se regenera. Só para com selamento (Fūka Hōin, Shiki Fuin) ou matando quem invocou.'},
  ]],
  ['Feras · mais',[
    {id:'fe-lobo',nome:'Lobo gigante',rank:'C',nv:20,tipo:'tai',qtd:2,kanji:'狼',tecs:'Mordida, caça em dupla',texto:'Do tamanho de um cavalo. Um distrai e o outro morde por trás.'},
    {id:'fe-escorpiao',nome:'Escorpião do deserto',rank:'C',nv:16,tipo:'tai',qtd:2,kanji:'蠍',tecs:'Ferrão com veneno',texto:'Fica enterrado na areia até alguém pisar perto.',jt:['Dokugiri']},
    {id:'fe-corvo',nome:'Bando de corvos de genjutsu',rank:'C',nv:12,tipo:'gen',qtd:3,kanji:'烏',tecs:'Olhar que confunde',texto:'Corvos que olham fixo demais. Quem encara fica tonto.',jt:['Kanashibari no Jutsu']},
    {id:'fe-tubarao',nome:'Tubarão gigante',rank:'B',nv:34,tipo:'shi',qtd:1,chefe:1,kanji:'鮫',tecs:'Mordida, puxa pro fundo',texto:'Ataca barco pequeno. Sente sangue na água de longe.'},
    {id:'fe-serpente',nome:'Serpente invocada gigante',rank:'A',nv:60,tipo:'shi',qtd:1,chefe:2,kanji:'蛇',tecs:'Esmaga, engole, cauda',texto:'Invocação de alguém do Som. Grande o suficiente pra derrubar uma muralha.'},
  ]],
  ['Foras da lei · mais',[
    {id:'fl-gato',nome:'Capanga de magnata',rank:'D',nv:7,tipo:'tai',qtd:4,kanji:'棒',tecs:'Porrete, espada barata',texto:'Pago por dia. Foge quando o chefe foge.'},
    {id:'fl-veneno',nome:'Envenenador de aluguel',rank:'C',nv:18,tipo:'nin',qtd:1,kanji:'毒',tecs:'Névoa venenosa, agulhas',texto:'Prepara o veneno antes e espera o alvo cansar.',jt:['Dokugiri','Kawarimi','Shunshin']},
    {id:'fl-semsenhor',nome:'Samurai sem senhor',rank:'B',nv:40,tipo:'ken',qtd:1,chefe:1,kanji:'侍',tecs:'Iai, espada com chakra',texto:'Saiu do País do Ferro por desonra. Não usa jutsu, só a espada, e não precisa.',jt:['Iai','Mikazuki no Mai']},
  ]],
];
