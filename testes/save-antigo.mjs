/* O save antigo de mentira precisa continuar abrindo, e limpar duas vezes tem que dar o mesmo que limpar uma. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { saveAntigo, lojaMemoria, como, CONTAS, localStorageDe } from './apoio/save-antigo.mjs';
import { numeraFicha, validaEquipamento } from '../netlify/lib/catalogo-inicial.mjs';
import { limpaArena } from '../netlify/lib/arena-limpa.mjs';
import { criar as criaDados } from '../netlify/functions/dados.mjs';
import { criar as criaArena } from '../netlify/functions/arena.mjs';
import { S } from '../ferramentas/auditoria/base.mjs';

const copia = (o) => JSON.parse(JSON.stringify(o));
const pede = (f, url, q, corpo) => f(new Request('http://mesa' + url, corpo ? { method: 'POST', headers: q ? como(q).headers : {}, body: JSON.stringify({ ...corpo, ...(q ? como(q).corpo : {}) }) } : { headers: q ? como(q).headers : {} })).then(async (r) => ({ status: r.status, ...(await r.json()) }));

test('save antigo é sempre igual e tem as cinco fichas, arena, Cofre, jornal e loja', () => {
  assert.deepEqual(saveAntigo(), saveAntigo());
  const s = saveAntigo();
  assert.deepEqual(s.local['konfusao.fichas'].map((f) => f.nome), ['Shiro', 'Kyomi', 'Kyoko', 'Luan', 'Tsubaki']);
  for (const k of ['arena', 'arquivos', 'jornal', 'loja']) assert.ok(s.local['konfusao.' + k], k);
  for (const v of Object.values(localStorageDe(s))) assert.doesNotThrow(() => JSON.parse(v));
});
test('ficha antiga calcula sem NaN e a limpeza pode rodar duas vezes', () => {
  for (const f of saveAntigo().local['konfusao.fichas']) {
    const uma = numeraFicha(copia(f)), duas = numeraFicha(copia(uma)); assert.deepEqual(duas, uma);
    const k = S.calc(uma); for (const c of ['vida', 'ck', 'soco', 'arma', 'jut', 'gen', 'res', 'acoes']) assert.ok(Number.isFinite(k[c]) && k[c] >= 0, f.nome + ' ' + c);
    if (f.equipamento) assert.equal(validaEquipamento(uma, uma.equipamento)?.nome, f.equipamento.nome);
    const L = S.lutadorDeFicha(uma, 'a'); assert.equal(L.nome, f.nome);
  }
});
test('arena antiga abre na mesma vez, e a limpeza pode rodar duas vezes', () => {
  const uma = limpaArena(saveAntigo().local['konfusao.arena']), duas = limpaArena(copia(uma));
  assert.deepEqual(duas, uma); assert.equal(uma.ordem[uma.vez], 'c-kyomi'); assert.equal(uma.comb.length, 5);
  assert.equal(uma.comb[1].cond[0].n, 'Sangrando'); assert.equal(uma.log[0].t, 'Começou a luta.');
  const r = S.M.agir(uma, { autor: 'c-kyomi', tipo: 'soco', alvos: ['c-band'], dAtk: 15 }); assert.ok(r.ok, r.erro);
});
test('servidor lê o save antigo e só entrega ao player o que é dele', async () => {
  const st = lojaMemoria(), dados = criaDados(() => st), arena = criaArena(() => st);
  const p = await pede(dados, '/api/dados?k=tudo', 'shiro'), m = await pede(dados, '/api/dados?k=tudo', 'mestre');
  assert.equal(m.fichas.length, 5); assert.equal(m.arquivos.itens.length, 7); assert.ok(m.arquivos.arcos);
  assert.ok(!p.fichas.some((f) => f.nome === 'Luan'), 'ficha da outra mesa'); assert.ok(!p.arquivos.arcos && !p.arquivos.xp);
  const t = JSON.stringify(p.arquivos); for (const x of ['sv-oculto', 'Texto de teste', 'Texto que o player não lê']) assert.ok(!t.includes(x), x);
  assert.deepEqual(p.jornal.edicoes.map((e) => e.num), [1]);
  const a = await pede(arena, '/api/arena', 'shiro'); assert.ok(!a.s.includes('Vulto na copa')); assert.ok(!a.s.includes('Foge com metade'));
});
/* Falha conhecida de antes da expansão: em dados.mjs, arquivosPublicos monta o item "só o nome" sem o campo mesa, e o filtro por mesa roda depois. */
test('item "só o nome" de outra mesa não chega ao player', async () => {
  const p = await pede(criaDados(() => lojaMemoria()), '/api/dados?k=arquivos', 'shiro');
  assert.ok(!p.v.itens.some((x) => x.id === 'sv-mis2'));
});
test('salvar a ficha antiga de volta não perde equipamento, parceiro nem técnica própria', async () => {
  const st = lojaMemoria(), dados = criaDados(() => st);
  for (const [q, id] of [['kyoko', 'fsv-kyoko'], ['luan', 'fsv-luan'], ['kyomi', 'fsv-kyomi']]) {
    const antes = st.le('dados:fichas').v.find((f) => f.id === id);
    for (let i = 0; i < 2; i++) { const f = st.le('dados:fichas').v.find((x) => x.id === id); const r = await pede(dados, '/api/dados', q, { k: 'fichas', fichas: [{ ...f, _base: f.em }] }); assert.equal(r.status, 200); assert.deepEqual(r.recusadas, []); }
    const depois = st.le('dados:fichas').v.find((f) => f.id === id);
    assert.deepEqual(depois.equipamento, antes.equipamento); assert.deepEqual(depois.parceiros, antes.parceiros); assert.deepEqual(depois.jutsus.map((x) => x.n), antes.jutsus.map((x) => x.n));
    assert.equal(depois.dono, CONTAS[q].id);
  }
});
