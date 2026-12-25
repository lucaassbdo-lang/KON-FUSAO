/* ===== EQUIPAMENTO QUE ACOMPANHA O PERSONAGEM =====
   Dados e regra pura: quem recebe o quê, modelos prontos, montagem da marionete, identidade e evolução.
   O mesmo arquivo roda no site e no servidor (catalogo-inicial.mjs). A tela fica em equip-escolha.js.

   Campos da peça em f.equipamento (os 7 antigos continuam valendo sozinhos):
     tipo, nome, modelo (texto), material (texto), alcance (texto), propriedade, detalhes
     eq      identidade da peça, nunca muda           origem  'classe:ken' | 'cla:<id>' | 'loja' | 'mestre'
     mid     modelo pronto que deu origem             ta/mat  tipo de arma e material da tabela
     pecas   peças da marionete                       art     desenho escolhido
     evo     {rank,cap}: melhoria aprovada pelo mestre  hist   [{t,em}] */

/* ---------- armas de assinatura ---------- */
/* alc = metros. Quem está no corpo a corpo comum bate a 2 m. arr = pode arremessar levando a propriedade junto. */
const EQ_ARMAS={
  tanto:     {n:'Tantō',      alc:2,arr:10,props:['precisa'],             mats:['leve','aco'],        arts:['arm-tanto-jade','arm-tanto','arm-tanto-cedro','arm-tanto-estojo'],uso:'Curta e certeira. Um fio de aço no cabo traz a lâmina de volta quando você arremessa.'},
  wakizashi: {n:'Wakizashi',  alc:2,arr:0, props:['precisa','perfurante'],mats:['leve','aco','negro'],arts:['arm-wakizashi','arm-wakizashi-cinza'],uso:'Espada curta de lugar apertado. Aceita os dois fios.'},
  ninjato:   {n:'Ninjatō',    alc:3,arr:0, props:['precisa'],             mats:['leve','aco'],        arts:['arm-ninjato-enfaixado'],uso:'Reta e leve, boa de sacar das costas.'},
  katana:    {n:'Katana',     alc:3,arr:0, props:['precisa','perfurante'],mats:['leve','aco','negro'],arts:['arm-katana','arm-katana-vigia','arm-katana-fio-rubro','arm-sabre-nuvem'],uso:'Equilíbrio. É a única espada longa que aceita Precisa ou Perfurante, e dá pra retemperar depois.'},
  nodachi:   {n:'Nodachi',    alc:4,arr:0, props:['perfurante'],          mats:['aco','negro'],       arts:['arm-nodachi'],uso:'Lâmina comprida, de duas mãos. Alcança antes e passa pela armadura.'},
  bastao:    {n:'Bastão',     alc:4,arr:0, props:['precisa'],             mats:['madeira','aco'],     arts:['arm-bo','arm-bastao-tres-secoes'],uso:'Mantém o inimigo longe e acerta com calma.'},
  kusarigama:{n:'Kusarigama', alc:5,arr:0, props:['precisa'],             mats:['aco'],               arts:['arm-kusarigama'],uso:'Foice com corrente. O maior alcance de todas.'},
  machado:   {n:'Machado',    alc:2,arr:10,props:['perfurante'],          mats:['aco','negro'],       arts:['arm-machadinha','arm-machado-espiral'],uso:'Racha proteção de perto e também voa.'},
  leque:     {n:'Leque de guerra',alc:3,arr:0,props:['precisa'],          mats:['leve','madeira'],    arts:['arm-leque-penas','arm-leque-ameixeira'],uso:'Esconde o golpe até o último instante.'},
  garra:     {n:'Garra de punho',alc:2,arr:0,props:['perfurante'],        mats:['aco','negro'],       arts:['arm-soqueira','arm-laminas'],uso:'Colada na mão. Ninguém precisa pegar de volta.'},
  outra:     {n:'Outra arma', alc:2,arr:0, props:['precisa','perfurante'],mats:['leve','aco','negro','madeira'],arts:['arm-lamina-sobrevivencia','arm-katanas-gemeas','arm-garrote'],uso:'A arma que só existe na sua história. Bate no corpo a corpo comum.'},
};
const EQ_MATS={
  leve:   {n:'Aço leve',        props:['precisa'],             tx:'Lâmina fina e rápida. Só aceita Precisa.'},
  aco:    {n:'Aço de Konoha',   props:['precisa','perfurante'],tx:'O aço de sempre. Aceita qualquer propriedade que a arma permita.'},
  negro:  {n:'Ferro negro',     props:['perfurante'],          tx:'Pesado, segura o fio no impacto. Só aceita Perfurante.'},
  madeira:{n:'Carvalho vermelho',props:['precisa'],            tx:'Madeira dura com ponta de metal. Só aceita Precisa.'},
};
const eqTem=(o,k)=>typeof k==='string'&&Object.hasOwn(o,k);
const eqProps=(ta,mat)=>{const a=eqTem(EQ_ARMAS,ta)?EQ_ARMAS[ta].props:['precisa','perfurante'],m=eqTem(EQ_MATS,mat)?EQ_MATS[mat].props:a;return a.filter(p=>m.includes(p))};

/* ---------- peças da marionete ----------
   Cada peça ocupa espaço (e) no casco. Casco e mecanismo são obrigatórios e só entra 1 de cada; a montagem pede pelo menos 1 arma.
   Dano, vida e fios seguem a regra da classe: 25 × Mente, 1.200 + 60 × Mente, 30 de chakra por turno. */
