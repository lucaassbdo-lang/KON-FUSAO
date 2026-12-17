/* ---------- Missões do arco inicial (Cofre, pasta Missões, escondidas até o mestre liberar)
   Cada uma pode trazer: cenário da arena, etapas de missão solo e uma notícia pronta pro jornal.
   A notícia usa {quem} (quem participou), {vila} e {data}; ela entra como rascunho quando o mestre paga a missão. ---------- */
const MISSOES_ARCO=[
  {id:'arco-guizos',nome:'Teste dos guizos',rank:'D',ryo:0,niveis:1,tags:'Arco inicial · formação',cenario:'guizos',
    texto:'Primeiro dia como time. O sensei marcou o encontro no campo de treino ao amanhecer e mandou não tomar café da manhã.',
    segredo:'O teste é trabalho em equipe: quem tenta sozinho falha. O sensei aprova o time que dividir o almoço com quem ficou amarrado no toco.',
    noticia:{sec:'vila',tit:'Novos times saem da Academia',sub:'Teste dos guizos aprova mais um time: {quem}',txt:'O campo de treino amanheceu barulhento nesta semana. No teste dos guizos, o time de {quem} terminou o dia dividindo um almoço amassado, segundo testemunhas.\n\nA Academia confirma: o time está apto pra missões de rank D a partir de {data}.'}},
  {id:'arco-gato',nome:'O gato fujão da esposa do daimyō',rank:'D',ryo:1500,niveis:0,tags:'Arco inicial · rank D',
    texto:'O gato de estimação da esposa do senhor feudal fugiu de novo. Laço vermelho na orelha esquerda. Arranha.',
    segredo:'O gato se esconde no telhado do armazém de arroz. Quem chegar perto sem cuidado leva arranhão (−1 no próximo dado).',
    solo:[{t:'Seguir as pegadas pequenas pelos telhados do distrito comercial.',atr:'agi',dt:10,ok:'Você acha pelos laranja presos numa telha.',erro:'Você escorrega e assusta o gato pra mais longe.'},
      {t:'Convencer o gato a sair de trás das sacas de arroz.',atr:'men',dt:12,ok:'Ele vem sozinho, ronronando.',erro:'Ele foge, mas você o encurrala no beco.'},
      {t:'Segurar o gato até entregar na mansão.',atr:'con',dt:11,ok:'Entrega sem um arranhão.',erro:'Entrega… com três arranhões novos.'}],
    noticia:{sec:'missao',tit:'Gato da mansão volta pra casa (de novo)',sub:'Felino mais procurado de Konoha é recuperado por {quem}',txt:'Pela terceira vez no mês, o gato da esposa do daimyō foi devolvido pelos genin. Desta vez, o resgate ficou por conta de {quem}.\n\nA dona agradeceu com um abraço tão forte que o gato tentou fugir de novo.'}},
  {id:'arco-tazuna',nome:'Escolta do construtor de pontes',rank:'C',ryo:6000,niveis:2,tags:'Arco inicial · País das Ondas',cenario:'irmaos',
    texto:'Escoltar um construtor de pontes bêbado e mal-humorado até o País das Ondas e proteger ele até a ponte ficar pronta. Missão registrada como rank C.',
    segredo:'O cliente mentiu: um magnata contratou desertores da Névoa pra matar o construtor. Na estrada, os Irmãos Demônio (cenário Emboscada na estrada). Na ponte, Zabuza e Haku (cenário Ponte inacabada na névoa). A missão vira rank A na prática.',
    noticia:{sec:'fronteira',tit:'Ponte do País das Ondas é inaugurada',sub:'Genin de Konoha escoltam construtor até o fim da obra',txt:'O País das Ondas tem ponte nova, ligando a ilha ao continente pela primeira vez em anos. O construtor fez questão de citar a escolta de Konoha: {quem}, presentes até a última viga.\n\nFontes do porto falam de uma luta na névoa e de dois desertores que nunca mais foram vistos.'}},
  {id:'arco-prova',nome:'Exame Chunin · prova escrita',rank:'C',ryo:0,niveis:0,tags:'Arco inicial · Exame Chunin',cenario:'prova',
    texto:'O time foi inscrito no Exame Chunin. Primeira fase: uma prova escrita na Academia, aplicada por um examinador que ninguém quer encontrar num beco.',
    segredo:'A prova é sobre colar sem ser pego. A décima pergunta é sobre coragem: quem fica e aceita o risco passa direto.',
    noticia:{sec:'vila',tit:'Exame Chunin começa com prova escrita',sub:'Metade dos inscritos sai antes da última pergunta',txt:'A sala da Academia ficou pequena para tantos genin de vilas diferentes. Entre os aprovados da primeira fase: {quem}.\n\nO examinador não quis comentar o método. Nem precisou.'}},
  {id:'arco-floresta',nome:'Exame Chunin · Floresta da Morte',rank:'B',ryo:0,niveis:1,tags:'Arco inicial · Exame Chunin',cenario:'floresta',
    texto:'Segunda fase: sobreviver cinco dias na floresta cercada e chegar à torre central com um pergaminho do Céu e um da Terra.',
    segredo:'Genin do Som têm ordem de testar um dos players. Um Sannin disfarçado de genin da Grama ronda a floresta (não deixe isso virar luta justa).',
    solo:[{t:'Montar acampamento sem chamar atenção das feras.',atr:'men',dt:12,ok:'Noite tranquila.',erro:'Uma fera fareja o acampamento: perde o sono e −1 amanhã.'},
      {t:'Roubar o pergaminho de outro time sem lutar.',atr:'agi',dt:14,ok:'Pergaminho na mão, ninguém viu.',erro:'Te viram. O mestre decide a luta.'}],
    noticia:{sec:'vila',tit:'Floresta da Morte devolve os aprovados',sub:'Chegada à torre dentro do prazo: {quem}',txt:'Cinco dias depois, poucos times saíram da floresta com os dois pergaminhos. Na lista dos que conseguiram: {quem}, com mais cortes do que quando entraram.\n\nA organização confirma preliminares por causa do número de aprovados.'}},
  {id:'arco-preliminar',nome:'Exame Chunin · preliminares',rank:'B',ryo:0,niveis:0,tags:'Arco inicial · Exame Chunin',cenario:'preliminar',
    texto:'Aprovados demais na torre: lutas um contra um, sorteadas no painel, pra decidir quem vai pras finais.',
    segredo:'Sorteie os pares no painel (ou escolha pelo drama). O juiz para a luta quando alguém não pode continuar.',
    noticia:{sec:'vila',tit:'Preliminares definem os finalistas',sub:'Lutas de um contra um lotam a torre',txt:'As preliminares terminaram com lutas curtas e uma ou outra que ninguém vai esquecer. Lista dos finalistas da vila: {quem}.\n\nAs finais acontecem em um mês, na arena principal, diante dos senhores feudais.'}},
  {id:'arco-invasao',nome:'Finais e a invasão',rank:'A',ryo:8000,niveis:2,tags:'Arco inicial · Exame Chunin',cenario:'invasao',
    texto:'Finais do Exame Chunin na arena principal. Plateia cheia, senhores feudais, apostas no corredor.',
    segredo:'No meio das finais, penas de genjutsu caem sobre a plateia e a Areia e o Som invadem. Quem resistir ao sono vira a linha de defesa da arena.',
    noticia:{sec:'guerra',tit:'Konoha resiste à invasão durante as finais',sub:'Areia e Som atacam a vila; genin seguram a arena',txt:'O que devia ser a festa das finais terminou em ataque. Enquanto a plateia dormia sob um genjutsu, genin como {quem} seguraram a arena até a chegada dos jounin.\n\nO luto oficial começa amanhã. A vila pede que ninguém circule à noite pelos portões.'}},
  {id:'arco-tsunade',nome:'Atrás da Sannin lendária',rank:'B',ryo:5000,niveis:1,tags:'Arco inicial · pós-invasão',
    texto:'A vila precisa de um novo líder e de uma médica. Uma Sannin foi vista em cassinos ao sul. Achar, convencer e trazer de volta.',
    segredo:'Ela deve dinheiro em metade das cidades por onde passa. Um antigo colega dela também está procurando, com outro objetivo.',
    noticia:{sec:'vila',tit:'Sannin volta a Konoha',sub:'Viagem atrás da médica lendária termina com retorno à vila',txt:'Depois de semanas de busca, a Sannin médica aceitou voltar. A comitiva teve {quem}.\n\nCassinos do sul relatam um alívio geral nas dívidas não pagas.'}},
  {id:'arco-resgate',nome:'Resgate do desertor',rank:'A',ryo:9000,niveis:2,tags:'Arco inicial · Resgate',cenario:'resgate',
    texto:'Um genin da vila foi levado (ou foi por vontade própria) por ninjas do Som. Um time de genin sai atrás antes que cruze a fronteira.',
    segredo:'O Quarteto do Som carrega o alvo num barril selado. Cada membro fica pra trás pra segurar um perseguidor. No fim, o líder dos Cinco do Som espera no rio.',
    noticia:{sec:'fronteira',tit:'Missão de resgate volta da fronteira',sub:'Genin perseguem o Som até o Vale do Fim',txt:'Um time de genin saiu às pressas na madrugada e voltou dois dias depois, ferido mas inteiro. Na volta, a lista de nomes: {quem}.\n\nO resultado da missão não foi divulgado. O hospital está lotado.'}}];
