/* Lore no Cofre. O servidor confirma a permissão do aparelho do mestre. */
const LORE_TIPOS = {
  nota: 'Nota', personagem: 'Personagem', inimigo: 'Inimigo', local: 'Local',
  faccao: 'Facção', item: 'Item', sessao: 'Sessão', missao: 'Missão'
};
const LORE_VIS = { mestre: 'Só o mestre', todos: 'Todos', revelado: 'Revelado à mesa' };
const LORE_IMAGEM = /^data:image\/(?:png|jpeg|webp|gif);base64,[A-Za-z0-9+/]+={0,2}$/;

async function pedeLore(caminho, metodo = 'GET', corpo) {
  const headers = arqHeaders(arqToken());
  if (corpo) headers['content-type'] = 'application/json';
  let r;
  try { r = await fetch('/api/lore' + caminho, { method: metodo, headers, cache: 'no-store', body: corpo && JSON.stringify(corpo) }); }
  catch { throw Object.assign(new Error('Sem conexão com o Lore.'), { offline: true }); }
  const dados = await r.json().catch(() => null);
  if (!r.ok || !dados) throw Object.assign(new Error(dados?.erro || 'O Lore está indisponível.'), { status: r.status });
  return dados;
}

function capasLore(imagens = []) {
  return imagens.filter((url) => LORE_IMAGEM.test(url));
}

async function rLore(B) {
  const pedido = Symbol();
  B.pedidoLore = pedido;
  delete B.abreNotaLore;
  const papel = ehMestre();
  const chave = arqToken();
  B.innerHTML = '<div class="loreSkeleton" role="status" aria-label="Carregando Lore"><i></i><i></i><i></i></div>';
  try {
    const { mestre, paginas, offline } = await carregaLore();
    if (!B.isConnected || B.pedidoLore !== pedido || papel !== ehMestre() || chave !== arqToken()) return;
    if (!Array.isArray(paginas)) throw new Error('O Lore está indisponível.');
    const pendentes = filaLore();
    const lista = [...paginas].sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'));
    montaCofreLore(B, lista, { mestre, offline, pendentes, papel, chave });
  } catch (e) {
    if (!B.isConnected || B.pedidoLore !== pedido) return;
    B.innerHTML = `<p role="status">${esc(e.message)}</p><button class="bt">Tentar novamente</button>`;
    $('button', B).onclick = () => rLore(B);
  }
}

function verLore(B, p, mestre, paginas = [], emModal = false) {
  if (!p) return;
  if (!emModal && B?.abreNotaLore) return B.abreNotaLore(p.id);
  const citadas = paginas.filter((x) => x.id !== p.id && termosLore(x, mestre)
    .some((n) => nomeLore(n) === nomeLore(p.nome)));
  const m = modal(`<h2>${esc(p.nome)}</h2>
    <p class="trv">${[LORE_TIPOS[p.tipo], LORE_VIS[p.visibilidade], p.regiao, p.data, ...(p.tags || [])].filter(Boolean).map(esc).join(' · ')}</p>
    <div class="loreTexto">${htmlLore(p.texto, paginas, mestre)}</div>
    <div class="loreImagens">${capasLore(p.imagens).map((url) => `<img src="${esc(url)}" alt="Imagem de ${esc(p.nome)}">`).join('')}</div>
    ${mestre && p.segredo ? `<section class="loreSegredo"><h3>Só o mestre</h3>${htmlLore(p.segredo, paginas, true)}</section>` : ''}
    ${citadas.length ? `<section><h3>Citado em</h3><div class="loreAcoes">${citadas.map((x) => `<button class="bt" type="button" data-lore-ref="${esc(x.id)}">${esc(x.nome)}</button>`).join('')}</div></section>` : ''}
    <div class="loreAcoes">${mestre ? '<button class="bt pri" data-lore-editar>Editar página</button><button class="bt" data-lore-hist>Versões</button>' : ''}
    ${mestre && p.visibilidade !== 'revelado' ? '<button class="bt" data-lore-revela>Revelar à mesa</button>' : ''}
    <button class="bt" data-fecha>Fechar</button></div><p class="trv" role="status"></p>`);
  ligaLinksLore(m, B, paginas, mestre);
  const editar = $('[data-lore-editar]', m);
  if (editar) editar.onclick = () => { m.remove(); editaLore(B, p, {}, paginas); };
  const hist = $('[data-lore-hist]', m);
  if (hist) hist.onclick = () => historicoLore(B, p, paginas);
  const revela = $('[data-lore-revela]', m);
  if (revela) revela.onclick = async () => {
    revela.disabled = true;
    try {
      const r = await gravaLore('/' + p.id, 'PUT', { versao: p.versao, pagina: { ...p, visibilidade: 'revelado' } });
      m.remove();
      if (B?.isConnected) rLore(B);
      toast(r.pendente ? 'Revelação na fila. A mesa verá a página após sincronizar.' : 'Página revelada no Cofre.');
    } catch (e) { $('[role=status]', m).textContent = e.message; }
    finally { revela.disabled = false; }
  };
}

