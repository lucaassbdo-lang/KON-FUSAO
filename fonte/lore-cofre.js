/* Área de leitura do Cofre. Dados e permissões vêm do mesmo Lore da campanha. */
const notasCofre = { papel: null, chave: null, busca: '', tipo: '', abertas: [], ativa: '' };

function filtroCofre(pagina, busca, tipo, mestre) {
  if (tipo && pagina.tipo !== tipo) return false;
  const tags = (pagina.tags || []).map(nomeLore);
  const texto = nomeLore([pagina.nome, LORE_TIPOS[pagina.tipo], pagina.regiao, pagina.data,
    pagina.texto, ...tags, mestre ? pagina.segredo : ''].filter(Boolean).join(' '));
  return [...String(busca).matchAll(/tag:"([^"]+)"|tag:([^\s]+)|"([^"]+)"|([^\s]+)/gi)].every((m) =>
    m[1] || m[2] ? tags.includes(nomeLore(m[1] || m[2])) : texto.includes(nomeLore(m[3] || m[4])));
}

function montaCofreLore(B, paginas, { mestre, offline, pendentes, papel, chave }) {
  const estado = notasCofre;
  if (estado.papel !== mestre || estado.chave !== chave) {
    Object.assign(estado, { papel: mestre, chave, busca: '', tipo: '', abertas: [], ativa: '' });
  }
  const porId = new Map(paginas.map(p => [p.id, p]));
  estado.abertas = estado.abertas.filter(id => porId.has(id));
  if (!estado.abertas.includes(estado.ativa)) estado.ativa = estado.abertas.at(-1) || '';
  const valida = () => B.isConnected && papel === ehMestre() && chave === arqToken();
  B.innerHTML = `<div class="loreBarra"><h2>Cofre de notas</h2><div class="loreBarraAcoes">
    ${mestre ? '<button class="bt pri" data-lore-novo>Nova página</button>' : ''}
    <button class="bt" data-lore-grafo>Grafo</button>
    ${pendentes.length ? `<button class="bt" data-lore-fila>Fila (${pendentes.length})</button>` : ''}
    <details class="grupoAcoes"><summary class="bt">Mais do Lore</summary><div class="grupoAcoesLista">
      <button class="bt" data-lore-atualizar>Atualizar</button>
      <button class="bt" data-lore-exporta>Exportar Obsidian</button>
      ${mestre ? '<button class="bt" data-lore-importa>Importar</button>' : ''}
    </div></details></div></div>
    ${offline ? '<p class="trv" role="status">Sem conexão · mostrando as páginas públicas guardadas.</p>' : ''}
    ${papel && !mestre && !offline ? '<p class="trv">Entre pela porta do mestre para criar ou editar páginas.</p>' : ''}
    <div class="cofreMesa">
      <aside class="cofreIndice" aria-label="Índice de notas">
        <label for="cofreBusca">Buscar no Cofre</label>
        <input id="cofreBusca" type="search" placeholder="Nome, conteúdo ou tag:ponte" value="${esc(estado.busca)}">
        <label for="cofreTipo">Tipo de página</label>
        <select id="cofreTipo"><option value="">Todos os tipos</option>${Object.entries(LORE_TIPOS).map(([k, n]) =>
          `<option value="${k}"${estado.tipo === k ? ' selected' : ''}>${n}</option>`).join('')}</select>
        <div class="cofreLista" data-cofre-lista></div>
      </aside>
      <div class="cofreLeitura">
        <nav class="cofreAbas" aria-label="Páginas abertas" data-cofre-abas></nav>
        <article class="cofrePagina" data-cofre-pagina></article>
      </div>
      <aside class="cofreRelacoes" aria-label="Conexões da página" data-cofre-relacoes></aside>
    </div>`;
  const busca = $('#cofreBusca', B);
  const corpo = $('[data-cofre-pagina]', B);
  const relacoes = $('[data-cofre-relacoes]', B);
  const abas = $('[data-cofre-abas]', B);
  const lista = $('[data-cofre-lista]', B);
  const acao = (sel, fn) => {
    const b = $(sel, B);
    if (b) b.onclick = () => { if (valida()) fn(); else if (B.isConnected) rLore(B); };
  };
  const ref = (p) => `<button type="button" class="cofreRef" data-lore-ref="${esc(p.id)}">${esc(p.nome)}</button>`;
  const abre = (id, foco = true, nova = false) => {
    if (!valida()) { if (B.isConnected) rLore(B); return; }
    if (!porId.has(id) && !nova) return;
    if (!estado.abertas.includes(id)) estado.abertas = [...estado.abertas.slice(-9), id];
    estado.ativa = id;
    if (!nova) {
      desenha();
      if (foco) $('[data-cofre-titulo]', corpo)?.focus({ preventScroll: !matchMedia('(max-width: 760px)').matches });
    }
  };
  B.abreNotaLore = abre;
  function pintaLista() {
    const secoes=new Map();
    const filtradas=paginas.filter(p=>filtroCofre(p,estado.busca,estado.tipo,mestre));
    filtradas.sort((a,b)=>(b.data||'').localeCompare(a.data||'','pt-BR'));
    for(const p of filtradas){
      const sessao=p.data||'Sem sessão';
      if(!secoes.has(sessao))secoes.set(sessao,[]);
      secoes.get(sessao).push(p);
    }
    lista.innerHTML=[...secoes].map(([sessao,notas])=>
      `<h4 class="cofreSes">${esc(sessao)}</h4>`+notas.map(p=>
        `<button type="button" data-lore-id="${esc(p.id)}" aria-pressed="${estado.ativa===p.id}"><i aria-hidden="true">${LORE_KJ7[p.tipo]||'記'}</i><b>${esc(p.nome)}</b>
        <small>${esc(LORE_TIPOS[p.tipo])}${p.visibilidade==='mestre'?' · Só o mestre':''}</small></button>`).join('')
    ).join('')||`<p class="trv" role="status">${paginas.length?'Nenhuma página corresponde à busca.':'Nenhuma página disponível.'}</p>`;
    for (const b of $$('[data-lore-id]', lista)) b.onclick = () => abre(b.dataset.loreId);
  }
  function desenha() {
    pintaLista();
    abas.innerHTML = estado.abertas.filter(id => porId.has(id)).map(id => {
      const p = porId.get(id);
      return `<span><button type="button" data-cofre-aba="${esc(id)}" aria-current="${id === estado.ativa ? 'page' : 'false'}">${esc(p.nome)}</button>
        <button type="button" data-cofre-fecha="${esc(id)}" aria-label="Fechar ${esc(p.nome)}">×</button></span>`;
    }).join('');
    for (const b of $$('[data-cofre-aba]', abas)) b.onclick = () => abre(b.dataset.cofreAba);
    for (const b of $$('[data-cofre-fecha]', abas)) b.onclick = () => {
      const id = b.dataset.cofreFecha;
      estado.abertas = estado.abertas.filter(x => x !== id);
      if (estado.ativa === id) estado.ativa = estado.abertas.at(-1) || '';
      desenha();
      ($('[data-cofre-aba][aria-current="page"]', abas) || busca).focus();
    };
    const p = porId.get(estado.ativa);
    relacoes.hidden = !p;
    if (!p) {
      relacoes.replaceChildren();
      corpo.innerHTML = estante7(paginas, mestre);
      for (const b of $$('[data-estante]', corpo)) b.onclick = () => abre(b.dataset.estante);
      const nova = $('[data-estante-nova]', corpo); if (nova) nova.onclick = () => { if (valida()) editaLore(B, null, {}, paginas); };
      return;
    }
    const tags = p.tags || [];
    corpo.innerHTML = `<div class="cofreNotaCab"><div><h3 tabindex="-1" data-cofre-titulo>${esc(p.nome)}</h3>
      <p>${[LORE_TIPOS[p.tipo], LORE_VIS[p.visibilidade], p.regiao, p.data].filter(Boolean).map(esc).join(' · ')}</p></div>
      ${mestre ? '<button type="button" class="bt" data-cofre-edita>Editar</button><button type="button" class="bt" data-cofre-envia>Enviar à mesa</button><button type="button" class="bt" data-cofre-detalhes>Detalhes</button>' : ''}</div>
      ${tags.length ? `<div class="loreAcoes">${tags.map(t => `<button class="cofreTag" type="button" data-cofre-tag="${esc(t)}">#${esc(t)}</button>`).join('')}</div>` : ''}
      <div class="loreTexto">${htmlLore(p.texto, paginas, mestre)}</div>
      <div class="loreImagens">${capasLore(p.imagens).map(url => `<img src="${esc(url)}" alt="Imagem de ${esc(p.nome)}">`).join('')}</div>
      ${mestre && p.segredo ? `<section class="loreSegredo"><h4>Só o mestre</h4>${htmlLore(p.segredo, paginas, true)}</section>` : ''}`;
    const destinos = new Set(termosLore(p, mestre).map(nomeLore));
    const de = paginas.filter(n => n.id !== p.id && destinos.has(nomeLore(n.nome)));
    const para = paginas.filter(n => n.id !== p.id && termosLore(n, mestre).some(t => nomeLore(t) === nomeLore(p.nome)));
    relacoes.innerHTML = `<h4>Conexões</h4><h5>Links desta nota</h5>${de.map(ref).join('') || '<p class="trv">Sem links.</p>'}
      <h5>Notas que citam esta</h5>${para.map(ref).join('') || '<p class="trv">Sem citações.</p>'}`;
    for (const b of $$('[data-lore-ref]', B)) b.onclick = () => abre(b.dataset.loreRef);
    for (const b of $$('[data-lore-criar]', corpo)) b.onclick = () => {
      if (valida()) editaLore(B, null, { nome: b.dataset.loreCriar }, paginas);
    };
    for (const b of $$('[data-cofre-tag]', corpo)) b.onclick = () => {
      estado.busca = busca.value = 'tag:"' + b.dataset.cofreTag.replaceAll('"','') + '"';
      pintaLista();
      busca.focus();
    };
    acao('[data-cofre-envia]', () => compartilharNotaMesa(p));
    acao('[data-cofre-edita]', () => editaLore(B, p, {}, paginas));
    acao('[data-cofre-detalhes]', () => verLore(B, p, mestre, paginas, true));
  }
  busca.oninput = () => { estado.busca = busca.value; pintaLista(); };
  $('#cofreTipo', B).onchange = e => { estado.tipo = e.target.value; pintaLista(); };
  acao('[data-lore-novo]', () => editaLore(B, null, {}, paginas));
  acao('[data-lore-grafo]', () => grafoLore(B, paginas, mestre));
  acao('[data-lore-atualizar]', () => rLore(B));
  acao('[data-lore-exporta]', () => exportaObsidian(paginas, mestre));
  acao('[data-lore-importa]', () => importaLore(B));
  acao('[data-lore-fila]', () => janelaFilaLore(B));
  desenha();
}
