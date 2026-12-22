/* As mesmas regras são usadas no criador e na validação de fichas do Netlify. */
const nomeJutsu = n => Object.hasOwn(JT_ALIASES,n) ? JT_ALIASES[n] : n;
const jutsuPorNome = new Map(JT.map(j => [j[1], j]));
const infoJutsu = nome => jutsuPorNome.get(nomeJutsu(nome));
const naturezaJutsu = j => j?.[1]==='Suiton: Suidanha'?'suiton':Object.hasOwn(NATUREZAS_HIDEN,j?.[1]) ? NATUREZAS_HIDEN[j[1]] : j?.[0];
const afinidadesGarantidas = f => Object.hasOwn(ROLA.fixas, f?.cla) ? ROLA.fixas[f.cla] : [];
const afinidadesAlternativas = f => Object.hasOwn(ROLA.alternativas, f?.cla) ? ROLA.alternativas[f.cla] : [];
const herancaElemental = f => Object.hasOwn(HERANCAS, f?.cla) ? HERANCAS[f.cla] : '';
const chaveElemento = v => {
  const chave = String(v || '').normalize('NFD').replace(/\p{M}/gu, '').trim().toLowerCase();
  return chave === 'futon' ? 'fuuton' : chave;
};

const afinidadesEscritas = f => String(f?.afin || '').split(/[·,;/\n]+|\s+e\s+/i).map(e=>e.trim()).filter(Boolean);
/* elemento que a bijū selada empresta (o mestre sela; o servidor protege o campo) */
const BIJUU_EL={shukaku:['fuuton'],matatabi:['katon'],isobu:['suiton'],songoku:['katon','doton'],kokuo:['katon','suiton'],saiken:['suiton'],chomei:['fuuton'],gyuki:['suiton','raiton']};
function elsDe(f) {
  const salvas = afinidadesEscritas(f).map(chaveElemento);
  return [...new Set([...afinidadesGarantidas(f), ...salvas.filter(e => ELEM_JT.includes(e)), ...(BIJUU_EL[f?.bijuu?.id]||[])])];
}

function jtLiberado(j, f) {
  if (!j || (j[4] && j[4] !== f?.cla && !(j[1]==='Hiraishin no Jutsu'&&f?.cla==='senju'))) return false;
  const marco = Object.hasOwn(TECNICAS_COM_MARCO,j[1])&&nosLinhagem.get(TECNICAS_COM_MARCO[j[1]]);
  if (marco&&!etapasDaLinhagem(f,marco.t).has(marco.n[0]))return false;
  const natureza = naturezaJutsu(j);
  if (Object.hasOwn(NATUREZAS_KG,natureza)) return afinidadesEscritas(f).some(e=>chaveElemento(e)===natureza);
  return !ELEM_JT.includes(natureza) || elsDe(f).includes(natureza);
}

function fixosIniciais(f) {
  const base = Object.hasOwn(INI, f?.cla) ? INI[f.cla] : [];
  const escolas = elsDe(f);
  const proximos = f?.cla === 'senju' ? [escolas.includes('doton') ? 'Doryūheki' : 'Mizu Bunshin'] : [];
  return [...base, ...proximos].filter(n => jtLiberado(infoJutsu(n),f));
}

function vagasIniciais(f) {
  const vagas = Object.hasOwn(INI_ESC,f?.cla) ? INI_ESC[f.cla] : {};
  return [...Array(vagas.D||0).fill('D'), ...Array(vagas.C||0).fill('C')];
}

function opcoesJutsuInicial(f, rank = '', jaTem = []) {
  const usados = new Set([...fixosIniciais(f), ...jaTem.map(nomeJutsu)]);
  return JT.filter(j => !j[4] && ['D','C'].includes(j[2]) && (!rank || j[2] === rank) &&
    j[1] !== 'Kawarimi' && jtLiberado(j,f) && !usados.has(j[1]));
}

