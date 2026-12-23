/* Clãs: o que cada passiva faz em número, num lugar só. Ficha, calculadora e registro da arena leem daqui.
   Regras puras, sem tela (testes/clas-v7.mjs). O cálculo do golpe continua em motor.js. */

/* testes de cena (fora da conta da arena): [teste, bônus, passiva] */
const CLA_CENA={
  uzumaki:[['Fuuinjutsu e selamento',2,'Herança de Selos']],
  yuki:[['Resistir a frio e neve',2,'Frio Constante']],
  hyuuga:[['Percepção',2,'Byakugan'],['Treino e estudo',2,'Disciplina Hyuuga']],
  sarutobi:[['Persuasão e política em Konoha',2,'Linhagem de Hokages']],
  aburame:[['Detectar e rastrear',2,'Corpo-Ninho']],
  inuzuka:[['Rastrear e perceber pelo cheiro',2,'Faro Inuzuka']],
  nara:[['Dedução',2,'Gênio Tático']],
  yamanaka:[['Investigação e interrogatório',2,'Leitura da Mente']],
  kazekage:[['Persuasão e política em Suna',2,'Herdeiros de Suna']],
  semcla:[['Treino',2,'Trabalho Duro']],
};
/* linhas extras de "Dados pra rolar" na ficha: mesma forma de dados() em app.js */
function dadosDoCla(f){
  const L=[],cls=f?.cls,cap=x=>Math.min(5,x),bar=cls==='bar'?1:0,junta=(...p)=>p.filter(x=>x[0]).map(([v,t])=>(v<0?'−':'+')+Math.abs(v)+' '+t).join(' ');
  const soma=(...p)=>cap(p.reduce((s,x)=>s+x[0],0));
  if(f?.cla==='akimichi'&&cls!=='shi'){const p=[[2,'Corpo-Escudo'],[bar,'Baransu']];L.push(['Bloqueio',soma(...p),junta(...p)])}
  if(f?.cla==='namikaze'){const g=cls==='gen'?2:0,a=[[2,'Mente Blindada'],[bar,'Baransu'],[g,'Olhar Atento']],s=[[2,'Mente Blindada'],[g,'Olhar Atento']];
    L.push(['Negar genjutsu',a.reduce((x,y)=>x+y[0],0),junta(...a)],['Sair do genjutsu',s.reduce((x,y)=>x+y[0],0),junta(...s)])}
  if(f?.cla==='yamanaka'){const p=[[1,'Mente Invasora'],[cls==='gen'?2:0,'classe'],[bar,'Baransu'],[1,'dono do turno']];L.push(['Ataque com genjutsu',soma(...p),junta(...p)])}
  if(f?.cla==='haruno'){const p=[[2,'Mãos que Curam'],[cls==='iya'?2:0,'classe'],[bar,'Baransu'],[1,'dono do turno']];L.push(['Cura, quando o mestre pede teste',soma(...p),junta(...p)])}
  for(const [t,v,n] of Object.hasOwn(CLA_CENA,f?.cla||'')?CLA_CENA[f.cla]:[]){const p=[[v,n],[bar,'Baransu']];L.push([t+' (cena)',soma(...p),junta(...p)])}
  return L;
}
/* passivas de clã na luta, com o estado de agora: [nome, texto] */
function passivasClaLuta(A,c){
  const cla=c?.st?.cla,v=c?.vida||0,mx=c?.st?.vidaMax||1,L=[];if(!cla)return L;
  const on=(b,sim,nao)=>b?'Ativa · '+sim:'Inativa · '+nao;
  if(cla==='uchiha')L.push(['Maldição do Ódio',on(MOTOR.odioUchiha(A,c),'+1 em todos os seus dados até o fim da luta','liga quando um aliado cai')]);
  if(cla==='senju')L.push(['Vontade Senju',on(v>0&&v<mx*.25,'recebe 10% menos dano','liga abaixo de 25% da vida')]);
  if(cla==='kaguya'){const p=Math.round(MOTOR.sangueDeGuerra(A,c,true)*100);L.push(['Sangue de Guerra',on(p>0,'+'+p+'% de dano físico','começa na rodada 2')])}
  if(cla==='chinoike')L.push(['Ferro no Sangue','+10% em jutsu e genjutsu (+20% contra Sangrando)']);
  if(cla==='namikaze')L.push(['Pernas Namikaze','deslocamento +50% e 2 Shunshin por turno'],['Mente Blindada','+2 pra negar e pra sair de genjutsu']);
  if(cla==='sarutobi')L.push(['Versatilidade Elemental','+10% em jutsu de elemento']);
  if(cla==='haruno')L.push(['Controle Perfeito','cura e técnica física custam 20% menos chakra']);
  if(cla==='aburame')L.push(['Colmeia Kikaichū',c.colmeiaOff>0?'Queimada · sem Marca e sem dreno até o fim do próximo turno dele':'Ativa · golpe que acerta deixa Marcado']);
  if(cla==='nara')L.push(['Gênio Tático',c.usouTatico?'Já usado nesta luta':'Disponível · 1x por luta']);
  if(cla==='akimichi')L.push(['Reserva Calórica',(2-(c.calorias||0))+' de 2 usos'],['Corpo-Escudo','+2 no bloqueio']);
  if(cla==='yamanaka')L.push(['Mente Invasora','+1 no ataque com genjutsu e +10% no dano dele']);
  if(cla==='kazekage')L.push(['Herança Magnética','+10% com arma e nas marionetes']);
  if(cla==='hoshigaki')L.push(['Sangue de Tubarão','golpe físico causa +10% e drena 8% do chakra máximo do alvo'],['Filho do Mar',on(!!c.naAgua,'+2 em todos os seus dados','o mestre liga quando a luta é na água')]);
  if(cla==='uzumaki')L.push(['Vitalidade Uzumaki','+50% de chakra máximo, já na ficha']);
  if(cla==='inuzuka')L.push(['Ninken Parceiro',A?.comb?.some(x=>x.mestreDe===c.id&&x.parceiro==='ninken'&&!x.caido)?'Na luta · age na sequência do dono':'Fora da luta · o mestre chama na arena']);
  if(cla==='hyuuga')L.push(['Punho Suave','golpes de tenketsu somam '+(c.st.juken||0)+' antes do rank']);
  return L;
}

