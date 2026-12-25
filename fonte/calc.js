
/* ===== Calculadora (trazida do API//CULTURA): escreve a conta do jeito que se fala e puxa os números da ficha ou do lutador ===== */
let kcExp='',kcOrig='';
const kcHist=()=>cfg.contas||(cfg.contas=[]);
const kcFmt=v=>v==null?'':Math.abs(v)>=1e15?v.toExponential(4):v.toLocaleString('pt-BR',{maximumFractionDigits:4});
const PERKS_CALCULADOS={
  'Coração do Grupo':'Cura os aliados ativos, remove medo e atordoamento a partir do nível II e concede +1 por dois turnos no III.',
  'Voz de Comando':'Selecione um aliado. Concede bônus no próximo dado ou uma ação no nível III.',
  'Gato Preto':'Selecione um inimigo. A penalidade vale no próximo dado. O mestre arbitra a consequência de um 1 natural no nível III.',
  'Corpo Endurecido':'Reflete 5%, 10% ou 15% da vida perdida em golpe inimigo corpo a corpo como dano verdadeiro.',
  'Dor Fantasma':'O alvo perde 5%, 8% ou 10% de vida por turno enquanto a condição de genjutsu do usuário durar.',
  'Selo de Domínio':'Na resolução Kon, as condições de jutsu duram um turno extra. Nos níveis II e III, o alvo sofre −1 ou −3 para negar o jutsu.',
  'Kai':'Na defesa contra genjutsu pela opção Negar, soma +2 a partir do nível II. Negar genjutsu custa metade do chakra. No III, 1x por luta quebra um genjutsu sem teste.',
  'Mente Fortaleza':'Na defesa Negar contra genjutsu soma +2 ou +4. No nível III, genjutsus D e C não causam dano nem ilusão.',
  'Inquebrável':'Cada acerto tira no máximo 50%, 40% ou 30% da vida máxima após o escudo. No III, quando o limite segura um golpe, você ganha +1 em todos os seus dados (ataque e defesa) no seu próximo turno.',
  'Sobrecarga':'Preparar custa 10% da vida máxima e gasta 1 ação. O próximo jutsu de dano consome o bônus mesmo se errar. Cura, escudo e genjutsu não gastam.',
  'Mão Dupla':'Repete a última cura de jutsu do usuário em outro aliado, com 50%, 75% ou 100%. Passa pelo ferimento e pelas condições de quem recebe.',
  'Olho Analítico':'Marca o inimigo como analisado pro lado do usuário. II: +1 no dado de ataque do lado contra ele. III: +20% de dano nele. O mestre conta a fraqueza e a afinidade.',
  'Cirurgião de Campo':'Passiva: as curas do usuário ignoram +1 grau de ferimento (+2 no II e III; soma com o grau do Iyashino). No III, 1x por luta, a cura também trata o ferimento e quem recebe volta pra Leve.',
  'Anatomia Shinobi':'Contra alvo analisado (Leitura de Combate ou Olho Analítico do seu lado), crítico a partir de 19 (18 no II). No III o crítico vale ×2 em vez de ×1,5.',
  'Sangue Grosso':'A arena encurta condições temporárias prejudiciais a partir do nível II. No III bloqueia veneno e sangramento. O mestre classifica venenos comuns no nível I.',
  'Teimosia':'O motor soma +2 ou +4 ao teste de queda. Benefícios por sessão ficam com o mestre.',
  'Chuva de Aço':'Cada acerto extra do arremesso usa metade da base e passa pela defesa.',
  'Fôlego de Fornalha':'Recuperação de vida por turno. No nível 3 remove a condição mais antiga.',
  'Respiração de Chakra':'Recuperação de chakra por turno.',
  'Velocidade Cegante':'Aplica a penalidade de esquiva quando a agilidade do alvo é metade da sua ou menor.',
  'Punho de Aço':'Dano de soco e técnica física (+2/+3/+3 por Taijutsu). Ignora 10%/20%/35% da resistência.',
  'Gume de Aço':'Dano de arma corpo a corpo (+2/+3/+3 por Agilidade). Ignora 10%/20%/35% da resistência.',
  'Mãos de Cura':'Cura +2/+3/+3 por Ninjutsu. II ignora corta-cura de Sangrando e Queimado; III ignora todo corta-cura.',
  'Afinidade Primordial':'Dano base de Ninjutsu.',
  'Pele de Ferro':'Resistência física, com bônus em área no nível 3.',
  'Coração de Mamute':'Vida máxima.',
  'Reserva Profunda':'Chakra máximo.',
  'Controle Refinado':'Custo em chakra.',
  'Ruptura':'Ignora resistência em Ninjutsu.',
  'Mira de Agulha':'Dano ao selecionar Arremesso, a partir do nível 2.',
  'Saque Relâmpago':'Primeira ação e penalidade de sequência.',
  'Passo Fantasma':'Esquiva e 20 natural no nível 3.',
  'Fio da Navalha':'Faixa de crítico.',
  'Quebra-Guarda':'Bloqueio do alvo não dobra a resistência. Nível 2: −1 no próximo dado de quem bloqueou; nível 3: −2.',
  'Postura de Montanha':'Resistência ao defender e imunidade a Derrubado. O mestre arbitra empurrões.',
  'Golpe Executor':'Bônus de dano contra alvo com vida baixa. No nível 3, contra alvo abaixo de 10% da vida, a arena rola o d20 no acerto e o mestre confirma a queda no cartão.',
  'Fúria da Juventude':'Dano físico, dado e imunidade conforme a vida perdida para inimigos.',
};
function listaPerksCalculadora(perks,combatente){
  const ativos=PK.filter(p=>pl({perks},p[1]));
  if(!ativos.length)return '';
  const furia=MOTOR.furia(combatente);
  return `<details class="perksConta"><summary>Perks da ficha (${ativos.length})</summary><ul>${ativos.map((p)=>{
    const nome=p[1],nivel=pl({perks},nome),regra=PERKS_CALCULADOS[nome];
    const limite=combatente&&MOTOR.limitePerk(combatente,nome);
    const usos=limite?' · '+(combatente.usos?.[nome]||0)+'/'+limite+' usos na luta':'';
    const estado=nome==='Fúria da Juventude'&&combatente?(furia.dano?` · ativa (+${Math.round(furia.dano*100)}% no físico)`:' · inativa'):'';
    return `<li><b>${esc(nome)} · ${nivel}${estado}${usos}</b><p>${esc(p.slice(2,2+nivel).map((v,i)=>['I','II','III'][i]+' · '+v).join(' / '))}</p><small><b>${({p:'Passiva.',a:'Uso: 1 ação.',l:'Uso sem gastar ação.',m:'O mestre resolve.',c:'Cena.'})[usoPerk(nome,nivel)]}</b> ${regra?esc(regra):usoPerk(nome,nivel)==='c'?'O mestre aplica quando a cena pedir.':'A arena aplica sozinha.'}</small></li>`;
  }).join('')}</ul></details>`;
}
function combatenteCalc(orig){
  const [t,id]=String(orig||'').split(':');
  if(t==='l')return AR?.comb.find(x=>x.id===id);
  const f=fichas.find(x=>x.id===id)||fichas.find(x=>x.id===fAtual);
  if(f)return {st:estadoDeFicha(f),vida:f.vidaAt,ck:f.ckAt,cond:[],lesoes:(f.lesoes||[]).map(l=>l.n),ferida:+f.ferida||0};
}
/* origem: 'f:<idFicha>' ou 'l:<idLutador>' */
function kcVars(orig, salvas = cfg.variaveisCalc || {}){
  const [t,id]=String(orig||'').split(':'),H=kcHist()[0];let b=null;
  if(t==='l'&&typeof AR!=='undefined'&&AR){const c=AR.comb.find(x=>x.id===id);if(c){const s=c.st||{};
    b=[['vida','Vida agora',c.vida],['vidamax','Vida máxima',s.vidaMax],['ck','Chakra agora',c.ck],['ckmax','Chakra máximo',s.ckMax],['soco','Soco',s.soco],['arma','Arma',s.arma],['jut','Jutsu (rank C)',s.jut],['gen','Genjutsu (C)',s.gen],['cura','Cura (C)',s.cura],['res','Resistência',s.res],['acoes','Ações',s.acoes],['nivel','Nível',c.nv],
       ['tai','Taijutsu',s.tai],['agi','Agilidade',s.agi],['con','Constituição',s.con],['cha','Chakra (atributo)',s.cha],['nin','Ninjutsu',s.nin],['agen','Genjutsu (atributo)',s.genA],['men','Mente',s.men]]}}
  if(!b){const f=fichas.find(x=>x.id===id)||fichas.find(x=>x.id===fAtual);
    if(f){const n=numerosDeFicha(f),k={...n,vida:n.vidaMax,ck:n.ckMax,acoes:calc(f).acoes},a=attrs(f); /* arredondado igual na luta: a conta pronta bate com o golpe */
      b=[['vida','Vida atual',f.vidaAt??k.vida],['vidamax','Vida máxima',k.vida],['ck','Chakra atual',f.ckAt??k.ck],['ckmax','Chakra máximo',k.ck],['soco','Soco',k.soco],['arma','Arma',k.arma],['jut','Jutsu (rank C)',k.jut],['gen','Genjutsu (C)',k.gen],['cura','Cura (C)',k.cura],['res','Resistência',k.res],['acoes','Ações',k.acoes],['nivel','Nível',f.nivel],
         ['tai','Taijutsu',a.tai],['agi','Agilidade',a.agi],['con','Constituição',a.con],['cha','Chakra (atributo)',a.cha],['nin','Ninjutsu',a.nin],['agen','Genjutsu (atributo)',a.gen],['men','Mente',a.men]]}}
  const fonte=combatenteCalc(orig);
  if(fonte){
    b ||= [];
    b.push(['bonus_punho','Punho de Aço · bônus já incluído no soco',MOTOR.bonusPunho(fonte.st.tai,MOTOR.perk(fonte,'Punho de Aço'))],['arremesso','Dano à distância com os perks',MOTOR.danoBase(fonte,'arma','C',{distancia:true})],
      ['custo_jutsu_c','Custo de Ninjutsu C com os perks',MOTOR.custo('jutsu','C',fonte,'Intermediário')],
      ['ignora_soco','Resistência ignorada pelo soco (fração)',MOTOR.ignoraResistencia(fonte,{tipo:'soco'})],
      ['ignora_jutsu','Resistência ignorada pelo jutsu (fração)',MOTOR.ignoraResistencia(fonte,{tipo:'jutsu'})],
      ['critico_min','Menor d20 para crítico',MOTOR.criticoMinimo(fonte)]);
  }
  b=(b||[]).map(([k,l,v])=>[k,l,Math.round((+v||0)*100)/100]);
  /* multiplicadores de rank dos jutsus: jut × rb */
  const R=MOTOR.RKM;['D','C','B','A','S'].forEach(r=>b.push(['r'+r.toLowerCase(),'Rank '+r+' (×'+R[r][0]+')',R[r][0]]));
  b.push(['ans','Último resultado',H?H.v:0]);
  const resolvidas = [...b], falta = Object.entries(salvas);
  for (let i = 0; i < falta.length; i++) {
    let progresso = false;
    for (const [nome, expressao] of falta) {
      if (resolvidas.some(([n]) => n === nome)) continue;
      try {
        const v = kcConta(expressao, resolvidas);
        if (v != null) { resolvidas.push([nome, expressao, v]); progresso = true; }
      } catch {}
    }
    if (!progresso) break;
  }
  return resolvidas;
}
/* lê conta do jeito brasileiro: 1.000,5 · 45k · 2kk · 10% · x e ÷ */
function kcConta(src,vars){
  if (String(src).length > 440) throw 'conta longa demais';
  let t=String(src).toLowerCase().replace(/×|\bx\b|(?<=\d)x(?=\d)/g,'*').replace(/÷/g,'/').replace(/−|–/g,'-').replace(/\s+/g,' ');
  t=t.replace(/(\d)\.(?=\d{3}(?!\d))/g,'$1').replace(/(\d),(\d)/g,'$1.$2').replace(/(^|[^\d]),(\d)/g,'$10.$2').replace(/(\d),(?!\d)/g,'$1');
  const tk=[];let i=0;
  while(i<t.length){const c=t[i];
    if(c===' '){i++;continue}
    if(/[\d.]/.test(c)){let j=i;while(j<t.length&&/[\d.]/.test(t[j]))j++;
      let n=Number(t.slice(i,j));if(isNaN(n))throw 'número estranho';
      while(t[j]==='k'){n*=1000;j++}
      if(t[j]==='m'&&!/[a-z]/.test(t[j+1]||'')){n*=1e6;j++}
      tk.push({n});i=j;continue}
    if(/[a-zà-ú_]/.test(c)){let j=i;while(j<t.length&&/[a-zà-ú_0-9]/.test(t[j]))j++;
      const w=t.slice(i,j),v=vars.find(x=>x[0]===w);
      if(!v)throw `não conheço "${w}"`;
      tk.push({n:+v[2]||0});i=j;continue}
    if('+-*/^()%'.includes(c)){tk.push({o:c});i++;continue}
    throw `"${c}" não é conta`}
  let p=0;const pk=()=>tk[p],nx=()=>tk[p++];
  function prim(){const x=nx();if(!x)throw 'conta incompleta';
    if(x.o==='('){const r=add();if(!pk()||pk().o!==')')throw 'falta fechar parêntese';nx();return post(r)}
    if(x.n!==undefined)return post({v:x.n});
    throw 'conta incompleta'}
  function post(r){while(pk()&&pk().o==='%'){nx();r={v:r.v/100,pct:true}}return r}
  function pow(){let a=prim();if(pk()&&pk().o==='^'){nx();const b=sinal();a={v:Math.pow(a.v,b.v)}}return a}
  function sinal(){
    if(pk()?.o==='+'||pk()?.o==='-'){
      const negativo=nx().o==='-',r=sinal();
      return {...r,v:negativo?-r.v:r.v};
    }
    return pow();
  }
  function mul(){let a=sinal();
    while(pk()&&(pk().o==='*'||pk().o==='/'||pk().n!==undefined||pk().o==='(')){
      const o=(pk().o==='*'||pk().o==='/')?nx().o:'*',b=sinal();
      if(o==='/'&&b.v===0)throw 'divisão por zero';
      a={v:o==='*'?a.v*b.v:a.v/b.v}}
    return a}
  function add(){let a=mul();
    while(pk()&&(pk().o==='+'||pk().o==='-')){
      const o=nx().o,b=mul(),dd=b.pct?a.v*b.v:b.v;
      a={v:o==='+'?a.v+dd:a.v-dd}}
    return a}
  if(!tk.length)return null;
  const r=add();
  if(p<tk.length)throw 'sobrou coisa na conta';
  if(!isFinite(r.v))throw 'deu infinito';
  return Math.round(r.v*1e6)/1e6;
}
const KC_TECLAS=[['C','limpar'],['(',''],[')',''],['⌫','apagar'],['7'],['8'],['9'],['÷'],['4'],['5'],['6'],['×'],['1'],['2'],['3'],['−'],['0'],[','],['%'],['+'],['k','mil'],['^','potência'],['ans','último'],['=','guardar']];
function kcOrigens(){
  const o=fichas.filter(f=>!f.morto&&!f.pubNpc).map(f=>['f:'+f.id,'Ficha · '+f.nome]);
  if(typeof AR!=='undefined'&&AR)for(const c of AR.comb)o.push(['l:'+c.id,'Luta · '+c.nome]);
  return o;
}
function kcProntas(orig){
  const v=Object.fromEntries(kcVars(orig).map(x=>[x[0],x[2]])),R=MOTOR.RKM,L=[];
  if(v.soco!=null){L.push(['soco',v.soco],['arma',v.arma],['arremesso',v.arremesso]);
    ['D','C','B','A','S'].forEach(r=>L.push(['jutsu '+r+' · '+MOTOR.custo('jutsu',r,combatenteCalc(orig),'Intermediário')+' chakra',Math.round(v.jut*R[r][0])]));
    L.push(['cura C',v.cura],['cura B',Math.round(v.cura*R.B[0])],['resistência ao defender',v.res*MOTOR.multBloqueio(null,combatenteCalc(orig),false)])}
  return L;
}

