/* Todo NPC do banco: monta o lutador, usa cada golpe que a ficha mostra no motor e confere que não sobra id órfão nem número inválido. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { S } from '../ferramentas/auditoria/base.mjs';
import { auditaNpcs, testaJutsu } from '../ferramentas/auditoria/npcs.mjs';
import { mascaraArena } from '../netlify/lib/arena-mascara.mjs';
const { M } = S, copia = (o) => JSON.parse(JSON.stringify(o));
const modelos = S.BANCO_NPC.flatMap(([, L]) => L);
const fichas = [...Object.values(S.BANCO_FICHAS), ...S.BANCO_CANON2.map((x) => x.ficha), ...modelos.map((x) => S.fichaDoModelo(x))];
const NUM = ['vidaMax', 'ckMax', 'soco', 'arma', 'jut', 'gen', 'cura', 'res', 'acoes'];

test('todo modelo de combate tem ficha e nenhum id do banco se repete', () => {
  for (const x of modelos) assert.ok(S.fichaDoModelo(x), x.id);
  const ids = fichas.map((f) => f.id); assert.equal(new Set(ids).size, ids.length);
  for (const id of [...Object.keys(S.NPC_KIT), ...Object.keys(S.NPC_NOME)]) assert.ok(ids.includes(id), 'kit sem dono: ' + id);
  for (const id of Object.keys(S.NPC_CIVIL)) assert.ok(!ids.includes(id), 'civil com kit de combate: ' + id);
});
test('ficha completa: função, atributos, perks, afinidade, bolsa ou corpo, tática', () => {
  const graves = /órf|perks|perk|pontos|número|função|tática|afinidade|equipamento|resolve|libera|inexistente|ofensivo|jutsus|marionete|ninken|arma|Lâmina|controle|genérico|idade|civil|resolução/;
  const L = auditaNpcs().filter((n) => n.tipo !== 'citado').flatMap((n) => n.lacunas.filter((l) => graves.test(l)).map((l) => (n.id || n.nome) + ': ' + l));
  assert.deepEqual(L, []);
});
test('cada golpe da ficha resolve no motor, com número de verdade', () => {
  let golpes = 0;
  for (const f of fichas) {
    const L = S.lutadorNpc(copia(f), 'i'); for (const k of NUM) assert.ok(Number.isFinite(L.st[k]) && L.st[k] >= 0, f.id + ' ' + k);
    for (const j of f.jutsus) { assert.equal(testaJutsu(f, j), '', f.id + ' ' + j.n); golpes++; }
    const r = S.resumoNpc(f);
    for (const g of r.golpes) { assert.ok(g.n, f.id); for (const k of ['custo', 'bonus', 'dano']) if (g[k] !== null) assert.ok(Number.isFinite(g[k]), `${f.id} ${g.n} ${k}`);
      if (['jutsu', 'tecnica', 'genjutsu', 'arma'].includes(g.tipo)) assert.ok(g.dano >= 0, f.id + ' ' + g.n); }
    assert.ok(!/NaN|undefined/.test(JSON.stringify(r)), f.id);
  }
  assert.ok(golpes > 500, 'golpes ' + golpes);
});
test('soco e arma de cada NPC batem numa luta aberta sem deixar NaN', () => {
  for (const f of fichas) for (const tipo of ['soco', 'arma']) {
    const a = S.lutadorNpc(copia(f), 'i'), d = S.npc('Alvo', f.nivel, 'tai', 'a'); a.id = 'a'; d.id = 'd';
    const A = M.novaArena('t'); A.comb = [a, d]; A.mesa = { pos: {}, terreno: [] }; M.iniciar(A); let g = 0; while (M.daVez(A)?.id !== 'a' && g++ < 5) M.proximo(A);
    const r = M.agir(A, { tipo, rank: 'C', autor: 'a', alvos: ['d'], dAtk: 15, def: { d: { tipo: 'esquiva', d: 5 } } }); assert.ok(r.ok, f.id + ' ' + tipo + ' ' + r.erro);
    assert.ok(Number.isFinite(d.vida) && Number.isFinite(a.ck), f.id);
  }
});
test('a tática abre com um golpe que está na ficha e não tem travessão nem repetição', () => {
  const vistos = new Set();
  for (const f of fichas) {
    const t = S.taticaNpc(f); assert.ok(t && t.abre && t.pressiona && t.recua, f.id);
    assert.ok(f.jutsus.some((j) => j.n === t.golpe), f.id + ' abre com ' + t.golpe);
    for (const x of [t.abre, t.pressiona, t.recua]) assert.ok(!/[—–]/.test(x) && x.length < 90, f.id + ': ' + x);
    const k = t.abre + t.recua; assert.ok(!vistos.has(k), f.id + ' repetida'); vistos.add(k);
  }
});
test('os pontos do modelo são os mesmos de antes: vida e atributos não sobem escondidos', () => {
  for (const x of modelos) {
    const f = S.fichaDoModelo(x); if (!['tai', 'ken', 'nin', 'gen', 'shi'].includes(f.cls) || f.cls !== x.tipo) continue;
    const novo = S.calc(f).a, velho = S.npc('v', x.nv, x.tipo, 'i').st; for (const k of ['tai', 'agi', 'con', 'nin', 'gen', 'cha']) { const v = velho[k === 'gen' ? 'genA' : k]; assert.ok(Math.abs(novo[k] - v) <= 2, `${x.id} ${k} ${v} para ${novo[k]}`); }
  }
});
test('modelo em outro nível continua dentro das regras', () => {
  for (const x of modelos) for (const nv of [1, 12, 33, 60, 100]) { const f = S.fichaDoModelo(x, nv), k = S.calc(f); assert.equal(f.nivel, nv); assert.equal(S.soma(f.livres), S.livresTot(f), x.id + nv); assert.equal(S.soma(f.clsp), S.clsTot(f), x.id + nv); assert.equal(k.fora, 0); }
});
test('Reina não tem nada de raio', () => {
  const R = S.BANCO_FICHAS.reina; assert.equal(R.cla, 'sarutobi'); assert.ok(!S.elsDe(R).includes('raiton'));
  for (const j of R.jutsus) assert.notEqual(S.naturezaJutsu(S.infoJutsu(j.n)), 'raiton', j.n);
  assert.deepEqual([...S.elsDe(R)].sort(), ['doton', 'fuuton', 'katon', 'suiton']);
});
test('cofre já semeado: atualiza só o que ninguém editou e pode rodar duas vezes', () => {
  const cru = JSON.parse(S.NPC_CRU['canon-gai']);
  const itens = () => [
    { id: 'sem-reina', pasta: 'ind', nome: 'Reina Yamanaka', kanji: '心', tags: 'minha tag', texto: 'texto meu', segredo: 'x', ver: 'tudo' },
    { id: 'sem-fl-samurai', pasta: 'ini', nome: 'Samurai do País do Ferro' }, { id: 'sem-fl-samurai', pasta: 'ini', nome: 'Samurai sem senhor', nv: 44 },
    { id: 'sem-c-gai', pasta: 'ind', nome: 'Might Gai', ficha: copia(cru) }, { id: 'sem-c-kakashi', pasta: 'ind', nome: 'Kakashi', ficha: { ...JSON.parse(S.NPC_CRU['canon-kakashi']), nivel: 70 } }, null];
  const I = itens(); assert.ok(S.migraItensCofre(I) > 0);
  assert.equal(I[0].nome, 'Reina Sarutobi'); assert.equal(I[0].kanji, '四'); assert.equal(I[0].tags, 'minha tag'); assert.equal(I[0].texto, 'texto meu'); assert.equal(I[0].segredo, 'x'); assert.equal(I[0].ver, 'tudo');
  assert.equal(I[1].id, 'sem-fl-samurai'); assert.equal(I[2].id, 'sem-fl-semsenhor'); assert.equal(I[2].nv, 44);
  assert.ok(I[3].ficha.itens.length && I[3].ficha.funcao); assert.equal(I[4].ficha.nivel, 70); assert.ok(!I[4].ficha.funcao);
  const uma = copia(I); assert.equal(S.migraItensCofre(I), 0); assert.deepEqual(copia(I), uma);
});
test('semente nova: ids únicos e nenhum segredo nosso no código', () => {
  const s = S.sementeCofre(); assert.equal(new Set(s.map((x) => x.id)).size, s.length);
  for (const id of ['reina', 'arthur', 'hayato', 'shiori', 'mis-1a', 'mis-1b', ...Object.keys(S.NPC_CIVIL)]) assert.equal(s.find((x) => x.id === 'sem-' + id).segredo, '', id);
  for (const x of s.filter((y) => y.pasta === 'ini' && !y.ficha)) assert.ok(S.fichaDoItem(x), x.id);
});
test('pacote de segredos preenche vazio e texto plantado, e respeita o que o mestre escreveu', () => {
  const t = readFileSync(new URL('../fonte/arco-guia.js', import.meta.url), 'utf8'), i = t.indexOf('function aplicaSegredos'), aplica = runInNewContext(t.slice(i, t.indexOf('function guardaSegredos')) + ';aplicaSegredos', {});
  const I = [{ id: 'a', nome: 'A', segredo: '' }, { id: 'b', nome: 'B', segredo: 'plantado' }, { id: 'c', nome: 'C', segredo: 'do mestre', texto: 't' }], P = { segredos: { a: { segredo: 'n1' }, b: { segredo: 'n2', antes: ['plantado'] }, c: { segredo: 'n3', antes: ['outro'] }, z: { segredo: 'n4' } } };
  const r = copia(aplica(I, P)); assert.deepEqual(r, { postos: 2, iguais: 0, mantidos: ['C'], faltam: ['z'] });
  assert.deepEqual(I.map((x) => x.segredo), ['n1', 'n2', 'do mestre']); assert.equal(aplica(I, P).postos, 0); assert.equal(aplica(I, null).postos, 0);
});
test('segredo e tática guardados na ficha do NPC não saem do servidor', () => {
  const s = JSON.parse(mascaraArena(JSON.stringify({ comb: [{ id: 'a', nome: 'N', dono: 'conta1', fichaNpc: { id: 'x', segredo: 'S1', tat: 'S2', nome: 'N' } }] })));
  assert.ok(!JSON.stringify(s).includes('S1') && !JSON.stringify(s).includes('S2')); assert.equal(s.comb[0].fichaNpc.nome, 'N');
});