function revisaEscolhasIniciais(f) {
  const salvo = f._jx || {};
  const usados = [...(f._ja || [])];
  const esc = vagasIniciais(f).map((rank,i) => {
    const nome = nomeJutsu(salvo.esc?.[i]);
    if (!opcoesJutsuInicial(f,rank,usados).some(j => j[1] === nome)) return '';
    usados.push(nome);
    return nome;
  });
  const extra = nomeJutsu(salvo.ext);
  const ext = opcoesJutsuInicial(f,'',usados).some(j => j[1] === extra) ? extra : '';
  return { esc, ext };
}

function inicioAfinidades(f) {
  const garantidos = Math.max(1, afinidadesGarantidas(f).length);
  const n = Math.min(4, garantidos + (ROLA.garante[f.cla] || 0) + (ROLA.garante['cls_' + f.cls] || 0));
  return n;
}

function sorteiaAfinidades(f, { n, livre, herdado }, sorte = Math.random) {
  const disponiveis = [...ELEM_JT];
  const tira = lista => lista.splice(Math.floor(sorte() * lista.length),1)[0];
  const els = [...afinidadesGarantidas(f)];
  const alternativas = afinidadesAlternativas(f);
  const escolhida = alternativas.includes(herdado) ? herdado : alternativas.length ? tira([...alternativas]) : '';
  if (escolhida) els.push(escolhida);
  if (f.cla === 'semcla' && disponiveis.includes(livre)) els.push(livre);
  const resto = disponiveis.filter(e => !els.includes(e));
  while (els.length < n && resto.length) els.push(tira(resto));
  return { els, herdado: escolhida };
}

const kitApoio = new Set([
  'Kai','Henge','Bunshin','Mizu Bunshin','Mushi Bunshin','Mushi Kame no Jutsu','Kirigakure',
  'Kuchiyose','Shunshin','Kinobori','Suimen Hokō','Fūnyū no Jutsu','Shōsen','Saikan Chūshutsu',
  'Doryūheki','Suijinheki','Transferência de Chakra','Hakkeshō Kaiten',
  'Jūjin Bunshin','Bubun Baika no Jutsu','Mushi Yose no Jutsu','Shindenshin no Jutsu',
  'Raiton no Yoroi','Doton: Kengan no Jutsu','Fūton: Kaze no Tate','Moku Bunshin',
]);
const NATUREZAS_KG = {mokuton:1,yoton:1,futton:1,bakuton:1,ranton:1,shakuton:1};
const elementoDoKit = (j,f) => { const n=naturezaJutsu(j); return elsDe(f).includes(n) || Object.hasOwn(NATUREZAS_KG,n) || (n==='hyoton'&&f?.cla==='yuki') || (n==='jiton'&&f?.cla==='kazekage') || (n==='suiton'&&j?.[1]==='Suiton: Suidanha'); };
const papelKit = j => kitApoio.has(j?.[1]) ? 'apoio' : 'ofensivo';
const jutsusKit = f => JT.filter(j=>['D','C'].includes(j[2])&&j[1]!=='Kawarimi'&&
  j[1]!=='Hakkeshō Kaiten'&&jtLiberado(j,f));
/* Kit inicial: 1 apoio + 1 ofensivo do elemento do ninja (+1 apoio opcional).
   Assim quem não é focado em ninjutsu ainda sai com a natureza que rolou. */
const KIT_PAPEIS = ['apoio','elemental','apoio'];
/* Genjutsu de classe não tem natureza: sem isso, o ninja de Genjutsu saía da criação sem nenhum ataque da própria classe. */
const genDeClasse = (j,f) => f?.cls==='gen' && j?.[0]==='gen' && j?.[1]!=='Kai';
const cabeNoKit = (j,papel,f) => papel==='elemental' ? papelKit(j)==='ofensivo'&&(elementoDoKit(j,f)||genDeClasse(j,f)) : papelKit(j)==='apoio';
function selecaoKit(f) {
  const principal='apoio';
  const papeis=KIT_PAPEIS;
  const disponiveis=new Map(jutsusKit(f).map(j=>[j[1],j]));
  const usados=new Set();
  const nomes=papeis.map((papel,i)=>{
    const nome=f._kit?.[i];
    if(!disponiveis.has(nome)||!cabeNoKit(disponiveis.get(nome),papel,f)||usados.has(nome))return '';
    usados.add(nome);
    return nome;
  });
  return {principal,papeis,nomes};
}

