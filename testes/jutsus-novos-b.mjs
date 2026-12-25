import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { S, luta, acaoDe, auditaJutsu } from '../ferramentas/audita-jutsus.mjs';
/* Lote B: energias primordiais e elementos raros. Contagem, fórmula no motor, uma interação por elemento e média por rank. */
const { M, JT } = S;
const LOTE = []; runInNewContext(readFileSync(new URL('../fonte/jutsus-novos-b.js', import.meta.url), 'utf8'), { jtNovos: (L) => LOTE.push(...L) });
const DOS = ['yang', 'yin', 'yinyang', 'luz', 'sombra', 'treva', 'areia', 'plasma', 'nuvem', 'sangue', 'tinta', 'gravidade', 'vibracao', 'implosao', 'crepusculo', 'astral', 'abismo'];
const grupo = (el) => (el === 'yinyang' ? 'yy' : el);
const usa = (L, n, extra = {}) => M.agir(L.A, acaoDe({ n }, L, { dAtk: 15, ...extra }));
const ate = (L, id) => { let k = 0; while (M.daVez(L.A)?.id !== id && k++ < 20) M.proximo(L.A); };
/* golpe do alvo em quem usou, na vez dele */
const revida = (L, acao = {}) => { ate(L, 'i'); return M.agir(L.A, { tipo: 'soco', autor: 'i', alvos: ['p'], dAtk: 12, ...acao }); };
const tirou = (c, f) => { const v = c.vida; const r = f(); assert.ok(r.ok, r.erro); return v - c.vida; };

test('contagem: 5 ou mais por elemento, nomes únicos, ranks e papéis variados, sem Caos', () => {
  assert.equal(LOTE.length, 87);
  assert.deepEqual([...new Set(LOTE.map((j) => j.el))].sort(), [...DOS].sort());
  assert.equal(new Set(JT.map((j) => j[1])).size, JT.length);
  for (const el of DOS) {
    const L = LOTE.filter((j) => j.el === el);
    assert.ok(L.length >= 5, el);
    assert.equal(JT.filter((j) => j[0] === grupo(el) && L.some((x) => x.n === j[1])).length, L.length, el);
    assert.ok(new Set(L.map((j) => j.r)).size >= 3, el + ': poucos ranks');
    assert.ok(new Set(L.map((j) => j.tipo)).size >= 2, el + ': só um tipo de técnica');
    /* mesma regra no mesmo elemento seria a mesma técnica com outro nome */
    assert.equal(new Set(L.map((j) => JSON.stringify([j.r, j.tipo, j.elem, j.ignora, j.conds, j.noAlvo, j.efeito, j.controle, j.copias, j.desloca, j.drena, j.projeteis, j.atk]))).size, L.length, el);
  }
});

test('ficha técnica completa e trava de elemento raro', () => {
  const nasc = { cla: 'semcla', cls: 'nin', nivel: 40, afin: 'Katon' };
  for (const j of LOTE) {
    const F = Object.fromEntries(S.jtFicha(j.n));
    for (const k of ['Pede', 'Custo', 'Ação', 'Alcance', 'Alvos', 'Rolagem', 'Efeito', 'Falha', 'Contrajogo']) assert.ok(F[k], j.n + ': ' + k);
    if (j.recarga) assert.ok(F.Recarga, j.n);
    const linha = S.infoJutsu(j.n);
    assert.equal(S.jtLiberado(linha, nasc), false, j.n + ' livre pra todo mundo');
    assert.equal(S.jtLiberado(linha, { ...nasc, afin: 'Katon · ' + S.ELEMENTOS.find((e) => e.id === j.el).n }), true, j.n);
  }
});

test('cada fórmula no motor, em 4 maestrias', () => {
  for (const j of LOTE) for (const m of ['Iniciante', 'Intermediário', 'Avançado', 'Oculto I']) assert.deepEqual(auditaJutsu(S.infoJutsu(j.n), m).erros, [], j.n + ' ' + m);
});

test('condição que pede acerto não pega no bloqueio nem em quem evita', () => {
  for (const j of LOTE.filter((x) => x.conds?.length && !x.semDano)) for (const def of [{ tipo: 'bloqueio', d: 2 }, { tipo: 'kawarimi', d: 20, extra: 9 }]) {
    const L = luta(); assert.ok(usa(L, j.n, { def: { i: def } }).ok, j.n);
    for (const c of j.conds) assert.equal(M.temC(L.i, c), false, `${j.n}: ${c} pegou com ${def.tipo}`);
  }
});

