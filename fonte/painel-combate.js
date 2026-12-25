/* Calculadora de combate com conta do Kon Fusão e perfil de regras do API//CULTURA. */
const painelCombate = $('#painelCombate');
const alternaCombate = $('#arCombCalc');
const estadoCombate = {
  modo: 'kon', luta: null, autor: '', alvo: '', receptor: '', aba: 'comandos', acao: 'soco', dados: {}, ultimo: '',
};

const nCombate = (v, padrao = 0) => v == null || v === '' || !Number.isFinite(Number(v)) ? padrao : Number(v);
const lutaCombate = () => AR ? AR.comb.filter(visivelArena) : [];
const personagemCombate = (id) => lutaCombate().find((c) => c.id === id);
const baseCombate = [
  { id: 'soco', tipo: 'soco', n: 'Corpo a corpo' },
  { id: 'arma', tipo: 'arma', n: 'Arma' },
  { id: 'jutsu', tipo: 'jutsu', n: 'Jutsu livre' },
];

function comandosCombate(c) {
  if (!c) return baseCombate;
  const anteriores = arHabs;
  const grupos = habsDe(c);
  arHabs = anteriores;
  return baseCombate.concat(Object.values(grupos).flat()
    .filter((p) => (p.assinatura||p.distancia||p.estilo||p.folha||p.bisturi||p.armadilha||!['soco','arma'].includes(p.tipo)) && (p.tipo !== 'jutsu' || p.nomeTec))
    .map((p) => ({ ...p, id: p.k })));
}

function preparaCombate() {
  const s = estadoCombate;
  const ativos = lutaCombate(), controlaveis = ativos.filter(podeMexer);
  const luta = AR?.id || '';
  if (s.luta !== luta) {
    Object.assign(s, { luta, modo: AR ? 'kon' : 'api', autor: '', alvo: '', receptor: '', acao: 'soco',
      escolheuAlvo: false, dados: {}, ultimo: '' });
  }
  if (!controlaveis.some((c) => c.id === s.autor)) {
    const vez = MOTOR.daVez(AR || { comb: [], ordem: [] });
    s.autor = controlaveis.find((p) => p.id === arAcao.autor || p.id === vez?.id)?.id || controlaveis[0]?.id || '';
  }
  if (s.alvo && !ativos.some((c) => c.id === s.alvo)) s.alvo = '';
  if (!s.alvo && !s.escolheuAlvo) s.alvo = ativos.find((p) => arAcao.alvos.includes(p.id))?.id || '';
  if (!s.receptor || !ativos.some((c) => c.id === s.receptor)) s.receptor = s.autor || '';
  if (!comandosCombate(personagemCombate(s.autor)).some(({ id }) => id === s.acao)) s.acao = 'soco';
  return { ativos, controlaveis };
}

const linhaContaCombate = (passos) => '<dl class="combPassos">' + passos.map(([n, v]) =>
  '<div><dt>' + esc(n) + '</dt><dd>' + esc(typeof v === 'number' ? fmt(v) : v) + '</dd></div>').join('') + '</dl>';

function parametrosCombate() {
  const s = estadoCombate, d = s.dados;
  const autor = personagemCombate(s.autor);
  const comando = comandosCombate(autor).find((p) => p.id === s.acao) || baseCombate[0];
  /* técnica que só vale em quem usa ignora o alvo marcado */
  const alvo = JT_TATICOS[comando.nomeTec]?.soProprio && autor ? autor : personagemCombate(s.alvo);
  const rank = comando.rank || d.rank || 'C';
  const oculto=!!autor&&MOTOR.contaOculto(autor,{alvos:alvo?[alvo.id]:[]});
  const critica = !!d.critico || +d.d20 >= MOTOR.criticoMinimo(autor,oculto,alvo);
  const ataque = ['soco', 'arma', 'tecnica', 'jutsu', 'genjutsu'].includes(comando.tipo);
  const absorve = s.modo === 'kon' && comando.nomeTec === 'Hijutsu: Mushidama' && autor?.st.cla === 'aburame';
  const apoio = absorve || !ataque && !['cura','escudo'].includes(comando.tipo);
  const acao = {
    ...comando, ocultoMarca: oculto, autor: autor?.id || '', rank, alvos: alvo ? [alvo.id] : [],
    maestria: comando.maestria || 'Intermediário',
    dAtk: nCombate(d.d20, 10), criticoConfirmado: !!d.critico, quantia: nCombate(d.quantia),
    def: alvo && d.defende ? { [alvo.id]: { tipo: 'bloqueio' } } : {},
  };
  const resAlvo = (comando.tipo === 'genjutsu' ? alvo?.st.cha : alvo?.st.res) || 0;
  const resistencia = nCombate(d.resAlvo, resAlvo);
  let resultado = null;
  if (absorve) {
    resultado = null;
  } else if (ataque && s.modo === 'api') {
    const corpo = comando.tipo === 'soco' || comando.tipo === 'tecnica' || (comando.tipo === 'arma' && !comando.distancia && !!d.armaCorpo);
    resultado = contaApiCombate({
      base: nCombate(d.base, autor ? MOTOR.danoBase(autor, comando.tipo, rank,acao) : 0)
        *(1+(['soco','arma','tecnica'].includes(comando.tipo)?MOTOR.furia(autor).dano:0))
        *(comando.tipo==='jutsu'?1+(autor?.sobrecarga||0)/100:1)
        *(1+(MOTOR.adaptacao(autor,alvo)?MOTOR.adaptacao(autor,alvo)/100+baransuNivel(autor.st.nivel):0))
        *(autor?MOTOR.corteClasse(autor,acao)[0]:1)
        *(comando.tipo==='arma'?1+[0,0,.2,.4][MOTOR.perk(autor,'Dança das Lâminas')]:1)*(1+(autor?.proxGolpe||0))
        *(comando.tipo==='jutsu'&&autor?.supremo||1)
        *(1+MOTOR.bonusEfeito(autor,'dano')/100+(['soco','arma','tecnica'].includes(comando.tipo)?MOTOR.bonusEfeito(autor,'danoFisico')/100:0)),
      fixo: nCombate(d.fixo), bonus: nCombate(d.bonus), critico: critica,
      criticoFixo: nCombate(d.criticoFixo), multCritico: nCombate(d.multCritico, 2),
      chuva: MOTOR.extrasArremesso(autor,acao)>0, acertos: nCombate(d.hits, 1+MOTOR.extrasArremesso(autor,acao)), corpo, impetoNivel: nCombate(d.impetoNivel),
      impeto: nCombate(d.impeto, autor?.apiImpeto), armado: !!autor?.apiCritico && d.impeto === undefined,
      executor: d.executor ?? (['soco','arma','tecnica'].includes(comando.tipo)?String(Math.min(2,MOTOR.perk(autor,'Golpe Executor'))):'0'), vidaPct: nCombate(d.vidaPct, alvo ? (alvo.vida / (alvo.st.vidaMax || 1)) * 100 : 100),
      resistencia, reducao: nCombate(d.redAlvo, alvo?.st.cls==='shi'?20:0), defendendo: d.defende,
      multDefesa: nCombate(d.multDefesa, MOTOR.multBloqueio(autor,alvo,['soco','arma','tecnica'].includes(comando.tipo))), ignora: Math.max(nCombate(d.ignora),MOTOR.ignoraResistencia(autor,acao)*100),
    });
    if(MOTOR.imuneAoGolpe(alvo,comando.tipo,rank)){
      resultado.total=0;
      for(const h of resultado.acertos){h.total=0;h.passos.push(['Mente Fortaleza III','Imune']);}
    }
    if(MOTOR.perk(alvo,'Inquebrável')){
      const limitados=MOTOR.limitaAcertos(alvo,resultado.acertos.map(h=>h.total));
      resultado.total=0;
      resultado.acertos.forEach((h,i)=>{
        if(h.total>limitados[i]){
          h.total=limitados[i];resultado.limitado=true;
          h.passos.push(['Inquebrável · após o limite',h.total]);
        }
        resultado.total+=h.total;
      });
    }
    const fontes=[];
    if(autor){
      if(['soco','tecnica'].includes(comando.tipo)&&MOTOR.perk(autor,'Punho de Aço')&&d.base==null)
        fontes.push(['Punho de Aço · incluído na base','+'+fmt(MOTOR.bonusPunho(autor.st.tai,MOTOR.perk(autor,'Punho de Aço'))*(comando.tipo==='tecnica'?MOTOR.RKM[rank][0]:1))]);
      if(comando.tipo==='jutsu'&&autor.sobrecarga)fontes.push(['Sobrecarga · aplicada à base','+'+autor.sobrecarga+'%']);
      if(MOTOR.adaptacao(autor,alvo))fontes.push(['Adaptação · aplicada à base','+'+(MOTOR.adaptacao(autor,alvo)+Math.round(baransuNivel(autor.st.nivel)*100))+'%']);
      {const [x,t]=MOTOR.corteClasse(autor,acao);if(x!==1)fontes.push([t+' · aplicado à base','×'+String(x).replace('.',',')])}
      if(comando.tipo==='jutsu'&&autor.supremo)fontes.push(['Jutsu Supremo · aplicado à base','×'+autor.supremo]);
      if(comando.tipo==='arma'&&MOTOR.perk(autor,'Dança das Lâminas')>=2)fontes.push(['Dança das Lâminas · aplicada à base','+'+(MOTOR.perk(autor,'Dança das Lâminas')===3?40:20)+'%']);
      if(autor.proxGolpe)fontes.push(['Explosão de Chakra · aplicada à base','+20%']);
      if(['soco','arma','tecnica'].includes(comando.tipo)&&MOTOR.furia(autor).dano)fontes.push(['Fúria da Juventude · aplicada à base','+'+Math.round(100*MOTOR.furia(autor).dano)+'%']);
      for(const e of autor.efeitos||[])if(e.t>0&&e.dano)fontes.push([e.n+' · aplicado à base',e.dano+'%']);
      for(const h of resultado.acertos)h.passos.splice(1,0,...fontes);
    }
  } else if (ataque && autor && AR) {
    const ficha = alvo || MOTOR.lutador({ id: 'alvo-livre', nome: 'Alvo livre', lado: 'i',
      st: { res: resistencia, cha: resistencia, vidaMax: 1, ckMax: 1 } });
    if (!alvo && d.defende) acao.def[ficha.id] = { tipo: 'bloqueio' };
    const p = MOTOR.previa(AR, autor, acao, ficha);
    const k = p.dt === 'bloqueio' ? (critica ? 'critBloq' : 'bloq') : critica ? 'crit' : 'acerto';
    const passos = p.conta[k] || [];
    resultado = { total: p.dano[k], bruto: passos.find(([n]) => n === 'dano antes da resistência')?.[1] ?? p.base,
      acertos: [], passos: passos.concat([['Dano final', p.dano[k]]]) };
  } else if (!apoio && autor) {
    if (comando.tipo === 'cura' && alvo) {
      const pc = MOTOR.previaCura(autor, alvo, rank);
      resultado = { total: pc.v, bruto: pc.base, acertos: [], passos: [['Cura base', pc.base], ...pc.notas.map((n) => [n, '']), ['Vida recuperada', pc.v]] };
    } else {
      const total = Math.round(MOTOR.danoBase(autor, comando.tipo, rank));
      resultado = { total, bruto: total, acertos: [], passos: [] };
    }
  }
  return { autor, alvo, acao, comando, ataque: ataque && !absorve, apoio, absorve, resultado, resistencia, critica };
}

