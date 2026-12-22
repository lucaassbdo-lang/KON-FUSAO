/* ---------- Cenários prontos da arena (arco inicial) e falas dos NPCs ----------
   As falas são escritas pra mesa, no jeito de cada personagem (não são as falas do anime).
   Inimigos: pelo nome no Cofre (canônicos importados); se não achar, entra um NPC genérico do nível. */
const CENARIOS=[
  {id:'guizos',n:'Teste dos guizos',arco:'Formação dos times',fundo:'assets/bm-treino.webp',w:30,h:20,m:1.5,escuro:0,
    nota:'Os genin precisam tirar um dos dois guizos do cinto do sensei até o meio-dia. Quem não pegar fica sem almoço. O sensei não luta pra matar e foge se ficar cercado.',
    inimigos:[{cofre:'Kakashi Hatake',nv:64,estilo:'nin',chefe:1}],
    falas:[['Kakashi','Dois guizos, três de vocês. Façam a conta. Quem não pegar, volta pra Academia.'],
      ['Kakashi','Podem vir com vontade de me matar. Se vierem com menos que isso, nem vou sair do lugar.'],
      ['Kakashi','Interessante… mas quem largou o colega pra trás acabou de perder o teste.']]},
  {id:'ponte',n:'Ponte inacabada na névoa',arco:'País das Ondas',fundo:'assets/bm-ponte.webp',w:34,h:16,m:1.5,escuro:0,
    nota:'Névoa densa: ataques à distância acima de 10 m levam −2. O construtor da ponte precisa sobreviver. A ponte termina num vão: quem cair na água perde o turno.',
    inimigos:[{cofre:'Zabuza Momochi',nv:62,estilo:'ken',chefe:2},{cofre:'Haku',nv:40,estilo:'gen'}],
    falas:[['Zabuza','A névoa é minha casa. Aqui eu escuto seu coração antes de ver seu rosto.'],
      ['Zabuza','Moleques com bandana se achando ninjas… vou ensinar o que essa palavra quer dizer.'],
      ['Haku','Desculpe. Não tenho nada contra vocês. Só não posso deixar que passem.'],
      ['Haku','Quem tem alguém pra proteger fica mais forte. Eu tenho o meu.']]},
  {id:'irmaos',n:'Emboscada na estrada',arco:'País das Ondas',fundo:'assets/bm-floresta.webp',w:30,h:18,m:1.5,escuro:0,
    nota:'Uma poça d’água fora do lugar num dia sem chuva. Quem perceber (teste de Mente DT 12) age antes dos irmãos.',
    inimigos:[{cofre:'Gōzu',nv:24,estilo:'ken'},{cofre:'Meizu',nv:24,estilo:'ken'}],
    falas:[['Gōzu','Um já foi. Quem é o próximo da fila?'],['Meizu','A corrente está envenenada. Mexam-se bastante, fica mais rápido.']]},
  {id:'floresta',n:'Floresta da Morte',arco:'Exame Chunin · 2ª fase',fundo:'assets/bm-floresta.webp',w:36,h:24,m:1.5,escuro:0,
    nota:'Cinco dias, um pergaminho do Céu e um da Terra. Sem regra contra matar. Feras soltas: a cada rodada ímpar, role d6; no 1, aparece uma fera.',
    inimigos:[{cofre:'Dosu Kinuta',nv:16,estilo:'tai'},{cofre:'Zaku Abumi',nv:16,estilo:'nin'},{cofre:'Kin Tsuchi',nv:15,estilo:'gen'}],
    falas:[['Anko','Assinem o termo. Se morrerem lá dentro, a culpa é de vocês e a papelada é minha. Prefiro menos papelada.'],
      ['Anko','Gosto de quem sangra fácil. Mostra que ainda está vivo.'],
      ['Dosu','Nada pessoal. Recebemos ordens de testar um de vocês. Os outros são só o caminho.']]},
  {id:'prova',n:'Sala da prova escrita',arco:'Exame Chunin · 1ª fase',fundo:'assets/academia.webp',w:24,h:16,m:1,escuro:0,
    nota:'Sem luta. Dez perguntas impossíveis e a décima só no fim. Colar é permitido, ser pego tira 2 pontos. Três flagrantes e o time inteiro sai.',
    inimigos:[],
    falas:[['Ibiki','Cada um começa com dez pontos. Eu tiro. Vocês não ganham nada aqui dentro.'],
      ['Ibiki','Ser pego colando é mais vergonhoso que não saber a resposta. Um ninja que se entrega não serve pra missão nenhuma.'],
      ['Ibiki','Última pergunta. Quem não quiser responder pode sair agora, junto com o time. Quem ficar e errar nunca mais faz o exame.']]},
  {id:'preliminar',n:'Preliminares (1 contra 1)',arco:'Exame Chunin · preliminares',fundo:'assets/bm-exame.webp',w:28,h:20,m:1.5,escuro:0,
    nota:'Um contra um, sorteado no painel. O juiz para a luta quando alguém não pode continuar ou desiste. Interferir de fora desclassifica.',
    inimigos:[],
    falas:[['Hayate','(tosse) Daqui em diante é um contra um… (tosse) quem estiver mal, desista agora.'],
      ['Hayate','Acabou. Eu decido quando uma luta para. Ninguém mais.']]},
  {id:'final',n:'Arena das finais',arco:'Exame Chunin · finais',fundo:'assets/bm-exame.webp',w:40,h:28,m:1.5,escuro:0,
    nota:'Plateia de senhores feudais. Ganhar não garante promoção: o júri avalia como o ninja luta e decide.',
    inimigos:[],
    falas:[['Genma','Regra é a mesma de antes: eu digo quando acaba. E nada de esconder ferramenta na arquibancada.'],
      ['Genma','O público não veio ver ninguém desistir. Mas se precisar, desista.']]},
  {id:'invasao',n:'Invasão de Konoha',arco:'Exame Chunin · invasão',fundo:'assets/bm-exame.webp',w:40,h:28,m:1.5,escuro:0,
    nota:'Penas de genjutsu caem sobre a plateia: quem não passar em teste de Chakra DT 13 dorme por 2 turnos. Ninjas da Areia e do Som entram pelas quatro saídas.',
    inimigos:[{cofre:'Ninja do Som',nv:28,estilo:'nin',qtd:2},{cofre:'Baki',nv:55,estilo:'nin'}],
    falas:[['Baki','Sem pressa. A vila de vocês já caiu, só não perceberam ainda.']]},
  {id:'resgate',n:'Desfiladeiro do resgate',arco:'Resgate do desertor',fundo:'assets/bm-desfiladeiro.webp',w:36,h:20,m:1.5,escuro:0,
    nota:'Cada membro do Quarteto segura o time enquanto os outros fogem com o barril. Deixar alguém pra trás pra ganhar tempo é uma escolha válida.',
    inimigos:[{cofre:'Jirōbō',nv:40,estilo:'tai'},{cofre:'Kidōmaru',nv:40,estilo:'ken'}],
    falas:[['Jirōbō','Vocês estão atrasados. Fiquem aqui comigo, a gente conversa até a fome passar.'],
      ['Kidōmaru','Que jogo divertido! Eu coloco as peças, vocês tentam não virar teia.']]}];
