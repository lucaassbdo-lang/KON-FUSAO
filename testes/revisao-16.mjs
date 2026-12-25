/* Regressões achadas na revisão final. */
import test from 'node:test'; import assert from 'node:assert/strict'; import { readFileSync } from 'node:fs';
import { S } from '../ferramentas/auditoria/base.mjs';
const le = (n) => readFileSync(new URL('../fonte/' + n, import.meta.url), 'utf8'), { M } = S;
test('chefe joga depois de cada lutador, e civil escoltado não dá turno a mais pra ele', () => {
  const A = M.novaArena('t'), mk = (id, lado, x = {}) => Object.assign(S.npc(id, 14, 'tai', lado), { id }, x);
  A.comb = [mk('p1', 'a'), mk('p2', 'a'), mk('civ', 'a', { civil: 1 }), mk('chefe', 'i', { chefe: true })]; M.iniciar(A);
  assert.deepEqual([...A.ordem], ['p1', 'chefe', 'p2', 'chefe', 'civ']);
  A.comb = A.comb.filter((c) => c.id === 'civ' || c.id === 'chefe'); M.iniciar(A); assert.deepEqual([...A.ordem], ['civ', 'chefe']);
});
test('aba Estilo: campo do mestre sem caixa na tela não derruba o cartão', () => {
  assert.match(le('extra.js'), /for\(const id of camposBingo\)if\(\$\('#'\+id\)\)/);
});
test('golpe com a arma de assinatura leva o nome dela no registro', () => {
  const A = M.novaArena('t'), a = S.npc('A', 30, 'ken', 'a'), d = S.npc('D', 30, 'tai', 'i'); a.id = 'a'; d.id = 'd'; a.st.equipamento = { tipo: 'arma', nome: 'Presa de Lua', propriedade: 'precisa' }; A.comb = [a, d]; M.iniciar(A);
  const r = M.agir(A, { autor: 'a', tipo: 'arma', alvos: ['d'], dAtk: 18, assinatura: true }); assert.ok(r.ok, r.erro); assert.ok(A.log.some((l) => /Arma \(Presa de Lua\)/.test(l.t || l)));
});