function refazResultadosCombate() {
  const s = estadoCombate, d = s.dados, ctx = parametrosCombate();
  const { autor, alvo, acao, comando, ataque, apoio, absorve, resultado } = ctx;
  const grupo = s.modo === 'api' && ataque;
  const recarga=rotuloRecarga(autor,acao);
  const transfere = comando.nomeTec === 'Transferência de Chakra';
  const requisito=MOTOR.requisitoTecnica(AR,autor,acao);
  const aliadoValido = comando.tipo !== 'apoio' || (alvo && autor?.lado === alvo.lado &&
    (!transfere || (autor.id !== alvo.id && alvo.ck < alvo.st.ckMax)));
  const custo = autor ? MOTOR.custoAcao(autor, acao) : 0;
  const pede = autor ? MOTOR.acoesPede(autor, acao) : 1, vidaCusta = autor ? MOTOR.vidaPaga(autor, acao) : 0;
  const alcanca = !autor || custo <= autor.ck || MOTOR.vidaPorChakra(autor, comando.tipo, custo) !== null;
  const pode = !!(ehMestre() && AR && podeMexer(autor) && podeAgir(autor) && !recarga && !requisito && aliadoValido && alcanca && (acao.livre || autor.seq + pede <= MOTOR.acoesDe(autor)) && (alvo || (apoio && !absorve && !['leitura','apoio','controle'].includes(comando.tipo))) && (!grupo || ehMestre()));
  const dadoFalhou=(ataque||comando.tipo==='controle')&&+d.d20===1;
  const escudo = ataque && alvo ? Math.min(alvo.escudo.v || 0, resultado?.total || 0) : 0;
  const titulo = ataque ? 'Dano calculado' : comando.tipo === 'cura' ? 'Cura calculada' : 'Escudo calculado';
  const resumo = ataque && resultado ? `<p>Sai da mão <b>${fmt(resultado.bruto)}</b> · chega <b>${fmt(resultado.total)}</b></p>${alvo ? `<p>Escudo absorve <b>${fmt(escudo)}</b> · vida projetada <b>${fmt(Math.max(0, alvo.vida - (resultado.total - escudo)))}</b></p>` : ''}` : '';
  const passos = resultado?.acertos.length ? resultado.acertos.map((h, i) => `<details><summary>Acerto ${i + 1}${h.impeto ? ' · Ímpeto ' + h.impeto : ''}${h.critico ? ' · Crítico' : ''}<b>${fmt(h.total)}</b></summary>${linhaContaCombate(h.passos)}</details>`).join('') :
    resultado?.passos.length ? '<details><summary>Ver a conta</summary>' + linhaContaCombate(resultado.passos) + '</details>' : '';
  $('[data-comb-saida]', painelCombate).innerHTML = `<div class="combTotal" aria-live="polite">
    <span>${apoio ? esc(comando.n) : titulo}</span>
    ${resultado ? `<strong data-comb-total>${fmt(resultado.total)}</strong>` : `<p>${apoio ? esc(comando.txt || 'Efeito registrado na luta.') : 'Escolha um combatente ou use a conta API com valores manuais.'}</p>`}
    ${resumo}${ataque&&autor&&AR&&d.d20?(()=>{
      const {b,nota}=MOTOR.bonusAtaque(AR,autor,acao.tipo,0,alvo,{previa:true,maestria:acao.maestria,assinatura:acao.assinatura,nomeTec:acao.nomeTec,armadilha:acao.armadilha,distancia:!!acao.distancia});
      return `<p>Rolagem da mesa · d20 ${d.d20} ${b<0?'−':'+'} ${Math.abs(b)} = <b>${Math.max(0,+d.d20+b)}</b>${dadoFalhou?' · falha natural':''}</p><small>${esc(nota.join(' · '))}</small>`;
    })():''}${autor ? `<p>${fmt(custo)} chakra · ${Math.max(0, MOTOR.acoesDe(autor) - autor.seq)} ação(ões) restantes${pede > 1 ? ' · pede ' + pede : ''}${vidaCusta ? ' · custa ' + fmt(vidaCusta) + ' de vida' : ''}</p>` : ''}
  </div><div class="combBotoes">
    ${ataque||comando.tipo==='controle' ? `<button type="button" class="bt pri" data-comb-faz="acerto"${pode&&!dadoFalhou ? '' : ' disabled'}>${comando.tipo==='controle'?'Aplicar controle':'Acertou · aplicar'}</button>
      <button type="button" class="bt red" data-comb-faz="erro"${pode ? '' : ' disabled'}>Errou</button>`
      : `<button type="button" class="bt pri" data-comb-faz="acerto"${pode ? '' : ' disabled'}>${comando.tipo === 'cura' ? 'Curar aliado' : comando.tipo === 'escudo' ? 'Dar escudo' : 'Usar habilidade'}</button>`}
    ${comando.perkNome && autor && !ehMestre() && podeMexer(autor) && podeAgir(autor)?'<button type="button" class="bt" data-comb-pede>Solicitar ao mestre</button>':''}
  </div>${!alvo && ataque ? '<p class="trv">Alvo livre para simulação. Selecione alguém da luta para aplicar.</p>' : ''}
  ${grupo && autor && !ehMestre() ? '<p class="trv">O mestre pode aplicar a conta API à luta.</p>' : ''}
  ${recarga ? `<p class="trv">${esc(recarga)}</p>` : ''}
  ${requisito?`<p class="trv">${esc(requisito)}</p>`:''}
  ${!aliadoValido ? `<p class="trv">${transfere ? 'Escolha outro aliado com chakra faltando.' : 'Escolha um aliado para esta técnica.'}</p>` : ''}
  ${!ehMestre()&&AR ? '<p class="trv">O mestre confirma e resolve os golpes.</p>' : ''}
  ${s.ultimo ? `<p class="trv">${esc(s.ultimo)}</p>` : ''}
  <div class="combAcertos">${passos}</div>`;
  const receptor = personagemCombate(s.receptor);
  const recebido = calculaRecebidoCombate(receptor);
  const escRecebido = Math.min(receptor?.escudo.v || 0, recebido.total);
  $('[data-comb-def-resultado]', painelCombate).innerHTML = `<p>Do golpe chegam <b>${fmt(recebido.total)}</b> · na vida <b>${fmt(recebido.total - escRecebido)}</b></p>
    <details><summary>Ver a defesa</summary>${linhaContaCombate(recebido.passos)}</details>`;
  const podeEditar = ehMestre()&&receptor;
  const podeApoiar = ehMestre()&&receptor;
  for (const b of $$('[data-comb-vida]', painelCombate)) {
    b.disabled = b.dataset.combVida === 'recebe' ? !podeEditar || nCombate(d.recebido) <= 0 :
      b.dataset.combVida === 'cheia' ? !podeEditar :
      b.dataset.combVida === 'buff' ? !ehMestre() || !receptor || !nCombate(d.bonusDado) :
      !podeApoiar || (ehMestre() && nCombate(d.cura) <= 0);
  }
}