function ligaLinksLore(m, B, paginas, mestre) {
  for (const b of $$('[data-lore-ref]', m)) b.onclick = () => {
    const destino = paginas.find((x) => x.id === b.dataset.loreRef);
    if (destino) { if (m !== B) m.remove(); verLore(B, destino, mestre, paginas); }
  };
  if (!mestre) return;
  for (const b of $$('[data-lore-criar]', m)) b.onclick = () => {
    if (m !== B) m.remove();
    editaLore(B, null, { nome: b.dataset.loreCriar }, paginas);
  };
}

async function historicoLore(B, p, paginas) {
  const m = modal('<h2>Versões da página</h2><div data-lore-versoes>Carregando…</div><div class="loreAcoes"><button class="bt" data-fecha>Fechar</button></div>');
  const lista = $('[data-lore-versoes]', m);
  try {
    const { versoes } = await pedeLore('?historico=' + encodeURIComponent(p.id));
    lista.innerHTML = versoes.map((v, i) => `<div class="linha"><span>Versão ${v.versao} · ${esc(v.em ? new Date(v.em).toLocaleString('pt-BR') : 'Data indisponível')}</span><button class="bt" data-versao="${i}">Revisar e restaurar</button></div>`).join('') ||
      '<p class="trv">As versões anteriores aparecem aqui depois da primeira edição.</p>';
    for (const b of $$('[data-versao]', lista)) b.onclick = () => {
      const v = versoes[+b.dataset.versao];
      m.remove();
      editaLore(B, p, v, paginas);
    };
  } catch (e) { lista.textContent = e.message; }
}

function leFotoLore(arquivo) {
  return new Promise((resolve, reject) => {
    const leitor = new FileReader();
    leitor.onload = () => resolve(leitor.result);
    leitor.onerror = () => reject(new Error('Não foi possível ler a imagem.'));
    leitor.readAsDataURL(arquivo);
  });
}