const EQ_ETAPAS=[['casco','Casco','殻','A estrutura. Diz quanto cabe e quanto ela aguenta.'],['mec','Mecanismo','機','O que move os golpes. É ele que dá a propriedade.'],['arma','Armas','刃','Cada arma instalada vira um comando na luta.'],['comp','Compartimentos','匣','Opcional. O que é de uso único recarrega fora de combate.']];
const EQ_PECAS={
  leve:   {g:'casco',n:'Casco de cipreste',cap:5,vida:-300,tx:'5 espaços e 300 de vida a menos.'},
  medio:  {g:'casco',n:'Casco de carvalho',cap:4,vida:0,   tx:'4 espaços, vida padrão.'},
  pesado: {g:'casco',n:'Casco reforçado',  cap:4,vida:300, tx:'4 espaços e 300 de vida a mais.'},
  mola:   {g:'mec',e:1,n:'Mola de precisão', prop:'precisa',   tx:'Os golpes dela ficam com a propriedade Precisa.'},
  torcao: {g:'mec',e:1,n:'Eixo de torção',   prop:'perfurante',tx:'Os golpes dela ficam com a propriedade Perfurante.'},
  laminas:{g:'arma',e:1,n:'Lâminas de antebraço',alc:2,corte:1,tx:'Corpo a corpo, 2 m.'},
  punho:  {g:'arma',e:1,n:'Punho de ferro',alc:2,tx:'Corpo a corpo, 2 m.'},
  gancho: {g:'arma',e:1,n:'Gancho de corrente',alc:5,nao:['laminas'],pq:'usa o mesmo antebraço das lâminas',tx:'Alcança até 5 m. Ocupa o antebraço, então não divide lugar com as lâminas.'},
  senbon: {g:'arma',e:2,n:'Lança-senbon',alc:15,dist:1,corte:1,nao:['painel'],pq:'o painel-escudo tapa a boca do lançador',tx:'À distância, até 15 m.'},
  painel: {g:'comp',e:2,n:'Painel-escudo',res:1,so:['medio','pesado'],pq:'o casco de cipreste não aguenta o peso',nao:['senbon'],tx:'A resistência dela passa a ser a sua Constituição inteira, em vez da metade.'},
  rede:   {g:'comp',e:2,n:'Rede de fios',usos:1,alc:5,cond:'Preso',nao:['veneno'],pq:'rede e veneno usam a mesma caixa do peito',tx:'1 vez por luta, até 5 m: golpe normal que deixa Preso por 2 turnos se tirar vida.'},
  veneno: {g:'comp',e:2,n:'Frasco de veneno',usos:1,cond:'Envenenado',pede:'corte',nao:['rede'],pq:'rede e veneno usam a mesma caixa do peito',tx:'1 vez por luta: golpe com a lâmina ou com o senbon que deixa Envenenado por 3 turnos se tirar vida.'},
};
const EQ_FIOS=30;
const eqDoGrupo=(pecas,g)=>(pecas||[]).filter(p=>eqTem(EQ_PECAS,p)&&EQ_PECAS[p].g===g);
const eqCapacidade=(pecas,evo)=>{const c=eqDoGrupo(pecas,'casco')[0];return c?EQ_PECAS[c].cap+(+evo?.cap||0):0};
const eqUsado=pecas=>(pecas||[]).reduce((s,p)=>s+(EQ_PECAS[p]?.e||0),0);
/* por que a peça p não entra nesta montagem (texto) ou '' */
function eqBarra(pecas,p,evo){
  const P=eqTem(EQ_PECAS,p)&&EQ_PECAS[p];if(!P)return 'Peça desconhecida.';
  const L=(pecas||[]).filter(x=>x!==p&&!(['casco','mec'].includes(P.g)&&EQ_PECAS[x]?.g===P.g)),casco=eqDoGrupo(L,'casco')[0];
  for(const x of L){const X=EQ_PECAS[x];if(P.nao?.includes(x)||X.nao?.includes(p))return `Não combina com ${X.n}: ${P.nao?.includes(x)?P.pq:X.pq}.`;
    if(P.g==='casco'&&X.so&&!X.so.includes(p))return `Tire ${X.n} antes: ${X.pq}.`}
  if(P.g!=='casco'){
    if(!casco)return 'Escolha o casco primeiro.';
    if(P.so&&!P.so.includes(casco))return `Não entra: ${P.pq}.`;
    if(P.pede==='corte'&&!L.some(x=>EQ_PECAS[x].corte))return 'Pede Lâminas de antebraço ou Lança-senbon.';
  }
  const cap=P.g==='casco'?P.cap+(+evo?.cap||0):eqCapacidade(L,evo),usa=eqUsado(L)+(P.e||0);
  if(usa>cap)return P.g==='casco'?`Só cabem ${cap} e a montagem usa ${usa}.`:`Falta espaço: pede ${P.e} e só sobra ${Math.max(0,cap-eqUsado(L))}.`;
  return '';
}
/* põe ou tira uma peça; casco e mecanismo trocam no lugar */
function eqTroca(pecas,p,evo){
  const L=[...(pecas||[])],P=EQ_PECAS[p];if(!P)return L;
  if(L.includes(p)){if(['casco','mec'].includes(P.g))return L;const R=L.filter(x=>x!==p);return R.filter(x=>EQ_PECAS[x].pede!=='corte'||R.some(y=>EQ_PECAS[y].corte))}
  if(eqBarra(L,p,evo))return L;
  return ['casco','mec'].includes(P.g)?[p,...L.filter(x=>EQ_PECAS[x].g!==P.g)]:[...L,p];
}
function eqFalta(pecas){return !eqDoGrupo(pecas,'casco').length?'Escolha um casco.':!eqDoGrupo(pecas,'mec').length?'Escolha um mecanismo.':!eqDoGrupo(pecas,'arma').length?'Instale pelo menos uma arma.':''}
/* lista vinda de fora vira montagem válida, sempre na mesma ordem; '' = não dá pra usar */
function eqMontagem(pecas,evo){
  const ord=Object.keys(EQ_PECAS),L=[...new Set((Array.isArray(pecas)?pecas:[]).filter(p=>eqTem(EQ_PECAS,p)))].sort((a,b)=>ord.indexOf(a)-ord.indexOf(b)),R=[];
  for(const p of L)if(!(['casco','mec'].includes(EQ_PECAS[p].g)&&eqDoGrupo(R,EQ_PECAS[p].g).length)&&!eqBarra(R,p,evo))R.push(p);
  return eqFalta(R)?null:R;
}
/* o que a montagem muda na conta da classe */
const marioneteAjuste=e=>{const L=e?.tipo==='marionete'&&Array.isArray(e.pecas)?e.pecas:[];return {vida:L.reduce((s,p)=>s+(EQ_PECAS[p]?.vida||0),0),resCheia:L.some(p=>EQ_PECAS[p]?.res)}};

