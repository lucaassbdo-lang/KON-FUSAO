const LORE_PUBLICO = 'konfusao.lore.publico';
const LORE_FILA = 'konfusao.lore.fila';
const LORE_RASC = 'konfusao.lore.rascunhos';
let loreSincronizando = false;

function uuidLore() {
  return crypto.randomUUID ? crypto.randomUUID() :
    '10000000-1000-4000-8000-100000000000'.replace(/[018]/g, (c) => (+c ^ crypto.getRandomValues(new Uint8Array(1))[0] & 15 >> +c / 4).toString(16));
}

function marcaLore() {
  const s = arqToken();
  if (window.__loreDemo) return 'demo';
  if (!ehMestre() || s.length < 20) return '';
  // Vincula rascunhos ao aparelho sem repetir o token de acesso na chave local.
  let n = 5381;
  for (const c of s) n = (Math.imul(n, 33) ^ c.charCodeAt(0)) >>> 0;
  return n.toString(36);
}

function leituraLore(k, padrao) {
  try { return JSON.parse(localStorage.getItem(k)) ?? padrao; } catch { return padrao; }
}

function escreveLore(k, dados) {
  try { localStorage.setItem(k, JSON.stringify(dados)); return true; } catch { return false; }
}

function filaLore(marca = marcaLore()) {
  return !marca || marca === 'demo' ? [] : leituraLore(LORE_FILA + '.' + marca, []);
}

async function carregaLore() {
  try {
    const dados = await pedeLore('');
    if (!Array.isArray(dados.paginas)) throw new Error('O Lore está indisponível.');
    const publicas = dados.paginas.filter((p) => p.visibilidade !== 'mestre')
      .map(({ id, nome, tipo, visibilidade, texto, tags, imagens, regiao, data, reveladoEm }) =>
        ({ id, nome, tipo, visibilidade, texto, tags, imagens, regiao, data, reveladoEm }));
    if (!window.__loreDemo) escreveLore(LORE_PUBLICO, publicas);
    return { ...dados, offline: false };
  } catch (e) {
    const paginas = leituraLore(LORE_PUBLICO, []);
    if (!e.offline && !paginas.length) throw e;
    return { paginas, mestre: false, offline: true };
  }
}

async function gravaLore(caminho, metodo, corpo) {
  if (window.__loreDemo) return pedeLore(caminho, metodo, corpo);
  const marca = marcaLore();
  if (!marca) throw new Error('Entre pela porta do mestre para salvar.');
  corpo.operacao = uuidLore();
  try {
    return await pedeLore(caminho, metodo, corpo);
  } catch (e) {
    if (!e.offline || !['POST', 'PUT'].includes(metodo) || caminho === '/importar' || marca !== marcaLore()) throw e;
    const pendentes = filaLore(marca);
    if (pendentes.length >= 25) throw new Error('A fila offline está cheia.');
    pendentes.push({ caminho, metodo, corpo, erro: '' });
    if (!escreveLore(LORE_FILA + '.' + marca, pendentes)) throw new Error('Sem espaço neste navegador para guardar a edição.');
    return { pendente: true };
  }
}

async function sincronizaLore() {
  const marca = marcaLore();
  const pendentes = filaLore(marca).filter((q) => !q.erro);
  if (!pendentes.length || loreSincronizando || navigator.onLine === false) return;
  loreSincronizando = true;
  try {
    for (const q of pendentes) {
      if (marca !== marcaLore()) break;
      try {
        await pedeLore(q.caminho, q.metodo, q.corpo);
      } catch (e) {
        if (e.offline || e.status === 403) break;
        q.erro = e.message;
      }
      const lista = filaLore(marca).filter((x) => x.corpo.operacao !== q.corpo.operacao);
      if (q.erro) lista.push(q);
      escreveLore(LORE_FILA + '.' + marca, lista);
    }
  } finally {
    loreSincronizando = false;
    if (atual === 'cronica' && crAba === 'arq' && arqPasta === 'lore' && !$('.modal')) rCronica();
  }
}
window.addEventListener('online', sincronizaLore);
setInterval(sincronizaLore, 20_000);

function janelaFilaLore(B) {
  const pendentes = filaLore();
  const m = modal(`<h2>Sincronização do Lore</h2><div class="lista">${pendentes.map((q, i) =>
    `<div class="linha"><b>${esc(q.corpo.pagina.nome)}</b><span>${esc(q.erro || 'Aguardando conexão')}</span>
      <button class="bt" data-lore-recupera="${i}">Copiar para rascunho</button>
      <button class="bt" data-lore-remove="${i}">Remover da fila</button></div>`).join('')}</div>
    <div class="loreAcoes"><button class="bt" data-lore-sync>Sincronizar</button><button class="bt" data-fecha>Fechar</button></div>`);
  for (const b of $$('[data-lore-recupera]', m)) b.onclick = () => {
    const p = pendentes[+b.dataset.loreRecupera]?.corpo.pagina;
    if (p) { m.remove(); editaLore(B, null, p); }
  };
  for (const b of $$('[data-lore-remove]', m)) b.onclick = async() => {
    const p = pendentes[+b.dataset.loreRemove];
    if (!p || !await kfConfirma('Remover esta edição pendente?')) return;
    const marca = marcaLore();
    escreveLore(LORE_FILA + '.' + marca, filaLore().filter((q) => q.corpo.operacao !== p.corpo.operacao));
    m.remove();
    if (B?.isConnected) rLore(B);
  };
  $('[data-lore-sync]', m).onclick = () => { m.remove(); sincronizaLore(); };
}
