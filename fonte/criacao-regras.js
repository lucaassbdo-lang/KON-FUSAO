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
function elsDe(f) {
  const salvas = afinidadesEscritas(f).map(chaveElemento);
  return [...new Set([...afinidadesGarantidas(f), ...salvas.filter(e => ELEM_JT.includes(e))])];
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
const cabeNoKit = (j,papel,f) => papel==='elemental' ? papelKit(j)==='ofensivo'&&elementoDoKit(j,f) : papelKit(j)==='apoio';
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
  precisa:['Precisa','+1 no dado ao atacar com este equipamento.'],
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
function fichaPublica(f){
  const publica={...f};
  for(const k of camposBingo)delete publica[k];
  return publica;
}
