/* Aparência: contexto, forma ativa, volta, recarga, arte ausente, e o que o player recebe do servidor. Nomes e imagens de mentira. */
import { test } from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
import { limpaArena } from '../netlify/lib/arena-limpa.mjs'; import { mascaraArena } from '../netlify/lib/arena-mascara.mjs';
import { fichaPublica, numeraFicha } from '../netlify/lib/catalogo-inicial.mjs';
import { criar as criarDados } from '../netlify/functions/dados.mjs'; import { criar as criarArena } from '../netlify/functions/arena.mjs';
import { saveAntigo, lojaMemoria, como, CONTAS } from './apoio/save-antigo.mjs';
const le = (f) => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const novo = () => new Function(`${le('fonte/retratos-dados.js')};${le('fonte/aparencia-regras.js')};return {RETRATOS,APAR_RUIM,aparImg,aparAcerta,aparLigado,aparId}`)();
const copia = (x) => JSON.parse(JSON.stringify(x));
const U = (c) => '/api/img/' + c.repeat(32) + '.webp', N = U('a'), OLHO = U('b'), SELO = U('c'), POSE = U('d'), FORMA = U('e');
const lut = (o = {}) => ({ id: 'c1', nome: 'Aki', lado: 'a', st: { vidaMax: 100, ckMax: 100 }, vida: 100, ck: 100, ret: N, ...o });
const fonte = (o = {}) => ({ base: N, arena: N, tem: true, modos: { o1: { n: 'Olho', quando: 'olho', img: OLHO }, s1: { n: 'Nome Secreto', quando: 'marca', img: SELO }, f1: { n: 'Manto', quando: '', img: FORMA } }, ...o });

