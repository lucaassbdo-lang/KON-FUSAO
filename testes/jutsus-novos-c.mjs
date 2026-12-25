import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import test from 'node:test';
import { S, luta, acaoDe, auditaJutsu, numeroRuim } from '../ferramentas/audita-jutsus.mjs';
/* Lote C: sagrados, malignos e das trevas. Contagem, cada fórmula no motor, uma interação por elemento, faixa por rank. */
const { M, JT } = S, ELS = S.ELEMENTOS.filter((e) => e.g === 's').map((e) => e.id);
const lote = JT.filter((j) => ELS.includes(j[0])), de = (el) => lote.filter((j) => j[0] === el);
const usa = (L, n, extra) => { const r = M.agir(L.A, acaoDe({ n, m: 'Avançado' }, L, extra)); assert.ok(r.ok, n + ': ' + r.erro); return r; };
const ate = (L, id) => { do M.proximo(L.A); while (M.daVez(L.A).id !== id); return L; };
const dano = (L, n) => { const v = L.i.vida; usa(L, n); return v - L.i.vida; };
const reg = (L) => L.A.log.map((x) => x.t).join('\n');
/* golpe corpo a corpo do inimigo i em alguém */
const soco = (L, em = 'p') => { ate(L, 'i'); const r = M.agir(L.A, { tipo: 'soco', autor: 'i', alvos: [em], dAtk: 12 }); assert.ok(r.ok, r.erro); return L; };
/* com a condição (ou o chakra baixo) o golpe bate mais: devolve a razão antes da resistência */
const ganho = (n, prepara) => { const conta = (faz) => { const L = luta({ alvo: { res: 0 } }); if (faz) prepara(L.i); return dano(L, n); }; return +(conta(true) / conta(false)).toFixed(2); };

test('16 elementos, 5 ou mais técnicas em cada, ranks e tipos variados', () => {
  assert.equal(ELS.length, 16); assert.equal(lote.length, 87);
  assert.equal(new Set(lote.map((j) => j[1])).size, 87);
  for (const el of ELS) {
    const L = de(el), tipos = new Set(L.map((j) => S.preset({ n: j[1] }).tipo));
    assert.ok(L.length >= 5, el); assert.ok(new Set(L.map((j) => j[2])).size >= 3, el + ' com poucos ranks');
    assert.ok(tipos.size >= 3, el + ' só tem ' + [...tipos]);
  }
});

test('nenhuma técnica do lote repete a mecânica de outra do mesmo elemento', () => {
  const cara = (n) => { const t = structuredClone(S.JT_TATICOS[n] || S.JT_FX[n]); delete t.recarga; return JSON.stringify([t, S.JT_EFEITOS[n], S.JT_DRENA[n]]); };
  for (const el of ELS) { const L = de(el).map((j) => cara(j[1])); assert.equal(new Set(L).size, L.length, el); }
});

test('cada fórmula resolve no motor em 5 maestrias e a ficha está completa', () => {
  for (const j of lote) {
    for (const m of ['Iniciante', 'Intermediário', 'Avançado', 'Oculto I', 'Oculto II']) assert.deepEqual([...auditaJutsu(j, m).erros], [], j[1] + ' ' + m);
    const F = Object.fromEntries(S.jtFicha(j[1]));
    for (const k of ['Pede', 'Custo', 'Ação', 'Alcance', 'Alvos', 'Rolagem', 'Efeito', 'Falha', 'Contrajogo']) assert.ok(F[k]?.length > 2, j[1] + ' sem ' + k);
    assert.doesNotMatch(JSON.stringify(F) + j[3], /undefined|NaN|—|\.\./, j[1]);
  }
});

test('elemento raro não cai em kit nem em escolha inicial; só aprende quem tem a afinidade', () => {
  const comum = { cla: 'semcla', afin: 'Katon · Suiton', cls: 'nin' };
  for (const j of lote) {
    assert.equal(S.jtLiberado(j, comum), false, j[1]);
    assert.equal(S.jtLiberado(j, { ...comum, afin: S.ELEMENTOS.find((e) => e.id === j[0]).n }), true, j[1]);
  }
  assert.equal(S.jutsusKit({ ...comum, afin: 'Fogo sagrado' }).some((j) => ELS.includes(j[0])), false);
});