/* pílula e Transferência pedem um número */
const pedeQuantia = (c, p) => !!c && (p.perkNome === 'Transferência' || !!p.item && ['ck','vida'].includes(MOTOR.efeitoItem((c.itens || []).find((x) => x.id === p.item))?.e));

function calculaRecebidoCombate(c) {
  const { modo, dados: d } = estadoCombate;
  const v = Math.min(1e9, Math.max(0, nCombate(d.recebido)));
  const r=modo === 'kon' && c && AR ? MOTOR.defesaDireta(AR, c, v, { defendendo: d.defRecebe }) : defesaApiCombate(v, { resistencia: nCombate(d.resRecebe, c?.st.res),
    reducao: nCombate(d.redRecebe), defendendo: d.defRecebe });
  const [limitado]=MOTOR.limitaAcertos(c,[r.total]);
  if(limitado<r.total){r.limitado=true;r.total=limitado;r.passos.push(['Inquebrável · após o limite',limitado])}
  return r;
}

function campoCombate(d, k, rotulo, padrao = '', min = 0, max = 1e9, passo = 1) {
  return `<label class="campo">${rotulo}<input type="number" data-comb-dado="${k}" inputmode="${passo === 1 ? 'numeric' : 'decimal'}"
    min="${min}" max="${max}" step="${passo}" value="${esc(d[k] ?? '')}" placeholder="${esc(padrao)}"></label>`;
}

function selectCombate(chave, rotulo, opcoes, atual) {
  return `<label class="campo">${rotulo}<select data-comb-selecao="${chave}">${opcoes
    .map(([id, nome]) => `<option value="${esc(id)}"${String(id) === String(atual) ? ' selected' : ''}>${esc(nome)}</option>`).join('')}</select></label>`;
}

