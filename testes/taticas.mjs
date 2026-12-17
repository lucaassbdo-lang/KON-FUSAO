import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
const ctx = { module: { exports: {} } };
vm.runInNewContext(readFileSync(new URL('../fonte/taticas.js', import.meta.url), 'utf8'), ctx);
const T = ctx.module.exports;
const mov = {}; vm.runInNewContext(readFileSync(new URL('../fonte/movimento.js', import.meta.url), 'utf8') + ';this.movLivre=movLivre', mov);
const A = () => ({ rodada: 1, mesa: { cel: 48, m: 1.5, pos: { a: { x: 100, y: 100 }, b: { x: 600, y: 100 }, c: { x: 140, y: 100 } },
  terreno: [{ k: 'cob', x: 600, y: 100, r: 60 }, { k: 'alto', x: 100, y: 100, r: 80 }] } });
const a = { id: 'a', nome: 'Kyomi', lado: 'a', time: 'Time 4' }, b = { id: 'b', nome: 'Zabuza', lado: 'i' }, c = { id: 'c', nome: 'Shiro', lado: 'a', time: 'Time 4' };
test('cobertura vale contra ataque de longe, não contra soco', () => {
  const n = []; assert.equal(T.def(A(), b, a, 'jutsu', {}, n), 2); assert.match(n.join(), /cobertura/);
  assert.equal(T.def(A(), b, a, 'soco', {}, []), 0);
  assert.equal(T.def(A(), b, a, 'arma', { distancia: true }, []), 2);
});
test('lugar alto dá +1 pra acertar quem está embaixo', () => {
  const n = []; assert.equal(T.atk(A(), a, b, 'soco', n), 1); assert.match(n.join(), /terreno alto/);
  assert.equal(T.atk(A(), a, c, 'soco', []), 0); /* os dois no alto */
});
test('combo: aliado que bate logo depois no mesmo alvo ganha bônus (+2 mesmo time)', () => {
  const L = A(); T.registra(L, a, { tipo: 'soco', alvos: ['b'] });
  const n = []; L.mesa.terreno = []; assert.equal(T.atk(L, c, b, 'jutsu', n), 2); assert.match(n.join(), /combo com Kyomi/);
  T.registra(L, b, { tipo: 'soco', alvos: ['a'] }); /* inimigo agiu: quebra */
  assert.equal(T.atk(L, c, b, 'jutsu', []), 0);
});
test('fadiga: 3º uso seguido do mesmo jutsu custa +25%, troca de jutsu zera', () => {
  const x = { id: 'x', lado: 'a' }, L = A();
  for (let i = 0; i < 2; i++) T.registra(L, x, { tipo: 'jutsu', nomeTec: 'Gōkakyū', alvos: ['b'] });
  assert.equal(T.fadiga(x, 'Gōkakyū'), 0.25);
  T.registra(L, x, { tipo: 'jutsu', nomeTec: 'Gōkakyū', alvos: ['b'] }); assert.equal(T.fadiga(x, 'Gōkakyū'), 0.5);
  T.registra(L, x, { tipo: 'jutsu', nomeTec: 'Chidori', alvos: ['b'] }); assert.equal(T.fadiga(x, 'Gōkakyū'), 0);
});
test('lesões: braço, costela, chakra instável e perna', () => {
  const f = { ...a, lesoes: ['Braço ferido', 'Costela trincada', 'Chakra instável', 'Perna ferida'], st: { agi: 40 } }, L = A(); L.mesa.terreno = [];
  assert.equal(T.atk(L, f, b, 'arma', []), -1);
  assert.equal(T.def(L, f, b, 'soco', {}, [], 'esquiva'), -1);
  assert.equal(T.instavel(f), 0.2);
  assert.equal(mov.movLivre(f), 4); assert.equal(mov.movLivre({ st: { agi: 40 } }), 9);
});