/* ---------- modelos prontos ---------- */
const EQ_MODELOS=[
  {id:'ken-tanto',  tipo:'arma',ta:'tanto',  mat:'leve', prop:'precisa',   nome:'Tantō de Jade',      art:'arm-tanto-jade',estilo:'Rápido e perto',jeito:'Pra quem entra, corta e some. Também acerta de longe sem perder a propriedade.'},
  {id:'ken-katana', tipo:'arma',ta:'katana', mat:'aco',  prop:'precisa',   nome:'Katana do Vigia',    art:'arm-katana',estilo:'Equilibrado',jeito:'Pra quem ainda não sabe que espadachim vai ser. Serve pros dois caminhos.'},
  {id:'ken-nodachi',tipo:'arma',ta:'nodachi',mat:'negro',prop:'perfurante',nome:'Nodachi de Aprendiz',art:'arm-nodachi',estilo:'Longo e pesado',jeito:'Pra quem quer bater primeiro e não liga pra armadura do outro.'},
  {id:'ken-bastao', tipo:'arma',ta:'bastao', mat:'madeira',prop:'precisa', nome:'Bastão da Academia', art:'arm-bo',estilo:'Controle de espaço',jeito:'Pra quem segura a linha e protege quem está atrás.'},
  {id:'ken-kusari', tipo:'arma',ta:'kusarigama',mat:'aco',prop:'precisa',  nome:'Foice de Corrente',  art:'arm-kusarigama',estilo:'Meia distância',jeito:'Pra quem luta de fora do alcance e escolhe a hora de entrar.'},
  {id:'ken-machado',tipo:'arma',ta:'machado',mat:'negro',prop:'perfurante',nome:'Machadinha de Trilha',art:'arm-machadinha',estilo:'Bruto e direto',jeito:'Pra quem resolve de perto ou joga a machadinha e corre atrás.'},
  {id:'kug-ataque',  tipo:'marionete',pecas:['medio','torcao','laminas','senbon'],nome:'Corvo de Cipreste',art:'mar-corvo',papel:'Ataque',estilo:'Ataque',jeito:'Corta de perto e atira de longe. Enche os 4 espaços.'},
  {id:'kug-defesa',  tipo:'marionete',pecas:['pesado','mola','punho','painel'],nome:'Portão de Carvalho',art:'mar-muralha',papel:'Defesa',estilo:'Defesa',jeito:'Mais vida e mais resistência pra entrar na frente do golpe com o Escudo de Madeira.'},
  {id:'kug-controle',tipo:'marionete',pecas:['leve','mola','gancho','rede'],nome:'Aranha de Seis Fios',art:'mar-aranha',papel:'Controle',estilo:'Controle',jeito:'Alcança a 5 m e prende uma vez por luta. Frágil, e ainda sobra 1 espaço.'},
];
const eqModelo=id=>EQ_MODELOS.find(m=>m.id===id)||null;
const EQ_ARTES_MAR=['mar-corvo','mar-muralha','mar-aranha'];
const eqArtes=e=>e?.tipo==='marionete'?EQ_ARTES_MAR:[...new Set([...(EQ_ARMAS[e?.ta]||EQ_ARMAS.outra).arts])];
const EQ_NINKEN=[
  {id:'nin-corredor',n:'Corredor',art:'nin-corredor',w:{agi:.5,tai:.3,con:.2},estilo:'Velocidade',jeito:'Chega antes de você. Mais Agilidade.'},
  {id:'nin-guarda',n:'Guarda',art:'nin-guarda',w:{con:.5,tai:.4,agi:.1},estilo:'Resistência',jeito:'Aguenta ficar do seu lado. Mais Constituição.'},
  {id:'nin-farejador',n:'Farejador',art:'nin-farejador',w:{tai:.4,agi:.3,men:.3},estilo:'Rastreio',jeito:'Acha, avisa e morde. Mais Taijutsu e Mente.'},
];
/* reparte os pontos do ninken (1 por nível) sem sobrar nem faltar */
function eqReparte(tot,w){const ks=Object.keys(w).sort((a,b)=>w[b]-w[a]),o={};let r=tot;for(const k of ks){const v=Math.min(r,Math.floor(tot*w[k]));o[k]=v;r-=v}for(let i=0;r>0;i++,r--)o[ks[i%ks.length]]++;return o}

