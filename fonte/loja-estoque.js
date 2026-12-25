/* ===== LOJA: o dia, a prateleira, a compra e os fundos (regra pura) =====
   Mesmo arquivo no site e no servidor. Nada aqui lê relógio, tela ou armazenamento: tudo entra por parâmetro.

   DIA. A loja usa o dia real de America/Sao_Paulo, contado em dias desde 1970 (`num`). O mestre pode
   adiantar: cada "virar o dia" soma 1 em `vira`, então o número só anda pra frente e o prazo das encomendas anda junto.

   PRATELEIRA. Cada item tira uma nota própria pelo id + dia (sorteio com semente). Entram as maiores de cada
   faixa de preço, em cada seção. Quem apareceu ontem perde nota hoje. Recarregar dá a mesma lista; mexer num item não embaralha a loja toda.
   `fixo` no item = sempre na prateleira.

   ESTOQUE. `estoque` no item = quantas unidades o velho repõe por dia. Sem o campo, sai da raridade e do rank.
   `unica` = uma só no mundo inteiro.

   ESTADO. Mora no MESMO registro das fichas (dados:fichas → loja). Assim ryō, bolsa, estoque e histórico
   são gravados juntos, numa gravação só: ou passa tudo, ou não passa nada. */
const LOJA_FUSO = 'America/Sao_Paulo';
const LOJA_ABRE_EM = 5;        /* itens diferentes comprados na frente até o velho confiar */
const LOJA_SINAL = 0.3;        /* parte paga na encomenda */
const LOJA_ENC_MAX = 2;        /* encomendas abertas por ficha */
const LOJA_CESTA_MAX = 12;     /* itens diferentes por cesta */
const LOJA_REG_MAX = 400;      /* linhas de histórico por ficha */
const LOJA_PRAZO = { D: 2, C: 2, B: 3, A: 4, S: 7 };
const LOJA_ENC_ST = { perguntando: 'Perguntando por aí', pista: 'Achou pista', missao: 'Virou missão', chegou: 'Chegou', entregue: 'Entregue', recusou: 'Não deu' };
const LOJA_ENC_FALA = {
  perguntando: 'Já mandei perguntar. Agora é esperar, que quem sabe disso não fala rápido nem de graça.',
  atrasou: 'Ainda nada. Passou do dia que eu prometi, eu sei. Tem gente desviando do assunto, e isso já é meia resposta.',
  pista: 'Me responderam. Não é a peça ainda, mas é um caminho.',
  missao: 'Achei onde tá. Só que buscar não é serviço de velho. É serviço teu.',
  chegou: 'Chegou. Tá embrulhada lá atrás. Traz o resto do ryō e não comenta com ninguém.',
  entregue: 'Tá entregue. Daqui pra frente, eu nunca vi essa peça.',
  recusou: 'Não deu. Teu sinal tá aqui, contado. Tem coisa que é melhor deixar quieta.',
};
/* catálogo de antes da expansão: se um destes falta na loja salva do mestre, foi ele que tirou */
const LOJA_ANTIGOS = ('arm-kunai arm-tanto arm-bo arm-wakizashi arm-kusarigama arm-laminas arm-katana arm-espadao arm-nodachi arm-lendaria '
  + 'ard-malha ard-iwa ard-chunin ard-samurai ard-jounin ard-cla ard-manto ard-lendaria '
  + 'liv-kawarimi liv-fuunyu liv-goken liv-shunshin liv-kagebuyo liv-narakumi liv-shosen liv-gokakyu liv-daitoppa liv-raikyu liv-doryuheki liv-mizurappa liv-kagebunshin liv-omote liv-kokuangyo liv-fuuka '
  + 'per-explosivo per-katon per-futon per-raiton per-mestre per-selamento per-barreira per-invocacao '
  + 'fer-fumaca fer-luz fer-makibishi fer-fio fer-senbon rem-antidoto rem-kit rem-soldado rem-sangue').split(' ');