function sementeArco(){
  const mis=MISSOES_ARCO.map(x=>({id:'sem-'+x.id,pasta:'mis',nome:x.nome,rank:x.rank,st:'aberta',data:'',img:'',tags:x.tags,ver:'oculto',ryo:x.ryo,niveis:x.niveis,part:[],
    texto:x.texto,segredo:x.segredo+(x.cenario?`\n\nArena: cenário pronto "${CENARIOS.find(c=>c.id===x.cenario)?.n||x.cenario}".`:''),...(x.solo?{solo:x.solo}:{}),noticia:x.noticia}));
  const can=(typeof BANCO_CANON2!=='undefined'?BANCO_CANON2:[]).map(x=>({id:'sem-c2-'+semAcento(x.nome).replace(/[^a-z]+/g,'-'),pasta:x.pasta,nome:x.nome,img:'',kanji:x.ficha?.est?.kanji||(x.pasta==='ini'?'敵':'忍'),tags:x.tags,ver:'oculto',texto:x.texto,segredo:'',ficha:x.ficha,...(x.pasta==='ini'?{rank:x.ficha.nivel>=80?'S':x.ficha.nivel>=55?'A':x.ficha.nivel>=35?'B':x.ficha.nivel>=18?'C':'D',nv:x.ficha.nivel}:{})}));
  return [...mis,...can];
}
/* notícia pronta: quando o mestre paga a missão, vira rascunho na próxima edição do jornal */
function noticiaDaMissao(x,quem){
  if(!x?.noticia||typeof JORNAL==='undefined')return false;
  const nomes=quem.map(f=>f.nome).filter(Boolean),lista=nomes.length>1?nomes.slice(0,-1).join(', ')+' e '+nomes.at(-1):nomes[0]||'os genin da vila';
  const sub=t=>String(t||'').replaceAll('{quem}',lista).replaceAll('{vila}',quem[0]?.vila||'Konoha').replaceAll('{data}',new Date().toLocaleDateString('pt-BR'));
  let ed=JORNAL.edicoes.filter(e=>!e.pub).sort((a,b)=>b.num-a.num)[0];
  if(!ed){const num=Math.max(0,...JORNAL.edicoes.map(e=>e.num))+1;ed={id:'ed'+Date.now().toString(36),num,data:new Date().toLocaleDateString('pt-BR'),pub:false,preco:5,materias:[]};JORNAL.edicoes.push(ed)}
  ed.materias=ed.materias||[];
  ed.materias.push({id:'m'+Date.now().toString(36),sec:x.noticia.sec||'missao',tit:sub(x.noticia.tit),sub:sub(x.noticia.sub),txt:sub(x.noticia.txt),img:x.img||'',dest:!ed.materias.length,auto:1});
  salvaJornal();return ed.num;
}
