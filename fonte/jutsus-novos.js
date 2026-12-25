/* ===== JUTSUS DA EXPANSÃO · contrato dos lotes =====
   Cada lote (jutsus-novos-a.js, -b.js, -c.js) chama jtNovos([...]) com objetos. Daqui sai tudo que o resto do site já lê:
   a linha em JT, o tipo e as condições (JT_TATICOS), o que passa disso (JT_EFEITOS, JT_DRENA), o texto e a ficha técnica (JT_FICHA).
   O texto da parte mecânica é ESCRITO a partir dos números, então a carta nunca promete o que a arena não faz.
   Carrega depois de elementos-dados.js e antes de criacao-regras.js. Formato completo: relatorios/06-contrato.md */
const JT_FICHA={},JT_CTRL={},JT_RARO={};
/* nome escrito na afinidade da ficha -> grupo do jutsu. Só os elementos que não são os cinco básicos */
const EL_RARO=(()=>{const o={},k=v=>String(v||'').normalize('NFD').replace(/\p{M}/gu,'').trim().toLowerCase();
  for(const e of ELEMENTOS)if(e.g!=='b'){const g=e.id==='yinyang'?'yy':e.id;for(const n of [e.id,e.n,e.jp])if(n&&!Object.hasOwn(o,k(n)))o[k(n)]=g}
  return o})();
/* o que cada rank aguenta sem passar das técnicas antigas (medido em testes/jutsus-novos-a.mjs) */
const JT_FAIXA={
  D:{ignora:.10,escudo:8, reducao:10,fisico:10,dano:0, resist:0, conds:1,forte:0,fraco:0, ck:0,regen:0,apaga:0,  seAlvo:10},
  C:{ignora:.15,escudo:12,reducao:20,fisico:20,dano:0, resist:10,conds:1,forte:1,fraco:10,ck:2,regen:3,apaga:.05,seAlvo:15},
  B:{ignora:.25,escudo:20,reducao:20,fisico:25,dano:10,resist:20,conds:2,forte:2,fraco:15,ck:3,regen:4,apaga:.08,seAlvo:20},
  A:{ignora:.30,escudo:25,reducao:25,fisico:40,dano:15,resist:20,conds:2,forte:2,fraco:20,ck:3,regen:5,apaga:.10,seAlvo:25},
  S:{ignora:.30,escudo:30,reducao:30,fisico:40,dano:20,resist:25,conds:2,forte:2,fraco:20,ck:4,regen:6,apaga:.12,seAlvo:30}};
const JT_TIPOS_OK=['jutsu','genjutsu','tecnica','cura','escudo','apoio','controle','habil'];
/* condição: [turnos padrão, como o texto diz]. As fortes tiram o turno ou a defesa do alvo */
const JT_COND_OK={'Preso':2,'Atordoado':1,'Chakra bloqueado':2,'Cego':2,'Derrubado':2,'Sangrando':2,'Envenenado':3,'Amedrontado':2,'Exausto':2,'Exposto':2,'Desarmado':2,'Queimado (Katon)':2,'Paralisado (Raiton)':1,'Encharcado (Suiton)':99};
const JT_COND_FORTE=['Preso','Atordoado','Chakra bloqueado'];
/* palavra de condição no texto livre só pode aparecer se a técnica aplica a condição */
const JT_PALAVRA=[['Queimado','Queimado (Katon)'],['Paralisado','Paralisado (Raiton)'],['Encharcado','Encharcado (Suiton)'],['Sangrando'],['Envenenado'],['Cego'],['Atordoado'],['Derrub','Derrubado'],['Preso'],['Amedrontado'],['Chakra bloqueado']];
const JT_EL_COND={katon:'Queimado (Katon)',raiton:'Paralisado (Raiton)',suiton:'Encharcado (Suiton)'};
const JT_CHAVES=['el','n','r','tipo','d','alc','alv','falha','contra','cena','elem','ignora','conds','dura','recarga','proprio','efeito','controle','tiraAcao','noAlvo','copias','projeteis','mult','distintos','drena','custaVida','atk','critico','soKawarimi','semDano','furtivo','desloca','ctrl','area','bloqueado','todos','seAlvo','semNegar','apaga','engole','miragem'];
/* o que um efeito ativo faz além de dado e dano (carta de estado da arena) */
const efeitoDiz=e=>[e.resist?`−${-e.resist}% de resistência`:'',e.reducao?`recebe −${e.reducao}% de dano`:'',e.danoFisico?`+${e.danoFisico}% de dano físico`:'',e.ck?`perde ${e.ck}% do chakra por turno`:'',e.regen?`recupera ${e.regen}% da vida por turno`:'',e.depois?`fica ${e.depois} quando acabar`:'',e.revida?`quem acertar corpo a corpo fica ${e.revida}`:'',e.queima?'quem acertar corpo a corpo fica Queimado':''].filter(Boolean);
const jtTurnos=n=>n+(n===1?' turno':' turnos'),jtLista=L=>L.length<2?L.join(''):L.slice(0,-1).join(', ')+' e '+L.at(-1),jtMais=n=>(n>0?'+':'−')+Math.abs(n);

