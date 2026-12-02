/* Cenário independente para a prévia. */
{
  const apelido = 'Ryuu Hyūga';
  const jogador = 'demo-ryuu';
  const fichaId = 'demo-ficha';
  const botaoPapel = $('#demoPapel');
  let ehDemoMestre = true;

  Object.assign(cfg, { tutorial: 1, loginAdiado: 1, som: 0, mus: 0, arMesa: 1 });
  window.__porta = true;
  NUVEM.init = async () => {};
  NUVEM.salva = async () => { if (AR) AR.rev = (AR.rev || 0) + 1; };
  NUVEM.apaga = async () => {};

  function aplicaPapel() {
    window.__porta = ehDemoMestre;
    cfg.perfil = ehDemoMestre ? null : { id: jogador, apelido };
    cfg.donoVisto = [fichaId];
    botaoPapel.textContent = ehDemoMestre ? 'Testar como jogador' : 'Voltar para mestre';
    marcaMestre();
  }

  function semeiaArena() {
    const ficha = { ...fichaTeste(), id: fichaId, nome: apelido, dono: jogador, iniOk: 1,
      hist: 'Treino de campo na ponte. Use esta ficha para testar técnicas e itens na arena.' };
    fichas = fichas.filter(f => f.id !== fichaId);
    fichas.push(ficha);
    const aliado = lutadorDeFicha(ficha, 'a');
    const inimigo = npc('Sentinela da Névoa', 19, 'nin', 'i', false);
    const apoio = npc('Batedor da ponte', 12, 'tai', 'i', false);
    AR = MOTOR.novaArena('Treino na Ponte');
    AR.comb = [aliado, inimigo, apoio];
    AR.auto = true;
    MOTOR.iniciar(AR);
    ajustaLib();
    AR.mesa = Mesa.novo({ w: 32, h: 20, fundo: 'assets/bm-ponte.webp', escuro: .13 });
    const c = AR.mesa.cel;
    AR.mesa.pos[aliado.id] = { x: 12*c, y: 11*c };
    AR.mesa.pos[inimigo.id] = { x: 18*c, y: 9*c };
    AR.mesa.pos[apoio.id] = { x: 20*c, y: 12*c };
    arHist = [];
    arAcao.autor = aliado.id;
    aplicaPreset({ tipo: 'soco' });
    arAcao.alvos = [inimigo.id];
    MOTOR.log(AR, 'Treino aberto. Ryuu pode agir.');
  }

  botaoPapel.onclick = () => {
    ehDemoMestre = !ehDemoMestre;
    aplicaPapel();
    rArena();
  };
  $('#demoReinicia').onclick = () => {
    semeiaArena();
    rArena();
    toast('Demonstração reiniciada.');
  };
  $('#arQuemBt').hidden = true;
  aplicaPapel();
  semeiaArena();
  $('#portao').hidden = true;
  ir('arena', true);
}

/* Os registros da demonstração existem apenas na memória desta aba. */
{
  const paginas = [
    { id: 'demo-ponte', versao: 1, nome: 'Ponte na Névoa', tipo: 'local', visibilidade: 'todos',
      texto: 'Uma ponte estreita entre o rio e a mata. A equipe veio testar sua formação.', tags: ['treino'], imagens: [] },
    { id: 'demo-emboscada', versao: 1, nome: 'Emboscada da Sentinela', tipo: 'missao', visibilidade: 'mestre',
      texto: 'A Sentinela deixou marcas para atrair a equipe ao ponto mais estreito da ponte.', tags: ['segredo'], imagens: [] },
    { id: 'demo-batedor', versao: 1, nome: 'Batedor da ponte', tipo: 'inimigo', visibilidade: 'revelado',
      texto: 'A equipe viu o batedor ao cruzar a ponte pela primeira vez.', tags: ['inimigo'], imagens: [] },
  ];

  pedeLore = async (caminho, metodo = 'GET', corpo) => {
    const mestre = ehMestre();
    if (metodo === 'GET') {
      const lista = mestre ? paginas : paginas.filter((p) => p.visibilidade !== 'mestre')
        .map(({ versao, ...p }) => p);
      return { mestre, paginas: structuredClone(lista) };
    }
    if (!mestre) throw new Error('Somente o mestre pode editar o Lore.');
    const indice = paginas.findIndex((p) => '/' + p.id === caminho);
    if (metodo !== 'POST' && (indice < 0 || paginas[indice].versao !== corpo?.versao)) {
      throw new Error('Esta página mudou. Atualize o Lore.');
    }
    if (metodo === 'DELETE') {
      paginas.splice(indice, 1);
      return { pagina: null };
    }
    const nome = corpo.pagina.nome.trim();
    if (!nome) throw new Error('Informe o nome.');
    const normaliza = (t) => t.normalize('NFD').replace(/\p{M}/gu, '').replace(/\s+/g, ' ').trim().toLowerCase();
    if (paginas.some((p, i) => i !== indice && normaliza(p.nome) === normaliza(nome))) {
      throw new Error('Já existe uma página com esse nome.');
    }
    const pagina = { ...corpo.pagina, nome, id: paginas[indice]?.id ?? crypto.randomUUID(),
      versao: (paginas[indice]?.versao ?? 0) + 1 };
    if (indice < 0) paginas.push(pagina);
    else paginas[indice] = pagina;
    return { pagina };
  };

  $('#demoAbreLore').onclick = () => {
    crAba = 'arq';
    arqPasta = 'lore';
    ir('cronica');
  };
  const rCofreOrigem = rArquivos;
  rArquivos = function (painel) {
    rCofreOrigem(painel);
    if (arqPasta !== 'lore') return;
    const nav = $('.loreNav', painel);
    const botao = (nome, acao) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'bt';
      b.textContent = nome;
      b.onclick = acao;
      return b;
    };
    nav.append(botao(ehMestre() ? 'Testar como jogador' : 'Voltar para mestre', () => {
      $('#demoPapel').click();
      rArquivos(painel);
    }), botao('Voltar à arena', () => ir('arena')));
  };
}
