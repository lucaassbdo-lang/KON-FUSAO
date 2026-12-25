/* A mesma visão autorizada abastece a busca, o mapa, e a crônica. */
function bLore(p) {
  return `<button class="bt" type="button" data-lore-ref="${esc(p.id)}">${esc(p.nome)}</button>`;
}

function ligaPaginaLore(container, lista, mestre) {
  for (const b of $$('[data-lore-ref]', container)) b.onclick = () => {
    verLore(null, lista.find((p) => p.id === b.dataset.loreRef), mestre, lista);
  };
}

const modelosLore = {
  nota: { tipo: 'nota', texto: '' },
  npc: { tipo: 'personagem', texto: '## Aparência\n\n## Motivação\n\n## Relações\n' },
  local: { tipo: 'local', texto: '## Descrição\n\n## Pontos de interesse\n\n## Pessoas\n' },
  sessao: { tipo: 'sessao', texto: '## Acontecimentos\n\n## Decisões da mesa\n\n## Próximos ganchos\n' },
  vilao: { tipo: 'inimigo', texto: '## Objetivo\n\n## Recursos\n\n## Fraquezas\n' },
};
function notaRapidaLore() {
  const marca = marcaLore();
  const rascunho = marca && !window.__loreDemo ? leituraLore(LORE_RASC + '.' + marca + '.novo', null) : null;
  const m = modal(`<h2>Nova nota</h2>${rascunho ? '<button class="bt pri" data-modelo="rascunho">Continuar rascunho</button>' : ''}<div class="loreAcoes">${[['nota','Nota'],['npc','NPC'],['local','Local'],['sessao','Sessão'],['vilao','Vilão']]
    .map(([k,n]) => `<button class="bt" data-modelo="${k}">${n}</button>`).join('')}</div>
    <div class="loreAcoes"><button class="bt" data-fecha>Fechar</button></div>`);
  for (const b of $$('[data-modelo]', m)) b.onclick = async () => {
    b.disabled = true;
    const { paginas } = await carregaLore().catch(() => ({ paginas: [] }));
    if (!m.isConnected) return;
    m.remove();
    editaLore(null, null, b.dataset.modelo === 'rascunho' ? rascunho : modelosLore[b.dataset.modelo], paginas);
  };
}

const acoesMesa = document.createElement('nav');
acoesMesa.className = 'mesaAtalhos';
acoesMesa.hidden = true;
acoesMesa.setAttribute('aria-label', 'Atalhos da mesa');
acoesMesa.innerHTML = `<button class="bt" type="button" data-busca-global title="Ctrl+K">Buscar</button>
  <button class="bt" type="button" data-nota-rapida hidden>＋ Nota</button>
  <button class="bt mesaMobile" type="button" data-cofre>Cofre</button>
  <button class="bt" type="button" data-painel-mestre hidden>Painel</button>`;
document.body.append(acoesMesa);
const marcaMesaOrig = marcaMestre;
marcaMestre = function () {
  marcaMesaOrig();
  $('#zineGuia').hidden=!ehMestre();
  acoesMesa.hidden = !atual || ['titulo', 'arena'].includes(atual);
  for(const b of $$('[data-cofre],[data-painel-mestre]'))b.hidden=!ehMestre();
  $('[data-nota-rapida]', acoesMesa).hidden = !(ehMestre() && marcaLore());
};
$('[data-busca-global]', acoesMesa).onclick = buscaGlobalLore;
$('[data-nota-rapida]', acoesMesa).onclick = notaRapidaLore;
document.addEventListener('keydown', (e) => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k' && atual) {
    e.preventDefault();
    if (!$('[data-palette-lore]')) buscaGlobalLore();
  }
});

$('[data-menu-busca]').onclick = buscaGlobalLore;

