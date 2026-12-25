import assert from 'node:assert/strict';
import test from 'node:test';
import { S, luta, acaoDe, auditaTudo, numeroRuim } from '../ferramentas/audita-jutsus.mjs';
/* Todos os jutsus na arena: o texto que o jogador lê, a prévia e o golpe de verdade são a mesma conta. */
const { M, JT } = S;
let semente = 11;
const rnd = () => { semente = (semente + 0x6D2B79F5) | 0; let t = Math.imul(semente ^ semente >>> 15, 1 | semente); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const pega = (L) => L[Math.floor(rnd() * L.length)];
const usa = (L, j, extra) => M.agir(L.A, acaoDe(j, L, extra));
const registro = (A) => A.log.map((x) => x.t).join('\n');

test('texto de cada jutsu = o que o motor faz (177 jutsus em 4 maestrias)', () => {
  const { linhas, fora } = auditaTudo();
  assert.ok(linhas.length >= 177);
  assert.deepEqual(fora, []);
});

test('prévia, custo e golpe iguais em qualquer situação (jutsu × perk × classe × clã × clima × defesa × condição)', () => {
  const erros = [], CLS = S.CLS.map((c) => c.id), CLAS = S.CLAS.map((c) => c.id), CONDS = ['Encharcado (Suiton)', 'Exposto', 'Preso', 'Guarda quebrada', 'Sangrando', 'Lido', 'Bisturi', 'Exausto', 'Tenketsu fechados'];
  let feitos = 0, comDano = 0; const recusas = {};
  const golpes = [...JT.map((j) => ({ n: j[1] })), ...['soco', 'arma', 'tecnica', 'jutsu', 'genjutsu'].flatMap((tipo) => Array(12).fill({ livre: tipo }))];
  for (let n = 0; n < 6000; n++) {
    const perks = {}; for (let k = 0; k < 4; k++) perks[pega(S.PERKS)] = 1 + Math.floor(rnd() * 3);
    const pAlvo = {}; for (let k = 0; k < 3; k++) pAlvo[pega(S.PERKS)] = 1 + Math.floor(rnd() * 3);
    const L = luta({ perks, cls: pega(CLS), cla: pega(CLAS), nivel: pega([8, 20, 40, 70]), ctrl: pega([null, { ramo: 'refino', m: pega([0, 1, 2]) }, { ramo: 'total', m: pega([0, 1, 2]) }]),
      clima: pega([{}, { t: 'chuva' }, { t: 'nevoa', h: 'noite' }, { t: 'tempestade' }, { t: 'neve' }]), alvo: { perks: pAlvo, cls: pega(CLS), cla: pega(CLAS), res: pega([0, 80, 400]) } });
    const { A, p, i } = L;
    p.st.assin = Math.floor(rnd() * 3); i.st.assin = Math.floor(rnd() * 3); p.impeto = Math.floor(rnd() * 6);
    p.vida = pega([5000, 3000, 900]); p.vidaPerdidaInimigos = 5000 - p.vida; i.vida = pega([5000, 1100, 400]); i.escudo = pega([{ v: 0, t: 0 }, { v: 150, t: 2 }, { v: 3000, t: 2 }]);
    if (rnd() < .3) p.modo = { est: pega(['I', 'II', 'III', 'IV', 'V']), t: 3 };
    if (rnd() < .2) p.supremo = 2; if (rnd() < .2) p.sobrecarga = 50; if (rnd() < .2) p.aj = { dano: 25, atk: 1 }; if (rnd() < .2) i.aj = { reduz: 30, def: 2 };
    if (rnd() < .2) p.fadiga = { n: 'Gōkakyū', k: 4 }; if (rnd() < .2) p.lesoes = ['Chakra instável', 'Braço ferido'];
    if (rnd() < .2) i.efeitos.push({ n: 'x', t: 2, reducao: 20 }); if (rnd() < .2) p.efeitos.push({ n: 'y', t: 2, danoFisico: 20, dado: 1 });
    if (rnd() < .2) p.oculto = true;
    for (let k = 0; k < 2; k++) M.poeCond(pega([i, p]), pega(CONDS), 2, { p: 3 });
    if (M.temC(p, 'Chakra bloqueado')) continue;
    const g = pega(golpes), maestria = pega(['Iniciante', 'Intermediário', 'Avançado']);
    const acao = g.n ? acaoDe({ n: g.n, m: maestria }, L) : { tipo: g.livre, rank: pega(['D', 'C', 'B', 'A', 'S']), elem: g.livre === 'jutsu' ? pega(['', 'katon', 'raiton', 'suiton', 'doton', 'fuuton']) : '', maestria, nomeTec: '', distancia: g.livre === 'arma' && rnd() < .5, autor: 'p', alvos: ['i'] };
    if (!['soco', 'arma', 'tecnica', 'jutsu', 'genjutsu'].includes(acao.tipo) || acao.nomeTec === 'Hijutsu: Mushidama') continue;
    acao.alvos = pega([['i'], ['i'], ['i', 'j'], ['j', 'i', 'k']]); acao.dAtk = 1 + Math.floor(rnd() * 20); acao.extra = pega([0, 0, 2, -2]);
    acao.def = { i: { tipo: pega(['nenhuma', 'esquiva', 'bloqueio', 'kawarimi', 'negar', 'aparar']), d: 1 + Math.floor(rnd() * 20), extra: pega([0, 1]) } };
    A.katonUsado = true;
    const quem = i, pv = M.previa(A, p, acao, i), antes = quem.vida + quem.escudo.v, esc0 = quem.escudo.v, ck = p.ck, vp = p.vida, meio = p.st.cls === 'tai' && acao.alvos[0] !== 'i'; /* Ímpeto sobe entre um alvo e outro */
    const r = M.agir(A, acao), ctx = `${acao.nomeTec || acao.tipo} ${acao.rank} ${maestria} d${acao.dAtk} ${JSON.stringify(acao.def.i)} ${JSON.stringify(perks)} alvo ${JSON.stringify(pAlvo)} ${p.st.cls}/${p.st.cla}`;
    if (!r.ok) { const e = r.erro.replace(/\d+/g, 'n').slice(0, 40); recusas[e] = (recusas[e] || 0) + 1; continue; }
    feitos++;
    const ruim = numeroRuim(A); if (ruim) erros.push(ctx + ': ' + ruim);
    /* quem bate também leva reflexo e contra-ataque: compara só o lado do alvo, sem o que vai além da vida */
    const engoliu = M.efeitoJutsu(acao).engole === 'escudo' && !quem.escudo.v ? Math.max(0, esc0 - pv.fim.dano) : 0; /* escudo que some depois do golpe não é dano */
    const tirou = antes - quem.vida - quem.escudo.v - engoliu, espera = Math.min(antes, pv.fim.dano);
    const sorte = /Sorte do Diabo: .*o golpe erra|acerta uma cópia/.test(r.linhas.join(' ')); /* sorteio de perk, não é conta */
    if (!meio && !sorte && Math.abs(tirou - espera) > 1) erros.push(`${ctx}: prévia ${espera} (${pv.fim.res}), tirou ${tirou}`);
    if (espera > 0) comDano++;
    if (!M.efeitoJutsu(acao).drena && !S.JT_DRENA[acao.nomeTec] && p.st.cla !== 'hoshigaki' && ck >= pv.custo && ck - p.ck !== pv.custo) erros.push(`${ctx}: custo ${pv.custo}, gastou ${ck - p.ck}`);
    if (p.vida > vp) erros.push(ctx + ': atacar curou');
  }
  if (process.env.VER) console.log({ feitos, comDano, recusas });
  assert.ok(comDano > 1500, 'poucos golpes comparados: ' + comDano);
  assert.deepEqual(erros.slice(0, 12), []);
});

test('rank A e S pedem 2 ações; Rasengan Avançado sai com 1; quem só tem 1 gasta o turno', () => {
  let L = luta({ acoes: 2 }); assert(usa(L, { n: 'Raikiri' }).ok); assert.equal(L.p.seq, 2);
  L = luta({ acoes: 2 }); assert(usa(L, { n: 'Raikyū' }).ok); assert.match(usa(L, { n: 'Raikiri' }).erro, /pede 2 ações/);
  L = luta({ acoes: 2 }); usa(L, { n: 'Rasengan', m: 'Avançado' }); assert.equal(L.p.seq, 1);
  L = luta({ acoes: 1 }); const r = usa(L, { n: 'Shinkū Taigyoku' }); assert(r.ok && r.fimTurno);
});

test('Kage Bunshin põe clones que agem no turno do dono, batem 30% e somem com um acerto', () => {
  for (const [m, n] of [['Iniciante', 1], ['Intermediário', 2], ['Avançado', 4]]) {
    const L = luta(), ck = L.p.ck; assert(usa(L, { n: 'Kage Bunshin', m }).ok);
    const cl = L.A.comb.filter((c) => c.parceiro === 'clone'); assert.equal(cl.length, n);
    assert.equal(ck - L.p.ck, M.custo('jutsu', 'B', L.p, m, 'Kage Bunshin') + 100 * (n - 1));
    const v = L.i.vida; assert(M.agir(L.A, { tipo: 'soco', autor: cl[0].id, alvos: ['i'], dAtk: 12 }).ok);
    assert.equal(v - L.i.vida, 120 - 60); assert.equal(M.agir(L.A, { tipo: 'soco', autor: cl[0].id, alvos: ['i'], dAtk: 12 }).ok, false);
    M.descontaDano(cl[0], 50, L.i); M.zerou(L.A, cl[0], () => {}); assert.equal(L.A.comb.filter((c) => c.parceiro === 'clone').length, n - 1);
  }
  const L = luta(); assert(usa(L, { n: 'Tajū Kage Bunshin', m: 'Avançado' }).ok);
  assert.equal(L.A.comb.filter((c) => c.parceiro === 'clone').length, 8); assert.equal(L.p.ck, 4500);
  usa(luta(), { n: 'Kage Bunshin' });
});

test('clones que recebem golpe: Moku e Mushi seguram 1 acerto, Bunshin engana metade, Byakugan não cai', () => {
  const ataca = (L, extra = {}) => { while (M.daVez(L.A)?.id !== 'i') M.proximo(L.A); L.i.seq = 0; return M.agir(L.A, { tipo: 'soco', autor: 'i', alvos: ['p'], dAtk: 12, ...extra }); };
  for (const n of ['Moku Bunshin', 'Mizu Bunshin', 'Mushi Bunshin']) {
    const L = luta({ cla: 'aburame' }); usa(L, { n }); const v = L.p.vida; ataca(L); assert.equal(L.p.vida, v, n); assert.equal(M.temC(L.i, 'Marcado'), n === 'Mushi Bunshin'); ataca(L); assert(L.p.vida < v, n);
  }
  const L = luta(); usa(L, { n: 'Mushi Bunshin' }); for (let k = 0; k < 3; k++) M.fimTurno(L.A, L.p); assert.equal(M.clonesDe(L.p).length, 0);
  let pegou = 0; for (let k = 0; k < 400; k++) { const X = luta(); usa(X, { n: 'Bunshin' }); const v = X.p.vida; ataca(X); if (X.p.vida === v) pegou++; assert.equal(M.clonesDe(X.p).length, 0); }
  assert(pegou > 150 && pegou < 250, 'Bunshin enganou ' + pegou + ' de 400');
  for (let k = 0; k < 30; k++) { const X = luta(); usa(X, { n: 'Bunshin' }); X.i.olho = { id: 'byakugan', nome: 'Byakugan', antiOculto: true }; const v = X.p.vida; ataca(X); assert(X.p.vida < v); }
});

test('Kirin precisa de tempestade ou de um Katon antes, e só Kawarimi defende', () => {
  const L = luta({ acoes: 5 }); assert.match(usa(L, { n: 'Kirin' }).erro, /tempestade/); assert(usa(L, { n: 'Gōkakyū' }).ok);
  assert(usa(L, { n: 'Kirin' }, { def: { i: { tipo: 'esquiva', d: 20 } } }).ok); assert.match(registro(L.A), /só Kawarimi defende/);
  assert(usa(luta({ clima: { t: 'tempestade' } }), { n: 'Kirin' }).ok);
});

test('projéteis: Hōsenka é 1 por alvo e no máximo 3; Shinkūgyoku divide os 3 tiros', () => {
  let L = luta(); usa(L, { n: 'Hōsenka' }, { alvos: ['i', 'j', 'k'] }); assert.deepEqual([L.i, L.j, L.k].map((c) => 5000 - c.vida), [220, 220, 220]);
  L.A.comb.push(M.lutador({ id: 'z', nome: 'Z', lado: 'i', st: { ...L.i.st } })); L.p.seq = 0;
  assert.match(usa(L, { n: 'Hōsenka' }, { alvos: ['i', 'j', 'k', 'z'] }).erro, /até 3 alvos/);
  L = luta(); usa(L, { n: 'Shinkūgyoku' }, { alvos: ['i', 'j'] }); assert.deepEqual([L.i, L.j].map((c) => 5000 - c.vida), [500, 250]);
});

test('preço em vida, Jubaku crítico, Kirigakure sem dano, Kasumi Jūsha, Shinranshin e Byakugō', () => {
  let L = luta(); L.p.vida = 500; const ck = L.p.ck; assert.match(usa(L, { n: 'Omote Renge' }).erro, /Vida insuficiente/); assert.equal(L.p.ck, ck);
  L = luta(); usa(L, { n: 'Kirigakure' }); assert.equal(L.i.vida, 5000); assert(M.temC(L.p, 'Furtivo'));
  let falha = 0; for (let k = 0; k < 200; k++) { const X = luta({}); usa(X, { n: 'Shinranshin no Jutsu' }); if (X.i.perdeAcao) falha++; } assert(falha > 90 && falha < 150);
  L = luta(); usa(L, { n: 'Kasumi Jūsha' }); assert.equal(L.i.miragem, 2);
  L = luta({ cla: 'haruno' }); usa(L, { n: 'Byakugō no Jutsu' }); L.p.vida = 1000; M.comecaTurno(L.A, L.p); assert.equal(L.p.vida, 1500);
  M.descontaDano(L.p, 9999, L.i); M.zerou(L.A, L.p, () => {}); assert.equal(L.p.vida, 1); assert.equal(L.p.caido, false);
  M.descontaDano(L.p, 9999, L.i); M.zerou(L.A, L.p, () => {}); assert.equal(L.p.caido, true);
});

test('controle dá chance de escapar e Chakra bloqueado vale pra todo jutsu', () => {
  let L = luta({ cla: 'nara' }); assert(usa(L, { n: 'Kagemane no Jutsu' }, { dAtk: 5, def: { i: { tipo: 'esquiva', d: 19 } } }).ok); assert(!M.temC(L.i, 'Preso'));
  L = luta({ cla: 'nara' }); usa(L, { n: 'Kagemane no Jutsu' }, { dAtk: 15, def: { i: { tipo: 'esquiva', d: 2 } } }); assert(M.temC(L.i, 'Preso'));
  L = luta(); M.poeCond(L.p, 'Chakra bloqueado', 2); for (const n of ['Kai', 'Henge', 'Doryūheki']) assert.match(usa(L, { n }).erro, /Chakra bloqueado/);
});

test('técnica própria do mestre em qualquer formato não quebra', () => {
  for (const tipo of ['jutsu', 'genjutsu', 'tecnica', 'soco', 'arma', 'cura', 'escudo', 'habil', undefined]) for (const r of ['D', 'C', 'B', 'A', 'S', undefined]) for (const elem of ['', 'katon', undefined]) for (const n of ['Técnica <b>x</b>', 'constructor', '__proto__', '']) {
    const L = luta(), h = S.preset({ n, r, tipo, elem, ign: '.5', conds: ['Preso'], e: 'efeito' }), alvo = ['cura', 'escudo'].includes(h.tipo) ? 'a' : 'i';
    if (h.tipo === 'cura') L.a.vida = 2000;
    const x = M.agir(L.A, { ...h, autor: 'p', alvos: [alvo], dAtk: 12, custo: 40 }); assert(x.ok, `${n} ${tipo}: ${x.erro}`); assert.equal(numeroRuim(L.A), '');
  }
});

/* ---------- calculadora ---------- */
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
const fonteCalc = readFileSync(new URL('../fonte/calc.js', import.meta.url), 'utf8');
const conta = runInNewContext(/function kcConta[\s\S]*?\n\}\n/.exec(fonteCalc)[0] + ';kcConta');
test('calculadora lê a conta do jeito brasileiro, com vírgula solta e campo pela metade', () => {
  const V = [['soco', '', 400], ['jut', '', 600], ['rb', '', 1.2]];
  for (const [t, v] of [['45k − 12.500', 32500], ['jut × rb', 720], ['soco + 10%', 440], [',5 * 10', 5], ['jut × rb + ,5', 720.5], ['12, + 3', 15], ['1.000,5', 1000.5], ['2kk', 2e6], ['2x3', 6], ['-5 + 8', 3], ['(2+3)(4)', 20], ['', null]]) assert.equal(conta(t, V), v, t);
  for (const t of ['5/0', '2 +', 'nada', '(3']) assert.throws(() => { try { conta(t, V); } catch (e) { throw new Error(String(e)); } }, undefined, t);
});
test('conta do motor aberta fecha: custo da ação = o que sai do chakra em todo jutsu', () => {
  for (let n = 0; n < 1500; n++) {
    const L = luta({ perks: { [pega(S.PERKS)]: 1 + Math.floor(rnd() * 3), 'Controle Refinado': Math.floor(rnd() * 4) }, cls: pega(S.CLS.map((c) => c.id)), cla: pega(S.CLAS.map((c) => c.id)), ctrl: pega([null, { ramo: 'refino', m: 2 }, { ramo: 'total', m: 1 }]) });
    const j = pega(JT)[1]; if (j === 'Hijutsu: Mushidama' || S.JT_EFEITOS[j]?.drena || S.JT_DRENA[j] || /^Rasen/.test(j)) continue;
    L.p.fadiga = { n: j, k: pega([1, 3, 5]) }; L.p.lesoes = pega([[], ['Chakra instável']]); L.A.katonUsado = true; L.a.ck = 0;
    if (L.p.st.cla === 'hoshigaki') continue;
    const m = pega(['Iniciante', 'Intermediário', 'Avançado']), acao = acaoDe({ n: j, m }, L), c = M.custoAcao(L.p, acao), ck = L.p.ck, r = M.agir(L.A, acao);
    if (!r.ok) continue;
    assert.equal(ck - L.p.ck, c, `${j} ${m}`);
  }
});
test('Batalha da ficha e simulador = arena, em todo jutsu e golpe (perk, classe, crítico, bloqueio, modo, resistência, escudo)', () => {
  const erros = []; let n = 0; const alea = () => Math.random();
  const um = (L) => L[Math.floor(alea() * L.length)];
  for (let k = 0; k < 4000; k++) {
    const perks = {}; for (let q = 0; q < 4; q++) perks[um(S.PERKS)] = 1 + Math.floor(alea() * 3);
    const res = um([0, 80, 400]), L = luta({ perks, cls: um(S.CLS.map((c) => c.id)), cla: um(S.CLAS.map((c) => c.id)), alvo: { res, cha: res }, ctrl: um([null, { ramo: 'total', m: 2 }]) }), { A, p, i } = L;
    p.st.assin = Math.floor(alea() * 3); p.impeto = Math.floor(alea() * 5); A.katonUsado = true; if (alea() < .3) p.modo = { est: um(['I', 'III', 'V']), t: 3 };
    if (alea() < .2) p.sobrecarga = 50; if (alea() < .2) p.supremo = 2;
    const escudo = um([0, 0, 200]); i.escudo = { v: escudo, t: 2 }; const pct = um([100, 60, 15]); i.vida = i.st.vidaMax * pct / 100;
    const j = um(JT)[1], acao = alea() < .7 ? acaoDe({ n: j, m: um(['Iniciante', 'Avançado']) }, L) : { tipo: um(['soco', 'arma', 'tecnica', 'jutsu', 'genjutsu']), rank: um(['D', 'B', 'S']), nomeTec: '', autor: 'p', alvos: ['i'], distancia: alea() < .3 };
    if (!['soco', 'arma', 'tecnica', 'jutsu', 'genjutsu'].includes(acao.tipo) || acao.nomeTec === 'Hijutsu: Mushidama') continue;
    if (acao.tipo !== 'arma') acao.distancia = false;
    const crit = alea() < .3, defendendo = alea() < .3 && !M.efeitoJutsu(acao).soKawarimi;
    acao.dAtk = crit ? 20 : 12; if (defendendo) acao.def = { i: { tipo: 'bloqueio', d: 2 } };
    const g = M.golpeSolto(p, acao, { res, pct, defendendo, crit }), antes = i.vida + escudo, r = M.agir(A, acao); if (!r.ok) continue; n++;
    const tirou = antes - i.vida - i.escudo.v, quer = Math.min(antes, g.total);
    if (Math.abs(tirou - quer) > 1) erros.push(`${acao.nomeTec || acao.tipo} ${acao.rank} ${crit ? 'crit' : ''} ${defendendo ? 'bloq' : ''} ${p.st.cls}/${p.st.cla} ${JSON.stringify(perks)}: ficha ${quer}, arena ${tirou}`);
  }
  assert.ok(n > 1500, 'poucos: ' + n); assert.deepEqual(erros.slice(0, 10), []);
  /* preço em vida recusa sem gastar nada */
  for (const nome of ['Ura Renge', 'Asa Kujaku']) { const L = luta(); L.p.vida = 900; assert.match(usa(L, { n: nome }).erro, /Vida insuficiente/); assert.equal(L.p.ck, 9000); }
});