/* o básico que nunca falta, mesmo sem `fixo` no catálogo */
const LOJA_BASICO = ['arm-kunai', 'ard-malha', 'per-explosivo', 'fer-fumaca', 'rem-kit', 'rem-antidoto'];
/* o que o player recebe de um item. Campo fora daqui fica no servidor */
const LOJA_PUB = ['id', 'cat', 'n', 'rank', 'preco', 'txt', 'nvMin', 'at', 'prop', 'pesada', 'jt', 'selado', 'cond', 'q', 'img', 'tipoArma', 'raridade', 'colecao',
  'fala', 'falaCompra', 'alcance', 'efeito', 'efeitos', 'custo', 'limitacao', 'uso', 'dado', 'dano', 'bonus', 'requisito', 'requisitos', 'req', 'usos', 'dura', 'ef', 'efv', 'cena', 'arteAtiva', 'golpe'];

const ljTem = (o, k) => !!o && typeof o === 'object' && Object.prototype.hasOwnProperty.call(o, k);
const ljCopia = v => JSON.parse(JSON.stringify(v));
const ljChaveOk = k => typeof k === 'string' && /^[\w.:-]{1,90}$/.test(k) && !['__proto__', 'constructor', 'prototype'].includes(k);
const ljTxOk = k => typeof k === 'string' && /^[\w-]{8,60}$/.test(k);
const ljTxt = (v, n) => typeof v === 'string' ? v.trim().slice(0, n) : '';
const ljSemAcento = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