function buscaGlobalLore() {
  const m = modal(`<div data-palette-lore><h2>Buscar na mesa</h2><label class="campo">Nome, tag ou trecho<input type="search" data-busca autofocus placeholder="Ex.: Konoha"></label>
    <div class="loreResultados" data-resultados></div><p class="trv" role="status" data-busca-status></p><button class="bt" data-fecha>Fechar</button></div>`);
  const I = $('[data-busca]', m), R = $('[data-resultados]', m), S = $('[data-busca-status]', m);
  let lore = [], mestreLore = false, indice = [], cursor = 0;
  const fechaE = (acao) => () => { m.remove(); acao(); };
  const telas = [['Fichas','fichas'],['Arena','arena'],['Mapa','mapa'],['Guia Shinobi','compendio'],['Crônica','cronica'],['Configurações','config']];
  const entradas = (q) => [
    ...telas.map(([nome, id]) => ({ nome, grupo: 'Tela', abrir: fechaE(() => ir(id)) })),
    ...ehMestre() ? [{ nome: 'Cofre · Lore', grupo: 'Tela', abrir: fechaE(() => { crAba = 'arq'; arqPasta = 'lore'; ir('cronica'); }) }, { nome: 'Painel do mestre', grupo: 'Tela', abrir: fechaE(() => abrePainelMestre()) }] : [],
    ...q ? [
      ...npcBusca().map((x) => ({ nome: x.nome, grupo: x.grupo, termos: x.termos, abrir: fechaE(x.abrir) })),
      ...fichas.filter((f) => !f.npc).map((f) => ({ nome: f.nome, grupo: 'Ficha', termos: f.vila, abrir: fechaE(() => abreNinja(f.id)) })),
      ...JT.map((j) => ({ nome: j[1], grupo: 'Jutsu', termos: j[0] + ' ' + j[3], abrir: fechaE(() =>
        modal(`<h2>${esc(j[1])}</h2><p class="trv">Rank ${esc(j[2])} · ${esc(j[0])}</p><p>${esc(j[3])}</p><button class="bt" data-fecha>Fechar</button>`)) })),
      ...(ARQ?.itens || []).filter((x) => x.pasta === 'ini' && (verDe(x) !== 'oculto' || arqMestre && ehMestre())).map((x) => ({
        nome: x.nome, grupo: 'Inimigo', termos: x.tags || '', abrir: fechaE(() => verArq(x)),
      })),
      ...(AR?.comb || []).filter((x) => x.lado === 'i' && (!x.oculto || arqMestre && ehMestre())).map((x) => ({
        nome: x.nome, grupo: 'Inimigo na arena', termos: '', abrir: fechaE(() => { ir('arena'); setTimeout(() => {
          const card = $$('[data-lc]', $('#arCorpo')).find((el) => el.dataset.lc === x.id);
          card?.scrollIntoView({ block: 'nearest' });
        }, 350); }),
      })),
      ...lore.map((p) => ({ nome: p.nome, grupo: LORE_TIPOS[p.tipo] || 'Lore', termos: [p.texto, p.regiao, ...(p.tags || []), mestreLore ? p.segredo : ''].join(' '),
        abrir: fechaE(() => verLore(null, p, mestreLore, lore)) })),
    ] : [],
  ];
  const pinta = (reseta = false) => {
    const q = nomeLore(I.value);
    const vistos = new Set();
    indice = entradas(q).filter((x) => {
      const k = nomeLore(x.nome + ' ' + x.grupo);
      if (vistos.has(k) || (q && !nomeLore(k + ' ' + (x.termos || '')).includes(q))) return false;
      vistos.add(k);
      return true;
    }).sort((a, b) => Number(nomeLore(b.nome).startsWith(q)) - Number(nomeLore(a.nome).startsWith(q))).slice(0, 24);
    if (reseta) cursor = 0;
    cursor = Math.max(0, Math.min(cursor, indice.length - 1));
    R.innerHTML = indice.map((x, i) => `<button class="bt${i === cursor ? ' on' : ''}" data-achado="${i}"><b>${esc(x.nome)}</b><small>${esc(x.grupo)}</small></button>`).join('') ||
      '<p class="trv">Nenhum resultado. Busque outro nome ou tag.</p>';
    for (const b of $$('[data-achado]', R)) b.onclick = indice[+b.dataset.achado].abrir;
  };
  I.oninput = () => pinta(true);
  I.onkeydown = (e) => {
    if (e.key === 'Enter') { e.preventDefault(); indice[cursor]?.abrir(); }
    if (['ArrowDown', 'ArrowUp'].includes(e.key)) {
      e.preventDefault();
      cursor += e.key === 'ArrowDown' ? 1 : -1;
      pinta();
      $('[data-achado].on', R)?.scrollIntoView({ block: 'nearest' });
    }
  };
  pinta(true);
  I.focus();
  const papel = ehMestre(), token = arqToken();
  S.textContent = 'Carregando as notas do Lore…';
  carregaLore().then((r) => {
    if (!m.isConnected || papel !== ehMestre() || token !== arqToken()) return;
    lore = r.paginas;
    mestreLore = r.mestre;
    S.textContent = r.offline ? 'Sem conexão · páginas públicas guardadas.' : '';
    pinta(true);
  }).catch(() => { S.textContent = 'Lore indisponível. Você ainda pode buscar fichas e jutsus.'; });
}