function apresentaCombate() {
  const s = estadoCombate, d = s.dados, { ativos, controlaveis } = preparaCombate();
  const { autor, alvo, acao, comando, resistencia, ataque } = parametrosCombate();
  const receptor = personagemCombate(s.receptor), api = s.modo === 'api';
  const lista = comandosCombate(autor);
  const chave=autor&&turnoMesa(autor);
  if(s.chaveDado!==chave){s.chaveDado=chave;delete d.d20;delete d.critico;}
  const dado = autor&&dadoMesaAtual(autor);
  if(dado)d.d20=dado.valores[0];
  const marcado = (k) => d[k] ? ' checked' : '';
  const passivas = autor ? [
    ['Classe', CLSF(autor.st.cls)?.n || 'Sem classe'],
    ...(autor.st.cls==='bar'?[['Adaptação · alvo selecionado',MOTOR.adaptacao(autor,alvo)?'+1 no ataque e na defesa · +'+(MOTOR.adaptacao(autor,alvo)+Math.round(baransuNivel(autor.st.nivel)*100))+'% de dano':'Inativa']]:[]),
    ...(autor.sobrecarga?[['Sobrecarga','+'+autor.sobrecarga+'% no próximo jutsu ofensivo']]:[]),
    ['Ímpeto Kon Fusão', autor.impeto || 0],
    ['Planos ativos', (autor.buffs || []).map(({v}) => (v >= 0 ? '+' : '') + v).join(', ') || 'nenhum'],
    ['Apoios ativos', (autor.efeitos || []).map(e => e.n+' · '+e.t+'t').join(', ') || 'nenhum'],
    ['Condições', (autor.cond || []).map((c) => c.n).join(', ') || 'nenhum'],
    ['Modo', autor.modo?.est || 'nenhum'],
    ...passivasClaLuta(AR, autor),
  ] : [['Passivas', 'Escolha um combatente para ver os efeitos ativos.']];
  painelCombate.innerHTML = `<div class="combCab"><div><h2 id="combTitulo" tabindex="-1">Calculadora de combate</h2>
    ${AR ? '' : '<p class="trv">Simulação livre</p>'}</div>
    ${ehMestre()&&AR?'<button type="button" class="bt" data-comb-treino>Treino de perks</button>':''}
    ${selectCombate('modo', 'Conta de dano', [['kon','Kon Fusão'],['api','API//CULTURA']], s.modo)}</div>
  <div class="combGrade">
    <section class="combCol" aria-label="Comandos">
      <div class="combRotulos">
        <button type="button" class="bt" data-comb-aba="comandos" aria-pressed="${s.aba === 'comandos'}">Comandos</button>
        <button type="button" class="bt" data-comb-aba="passivas" aria-pressed="${s.aba === 'passivas'}">Passivas</button>
      </div>
      ${selectCombate('autor', 'Combatente', controlaveis.length ? controlaveis.map(({id,nome})=>[id,nome]) : [['','Nenhum combatente controlado']], s.autor)}
      ${s.aba === 'comandos' ? `<div class="combAtaques">${baseCombate.map((p) => `<button type="button" class="combAtq" data-comb-ataque="${p.id}" aria-pressed="${s.acao === p.id}"><b>${p.n}</b><span>${autor ? fmt(MOTOR.danoBase(autor,p.tipo,acao.rank,p)) : '—'}</span></button>`).join('')}</div>
        ${selectCombate('acao', 'Ataque ou habilidade', lista.map((p) => [p.id, p.n + (p.rank ? ' · ' + p.rank : '') + (MOTOR.recargaDe(autor,p) ? ' · Em recarga' : '')]), s.acao)}
        ${pedeQuantia(autor, comando) ? campoCombate(d,'quantia',comando.perkNome ? 'Quanto passar (vazio = o máximo)' : 'Quanto recupera (o mestre define)') : ''}
        ${!comando.rank && ['tecnica','jutsu','genjutsu','cura','escudo'].includes(comando.tipo) ? selectCombate('rank','Rank',Object.keys(MOTOR.RKM).map((r)=>[r,r]),d.rank || 'C') : ''}`
        : (autor&&botoesDeClasse(autor)?`<div class="combBotoes">${botoesDeClasse(autor)}</div>`:'')+linhaContaCombate(passivas)+lembretesDeClasse(autor).map(t=>`<p class="trv">${esc(t)}</p>`).join('')+listaPerksCalculadora(autor?.st.perks,autor)}
      ${api ? `<details class="combOpcoes"${s.opcoes ? ' open' : ''}><summary>Acertos, bônus e Ímpeto</summary>
        <div class="combCampos">${campoCombate(d,'base','Dano base',autor ? Math.round(MOTOR.danoBase(autor,comando.tipo,acao.rank,acao) || 0) : 0)}
        ${campoCombate(d,'hits','Acertos',1+MOTOR.extrasArremesso(autor,acao),1,20)}${campoCombate(d,'fixo','Dano fixo extra',0,-1e9)}
        ${campoCombate(d,'bonus','Bônus de dano %',0,-100,1000,.1)}
        ${campoCombate(d,'criticoFixo','Dano crítico fixo',0)}${campoCombate(d,'multCritico','Multiplicador crítico',2,1,20,.1)}
        ${selectCombate('impetoNivel','Ímpeto avassalador',[['0','Desligado'],['1','I · 10% por acerto'],['2','II · 20% por acerto'],['3','III · 40% por acerto']],d.impetoNivel || '0')}
        ${campoCombate(d,'impeto','Ímpeto inicial',autor?.apiImpeto || 0,0,5)}
        ${selectCombate('executor','Golpe Executor',[['0','Desligado'],['1','Alvo abaixo de 20%'],['2','Alvo abaixo de 25%']],d.executor ?? (['soco','arma','tecnica'].includes(comando.tipo)?String(Math.min(2,MOTOR.perk(autor,'Golpe Executor'))):'0'))}
        <label class="combCheck"><input type="checkbox" data-comb-dado="armaCorpo"${marcado('armaCorpo')}> Arma corpo a corpo</label></div></details>` : ''}
    </section>
    <section class="combCol" aria-label="Alvo e resultado"><h3>Alvo e resultado</h3>
      ${selectCombate('alvo', 'Alvo', [['','Alvo livre · simular'], ...ativos.map(({id,nome})=>[id,nome])], s.alvo)}
      ${ataque ? `<div class="combCampos">
      ${(api || !alvo) ? campoCombate(d,'resAlvo','Resistência',resistencia) : `<p class="trv">Resistência do alvo <b>${fmt(resistencia)}</b></p>`}
      ${api ? campoCombate(d,'redAlvo','Redução %',alvo?.st.cls==='shi'?20:0,0,100,.1)
        + campoCombate(d,'vidaPct','Vida do alvo %',alvo ? Math.round(alvo.vida/(alvo.st.vidaMax||1)*100) : 100,0,100,.1)
        + campoCombate(d,'ignora','Ignorar resistência %',MOTOR.ignoraResistencia(autor,acao)*100,0,100,.1)
        + campoCombate(d,'multDefesa','Multiplicador ao defender',MOTOR.multBloqueio(autor,alvo,['soco','arma','tecnica'].includes(comando.tipo)),1,10,.1) : ''}
      <label class="combCheck"><input type="checkbox" data-comb-dado="defende"${marcado('defende')}> Defendendo</label>
      <label class="combCheck"><input type="checkbox" data-comb-dado="critico"${marcado('critico')}> Crítico confirmado</label>
      </div>
      <button type="button" class="bt" data-discord>Dado do Discord</button> <button type="button" class="bt" data-comb-rola ${AR&&(!autor||!podeAgir(autor))?'disabled':''}>Rolar d20 · ${d.d20 || '?'}</button>` : ''}
      <div data-comb-saida></div>
    </section>
    <section class="combCol" aria-label="Defesa e vida"><h3>Defesa e vida</h3>
      ${selectCombate('receptor','Quem recebe',ativos.length ? ativos.map(({id,nome})=>[id,nome]) : [['','Simulação livre']],s.receptor)}
      ${receptor ? linhaContaCombate([['Vida',fmt(receptor.vida)+' / '+fmt(receptor.st.vidaMax)], ['Escudo', receptor.escudo.v], ['Resistência', receptor.st.res], ['Chakra', receptor.ck]]) : ''}
      ${ehMestre()?campoCombate(d,'recebido','Dano que chegou',0)+
        selectCombate('origemRecebe','Origem do dano',[['','Próprio, ambiente ou sem origem'],
          ...ativos.filter(c=>MOTOR.hostil(c,receptor)).map(c=>[c.id,c.nome])],d.origemRecebe||''):''}
      <div class="combCampos">${(api || !receptor) ? campoCombate(d,'resRecebe','Resistência',receptor?.st.res || 0)
        + campoCombate(d,'redRecebe','Redução %',0,-100,100,.1) : ''}
      <label class="combCheck"><input type="checkbox" data-comb-dado="defRecebe"${marcado('defRecebe')}> Defendendo · resistência ×2</label></div>
      <div data-comb-def-resultado></div>
      <button type="button" class="bt red" data-comb-vida="recebe">Receber o golpe</button>
      ${ehMestre() ? campoCombate(d,'cura','Cura / escudo manual',0) : '<p class="trv">O mestre aplica cura, escudo e ajustes de vida.</p>'}
      <div class="combBotoes"><button type="button" class="bt" data-comb-vida="cura">Curar</button><button type="button" class="bt" data-comb-vida="escudo">Escudo</button>
      <button type="button" class="bt" data-comb-vida="cheia">Vida cheia</button></div>
      ${ehMestre() ? `<details><summary>Apoio em grupo</summary>${campoCombate(d,'bonusDado','Bônus no próximo dado',0,-5,5)}
        <button type="button" class="bt" data-comb-vida="buff">Aplicar bônus</button></details>` : ''}
      ${receptor ? `<details><summary>Números da ficha</summary>${linhaContaCombate([
        ['Soco',receptor.st.soco],['Arma',receptor.st.arma],['Jutsu C',receptor.st.jut],['Genjutsu C',receptor.st.gen],['Cura C',receptor.st.cura],
      ])}</details>` : ''}
    </section>
  </div>`;
  const extras = $('.combOpcoes', painelCombate);
  if (extras) extras.ontoggle = () => { s.opcoes = extras.open; };
  refazResultadosCombate();
}

