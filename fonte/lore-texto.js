/* Formatação e referências do Lore. Somente o texto já escapado vira HTML. */
const nomeLore = (n) => String(n || '').normalize('NFD').replace(/\p{M}/gu, '').replace(/\s+/g, ' ').trim().toLowerCase();
const parteLinkLore = (s) => {
  const [destino, ...rotulo] = s.split('|');
  return { destino: destino.trim(), rotulo: rotulo.join('|').trim() || destino.trim() };
};
const linksLore = (t) => [...String(t || '').matchAll(/\[\[([^\n\[\]]{1,240})\]\]/g)].map((m) => parteLinkLore(m[1]).destino).filter(n => n && n.length <= 120);
const termosLore = (p, mestre) => [...linksLore(p.texto), ...(mestre ? linksLore(p.segredo) : [])];
const buscaPaginaLore = (paginas, n) => paginas.find((p) => nomeLore(p.nome) === nomeLore(n));
const resumoLore = (p) => String(p.texto || '').replace(/\s+/g, ' ').slice(0, 160);
function htmlLore(texto, paginas, mestre) {
  const linhas = String(texto || '').split(/\r?\n/);
  function inline(linha) {
    const marcacao = /\[\[([^\n\[\]]{1,240})\]\]|\*\*([^*\n]+)\*\*|\*([^*\n]+)\*|`([^`\n]+)`/g;
    let parte = '', i = 0;
    for (const m of linha.matchAll(marcacao)) {
      parte += esc(linha.slice(i, m.index));
      if (m[1]) {
        const { destino: n, rotulo } = parteLinkLore(m[1]), p = buscaPaginaLore(paginas, n);
        parte += p ? `<span class="loreRef"><button type="button" data-lore-ref="${esc(p.id)}">${esc(rotulo)}</button><span role="tooltip">${esc(resumoLore(p) || LORE_TIPOS[p.tipo])}</span></span>`
          : mestre && n && n.length <= 120 ? `<button type="button" class="loreQuebrado" title="Criar página" data-lore-criar="${esc(n)}">${esc(rotulo)}</button>` : esc(m[0]);
      } else if (m[2]) parte += '<strong>' + esc(m[2]) + '</strong>';
      else if (m[3]) parte += '<em>' + esc(m[3]) + '</em>';
      else parte += '<code>' + esc(m[4]) + '</code>';
      i = m.index + m[0].length;
    }
    return parte + esc(linha.slice(i));
  }
  let html = '', emLista = false;
  for (const l of linhas) {
    const item = l.match(/^[-*]\s+(.*)$/);
    if (item) {
      if (!emLista) html += '<ul>';
      emLista = true;
      html += '<li>' + inline(item[1]) + '</li>';
      continue;
    }
    if (emLista) html += '</ul>';
    emLista = false;
    const h = l.match(/^#{1,3}\s+(.*)$/);
    if (h) html += '<h3>' + inline(h[1]) + '</h3>';
    else if (l.trim()) html += '<p>' + inline(l) + '</p>';
  }
  return html + (emLista ? '</ul>' : '');
}

function completaLore(campo, lista, paginas) {
  const trecho = () => campo.value.slice(0, campo.selectionStart).match(/\[\[([^\[\]\n]*)$/);
  const pinta = () => {
    const parte = trecho();
    const opcoes = parte ? paginas.filter((p) => nomeLore(p.nome).includes(nomeLore(parte[1]))).slice(0, 6) : [];
    lista.hidden = !opcoes.length;
    lista.replaceChildren(...opcoes.map((p) => {
      const b = document.createElement('button');
      b.className = 'bt';
      b.type = 'button';
      b.textContent = p.nome;
      b.onclick = () => aplica(p);
      return b;
    }));
    return opcoes;
  };
  const aplica = (p) => {
    const m = trecho();
    if (!m) return;
    const fim = campo.selectionStart;
    campo.setRangeText('[[' + p.nome + ']]', fim - m[0].length, fim + (campo.value.slice(fim, fim + 2) === ']]' ? 2 : 0), 'end');
    campo.dispatchEvent(new Event('input', { bubbles: true }));
    campo.focus();
  };
  campo.addEventListener('input', pinta);
  campo.addEventListener('keyup', (e) => { if (['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)) pinta(); });
  campo.addEventListener('keydown', (e) => {
    if (e.key === 'Tab' && !e.shiftKey && !lista.hidden) {
      const p = pinta()[0];
      if (p) { e.preventDefault(); aplica(p); }
    }
  });
}