test('fogo sagrado: queima só quem atacou, julga a queimadura e purifica o grupo', () => {
  const L = luta(); usa(L, 'Seien: Hi no Koromo', { alvos: ['p'] }); assert.equal(M.temC(L.i, 'Queimado (Katon)'), false);
  soco(L); assert.ok(M.temC(L.i, 'Queimado (Katon)')); assert.equal(M.temC(L.j, 'Queimado (Katon)'), false);
  assert.equal(ganho('Seien: Sabaki no Hi', (i) => M.poeCond(i, 'Queimado (Katon)', 2)), 1.2);
  const G = luta(); for (const c of [G.p, G.a, G.i]) M.poeCond(c, 'Envenenado', 3); usa(G, 'Seien: Ōharae');
  assert.deepEqual([G.p, G.a, G.i].map((c) => M.temC(c, 'Envenenado')), [false, false, true]);
});
test('água sagrada: cura por turno e lava o apoio do inimigo', () => {
  const L = luta(); L.a.vida = 3000; usa(L, 'Seisui: Inochi no Izumi'); let v = L.a.vida; for (let k = 0; k < 3; k++) { ate(L, 'a'); assert.equal(L.a.vida - v, 200); v = L.a.vida; } ate(L, 'a'); assert.equal(L.a.vida, v);
  const P = luta(); P.p.vida = 3000; usa(P, 'Seisui: Inochi no Izumi', { alvos: ['p'] }); for (let k = 0; k < 5; k++) ate(P, 'p'); assert.equal(P.p.vida, 3600);
  const T = luta(); T.i.efeitos.push({ n: 'Muro', t: 2, reducao: 20 }, { n: 'Fraco', t: 2, dado: -1 }); usa(T, 'Seisui: Misogi no Taki'); assert.deepEqual([...T.i.efeitos].map((e) => e.n), ['Fraco']);
});
test('terra sagrada: protege todo aliado, ninguém do outro lado', () => {
  const L = luta(); usa(L, 'Seido: Shimenawa no Jin'); assert.deepEqual([L.p, L.a, L.i].map((c) => M.bonusEfeito(c, 'reducao')), [10, 10, 0]);
  const J = luta(); usa(J, 'Seido: Jizō no Migawari'); const v = J.p.vida; soco(J); assert.equal(J.p.vida, v);
});
test('fogo maligno: bate mais em quem tem medo, e a máscara assusta uma vez', () => {
  assert.equal(ganho('Akuen: Kyōfu Saguri', (i) => M.poeCond(i, 'Amedrontado', 2)), 1.15);
  const L = luta(); usa(L, 'Akuen: Oni no Men'); soco(L); assert.ok(M.temC(L.i, 'Amedrontado')); assert.equal(L.p.efeitos.some((e) => e.revida), false);
  assert.match(M.agir(L.A, { tipo: 'soco', autor: 'i', alvos: ['p'], dAtk: 12 }).erro, /Amedrontado/);
});
test('água maligna: o alvo passa a mirar no reflexo', () => {
  const L = luta(); usa(L, 'Akusui: Kagami no Dekishi'); assert.equal(L.i.miragem, 2); assert.ok(M.temC(L.i, 'Exposto'));
  let errou = 0; for (let k = 0; k < 300; k++) { const X = luta(); usa(X, 'Akusui: Nise Minamo'); const v = X.p.vida; soco(X); if (X.p.vida === v) { errou++; assert.match(reg(X), /cópia de Akusui: Nise Minamo/); } assert.equal(X.i.miragem, 0); }
  assert.ok(errou > 105 && errou < 195, 'errou ' + errou + ' de 300');
});
test('vento maligno: o sussurro abre a guarda e o corte aproveita', () => {
  const L = luta({ alvo: { res: 0 } }); usa(L, 'Akufū: Uragoe'); assert.ok(M.temC(L.i, 'Exposto'));
  assert.equal(ganho('Akufū: Kubikiri Kaze', (i) => M.poeCond(i, 'Exposto', 2)), 1.18); /* +20% soma com os +10% do vento */
});
test('terra maligna: a cova pega só o primeiro que chega perto, e golpe de longe passa', () => {
  const L = luta(); usa(L, 'Akudo: Haka no Kuchi'); ate(L, 'i');
  M.agir(L.A, { tipo: 'arma', distancia: true, autor: 'i', alvos: ['a'], dAtk: 12 }); assert.equal(M.temC(L.i, 'Preso'), false);
  M.agir(L.A, { tipo: 'soco', autor: 'i', alvos: ['a'], dAtk: 12 }); assert.ok(M.temC(L.i, 'Preso')); assert.equal(L.a.efeitos.length, 0);
  M.proximo(L.A); assert.ok(M.temC(L.i, 'Preso'), 'vale no próximo turno dele'); ate(L, 'i'); M.proximo(L.A); assert.equal(M.temC(L.i, 'Preso'), false);
  assert.equal(ganho('Akudo: Hakaba no Omomi', (i) => M.poeCond(i, 'Preso', 2)), 1.18);
});
test('fogo das trevas: queima o chakra sem ficar com ele, e a carne quando acaba', () => {
  const L = luta(), c = L.p.ck, custo = M.custoAcao(L.p, acaoDe({ n: 'Meien: Chakra Yaki', m: 'Avançado' }, L)); usa(L, 'Meien: Chakra Yaki');
  assert.equal(9000 - L.i.ck, 450); assert.equal(c - L.p.ck, custo);
  assert.equal(ganho('Meien: Kara no Ro', (i) => { i.ck = 4000; }), 1.2); assert.equal(ganho('Meien: Kara no Ro', (i) => { i.ck = 4500; }), 1);
});
test('água das trevas: suga por 3 turnos, enche o dono e para de encher se ele cai', () => {
  const L = luta(); usa(L, 'Meisui: Hiru no Shizuku'); assert.equal(L.i.ck, 9000); L.p.ck = 1000;
  for (let k = 1; k <= 4; k++) { ate(L, 'i'); assert.equal(9000 - L.i.ck, 180 * Math.min(3, k)); } assert.equal(L.p.ck, 1540);
  const D = luta(); usa(D, 'Meisui: Hiru no Shizuku'); D.p.ck = 1000; D.p.caido = true; ate(D, 'i'); assert.equal(D.p.ck, 1000); assert.equal(D.i.ck, 8820);
});
test('vento das trevas: sem fôlego o jutsu custa mais e o último suspiro pesa', () => {
  const L = luta(), g = { n: 'Gōkakyū', m: 'Intermediário' }, a = M.custo('jutsu', 'C', L.i, g.m, g.n); usa(L, 'Meifū: Iki Ubai'); assert.equal(M.custo('jutsu', 'C', L.i, g.m, g.n), Math.round(a * 1.25));
  assert.equal(ganho('Meifū: Saigo no Toiki', (i) => M.poeCond(i, 'Exausto', 2)), 1.18);
});
test('raio das trevas: contra-jutsu não funciona, esquiva funciona, e a prévia sabe', () => {
  for (const [tipo, foge] of [['negar', false], ['esquiva', true]]) {
    const L = luta(), extra = { dAtk: 5, def: { i: { tipo, d: 19 } } }, acao = acaoDe({ n: 'Meirai: Otonashi', m: 'Avançado' }, L, extra), pv = M.previa(L.A, L.p, acao, L.i), v = L.i.vida;
    usa(L, 'Meirai: Otonashi', extra); assert.equal(L.i.vida === v, foge, tipo); assert.equal(pv.fim.dano, v - L.i.vida); assert.equal(M.temC(L.i, 'Paralisado (Raiton)'), !foge);
  }
  const L = luta(); assert.equal(M.defesasDe(L.A, L.i, acaoDe({ n: 'Meirai: Otonashi' }, L), L.p).includes('negar'), false); assert.equal(M.defesasDe(L.A, L.i, acaoDe({ n: 'Raikyū' }, L), L.p).includes('negar'), true);
});
test('terra das trevas: engole o escudo que sobrou, e a boca fecha um turno depois', () => {
  const L = luta(); L.i.escudo = { v: 4000, t: 3 }; usa(L, 'Meido: Tategui'); assert.equal(L.i.escudo.v, 0); assert.equal(L.i.vida, 5000);
  const B = luta(); usa(B, 'Meido: Ōguchi', { alvos: ['i', 'j'] }); assert.equal(M.temC(B.i, 'Preso'), false); ate(B, 'i'); assert.equal(M.temC(B.i, 'Preso'), false); M.proximo(B.A); assert.ok(M.temC(B.i, 'Preso'));
});
test('gelo das trevas: congela no turno seguinte, e desfaz se o dono perder o chakra', () => {
  const L = luta(); usa(L, 'Meihyō: Shinzō Gōri'); ate(L, 'i'); M.proximo(L.A); assert.ok(M.temC(L.i, 'Preso')); ate(L, 'i'); assert.ok(M.temC(L.i, 'Preso')); M.proximo(L.A); assert.equal(M.temC(L.i, 'Preso'), false);
  const D = luta(); usa(D, 'Meihyō: Shinzō Gōri'); ate(D, 'i'); M.poeCond(D.p, 'Chakra bloqueado', 2); M.proximo(D.A); assert.equal(M.temC(D.i, 'Preso'), false); assert.match(reg(D), /se desfaz/);
  assert.equal(ganho('Meihyō: Kudakebana', (i) => M.poeCond(i, 'Preso', 2)), 1.25);
});
test('lava das trevas: queima 4 turnos e derrete a resistência do próximo golpe', () => {
  const L = luta(); usa(L, 'Meiyō: Kuroi Shizuku'); let n = 0; for (let k = 0; k < 6; k++) { const v = L.i.vida; ate(L, 'i'); if (L.i.vida === v - 150) n++; } assert.equal(n, 4);
  const bate = (faz) => { const T = luta({ alvo: { res: 200 } }); if (faz) { usa(T, 'Meiyō: Yoroi Tokashi'); T.p.seq = 0; } return dano(T, 'Gōkakyū'); }; assert.equal(bate(true) - bate(false), 40); /* 20% de 200 */
});
test('luz das trevas: quem levou bate menos', () => {
  const bate = (n) => { const L = luta({ alvo: { res: 0 } }); L.p.st.res = 0; if (n) usa(L, n); const v = L.p.vida; soco(L); return v - L.p.vida; };
  assert.equal(bate('Meikō: Nisshoku'), Math.round(bate() * .8)); assert.equal(bate('Meikō: Kageri'), Math.round(bate() * .9));
});
test('sombra das trevas: some, cega sem ferir, e a lâmina acha quem não enxerga', () => {
  const L = luta(); assert.equal(dano(L, 'Meiei: Kage no Naka'), 0); assert.ok(M.temC(L.i, 'Cego')); assert.ok(M.temC(L.p, 'Furtivo'));
  assert.equal(ganho('Meiei: Senaka no Ha', (i) => M.poeCond(i, 'Cego', 1)), 1.2);
});

