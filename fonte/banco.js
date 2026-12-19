/* ===== Banco do mestre: personagens da campanha, modelos de inimigo prontos e o que vai pro Cofre na primeira vez ===== */
const jtB=(n,ext)=>({n,m:'Iniciante',a:0,ma:0,...(ext?{ext:1}:{ini:1})});
const BANCO_FICHAS={
  reina:{id:'npc-reina',nome:'Reina Yamanaka',idade:'31',vila:'Konoha',cla:'yamanaka',cls:'chi',nivel:50,patente:'Jounin',afin:'Doton',livres:{agi:45,con:40,cha:40,gen:15,tai:10},clsp:{nin:20,men:10},
    perks:{'Memória Fotográfica':2,'Olho Analítico':2,'Reserva Profunda':1,'Investigador':1,'Furtivo':1},jutsus:['Shintenshin no Jutsu','Shindenshin no Jutsu','Shinranshin no Jutsu','Doryūheki','Shunshin','Bunshin'].map(n=>({n,m:'Avançado',a:0,ma:0})),iniOk:1,est:{kanji:'心',cor:'#b58cff'}},
  arthur:{id:'npc-arthur',nome:'Arthur Leywin',idade:'?',vila:'Konoha',cla:'semcla',cls:'ken',nivel:50,patente:'Jounin',afin:'Fuuton',livres:{agi:70,con:50,tai:45,cha:45,nin:25,men:15},clsp:{agi:15,tai:15},
    perks:{'Dança das Lâminas':2,'Passo Fantasma':2,'Saque Relâmpago':1,'Reflexo de Gato':1},jutsus:['Kaze no Yaiba','Kazekiri no Jutsu','Fūton: Kazekiri Senpū','Shunshin','Kawarimi','Bunshin'].map(n=>({n,m:'Avançado',a:0,ma:0})),iniOk:1,est:{kanji:'剣',cor:'#d9a441'}},
  hayato:{id:'npc-hayato',nome:'Hayato Inuzuka',idade:'12',vila:'Konoha',cla:'inuzuka',cls:'tai',nivel:12,patente:'Genin',afin:'Doton',livres:{con:16,cha:10,agi:6,men:4},clsp:{tai:15,con:10,agi:5},
    perks:{'Punho de Aço':1,'Coração de Mamute':1,'Passo Fantasma':1},jutsus:[jtB('Dynamic Entry'),jtB('Tsūga'),jtB('Doton: Iwa Tsubute',1)],iniOk:1,est:{kanji:'犬',cor:'#c0392b'}},
  shiori:{id:'npc-shiori',nome:'Shiori Nara',idade:'12',vila:'Konoha',cla:'nara',cls:'gen',nivel:12,patente:'Genin',afin:'Suiton',livres:{cha:12,con:14,agi:6,gen:4},clsp:{gen:20,cha:6,men:4},
    perks:{'Ilusão Sutil':1,'Prisão Duradoura':1,'Olho Analítico':1},jutsus:[jtB('Bunshin'),jtB('Kagemane no Jutsu'),jtB('Narakumi',1)],iniOk:1,est:{kanji:'影',cor:'#3f7a2a'}},
};
/* modelos de inimigo: o nível já põe o bicho no rank certo (D até 10, C até 25, B até 45) */
const BANCO_NPC=[
  ['Bandidos e foras da lei',[
    {id:'band-d',nome:'Bandido de estrada',rank:'D',nv:6,tipo:'tai',qtd:3,kanji:'賊',tecs:'Faca, porrete, rede de pesca',texto:'Gente da estrada que rouba carroça e viajante. Foge quando metade do grupo cai.'},
    {id:'band-arm',nome:'Bandido armado',rank:'D',nv:8,tipo:'ken',qtd:2,kanji:'賊',tecs:'Espada enferrujada, kunai roubada',texto:'O que segura a espada no bando. Bate forte, defende mal.'},
    {id:'band-lider',nome:'Líder dos bandidos',rank:'C',nv:14,tipo:'ken',qtd:1,chefe:1,kanji:'頭',tecs:'Espada larga, bomba de fumaça',texto:'Chefe do bando. Usa os capangas de escudo e tenta fugir com o saque.'},
    {id:'ronin',nome:'Mercenário ronin',rank:'C',nv:16,tipo:'ken',qtd:1,kanji:'浪',tecs:'Iaijutsu (saque rápido), kunai',texto:'Samurai sem senhor, luta por dinheiro e cumpre o contrato até o fim.'},
    {id:'cacador',nome:'Caçador de recompensas',rank:'B',nv:28,tipo:'ken',qtd:1,kanji:'狩',tecs:'Corrente com peso, armadilhas, veneno paralisante',texto:'Persegue nomes do Bingo Book. Estuda o alvo antes de aparecer.'},
  ]],
  ['Ninjas',[
    {id:'ninja-desertor',nome:'Ninja desertor',rank:'C',nv:18,tipo:'nin',qtd:1,kanji:'抜',tecs:'Kawarimi, Bunshin, Katon: Gōkakyū',texto:'Chunin que largou a vila. Bandana riscada, sabe o básico muito bem.'},
    {id:'nevoa',nome:'Renegado da Névoa',rank:'B',nv:32,tipo:'nin',qtd:1,kanji:'霧',tecs:'Kirigakure, Suirō, Mizurappa',texto:'Ninja de Kiri. Abre a luta com névoa e caça quem fica sozinho.'},
    {id:'genin-rival',nome:'Genin rival',rank:'D',nv:10,tipo:'tai',qtd:1,kanji:'忍',tecs:'Konoha Reppu, Bunshin',texto:'Genin de outro time. Bom pra treino, aposta e exame chunin.'},
    {id:'ilusionista',nome:'Ilusionista errante',rank:'C',nv:20,tipo:'gen',qtd:1,kanji:'幻',tecs:'Narakumi, Kasumi Jūsha',texto:'Vende “sonhos” nas feiras. Prende quem olha demais.'},
  ]],
  ['Animais',[
    {id:'lobo',nome:'Lobo da floresta',rank:'D',nv:5,tipo:'tai',qtd:3,kanji:'狼',tecs:'Mordida, cerco em grupo',texto:'Caçam em matilha e cercam o mais lento.'},
    {id:'urso',nome:'Urso selvagem',rank:'C',nv:15,tipo:'shi',qtd:1,chefe:1,kanji:'熊',tecs:'Patada, investida',texto:'Bicho grande da floresta de treino. Aguenta muita pancada.'},
    {id:'cobra',nome:'Cobra gigante',rank:'B',nv:26,tipo:'shi',qtd:1,chefe:2,kanji:'蛇',tecs:'Bote, constrição, veneno',texto:'Vive nas ruínas do lado de fora da vila. Só come uma vez por mês.'},
  ]],
];
BANCO_NPC.push(...BANCO_NPC_MAIS,...BANCO_NPC_MAIS2);
Object.assign(BANCO_FICHAS,BANCO_CANON);
const bancoTodos=()=>BANCO_NPC.flatMap(([,L])=>L);
function bancoOpcoes(){
  const G={};for(const [k,f] of Object.entries(BANCO_FICHAS))(G[f.grupo||'Personagens da campanha']||=[]).push([k,f]);
  return Object.entries(G).map(([g,L])=>`<optgroup label="${esc(g)}">${L.map(([k,f])=>`<option value="f:${k}">${esc(f.nome)} · nv ${f.nivel}</option>`).join('')}</optgroup>`).join('')+
    BANCO_NPC.map(([g,L])=>`<optgroup label="${esc(g)}">${L.map(x=>`<option value="b:${x.id}">Rank ${x.rank} · ${esc(x.nome)} · nv ${x.nv}${x.qtd>1?' ×'+x.qtd:''}${x.chefe?' ★':''}</option>`).join('')}</optgroup>`).join('');
}
/* foto que o mestre guardou pro modelo (fica no aparelho/config) */
const bancoFoto=id=>(cfg.bancoFotos||{})[id]||'';
function bancoGuardaFoto(id,u){cfg.bancoFotos=cfg.bancoFotos||{};if(u)cfg.bancoFotos[id]=u;else delete cfg.bancoFotos[id];salvaCfg()}
function lutadorDoBanco(k,lado){const f=JSON.parse(JSON.stringify(BANCO_FICHAS[k]));f.ret=bancoFoto('f:'+k);const L=lutadorDeFicha(f,lado);L.fichaId=null;L.fichaNpc=f;L.ret=f.ret||'';L.bancoId=k;return L}

