/* ===== Banco do mestre: personagens da campanha, modelos de inimigo prontos e o que vai pro Cofre na primeira vez ===== */
const jtB=(n,ext)=>({n,m:'Iniciante',a:0,ma:0,...(ext?{ext:1}:{ini:1})});
const BANCO_FICHAS={
  reina:{id:"npc-reina",npc:1,nome:"Reina Sarutobi",idade:"31",vila:"Konoha",time:"Time 4",cla:"sarutobi",cls:"chi",nivel:50,patente:"Jounin",afin:"Katon · Suiton · Fūton · Doton",assin:2,livres:{agi:45,con:40,men:50,gen:10,tai:5},clsp:{nin:20,men:10},inv:"Óculos escuros, giz branco, quatro velas, caderno de campo",hist:"Jōnin do ramo menor dos Sarutobi. Domina fogo, água, vento e terra. Assumiu o Time 4 nesta primavera.",iniOk:1,est:{kanji:"四",cor:"#c9683a"},
    perks:{'Olho Analítico':2,'Memória Fotográfica':2,'Voz de Comando':1,'Controle Refinado':1,'Investigador':1,'Furtivo':1},jutsus:['Gōkakyū','Kasumi Enbu','Karyū Endan','Mizurappa','Suijinheki','Suiryūdan','Fūton: Kaze no Tate','Reppūshō','Shinkūha','Doryūheki','Doton: Retsudo Tenshō','Yomi Numa','Gōen no Jutsu','Shunshin','Kawarimi','Bunshin'].map(n=>({n,m:'Avançado',a:0,ma:0}))},
  arthur:{id:"npc-arthur",npc:1,nome:"Arthur Leywin",idade:"?",vila:"Konoha",time:"Time 12",cla:"semcla",cls:"bar",nivel:50,patente:"Jounin",afin:"Fūton",assin:2,livres:{gen:60,nin:45,cha:45,agi:45,con:35,tai:10,men:10},clsp:{gen:15,nin:5,cha:5,agi:5,con:5,tai:5},inv:"Espada reta sem marca de ferreiro, caderno de bolso, pacote de senbei",hist:"Entrou em Konoha já adulto, com autorização assinada pelo Terceiro. Sensei do Time 12.",iniOk:1,est:{kanji:"衡",cor:"#d9a441"},
    perks:{'Ilusão Sutil':2,'Reflexo da Ilusão':1,'Genjutsu Instantâneo':1,'Mente Fortaleza':1,'Passo Fantasma':1,'Gume de Aço':1},jutsus:['Magen: Kyōten Chiten','Kanashibari no Jutsu','Kokuangyō','Narakumi','Jubaku Satsu','Kai','Kaze no Yaiba','Kazekiri no Jutsu','Fūton: Kazekiri Senpū','Fūton: Kaze no Tate','Iai','Kage Buyō','Konoha Senpū','Shunshin','Kawarimi','Bunshin'].map(n=>({n,m:'Avançado',a:0,ma:0}))},
  hayato:{id:'npc-hayato',npc:1,nome:'Hayato Inuzuka',time:'Reserva',assin:0,idade:'12',vila:'Konoha',cla:'inuzuka',cls:'tai',nivel:12,patente:'Genin',afin:'Doton',livres:{con:16,cha:10,agi:6,men:4},clsp:{tai:15,con:10,agi:5},
    perks:{'Punho de Aço':1,'Coração de Mamute':1,'Passo Fantasma':1},jutsus:[jtB('Dynamic Entry'),jtB('Tsūga'),jtB('Doton: Iwa Tsubute',1)],iniOk:1,est:{kanji:'犬',cor:'#c0392b'}},
  shiori:{id:"npc-shiori",npc:1,nome:"Shiori Nara",idade:"12",vila:"Konoha",time:"Time 12",cla:"nara",cls:"gen",nivel:12,patente:"Genin",afin:"Suiton",assin:0,livres:{cha:12,con:14,agi:6,gen:4},clsp:{gen:20,cha:6,men:4},inv:"Travesseiro de viagem, carretel de linha preta, caderno de contas da farmácia Nara",hist:"Genin do clã Nara. Ajuda na farmácia da família e dorme em qualquer canto.",iniOk:1,est:{kanji:"影",cor:"#3f7a2a"},
    perks:{'Ilusão Sutil':1,'Prisão Duradoura':1,'Olho Analítico':1},jutsus:[jtB('Bunshin'),jtB('Kagemane no Jutsu'),jtB('Narakumi',1)]},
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
function lutadorDoBanco(k,lado){const {grupo,texto,segredo,tags,...f}=JSON.parse(JSON.stringify(BANCO_FICHAS[k]));f.ret=bancoFoto('f:'+k);const L=lutadorDeFicha(f,lado);L.fichaId=null;L.fichaNpc=f;L.ret=f.ret||'';L.bancoId=k;return L}

/* ---------- Cofre: na primeira vez que o mestre abre, entram os personagens, os modelos e as missões da sessão 1 ---------- */
const SEMENTE_V=5;
function sementeCofre(){
  /* o texto público é o de npc-historias.js; o segredo destes entra pelo Cofre (pacote konfusao-segredos), nunca por aqui */
  const ind=(k,tags)=>{const f=BANCO_FICHAS[k];return {id:'sem-'+k,pasta:'ind',nome:f.nome,img:'',kanji:f.est.kanji,tags,ver:'nome',texto:npcHistoria(f)?.pub||'',segredo:''}};
  const canon=Object.entries(BANCO_CANON).map(([k,f])=>{const {grupo,texto,segredo,tags,...ficha}=JSON.parse(JSON.stringify(f));return {id:'sem-'+k,pasta:'ind',nome:f.nome,img:'',kanji:f.est?.kanji||'忍',tags:tags||grupo,ver:'oculto',texto:texto||'',segredo:segredo||'',ficha}});
  return [
    ...canon,
    ind('reina','sensei · Time 4 · Sarutobi'),
    ind('arthur','sensei · Time 12 · sem clã'),
    ind('hayato','genin · reserva · Inuzuka'),
    ind('shiori','genin · Time 12 · Nara'),
    ...sementeCivis(),
    ...bancoTodos().map(x=>({id:'sem-'+x.id,pasta:'ini',nome:x.nome,img:'',kanji:x.kanji,tags:'modelo pronto · rank '+x.rank,ver:'oculto',texto:x.texto,segredo:x.segredo||'',rank:x.rank,nv:x.nv,estilo:x.tipo,chefe:x.chefe||0,qtd:x.qtd||1,vida:0,tecs:x.tecs})),
    {id:'sem-mis-1a',pasta:'mis',nome:'O filho do comerciante',rank:'D',st:'aberta',data:'Sessão 1A',img:'',tags:'Time 4',ver:'nome',ryo:2000,niveis:0,part:[],
      texto:'Um comerciante de ervas da vila pede ajuda: o filho dele foi colher ervas na beira da floresta de manhã e não voltou. O time precisa achar o menino e trazer ele de volta antes de anoitecer.',
      segredo:''},
    {id:'sem-mis-1b',pasta:'mis',nome:'O mercador da fronteira',rank:'D',st:'aberta',data:'Sessão 1B',img:'',tags:'Time 12',ver:'nome',ryo:2000,niveis:0,part:[],
      texto:'Um mercador saiu com mantimentos pro posto de fronteira e não chegou. O time segue a estrada, acha a carroça e leva a carga até o posto.',
      segredo:''},
  ];
}
/* ---------- cofres já semeados ----------
   Troca só o que está igual ao texto que o site plantou. Qualquer coisa que o mestre editou fica como está. Pode rodar quantas vezes for.
   A comparação é por marca do texto: o texto antigo não precisa ficar guardado no código. */
const NOMES_ANTIGOS={'npc-reina':['Reina Yamanaka']};
const marcaTxt=s=>{let h=2166136261;for(const c of String(s||''))h=Math.imul(h^c.codePointAt(0),16777619)>>>0;return h.toString(36)+'.'+String(s||'').length};
const SEMENTE_MARCAS={"sem-reina":{"nome":"98gwwj.14","kanji":"jhx3zm.1","tags":"dwiomf.30","texto":"145155b.432"},"sem-arthur":{"nome":"14ehlvn.13","kanji":"1rwy9ua.1","tags":"n80ky4.30","texto":"f5j7ui.429"},"sem-hayato":{"nome":"fe0zs2.14","kanji":"1b1l9vv.1","tags":"19pshff.28","texto":"dg925p.300"},"sem-shiori":{"nome":"2rn7ph.11","kanji":"1vrzyos.1","tags":"1yrc2an.26","texto":"drsb6t.247"},"sem-mis-1a":{"tags":"jqzsv9.10"},"sem-mis-1b":{"tags":"1wfuylk.11"}};
const SEMENTE_SO_V5=new Set(['sem-c-raiga','sem-c-danzo','sem-npc-genpachi','sem-npc-heiji','sem-npc-taro','sem-npc-bunta','sem-npc-toki','sem-npc-construtor','sem-npc-daimyo','sem-npc-examinador']);
function migraItensCofre(itens){
  let n=0;const nova=new Map(sementeCofre().map(x=>[x.id,x]));
  /* dois modelos nasceram com o id sem-fl-samurai: o sem senhor ganha o id dele, sem perder o que o mestre mudou */
  {const D=itens.filter(x=>x?.id==='sem-fl-samurai');const y=D.find(x=>x.nome==='Samurai sem senhor')||(D.length>1?D[1]:null);if(y&&!itens.some(x=>x?.id==='sem-fl-semsenhor')){y.id='sem-fl-semsenhor';n++}}
  const canon2=new Map((typeof BANCO_CANON2!=='undefined'?BANCO_CANON2:[]).map(x=>[x.ficha.id,x.ficha]));
  for(const x of itens){
    if(!x||typeof x.id!=='string')continue;
    const M=Object.hasOwn(SEMENTE_MARCAS,x.id)&&SEMENTE_MARCAS[x.id],y=nova.get(x.id);
    if(M&&y)for(const c in M)if(x[c]!==y[c]&&marcaTxt(x[c])===M[c]){x[c]=y[c];n++}
    if(x.ficha&&/^sem-c2?-/.test(x.id)&&typeof NPC_CRU!=='undefined'){
      const id=x.ficha.id,pronta=y?.ficha||canon2.get(id);
      if(pronta&&Object.hasOwn(NPC_CRU,id)&&JSON.stringify(x.ficha)===NPC_CRU[id]){x.ficha=JSON.parse(JSON.stringify(pronta));n++}
    }
  }
  return n;
}
const cofreMigrado=new WeakSet();
function semeiaCofre(){
  if(typeof ARQ==='undefined'||!ehMestre()||typeof editaCofre!=='function'||!editaCofre())return;
  const de=ARQ.semente||0;let mudou=0;
  if(!cofreMigrado.has(ARQ.itens)){mudou=migraItensCofre(ARQ.itens);cofreMigrado.add(ARQ.itens)}
  if(de>=SEMENTE_V&&!mudou)return;
  let n=0;
  if(de<SEMENTE_V){
    const ids=new Set(ARQ.itens.map(x=>x.id));
    /* quem já tinha a semente 4 só recebe o que nasceu agora: o que o mestre apagou continua apagado */
    for(const x of [...sementeCofre(),...(typeof sementeArco==='function'?sementeArco():[])])if(!ids.has(x.id)&&(de<4||SEMENTE_SO_V5.has(x.id))){ARQ.itens.push(x);ids.add(x.id);n++}
    ARQ.semente=SEMENTE_V;
  }
  const a=arqPasta;if(arqPasta==='meu')arqPasta='ind';salvaArq();arqPasta=a;
  if(n)toast(n+' itens novos no Cofre, escondidos dos players');
}
/* acha item do Cofre pelo nome, aceitando o nome antigo de quem mudou de clã. prefere: começo de id que ganha no empate (o arco usa os dele) */
function achaCofre(nome,prefere=''){
  const q=semAcento(nome||'');if(!q)return null;
  const g=Object.entries(NOMES_ANTIGOS).map(([id,L])=>[...L,Object.values(BANCO_FICHAS).find(f=>f.id===id)?.nome||''].map(semAcento)).find(L=>L.includes(q))||[q];
  const L=(ARQ.itens||[]).filter(x=>g.includes(semAcento(x.nome)));
  return (prefere&&L.find(x=>String(x.id).startsWith(prefere)))||L.find(x=>semAcento(x.nome)===q)||L[0]||null;
}
/* ficha completa de um item do Cofre: a que está guardada nele ou a do banco. O mestre trocou estilo ou nível? O modelo se refaz nesse nível, e estilo trocado volta pro lutador simples. */
function fichaDoItem(x,nv){
  if(x?.ficha&&typeof x.ficha==='object')return JSON.parse(JSON.stringify(x.ficha));
  if(!x||!/^sem-/.test(x.id||''))return null;
  const k=x.id.slice(4);
  if(x.pasta!=='ini'&&Object.hasOwn(BANCO_FICHAS,k)){const {grupo,texto,segredo,tags,...f}=JSON.parse(JSON.stringify(BANCO_FICHAS[k]));return f}
  const b=bancoTodos().find(y=>y.id===k);if(!b||(x.estilo&&x.estilo!==b.tipo))return null;
  const f=fichaDoModelo(b,nv||x.nv);if(f)f.nome=x.nome||f.nome;return f;
}
/* marionete e ninken do NPC entram junto com ele */
function parceirosDoNpc(L){
  if(!AR||!L.fichaNpc)return;
  const ps=parceirosDaFicha(L.fichaNpc).filter(p=>p.tipo==='ninken'||p.tipo==='marionete');
  for(const p of ps){const m=lutadorDeParceiro(L.fichaNpc,p,L);if(L.escondido)m.escondido=true;if(L.camada)m.camada=L.camada;AR.comb.push(m)}
}
function chefiaLutador(L,chefe){const cn=+chefe&&CHEFE_NIVEIS[chefe-1];if(!cn)return L;L.chefe=true;L.st.vidaMax=Math.round(L.st.vidaMax*cn.vida);L.vida=L.st.vidaMax;if(cn.acao)L.st.acoes=Math.min(4,(L.st.acoes||1)+1);return L}
function lutadorNpc(f,lado,chefe){const L=lutadorDeFicha(f,lado);L.fichaId=null;L.fichaNpc=f;L.ret=f.ret||'';return chefiaLutador(L,chefe)}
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