/* ---------- quem recebe o quê ----------
   t: 'escolha' (o ninja escolhe), 'fixo' (entra sozinho) ou 'nada'. obr: sem isso a origem não funciona. */
const EQ_ORIGENS={
  'classe:ken':{t:'escolha',req:'Uma arma pra usar a propriedade de assinatura',item:'Arma de assinatura',q:1,quando:'Na criação',obr:true,regra:'Dependência da Lâmina: desarmado, perde o +2 da classe, não apara e o dano físico cai pela metade.'},
  'classe:kug':{t:'escolha',req:'Uma marionete em campo',item:'Marionete de assinatura',q:1,quando:'Na criação. A segunda vem no Chūnin, pelo mestre',obr:true,regra:'O +2 da classe e o Escudo de Madeira só existem com a marionete na luta.'},
  'classe:tai':{t:'nada',regra:'Soco e chute são a arma.'},
  'classe:nin':{t:'nada',regra:'Selos Rápidos e Repertório usam só chakra.'},
  'classe:gen':{t:'nada',regra:'Camadas e Olhar Atento usam só chakra.'},
  'classe:shi':{t:'nada',regra:'Postura, Bastião e Peso do Escudo já estão na conta da ficha, sem item. Escudo de mão é aparência.'},
  'classe:chi':{t:'nada',regra:'Plano e Leitura de Combate são da cabeça.'},
  'classe:iya':{t:'nada',regra:'Palma Mística e Bisturi de Chakra são chakra na mão. Kit de remédio é opcional, na loja.'},
  'classe:bar':{t:'nada',regra:'Adaptação vem de levar golpe. Usa qualquer arma, sem depender de uma.'},
  'classe:kag':{t:'nada',regra:'A Bomba de Fumaça de 1 vez por luta já vem na classe e não gasta item.'},
  'cla:uchiha':{t:'nada',regra:'Sharingan e Katon não pedem objeto.'},
  'cla:uzumaki':{t:'fixo',req:'Pergaminho pra selar',item:'Pergaminho em branco',q:3,quando:'Na criação',obr:true,regra:'Fūnyū no Jutsu é técnica inicial e sela os objetos num pergaminho.'},
  'cla:senju':{t:'fixo',so:'Hiraishin no Jutsu',req:'Kunai com a marca',item:'Kunai marcada',q:3,quando:'Quando o mestre ensinar o Hiraishin no Jutsu',obr:false,regra:'O salto do Hiraishin vai até uma marca. O resto do clã não pede objeto.'},
  'cla:kaguya':{t:'nada',regra:'Shikotsumyaku: os ossos são as armas.'},
  'cla:yuki':{t:'nada',regra:'O gelo nasce do chakra. A água do lugar é cena.'},
  'cla:chinoike':{t:'nada',regra:'Usa o sangue da luta.'},
  'cla:hyuuga':{t:'nada',regra:'Punho Suave é mão aberta.'},
  'cla:namikaze':{t:'fixo',so:'Hiraishin no Jutsu',req:'Kunai com a marca',item:'Kunai marcada',q:3,quando:'Quando o mestre ensinar o Hiraishin no Jutsu',obr:false,regra:'O salto do Hiraishin vai até uma marca. As técnicas iniciais não pedem objeto.'},
  'cla:sarutobi':{t:'nada',regra:'O fogo sai da boca. Arma é gosto.'},
  'cla:haruno':{t:'nada',regra:'Força e cura vêm do controle de chakra.'},
  'cla:aburame':{t:'nada',regra:'A colmeia mora no corpo.'},
  'cla:inuzuka':{t:'escolha',req:'Um ninken com ficha própria',item:'Ninken',q:1,quando:'Na criação',obr:true,regra:'Ninken Parceiro é a passiva do clã, e Gatsūga, Jūjin Bunshin e Garōga exigem o cão na luta.'},
  'cla:nara':{t:'nada',regra:'A sombra já está no chão.'},
  'cla:akimichi':{t:'nada',regra:'Reserva Calórica vale 2 vezes por luta sem gastar item. As pílulas do clã são marco do mestre.'},
  'cla:yamanaka':{t:'nada',regra:'Tudo acontece na mente.'},
  'cla:kazekage':{t:'fixo',req:'Uma fonte de areia de ferro',item:'Cabaça de areia de ferro',q:1,quando:'Na criação',obr:true,regra:'Satetsu Shigure é técnica inicial e lança areia de ferro. A cabaça não gasta uso.'},
  'cla:hoshigaki':{t:'nada',regra:'Suiton e dentes. Nada na mão.'},
  'cla:semcla':{t:'nada',regra:'Sem herança e sem técnica que peça objeto.'},
};
/* item fixo de cada clã. acha = nome que já serve (ficha antiga); fixo = não é gasto e não vira comando na luta */
const EQ_FIXOS={
  uzumaki:{id:'per-branco',n:'Pergaminho em branco',q:3,t:'Sela até 5 objetos cada um com Fūnyū no Jutsu',art:'per-rolos-correia',acha:/pergaminho (em branco|de selamento|vazio)/i},
  kazekage:{id:'cabaca-ferro',n:'Cabaça de areia de ferro',q:1,t:'Fonte da areia de ferro do clã. Não gasta uso',art:'fer-cabaca',fixo:1,acha:/caba[çc]a|areia de ferro/i},
  namikaze:{id:'kunai-marca',n:'Kunai marcada',q:3,t:'Leva a marca do Hiraishin',art:'arm-kunai',acha:/kunai (marcada|do hiraishin|com selo)/i},
  senju:{id:'kunai-marca',n:'Kunai marcada',q:3,t:'Leva a marca do Hiraishin',art:'arm-kunai',acha:/kunai (marcada|do hiraishin|com selo)/i},
};
const eqArteSrc=(art,g)=>/^(mar|nin)-/.test(art||'')?`assets/equip/${g?'g/':''}${art}.webp`:`assets/loja/${g?'g/':''}${art}.webp`;

