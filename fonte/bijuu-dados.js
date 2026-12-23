/* ---------- Bijū selada (jinchūriki). Só o mestre sela; a seção só aparece na ficha de quem tem.
   Kurama entrou em 22/12 a pedido do Lucas (antes ficava fora). Números inteiros: % de chakra extra e % de vida por turno. ---------- */
const BIJUUS=[
  {id:'shukaku',n:'Shukaku',caudas:1,kj:'守',cor:'#c9a25a',el:['fuuton'],elTxt:'Areia (Fūton)',ck:15,regen:2,
    skill:{n:'Escudo de Areia da Bijū',txt:'Reação: a areia se mexe sozinha. Uma vez por rodada, ganha escudo igual a 10% da vida máxima ao ser atacado.'},
    passiva:'Insônia: dormir no meio da missão é arriscado, a bijū tenta tomar o controle.'},
  {id:'matatabi',n:'Matatabi',caudas:2,kj:'又',cor:'#4aa8ff',el:['katon'],elTxt:'Chamas azuis (Katon)',ck:20,regen:2,
    skill:{n:'Chama Fantasma',txt:'Katon de rank B que causa Queimadura e ignora 20% da resistência do alvo.'},
    passiva:'Fogo azul: técnicas de Katon custam 10% menos chakra.'},
  {id:'isobu',n:'Isobu',caudas:3,kj:'磯',cor:'#4fb7a6',el:['suiton'],elTxt:'Coral e água (Suiton)',ck:25,regen:3,
    skill:{n:'Casco de Coral',txt:'Uma vez por luta: o próximo golpe recebido tem o dano cortado pela metade.'},
    passiva:'Respira debaixo d’água e anda no fundo de rios sem teste.'},
  {id:'songoku',n:'Son Gokū',caudas:4,kj:'猿',cor:'#e0562a',el:['katon','doton'],elTxt:'Lava (Yōton)',ck:30,regen:3,
    skill:{n:'Punho de Lava',txt:'Golpe físico que causa Queimadura e derrete armadura: o alvo perde 20% da resistência por 2 turnos.'},
    passiva:'Pele quente: quem acerta corpo a corpo leva 5% do dano de volta.'},
  {id:'kokuo',n:'Kokuō',caudas:5,kj:'馬',cor:'#d7d2c8',el:['katon','suiton'],elTxt:'Vapor (Futton)',ck:35,regen:3,
    skill:{n:'Armadura de Vapor',txt:'Por 2 turnos: +20% dano físico e quem o acerta corpo a corpo fica Queimado.'},
    passiva:'Investida: +1 no dado do primeiro ataque de cada luta.'},
  {id:'saiken',n:'Saiken',caudas:6,kj:'犀',cor:'#9ad06a',el:['suiton'],elTxt:'Ácido e bolhas (Suiton)',ck:40,regen:4,
    skill:{n:'Bolhas Corrosivas',txt:'Jutsu em área curta: Envenena e reduz a resistência dos atingidos em 15% por 2 turnos.'},
    passiva:'Corpo viscoso: +2 no dado pra escapar de agarrões e prisões.'},
  {id:'chomei',n:'Chōmei',caudas:7,kj:'虫',cor:'#5fd1d9',el:['fuuton'],elTxt:'Escamas e voo (Fūton)',ck:45,regen:4,
    skill:{n:'Pó de Escamas',txt:'Nuvem que cega: inimigos na área levam −2 no próximo dado de ataque.'},
    passiva:'Asas de chakra: no modo, voa e ignora terreno.'},
  {id:'gyuki',n:'Gyūki',caudas:8,kj:'牛',cor:'#8a5ad6',el:['suiton','raiton'],elTxt:'Tinta e tentáculos (Suiton)',ck:50,regen:5,
    skill:{n:'Tentáculos da Bijū',txt:'Agarra até 2 alvos na zona curta: ficam Presos até passarem num teste DT 14.'},
    passiva:'Tinta: uma vez por luta, foge de uma prisão ou genjutsu sem teste.'},
  {id:'kurama',n:'Kurama',caudas:9,kj:'狐',cor:'#ff6a1f',el:['katon','fuuton'],elTxt:'Fogo e vento (Katon e Fūton)',ck:60,regen:5,
    skill:{n:'Bijūdama',txt:'Esfera de chakra puro, rank B e sem elemento: ignora 30% da resistência do alvo.'},
    passiva:'Ódio da raposa: sente intenção assassina. +2 no teste de perceber emboscada (cena) e nunca é pego de surpresa.'}];
const BIJUU_LACO=[[0,'Hostil','A bijū rosna por dentro. Entrar em estágio II ou mais pede teste DT 14 pra não perder o controle.'],
  [20,'Desconfiada','Ela empresta chakra a contragosto. Estágio III ou mais pede teste DT 12.'],
  [40,'Tolerante','Coopera nas lutas. +1% de regeneração por turno.'],
  [60,'Parceira','Conversa no mundo interior e avisa do perigo. +1% de regeneração e +1 no dado do modo.'],
  [80,'Unida','Acordo selado: libera o Controle da Bijū na Linhagem. +2% de regeneração.']];
/* nome de cada estágio do Além do Limite quando quem entra é jinchūriki */
const bijuuEstagios=b=>['Manto de 1 cauda',`Manto de ${Math.max(2,Math.ceil(b.caudas/2))} caudas`,`Manto completo · ${b.caudas} cauda${b.caudas>1?'s':''}`,'Forma parcial da bijū',`${b.n} completa`];
const bijuuDe=f=>f?.bijuu?.id&&BIJUUS.find(b=>b.id===f.bijuu.id)||null;
const lacoDe=f=>Math.max(0,Math.min(100,Math.round(+f?.bijuu?.laco||0)));
const lacoNivel=f=>[...BIJUU_LACO].reverse().find(([min])=>lacoDe(f)>=min);
/* chakra extra em fração (calc), regeneração em % da vida por turno (arena) */
const bijuuCk=f=>{const b=bijuuDe(f);return b?b.ck/100:0};
const bijuuRegen=f=>{const b=bijuuDe(f);if(!b)return 0;const l=lacoDe(f);return b.regen+(l>=80?2:l>=40?1:0)};