function terminaCombate(acao, descricao) {
  const autor = personagemCombate(acao.autor);
  if (!ehMestre()) return toast('Só o mestre resolve.');
  if (!AR || !podeMexer(autor) || !podeAgir(autor)) return toast('O combatente ainda não está liberado.');
  snapshot();
  const r = MOTOR.agir(AR, acao);
  if (!r.ok) { arHist.pop(); if (r.trava) return kfConfirma(r.erro, { titulo: 'Resolver mesmo assim?', ok: 'Resolver' }).then((s) => s && terminaCombate({ ...acao, forca: true }, descricao)); return toast(r.erro); }
  estadoCombate.ultimo = descricao;
  if (r.fimTurno && MOTOR.daVez(AR)?.id === autor.id) passaVez();
  salvaAR();
  rArena();
}

function aplicaCombate(resultado) {
  const s = estadoCombate, d = s.dados;
  const ctx = parametrosCombate();
  const { autor, alvo, acao, ataque, apoio, absorve } = ctx;
  if (!AR || !autor || (!alvo && (!apoio || absorve || ['leitura','apoio'].includes(acao.tipo)))) return;
  if (s.modo === 'api' && ataque) {
    if (!ehMestre()) return toast('Só o mestre aplica os totais da conta API à luta.');
    const { total, impeto, armado } = ctx.resultado;
    acao.apiImpacto = { total, impeto, armado, limitado:!!ctx.resultado.limitado };
    delete d.impeto;
  }
  if(acao.perkNome && perkNoMestre(autor,acao.perkNome)){
    return abreResolucaoPerk(acao);
  }
  if (ataque || acao.tipo==='controle') {
    acao.confirmado = resultado;

  }
  d.d20 = ''; d.critico = false;
  const desc = ataque ? (resultado === 'erro' ? 'Erro registrado.' : 'Golpe registrado na luta.') : 'Apoio registrado na luta.';
  terminaCombate(acao, desc);
}

function aplicaVidaCombate(op) {
  const s = estadoCombate, d = s.dados;
  const c = personagemCombate(s.receptor);
  if (!ehMestre() || !AR || !c) return;
  const apoio = ['cura','escudo'].includes(op);
  if (op === 'buff' && !ehMestre() || !podeMexer(c)) return;
  const dano = calculaRecebidoCombate(c);
  const valor = Math.max(0, Math.min(1e9, Math.round(nCombate(d.cura))));
  const bonus = Math.max(-5, Math.min(5, Math.round(nCombate(d.bonusDado))));
  if (apoio && !valor || op === 'buff' && !bonus || op === 'recebe' && nCombate(d.recebido) <= 0) return;
  snapshot();
  const L = (t) => MOTOR.log(AR, t);
  if (op === 'recebe') {
    const origem=personagemCombate(d.origemRecebe);
    const v = MOTOR.descontaDano(c, dano.total, origem);
    L(c.nome + ' recebeu ' + fmt(v.vida) + ' de dano à vida' + (v.escudo ? ' e ' + fmt(v.escudo) + ' ao escudo' : '') + '.');
    MOTOR.armaInquebravel(c,dano.limitado,L);
    MOTOR.zerou(AR, c, L);
    d.recebido = '';
  } else if (op === 'cura' || op === 'cheia') {
    const recuperado=MOTOR.recuperaVida(c,op==='cheia'?c.st.vidaMax:valor);
    L(c.nome + ' recuperou ' + fmt(recuperado) + ' de vida.');
  } else if (op === 'escudo') {
    c.escudo = { v: Math.max(c.escudo.v, valor), t: Math.max(c.escudo.t, 3) };
    L(c.nome + ' recebeu escudo de ' + fmt(valor) + '.');
  } else if (op === 'buff') {
    (c.buffs ||= []).push({ v: bonus, de: 'calculadora' });
    L(c.nome + ' ganhou ' + (bonus > 0 ? '+' : '') + bonus + ' no próximo dado.');
  }
  salvaAR();
  rArena();
}

function selecionaAutorCombate(id) {
  const s = estadoCombate;
  const anterior = s.autor;
  if (anterior === id) return;
  if (s.receptor === anterior) s.receptor = id;
  s.autor = id;
  s.acao = 'soco';
  delete s.dados.base;
  delete s.dados.impeto;
  delete s.dados.d20;
  delete s.dados.critico;
  if (!$('#arAvancado').open) {
    arAcao.autor = id;
    aplicaPreset({ tipo:'soco' });
  }
}

function segueVezCombate(anterior) {
  if (estadoCombate.autor !== anterior) return;
  const proximo = MOTOR.daVez(AR);
  selecionaAutorCombate(proximo && podeMexer(proximo) ? proximo.id : '');
}

function selecionaAlvoCombate(id) {
  const s = estadoCombate;
  s.alvo = id;
  s.escolheuAlvo = true;
  delete s.dados.resAlvo;
  delete s.dados.vidaPct;
  if (!$('#arAvancado').open) arAcao.alvos = id ? [id] : [];
}

function marcaAlvoCombate(id) {
  if (!personagemCombate(id)) return;
  selecionaAlvoCombate(id === estadoCombate.alvo ? '' : id);
  rArena();
}

alternaCombate.onclick = () => {
  $('#acoesTurno').open=true;
  const titulo = $('#combTitulo');
  titulo?.focus({ preventScroll: true });
  painelCombate.scrollIntoView({ block: 'start', behavior: cfg.calmo ? 'auto' : 'smooth' });
};
painelCombate.oninput = (e) => {
  const k = e.target.dataset.combDado;
  if (!k) return;
  estadoCombate.dados[k] = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
  refazResultadosCombate();
};
painelCombate.onchange = (e) => {
  const k = e.target.dataset.combSelecao;
  if (!k) return;
  const s = estadoCombate, d = s.dados, v = e.target.value;
  if (k === 'autor' || k === 'alvo') {
    if (k === 'autor') selecionaAutorCombate(v);
    else selecionaAlvoCombate(v);
    rArena();
    $('[data-comb-selecao="' + k + '"]', painelCombate)?.focus({preventScroll:true});
    return;
  }
  if (k in s) s[k] = v; else d[k] = v;
  if (k === 'acao' && s.autor) delete d.base;
  if (k === 'receptor') {delete d.resRecebe;delete d.origemRecebe;}
  apresentaCombate();
};
painelCombate.onclick = (e) => {
  const b = e.target.closest('button');
  if (!b) return;
  const t = b.dataset, s = estadoCombate;
  if('discord' in t){
    const {autor,alvo,acao}=parametrosCombate();if(!autor||!podeAgir(autor))return toast('Aguarde sua vez.');
    const completo=ehMestre()&&alvo&&['jutsu','soco','arma','tecnica','genjutsu'].includes(acao.tipo);
    const m=modal(`<form class="dzModal"><h2>Dados do Discord</h2><label>Atacante · d${MOTOR.dadoDe(autor,'atk')}<input name="ataque" type="number" required min="1" max="${MOTOR.dadoDe(autor,'atk')}"></label><label>Bônus extra do ataque<input name="bx" type="number" value="0"></label>${guiaChipsHTML()}
      ${completo?`<label>Defesa<select name="defesa">${opcoesDefesa(alvo,acao,autor)}</select></label><label>Defensor · d${MOTOR.dadoDe(alvo,'def')}<input name="d" type="number" min="1" max="${MOTOR.dadoDe(alvo,'def')}"></label><label>Bônus extra da defesa<input name="dx" type="number" value="0"></label>`:''}
      <button class="bt pri">${completo?'Resolver no Kon Fusão':'Registrar dado'}</button><button type="button" class="bt" data-fecha>Cancelar</button></form>`);
    const f=m.querySelector('form');f.querySelectorAll('[data-dzb]').forEach(b=>b.onclick=()=>{const n=+b.dataset.dzb;f.elements.bx.value=n?(+f.elements.bx.value||0)+n:0});f.onsubmit=async ev=>{
      ev.preventDefault();const dado=Number(f.elements.ataque.value);
      if(completo){const tipo=f.elements.defesa.value,d=Number(f.elements.d.value);
        if(!['nenhuma','madeira','muralha'].includes(tipo)&&!d)return toast('Informe o d20 do defensor.');
        m.remove();const pd=AR&&AR.dadoOrigem;if(AR)AR.dadoOrigem='dc';terminaCombate({...acao,dAtk:dado,extra:(+acao.extra||0)+(+f.elements.bx.value||0),def:{[alvo.id]:{tipo,d,extra:+f.elements.dx.value||0}}},'Dados do Discord resolvidos.');if(AR)AR.dadoOrigem=pd||cfg.dadoOrigem||'site';
      }else{try{await rolaDadoDaMesa(20,1,+f.elements.bx.value||0,dado);m.remove()}catch(e){toast(e.message)}}
    };return;
  }
  if('combTreino' in t)return treinoPerks();
  if('combPede' in t){
    const {autor,alvo,comando}=parametrosCombate();
    if(!autor||!comando.perkNome||!podeMexer(autor)||!podeAgir(autor))return;
    b.disabled=true;
    enviaFeedMesa('chat',{canal:'geral',texto:autor.nome+' solicita '+comando.n+(alvo?' em '+alvo.nome:'')+'.'}).then(()=>toast('Pedido enviado à mesa.')).catch(e=>{toast(e.message);b.disabled=false});
    return;
  }
  if (t.combAtaque) { s.acao = t.combAtaque; if (s.autor) delete s.dados.base; apresentaCombate(); }
  else if (t.combAba) { s.aba = t.combAba; apresentaCombate(); }
  else if ('combRola' in t) {
    if(!AR){s.dados.d20=MOTOR.d20();b.textContent='Rolar d20 · '+s.dados.d20;refazResultadosCombate();return}
    b.disabled=true;
    rolaDadoDaMesa().catch(e=>toast(e.message)).finally(()=>{b.disabled=false});
  } else if (t.combFaz) aplicaCombate(t.combFaz);
  else if (t.combVida) aplicaVidaCombate(t.combVida);
};