function jtConfere(j){
  const erro=t=>{throw new Error(`jtNovos: ${j?.n||'sem nome'}: ${t}`)},F=JT_FAIXA[j.r],e=j.efeito||{},rec=j.recarga||0,conds=j.conds||[];
  for(const k of Object.keys(j))if(!JT_CHAVES.includes(k))erro('campo desconhecido '+k);
  for(const k of ['el','n','r','tipo','d','alc','alv','contra'])if(!String(j[k]||'').trim())erro('falta '+k);
  if(!F)erro('rank '+j.r);
  if(!JT_TIPOS_OK.includes(j.tipo))erro('tipo '+j.tipo);
  if(j.el==='yinyang'?false:!Object.hasOwn(EL,j.el)&&!ELEMENTOS.some(x=>x.id===j.el))erro('elemento '+j.el);
  if(JT.some(x=>x[1]===j.n)||Object.hasOwn(JT_ALIASES,j.n)||JT_RETIRADOS.has(j.n))erro('nome já existe');
  for(const k of ['d','alc','alv','falha','contra','cena'])if(/[—<>]/.test(j[k]||''))erro('travessão ou sinal proibido em '+k);
  if(!/\.$/.test(j.d)||j.d.length>170)erro('descrição termina em ponto e tem até 170 letras');
  if(/\./.test(j.alc))erro('alcance sem ponto');
  if(j.cena&&!/\bmestre\b/i.test(j.cena))erro('cena é o que o mestre resolve: o texto precisa dizer isso');
  for(const [p,n=p] of JT_PALAVRA)if(new RegExp(p,'i').test(j.d+' '+(j.cena||''))&&!conds.includes(n)&&JT_EL_COND[j.elem]!==n&&j.controle?.[0]!==n&&j.noAlvo?.depois!==n&&j.efeito?.revida!==n&&j.seAlvo?.cond!==n)erro('o texto fala em '+p+' e a técnica não aplica');
  const ataque=['jutsu','genjutsu','tecnica'].includes(j.tipo);
  if((j.ignora||0)>F.ignora)erro('ignora passa da faixa do rank');
  if(j.elem&&!['katon','fuuton','raiton','doton','suiton'].includes(j.elem))erro('elem é um dos cinco básicos');
  if(!ataque&&(conds.length||j.ignora||j.noAlvo||j.projeteis||j.atk||j.critico||j.soKawarimi||j.semDano||j.furtivo))erro('esse efeito só existe em ataque');
  for(const c of conds)if(!Object.hasOwn(JT_COND_OK,c))erro('condição '+c);
  if(conds.length>F.conds)erro('condições demais pro rank');
  const forte=[...conds,j.controle?.[0]].filter(c=>JT_COND_FORTE.includes(c)),turnos=c=>j.controle?.[0]===c?j.controle[1]:j.dura?.[c]??JT_COND_OK[c];
  if(forte.length>1)erro('uma condição forte por técnica');
  if(forte.length&&(!F.forte||turnos(forte[0])>2||rec<(j.r==='C'?1:2)))erro('condição forte: não existe no D, até 2 turnos e com recarga (C 1, B em diante 2)');
  for(const c of Object.keys(j.dura||{}))if(!conds.includes(c)&&JT_EL_COND[j.elem]!==c)erro('dura sem a condição '+c);
  if(j.tipo==='controle'?!(Array.isArray(j.controle)&&JT_COND_FORTE.includes(j.controle[0])):!!j.controle)erro('controle: [condição forte, turnos], só no tipo controle');
  if(j.tiraAcao&&(j.tipo!=='controle'||rec<3))erro('tirar ação só no controle, com recarga 3 ou mais');
  if(j.tipo==='apoio'){
    if(!j.efeito||!(e.t>0&&e.t<=3)&&!e.limpa||rec<2)erro('apoio pede efeito com t até 3 e recarga 2 ou mais');
    const G=j.todos?.5:1; /* no grupo inteiro vale metade */
    if((e.escudo||0)>F.escudo*G||(e.reducao||0)>F.reducao*G||(e.regen||0)>F.regen*G)erro('efeito passa da faixa do rank'+(j.todos?' pra grupo':''));
    if(j.todos&&(j.r==='D'||rec<3||j.proprio||e.danoFisico||e.dano||e.revida||e.dado&&!['A','S'].includes(j.r)))erro('grupo inteiro: rank C ou mais, recarga 3 ou mais, sem bônus de dano');
    if(e.revida&&(!Object.hasOwn(JT_COND_OK,e.revida)||JT_COND_FORTE.includes(e.revida)&&(F.forte<2||rec<3)))erro('revida: condição da lista, e forte só do B em diante com recarga 3');
    if((e.escudo||0)>F.escudo||(e.reducao||0)>F.reducao||(e.danoFisico||0)>F.fisico||(e.dano||0)>F.dano||(e.dado||0)>1)erro('efeito passa da faixa do rank');
    if(e.escudo&&(e.reducao||e.danoFisico||e.dano||e.dado||e.queima||e.revida||e.regen))erro('escudo não soma com outro efeito na arena');
    for(const k of Object.keys(e))if(!['escudo','reducao','danoFisico','dano','dado','queima','limpa','t','regen','revida'].includes(k))erro('efeito '+k);
    if(e.queima&&!j.proprio)erro('queima só em quem usa');
  }else if(j.efeito)erro('efeito só no tipo apoio');
  if(j.proprio&&!['apoio','cura'].includes(j.tipo))erro('proprio só em apoio e cura');
  if(j.noAlvo){const a=j.noAlvo;for(const k of Object.keys(a))if(!['resist','dado','dano','ck','depois','t'].includes(k))erro('noAlvo '+k);
    if((a.dano||0)>0||-(a.dano||0)>F.fraco||(a.ck||0)<0||(a.ck||0)>F.ck)erro('noAlvo: dano ou chakra por turno fora da faixa do rank');
    if(a.depois&&(!Object.hasOwn(JT_COND_OK,a.depois)||a.t!==1||JT_COND_FORTE.includes(a.depois)&&(F.forte<2||rec<3||forte.length)))erro('depois: condição da lista, t 1, e forte só do B em diante com recarga 3');
    if(!(a.t>0&&a.t<=(a.ck?3:2))||(a.resist||0)>0||-(a.resist||0)>F.resist||(a.dado||0)>0||(a.dado||0)<-1||!a.resist&&!a.dado&&!a.dano&&!a.ck&&!a.depois||rec<2)erro('noAlvo: resist e dado negativos, dentro da faixa, até 2 turnos e recarga 2 ou mais')}
  if(j.drena&&(j.drena>.1||(j.tipo==='habil'?j.r==='D':!['B','A','S'].includes(j.r)||rec<1)||!['jutsu','habil'].includes(j.tipo)))erro('drena até 0.1: jutsu de rank B ou mais com recarga, ou utilidade de C em diante');
  if(j.tipo==='habil'&&rec)erro('utilidade não tem recarga na arena');
  if(j.bloqueado&&(forte.length||!conds.length))erro('bloqueado: só com condição que não é forte');
  if(j.todos&&j.tipo!=='apoio')erro('todos só em apoio');
  if((j.seAlvo||j.semNegar||j.apaga||j.engole||j.miragem)&&!ataque)erro('esse efeito só existe em ataque');
  /* Derrubado e Encharcado saem do alvo no próprio golpe: não servem de gatilho */
  if(j.seAlvo&&!(j.seAlvo.dano>0&&j.seAlvo.dano<=F.seAlvo&&(j.seAlvo.ck?j.seAlvo.ck<=50:Object.hasOwn(JT_COND_OK,j.seAlvo.cond)&&!['Derrubado','Encharcado (Suiton)'].includes(j.seAlvo.cond))))erro('seAlvo: {cond ou ck até 50, dano dentro da faixa}');
  if(j.semNegar&&(j.tipo==='tecnica'||j.r!=='D'&&rec<1))erro('semNegar: jutsu ou genjutsu, com recarga do C em diante');
  if(j.apaga&&(j.apaga>F.apaga||rec<1||j.drena))erro('apaga passa da faixa, não tem recarga ou soma com drena');
  if(j.engole&&(!['escudo','apoio'].includes(j.engole)||['D','C'].includes(j.r)||rec<2))erro('engole escudo ou apoio: rank B ou mais, recarga 2');
  if(j.miragem&&(j.miragem>2||rec<1))erro('miragem até 2, com recarga');
  if(j.projeteis&&!(j.mult>0&&(j.distintos?j.mult<=.6:j.projeteis*j.mult<=1.5)))erro('projéteis: soma até 1,5 do golpe');
  if(j.atk&&j.atk!==1)erro('atk só pode ser 1');
  if((j.critico||j.soKawarimi)&&!(['A','S'].includes(j.r)&&rec>=2))erro('crítico garantido e só Kawarimi: rank A ou S com recarga');
  if(j.tipo==='habil'&&!j.cena)erro('utilidade precisa de cena, com o que o mestre resolve');
  if(j.copias&&j.tipo!=='habil'||j.desloca&&j.tipo!=='habil')erro('copias e desloca só no tipo habil');
  if(j.ctrl&&!['refino','total'].includes(j.ctrl))erro('ctrl refino ou total');
}
/* a parte da arena, escrita a partir dos números */
function jtTexto(j){
  const e=j.efeito||{},P=[],doEl=j.tipo==='jutsu'&&!j.semDano&&JT_EL_COND[j.elem]||'',conds=(j.conds||[]).filter(c=>c!==doEl);
  const t=c=>j.dura?.[c]??JT_COND_OK[c],diz=c=>c.replace(/ \(.*/,'')+(t(c)>=90?'':' por '+jtTurnos(t(c)));
  if(j.semDano)P.push('sem dano');
  else if(j.projeteis)P.push(`${j.projeteis} projéteis de ×${String(j.mult).replace('.',',')}${j.distintos?', um por alvo':''}`);
  else if(j.tipo==='jutsu')P.push('dano de ninjutsu'+(j.area?' em cada alvo da área':''));
  else if(j.tipo==='tecnica')P.push('golpe físico'+(j.area?' em cada alvo da área':''));
  else if(j.tipo==='genjutsu')P.push('dano de genjutsu e camada');
  else if(j.tipo==='cura')P.push(j.proprio?'cura você':'cura um aliado');
  else if(j.tipo==='escudo')P.push('escudo de 12 × Ninjutsu, pelo rank, por 3 turnos');
  if(j.ignora)P.push(`ignora ${Math.round(j.ignora*100)}% da resistência`);
  if(j.atk)P.push('+1 no seu dado de ataque');
  if(j.critico)P.push('quando acerta, é crítico');
  if(j.soKawarimi)P.push('só Kawarimi defende');
  if(j.controle)P.push(`${j.controle[0]} por ${jtTurnos(j.controle[1])} se acertar`);
  if(j.tiraAcao)P.push('o alvo perde 1 ação no turno seguinte');
  if(conds.length)P.push(jtLista(conds.map(diz))+(j.bloqueado?', mesmo se bloquear':' se acertar'));
  if(doEl)P.push(diz(doEl)+' se causar dano'); /* a condição do elemento entra mesmo no golpe bloqueado */
  if(j.noAlvo)P.push('se acertar, '+jtLista([...(j.noAlvo.resist?[`o alvo fica com −${-j.noAlvo.resist}% de resistência`]:[]),...(j.noAlvo.dado?[`o alvo leva −${-j.noAlvo.dado} em todos os dados`]:[]),...(j.noAlvo.dano?[`o alvo causa −${-j.noAlvo.dano}% de dano`]:[]),...(j.noAlvo.ck?[`o alvo perde ${j.noAlvo.ck}% do chakra máximo no começo de cada turno dele, que vem pra você,`]:[]),...(j.noAlvo.depois?[`no fim do próximo turno dele o alvo fica ${j.noAlvo.depois.replace(/ \(.*/,'')}`]:[])])+' por '+jtTurnos(j.noAlvo.t));
  if(j.drena)P.push(`${j.tipo==='habil'?'absorve':'drena'} ${Math.round(j.drena*100)}% do chakra do alvo`);
  if(j.apaga)P.push(`queima ${Math.round(j.apaga*100)}% do chakra máximo do alvo, sem ficar com ele`);
  if(j.seAlvo)P.push(`+${j.seAlvo.dano}% de dano se o alvo ${j.seAlvo.cond?'já estiver '+j.seAlvo.cond.replace(/ \(.*/,''):`tiver menos de ${j.seAlvo.ck}% do chakra`}`);
  if(j.semNegar)P.push('contra-jutsu não funciona');
  if(j.engole)P.push(j.engole==='escudo'?'se acertar, o escudo que sobrar no alvo some':'se acertar, o alvo perde os apoios ativos');
  if(j.miragem)P.push(`se acertar, ${j.miragem>1?`os ${j.miragem} próximos ataques do alvo têm`:'o próximo ataque do alvo tem'} 50% de mirar numa cópia`);
  if(j.furtivo)P.push('você fica Furtivo por '+jtTurnos(j.furtivo));
  if(j.tipo==='apoio'){const quem=j.proprio?'você':j.todos?'cada aliado em jogo, você incluso,':'o aliado',X=[];
    if(e.escudo)X.push(`${quem} ganha escudo de ${e.escudo}% da vida máxima`);
    if(e.reducao)X.push(`${quem} recebe −${e.reducao}% de dano`);
    if(e.danoFisico)X.push(`${quem} causa +${e.danoFisico}% de dano físico`);
    if(e.dano)X.push(`${quem} causa +${e.dano}% de dano em tudo`);
    if(e.dado)X.push(`${quem} tem ${jtMais(e.dado)} em todos os dados`);
    if(e.queima)X.push('quem acerta você corpo a corpo fica Queimado');
    if(e.regen)X.push(`${quem} recupera ${e.regen}% da vida máxima no começo do turno`);
    if(e.revida)X.push(`o primeiro que acertar ${j.proprio?'você':'o protegido'} corpo a corpo fica ${e.revida.replace(/ \(.*/,'')}${JT_COND_FORTE.includes(e.revida)?' até o fim do próximo turno dele':''}`);
    if(e.limpa)X.push(`tira ${jtLista(e.limpa.map(c=>c.replace(/ \(.*/,'')))}${j.todos?' de cada aliado em jogo, você incluso':''}`);
    P.push(jtLista(X)+(e.t?' por '+jtTurnos(e.t):''))}
  if(j.copias)P.push(j.copias.chance<1?`o próximo ataque contra você tem ${Math.round(j.copias.chance*100)}% de pegar na cópia`:'o clone recebe o próximo golpe que acertaria você'+(j.copias.t?' (dura '+jtTurnos(j.copias.t)+')':''));
  if(j.desloca)P.push('move você sem gastar ação, 1 vez por turno, na mesma conta do Shunshin');
  if(j.custaVida)P.push(`você perde ${Math.round(j.custaVida*100)}% da sua vida`);
  return P;
}
/* o que a ficha técnica mostra. Custo e requisito saem das tabelas do rank */
function jtLinhas(j,efeito){
  const meio=RK[j.r][1]*(j.tipo==='tecnica'?.5:1),duas=['A','S'].includes(j.r)&&!j.desloca;
  const dado={jutsu:'d20 + bônus de ninjutsu',genjutsu:'d20 + bônus de genjutsu',tecnica:'d20 + bônus de golpe físico',controle:'d20 + bônus de ninjutsu'}[j.tipo];
  const defesa=j.soKawarimi?'Só Kawarimi':j.tipo==='controle'?'Esquiva, Kawarimi ou contra-jutsu. Bloquear não impede':j.tipo==='tecnica'?'Esquiva, bloqueio, Kawarimi ou aparar':j.semNegar?'Esquiva, bloqueio ou Kawarimi':dado?'Esquiva, bloqueio, Kawarimi ou contra-jutsu':'';
  const aAcertar=(j.conds||[]).some(c=>JT_COND_FORTE.includes(c));
  const falha=j.falha||(dado?'Errou, o chakra foi gasto e a sequência quebra.'+(aAcertar?' Bloqueado, o dano entra reduzido e a condição não pega.':''):j.tipo==='habil'?'Não tem rolagem. O efeito acaba quando é usado ou quebrado.':'Não tem rolagem. O chakra sai mesmo se ninguém atacar depois.');
  const cedo=['','no Intermediário','no Avançado','na maestria oculta'][(j.r==='S'?3:2)-(j.tipo==='tecnica'?1:0)];
  return [['Custo',`${meio} de chakra`],['Ação',j.desloca?'Livre, 1 vez por turno':duas?`2 ações, 1 ${cedo}`:'1 ação'],['Alcance',j.alc[0].toUpperCase()+j.alc.slice(1)],['Alvos',j.alv],
    ...(dado?[['Rolagem',dado],['Defesa',defesa]]:[['Rolagem','Nenhuma']]),['Efeito',efeito],...(j.recarga?[['Recarga',jtTurnos(j.recarga)]]:[]),['Falha',falha],['Contrajogo',j.contra]];
}
/* tabela pronta pra tela: [rótulo, valor]. O requisito sai da mesma tabela da árvore (ARV_MIN) */
function jtFicha(nome){
  const L=Object.hasOwn(JT_FICHA,nome)&&JT_FICHA[nome];if(!L)return null;
  const j=JT.find(x=>x[1]===nome),m=typeof ARV_MIN!=='undefined'&&ARV_MIN[j[2]],P=[];
  if(Object.hasOwn(JT_RARO,nome))P.push('sangue ou afinidade '+EL[j[0]]);else if(ELEM_JT.includes(j[0]))P.push('afinidade '+EL[j[0]]);
  if(m?.at)P.push(`${(ARV_ATR[j[0]]||['','Ninjutsu'])[1]} ${m.at}`);if(m?.nv>1)P.push('nível '+m.nv);
  if(['A','S'].includes(j[2]))P.push('controle de chakra treinado');P.push('mestre que ensine');
  const t=jtLista(P);return [['Pede',t[0].toUpperCase()+t.slice(1)],...L];
}
function jtNovos(lista){
  for(const j of lista){
    jtConfere(j);
    const g=j.el==='yinyang'?'yy':j.el,E=ELEMENTOS.find(x=>x.id===j.el);
    if(E&&!Object.hasOwn(EL,g))EL[g]=E.jp||E.n;
    const P=jtTexto(j),mec=P.join('. ').replace(/(^|\. )(\p{L})/gu,(_,a,b)=>a+b.toUpperCase());
    const efeito=mec?mec[0].toLowerCase()+mec.slice(1):'';
    JT.push([g,j.n,j.r,[`Alcance: ${j.alc}.`,j.d,efeito?`Na arena, ${efeito}.`:'',j.recarga?`Recarga de ${jtTurnos(j.recarga)}.`:'',j.cena||''].filter(Boolean).join(' ')]);
    /* tipo, condição e recarga */
    const T={tipo:j.tipo,recarga:j.recarga||0};
    if(j.elem)T.elem=j.elem;if(j.ignora)T.ignora=j.ignora;if(j.proprio)T.soProprio=true;if(j.todos)T.todos=true;
    if(j.conds?.length){T.conds=[...j.conds];if(!j.semDano&&!j.bloqueado)T.aoAcertar=true}
    if(j.controle)T.controle=[...j.controle];if(j.tiraAcao)T.tiraAcao=j.tiraAcao;
    if(j.efeito){T.efeito={...j.efeito};delete T.tipo}
    if(j.desloca)T.deslocamento=true;
    if(j.tipo==='habil')JT_FX[j.n]=T;else JT_TATICOS[j.n]=T;
    /* o resto */
    const X={};
    for(const k of ['projeteis','mult','distintos','custaVida','atk','critico','soKawarimi','semDano','furtivo','noAlvo','dura','seAlvo','semNegar','apaga','engole','miragem'])if(j[k])X[k]=j[k];
    for(const c of j.conds||[])if(['Paralisado (Raiton)','Encharcado (Suiton)'].includes(c))X.dura={[c]:JT_COND_OK[c],...X.dura};
    if(j.copias)X.copias={n:1,...j.copias,...(j.copias.chance<1?{ilusao:true,proximo:true}:{})};
    if(j.drena){if(j.tipo==='habil')X.drena=j.drena;else JT_DRENA[j.n]=j.drena}
    if(Object.keys(X).length)JT_EFEITOS[j.n]=X;
    if(j.ctrl)JT_CTRL[j.n]=j.ctrl;
    if(Object.values(EL_RARO).includes(g))JT_RARO[j.n]=g;
    JT_FICHA[j.n]=jtLinhas(j,mec?mec+'.':j.d);
  }
}