const INTERACAO = {
  yang() { const L = luta(); M.poeCond(L.a, 'Sangrando', 3); M.poeCond(L.a, 'Envenenado', 3); M.poeCond(L.a, 'Cego', 3); assert.ok(usa(L, 'Yang: Kegare Otoshi').ok); assert.deepEqual(L.a.cond.map((c) => c.n).join(), 'Cego'); },
  yin() { const bate = (muro) => { const L = luta(); if (muro) assert.ok(usa(L, 'Yin: Mushin no Kabe', { alvos: ['p'] }).ok); return tirou(L.p, () => revida(L)); }; assert.equal(bate(true), Math.round(400 * .8 - 80)); assert.equal(bate(false), 320); },
  yinyang() { const L = luta(); usa(L, 'Inyō: Banshō no Kotowari'); assert.match(revida(L, { tipo: 'jutsu', nomeTec: 'Gōkakyū', rank: 'C' }).erro, /Chakra bloqueado/); assert.ok(revida(L).ok); },
  luz() { for (const [perks, res] of [[{}, false], [{ Sensor: 1 }, true]]) { const L = luta({ alvo: { perks } }); usa(L, 'Hikari: Senkōdama'); const t = tirou(L.i, () => M.agir(L.A, { tipo: 'soco', autor: 'p', alvos: ['i'], dAtk: 5, def: { i: { tipo: 'esquiva', d: 19 } } })); assert.equal(t === 0, res); } },
  sombra() { const L = luta(); usa(L, 'Kage: Kuroi Ori'); assert.equal(L.i.perdeAcao, 1); assert.match(revida(L).erro, /Preso/); const X = luta(); usa(X, 'Kage: Kuroi Ori', { dAtk: 5, def: { i: { tipo: 'esquiva', d: 19 } } }); assert.equal(M.temC(X.i, 'Preso'), false); },
  treva() { const L = luta(); L.p.ck = 5000; const custo = M.custo('jutsu', 'B', L.p, 'Intermediário', 'Meiton: Kyūketsukō'); usa(L, 'Meiton: Kyūketsukō'); assert.equal(L.i.ck, 8100); assert.equal(L.p.ck, 5000 - custo + 900); const X = luta(); usa(X, 'Meiton: Kyūketsukō', { dAtk: 5, def: { i: { tipo: 'esquiva', d: 19 } } }); assert.equal(X.i.ck, 9000); },
  areia() { const bate = (antes) => { const L = luta(); if (antes) assert.ok(usa(L, 'Sabaku Kyū').ok); return tirou(L.i, () => usa(L, 'Sabaku Sōsō', { dAtk: 5, def: { i: { tipo: 'esquiva', d: 19 } } })); }; assert.equal(bate(false), 0); assert.ok(bate(true) > 800); },
  plasma() { const bate = (molhado) => { const L = luta(); if (molhado) M.poeCond(L.i, 'Encharcado (Suiton)', 99); const v = tirou(L.i, () => usa(L, 'Purazuma: Hikarinawa')); assert.ok(M.temC(L.i, 'Paralisado (Raiton)')); return v; }; assert.equal(bate(false), 520); assert.equal(bate(true), 700); },
  nuvem() { const L = luta(); usa(L, 'Kumo: Raiun no Tsuchi'); const v = tirou(L.i, () => usa(L, 'Raikyū')); assert.equal(v, 700); assert.equal(M.temC(L.i, 'Encharcado (Suiton)'), false); },
  sangue() { const L = luta(); usa(L, 'Chi: Chishio no Ōgama'); assert.equal(L.p.vida, 4500); assert.ok(M.temC(L.i, 'Sangrando')); const X = luta(); X.p.vida = 400; assert.match(usa(X, 'Chi: Chishio no Ōgama').erro, /Vida insuficiente/); },
  tinta() { const L = luta(); usa(L, 'Sumi Bunshin'); assert.equal(tirou(L.p, () => revida(L)), 0); assert.ok(tirou(L.p, () => revida(L)) > 0); const X = luta(); usa(X, 'Ninpō: Sumi Nagashi'); assert.equal(M.bonusEfeito(X.i, 'dado'), -1); assert.equal(X.i.vida, 5000); },
  gravidade() { const L = luta(); usa(L, 'Jūryoku: Namari no Sora'); assert.equal(M.bonusEfeito(L.i, 'dado'), -1); assert.ok(tirou(L.i, () => M.agir(L.A, { tipo: 'soco', autor: 'p', alvos: ['i'], dAtk: 5, def: { i: { tipo: 'esquiva', d: 19 } } })) > 0); const X = luta({ alvo: { perks: { 'Postura de Montanha': 1 } } }); usa(X, 'Jūryoku: Namari no Sora'); assert.equal(M.temC(X.i, 'Derrubado'), false); },
  vibracao() { const L = luta(); const antes = tirou(L.i, () => usa(L, 'Raikyū')), X = luta(); usa(X, 'Shindō: Hibiware'); assert.equal(tirou(X.i, () => usa(X, 'Raikyū')) - antes, 16); },
  implosao() { const L = luta(); assert.ok(tirou(L.i, () => usa(L, 'Bakushuku: Muon no Owari', { dAtk: 5, def: { i: { tipo: 'esquiva', d: 19 } } })) > 0); const X = luta(); assert.equal(tirou(X.i, () => usa(X, 'Bakushuku: Muon no Owari', { dAtk: 5, def: { i: { tipo: 'kawarimi', d: 19 } } })), 0); assert.equal(X.p.vida, 4250); },
  crepusculo() { const L = luta(); const b = () => M.bonusAtaque(L.A, L.p, 'soco', 0, L.i, { previa: true }).b, d = () => M.bonusDefesa(L.A, L.p, 'esquiva', 0, L.i, { previa: true, tipoAtaque: 'soco' }).b, [b0, d0] = [b(), d()]; L.p.seq = 0; usa(L, 'Tasogare: Hiru to Yoru', { alvos: ['p'] }); L.p.seq = 0; assert.equal(b() - b0, 1); assert.equal(d() - d0, 1); },
  astral() { const bate = (guia) => { const L = luta(); if (guia) assert.ok(usa(L, 'Hoshi: Seiza no Michibiki', { alvos: ['p'] }).ok); return tirou(L.i, () => usa(L, 'Raikyū')); }; assert.equal(bate(true) - bate(false), 60); },
  abismo() { const L = luta(); const c0 = M.custo('jutsu', 'C', L.i, 'Intermediário', ''); usa(L, 'Fuchi: Soko no Koe'); assert.equal(M.custo('jutsu', 'C', L.i, 'Intermediário', ''), Math.round(c0 * 1.25)); },
};
for (const el of DOS) test('interação: ' + el, () => INTERACAO[el]());