const classeEquipamento = f => f?.cls==='ken'?'arma':f?.cls==='kug'?'marionete':'';
const propriedadesEquipamento = {
  precisa:['Precisa','+1 no seu dado de ataque ao atacar com este equipamento.'],
  perfurante:['Perfurante','Ignora 10% da resistência em ataques com este equipamento.'],
};
function validaEquipamento(f,e){
  const tipo=classeEquipamento(f);
  if(!tipo||!e||e.tipo!==tipo||typeof e.propriedade!=='string'||!Object.hasOwn(propriedadesEquipamento,e.propriedade))return null;
  const limita=(v,n)=>typeof v==='string'?v.trim().slice(0,n):'';
  const nome=limita(e.nome,60);
  if(!nome)return null;
  return {tipo,nome,modelo:limita(e.modelo,60),material:limita(e.material,60),alcance:limita(e.alcance,60),
    propriedade:e.propriedade,detalhes:limita(e.detalhes,500)};
}

const camposBingo=['bbRec','bbCond','bbTx'];
/* o que é número na ficha tem que ser número: a tela escreve esses campos direto, e texto ali viraria código */
const FICHA_NUM=['nivel','vidaAt','ckAt','ryo','pkExtra','djEst','romp','xp','iniOk','ferida','em'],FICHA_NUM_OBJ=['livres','clsp','perks','rep'];
function numeraFicha(f){
  if(!f||typeof f!=='object')return f;
  const n=v=>v===null||v===undefined||typeof v==='boolean'||(typeof v==='number'&&Number.isFinite(v))?v:(Number.isFinite(+v)&&typeof v!=='object'?+v:0);
  const troca=(o,ks)=>{for(const k of ks)if(k in o){const v=n(o[k]);if(v!==o[k])o[k]=v}};
  const mapa=o=>{if(o&&typeof o==='object'&&!Array.isArray(o)){for(const k of Object.keys(o))if(/[<>"]/.test(k))delete o[k];troca(o,Object.keys(o))}};
  troca(f,FICHA_NUM);for(const k of FICHA_NUM_OBJ){mapa(f[k]);if(f.trava&&typeof f.trava==='object')mapa(f.trava[k])}
  for(const x of Array.isArray(f.itens)?f.itens:[])if(x&&typeof x==='object')troca(x,['q','custo','dano','nvMin']);
  for(const x of Array.isArray(f.jutsus)?f.jutsus:[])if(x&&typeof x==='object')troca(x,['a','ma']);
  for(const x of Array.isArray(f.lesoes)?f.lesoes:[])if(x&&typeof x==='object')troca(x,['desc','em']);
  for(const x of Array.isArray(f.parceiros)?f.parceiros:[])if(x&&typeof x==='object'){troca(x,['nv']);mapa(x.at);for(const k of ['tipo','cls','molde'])if(k in x&&!/^[\w-]{0,30}$/.test(x[k]??''))x[k]=k==='tipo'?'companheiro':k==='cls'?'tai':''}
  /* pedido ao mestre: situação e tipo viram classe e etiqueta na tela, então só aceitam uma palavra */
  for(const x of Array.isArray(f.pedidos)?f.pedidos:[])if(x&&typeof x==='object'){troca(x,['em']);for(const k of ['st','tipo'])if(k in x&&!/^[\w-]{1,20}$/.test(x[k]))x[k]=k==='st'?'pendente':'outro'}
  return f;
}
function fichaPublica(f){
  const publica=numeraFicha(JSON.parse(JSON.stringify(f)));
  for(const k of camposBingo)delete publica[k];
  return publica;
}

/* ===== Estilo de luta da vila (classe Taijutsu): o soco escala em Taijutsu (base, 10 por ponto)
   e ganha uma segunda escala num atributo típico da vila. A letra da segunda escala sobe com o nível. ===== */
const ESTILO_TAI={
  konoha:{n:'Gōken · Punho Forte da Folha',vila:'Konoha',at:'agi',tx:'Golpes diretos e velocidade de treino com peso. Soma a Agilidade no soco.'},
  suna:{n:'Golpe do Vento Seco',vila:'Suna',at:'nin',tx:'Chakra de vento colado nos punhos, aprendido no deserto. Soma o Ninjutsu no soco.'},
  kiri:{n:'Dança da Névoa',vila:'Kiri',at:'men',tx:'Golpes no ponto cego, lendo o oponente pela névoa. Soma a Mente no soco.'},
  kumo:{n:'Nintaijutsu do Raio',vila:'Kumo',at:'cha',tx:'Chakra correndo pelo corpo a cada golpe, no estilo dos ninjas da Nuvem. Soma o Chakra no soco.'},
  iwa:{n:'Punho da Montanha',vila:'Iwa',at:'con',tx:'Corpo duro como pedra, que bate e aguenta. Soma a Constituição no soco.'},
};
const SCALE_TAI=[['D',10,1.5],['C',25,1.5],['B',45,.5],['A',65,.5],['S',999,.5]]; /* a letra é rótulo do nível; o peso fica baixo no alto nível porque o Taijutsu já cresce com Ritmo do Corpo */
function estiloTaiDe(f){
  if(f?.cls!=='tai')return null;
  const k=Object.hasOwn(ESTILO_TAI,f.estiloTai)?f.estiloTai:(Object.keys(ESTILO_TAI).find(v=>String(f.vila||'Konoha').toLowerCase().includes(v))||'konoha');
  const nv=Number(f.nivel)||1,[letra,,por]=SCALE_TAI.find(x=>nv<=x[1]);
  return {id:k,...ESTILO_TAI[k],letra,por};
}

/* Punho Suave: os golpes de tenketsu do Hyūga somam Chakra × peso do nível (mesmo peso do estilo da vila) */
const escalaNivel=nv=>{const [letra,,por]=SCALE_TAI.find(x=>(Number(nv)||1)<=x[1]);return {letra,por}};
function jukenDe(f,a){if(f?.cla!=='hyuuga')return null;const {letra,por}=escalaNivel(f.nivel);return {at:'cha',letra,por,v:Math.round(por*(a?.cha||0))}}
/* Estilo da Lâmina (Kenjutsu): até 2 estilos montados na ficha. Vazio = ainda não montou. */
const LAMINA=['rapido','pesado','defensivo','elemental'];
const laminaDe=f=>f?.cls==='ken'&&Array.isArray(f.lamina)?LAMINA.filter(x=>f.lamina.includes(x)).slice(0,2):[];
/* o que o texto da classe promete e só o mestre pode julgar: vira lembrete na luta. O número é a maestria da assinatura em que começa. */
const LEMBRETES_CLS={
  ken:[[2,'Golpe final do estilo: o mestre resolve o efeito na cena.']],
  tai:[],
  nin:[[1,'Selos com uma mão: dá pra fazer jutsu com a outra mão ocupada ou presa.']],
  gen:[],
  shi:[[0,'Muralha vale pra quem está perto dele: o mestre confere a distância no mapa.']],
  chi:[[0,'+2 da classe em dedução, estratégia e investigação (testes de cena).'],[0,'Conte o gatilho do plano antes de usar.']],
  iya:[[0,'+2 da classe quando a cura pede teste: o mestre decide quando.'],[2,'Recupera membros: o mestre confirma e tira a lesão da ficha.']],
  bar:[[0,'Aprende técnicas de qualquer área sem penalidade.'],[0,'+1 da classe também nos testes de cena.']],
  kag:[[0,'+2 da classe em furtividade e rastreio (testes de cena).']],
  kug:[[0,'Marionete quebrada só se conserta fora de combate.']],
};
const lembretesCls=(cls,assin=0)=>(Object.hasOwn(LEMBRETES_CLS,cls||'')?LEMBRETES_CLS[cls]:[]).filter(([m])=>(+assin||0)>=m).map(x=>x[1]);
/* Baransu: +1% de dano a cada 5 níveis contra quem ele já se adaptou, teto +8% */
const baransuNivel=nv=>Math.min(.08,Math.floor((Number(nv)||0)/5)*.01);