/* ===== simulador de golpe (igual ao da calculadora do API//CULTURA): nada aqui é salvo ===== */
const kcSim={acao:'soco',bonus:0,fixo:0,crit:false,mult:0,red:0,res:0,alvoDef:false,adapt:false,dano:0,def:false};
const KC_ACOES=[['soco','Soco','soco','C'],['arma','Arma','arma','C'],['arremesso','Arremesso','arma','C',1],
  ...['D','C','B','A','S'].map(r=>['jut'+r,'Ninjutsu '+r,'jutsu',r]),...['D','C','B','A','S'].map(r=>['gen'+r,'Genjutsu '+r,'genjutsu',r])];
function kcSimHTML(orig){
  const f=combatenteCalc(orig);if(!f)return '';
  const S=kcSim,a=KC_ACOES.find(x=>x[0]===S.acao)||KC_ACOES[0];
  /* a mesma conta da arena (motor.js): classe, clã, perks, teto de bônus, crítico e resistência até metade do golpe */
  const L=f.id?f:MOTOR.lutador({id:'eu',nome:'Eu',lado:'a',st:f.st,vida:f.vida??f.st.vidaMax});
  const G=MOTOR.golpeSolto(L,{tipo:a[2],rank:a[3],distancia:!!a[4]},{res:S.res,red:S.red,defendendo:S.alvoDef,crit:S.crit,mult:S.mult,bonus:S.bonus,fixo:S.fixo,adaptado:S.adapt&&f.st.cls==='bar'});
  const R=MOTOR.recebeSolto(L,S.dano,{defendendo:S.def});
  const vida=f.vida??f.st.vidaMax??0;
  const nm=(k,rot,v,ex='min="0"')=>`<label class="smNum"><span>${esc(rot)}</span><input type="number" inputmode="decimal" data-ks="${k}" value="${v?esc(String(v)):''}" placeholder="0" ${ex}></label>`;
  const ck=(k,rot,v)=>`<label class="smChk"><input type="checkbox" data-ks="${k}" ${v?'checked':''}><span>${esc(rot)}</span></label>`;
  const ps=L=>`<ol class="smPassos">${L.map(([n,v])=>`<li><span>${esc(n)}</span><b>${typeof v==='number'?kcFmt(v):esc(String(v))}</b></li>`).join('')}</ol>`;
  return `<details class="kcSim" open><summary>Simulador de golpe <small>nada aqui é salvo</small></summary>
  <div class="smDuas"><div class="smGrupo"><b>um golpe seu</b>
    <div class="smLinha"><label class="smNum"><span>ação</span><select data-ks="acao">${KC_ACOES.map(x=>`<option value="${x[0]}"${x[0]===S.acao?' selected':''}>${x[1]}</option>`).join('')}</select></label>
      ${nm('bonus','bônus %',S.bonus,'step="1"')}${nm('fixo','dano fixo extra',S.fixo)}${ck('crit','crítico',S.crit)}${S.crit?nm('mult','multiplicador crítico (0 = o da ficha)',S.mult,'min="0" step="0.1"'):''}</div>
    <div class="smLinha">${nm('red','redução % do alvo',S.red,'min="0" max="100"')}${nm('res',a[2]==='genjutsu'?'chakra do alvo':'resistência do alvo',S.res)}${ck('alvoDef','alvo defendendo',S.alvoDef)}${f.st.cls==='bar'?ck('adapt','adaptado a ele',S.adapt):''}</div>
    ${ps(G.passos)}<div class="smRes"><small>sai da sua mão</small><b>${kcFmt(G.bruto)}</b><small>chega no alvo</small><b class="g">${kcFmt(G.total)}</b></div></div>
  <div class="smGrupo"><b>recebendo um golpe</b>
    <div class="smLinha">${nm('dano','dano do ataque',S.dano)}${ck('def','defendendo',S.def)}</div>
    ${ps(R.passos)}<div class="smRes"><small>você perde</small><b class="r">${kcFmt(R.vida)}</b><small>vida depois</small><b>${kcFmt(Math.max(0,vida-R.vida))}</b></div></div></div>
  <p class="smNota">É a mesma conta da arena: dano base, bônus em % somados até o teto, crítico, redução do alvo e a resistência por último (ela segura no máximo metade do golpe).</p></details>`;
}
function kcSimLiga(m,orig){
  const box=$('#kcSimBox',m);if(!box)return;
  const muda=e=>{const el=e.target.closest('[data-ks]');if(!el)return;const k=el.dataset.ks;
    kcSim[k]=el.type==='checkbox'?el.checked:el.tagName==='SELECT'?el.value:Math.max(-1e9,Math.min(1e9,+String(el.value).replace(',','.')||0));
    if(el.type!=='number'){box.innerHTML=kcSimHTML(orig);box.querySelector(`[data-ks="${k}"]`)?.focus();return}
    /* digitando: troca só os resultados. O campo fica como a pessoa deixou (vazio, "1," ou com o cursor no meio) */
    const novo=document.createElement('div');novo.innerHTML=kcSimHTML(orig);
    const de=novo.querySelectorAll('.smPassos,.smRes'),pra=box.querySelectorAll('.smPassos,.smRes');pra.forEach((x,i)=>de[i]&&x.replaceWith(de[i]))};
  box.oninput=e=>{if(e.target.type==='number')muda(e)};box.onchange=e=>{if(e.target.type!=='number')muda(e)};
}