/* ---------- identidade ---------- */
const eqHash=t=>{let a=5381,b=52711;for(const c of String(t)){const n=c.codePointAt(0);a=(Math.imul(a,33)^n)>>>0;b=(Math.imul(b,31)+n)>>>0}return a.toString(36)+b.toString(36)};
/* mesma ficha + mesma origem = mesma identidade, em qualquer aparelho e quantas vezes rodar */
const eqId=(f,tag)=>'eq-'+eqHash((f?.id||'')+'|'+tag);
const EQ_RE_ID=/^eq-[a-z0-9]{1,24}$/,EQ_RE_OR=/^((classe|cla):[a-z]{2,20}|loja|mestre)$/;
const eqAnota=(e,t,em)=>{e.hist=[...(e.hist||[]),{t:String(t).slice(0,140),em:Math.max(0,Math.round(+em)||0)}].slice(-40);return e};
/* chamada por validaEquipamento: confere e devolve os campos novos junto dos antigos */
function completaEquip(o,e){
  if(EQ_RE_ID.test(e.eq||''))o.eq=e.eq;
  if(EQ_RE_OR.test(e.origem||''))o.origem=e.origem;
  if(eqModelo(e.mid)?.tipo===o.tipo)o.mid=e.mid;
  if(typeof e.art==='string'&&/^(arm|mar)-[a-z0-9-]{1,40}$/.test(e.art)&&(o.tipo==='marionete')===e.art.startsWith('mar-'))o.art=e.art;
  const evo={};if(['C','B','A','S'].includes(e.evo?.rank))evo.rank=e.evo.rank;if(o.tipo==='marionete'&&+e.evo?.cap>0)evo.cap=1;
  if(Object.keys(evo).length)o.evo=evo;
  if(o.tipo==='arma'&&eqTem(EQ_ARMAS,e.ta)){
    const A=EQ_ARMAS[e.ta];o.ta=e.ta;
    if(A.mats.includes(e.mat)&&eqProps(e.ta,e.mat).length){o.mat=e.mat;o.material=o.material||EQ_MATS[e.mat].n}
    const P=eqProps(o.ta,o.mat);if(!P.includes(o.propriedade))o.propriedade=P[0];
    if(e.ta!=='outra'||!o.modelo)o.modelo=A.n;o.alcance=A.alc+' m'+(A.arr?`, ou ${A.arr} m arremessada`:'');
  }
  if(o.tipo==='marionete'){
    const L=eqMontagem(e.pecas,o.evo);
    if(L){o.pecas=L;o.propriedade=EQ_PECAS[eqDoGrupo(L,'mec')[0]].prop;o.alcance=Math.max(...eqDoGrupo(L,'arma').map(p=>EQ_PECAS[p].alc))+' m';o.material=o.material||EQ_PECAS[eqDoGrupo(L,'casco')[0]].n;o.modelo=o.modelo||'Montagem própria'}
  }
  if(Array.isArray(e.hist)){const H=e.hist.filter(h=>h&&typeof h.t==='string'&&h.t.trim()).slice(-40).map(h=>({t:h.t.slice(0,140),em:Math.max(0,Math.round(+h.em)||0)}));if(H.length)o.hist=H}
  return o;
}
const eqFechado=e=>!!(e&&e.eq&&(e.ta||e.pecas)); /* a parte de regra já foi concedida: daqui pra frente é com o mestre */
const eqValida=e=>validaEquipamento({cls:e?.tipo==='marionete'?'kug':'ken'},e);
/* modelo pronto → peça. Numa peça que já existe, nome batizado, história, identidade, histórico e melhoria ficam. */
function usaModelo(f,mid,atual){
  const m=eqModelo(mid);if(!m||m.tipo!==classeEquipamento(f))return null;
  const velho=atual&&atual.tipo===m.tipo?atual:null,nomes=new Set(EQ_MODELOS.map(x=>x.nome));
  const base={tipo:m.tipo,nome:velho&&velho.nome&&!nomes.has(velho.nome)?velho.nome:m.nome,modelo:m.papel||'',material:'',alcance:'',propriedade:m.prop||'precisa',detalhes:velho?.detalhes||'',mid:m.id,art:m.art};
  if(m.tipo==='arma')Object.assign(base,{ta:m.ta,mat:m.mat});else base.pecas=m.pecas;
  for(const k of ['eq','origem','hist','evo'])if(velho?.[k])base[k]=velho[k];
  return validaEquipamento(f,base);
}
/* a peça entra na ficha uma vez só. Rodar de novo não muda nada. */
function concedeEquip(f,agora,motivo){
  const e=validaEquipamento(f,f.equipamento);if(!e)return false;
  if(e.eq){f.equipamento=e;return false}
  const tag='classe:'+f.cls;e.eq=eqId(f,tag);e.origem=tag;f.equipamento=eqAnota(e,motivo||'Recebida na criação da ficha',agora);return true;
}
/* salva por cima da mesma peça e escreve no histórico só o que mudou */
function trocaEquip(f,novo,agora,quem=''){
  const v=validaEquipamento(f,f.equipamento),n=validaEquipamento(f,novo);if(!n)return null;
  if(v){for(const k of ['eq','origem','hist','evo'])if(v[k]&&!n[k])n[k]=v[k];n.hist=v.hist;if(!n.hist)delete n.hist;
    const L=[];
    if(v.nome!==n.nome)L.push(`Novo nome: ${v.nome} → ${n.nome}`);
    if(v.ta!==n.ta||v.modelo!==n.modelo)L.push(`Tipo: ${v.modelo||'livre'} → ${n.modelo}`);
    if(v.propriedade!==n.propriedade)L.push(`Propriedade: ${propriedadesEquipamento[v.propriedade][0]} → ${propriedadesEquipamento[n.propriedade][0]}`);
    if(String(v.pecas||'')!==String(n.pecas||''))L.push('Peças: '+(n.pecas||[]).map(p=>EQ_PECAS[p].n).join(', '));
    for(const t of L)eqAnota(n,quem?t+' ('+quem+')':t,agora)}
  f.equipamento=n;concedeEquip(f,agora,'Registrada na ficha');return f.equipamento;
}