function editaLore(B, p, modelo = {}, paginas = []) {
  const marca = marcaLore();
  const chaveRasc = marca && !window.__loreDemo ? LORE_RASC + '.' + marca + '.' + (p?.id || 'novo') : null;
  const salvo = chaveRasc && !Object.keys(modelo).length ? leituraLore(chaveRasc, null) : null;
  const d = { nome: '', tipo: 'nota', visibilidade: 'mestre', tags: [], texto: '', segredo: '', regiao: '', data: '', imagens: [],
    ...p, ...modelo, ...salvo };
  const imagens = [...capasLore(d.imagens)];
  const opcoes = (lista, valor) => Object.entries(lista).map(([v, rotulo]) =>
    `<option value="${v}"${v === valor ? ' selected' : ''}>${rotulo}</option>`).join('');
  const m = modal(`<form class="loreForm"><h2>${p ? 'Editar página' : 'Nova página do Lore'}</h2>
    <div class="campo"><label for="loreNome">Nome</label><input id="loreNome" name="nome" maxlength="120" required value="${esc(d.nome)}"></div>
    <div class="campos"><div class="campo"><label for="loreTipo">Tipo</label><select id="loreTipo" name="tipo">${opcoes(LORE_TIPOS, d.tipo)}</select></div>
    <div class="campo"><label for="loreVis">Visibilidade</label><select id="loreVis" name="visibilidade">${opcoes(LORE_VIS, d.visibilidade)}</select></div></div>
    <div class="campo"><label for="loreTags">Tags separadas por vírgula</label><input id="loreTags" name="tags" maxlength="660" value="${esc(d.tags.join(', '))}"></div>
    <div class="campos"><div class="campo"><label for="loreRegiao">Região</label><input id="loreRegiao" name="regiao" list="loreRegioes" maxlength="120" value="${esc(d.regiao)}"><datalist id="loreRegioes">${MAPAS.map(([, nome]) => `<option value="${esc(nome)}">`).join('')}</datalist></div>
    <div class="campo"><label for="loreData">Data ou sessão na linha do tempo</label><input id="loreData" name="data" maxlength="30" placeholder="2026-11-29 ou Sessão 5" value="${esc(d.data)}"></div></div>
    <div class="campo"><label for="loreTexto">Texto</label><div class="loreAcoes"><button type="button" class="bt" data-mark="**">Negrito</button><button type="button" class="bt" data-mark="*">Itálico</button><button type="button" class="bt" data-mark="[[">Ligar página</button><button type="button" class="bt" data-lore-previa aria-controls="lorePrevia" aria-expanded="false">Prévia</button></div>
    <textarea id="loreTexto" name="texto" rows="5" maxlength="60000">${esc(d.texto)}</textarea><div class="loreSugestoes" data-lore-sugestoes hidden></div><div class="loreTexto lorePrevia" id="lorePrevia" hidden inert></div></div>
    <div class="campo loreSegredo"><label for="loreSeg">Bloco de segredo · só o mestre</label><textarea id="loreSeg" name="segredo" rows="3" maxlength="40000">${esc(d.segredo)}</textarea><div class="loreSugestoes" data-lore-sugestoes-seg hidden></div></div>
    <div class="campo"><label for="loreImg">Até 4 imagens, 250 KB cada</label><input id="loreImg" name="fotos" type="file" accept="image/png,image/jpeg,image/webp,image/gif" multiple></div>
    <div class="loreImagens" data-lore-imagens></div><p class="trv" role="status"></p>
    <div class="loreAcoes"><button class="bt pri" type="submit">Salvar página</button>
    ${p ? '<button class="bt red" type="button" data-lore-apagar>Apagar página</button>' : ''}
    <button class="bt" type="button" data-fecha>Cancelar</button></div></form>`);
  const f = $('form', m);
  const status = $('[role="status"]', f);
  const campo = $('#loreTexto', f);
  const previa = $('#lorePrevia', f);
  const btnPrevia = $('[data-lore-previa]', f);
  const pintaPrevia = () => {
    if (!previa.hidden) previa.innerHTML = htmlLore(campo.value, paginas, true) || '<p>Escreva algo para ver a prévia.</p>';
  };
  btnPrevia.onclick = () => {
    previa.hidden = !previa.hidden;
    btnPrevia.setAttribute('aria-expanded', String(!previa.hidden));
    pintaPrevia();
  };
  campo.addEventListener('input', pintaPrevia);
  completaLore(campo, $('[data-lore-sugestoes]', f), paginas);
  completaLore($('#loreSeg', f), $('[data-lore-sugestoes-seg]', f), paginas);
  for (const b of $$('[data-mark]', f)) b.onclick = () => {
    const marca = b.dataset.mark, i = campo.selectionStart, fim = campo.selectionEnd;
    const fecha = marca === '[[' ? ']]' : marca;
    campo.setRangeText(marca + campo.value.slice(i, fim) + fecha, i, fim, 'end');
    if (i === fim) campo.setSelectionRange(i + marca.length, i + marca.length);
    campo.focus();
    campo.dispatchEvent(new Event('input', { bubbles: true }));
  };
  const dadosPagina = () => {
    const dados = new FormData(f);
    const p = Object.fromEntries(['nome', 'tipo', 'visibilidade', 'texto', 'segredo', 'regiao', 'data'].map((k) => [k, dados.get(k)]));
    p.tags = dados.get('tags').split(',').map((tag) => tag.trim()).filter(Boolean);
    p.imagens = [...imagens];
    return p;
  };
  const rascunho = () => {
    if (chaveRasc && marca === marcaLore()) {
      status.textContent = escreveLore(chaveRasc, dadosPagina()) ? 'Rascunho salvo neste navegador.' : 'Sem espaço neste navegador para o rascunho.';
    }
  };
  f.addEventListener('input', rascunho);
  const adicionaFotos = async (arquivos) => {
    if (arquivos.length + imagens.length > 4 || arquivos.some((arq) =>
      arq.size > 250_000 || !/^image\/(png|jpeg|webp|gif)$/.test(arq.type))) {
      throw new Error('Use até 4 imagens PNG, JPEG, WebP ou GIF de 250 KB cada.');
    }
    const novas = await Promise.all(arquivos.map(leFotoLore));
    if (novas.length + imagens.length > 4) throw new Error('Use até 4 imagens por página.');
    imagens.push(...novas);
    mostra();
    rascunho();
  };
  let lendoFotos = null;
  const comFotos = (arquivos) => {
    if (!arquivos.length || lendoFotos) return;
    lendoFotos = adicionaFotos(arquivos).catch((e) => { status.textContent = e.message; }).finally(() => { lendoFotos = null; });
  };
  $('#loreImg', f).onchange = (e) => { comFotos(Array.from(e.target.files)); e.target.value = ''; };
  f.addEventListener('paste', (e) => {
    const arquivos = Array.from(e.clipboardData?.files || []).filter((arq) => arq.type.startsWith('image/'));
    if (arquivos.length) { e.preventDefault(); comFotos(arquivos); }
  });
  const fotos = $('[data-lore-imagens]', f);
  const mostra = () => {
    fotos.innerHTML = imagens.map((src, i) => `<div><img src="${esc(src)}" alt=""><button class="bt" type="button" data-foto="${i}">Remover imagem ${i + 1}</button></div>`).join('');
    for (const b of $$('[data-foto]', fotos)) b.onclick = () => { imagens.splice(+b.dataset.foto, 1); mostra(); rascunho(); };
  };
  mostra();
  let gravando = false;
  const salvar = async (apagar) => {
    if (gravando) return;
    gravando = true;
    const botoes = $$('button', f);
    botoes.forEach((b) => b.disabled = true);
    status.textContent = apagar ? 'Apagando…' : 'Salvando…';
    try {
      const caminho = p ? '/' + p.id : '';
      await lendoFotos;
      const r = apagar ? await gravaLore(caminho, 'DELETE', { versao: p.versao }) :
        await gravaLore(caminho, p ? 'PUT' : 'POST', { pagina: dadosPagina(), versao: p?.versao });
      if (chaveRasc) { try { localStorage.removeItem(chaveRasc); } catch {} }
      m.remove();
      if (B?.isConnected) {
        if (!apagar && r.pagina?.id && B.abreNotaLore) B.abreNotaLore(r.pagina.id, false, true);
        rLore(B);
      }
      if (apagar && !r.pendente) desfaz7('Página apagada', async () => {
        const { nome, tipo, visibilidade, texto, segredo, regiao, data, tags, imagens } = p;
        try { await gravaLore('', 'POST', { pagina: { nome, tipo, visibilidade, texto, segredo: segredo || '', regiao: regiao || '', data: data || '', tags: tags || [], imagens: capasLore(imagens) } }); if (B?.isConnected) rLore(B); }
        catch (e) { toast('Não deu pra trazer de volta: ' + e.message); }
      });
      else toast(r.pendente ? 'Sem conexão. Edição na fila deste navegador.' : 'Página salva no Lore.');
    } catch (e) {
      status.textContent = e.message;
    } finally {
      gravando = false;
      botoes.forEach((b) => b.disabled = false);
    }
  };
  f.onsubmit = (e) => { e.preventDefault(); salvar(false); };
  const apagar = $('[data-lore-apagar]', m);
  if (apagar) apagar.onclick = async() => {
    if (await kfConfirma('Apagar “' + p.nome + '” do Lore?')) salvar(true);
  };
}