/* ---------- Cofre: na primeira vez que o mestre abre, entram os personagens, os modelos e as missões da sessão 1 ---------- */
const SEMENTE_V=4;
function sementeCofre(){
  const ind=(k,txt,seg,tags)=>{const f=BANCO_FICHAS[k];return {id:'sem-'+k,pasta:'ind',nome:f.nome,img:'',kanji:f.est.kanji,tags,ver:'nome',texto:txt,segredo:seg}};
  const canon=Object.entries(BANCO_CANON).map(([k,f])=>{const {grupo,texto,segredo,tags,...ficha}=JSON.parse(JSON.stringify(f));return {id:'sem-'+k,pasta:'ind',nome:f.nome,img:'',kanji:f.est?.kanji||'忍',tags:tags||grupo,ver:'oculto',texto:texto||'',segredo:segredo||'',ficha}});
  return [
    ...canon,
    ind('reina','Jounin de Konoha, nível 50, Yamanaka · Chisei. Calma, irônica e fala pouco. Os óculos escuros escondem que ela está sempre lendo quem está na sala. Mestra do time de Shiro, Kyomi e Hayato.\n\nVida 6.500 · Chakra 4.950 · Jutsu 1.860 · Genjutsu 780 · 2 ações · Doton\nPerks: Memória Fotográfica 2, Olho Analítico 2, Reserva Profunda 1, Investigador 1, Furtivo 1\nJutsus: Shintenshin, Shindenshin, Shinranshin, Doryūheki, Shunshin, Bunshin','Tem ordem do Hokage de relatar tudo que a Kyomi fizer com os ossos. Leu a mente da garota uma vez sem permissão e não gostou do que viu.','sensei · Time Reina · Yamanaka'),
    ind('arthur','Jounin de Konoha, nível 50, sem clã · Kenjutsu. Educado, cansado e muito observador. Aceito na vila há poucos anos por ordem direta do Hiruzen. Mestre do time de Luan, Tsubaki e Shiori.\n\nVida 7.000 · Chakra 5.000 · Arma 850 · Soco 600 · 2 ações · Fuuton\nPerks: Dança das Lâminas 2, Passo Fantasma 2, Saque Relâmpago 1, Reflexo de Gato 1\nJutsus: Kaze no Yaiba, Kazekiri no Jutsu, Fūton: Kazekiri Senpū, Shunshin, Kawarimi, Bunshin','É o Arthur do Termure. O chakra dele é uma imitação, e perto dele a energia em volta se apaga devagar. O círculo de grama seca da sessão 1B é ele.','sensei · Time Arthur · sem clã'),
    ind('hayato','Genin de 12 anos, Inuzuka · Taijutsu, Doton. Barulhento, competitivo e mais à vontade falando com o cachorro (Kogane) do que com gente. Último aprovado da turma, jura que vira chunin antes de todo mundo.\n\nVida 4.108 · Chakra 1.500 · Soco 297 · 1½ ação\nJutsus: Dynamic Entry, Tsūga, Doton: Iwa Tsubute','Na toca do menino da missão, o Kogane rosna pra um “cheiro de osso velho”.','genin · Time Reina · Inuzuka'),
    ind('shiori','Genin de 12 anos, Nara · Genjutsu, Suiton. Preguiçosa, reclama de tudo e dorme em qualquer canto, mas é a primeira a notar o detalhe errado na cena.\n\nVida 3.300 · Chakra 2.300 · Genjutsu 288 · Jutsu 216\nJutsus: Bunshin, Kagemane no Jutsu, Narakumi','O Kagemane dela não pega direito a sombra do Arthur. No círculo de grama seca, ela nota que lá dentro não tem sombra nenhuma.','genin · Time Arthur · Nara'),
    ...bancoTodos().map(x=>({id:'sem-'+x.id,pasta:'ini',nome:x.nome,img:'',kanji:x.kanji,tags:'modelo pronto · rank '+x.rank,ver:'oculto',texto:x.texto,segredo:x.segredo||'',rank:x.rank,nv:x.nv,estilo:x.tipo,chefe:x.chefe||0,qtd:x.qtd||1,vida:0,tecs:x.tecs})),
    {id:'sem-mis-1a',pasta:'mis',nome:'O filho do comerciante',rank:'D',st:'aberta',data:'Sessão 1A',img:'',tags:'Time Reina',ver:'nome',ryo:2000,niveis:0,part:[],
      texto:'Um comerciante de ervas da vila pede ajuda: o filho dele foi colher ervas na beira da floresta de manhã e não voltou. O time precisa achar o menino e trazer ele de volta antes de anoitecer.',
      segredo:'O menino está escondido numa toca, com medo. 2 ou 3 bandidos de estrada rondam a área (use o modelo Bandido de estrada). Depois da luta ele conta que viu “olhos brancos como ossos” na floresta.'},
    {id:'sem-mis-1b',pasta:'mis',nome:'O mercador da fronteira',rank:'D',st:'aberta',data:'Sessão 1B',img:'',tags:'Time Arthur',ver:'nome',ryo:2000,niveis:0,part:[],
      texto:'Um mercador saiu com mantimentos pro posto de fronteira e não chegou. O time segue a estrada, acha a carroça e leva a carga até o posto.',
      segredo:'A carroça está parada, os cavalos vivos e o mercador desacordado. Em volta, a grama está seca num círculo perfeito (é o Arthur). 2 ou 3 bandidos aparecem pra pegar a carga. O mercador acorda lembrando só de “um homem de cabelo cor de cobre”.'},
  ];
}
function semeiaCofre(){
  if(typeof ARQ==='undefined'||!ehMestre()||typeof editaCofre!=='function'||!editaCofre())return;
  if((ARQ.semente||0)>=SEMENTE_V)return;
  const ids=new Set(ARQ.itens.map(x=>x.id));let n=0;
  for(const x of [...sementeCofre(),...(typeof sementeArco==='function'?sementeArco():[])])if(!ids.has(x.id)){ARQ.itens.push(x);n++}
  ARQ.semente=SEMENTE_V;const a=arqPasta;if(arqPasta==='meu')arqPasta='ind';salvaArq();arqPasta=a;
  if(n)toast(n+' itens novos no Cofre: canônicos, modelos de inimigo e as missões do arco (escondidas dos players)');
}
setInterval(semeiaCofre,4000);

/* ---------- Ctrl+V com uma imagem: numa janela aberta, vira a foto do primeiro campo de imagem dela ---------- */
document.addEventListener('paste',e=>{
  const m=[...document.querySelectorAll('body>.modal')].pop();if(!m)return;
  const it=[...(e.clipboardData?.items||[])].find(i=>i.type.startsWith('image/'));if(!it)return;
  const f=it.getAsFile();if(!f)return;e.preventDefault();
  const inp=m.querySelector('input[type=file][accept^="image"]');
  if(inp){try{const dt=new DataTransfer();dt.items.add(f);inp.files=dt.files;inp.dispatchEvent(new Event('change',{bubbles:true}));toast('Foto colada');return}catch(x){}}
  m.dispatchEvent(new CustomEvent('rdcola',{detail:f}));toast('Foto colada');
});
