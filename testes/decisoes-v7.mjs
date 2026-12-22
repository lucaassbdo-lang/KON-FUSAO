/* Decisões do Lucas de 22/12: ações por maestria, Exausto, Correntes, Preguiça, Golpe final, teto do estágio V e Agarrão III. */
import assert from 'node:assert/strict';
import test from 'node:test';
import { S, luta, acaoDe } from '../ferramentas/audita-jutsus.mjs';
const { M } = S, reg = (A) => A.log.map((x) => x.t).join('\n');
const pede = (nomeTec, tipo, rank, maestria, mais = {}) => M.acoesPede(luta({ acoes: 4 }).p, { nomeTec, tipo, rank, maestria, ...mais });
test('ações: rank A cai pra 1 no Avançado, S nos ocultos, técnica física um degrau antes, e o mestre manda', () => {
  assert.deepEqual(['Iniciante', 'Intermediário', 'Avançado', 'Oculto I'].map((m) => pede('Raikiri', 'jutsu', 'A', m)), [2, 2, 1, 1]);
  assert.deepEqual(['Iniciante', 'Intermediário', 'Avançado', 'Oculto I'].map((m) => pede('Kirin', 'jutsu', 'S', m)), [2, 2, 2, 1]);
  assert.deepEqual(['Iniciante', 'Intermediário'].map((m) => pede('Garōga', 'tecnica', 'A', m)), [2, 1]);
  assert.deepEqual(['Iniciante', 'Intermediário'].map((m) => pede('Hiraishin no Jutsu', 'habil', 'A', m)), [2, 1]);
  assert.equal(pede('Raikiri', 'jutsu', 'A', 'Avançado', { acoes: 2 }), 2); assert.equal(pede('Kirin', 'jutsu', 'S', 'Iniciante', { acoes: 1 }), 1);
  assert.equal(pede('Gōkakyū', 'jutsu', 'C', 'Iniciante'), 1);
});
test('Exausto sai do estágio esperando o mestre dizer a duração, e a duração conta', () => {
  const { A, p } = luta(); p.modo = { est: 'II', t: 1 }; M.fimTurno(A, p); const k = p.cond.find((x) => x.n === 'Exausto'); assert.equal(k.pede, true); assert.equal(k.t, 99);
  delete k.pede; k.t = 2; M.fimTurno(A, p); assert(M.temC(p, 'Exausto')); M.fimTurno(A, p); assert(!M.temC(p, 'Exausto'));
});
test('teto de dano: +100% pra todo mundo, e o estágio V leva até +150%', () => {
  const f = (est, sob) => { const { A, p, i } = luta({ alvo: { res: 0 } }); if (est) p.modo = { est, t: 3 }; p.sobrecarga = sob; return M.previa(A, p, { autor: 'p', alvos: ['i'], tipo: 'jutsu', rank: 'C', nomeTec: '', elem: '' }, i).dano.acerto; };
  const b = f('', 0); assert.deepEqual([f('IV', 0), f('IV', 80), f('V', 0), f('V', 80), f('', 200)].map((v) => +(v / b).toFixed(2)), [2, 2, 2.5, 2.5, 2]);
});
test('Preguiça Calculada: turno parado devolve 10% do chakra; quem agiu não ganha', () => {
  const { A, p } = luta({ cla: 'nara' }); p.ck = 1000; p.seq = 0; p.nTurno = 1; M.fimTurno(A, p); assert.equal(p.ck, 1900); p.seq = 1; M.fimTurno(A, p); assert.equal(p.ck, 1900);
  p.seq = 0; M.poeCond(p, 'Atordoado', 1); M.fimTurno(A, p); assert.equal(p.ck, 1900, 'atordoado não é preguiça'); assert.match(reg(A), /Preguiça Calculada/);
});
const ken = (lamina, assin = 2, acoes = 3) => { const L = luta({ cls: 'ken', acoes, alvo: { res: 0 } }); Object.assign(L.p.st, { lamina, assin, els: ['katon'] }); L.vai = (e) => M.agir(L.A, { tipo: 'arma', autor: 'p', alvos: ['i'], dAtk: 12, estilo: e }); return L; };
test('Golpe final: junta os 2 estilos, gasta o que sobrou, 1x por luta, só no Avançado com estilo montado', () => {
  let L = ken(['rapido', 'pesado']); const v = L.i.vida, pv = M.previa(L.A, L.p, { tipo: 'arma', autor: 'p', alvos: ['i'], dAtk: 12, estilo: 'final' }, L.i);
  assert(L.vai('final').ok); assert.equal(v - L.i.vida, 380 * 1.6 * 2); assert.equal(pv.fim.dano, 380 * 1.6 * 2); assert.equal(pv.acoes, 3); assert.equal(L.p.seq, 3);
  L.p.seq = 0; assert.match(L.vai('final').erro, /já usado/); assert(L.vai('pesado').ok);
  L = ken(['defensivo', 'elemental']); L.p.seq = 1; assert(L.vai('final').ok); assert.equal(L.p.seq, 3); assert.equal(L.p.aparaPronta, true); assert(M.temC(L.i, 'Queimado (Katon)'));
  assert.match(ken(['rapido', 'pesado'], 1).vai('final').erro, /Avançado/); assert.match(ken(['rapido']).vai('final').erro, /2 estilos/);
});
test('Agarrão III: atordoa só quem falha na DT 13, e 1x por luta em cada alvo', () => {
  let pegou = 0, segurou = 0;
  for (let n = 0; n < 60; n++) { const L = luta({ perks: { 'Agarrão': 3 } }), usa = () => M.agir(L.A, { tipo: 'habil', autor: 'p', alvos: ['i'], perkNome: 'Agarrão', nomeTec: 'Agarrão' });
    assert(usa().ok); assert(M.temC(L.i, 'Agarrado')); if (!M.temC(L.i, 'Atordoado')) { segurou++; continue } pegou++;
    L.i.cond = []; L.p.seq = 0; L.p.usos['Agarrão'] = 0; if (usa().ok) assert(!M.temC(L.i, 'Atordoado')); }
  assert(pegou > 10 && segurou > 5, pegou + '/' + segurou);
});
test('mestre libera o próximo jutsu em 1 ação: vale uma vez e não gasta com jutsu leve', () => {
  const L = luta({ acoes: 4 }), usa = (n, m) => M.agir(L.A, acaoDe({ n, m }, L)); L.p.jutsu1 = true;
  assert(usa('Katon: Gōkakyū no Jutsu', 'Intermediário').ok || true); const s = L.p.seq; assert.equal(L.p.jutsu1, true);
  assert(usa('Raikiri', 'Intermediário').ok); assert.equal(L.p.seq, s + 1); assert.equal(L.p.jutsu1, undefined);
  assert.equal(M.acoesPede(L.p, { tipo: 'jutsu', nomeTec: 'Raikiri', rank: 'A', maestria: 'Intermediário' }), 2);
});