test('ficha sem apar: vale o retrato de hoje em todo contexto, e a luta não ganha campo novo', () => {
  const A = novo(), f = { id: 'x', ret: N };
  for (const k of ['base', 'arena', 'dialogo', 'ficha', 'menu', 'jornal']) assert.equal(A.aparImg(f, k), N);
  assert.equal(A.aparImg({ id: 'x', ret: '' }, 'ficha'), '');
  const c = lut(); assert.equal(A.aparAcerta(c, { base: N, arena: N, modos: {}, tem: false }), false); assert.ok(!('apar' in c)); assert.equal(c.ret, N);
});
test('banco só entra quando ninguém pôs imagem, pela ficha, pelo Cofre e pelo menu', () => {
  const A = novo(), id = Object.keys(A.RETRATOS).find((k) => A.RETRATOS[k].arena), R = A.RETRATOS[id];
  assert.equal(A.aparImg({ id, ret: '' }, 'arena'), R.arena); assert.equal(A.aparImg({ id, ret: '' }, 'menu'), R.base);
  assert.equal(A.aparImg({ id: 'sem-z', img: '', ficha: { id, ret: '' } }, 'ficha'), R.base);
  assert.equal(A.aparImg({ id, ret: N }, 'arena'), N, 'a do Lucas não é trocada nem na arena');
});
test('contexto e aparência escolhida', () => {
  const A = novo(), f = { id: 'x', ret: N, apar: { arena: POSE, modos: { m: { img: OLHO, arena: SELO } }, usa: 'm' } };
  assert.equal(A.aparImg(f, 'arena', ''), POSE); assert.equal(A.aparImg(f, 'menu', ''), N);
  assert.equal(A.aparImg(f, 'menu'), OLHO); assert.equal(A.aparImg(f, 'arena'), SELO);
});
test('liga, empilha e volta na ordem certa', () => {
  const A = novo(), c = lut();
  A.aparAcerta(c, fonte()); assert.equal(c.ret, N);
  c.olho = { id: 'z' }; A.aparAcerta(c, fonte()); assert.equal(c.ret, OLHO);
  c.estigma = { t: 2 }; A.aparAcerta(c, fonte()); assert.equal(c.ret, SELO);
  c.forma = { id: 'f1', n: 'Manto', t: 0 }; A.aparAcerta(c, fonte()); assert.equal(c.ret, FORMA);
  delete c.forma; A.aparAcerta(c, fonte()); assert.equal(c.ret, SELO);
  c.estigma.t = 0; A.aparAcerta(c, fonte()); assert.equal(c.ret, OLHO);
  c.olho = null; A.aparAcerta(c, fonte()); assert.equal(c.ret, N);
  c.olho = { id: 'z' }; c.forma = { id: 'normal' }; A.aparAcerta(c, fonte()); assert.equal(c.ret, N);
});
test('estágio sem arte usa a do estágio de baixo; bijū vem antes', () => {
  const A = novo(), c = lut({ modo: { est: 'III', t: 3 } }), m = { a: { quando: 'alem:II', img: OLHO }, b: { quando: 'bijuu', img: SELO } };
  A.aparAcerta(c, fonte({ modos: m })); assert.equal(c.ret, OLHO);
  c.st.bijuu = { id: 'q' }; A.aparAcerta(c, fonte({ modos: m })); assert.equal(c.ret, SELO);
});
test('recarga no meio da forma: limpa, relê sem a ficha e ainda sabe voltar', () => {
  const A = novo(), c = lut({ olho: { id: 'z', nome: 'Olho' } }); A.aparAcerta(c, fonte());
  const L = limpaArena(copia({ id: 'a1', comb: [c], ordem: ['c1'] })), d = L.comb[0]; assert.equal(d.ret, OLHO, '/api/img sobrevive à limpeza');
  const B = novo(); B.aparAcerta(d, null); assert.equal(d.ret, OLHO);
  B.aparAcerta(d, fonte()); B.aparAcerta(d, fonte()); assert.equal(d.ret, OLHO);
  d.olho = null; B.aparAcerta(d, null); assert.equal(d.ret, N);
});
test('imagem embutida não é copiada pra dentro da luta e ainda volta', () => {
  const A = novo(), D = 'data:image/webp;base64,' + 'A'.repeat(5000), c = lut({ olho: { id: 'z' } }), F = fonte({ modos: { o1: { n: '', quando: 'olho', img: D } } });
  A.aparAcerta(c, F); assert.equal(c.ret, D); assert.ok(JSON.stringify(c.apar).length < 600);
  A.aparAcerta(c, null); assert.equal(c.ret, D); c.olho = null; A.aparAcerta(c, null); assert.equal(c.ret, N);
});
test('arte que não abre cai pra aparência anterior', () => {
  const A = novo(), c = lut({ olho: { id: 'z' }, estigma: { t: 1 } }); A.aparAcerta(c, fonte()); assert.equal(c.ret, SELO);
  A.APAR_RUIM.add(SELO); A.aparAcerta(c, fonte()); assert.equal(c.ret, OLHO);
  A.APAR_RUIM.add(OLHO); A.aparAcerta(c, fonte()); assert.equal(c.ret, N);
});
test('foto trocada na mão durante a forma vira a aparência de volta', () => {
  const A = novo(), c = lut({ olho: { id: 'z' } }); A.aparAcerta(c, fonte()); c.ret = POSE; A.aparAcerta(c, fonte()); assert.equal(c.ret, OLHO);
  c.olho = null; A.aparAcerta(c, fonte()); assert.equal(c.ret, POSE);
});
test('forma com prazo acaba no fim do turno do dono', () => {
  assert.match(le('fonte/motor.js'), /if\(c\.forma\?\.t>0&&!--c\.forma\.t\)\{delete c\.forma/);
});
test('limpeza: endereço, id e texto estranhos saem; rodar duas vezes dá o mesmo', () => {
  const f = { id: 'x', apar: { base: 'javascript:alert(1)', arena: N, usa: 'nada', modos: { 'a b': { img: N }, ok: { n: '<b>oi</b>', img: N, quando: 'olho' } } }, aparSeg: 'x' };
  numeraFicha(f); const um = JSON.stringify(f); numeraFicha(f); assert.equal(JSON.stringify(f), um);
  assert.deepEqual(f.apar, { arena: N, modos: { ok: { n: 'boi/b', quando: 'olho', img: N } } }); assert.ok(!('aparSeg' in f));
  const L = limpaArena({ id: 'a', comb: [lut({ ret: '/api/img/../x', apar: { modos: { a: { img: 'x"y' } } } })] }); assert.equal(L.comb[0].ret, '');
});
test('segredo: a arena do player leva só a imagem ativa', () => {
  const A = novo(), c = lut({ fichaNpc: { id: 'n', ret: N, apar: { modos: {} }, aparSeg: { modos: { s1: { n: 'Nome Secreto', img: SELO } } } } }); A.aparAcerta(c, fonte());
  let s = mascaraArena(JSON.stringify({ id: 'a1', comb: [c], log: [] }));
  for (const x of [SELO, OLHO, FORMA, 'Nome Secreto', 'Manto', '"apar"', 'aparSeg', 'marca']) assert.ok(!s.includes(x), x);
  assert.ok(s.includes(N));
  c.estigma = { t: 1 }; A.aparAcerta(c, fonte()); c.estigma = undefined; s = mascaraArena(JSON.stringify({ id: 'a1', comb: [c], log: [] }));
  assert.ok(s.includes(SELO)); for (const x of [N, OLHO, FORMA, 'Nome Secreto']) assert.ok(!s.includes(x), x);
});
const dono = CONTAS.shiro, cab = (q) => ({ 'x-mesa-perfil': q.id, 'x-mesa-prova': q.prova });
test('segredo no servidor: GET, gravação e compra do player', async () => {
  const save = saveAntigo(), f = save.blobs['dados:fichas'].v.find((x) => x.id === 'fsv-shiro');
  f.apar = { modos: { p: { n: 'Pública', img: OLHO } } }; f.aparSeg = { modos: { s: { n: 'Nome Secreto', img: SELO } } };
  const arq = save.blobs['dados:arquivos'].v; arq.formas = { 'npc-x': { modos: { s: { n: 'Nome Secreto', img: SELO } } } };
  arq.itens.push({ id: 'npcx', pasta: 'ind', nome: 'Xis', ver: 'tudo', texto: '', aparSeg: { modos: { s: { n: 'Nome Secreto', img: SELO } } }, ficha: { id: 'npc-x', aparSeg: { modos: { s: { n: 'Nome Secreto', img: SELO } } } } });
  const loja = lojaMemoria(save), api = criarDados(() => loja), limpo = (t, q) => { assert.ok(!t.includes(SELO) && !t.includes('Nome Secreto') && !t.includes('aparSeg') && !t.includes('"formas"'), q); return t; };
  for (const k of ['tudo', 'fichas', 'arquivos']) for (const h of [{}, cab(dono)]) limpo(await (await api(new Request('http://x/api/dados?k=' + k, { headers: h }))).text(), k);
  const t = await (await api(new Request('http://x/api/dados?k=fichas', { headers: cab(dono) }))).text(); assert.ok(t.includes(OLHO));
  /* o player salva sem saber que existe, ou tenta pôr a dele: a do mestre fica */
  const minha = JSON.parse(t).v.find((x) => x.id === f.id);
  const post = (b) => api(new Request('http://x/api/dados', { method: 'POST', body: JSON.stringify(b) }));
  limpo(await (await post({ k: 'fichas', fichas: [{ ...minha, _base: minha.em, apar: { arena: POSE }, aparSeg: { modos: { z: { img: N } } } }], perfil: dono.id, prova: dono.prova })).text(), 'post');
  const g = (await loja.get('dados:fichas', { type: 'json' })).v.find((x) => x.id === f.id);
  assert.equal(g.apar.arena, POSE); assert.deepEqual(Object.keys(g.aparSeg.modos), ['s']);
  const r = await post({ k: 'compra', ficha: f.id, item: 'arm-kunai', qtd: 1, perfil: dono.id, prova: dono.prova }); assert.equal(r.status, 200); limpo(await r.text(), 'compra');
});
test('segredo no servidor: GET da arena pelo player', async () => {
  const A = novo(), save = saveAntigo(), loja = lojaMemoria(save), api = criarArena(() => loja), c = lut({ olho: { id: 'z', nome: 'Olho' } }); A.aparAcerta(c, fonte());
  await loja.setJSON('arena', { s: JSON.stringify({ id: 'a1', comb: [c], ordem: ['c1'], log: [] }), rev: 9, em: 1 }, { metadata: { rev: 9 } });
  const t = await (await api(new Request('http://x/api/arena', { headers: cab(dono) }))).text();
  assert.ok(t.includes(OLHO)); for (const x of [N, SELO, FORMA, 'Nome Secreto', 'Manto']) assert.ok(!t.includes(x), x);
  assert.equal(fichaPublica({ id: 'x', aparSeg: { modos: {} } }).aparSeg, undefined);
});
test('o pacote público não traz forma marcada nem arquivo de forma', () => {
  assert.doesNotMatch(le('fonte/retratos-dados.js'), /mestre:1|modos:/);
  assert.deepEqual(fs.readdirSync(new URL('../assets/retratos/', import.meta.url)).filter((n) => /--/.test(n) && !/--(arena|combate|sombra)\.webp$/.test(n)), []);
});