const rArenaComCalculadora = rArena;
rArena = function () {
  rArenaComCalculadora();
  if (atual !== 'arena'||!AR||painelMesaAt!=='arena') return;
  atualizaControlesChat();
  if (document.activeElement?.matches('[data-comb-dado]') && painelCombate.contains(document.activeElement)) refazResultadosCombate();
  else apresentaCombate();
};

/* perk que o motor não fecha sozinho: cena ou golpe que o mestre resolve */
const perkNoMestre=(c,n)=>['m','c'].includes(usoPerk(n,MOTOR.perk(c,n)));
function abreResolucaoPerk(acao){
  const golpe=acao.perkNome==='Terremoto';
  if(!ehMestre())return;
  const autor=personagemCombate(acao.autor),alvo=personagemCombate(acao.alvos[0])||autor;
  if(!autor||!MOTOR.perk(autor,acao.perkNome))return;
  const m=modal(`<form><h2>${esc(acao.perkNome)}</h2><p>${esc(acao.txt)}</p>
    <p>${esc(autor.nome)} → ${esc(alvo.nome)}</p>
    <div class="campos">${golpe?'<label class="campo">Dano do golpe em cada um <small>(passa pela defesa)</small><input type="number" name="golpe" value="0" min="0" max="100000"></label>':''}
    <label class="campo">Chakra gasto<input type="number" name="custo" value="0" min="0" max="${autor.ck}" required></label>
    <label class="campo">Modificador nos dados do alvo<input type="number" name="dado" value="0" min="-20" max="20" required></label>
    <label class="campo">Dano causado pelo alvo (%)<input type="number" name="dano" value="0" min="-100" max="1000" required></label>
    <label class="campo">Turnos do alvo<input type="number" name="t" value="1" min="1" max="99" required></label></div>
    ${golpe?'<label class="aChk"><input type="checkbox" name="todos"> Pega todos os inimigos em volta</label>':''}
    <label class="aChk"><input type="checkbox" name="acao"> Consome uma ação do usuário</label>
    <label class="campo">Decisão do mestre<input name="nota" maxlength="240" placeholder="Descreva o que aconteceu na cena"></label>
    <button type="submit" class="bt pri">Confirmar na mesa</button> <button type="button" data-fecha class="bt">Cancelar</button></form>`);
  const f=m.querySelector('form');
  f.onsubmit=e=>{
    e.preventDefault();
    const v=new FormData(f);
    m.remove();
    terminaCombate({...acao,custo:Number(v.get('custo')),livre:!v.has('acao'),arbitragem:{nota:v.get('nota').trim(),dado:Number(v.get('dado')),dano:Number(v.get('dano')),t:Number(v.get('t')),...(golpe?{golpe:Number(v.get('golpe')),todos:v.has('todos')}:{})}},'Perk resolvida.');
  };
}

function treinoPerks(){
  if(!ehMestre()||!AR)return;
  const ativos=lutaCombate(), opts=ativos.map(c=>`<option value="${esc(c.id)}">${esc(c.nome)}</option>`).join('');
  if(ativos.length<2)return toast('Inclua dois combatentes para treinar.');
  const m=modal(`<h2>Treino de perks</h2><p>Simulação Kon Fusão em cópias dos combatentes. Escolha a perk do atacante para comparar o mesmo golpe.</p><form>
    <label>Atacante<select name="a">${opts}</select></label><label>Alvo<select name="b">${opts}</select></label>
    <label>Perk ou passiva<select name="perk"></select></label>
    <label>Golpe<select name="tipo"><option value="soco">Soco</option><option value="arma">Arma</option><option value="arremesso">Arremesso</option><option value="jutsu">Jutsu C</option><option value="genjutsu">Genjutsu C</option></select></label>
    <label>d20 de ataque<input name="d" type="number" required min="1" max="20" value="10"></label>
    <button type="submit" class="bt pri">Comparar</button> <button type="button" class="bt" data-fecha>Fechar</button></form><div aria-live="polite" data-teste></div>`);
  const form=m.querySelector('form'), f=form.elements,saida=m.querySelector('[data-teste]');
  f.a.value=estadoCombate.autor||ativos[0].id;
  f.b.value=ativos.find(c=>c.id!==f.a.value).id;
  const lista=()=>{
    const a=personagemCombate(f.a.value);
    const op=PK.filter(x=>MOTOR.perk(a,x[1])).map(x=>x[1]);
    if(a.st.cls==='bar')op.unshift('Adaptação');
    f.perk.innerHTML=op.map(n=>`<option>${esc(n)}</option>`).join('')||'<option value="">Sem perk comprada</option>';
  };
  lista();
  form.onchange=e=>{saida.textContent='';if(e.target===f.a)lista()};
  form.onsubmit=e=>{
    e.preventDefault();if(!ehMestre()||!AR)return;
    if(f.a.value===f.b.value){saida.textContent='Escolha dois combatentes diferentes.';return}
    const nome=f.perk.value,tipo=f.tipo.value==='arremesso'?'arma':f.tipo.value;
    const linhas=[false,true].map(ligada=>{
      const A=MOTOR.clone(AR),a=MOTOR.achar(A,f.a.value),b=MOTOR.achar(A,f.b.value);
      const nivel=MOTOR.perk(a,nome);
      if(nome==='Adaptação'){(a.adapt||={})[b.id]=ligada}
      else if(nome==='Sobrecarga'){a.sobrecarga=ligada?[0,30,50,100][nivel]:0}
      else if(!ligada&&nome){
        const ficha=fichas.find(x=>x.id===a.fichaId);
        if(ficha){
          const com=estadoDeFicha(ficha),sem=estadoDeFicha({...ficha,perks:{...ficha.perks,[nome]:0}});
          for(const k of Object.keys(sem))if(typeof sem[k]==='number'&&Number.isFinite(a.st[k]))a.st[k]+=sem[k]-com[k];
        }
        a.st.perks[nome]=0;a.efeitos=(a.efeitos||[]).filter(x=>x.n!==nome);
      }
      const d=Number(f.d.value),acao={tipo,rank:'C',dAtk:d,distancia:f.tipo.value==='arremesso',alvos:[b.id]};
      const p=MOTOR.previa(A,a,acao,b),crit=d>=MOTOR.criticoMinimo(a,a.oculto);
      return [ligada?'Com a perk':'Sem a perk',`d20 ${d} + (${p.atk.b}) = ${Math.max(0,d+p.atk.b)} · ${d===1?0:crit?p.dano.crit:p.dano.acerto} dano antes do escudo · ${p.custo} chakra`];
    });
    saida.innerHTML=linhaContaCombate(linhas)+'<p>Valores iguais indicam que esta perk não alterou este golpe nas condições selecionadas.</p>';
  };
}

