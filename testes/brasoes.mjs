/* brasões de clã e símbolos de vila: cobertura e casos vazios (fonte/brasoes.js) */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const F = new URL('../fonte/', import.meta.url), le = (f) => fs.readFileSync(new URL(f, F), 'utf8');
const ajuda = le('brasoes.js').split('/* ---------- onde aparecem ---------- */')[0];
const pais = le('mapa-v2.js').match(/const PAIS_INFO=\{[\s\S]*?\n\};/)[0];
const c = vm.createContext({ esc: (s) => String(s).replace(/[&<>"]/g, (x) => `&#${x.charCodeAt()};`), semAcento: (t) => String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(), document: { getElementById: () => 1 } });
vm.runInContext(le('data.js') + le('brasoes-dados.js') + ajuda + pais + ';globalThis.X={CLAS,BRASOES,brasaoCla,simboloVila,bsVilaTraco,PAIS_INFO}', c);
const { CLAS, BRASOES, brasaoCla, simboloVila, bsVilaTraco, PAIS_INFO } = c.X;

test('os 17 clãs têm brasão e Sem clã não mostra nada', () => {
  for (const k of CLAS) assert.equal(!!brasaoCla(k.id), k.id !== 'semcla', k.id);
  assert.equal(CLAS.filter((k) => brasaoCla(k.id)).length, 17);
});
test('id estranho devolve vazio', () => {
  for (const x of [undefined, null, '', 0, {}, 'constructor', '__proto__', 'v-konoha', 'toString']) { assert.equal(brasaoCla(x), ''); assert.equal(simboloVila(x), ''); }
});
test('15 vilas; o mapa só fica sem símbolo onde a folha não tem', () => {
  assert.equal(Object.keys(BRASOES).filter((k) => k.startsWith('v-')).length, 15);
  const sem = Object.values(PAIS_INFO).filter((p) => !simboloVila(p.v)).map((p) => p.v);
  assert.deepEqual(Array.from(sem), ['Tanigakure', 'sem vila ninja']);
});
test('nome curto, nome inteiro e kanji levam ao mesmo símbolo', () => {
  for (const [a, b, k] of [['Konoha', 'Konohagakure', '木'], ['Suna', 'Sunagakure', '砂'], ['Kiri', 'Kirigakure', '霧'], ['Kumo', 'Kumogakure', '雲'], ['Iwa', 'Iwagakure', '岩']]) {
    assert.ok(simboloVila(a)); assert.equal(simboloVila(a), simboloVila(b)); assert.equal(simboloVila(a), simboloVila(k)); assert.ok(bsVilaTraco(a, 0, 0, 40, '#000').includes('<path'));
  }
});
test('traços limpos e leves', () => {
  for (const [k, L] of Object.entries(BRASOES)) for (const [cor, d] of L) { assert.match(cor, /^(t|p|#[0-9a-f]{6})$/, k); assert.match(d, /^M[-\d .Mclz|]+z$/, k); }
  assert.ok(Buffer.byteLength(le('brasoes-dados.js')) < 45000);
});
test('rótulo e classe são escapados', () => assert.ok(!brasaoCla('uchiha', '"><i>', '<b>').includes('<b>')));