/* ---------- mudou de classe: a peça espera guardada em f.equipGuard e volta a mesma ---------- */
function alinhaEquip(f){
  if(!f||typeof f!=='object')return f;
  const tipo=classeEquipamento(f);let G=(Array.isArray(f.equipGuard)?f.equipGuard:[]).map(eqValida).filter(Boolean);
  const vale=e=>e&&typeof e==='object'?eqValida(e):null,atual=vale(f.equipamento);
  if(atual&&atual.tipo!==tipo){if(!G.some(x=>x.tipo===atual.tipo))G.push(atual);delete f.equipamento}
  if(tipo&&!f.equipamento){const i=G.findIndex(x=>x.tipo===tipo);if(i>=0)f.equipamento=G.splice(i,1)[0]}
  if(G.length)f.equipGuard=G.slice(0,4);else delete f.equipGuard;
  return f;
}

/* ---------- itens fixos e ninken ---------- */
function kitFixo(f){
  const k=eqTem(EQ_FIXOS,f?.cla)?EQ_FIXOS[f.cla]:null,o=EQ_ORIGENS['cla:'+f?.cla];
  if(!k||o?.so&&!(f.jutsus||[]).some(j=>nomeJutsu(j?.n)===o.so))return null;
  return {...k,origem:'cla:'+f.cla,eq:eqId(f,'cla:'+f.cla+'|'+k.id)};
}
const eqNinkens=f=>(Array.isArray(f?.parceiros)?f.parceiros:[]).filter(p=>p?.tipo==='ninken');
/* o que a origem promete e a ficha ainda não tem */
function kitPendente(f){
  const L=[],k=kitFixo(f);
  if(k&&!(f.itens||[]).some(i=>i&&(i.eq===k.eq||k.acha.test(String(i.n||'')))))L.push({que:'item',...k});
  if(f?.cla==='inuzuka'&&!eqNinkens(f).length)L.push({que:'ninken',n:'Ninken',origem:'cla:inuzuka'});
  return L;
}
function entregaItem(f,agora){
  const k=kitPendente(f).find(x=>x.que==='item');if(!k)return false;
  f.itens=[...(f.itens||[]),{n:k.n,q:k.q,t:k.t,eq:k.eq,origem:k.origem,mid:k.id,...(k.fixo?{fixo:1}:{})}];return true;
}
function criaNinken(f,mid,nome){
  const m=EQ_NINKEN.find(x=>x.id===mid);if(!m||f?.cla!=='inuzuka')return null;const nv=Math.max(1,Math.min(100,Math.round(+f.nivel)||1));
  return {id:'nk'+eqHash((f.id||'')+'|ninken').slice(0,12),nome:String(nome||'').trim().slice(0,60)||'Ninken',tipo:'ninken',nv,at:eqReparte(nv,m.w),ret:eqArteSrc(m.art,1),notas:m.estilo+'. '+m.jeito,cls:'tai',eq:eqId(f,'cla:inuzuka|ninken'),origem:'cla:inuzuka',mid:m.id};
}
function entregaNinken(f,mid,nome){
  if(eqNinkens(f).length)return false;const n=criaNinken(f,mid,nome);if(!n)return false;f.parceiros=[...(f.parceiros||[]),n];return true;
}
/* ficha antiga: liga o que já existe à origem certa antes de oferecer qualquer coisa. Pode rodar quantas vezes for. */
function vinculaEquip(f){
  if(!f||typeof f!=='object')return false;const antes=JSON.stringify([f.equipamento,f.equipGuard,f.itens,f.parceiros]);
  alinhaEquip(f);
  concedeEquip(f,f.em||0,'Já era sua: vinculada à ficha');
  const k=kitFixo(f);
  if(k&&!(f.itens||[]).some(i=>i?.eq===k.eq)){const i=(f.itens||[]).findIndex(x=>x&&k.acha.test(String(x.n||'')));if(i>=0)f.itens=f.itens.map((x,j)=>j===i?{...x,eq:k.eq,origem:k.origem}:x)}
  if(f.cla==='inuzuka'){const L=eqNinkens(f),eq=eqId(f,'cla:inuzuka|ninken');if(L.length&&!L.some(p=>p.eq===eq))f.parceiros=f.parceiros.map(p=>p===L[0]?{...p,eq,origem:'cla:inuzuka'}:p)}
  return JSON.stringify([f.equipamento,f.equipGuard,f.itens,f.parceiros])!==antes;
}
/* o que só o mestre resolve */
function conflitosEquip(f){
  const L=[],e=validaEquipamento(f,f?.equipamento);
  if(e&&(f.itens||[]).some(i=>i&&String(i.n||'').trim().toLowerCase()===e.nome.toLowerCase()))L.push(`Tem um item chamado "${e.nome}" na bolsa. Se for a mesma arma, tire o da bolsa: a peça da ficha é a que vale.`);
  if(f?.cla==='inuzuka'&&eqNinkens(f).length>1)L.push(`Tem ${eqNinkens(f).length} ninken em Parceiros. O clã dá um só: ${eqNinkens(f).find(p=>p.eq)?.nome||eqNinkens(f)[0].nome} ficou como o do clã.`);
  const mar=(f?.parceiros||[]).filter(p=>p?.tipo==='marionete');
  if(e?.tipo==='marionete'&&mar.length)L.push(`Além de ${e.nome}, tem ${mar.length} marionete${mar.length>1?'s':''} em Parceiros. Confira se não é a mesma.`);
  return L;
}