let escolhaGuia=null;
const bandeja=$('#guiaTurno');
function fechaGuia(){
  const foco=bandeja.contains(document.activeElement)&&escolhaGuia?.tipo;
  escolhaGuia=null;
  bandeja.hidden=true;
  bandeja.replaceChildren();
  if(foco)$(`[data-turno="${foco}"]`)?.focus({preventScroll:true});
}
function cabeGuia(){
  $('.sairGuia',bandeja).onclick=fechaGuia;
  bandeja.insertAdjacentHTML('afterbegin','<div class="alcaPainel" aria-hidden="true"></div>');
  gestoFechar(bandeja,fechaGuia);
}
bandeja.addEventListener('keydown',e=>{if(e.key==='Escape'){e.stopPropagation();fechaGuia()}});
let dicaTurnoVista=false;

/* só as defesas que este alvo pode usar contra este golpe */
const opcoesDefesa=(alvo,acao,autor)=>MOTOR.defesasDe(AR,alvo,acao,autor).map(k=>`<option value="${k}">${esc(MOTOR.DEFS[k])}</option>`).join('');
function iniciaGuia(tipo){
  fechaGuia();
  const a=AR&&MOTOR.daVez(AR);
  if(!a||!podeAgir(a))return toast(a?'Aguarde sua vez · vez de '+a.nome+'.':'Luta não iniciada.');
  if(a.seq>=MOTOR.acoesDe(a))return toast('Sem ações neste turno.');
  /* utilidade conhecida (clones, Henge, Byakugō…) entra no apoio; a que mira inimigo entra nos jutsus */
  const util=o=>o.tipo==='habil'&&!o.perkNome&&!o.item&&!!MOTOR.catalogo(o.nomeTec),mira=o=>{const e=MOTOR.efeitoJutsu(o);return !!(e.drena||e.resiste)};
  const opcoes=comandosCombate(a).filter(o=>util(o)?tipo===(mira(o)?'jutsu':'cura'):tipo==='jutsu'?['jutsu','genjutsu','controle'].includes(o.tipo):tipo==='cura'?['cura','escudo','apoio'].includes(o.tipo):['soco','arma','tecnica'].includes(o.tipo));
  if(tipo==='jutsu'&&!opcoes.length)return toast('Nenhum jutsu disponível nesta ficha.');
  if(tipo==='cura'&&!opcoes.length)opcoes.push({n:'Cura C',tipo:'cura',rank:'C'});
  escolhaGuia={tipo,a:a.id,turno:turnoMesa(a),opcoes,cmd:opcoes[0]||{},alvo:null};
  bandeja.hidden=false;bandeja.innerHTML='<button class="bt mini sairGuia" aria-label="Fechar">×</button><h3>Quem é o alvo?</h3>'+(!dicaTurnoVista?'<p>Toque numa peça do tabuleiro.</p>':'');
  dicaTurnoVista=true;
  cabeGuia();
  const Ma=mesaDe(a)||AR.mesa,pos=Ma?.pos||{},dist=c=>camadaDe(c)===camadaDe(a)&&pos[a.id]&&pos[c.id]?Mesa.metros(Ma,pos[a.id],pos[c.id]):Infinity;
  const candidatos=AR.comb.filter(c=>!c.caido&&visivelArena(c)&&camadaDe(c)===camadaDe(a)&&(tipo==='defesa'?c===a:tipo==='cura'?!MOTOR.hostil(a,c):MOTOR.hostil(a,c)));
  candidatos.sort((x,y)=>dist(x)-dist(y));
  if(candidatos.length){const alvo=candidatos[0],bt=document.createElement('button');bt.className='bt mini';bt.textContent='Selecionar '+alvo.nome;bt.onclick=()=>selecionaGuia(alvo.id);bandeja.append(bt)}
  if(tipo!=='defesa'){
    bandeja.insertAdjacentHTML('beforeend','<details><summary>'+esc(escolhaGuia.cmd.n||'Escolher técnica')+'</summary><input type="search" placeholder="Buscar golpe ou jutsu" aria-label="Buscar golpe ou jutsu"><div class="opcoesGuia"></div></details>');
    const lista=$('.opcoesGuia',bandeja),busca=$('input',bandeja);
    const mostra=()=>{lista.replaceChildren();for(const cmd of opcoes.filter(o=>o.n.toLocaleLowerCase().includes(busca.value.toLocaleLowerCase()))){const b=document.createElement('button');b.className='bt';b.textContent=cmd.n;b.onclick=()=>{escolhaGuia.cmd=cmd;$('summary',bandeja).textContent=cmd.n;$('details',bandeja).open=false};lista.append(b)}};
    busca.oninput=mostra;mostra();
  }
}
function selecionaGuia(id){
  if(!escolhaGuia)return false;
  const g=escolhaGuia,a=MOTOR.achar(AR,g.a),b=personagemCombate(id);
  if(!a||!b||!podeAgir(a)||turnoMesa(a)!==g.turno){fechaGuia();return true}
  if(b.caido||!visivelArena(b))return true;
  if(g.tipo==='defesa'&&a.id!==b.id){toast('Selecione sua própria peça para defender.');return true}
  if(g.tipo==='cura'?MOTOR.hostil(a,b):g.tipo!=='defesa'&&!MOTOR.hostil(a,b)){toast(g.tipo==='cura'?'Escolha um aliado.':'Escolha um adversário.');return true}
  const cmd=g.cmd,acao={...cmd,autor:a.id,alvos:[id],rank:cmd.rank||'C',maestria:cmd.maestria||'Intermediário'};
  if(g.tipo!=='defesa'){
    const barra=MOTOR.recargaDe(a,acao)?rotuloRecarga(a,acao):MOTOR.requisitoTecnica(AR,a,acao)||(!acao.livre&&a.seq+MOTOR.acoesPede(a,acao)>MOTOR.acoesDe(a)?`${cmd.n} pede ${MOTOR.acoesPede(a,acao)} ações e só resta ${MOTOR.acoesDe(a)-a.seq}.`:'');
    if(barra){toast(barra);return true}
  }
  if(g.tipo!=='defesa'&&MOTOR.custoAcao(a,acao)>a.ck&&!(Number(a.st.perks?.['Além da Reserva'])>0&&['jutsu','genjutsu'].includes(cmd.tipo))){toast('Sem chakra para essa técnica.');return true}
  g.alvo=id;bandeja.innerHTML=`<button class="bt mini sairGuia" aria-label="Fechar">×</button><h3>Qual o d20?</h3><small>${esc(b.nome)} · Vida ${fmt(b.vida)} · Chakra ${fmt(b.ck)} · ${esc(b.cond.map(c=>c.n).join(', ')||'Sem condições')}</small><form>${guiaOrigemHTML()}<label>${dadoOrigem()==='dc'?'d20 que saiu no Discord':'d20'}<input name="d" inputmode="numeric" type="number" min="1" max="20" required></label>${g.tipo!=='defesa'?`<label>Bônus extra<input name="bx" type="number" value="0"></label>${guiaChipsHTML()}`:''}${ehMestre()&&!['cura','defesa'].includes(g.tipo)?`<label>Defesa do alvo<select name="deft">${opcoesDefesa(b,acao,a)}</select></label><label>d20 da defesa ${dadoOrigem()==='dc'?'(do Discord)':'(vazio: o site rola)'}<input name="def" type="number" min="1" max="20"></label>`:''}${dadoOrigem()==='dc'?'':'<button class="bt mini" type="button" name="rolar">Rolar d20</button>'}<output aria-live="polite"></output><button class="bt pri">${ehMestre()?'Aplicar':'Confirmar'}</button>${ehMestre()&&!['cura','defesa'].includes(g.tipo)?'<button class="bt" name="errou">Errou</button>':''}</form>`;
  cabeGuia();
  const form=$('form',bandeja),campo=form.elements.d;
  /* cura, escudo e apoio não rolam d20: a janela já mostra o resultado */
  if(g.tipo==='cura'||cmd.tipo==='habil'){bandeja.querySelector('h3').textContent=cmd.n||'Cura';for(const el of form.children)if(!['OUTPUT','BUTTON'].includes(el.tagName)||el.name==='rolar')el.hidden=true;campo.required=false;campo.value=10}
  const calcula=()=>{acao.dAtk=Number(campo.value);acao.extra=+(form.elements.bx?.value)||0;{const t=form.elements.deft?.value||'nenhuma',dd=+(form.elements.def?.value)||0;acao.def=t!=='nenhuma'?{[id]:{tipo:t,d:dd}}:{}}if(!campo.value){$('output',form).textContent='';return}
    if(['soco','tecnica','arma','jutsu','genjutsu'].includes(cmd.tipo)&&g.tipo!=='defesa'){
      const p=MOTOR.previa(AR,a,acao,b),cr=acao.dAtk>=MOTOR.criticoMinimo(a,MOTOR.contaOculto(a,acao),b),k=p.pr.erro===100||p.pr.evitou===100?'':p.pr.raspao===100?'raspao':p.pr.bloq?(cr?'critBloq':'bloq'):cr?'crit':'acerto';
      const n=k?p.dano[k]:0,rot=k?{crit:'Crítico',critBloq:'Crítico bloqueado',bloq:'Bloqueado',raspao:'Raspão'}[k]||'':'Errou';
      $('output',form).innerHTML=`<b class="danoG">${fmt(n)}</b><span>${rot?`<i class="seloD${k==='crit'?' crit':''}">${rot}</i>`:''}dano previsto · sobra ${fmt(Math.max(0,b.vida-Math.max(0,n-p.escudo)))} de vida${p.escudo&&n?' · escudo segura '+fmt(Math.min(n,p.escudo)):''}</span>${p.avisos.length||avisoAlcance(a,b,acao)?`<small>${esc([avisoAlcance(a,b,acao),...p.avisos].filter(Boolean).join(' · '))}</small>`:''}`;
    }else if(cmd.tipo==='escudo'){$('output',form).innerHTML=`<b class="danoG cura">${fmt(Math.round(MOTOR.danoBase(a,'escudo',acao.rank)))}</b><span>de escudo por 3 turnos</span>`
    }else if(['apoio','controle','habil'].includes(cmd.tipo)){$('output',form).textContent=cmd.txt||''
    }else if(cmd.tipo==='cura'){const pc=MOTOR.previaCura(a,b,acao.rank);$('output',form).innerHTML=`<b class="danoG cura">+${fmt(pc.v)}</b><span>de vida recuperada${pc.notas.length?' · '+esc(pc.notas.join(', ')):''}</span>`}else{$('output',form).textContent='Bloqueio · d20 '+acao.dAtk}};
  if(form.elements.def&&b.defesaPreparada){form.elements.deft.value='bloqueio';form.elements.def.value=b.defesaPreparada}
  const anterior=g.tipo!=='cura'&&cmd.tipo!=='habil'&&dadoMesaAtual(a);if(anterior){campo.value=anterior.valores[0];calcula()}
  ligaGuiaDados(form,()=>selecionaGuia(id),()=>form.oninput());
  if(form.elements.rolar)form.elements.rolar.onclick=async()=>{
    const rolar=form.elements.rolar;rolar.disabled=true;
    try{
      estadoCombate.autor=a.id;
      const valor=ehMestre()?MOTOR.rolaDado(a,g.tipo==='defesa'?'def':'atk'):(await rolaDadoDaMesa(20)).valores[0];
      if(!form.isConnected)return;
      campo.value=valor;
      calcula();
      if(comEfeitos())campo.animate([{transform:'scale(.92)'},{transform:'scale(1.04)'},{transform:'scale(1)'}],{duration:280});
      sfx('dado');
    }catch(err){toast(err.message)}
    finally{if(rolar.isConnected)rolar.disabled=false}
  };
  form.oninput=()=>{
    campo.classList.toggle('natural20',Number(campo.value)===20);
    campo.classList.toggle('natural1',Number(campo.value)===1);
    calcula();
  };
  form.oninput();
  if(!campo.closest('[hidden]'))campo.focus({preventScroll:true});
  form.onsubmit=async e=>{e.preventDefault();if(!AR||turnoMesa(a)!==g.turno||!podeAgir(a)){fechaGuia();return toast('O turno mudou.')}
    calcula();const n=acao.dAtk;const btn=e.submitter;btn.disabled=true;
    try{if(ehMestre()&&g.tipo==='defesa'){snapshot();a.defesaPreparada=n;MOTOR.log(AR,a.nome+' preparou bloqueio com d20 '+n);salvaAR();rArena();toast('Bloqueio preparado para o próximo ataque.')}else if(ehMestre()){if(btn.name==='errou')acao.confirmado='erro';terminaCombate(acao,'Jogada do mestre.')}
      else if(g.tipo==='cura'||cmd.tipo==='habil'){await enviaFeedMesa('chat',{canal:'geral',texto:a.nome+' · '+cmd.n+' → '+b.nome+'. Aguardando resolução do mestre.'});toast('Jogada enviada à mesa.')}
      else {if(!ehMestre()){estadoCombate.autor=a.id;const dado=await rolaDadoDaMesa(20,1,0,n);acao.dAtk=dado.valores[0]}
        await enviaFeedMesa('chat',{canal:'geral',texto:a.nome+' · '+(g.tipo==='defesa'?'Defender':cmd.n)+' → '+b.nome+' · d20 '+acao.dAtk+'. Aguardando resolução do mestre.'});toast('Jogada enviada à mesa.')}
      fechaGuia();
    }catch(err){btn.disabled=false;toast(err.message)}
  };return true;
}
for(const botao of $$('[data-turno]'))botao.onclick=()=>iniciaGuia(botao.dataset.turno);
document.addEventListener('click',e=>{if(e.target.closest('#abreElenco'))$('#arCorpo').classList.toggle('elencoAberto')});