async function incluiLore(container, area) {
  const papel = ehMestre(), chave = arqToken();
  try {
    const { paginas, mestre } = await carregaLore();
    if (!container.isConnected || papel !== ehMestre() || chave !== arqToken()) return;
    const bloco = area(paginas, mestre);
    if (!bloco) return;
    container.innerHTML = bloco;
    ligaPaginaLore(container, paginas, mestre);
  } catch { if (container.isConnected) container.textContent = 'O Lore está indisponível.'; }
}

const rMapaLoreOrig = rMapa;
rMapa = function () {
  rMapaLoreOrig();
  const regiao = MAPAS.find(([k]) => k === mapaAt);
  const B = document.createElement('section');
  B.className = 'bloco';
  $('#mpCorpo').append(B);
  incluiLore(B, (paginas) => {
    const locais = paginas.filter((p) => ['local','personagem','inimigo'].includes(p.tipo) &&
      (regiao[0] === 'mundo' ? !!p.regiao : [p.regiao, ...(p.tags || [])].some((r) => [regiao[0], regiao[1]].some((n) => nomeLore(r) === nomeLore(n)))));
    return `<h2>Lore · ${esc(regiao[1])}</h2>${locais.length ? `<div class="lista">${locais.map((p) =>
      `<div class="linha"><span>${esc(LORE_TIPOS[p.tipo])} · ${esc(p.regiao || regiao[1])}</span>${bLore(p)}</div>`).join('')}</div>`
      : '<p class="trv">Os locais e personagens aparecem aqui quando uma página recebe esta região.</p>'}`;
  });
};

function dataOrdemLore(texto) {
  const br = String(texto || '').match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  const iso = br ? `${br[3]}-${br[2].padStart(2,'0')}-${br[1].padStart(2,'0')}` : texto;
  return Date.parse(iso) || 0;
}