/* falas soltas por NPC (Cofre/arena): o mestre copia ou anuncia no registro */
const FALAS_NPC={
  'Iruka':['Vocês podem ser os piores alunos que já tive, mas são meus alunos. Voltem inteiros.','Quem chegar atrasado amanhã limpa o quadro a semana inteira.'],
  'Anko':['Hora do recreio acabou. Agora começa a parte divertida.','Corram, gritem, chorem. Só não morram antes de eu terminar o lanche.'],
  'Ibiki':['Informação vale mais que um braço. Sei disso porque já perdi coisa pelos dois.','Medo é um professor ótimo. Eu só apresento vocês.'],
  'Kakashi':['Desculpa a demora, me perdi no caminho da vida.','Quem quebra regra é lixo. Quem abandona o time é pior que lixo.'],
  'Might Gai':['Se não conseguir dar cem voltas, dê duzentas!','A juventude não aceita desculpa, aceita suor!'],
  'Asuma':['Num jogo de shogi, o rei é quem a gente protege. Pensem em quem é o rei de vocês.'],
  'Kurenai':['Ilusão só funciona em quem quer acreditar nela. Aprendam a duvidar de vocês mesmos.'],
  'Jiraiya':['Pesquisa de campo! (olhando pra fonte termal)','Se vai aprender comigo, primeiro pague o lanche.'],
  'Tsunade':['Aposto que você não volta vivo. E eu sempre perco aposta, então vai logo.'],
  'Hokage':['A Vontade do Fogo não está nesse chapéu. Está em cada um que protege a vila.'],
  'Zabuza':['Lágrima é água desperdiçada. Na névoa, a gente economiza.'],
  'Orochimaru':['Que olhos bonitos… seria um desperdício deixá-los com você.','Tempo é o único inimigo que eu ainda não venci.'],
  'Kabuto':['Óculos, sorriso e um kit de primeiros socorros. Ninguém desconfia do médico.']};