test('estado novo sobrevive ao salvamento e texto estranho não vira código', () => {
  const lp = runInNewContext(readFileSync(new URL('../fonte/arena-limpa.js', import.meta.url), 'utf8') + ';limpaArena');
  const L = luta(); usa(L, 'Meisui: Hiru no Shizuku'); usa(L, 'Akudo: Otoshiana'); L.i.efeitos[0].ck = '2';
  const A = lp(JSON.parse(JSON.stringify(L.A))), i = A.comb.find((c) => c.id === 'i'), a = A.comb.find((c) => c.id === 'a');
  assert.equal(i.efeitos[0].ck, 2); assert.equal(i.efeitos[0].de, 'p'); assert.equal(a.efeitos[0].revida, 'Derrubado'); assert.equal(numeroRuim(A), '');
});

test('faixa por rank: média de dano, custo e parte com condição forte perto das técnicas antigas', () => {
  const antigas = JT.filter((j) => !S.JT_FICHA[j[1]]), linha = (L) => {
    const R = {}; for (const r of 'DCBAS') { const X = L.filter((j) => j[2] === r).map((j) => auditaJutsu(j)), D = X.filter((x) => x.dano > 0 && x.h.tipo === 'jutsu');
      R[r] = { n: X.length, dano: Math.round(D.reduce((s, x) => s + x.dano, 0) / (D.length || 1)), custo: Math.round(X.reduce((s, x) => s + x.custo, 0) / (X.length || 1)), forte: X.filter((x) => /Preso|Atordoado|Chakra bloqueado/.test(x.conds.join())).length / (X.length || 1) }; } return R; };
  const velho = linha(antigas), novo = linha(lote); if (process.env.VER) console.table(Object.fromEntries([...'DCBAS'].map((r) => [r, { antes: velho[r].n, danoAntes: velho[r].dano, custoAntes: velho[r].custo, novas: novo[r].n, dano: novo[r].dano, custo: novo[r].custo, forteAntes: velho[r].forte.toFixed(2), forte: novo[r].forte.toFixed(2) }])));
  for (const r of 'DCBAS') { const q = novo[r].dano / velho[r].dano; assert.ok(q > .75 && q < 1.12, `${r}: ${novo[r].dano} contra ${velho[r].dano}`); assert.ok(novo[r].forte <= velho[r].forte + .1, r + ' prende demais'); }
});
