function baixaMesa(blob, nome) {
  const a = document.createElement('a');
  const url = URL.createObjectURL(blob);
  a.href = url; a.download = nome;
  document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/* ZIP sem compressão para entregar o vault e suas imagens em um só download. */
function zipLore(arquivos) {
  const utf8 = new TextEncoder(), partes = [], central = [];
  let pos = 0, totalCentral = 0;
  const crc32 = (bytes) => {
    let crc = -1;
    for (const b of bytes) {
      crc ^= b;
      for (let i = 0; i < 8; i++) crc = (crc >>> 1) ^ (crc & 1 ? 0xedb88320 : 0);
    }
    return (crc ^ -1) >>> 0;
  };
  const campos = (tam) => {
    const b = new Uint8Array(tam), v = new DataView(b.buffer);
    return [b, (i, n) => v.setUint16(i, n, true), (i, n) => v.setUint32(i, n, true)];
  };
  for (const [nome, dados] of arquivos) {
    const n = utf8.encode(nome), b = typeof dados === 'string' ? utf8.encode(dados) : dados;
    const crc = crc32(b);
    const [h, h16, h32] = campos(30);
    h32(0, 0x04034b50); h16(4, 20); h16(6, 0x800); h16(12,0x21); h32(14, crc); h32(18,b.length); h32(22,b.length); h16(26,n.length);
    const [c, c16, c32] = campos(46);
    c32(0, 0x02014b50); c16(4,20); c16(6,20); c16(8,0x800); c16(14,0x21); c32(16,crc); c32(20,b.length);
    c32(24,b.length); c16(28,n.length); c32(42,pos);
    partes.push(h,n,b); central.push(c,n);
    pos += h.length+n.length+b.length;
    totalCentral += c.length+n.length;
  }
  const [fim, f16, f32] = campos(22);
  f32(0,0x06054b50); f16(8,arquivos.length); f16(10,arquivos.length); f32(12,totalCentral); f32(16,pos);
  return new Blob([...partes,...central,fim], {type:'application/zip'});
}

function exportaObsidian(paginas, mestre) {
  if (!paginas.length) return toast('Crie ou publique uma página para exportar.');
  const nomes = new Map(), usados = new Set();
  for (const p of paginas) {
    let base = p.nome.replace(/[<>:"/\\|?*#^\[\]\u0000-\u001f]/g, '-').replace(/^[. ]+|[. ]+$/g, '').trim().slice(0, 100) || 'Página';
    if (/^(?:con|prn|aux|nul|com[1-9]|lpt[1-9])(?:\.|$)/i.test(base)) base = '_' + base;
    let nome = base, i = 2;
    while (usados.has(nomeLore(nome))) nome = base + ' (' + i++ + ')';
    nomes.set(nomeLore(p.nome), nome);
    usados.add(nomeLore(nome));
  }
  const peloNome = (texto) => String(texto || '').replace(/\[\[([^\n\[\]]+)\]\]/g, (m, nome) => {
    const { destino, rotulo } = parteLinkLore(nome);
    const arquivo = nomes.get(nomeLore(destino));
    return arquivo ? '[[' + arquivo + (arquivo === rotulo ? '' : '|' + rotulo) + ']]' : m;
  });
  const arquivos = [];
  for (const [n, p] of paginas.entries()) {
    const fotos = capasLore(p.imagens || []).map((img, i) => {
      const [tipo, base64] = img.split(',');
      const ext = tipo.split('/')[1].split(';')[0].replace('jpeg','jpg');
      const nome = 'imagens/pagina-' + (n+1) + '-' + (i+1) + '.' + ext;
      arquivos.push([nome, Uint8Array.from(atob(base64), (c) => c.charCodeAt(0))]);
      return '![[' + nome + ']]';
    });
    const propriedades = Object.entries({
      tipo: p.tipo, visibilidade: p.visibilidade, tags: p.tags || [], regiao: p.regiao || '', data: p.data || '',
      aliases: [p.nome],
    }).map(([k,v]) => k + ': ' + JSON.stringify(v)).join('\n');
    const segredo = mestre && p.segredo ? '\n\n## Só o mestre\n\n' + peloNome(p.segredo) : '';
    arquivos.push([nomes.get(nomeLore(p.nome)) + '.md',
      '---\n' + propriedades + '\n---\n\n# ' + p.nome.replace(/[\r\n]/g, ' ') + '\n\n' + peloNome(p.texto) +
      (fotos.length ? '\n\n' + fotos.join('\n') : '') + segredo + '\n']);
  }
  baixaMesa(zipLore(arquivos), 'kon-fusao-lore-obsidian.zip');
}

const TIPOS_IMPORTA_LORE = {
  personagem:'personagem', character:'personagem', characters:'personagem', personagens:'personagem', npc:'personagem',
  inimigo:'inimigo', inimigos:'inimigo', enemy:'inimigo', enemies:'inimigo', villain:'inimigo', vilao:'inimigo',
  local:'local', locais:'local', location:'local', locations:'local', regiao:'local', regioes:'local', region:'local', regions:'local', lugares:'local',
  faccao:'faccao', faction:'faccao', factions:'faccao', factionslist:'faccao', organizacao:'faccao', organization:'faccao', organizations:'faccao', organizacoes:'faccao',
  missao:'missao', missoes:'missao', mission:'missao', missions:'missao', quest:'missao', quests:'missao',
  item:'item', items:'item', itens:'item', arquivo:'nota', arquivos:'nota', file:'nota', files:'nota',
  sessao:'sessao', sessoes:'sessao', session:'sessao', sessions:'sessao', evento:'sessao', event:'sessao', events:'sessao',
  nota:'nota', note:'nota', notes:'nota', notas:'nota', legend:'nota', legends:'nota', catastrofe:'nota', catastrophes:'nota',
};
const tipoImportadoLore = (k) => Object.hasOwn(TIPOS_IMPORTA_LORE, nomeLore(k)) ? TIPOS_IMPORTA_LORE[nomeLore(k)] : null;
const itensJsonLore = (dados) => Array.isArray(dados) ? dados : dados && typeof dados === 'object' ? Object.values(dados) : [];

function opcoesSlotLore(raiz) {
  if (Array.isArray(raiz)) return [['Dados importados', raiz]];
  if (!raiz || typeof raiz !== 'object') return [];
  const slots = raiz.slots || raiz.campaigns || raiz.campanhas;
  if (!slots || !itensJsonLore(slots).length) return [['Dados importados', raiz]];
  return Object.entries(slots).filter(([,v]) => v && typeof v === 'object')
    .sort(([,a],[,b]) => +/api\W*cultura/i.test(b.nome || b.name || b.titulo || '') - +/api\W*cultura/i.test(a.nome || a.name || a.titulo || ''))
    .map(([k,v]) => [String(v.nome || v.name || v.title || v.titulo || k), v]);
}

function dadosDoSlotLore(slot) {
  const raiz = slot?.data || slot?.dados || slot?.payload || slot?.state || slot;
  const geral = Array.isArray(raiz) ? raiz : raiz?.paginas || raiz?.entidades || raiz?.entities || raiz?.entries || raiz?.lore;
  const colecoes = (obj) => Object.entries(obj || {}).flatMap(([grupo, dados]) => {
    const tipo = tipoImportadoLore(grupo);
    return tipo && dados && typeof dados === 'object' ? itensJsonLore(dados).map((d) => [d, tipo]) : [];
  });
  const grupos = !Array.isArray(geral) && geral ? colecoes(geral) : [];
  const linhas = grupos.length ? grupos : geral ? itensJsonLore(geral).map((d) => [d, 'nota']) : colecoes(raiz);
  const txt = (v) => Array.isArray(v) ? v.filter((x) => typeof x === 'string').join('\n') : typeof v === 'string' ? v : '';
  const nomeDa = (d) => txt(d?.nome || d?.name || d?.title || d?.titulo || d?.label).trim().slice(0, 120);
  const porId = new Map(linhas.filter(([d])=>d?.id != null && nomeDa(d)).map(([d])=>[String(d.id), nomeDa(d)]));
  const nomes = new Set();
  return linhas.flatMap(([d, tipo]) => {
    if (!d || typeof d !== 'object') return [];
    const nome = nomeDa(d);
    if (!nome || nomes.has(nomeLore(nome))) return [];
    nomes.add(nomeLore(nome));
    const fotos = d.imagens || d.images || d.img || d.image || [];
    const imagens = (Array.isArray(fotos) ? fotos : [fotos]).map((x) => typeof x === 'string' ? x : x?.src || x?.url || x?.dataUrl)
      .filter((u) => typeof u === 'string' && u.length <= 333_375 && LORE_IMAGEM.test(u)).slice(0,4);
    const trecho = txt(d.texto || d.content || d.description || d.descricao || d.body || d.notes || d.text);
    const relacionados = itensJsonLore(d.links || d.relacoes).map((l) => typeof l === 'string' ? porId.get(l) || l : l?.nome || l?.name || porId.get(String(l?.id ?? l?.targetId)))
      .filter((n) => typeof n === 'string' && /^[^\n\[\]]{1,120}$/.test(n));
    return [{
      nome, tipo: tipoImportadoLore(d.tipo || d.type || d.kind || d.category) || tipo,
      visibilidade: 'mestre', texto: (trecho + (relacionados.length ? '\n\n' + relacionados.map((n) => '[[' + n + ']]').join(' · ') : '')).slice(0,60_000),
      segredo: txt(d.segredo || d.secret).slice(0,40_000),
      regiao: txt(d.regiao || d.region || d.location).slice(0,120),
      data: txt(d.data || d.date).slice(0,30),
      tags: (Array.isArray(d.tags) ? d.tags : txt(d.tags).split(/[,;]/)).filter((v) => typeof v === 'string' && v.trim()).slice(0,16).map((t) => t.trim().slice(0,40)),
      imagens,
    }];
  });
}

function paginasMarkdownLore(arquivos) {
  const campo = (s, chave) => {
    const valor = s.split(/\r?\n/).find(l => l.startsWith(chave + ':'))?.slice(chave.length + 1).trim() || '';
    try { return JSON.parse(valor); } catch { return valor; }
  };
  const notas = arquivos.map(({ nome, texto }) => {
    const arquivo = nome.replace(/\.md$/i, '');
    const limpo = texto.replace(/^\uFEFF/, '');
    const meta = limpo.match(/^---\s*\r?\n([\s\S]*?)\r?\n---[ \t]*(?:\r?\n|$)/);
    const corpo = (meta ? limpo.slice(meta[0].length) : limpo).trim();
    const h1 = corpo.match(/^# ([^\n]+)(?:\n|$)/);
    const titulo = String(h1?.[1] || arquivo).trim();
    const [publico, ...segredo] = (h1 ? corpo.slice(h1[0].length) : corpo).trim()
      .split(/^## Só o mestre[ \t]*\r?$/m);
    const prop = chave => campo(meta?.[1] || '', chave);
    return { arquivo, nome: titulo, tipo: prop('tipo') || 'nota', regiao: prop('regiao'),
      data: prop('data'), tags: prop('tags'), texto: publico.trim(), segredo: segredo.join('\n').trim() };
  });
  const nomes = new Map(notas.map(n => [nomeLore(n.arquivo), n.nome]));
  const nomesPorTitulo = new Set(notas.map(n => nomeLore(n.nome)));
  const atalhos = texto => texto.replace(/(?<!!)\[\[([^\n\[\]]{1,240})\]\]/g, (m, link) => {
    const { destino, rotulo } = parteLinkLore(link);
    const base = destino.split('/').at(-1).replace(/\.md$/i, '');
    const nome = nomesPorTitulo.has(nomeLore(destino)) ? destino : nomes.get(nomeLore(base));
    if (!nome) return m;
    return '[[' + nome + (nome === rotulo ? '' : '|' + rotulo) + ']]';
  });
  return dadosDoSlotLore(notas.map(n => ({ ...n, texto: atalhos(n.texto), segredo: atalhos(n.segredo) })));
}

function importaLore(B) {
  const m = modal(`<h2>Importar páginas do Lore</h2><p class="trv">Escolha um JSON do CODECX / RPG ESPACE ou arquivos Markdown do Obsidian. As páginas entram como privadas e nomes existentes são preservados.</p>
    <label class="campo">Arquivo JSON<input type="file" data-importa-json accept=".json,application/json"></label><label class="campo">Arquivos Markdown<input type="file" data-importa-md accept=".md,text/markdown" multiple></label><label class="campo" hidden data-escolhe-slot>Slot<select></select></label>
    <p role="status"></p><div class="loreAcoes"><button class="bt pri" data-confirma-importa disabled>Importar páginas</button><button class="bt" data-fecha>Fechar</button></div>`);
  const S = $('[role=status]', m), slot = $('[data-escolhe-slot]', m), sel = $('select', slot), bt = $('[data-confirma-importa]', m);
  let opcoes = [], lote = [], leitura = 0;
  sel.onchange = () => {
    lote = dadosDoSlotLore(opcoes[+sel.value]?.[1]);
    bt.disabled = !lote.length || lote.length > 500;
    S.textContent = lote.length ? lote.length + ' página(s) encontradas.' + (lote.length > 500 ? ' O limite é de 500 por importação.' : '') :
      'Esse slot não contém uma coleção de entidades reconhecida.';
  };
  $('[data-importa-json]', m).onchange = async (e) => {
    bt.disabled = true;
    const versao = ++leitura;
    $('[data-importa-md]', m).value = '';
    try {
      const file = e.target.files[0];
      if (!file || file.size > 16_000_000) throw new Error('Selecione um JSON de até 16 MB.');
      const dados = JSON.parse(await file.text());
      if (versao !== leitura) return;
      opcoes = opcoesSlotLore(dados);
      sel.replaceChildren(...opcoes.map(([nome], i) => new Option(nome, i)));
      slot.hidden = opcoes.length < 2;
      sel.onchange();
    } catch (e) { if (versao === leitura) S.textContent = e.message; }
  };
  $('[data-importa-md]', m).onchange = async (e) => {
    const versao = ++leitura;
    $('[data-importa-json]', m).value = '';
    slot.hidden = true;
    bt.disabled = true;
    lote = [];
    try {
      const arquivos = Array.from(e.target.files);
      if (!arquivos.length || arquivos.length > 500 || arquivos.reduce((n, a) => n + a.size, 0) > 16_000_000)
        throw new Error('Selecione até 500 arquivos Markdown com até 16 MB no total.');
      const notas = await Promise.all(arquivos.map(async a => ({ nome: a.name, texto: await a.text() })));
      if (versao !== leitura) return;
      lote = paginasMarkdownLore(notas);
      bt.disabled = !lote.length;
      S.textContent = lote.length + ' página(s) Markdown encontrada(s). Anexos externos ficam fora da importação.';
    } catch (e) { if (versao === leitura) S.textContent = e.message; }
  };
  bt.onclick = async () => {
    bt.disabled = true;
    try {
      const r = await gravaLore('/importar', 'POST', { paginas: lote });
      S.textContent = r.importadas + ' importada(s), ' + r.ignoradas + ' com nome já existente.';
      if (B?.isConnected) rLore(B);
    } catch (e) { S.textContent = e.message; bt.disabled = false; }
  };
}