/* ---------- na luta ---------- */
/* só o que a luta usa: história e histórico ficam na ficha */
const equipNaLuta=e=>{const o={};for(const k of ['tipo','nome','modelo','propriedade','eq','ta','pecas','evo'])if(e?.[k]!==undefined)o[k]=e[k];return o};
/* os comandos que a peça dá. Só eles levam a propriedade (assinatura:true). */
function golpesDoEquip(e){
  if(!e||!eqTem(propriedadesEquipamento,e.propriedade))return [];
  const P=propriedadesEquipamento[e.propriedade][0],g=(k,n,alc,x={})=>({k,tipo:'arma',nomeTec:'',n,ic:'刃',sub:P+(alc?` · ${alc} m`:''),assinatura:true,...(alc?{alc}:{}),...x});
  if(e.tipo==='arma'){const A=eqTem(EQ_ARMAS,e.ta)?EQ_ARMAS[e.ta]:null;return [g('assinatura',e.nome,A?.alc),...(A?.arr?[g('assinatura-arr','Arremessar '+e.nome,A.arr,{distancia:true,ic:'➶'})]:[])]}
  if(!e.pecas)return [g('assinatura','Ataque de '+e.nome)];
  const armas=eqDoGrupo(e.pecas,'arma'),corte=armas.find(p=>EQ_PECAS[p].corte);
  return [...armas.map((p,i)=>{const x=EQ_PECAS[p];return g(i?'mq-'+p:'assinatura',x.n,x.alc,{nomeTec:x.n,...(x.dist?{distancia:true,ic:'➶'}:{})})}),
    ...eqDoGrupo(e.pecas,'comp').filter(p=>EQ_PECAS[p].cond).map(p=>{const x=EQ_PECAS[p],b=x.pede?EQ_PECAS[corte]:x;return g('mq-'+p,x.n,b?.alc,{nomeTec:x.n,item:'mq-'+p,conds:[x.cond],ic:'匣',sub:`1 vez por luta · ${x.cond} · ${P}`,txt:x.tx,...(b?.dist?{distancia:true}:{})})})];
}
/* mecanismo de uso único entra como item da marionete: o motor já desconta e já trava em zero */
const itensDaMarionete=e=>eqDoGrupo(e?.tipo==='marionete'?e.pecas:[],'comp').filter(p=>EQ_PECAS[p].usos).map(p=>({id:'mq-'+p,n:EQ_PECAS[p].n,nota:EQ_PECAS[p].tx,usos:EQ_PECAS[p].usos,q0:EQ_PECAS[p].usos,cat:'mecanismo'}));
/* alcance do comando, pro aviso de distância do mapa */
function alcanceEquip(autor,acao){
  if(!acao?.assinatura)return null;const c=golpesDoEquip(autor?.st?.equipamento).find(g=>(g.item||'')===(acao.item||'')&&g.nomeTec===(acao.nomeTec||'')&&!!g.distancia===!!acao.distancia);
  return c?.alc||null;
}

/* ---------- evolução: o mestre decide ----------
   Usa a escala que já existe na loja (peso por rank) e o nível que a árvore de jutsus pede pro mesmo rank. Nada sobe sozinho. */