function cenarioOpcoes(){return `<option value="">Nenhum (mesa vazia)</option>${[...new Set(CENARIOS.map(c=>c.arco))].map(a=>`<optgroup label="${esc(a)}">${CENARIOS.filter(c=>c.arco===a).map(c=>`<option value="${c.id}">${esc(c.n)}</option>`).join('')}</optgroup>`).join('')}`}
/* monta o cenário numa luta aberta: mesa, inimigos posicionados e o recado do mestre no registro */
const TERRENO_CEN={
  guizos:[['cob',.22,.3,2.2],['cob',.75,.7,2],['alto',.5,.18,1.6]],
  ponte:[['cob',.3,.5,1.4],['alto',.82,.35,1.6]],
  irmaos:[['cob',.25,.4,2],['cob',.7,.65,1.8]],
  floresta:[['alto',.2,.25,2],['alto',.78,.7,2],['cob',.5,.5,2.6],['cob',.15,.8,2]],
  prova:[],preliminar:[['alto',.5,.08,3]],final:[['alto',.5,.1,2.5],['cob',.15,.5,1.4],['cob',.85,.5,1.4]],
  invasao:[['alto',.3,.2,2.2],['cob',.6,.55,2],['cob',.2,.75,1.6]],
  resgate:[['cob',.4,.4,2],['alto',.75,.25,2],['cob',.65,.8,1.8]]
};
function aplicaCenario(id){
  const C=CENARIOS.find(c=>c.id===id);if(!C||!AR)return;
  const M=mesaDoAR();Object.assign(M,{fundo:C.fundo,w:C.w,h:C.h,m:C.m,escuro:C.escuro,tracos:[],areas:[],rastro:{}});
  /* terreno pronto do cenário: [tipo, x e y em fração da mesa, raio em células] */
  {const cl={ponte:{t:'nevoa',h:'dia'},invasao:{t:'limpo',h:'tarde'},resgate:{t:'chuva',h:'dia'}}[id]/* noite só quando o mestre escolhe em Clima e hora */;if(cl)M.clima=cl;else delete M.clima}
  M.terreno=(TERRENO_CEN[id]||[]).map(([k,fx,fy,rc])=>({k,x:Math.round(fx*C.w*(M.cel||48)),y:Math.round(fy*C.h*(M.cel||48)),r:Math.round(rc*(M.cel||48))}));
  AR.cenario={id:C.id,n:C.n,nota:C.nota};
  const cof=typeof ARQ!=='undefined'?ARQ.itens:[];
  let k=0;
  for(const ini of C.inimigos){
    const x=cof.find(y=>semAcento(y.nome)===semAcento(ini.cofre));
    const qtd=ini.qtd||1;
    if(x)inimigoPraArena(x,{lado:'i',qtd,chefe:ini.chefe||0});
    else for(let i=0;i<qtd;i++){const L=npc(qtd>1?`${ini.cofre} ${i+1}`:ini.cofre,ini.nv,ini.estilo||'tai','i',ini.chefe||0);AR.comb.push(L)}
    k+=qtd;
  }
  /* inimigos do lado direito, em linha */
  const ids=AR.comb.filter(c=>c.lado==='i').map(c=>c.id);const cel=M.cel||50;
  ids.forEach((id,i)=>{M.pos[id]={x:Math.round(C.w*cel*.75),y:Math.round(C.h*cel*(i+1)/(ids.length+1))}});
  MOTOR.log(AR,`地 Cenário: ${C.n}. ${C.nota}`);
  salvaAR();
}
/* janela das falas (mestre): anunciar no registro da luta ou copiar */
function abreFalas(){
  if(!ehMestre())return;
  const C=AR?.cenario&&CENARIOS.find(c=>c.id===AR.cenario.id);
  const grupos=[...(C?[[C.n,C.falas]]:[]),...Object.entries(FALAS_NPC).map(([n,L])=>[n,L.map(t=>[n,t])])];
  const m=modal(`<h2 style="font:400 26px var(--disp);margin:0 0 4px">FALAS DOS NPCS</h2><p class="trv">Toque pra anunciar no registro da luta${AR?'':' (abra uma luta)'} ou copie pro Discord. Escritas pra mesa, no jeito de cada um.</p>
    ${C?`<p class="bloco" style="margin:8px 0"><b>${esc(C.n)}:</b> ${esc(C.nota)}</p>`:''}
    <div class="flGr">${grupos.map(([g,L])=>`<details${C&&g===C.n?' open':''}><summary>${esc(g)}</summary>${L.map(([q,t])=>`<div class="flL"><p><b>${esc(q)}:</b> “${esc(t)}”</p><span><button class="bt mini" data-flan="${esc(q)}|${esc(t)}"${AR?'':' disabled'}>Anunciar</button><button class="bt mini" data-flcp="${esc(q)}: “${esc(t)}”">Copiar</button></span></div>`).join('')}</details>`).join('')}</div>
    <div style="margin-top:10px"><button class="bt" data-fecha>Fechar</button></div>`);
  m.firstElementChild.classList.add('larga');
  $$('[data-flan]',m).forEach(b=>b.onclick=()=>{const [q,t]=b.dataset.flan.split('|');if(!AR)return toast('A luta fechou.');snapshot();MOTOR.log(AR,`言 ${q}: “${t}”`);salvaAR();rArena();toast('Anunciado no registro.')});
  $$('[data-flcp]',m).forEach(b=>b.onclick=()=>{navigator.clipboard?.writeText(b.dataset.flcp).then(()=>toast('Copiado.'),()=>toast('Não deu pra copiar.'))});
}
/* colar imagem (Ctrl+V) na arena vira o fundo da mesa, já na proporção da imagem */
document.addEventListener('paste',async e=>{
  if(atual!=='arena'||!AR||!ehMestre()||document.querySelector('body>.modal'))return;
  const a=document.activeElement;if(a&&/^(INPUT|TEXTAREA)$/.test(a.tagName))return;
  const it=[...e.clipboardData?.items||[]].find(t=>t.type.startsWith('image/'));if(!it)return;
  e.preventDefault();const f=it.getAsFile();
  const url=await new Promise(ok=>{const fr=new FileReader();fr.onload=()=>{const im=new Image();im.onload=()=>{const k=Math.min(1,1600/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=Math.round(im.width*k);c.height=Math.round(im.height*k);c.getContext('2d').drawImage(im,0,0,c.width,c.height);
    /* claridade média: imagem clara ganha mais escurecimento pras peças aparecerem */
    let s=0;const d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;for(let i=0;i<d.length;i+=400)s+=d[i]*.3+d[i+1]*.59+d[i+2]*.11;ok({u:c.toDataURL('image/webp',.82),q:im.width/im.height,luz:s/(d.length/400)/255})};im.src=fr.result};fr.readAsDataURL(f)});
  snapshot();const M=mesaDoAR();M.fundo=url.u;M.h=Math.max(6,Math.round(M.w/url.q));M.escuro=Math.round(Math.max(0,Math.min(.25,(url.luz-.6)*.6))*20)/20;
  salvaAR();rArena();toast('Imagem colada como fundo da mesa. Ajuste em Mais → Mesa se precisar.');
});