/* ---------- dia ---------- */
function diaLojaReal(t) {
  try {
    const p = Object.fromEntries(new Intl.DateTimeFormat('en-CA', { timeZone: LOJA_FUSO, year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(new Date(t)).map(x => [x.type, x.value]));
    return `${p.year}-${p.month}-${p.day}`;
  } catch (e) { return new Date(t - 3 * 36e5).toISOString().slice(0, 10); }
}
const numLojaReal = t => Math.round(Date.parse(diaLojaReal(t) + 'T00:00:00Z') / 864e5);
/* sorteio com semente: mesmo texto, mesmo número entre 0 e 1 */
function ljSorte(s) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  h ^= h >>> 15; h = Math.imul(h, 2246822507); h ^= h >>> 13; h = Math.imul(h, 3266489909); h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
}

/* ---------- estado ---------- */
/* aceita estado vazio, velho ou de ontem, e devolve uma cópia pronta pro dia pedido */
function estadoLoja(e, agora) {
  const x = e && typeof e === 'object' && !Array.isArray(e) ? ljCopia(e) : {}, ob = k => { if (!x[k] || typeof x[k] !== 'object' || Array.isArray(x[k])) x[k] = {}; };
  x.vira = Math.max(0, Math.trunc(+x.vira || 0));
  for (const k of ['tot', 'c', 'neg', 'fecha', 'rel']) ob(k);
  if (!Array.isArray(x.enc)) x.enc = [];
  const num = numLojaReal(agora) + x.vira;
  if (x.num !== num) { x.num = num; x.vend = {}; x.aj = {}; x.mao = {}; }
  for (const k of ['vend', 'aj', 'mao']) ob(k);
  return x;
}

/* ---------- catálogo ---------- */
/* a loja salva do mestre manda; item novo de fábrica que ela ainda não conhece entra junto */
function lojaCatalogo(doc) {
  const base = LOJA_BASE;
  if (!Array.isArray(doc?.itens) || !doc.itens.length) return base;
  const meus = doc.itens.filter(i => i && ljChaveOk(i.id)), tem = new Set(meus.map(i => i.id));
  const fora = new Set(Array.isArray(doc.tirados) ? doc.tirados : []);
  if (!(+doc.cat >= 2)) for (const id of LOJA_ANTIGOS) fora.add(id);
  const deFab = new Map(base.map(i => [i.id, i])), novos = ['raridade', 'tipoArma', 'colecao', 'canal', 'fala', 'falaCompra', 'estoque', 'uso', 'unica', 'nvMin'];
  const L = +doc.cat >= 2 ? meus : meus.map(i => { const b = deFab.get(i.id); if (!b) return i; const y = { ...i }; for (const k of novos) if (y[k] === undefined && b[k] !== undefined) y[k] = b[k]; return y; });
  return [...L, ...base.filter(i => !tem.has(i.id) && !fora.has(i.id))];
}
const lojaCanal = it => ['negro', 'mestre'].includes(it?.canal) ? it.canal : 'vitrine';
const lojaRaridade = it => { const r = ljSemAcento(it?.raridade); return ['comum', 'incomum', 'rara', 'lendaria'].includes(r) ? r : { D: 'comum', C: 'comum', B: 'incomum', A: 'rara', S: 'lendaria' }[lojaRank(it?.rank)]; };
/* uma só no mundo: marcada no catálogo, ou lendária que só anda pelos fundos */
const lojaUnica = it => it?.unica === true || (lojaCanal(it) === 'negro' && lojaRaridade(it) === 'lendaria');
/* dos fundos, o que é único ou marcado só sai por encomenda */
const lojaPorEncomenda = it => lojaCanal(it) === 'negro' && (lojaUnica(it) || it.encomenda === true);

const LOJA_FAIXA = { D: 0, C: 1, B: 2, A: 3, S: 3 }, LOJA_PARTE = [.7, .55, .5, .34], LOJA_TETO = [7, 7, 5, 3];
const ljNota = (it, num) => ljSorte(it.id + '|' + num) - .6 * ljSorte(it.id + '|' + (num - 1)) + { comum: .12, incomum: 0, rara: -.12, lendaria: -.45 }[lojaRaridade(it)];
/* ids na prateleira do dia, num canal */
function lojaEscolhe(cat, num, canal, mao) {
  const vai = new Set(), fixo = i => i.fixo === true || (canal === 'vitrine' && LOJA_BASICO.includes(i.id));
  const P = cat.filter(i => i && !i.off && ljTem(LOJA_CATS, i.cat) && lojaCanal(i) === canal && !(canal === 'negro' && lojaPorEncomenda(i)));
  for (const i of P) if (fixo(i)) vai.add(i.id);
  const L = P.filter(i => !fixo(i)).map(i => ({ i, s: ljNota(i, num) }));
  const pega = (G, n) => { /* tipo de arma já escolhido vale menos: a parede não fica só de katana */
    const tipos = {}, R = [...G];
    while (n-- > 0 && R.length) {
      let m = 0; const v = x => x.s - .35 * (tipos[x.i.tipoArma || ''] || 0);
      for (let k = 1; k < R.length; k++) if (v(R[k]) > v(R[m])) m = k;
      const [x] = R.splice(m, 1); vai.add(x.i.id); if (x.i.tipoArma) tipos[x.i.tipoArma] = (tipos[x.i.tipoArma] || 0) + 1;
    }
  };
  if (canal === 'negro') pega(L, Math.min(8, Math.ceil(L.length * .6)));
  else for (const c of Object.keys(LOJA_CATS)) for (let b = 0; b < 4; b++) {
    const G = L.filter(x => x.i.cat === c && LOJA_FAIXA[lojaRank(x.i.rank)] === b);
    if (G.length) pega(G, Math.max(1, Math.min(LOJA_TETO[b], Math.round(G.length * LOJA_PARTE[b]))));
  }
  for (const i of P) if (ljTem(mao, i.id)) { if (mao[i.id]) vai.add(i.id); else vai.delete(i.id); }
  return P.filter(i => vai.has(i.id));
}
/* quantas unidades o velho repõe nesse dia */
function lojaRepoe(it, num) {
  if (typeof it.estoque === 'number' && Number.isFinite(it.estoque)) return Math.max(0, Math.round(it.estoque));
  if (lojaUnica(it)) return 1;
  const r = lojaRank(it.rank), uso = ['ferramenta', 'remedio', 'pergaminho'].includes(it.cat);
  const [a, b] = uso ? { D: [6, 12], C: [3, 6], B: [2, 3], A: [1, 1], S: [1, 1] }[r] : { D: [3, 6], C: [2, 4], B: [1, 3], A: [1, 1], S: [1, 1] }[r];
  return a + Math.floor(ljSorte('q|' + it.id + '|' + num) * (b - a + 1));
}
function lojaResta(e, it) {
  const cheio = ljTem(e.aj, it.id) ? +e.aj[it.id] || 0 : lojaRepoe(it, e.num), dia = Math.max(0, cheio - (ljTem(e.vend, it.id) ? +e.vend[it.id] || 0 : 0));
  return lojaUnica(it) ? Math.max(0, Math.min(dia, 1 - (ljTem(e.tot, it.id) ? +e.tot[it.id] || 0 : 0))) : dia;
}
/* a prateleira pronta: item + quanto resta hoje */
const lojaPrateleira = (doc, e, canal = 'vitrine') => lojaEscolhe(lojaCatalogo(doc), e.num, canal, e.mao).map(i => ({ ...i, estoque: lojaResta(e, i) }));

/* ---------- confiança do velho ---------- */
const lojaRegistro = (e, fid) => ljTem(e.c, fid) && Array.isArray(e.c[fid]) ? e.c[fid] : [];
/* ids diferentes que essa ficha comprou na frente da loja e que ainda valem.
   Compra de antes desta versão não tinha registro: vale o item que ainda está na bolsa com a marca da loja (o player não consegue forjar essa marca). */
function lojaIdsValidos(e, f, cat) {
  const R = lojaRegistro(e, f?.id), S = new Set(R.filter(r => r.c === 'v' && !r.st).map(r => r.id)), visto = new Set(R.map(r => r.id));
  const conhece = new Map((cat || []).map(i => [i.id, i]));
  for (const x of Array.isArray(f?.itens) ? f.itens : []) {
    const id = x?.loja?.id; if (typeof id !== 'string' || visto.has(id) || (x.origem && x.origem !== 'loja')) continue;
    if (conhece.has(id) ? lojaCanal(conhece.get(id)) === 'vitrine' : LOJA_ANTIGOS.includes(id)) S.add(id);
  }
  return S;
}
const lojaFundosAberto = (e, fid) => ljChaveOk(fid) && ljTem(e.neg, fid) && !ljTem(e.fecha, fid);
function ljConfere(e, f, cat, agora) { /* abre sozinho na quinta compra diferente; se o mestre fechou, fica fechado */
  if (ljTem(e.neg, f.id) || ljTem(e.fecha, f.id) || lojaIdsValidos(e, f, cat).size < LOJA_ABRE_EM) return false;
  e.neg[f.id] = { em: agora, por: 'compras' }; return true;
}
function ljAnota(e, fid, r) {
  const L = [...lojaRegistro(e, fid), r];
  while (L.length > LOJA_REG_MAX) { const i = L.findIndex((x, k) => x.st || L.some((y, j) => j > k && !y.st && y.id === x.id)); L.splice(i < 0 ? 0 : i, 1); }
  e.c[fid] = L;
}
const ljErro = (erro, st = 400) => ({ erro, st });
const LJ_NAO_VENDE = 'Esse item não está à venda.';
/* transação repetida: devolve o mesmo resultado sem cobrar de novo */
function ljRepetida(e, fid, tx) {
  for (const [id, L] of Object.entries(e.c)) if (Array.isArray(L) && L.some(r => r.x === tx)) return id === fid ? 'minha' : 'outra';
  const n = e.enc.find(x => x.x === tx || x.xr === tx); return n ? (n.f === fid ? 'minha' : 'outra') : '';
}
/* compra que veio dos fundos não entrega a origem no registro que a mesa vê */
function ljDiscreta(g, motivo) { const L = g.ganhos, u = L[L.length - 1]; g.ganhos = [...L.slice(0, -1), { ...u, motivo, neg: 1 }]; return g; }

/* ---------- compra (um item ou uma cesta) ----------
   ped = {tx, linhas:[{id,q}], total?}. Devolve {erro, st} ou {e, f, regs, abriu, repetida}. Não altera o que recebeu. */
function lojaCompra(doc, estado, f, ped, agora) {
  const e = estadoLoja(estado, agora);
  if (!f || !ljChaveOk(f.id)) return ljErro('Ficha não encontrada.', 404);
  if (!ljTxOk(ped?.tx)) return ljErro('Compra sem identificação. Atualize a página.');
  const rep = ljRepetida(e, f.id, ped.tx);
  if (rep) return rep === 'minha' ? { e, f, repetida: true, abriu: false, regs: lojaRegistro(e, f.id).filter(r => r.x === ped.tx) } : ljErro('Essa compra já foi usada em outra ficha.', 409);
  const junta = new Map();
  for (const l of Array.isArray(ped.linhas) ? ped.linhas : []) {
    const q = l?.q === undefined ? 1 : +l.q;
    if (!l || !ljChaveOk(l.id) || !Number.isInteger(q) || q < 1) return ljErro('Quantidade inválida.');
    junta.set(l.id, (junta.get(l.id) || 0) + q);
  }
  if (!junta.size) return ljErro('A cesta está vazia.');
  if (junta.size > LOJA_CESTA_MAX) return ljErro(`Cabem ${LOJA_CESTA_MAX} itens diferentes na cesta.`);
  const abertos = lojaFundosAberto(e, f.id), frente = lojaPrateleira(doc, e), fundos = abertos ? lojaPrateleira(doc, e, 'negro') : [];
  const linhas = [...junta].map(([id, q]) => { const a = frente.find(i => i.id === id), b = a ? null : fundos.find(i => i.id === id); return { it: a || b, q, c: b ? 'negro' : 'v' }; });
  if (linhas.some(l => !l.it)) return ljErro(LJ_NAO_VENDE);
  const total = linhas.reduce((n, l) => n + Math.max(0, Math.round(+l.it.preco || 0)) * l.q, 0);
  if (ped.total !== undefined && +ped.total !== total) return ljErro('O preço mudou. Confere de novo antes de fechar.', 409);
  if ((+f.ryo || 0) < total) return ljErro(`Faltam ${total - (+f.ryo || 0)} ryō.`);
  let g = f; const regs = [];
  for (let k = 0; k < linhas.length; k++) {
    const { it, q, c } = linhas[k], motivo = motivoCompra(g, it, q);
    if (motivo) return ljErro(linhas.length > 1 ? `${it.n}: ${motivo}` : motivo);
    g = aplicaCompra(g, it, q, agora + k);
    if (c === 'negro') g = ljDiscreta(g, `Negócio reservado: ${q}× ${it.n}`);
    const r = { x: ped.tx, em: agora + k, num: e.num, id: it.id, n: String(it.n).slice(0, 80), q, u: Math.max(1, Math.round(+it.q || 1)) * q, t: Math.max(0, Math.round(+it.preco || 0)) * q, c };
    regs.push(r); ljAnota(e, f.id, r);
    e.vend[it.id] = (ljTem(e.vend, it.id) ? e.vend[it.id] : 0) + q;
    if (lojaUnica(it)) e.tot[it.id] = (ljTem(e.tot, it.id) ? e.tot[it.id] : 0) + q;
  }
  return { e, f: g, regs, abriu: ljConfere(e, g, lojaCatalogo(doc), agora) };
}

/* ---------- encomenda ---------- */
const lojaEncTerminou = n => ['entregue', 'recusou'].includes(n.st);
/* peça comum encomendada chega sozinha no prazo; peça única só anda pela mão do mestre */
const lojaEncSt = (n, num) => n.st === 'perguntando' && !n.unica && num >= n.prazo ? 'chegou' : n.st;
const lojaEncFala = (n, num) => { const st = lojaEncSt(n, num); return ljTxt(n.fala, 300) || (st === 'perguntando' && num > n.prazo ? LOJA_ENC_FALA.atrasou : LOJA_ENC_FALA[st]); };
const lojaSinal = it => Math.ceil(Math.max(0, +it.preco || 0) * LOJA_SINAL / 10) * 10;
const lojaPrazo = it => Math.max(1, Math.min(60, Math.round(+it.prazo || LOJA_PRAZO[lojaRank(it.rank)])));
const lojaRelDono = (e, id) => ljTem(e.rel, id) && e.rel[id]?.com || '';
function lojaEncomenda(doc, estado, f, ped, agora) {
  const e = estadoLoja(estado, agora);
  if (!f || !ljChaveOk(f.id)) return ljErro('Ficha não encontrada.', 404);
  if (!ljTxOk(ped?.tx)) return ljErro('Compra sem identificação. Atualize a página.');
  const it = lojaCatalogo(doc).find(i => i.id === ped.item && !i.off && lojaPorEncomenda(i));
  if (!lojaFundosAberto(e, f.id) || !it) return ljErro(LJ_NAO_VENDE);
  const rep = ljRepetida(e, f.id, ped.tx);
  if (rep) return rep === 'minha' ? { e, f, repetida: true } : ljErro('Essa compra já foi usada em outra ficha.', 409);
  if (lojaUnica(it)) {
    if (lojaRelDono(e, it.id)) return ljErro('Essa já saiu da minha mão. Não tem outra.');
    if (e.enc.some(n => n.item === it.id && !lojaEncTerminou(n))) return ljErro('Já tem gente na frente nessa. Só existe uma.');
  }
  if (e.enc.filter(n => n.f === f.id && !lojaEncTerminou(n)).length >= LOJA_ENC_MAX) return ljErro(`O velho só corre atrás de ${LOJA_ENC_MAX} coisas por vez pra você.`);
  const sinal = lojaSinal(it), m = motivoCompra(f, { ...it, preco: sinal, estoque: 1 }, 1);
  if (m) return ljErro(m);
  const g = { ...f, ryo: (+f.ryo || 0) - sinal, ganhos: [...(f.ganhos || []), { em: agora, tipo: 'loja', valor: `−${sinal} ryō`, motivo: `Sinal da encomenda: ${it.n}`, neg: 1 }].slice(-300) };
  const n = { id: 'en-' + ped.tx, x: ped.tx, f: f.id, item: it.id, n: String(it.n).slice(0, 80), it: ljCopia(it), em: agora, num: e.num, prazo: e.num + lojaPrazo(it), total: Math.max(0, Math.round(+it.preco || 0)), sinal, st: 'perguntando', hist: [{ em: agora, st: 'perguntando' }] };
  if (lojaUnica(it)) n.unica = 1;
  e.enc.push(n);
  return { e, f: g, enc: n };
}
function lojaRetira(doc, estado, f, ped, agora) {
  const e = estadoLoja(estado, agora);
  if (!f || !ljChaveOk(f.id)) return ljErro('Ficha não encontrada.', 404);
  if (!ljTxOk(ped?.tx)) return ljErro('Compra sem identificação. Atualize a página.');
  const n = e.enc.find(x => x.id === ped.enc && x.f === f.id);
  if (!n || !lojaFundosAberto(e, f.id)) return ljErro(LJ_NAO_VENDE);
  if (n.st === 'entregue') return n.xr === ped.tx ? { e, f, repetida: true, enc: n } : ljErro('Essa encomenda já foi entregue.', 409);
  if (ljRepetida(e, f.id, ped.tx)) return ljErro('Essa compra já foi usada.', 409);
  if (lojaEncSt(n, e.num) !== 'chegou') return ljErro('Ainda não chegou.');
  const com = n.unica ? lojaRelDono(e, n.item) : '';
  if (com) return ljErro('Essa peça já está com outra pessoa.', 409);
  const resto = Math.max(0, n.total - n.sinal), it = { ...n.it, preco: resto, estoque: 1, off: undefined, nvMin: 0 }, m = motivoCompra(f, it, 1);
  if (m) return ljErro(m);
  const g = ljDiscreta(aplicaCompra(f, it, 1, agora), `Encomenda entregue: ${n.n}`);
  n.st = 'entregue'; n.xr = ped.tx; n.entregueEm = agora; delete n.fala; n.hist = [...(n.hist || []), { em: agora, st: 'entregue' }];
  if (n.unica) { e.rel[n.item] = { ...(ljTem(e.rel, n.item) ? e.rel[n.item] : {}), com: f.id, em: agora }; e.tot[n.item] = 1; }
  ljAnota(e, f.id, { x: ped.tx, em: agora, num: e.num, id: n.item, n: n.n, q: 1, u: Math.max(1, Math.round(+n.it.q || 1)), t: n.total, c: 'negro', enc: n.id });
  return { e, f: g, enc: n };
}

/* ---------- mestre ----------
   Devolve {erro, st} ou {e, f?} (f só quando uma ficha muda junto). */
function lojaMestre(doc, estado, fichas, op, agora) {
  const e = estadoLoja(estado, agora), F = id => (fichas || []).find(x => x && x.id === id), cat = lojaCatalogo(doc);
  switch (op?.op) {
    case 'virar': /* `de` = o dia que o mestre estava vendo: clique dobrado não pula dois dias */
      if (op.de !== undefined && +op.de !== e.num) return { e, repetida: true };
      e.vira++; return { e: estadoLoja(e, agora) };
    case 'estoque': { const it = cat.find(i => i.id === op.item), q = Math.round(+op.q); if (!it || !(q >= 0 && q <= 999)) return ljErro('Quantidade inválida.');
      e.aj[it.id] = q + (ljTem(e.vend, it.id) ? e.vend[it.id] : 0); return { e }; }
    case 'hoje': { const it = cat.find(i => i.id === op.item); if (!it) return ljErro('Item não encontrado.', 404); e.mao[it.id] = op.poe ? 1 : 0; return { e }; }
    case 'fundos': { const f = F(op.ficha); if (!f || !ljChaveOk(f.id)) return ljErro('Ficha não encontrada.', 404);
      if (op.abre) { delete e.fecha[f.id]; if (!ljTem(e.neg, f.id)) e.neg[f.id] = { em: agora, por: 'mestre' }; } else { delete e.neg[f.id]; e.fecha[f.id] = agora; } return { e }; }
    case 'cancela': { /* desfaz uma linha de compra: devolve o ryō, tira da bolsa o que ainda não foi usado, e ela para de contar */
      const f = F(op.ficha); if (!f || !ljChaveOk(f.id)) return ljErro('Ficha não encontrada.', 404);
      const r = lojaRegistro(e, f.id).find(x => x.x === op.tx && x.id === op.item);
      if (!r) return ljErro('Compra não encontrada.', 404);
      if (r.st) return { e, repetida: true };
      if (r.enc) return ljErro('Encomenda entregue se desfaz na mão: tire da ficha e solte a peça.');
      r.st = 'cancelada'; r.canc = agora;
      if (r.num === e.num && ljTem(e.vend, r.id)) e.vend[r.id] = Math.max(0, e.vend[r.id] - r.q);
      if (ljTem(e.tot, r.id)) e.tot[r.id] = Math.max(0, e.tot[r.id] - r.q);
      const itens = (f.itens || []).map(x => x?.loja?.id === r.id ? { ...x, q: Math.max(0, (+x.q || 0) - r.u) } : x).filter(x => !(x?.loja?.id === r.id && !(+x.q > 0)));
      const g = { ...f, ryo: (+f.ryo || 0) + r.t, itens, ganhos: [...(f.ganhos || []), { em: agora, tipo: 'loja', valor: `+${r.t} ryō`, motivo: `Compra desfeita: ${r.q}× ${r.n}`, ...(r.c === 'negro' ? { neg: 1 } : {}) }].slice(-300) };
      for (const [c, k] of [['equipArma', 'arma'], ['equipArmadura', 'armadura']]) if (g[c] && !equipLoja(g, k) && equipLoja(f, k)) delete g[c];
      if (Array.isArray(g.pedidos)) g.pedidos = g.pedidos.filter(p => !(p?.em === r.em && p.tipo === 'jutsu' && p.st === 'pendente'));
      if (e.neg[f.id]?.por === 'compras' && !e.enc.some(n => n.f === f.id) && !lojaRegistro(e, f.id).some(x => x.c === 'negro' && !x.st) && lojaIdsValidos(e, g, cat).size < LOJA_ABRE_EM) delete e.neg[f.id];
      return { e, f: g };
    }
    case 'encomenda': {
      const n = e.enc.find(x => x.id === op.enc); if (!n) return ljErro('Encomenda não encontrada.', 404);
      if (lojaEncTerminou(n)) return op.st === n.st ? { e, repetida: true } : ljErro('Essa encomenda já terminou.', 409);
      if (op.st !== undefined && !(ljTem(LOJA_ENC_ST, op.st) && op.st !== 'entregue')) return ljErro('Estado inválido.');
      if (op.st === 'chegou' && n.unica) {
        if (lojaRelDono(e, n.item)) return ljErro('Essa peça já está com alguém da mesa.', 409);
        const ev = ljTxt(op.evento, 300) || (ljTem(e.rel, n.item) && e.rel[n.item].evento) || '';
        if (!ev) return ljErro('Diga o que aconteceu pra peça sair de quem estava com ela.');
        e.rel[n.item] = { evento: ev, em: agora };
      }
      let g; const mudou = op.st && op.st !== n.st;
      if (mudou) {
        n.st = op.st; delete n.fala; n.hist = [...(n.hist || []), { em: agora, st: op.st }].slice(-30);
        const f = F(n.f);
        if (op.st === 'recusou' && f) g = { ...f, ryo: (+f.ryo || 0) + n.sinal, ganhos: [...(f.ganhos || []), { em: agora, tipo: 'loja', valor: `+${n.sinal} ryō`, motivo: `Sinal devolvido: ${n.n}`, neg: 1 }].slice(-300) };
        if (!['chegou'].includes(op.st) && n.unica && ljTem(e.rel, n.item) && !e.rel[n.item].com) delete e.rel[n.item];
      }
      for (const [k, t] of [['fala', 300], ['pista', 600], ['nota', 600]]) if (op[k] !== undefined) { const v = ljTxt(op[k], t); if (v) n[k] = v; else delete n[k]; }
      if (op.dias !== undefined) { const d = Math.round(+op.dias); if (!(d >= 0 && d <= 365)) return ljErro('Prazo inválido.'); n.prazo = e.num + d; }
      return g ? { e, f: g } : { e };
    }
    case 'solta': /* a peça única volta pro mundo (o portador perdeu, morreu, devolveu) */
      if (!ljTem(e.rel, op.item)) return { e, repetida: true };
      delete e.rel[op.item]; delete e.tot[op.item]; return { e };
  }
  return ljErro('Pedido desconhecido.');
}

/* ---------- o que sai pro player ----------
   Só a prateleira de hoje. O que é dos fundos só existe na resposta de quem tem uma ficha com a porta aberta,
   e nem a contagem sai daqui. */
function ljItemPub(it) { const o = {}; for (const k of LOJA_PUB) if (it[k] !== undefined) o[k] = it[k]; if (typeof it.estoque === 'number') o.estoque = it.estoque; return o; }
function lojaPublica(doc, estado, minhas, agora) {
  const e = estadoLoja(estado, agora), v = { srv: 1, num: e.num, dia: diaLojaReal(agora), itens: lojaPrateleira(doc, e).map(ljItemPub) };
  for (const k of ['dono', 'seg', 'fotos', 'corvo']) if (doc?.[k] !== undefined) v[k] = doc[k];
  const abertas = (minhas || []).filter(f => f && lojaFundosAberto(e, f.id));
  if (abertas.length) {
    const cat = lojaCatalogo(doc);
    v.neg = {
      itens: lojaPrateleira(doc, e, 'negro').map(ljItemPub),
      enc: cat.filter(i => !i.off && lojaPorEncomenda(i)).map(i => ({ ...ljItemPub({ ...i, estoque: undefined }), sinal: lojaSinal(i), dias: lojaPrazo(i), ...(lojaUnica(i) ? { unica: true } : {}), ...(lojaRelDono(e, i.id) ? { foi: 1 } : {}) })),
      f: Object.fromEntries(abertas.map(f => [f.id, e.enc.filter(n => n.f === f.id).map(n => lojaEncPub(n, e.num))])),
    };
  }
  return v;
}
function lojaEncPub(n, num) {
  const st = lojaEncSt(n, num);
  return { id: n.id, item: n.item, n: n.n, rank: lojaRank(n.it?.rank), st, fala: lojaEncFala(n, num), falta: Math.max(0, n.prazo - num), sinal: n.sinal, resto: Math.max(0, n.total - n.sinal), ...(n.pista && ['pista', 'missao', 'chegou'].includes(st) ? { pista: n.pista } : {}) };
}
/* ficha de outra pessoa: o registro de negócio reservado não vai junto */
const lojaCala = f => f && Array.isArray(f.ganhos) && f.ganhos.some(g => g?.neg) ? { ...f, ganhos: f.ganhos.filter(g => !g?.neg) } : f;