/* ---------- segredo: o player só lê o que um shinobi formado saberia ----------
   Etapas de linhagem e palavras que ficam ??? até a ficha conquistar. O mestre lê tudo. */
const LH_SEGREDO=new Set(['mangekyo','susanoo','olho','deva','preta','chibaku','portao1','portao3','portao5','portao6','portao7','portao8',
  'senjutsu','manto','manto2','controle','mokuryu','byakugo','correntes','rasengan','hiraishin','hgiri']);
/* aparece se: não é segredo, a ficha já tem, o mestre marcou, ou só falta o player comprar (nível e etapa anterior feitos, sem marco) */
function lhAberto(f,id){
  if(!LH_SEGREDO.has(id))return true;const no=nosLinhagem.get(id);if(!no)return true;
  const tem=etapasDaLinhagem(f,no.t),[, , ,nivel,antes,marco]=no.n;
  return !!(tem.has(id)||marcosLinhagemValidos(f).includes(id)||!marco&&temLinhagem(f,no.t)&&(+f?.nivel||0)>=nivel&&antes.every(a=>tem.has(a)));
}
/* frases de texto de regra que entregam segredo ou custo de história */
const TXT_SEGREDO=/mangeky|susanoo|rinnegan|tenseigan|port(ão|ões)|modo sábio|jinch|biju|bijū|ficam? ocult|além do limite|pede um marco|criar a colônia|guardando chakra na testa/i;
const semSegredo=t=>String(t||'').split(/(?<=[.!?])\s+/).filter(s=>!TXT_SEGREDO.test(s)).join(' ');
/* clã como o player lê; quem chama decide se é mestre */
function claPublico(c){
  if(!c)return c;const par=p=>p.map(([n,t,...r])=>[n,semSegredo(t),...r]).filter(x=>x[1]);
  return {...c,p:par(c.p||[]),h:semSegredo(c.h),w:semSegredo(c.w),...(c.ramos?{ramos:c.ramos.map(r=>({...r,p:par(r.p)}))}:{})};
}
/* técnica que é etapa secreta de linhagem e a ficha ainda não abriu */
function jutsuSegredo(f,nome){
  const n=nomeJutsu(nome);for(const id of LH_SEGREDO){const no=nosLinhagem.get(id);if(no&&no.n[1]===n)return !f||!lhAberto(f,id)}
  return false;
}
/* técnica e truque da bijū como comando da arena (fonte/bijuu-dados.js diz o texto; motor.js faz a conta) */
const BIJUU_CMD={
  shukaku:[],
  matatabi:[{tipo:'jutsu',rank:'B',elem:'katon',ignora:.2,conds:[],n:'Chama Fantasma'}],
  isobu:[{tipo:'habil',clanHab:'casco',n:'Casco de Coral'}],
  songoku:[{tipo:'tecnica',rank:'C',conds:['Queimado (Katon)'],n:'Punho de Lava'}],
  kokuo:[{tipo:'habil',clanHab:'vapor',n:'Armadura de Vapor'}],
  saiken:[{tipo:'jutsu',rank:'C',elem:'suiton',conds:['Envenenado'],n:'Bolhas Corrosivas'}],
  chomei:[{tipo:'habil',clanHab:'escamas',n:'Pó de Escamas'}],
  gyuki:[{tipo:'habil',clanHab:'tentaculos',n:'Tentáculos da Bijū'},{tipo:'habil',clanHab:'tinta',n:'Tinta',txt:'Uma vez por luta, foge de uma prisão ou genjutsu sem teste.'}],
  kurama:[{tipo:'jutsu',rank:'B',elem:'',ignora:.3,conds:[],n:'Bijūdama'}],
};
const comandosBijuu=b=>!b?[]:(BIJUU_CMD[b.id]||[]).map(x=>({maestria:'Intermediário',ic:b.kj,sub:'bijū · '+b.n,txt:b.skill.txt,...x,nomeTec:x.n,bijuu:true}));
/* o que o texto de cada poder cobra e só o mestre mede: vai junto no registro */
const MODO_LEMBRA={portoes:'A vida drena a cada turno: o mestre diz quanto.',sabio:'Pede 2 turnos meditando antes. Falhar o controle 3 vezes vira pedra: o mestre decide.',jinchuriki:'Quem encosta no manto leva dano: o mestre diz quanto.'};