test('mover sem gastar ação divide o limite com o Shunshin e para em quem está Preso', () => {
  for (const j of LOTE.filter((x) => x.desloca)) {
    const L = luta(), acao = acaoDe({ n: j.n }, L); assert.ok(M.agir(L.A, acao).ok); assert.equal(L.p.seq, 0);
    assert.match(usa(L, 'Shunshin').erro, /já usado/); const X = luta(); M.poeCond(X.p, 'Preso', 2); assert.match(usa(X, j.n).erro, /Preso/);
  }
});

/* média por rank: dano que chega no alvo, chance de acerto e custo, contra o catálogo de antes da expansão.
   Crítico garantido (Jubaku Satsu) fica fora: dobra a média de um grupo de 2 e nenhuma técnica do lote tem */
export function medias() {
  const novo = new Set(Object.keys(S.JT_FICHA)), meu = new Set(LOTE.map((j) => j.n)), R = {};
  for (const j of JT) {
    const lado = meu.has(j[1]) ? 'lote' : novo.has(j[1]) ? '' : 'antes'; if (!lado || S.JT_EFEITOS[j[1]]?.critico) continue;
    const a = auditaJutsu(j); if (!['jutsu', 'genjutsu', 'tecnica'].includes(a.h.tipo) || !(a.dano > 0)) continue;
    const L = luta({ cla: j[4] || '' }); L.A.katonUsado = true;
    const pv = M.previa(L.A, L.p, acaoDe({ n: j[1] }, L, { dAtk: 0, def: { i: { tipo: 'esquiva' } } }), L.i), chega = (pv.pr.acerto * pv.dano.acerto + pv.pr.raspao * pv.dano.raspao) / 100;
    const k = `${j[2]} ${a.h.tipo}`; ((R[k] ||= { antes: [], lote: [] })[lado]).push({ dano: a.dano, acerto: pv.pr.acerto + pv.pr.raspao, chega, custo: a.custo, forte: (S.JT_TATICOS[j[1]]?.conds || S.JT_FX[j[1]]?.conds || []).some((c) => ['Preso', 'Atordoado', 'Chakra bloqueado'].includes(c)) ? 100 : 0 });
  }
  const m = (L, c) => L.length ? Math.round(L.reduce((t, x) => t + x[c], 0) / L.length) : null;
  return Object.fromEntries(Object.entries(R).sort().map(([k, v]) => [k, Object.fromEntries(['antes', 'lote'].map((l) => [l, { n: v[l].length, dano: m(v[l], 'dano'), acerto: m(v[l], 'acerto'), chega: m(v[l], 'chega'), custo: m(v[l], 'custo'), forte: m(v[l], 'forte') }]))]));
}
test('média por rank fica na faixa do catálogo antigo', () => {
  const R = medias(); if (process.env.VER) console.log(Object.entries(R).map(([k, v]) => k + ' | ' + ['antes', 'lote'].map((l) => Object.values(v[l]).join(' / ')).join(' | ')).join('\n'));
  let feitas = 0;
  for (const [k, { antes, lote }] of Object.entries(R)) { if (!antes.n || !lote.n) continue; feitas++;
    for (const c of ['dano', 'chega', 'custo']) assert.ok(Math.abs(lote[c] / antes[c] - 1) <= .15, `${k} ${c}: antes ${antes[c]}, lote ${lote[c]}`); }
  assert.ok(feitas >= 10, 'poucas faixas comparadas: ' + feitas);
});