function abreCalc(orig) {
  const m = modal('<div id="kcRaiz"></div>');
  m.classList.add('kcModal');
  montaCalc(m, orig);
}

function montaCalc(m, orig, acoplada = false) {
  kcOrig = orig || kcOrig;
  let ors = kcOrigens(), alvoCalc = '';
  const ativosCalc = () => AR ? AR.comb.filter((c) => !c.caido) : [];
  /* alvo: o que já está marcado na arena; senão, o primeiro inimigo de quem está na conta. Nunca o próprio por engano. */
  const acertaAlvos = () => {
    ors = kcOrigens();
    if (!ors.some((o) => o[0] === kcOrig)) kcOrig = ors[0]?.[0] || '';
    const L = ativosCalc();
    if (L.some((c) => c.id === alvoCalc)) return;
    const eu = L.find((c) => 'l:' + c.id === kcOrig), marcado = L.find((c) => arAcao.alvos.includes(c.id) && c.id !== eu?.id);
    alvoCalc = (marcado || L.find((c) => eu ? MOTOR.hostil(eu, c) : c.lado === 'i'))?.id || '';
  };
  acertaAlvos();
  const fichaId = () => kcOrig.startsWith('f:') ? kcOrig.slice(2) : AR?.comb.find((c) => 'l:' + c.id === kcOrig)?.fichaId;
  const fixadas = () => (cfg.contasFixadas || {})[fichaId()] || [];
  const calcula = () => kcConta(kcExp.trim().split('=').at(-1), kcVars(kcOrig));
  const pinta=()=>{
    acertaAlvos();
    const vars=kcVars(kcOrig),H=kcHist(),pr=kcProntas(kcOrig);
    $('#kcRaiz',m).innerHTML=`<h2 style="font:400 26px var(--disp);margin:0 0 8px">CALCULADORA</h2>
    <p class="kcLead">Escreva do jeito que fala: <b>45k − 12.500</b>, <b>jut × rb</b>, <b>soco + 10%</b>.</p>
    <label class="kcOrig"><span>Números de</span><select id="kcOrig">${ors.length?ors.map(([k,n])=>`<option value="${esc(k)}" ${k===kcOrig?'selected':''}>${esc(n)}</option>`).join(''):'<option value="">sem fichas</option>'}</select></label>
    <div class="kcVisor"><input id="kcIn" class="kcExp" value="${esc(kcExp)}" placeholder="0" maxlength="440" autocomplete="off" spellcheck="false" inputmode="text" aria-label="Conta"><div class="kcRes" id="kcRes" aria-live="polite"></div></div>
    <div class="loreAcoes">
      <button class="bt" type="button" id="kcCopia">Copiar pro Discord</button>
      ${fichaId() ? '<button class="bt" type="button" id="kcFixa">Fixar nesta ficha</button>' : ''}
    </div><p class="trv">Para salvar uma variável, use <code>meuDano = jut × rb</code> e pressione Enter.</p>
    ${acoplada && ehMestre() && AR?.comb.length ? `<div class="loreAcoes"><label>Alvo <select id="kcAlvo"><option value="">Escolha</option>${ativosCalc().map((c) => `<option value="${esc(c.id)}"${c.id===alvoCalc?' selected':''}>${esc(c.nome)}</option>`).join('')}</select></label>
      <button class="bt red" type="button" id="kcDano">Causar dano</button><button class="bt" type="button" id="kcCura">Curar</button></div>` : ''}
    ${fixadas().length ? `<div class="kcLab">Fixadas nesta ficha</div><div class="kcChips">${fixadas().map((e,i) => `<button class="bt" data-kc-fixada="${i}">${esc(e)}</button><button class="bt" data-kc-desfixa="${i}" aria-label="Desafixar ${esc(e)}">×</button>`).join('')}</div>` : ''}
    ${Object.entries(cfg.variaveisCalc || {}).length ? `<details><summary>Variáveis salvas</summary>${Object.entries(cfg.variaveisCalc).map(([nome,exp]) => `<div class="linha"><span>${esc(nome)} = ${esc(exp)}</span><button class="bt" data-kc-var="${esc(nome)}">Remover</button></div>`).join('')}</details>` : ''}
    <div class="kcTeclas">${KC_TECLAS.map(([k,ti])=>`<button type="button" class="kcK ${k==='='?'eq':/^[÷×−+^%]$/.test(k)?'op':/^(C|⌫)$/.test(k)?'fn':''}" data-ck="${esc(k)}"${ti?` title="${esc(ti)}"`:''}>${esc(k)}</button>`).join('')}</div>
    <div class="kcLab">números · toque pra usar</div><div class="kcChips">${vars.map(([k,l,v])=>`<button type="button" class="kcV" data-cv="${k}" title="${esc(l)}"><b>${k}</b><span>${kcFmt(v)}</span></button>`).join('')}</div>
    ${listaPerksCalculadora(combatenteCalc(kcOrig)?.st.perks,kcOrig.startsWith('l:')?combatenteCalc(kcOrig):null)}
    ${pr.length?`<div class="kcLab">contas prontas</div><div class="kcProntas">${pr.map(([n,v])=>`<div><span>${esc(n)}</span><b>${kcFmt(v)}</b></div>`).join('')}</div>`:''}
    ${acoplada?'':`<div id="kcSimBox">${kcSimHTML(kcOrig)}</div>`}
    <div class="kcLab">guardadas · ${H.length}${H.length?' <button type="button" class="kcLimpa" id="kcLimpa">limpar</button>':''}</div>
    ${H.length?`<ol class="kcHist">${H.map((c,i)=>`<li><button type="button" class="kcUsa" data-cu="${i}"><span>${esc(c.e)}</span><b>= ${kcFmt(c.v)}</b></button><button type="button" class="kcDel" data-cd="${i}" aria-label="Apagar">✕</button></li>`).join('')}</ol>`:'<p class="kcVazio">Aperte <b>=</b> ou Enter pra guardar a conta.</p>'}
    <div style="margin-top:12px"><button class="bt" ${acoplada ? 'id="kcFechaPainel"' : 'data-fecha'}>Fechar</button></div>`;
    liga();previa();if(!acoplada)kcSimLiga(m,kcOrig)};
  const previa=()=>{const el=$('#kcRes',m);if(!el)return;if(!kcExp.trim()){el.className='kcRes';el.textContent='';return}
    try{const v=calcula();el.className='kcRes ok';el.textContent=v==null?'':'= '+kcFmt(v)}catch(e){el.className='kcRes err';el.textContent=String(e)}};
  const poe=txt=>{const i=$('#kcIn',m);if(!i)return;const a=i.selectionStart??i.value.length,b=i.selectionEnd??a;kcExp=i.value.slice(0,a)+txt+i.value.slice(b);i.value=kcExp;const p=a+txt.length;try{i.focus();i.setSelectionRange(p,p)}catch(e){}previa()};
  const guarda=()=>{
    if(!kcExp.trim())return;
    let v;
    try {
      v = calcula();
      const partes = kcExp.trim().match(/^([a-z][a-z0-9_]{0,23})\s*=\s*(.+)$/i);
      if (kcExp.includes('=') && !partes) throw 'use nome = expressão';
      if (partes) {
        const nome = partes[1].toLowerCase();
        if (nome === 'x' || kcVars(kcOrig, {}).some(([n]) => n === nome)) throw 'esse nome já é usado pela ficha';
        const defs = { ...cfg.variaveisCalc, [nome]: partes[2] };
        if (Object.keys(defs).length > 30) throw 'o limite é de 30 variáveis';
        if (!kcVars(kcOrig, defs).some(([n]) => n === nome)) throw 'a variável tem uma referência circular';
        cfg.variaveisCalc = defs;
        toast('Variável salva: ' + nome);
      }
    } catch(e) { const el=$('#kcRes',m);el.className='kcRes err';el.textContent=String(e);return; }
    if(v==null)return;
    const H=kcHist();H.unshift({e:kcExp.trim(),v});if(H.length>40)H.length=40;
    salvaCfg();kcExp='';pinta();$('#kcIn',m)?.focus();
  };
  const tecla=k=>{const i=$('#kcIn',m);
    if(k==='C'){kcExp='';if(i){i.value='';i.focus()}previa();return}
    if(k==='⌫'){if(!i)return;const a=i.selectionStart??i.value.length,b=i.selectionEnd??a;
      if(a===b&&a>0){kcExp=i.value.slice(0,a-1)+i.value.slice(a);i.value=kcExp;try{i.focus();i.setSelectionRange(a-1,a-1)}catch(e){}}
      else{kcExp=i.value.slice(0,a)+i.value.slice(b);i.value=kcExp;try{i.focus();i.setSelectionRange(a,a)}catch(e){}}
      previa();return}
    if(k==='=')return guarda();poe(k)};
  const liga=()=>{
    $('#kcOrig',m).onchange=e=>{kcOrig=e.target.value;pinta()};
    $('#kcIn',m).oninput=e=>{kcExp=e.target.value;previa()};
    $('#kcIn',m).onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();guarda()}};
    $$('[data-ck]',m).forEach(b=>b.onclick=()=>tecla(b.dataset.ck));
    $$('[data-cv]',m).forEach(b=>b.onclick=()=>poe(b.dataset.cv));
    $$('[data-cu]',m).forEach(b=>b.onclick=()=>{const c=kcHist()[+b.dataset.cu];if(c)poe(String(c.v).replace('.',','))});
    $$('[data-cd]',m).forEach(b=>b.onclick=()=>{kcHist().splice(+b.dataset.cd,1);salvaCfg();pinta()});
    const l=$('#kcLimpa',m);if(l)l.onclick=()=>{cfg.contas=[];salvaCfg();pinta()};
    const bt = (s, fn) => { const el = $(s,m); if (el) el.onclick = fn; };
    bt('#kcCopia', async () => {
      try {
        const origem = ors.find(([id]) => id === kcOrig)?.[1] || 'Kon Fusão';
        const v = calcula();
        if (v == null) throw 'digite uma conta';
        const txt = '**' + origem + '**\n`' + kcExp.trim() + ' = ' + kcFmt(v) + '`';
        try { await navigator.clipboard.writeText(txt); toast('Conta copiada.'); }
        catch { const d=modal(`<h2>Copiar para o Discord</h2><textarea readonly>${esc(txt)}</textarea><button class="bt" data-fecha>Fechar</button>`); $('textarea',d).select(); }
      } catch(e) { toast(String(e)); }
    });
    bt('#kcFixa', () => {
      try {
        if (calcula() == null || kcExp.includes('=')) throw 'digite uma conta sem atribuição';
        const id = fichaId();
        const atual = fixadas();
        (cfg.contasFixadas ||= {})[id] = [...new Set([kcExp.trim(), ...atual])].slice(0, 12);
        salvaCfg(); pinta();
      } catch(e) { toast(String(e)); }
    });
    for (const b of $$('[data-kc-fixada]',m)) b.onclick = () => { kcExp=fixadas()[+b.dataset.kcFixada]; pinta(); };
    for (const b of $$('[data-kc-desfixa]',m)) b.onclick = () => {
      cfg.contasFixadas[fichaId()] = fixadas().filter((_,i)=>i!==+b.dataset.kcDesfixa); salvaCfg(); pinta();
    };
    for (const b of $$('[data-kc-var]',m)) b.onclick = () => {
      delete cfg.variaveisCalc[b.dataset.kcVar]; salvaCfg(); pinta();
    };
    const sel = $('#kcAlvo',m);
    if (sel) sel.onchange = () => alvoCalc = sel.value;
    const aplica = (cura) => {
      try {
        if (!ehMestre() || !AR) return;
        const c = MOTOR.achar(AR, alvoCalc);
        const valor = Math.round(calcula());
        if (!c || c.caido || !Number.isFinite(valor) || valor <= 0) throw 'escolha um lutador ativo e calcule um valor positivo';
        snapshot();
        if (cura) MOTOR.recuperaVida(c,valor);
        else {
          const origem=kcOrig.startsWith('l:')?combatenteCalc(kcOrig):null;
          MOTOR.descontaDano(c,valor,origem);
          MOTOR.zerou(AR, c, (t) => MOTOR.log(AR, t));
        }
        MOTOR.log(AR, 'Calculadora: ' + fmt(valor) + (cura ? ' de cura em ' : ' de dano em ') + c.nome + '.');
        salvaAR(); rArena(); previa(); toast(cura ? 'Cura aplicada.' : 'Dano aplicado.');
      } catch(e) { toast(String(e)); }
    };
    bt('#kcDano', () => aplica(false));
    bt('#kcCura', () => aplica(true));
    bt('#kcFechaPainel', () => { m.hidden=true; $('#arena').classList.remove('kcAcoplada'); });
  };
  pinta();const i=$('#kcIn',m);if(i)i.focus();
  /* a luta andou com a calculadora aberta: vida, chakra e alvos acompanham sem tirar o cursor do lugar */
  m._atualiza=()=>{
    const el=document.activeElement,campo=m.contains(el)?el.id:'',pos=campo==='kcIn'?[el.selectionStart,el.selectionEnd]:null,topo=m.scrollTop;
    if(campo==='kcAlvo'||campo==='kcOrig')return;
    pinta();m.scrollTop=topo;if(campo){const n=$('#'+campo,m);n?.focus({preventScroll:true});if(pos&&n)try{n.setSelectionRange(...pos)}catch(e){}}
  };
}
{const rA=rArena;rArena=function(){const r=rA.apply(this,arguments);const p=$('#kcArena');if(AR&&p&&!p.hidden&&p._atualiza)try{p._atualiza()}catch(e){console.error(e)}return r}}
document.addEventListener('click',e=>{
  const b=e.target.closest&&e.target.closest('#fCalc,#arCalc');if(!b)return;
  if(b.id==='fCalc'){const f=fichas.find(x=>x.id===fAtual);return f?abreBatalha(f):abreCalc('')}
  const v=AR?MOTOR.daVez(AR):null;
  const painel = $('#kcArena');
  if (!painel.hidden) { painel.hidden=true; $('#arena').classList.remove('kcAcoplada'); return; }
  painel.hidden=false;
  $('#arena').classList.add('kcAcoplada');
  montaCalc(painel,v?'l:'+v.id:'',true);
});