const EQ_NV={C:5,B:15,A:30,S:50},EQ_AS={C:0,B:0,A:1,S:2},EQ_CUSTO={prop:1000,peca:500,cap:8000};
function opcoesEvolucao(f,e){
  e=validaEquipamento(f,e||f?.equipamento);if(!e)return [];
  const L=[],nv=+f.nivel||1,as=+f.assin||0,r0=e.evo?.rank||'D',r=['D','C','B','A','S'][['D','C','B','A','S'].indexOf(r0)+1],mar=e.tipo==='marionete',com=evo=>({...e,evo:{...(e.evo||{}),...evo}});
  if(r)L.push({k:'rank',v:r,n:(mar?'Reforçar os golpes: rank ':'Reforjar: rank ')+r,custo:LOJA_PRECO[r],depois:com({rank:r}),
    req:[{t:'Nível '+EQ_NV[r],ok:nv>=EQ_NV[r]},...(EQ_AS[r]?[{t:'Maestria da assinatura '+['','Intermediária','Avançada'][EQ_AS[r]],ok:as>=EQ_AS[r]}]:[])],
    tx:`O golpe com a peça passa a bater × ${String(LOJA_PESO_ARMA[r]).replace('.',',')}, igual a uma arma rank ${r} da loja.${mar?'':' Não soma com a arma da loja que estiver na mão: vale o maior.'}`});
  if(!mar)for(const p of (e.ta?eqProps(e.ta,e.mat):['precisa','perfurante']))if(p!==e.propriedade)L.push({k:'prop',v:p,n:'Retemperar: '+propriedadesEquipamento[p][0],custo:EQ_CUSTO.prop,depois:{...e,propriedade:p},req:[],tx:`Troca ${propriedadesEquipamento[e.propriedade][0]} por ${propriedadesEquipamento[p][0]}. Não soma as duas.`});
  if(mar&&e.pecas&&!e.evo?.cap)L.push({k:'cap',v:1,n:'Ampliar o casco',custo:EQ_CUSTO.cap,depois:com({cap:1}),req:[{t:'Nível 26',ok:nv>=26}],tx:'Mais 1 espaço pra peças. O espaço vem vazio.'});
  return L;
}
/* aplica com a peça na mesma identidade. forca = o mestre dispensou o requisito; cobra = tira o ryō da ficha */
function evoluiEquip(f,k,v,{agora=0,forca=false,cobra=true}={}){
  const o=opcoesEvolucao(f).find(x=>x.k===k&&String(x.v)===String(v));if(!o)return {erro:'Essa melhoria não serve mais pra peça de agora.'};
  const falta=o.req.filter(x=>!x.ok);if(falta.length&&!forca)return {erro:'Falta: '+falta.map(x=>x.t).join(', ')+'.'};
  return eqAplica(f,o.depois,o.n,cobra?o.custo:0,agora);
}
function trocaPecas(f,pecas,{agora=0,cobra=true}={}){
  const e=validaEquipamento(f,f.equipamento),L=e?.tipo==='marionete'?eqMontagem(pecas,e.evo):null;if(!L)return {erro:'Essa montagem não fecha.'};
  const novas=L.filter(p=>!(e.pecas||[]).includes(p));if(!novas.length&&L.length===(e.pecas||[]).length)return {erro:'Nada mudou na montagem.'};
  return eqAplica(f,{...e,pecas:L},'Peças: '+L.map(p=>EQ_PECAS[p].n).join(', '),cobra?novas.length*EQ_CUSTO.peca:0,agora);
}
function eqAplica(f,depois,txt,custo,agora){
  if(custo>(+f.ryo||0))return {erro:`Faltam ${custo-(+f.ryo||0)} ryō.`};
  const n=validaEquipamento(f,depois);if(!n)return {erro:'A peça não aceitou a mudança.'};
  if(!n.eq){n.eq=eqId(f,'classe:'+f.cls);n.origem='classe:'+f.cls}
  f.equipamento=eqAnota(n,txt+(custo?` · ${custo} ryō`:''),agora);
  if(custo){f.ryo=(+f.ryo||0)-custo;f.ganhos=[...(f.ganhos||[]),{em:agora,tipo:'equipamento',valor:`−${custo} ryō`,motivo:`${n.nome}: ${txt}`}].slice(-300)}
  return {ok:true,custo};
}

/* ---------- servidor: o que o player pode mudar na própria peça ----------
   Nome, história e desenho são dele pra sempre. Tipo, propriedade, peças e melhoria, depois de concedidos, só o mestre. */
function equipDoPlayer(l,f){
  const a=l?.equipamento||null,limpa=e=>{const {evo,...r}=e;return r};
  if(l?.equipGuard===undefined)delete f.equipGuard;else f.equipGuard=l.equipGuard;
  if(!f.equipamento){if(a)f.equipamento=a;return f}
  if(!a){f.equipamento=limpa(f.equipamento);return f}
  if(f.equipamento.tipo!==a.tipo){f.equipamento=a;return f}
  const n=limpa(f.equipamento);if(a.evo)n.evo=a.evo;
  if(a.eq){n.eq=a.eq;n.origem=a.origem;const ja=new Set((a.hist||[]).map(h=>h.em+h.t));n.hist=[...(a.hist||[]),...(Array.isArray(n.hist)?n.hist:[]).filter(h=>h&&!ja.has(h.em+h.t))]}
  if(eqFechado(a))for(const k of ['propriedade','ta','mat','material','alcance','modelo','pecas','mid'])if(a[k]===undefined)delete n[k];else n[k]=a[k];
  f.equipamento=n;return f;
}