const rCronicaLoreOrig = rCronica;
rCronica = function () {
  rCronicaLoreOrig();
  const B = $('#crCorpo');
  if (crAba !== 'linha') return;
  const sessao = CRON.arcos.find((a) => a.id === cronArco)?.sessoes.find((s) => s.id === cronSes);
  const bloco = document.createElement('section');
  bloco.className = 'bloco';
  ($('[data-lore-aqui]', B) || B).append(bloco);
  if (sessao) {
    incluiLore(bloco, (paginas,mestreAtual) => {
      const tags = new Set(linksLore([sessao.log, sessao.resumo].join('\n')).map(nomeLore));
      const citadas = paginas.filter((p) => tags.has(nomeLore(p.nome)));
      for (const tarja of $$('.crTxt .tarja', B)) {
        const p = buscaPaginaLore(citadas, tarja.textContent);
        if (!p) continue;
        const t = document.createElement('button');
        t.className = 'loreLogLink'; t.type = 'button';
        t.textContent = tarja.textContent; t.title = resumoLore(p);
        t.onclick = () => verLore(null, p, mestreAtual, paginas);
        tarja.replaceWith(t);
      }
      bloco.hidden = !citadas.length;
      return citadas.length ? `<h2>Páginas citadas na sessão</h2><div class="loreAcoes">${citadas.map(bLore).join('')}</div>` : '';
    });
  } else incluiLore(bloco, (paginas) => {
    const eventos = paginas.filter((p) => p.data || p.tipo === 'sessao')
      .sort((a,b) => dataOrdemLore(a.data)-dataOrdemLore(b.data) || String(a.data || '').localeCompare(String(b.data || ''), 'pt-BR', { numeric: true }));
    return `<h2>Linha do tempo do Lore</h2>${eventos.length ? `<ol class="loreLinha" data-rola>${eventos.map((p) =>
      `<li><i aria-hidden="true">${LORE_KJ7[p.tipo] || '記'}</i><span>${esc(p.data || 'Sem data')}</span>${bLore(p)}</li>`).join('')}</ol>`
      : '<p class="trv">Informe a data de uma página do Lore para adicioná-la à linha do tempo.</p>'}`;
  });
};

function grafoLore(B, paginas, mestre) {
  const m = modal(`<h2>Grafo do Lore</h2><label class="campo">Página central<select data-grafo-centro><option value="">Todas as relações</option>
    ${paginas.map((p) => `<option value="${esc(p.id)}">${esc(p.nome)}</option>`).join('')}</select></label>
    <div class="loreGrafo" data-grafo><canvas aria-hidden="true"></canvas><div data-grafo-pontos></div></div>
    <div class="loreAcoes"><button class="bt" data-fecha>Fechar</button></div>`);
  const ref = new Map(paginas.map((p) => [nomeLore(p.nome), p.id]));
  const arestas = paginas.flatMap((p) => [...new Set(termosLore(p, mestre).map((n) => ref.get(nomeLore(n))))]
    .filter((id) => id && id !== p.id).map((id) => [p.id, id]));
  const desenha = () => {
    const centro = $('[data-grafo-centro]', m).value;
    const ids = new Set(arestas.filter((a) => !centro || a.includes(centro)).flat());
    if (centro) ids.add(centro);
    const nos = paginas.filter((p) => ids.has(p.id)).slice(0, 24);
    const P = $('[data-grafo-pontos]', m), cv = $('canvas', m), V = $('[data-grafo]', m);
    P.innerHTML = nos.length ? nos.map((p) => `<button class="bt" data-no-grafo="${esc(p.id)}" title="${esc(p.nome)}">${esc(p.nome)}</button>`).join('') :
      '<p class="trv">Crie uma ligação com [[nome]] para ver o grafo.</p>';
    const pos = new Map();
    const w = V.clientWidth || 440, h = Math.max(250, nos.length * 14);
    cv.width = w; cv.height = h; V.style.minHeight = h + 'px';
    const X = cv.getContext('2d');
    for (const [i, el] of $$('[data-no-grafo]', P).entries()) {
      const a = i / nos.length * 2 * Math.PI - Math.PI/2;
      const x = w/2 + Math.cos(a) * w * .34, y = h/2 + Math.sin(a) * h * .38;
      pos.set(el.dataset.noGrafo, { x, y });
      el.style.left = x + 'px'; el.style.top = y + 'px';
      el.onclick = () => { m.remove(); verLore(B, nos[i], mestre, paginas); };
    }
    if (!X) return;
    X.strokeStyle = '#d59168aa';
    X.lineWidth = 1.4;
    for (const [a, b] of arestas) {
      if (!pos.has(a) || !pos.has(b)) continue;
      X.beginPath();
      X.moveTo(pos.get(a).x, pos.get(a).y); X.lineTo(pos.get(b).x, pos.get(b).y); X.stroke();
    }
  };
  $('[data-grafo-centro]', m).onchange = desenha;
  desenha();
}
