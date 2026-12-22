/* Leva v7, parte "mestre": arena funcionando, ajustes na hora, permissão, junção de aparelhos e carga maliciosa. */
import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { runInNewContext } from 'node:vm';
import { criar as criarArena } from '../netlify/functions/arena.mjs';
import { criar as criarFeed } from '../netlify/functions/mesa-feed.mjs';
import { criar as criarDados } from '../netlify/functions/dados.mjs';
import { mascaraArena } from '../netlify/lib/arena-mascara.mjs';
import { limpaArena, limpaMesa } from '../netlify/lib/arena-limpa.mjs';
import { hashChave } from '../netlify/lib/mestre.mjs';

class Memoria {
  map = new Map(); n = 0;
  async get(k) { return structuredClone(this.map.get(k)?.data ?? null); }
  async getMetadata(k) { return this.map.get(k) ?? null; }
  async getWithMetadata(k) { return structuredClone(this.map.get(k) ?? null); }
  async setJSON(k, data, o = {}) { const a = this.map.get(k); if (o.onlyIfNew && a || o.onlyIfMatch && a?.etag !== o.onlyIfMatch) return { modified: false };
    this.map.set(k, { data: structuredClone(data), etag: String(++this.n), metadata: o.metadata || {} }); return { modified: true }; }
  async set(k, v) { return this.setJSON(k, v); }
  async delete(k) { this.map.delete(k); }
}
const TK = 'mestre-token-de-teste-nao-real', XSS = '"><img src=x onerror=alert(1)>';
const sha = (t) => createHash('sha256').update(t).digest('hex');
async function mesa() {
  const store = new Memoria(); await store.setJSON('mestre:aparelhos', [{ h: hashChave(TK) }]);
  const gente = async (l, apelido) => { const prova = l.repeat(64), perfil = 'u' + prova.slice(0, 16); await store.setJSON('credencial:' + perfil, { hash: sha(prova) }); await store.setJSON('apelido:' + sha(apelido.toLowerCase()), { perfil, apelido }); return { perfil, prova, apelido }; };
  const kyo = await gente('a', 'Kyo'), lia = await gente('b', 'Lia'), arena = criarArena(() => store), feed = criarFeed(() => store), dados = criarDados(() => store);
  const post = async (f, corpo, mestre) => { const r = await f(new Request('https://kon.test/api', { method: 'POST', headers: mestre ? { authorization: 'Bearer ' + TK } : {}, body: JSON.stringify(corpo) })); return { st: r.status, v: await r.json() }; };
  return { store, kyo, lia, arena, feed, dados, post };
}
const fonte = ['data', 'criacao-regras', 'linhagem-regras', 'conta-combate', 'queda', 'movimento', 'taticas', 'arena-limpa', 'motor', 'arena-merge'].map((n) => readFileSync(new URL('../fonte/' + n + '.js', import.meta.url), 'utf8')).join('\n');
const fim = readFileSync(new URL('../fonte/arena-fim.js', import.meta.url), 'utf8');
const gasta = fim.slice(fim.indexOf('function gastaItensDaLuta'), fim.indexOf('function encerraLuta'));
const novo = () => runInNewContext(fonte + `\nlet AR=null,arHist=[],arRemotos=[],pote={pote:0,fontes:[]};const XPG=()=>pote,salvaPote=()=>{};\n${gasta}
  ;({M:MOTOR,fundeAR,tiraDaLuta,daVezPra,moveNaOrdem,poeNaOrdem,devolveAcoes,desfazArena,limpaArena,leArena,gastaItensDaLuta,poe(a,h,r,p){AR=a;arHist=h;arRemotos=r;if(p)pote=p},ar:()=>AR,pote:()=>pote})`);
const st = (o = {}) => ({ vidaMax: 2000, ckMax: 1000, acoes: 3, soco: 400, arma: 400, jut: 600, res: 100, agi: 20, con: 30, perks: {}, ...o });
function luta(K, extra = {}) {
  const A = K.M.novaArena('T'), f = (id, lado, o = {}) => Object.assign(K.M.lutador({ id, nome: id.toUpperCase(), lado, st: st() }), o);
  A.comb = [f('p1', 'a'), f('p2', 'a'), f('chefe', 'i', { chefe: true }), f('cap', 'i')]; K.M.iniciar(A); return Object.assign(A, extra);
}
const js = (x) => JSON.parse(JSON.stringify(x));

test('juntar aparelhos: o segundo turno do chefe continua sendo o segundo', () => {
  const K = novo(), b = luta(K); assert.deepEqual(js(b.ordem), ['p1', 'chefe', 'p2', 'chefe', 'cap']);
  b.vez = 2; const l = js(b), r = js(b); l.vez = 3; r.comb[0].mov = 4;
  const f = K.fundeAR(b, l, r); assert.equal(f.vez, 3); assert.equal(f.comb[0].mov, 4);
});
test('juntar aparelhos: mexer num lugar não devolve a peça que o player andou em outro', () => {
  const K = novo(), b = luta(K); b.mesa = { w: 30, pos: {} }; b.camadas = [{ id: 'flo', nome: 'Floresta', mesa: { w: 30, pos: { p1: { x: 0, y: 0 } } } }, { id: 'rio', nome: 'Rio', mesa: { w: 30, pos: {} } }];
  const l = js(b), r = js(b); l.camadas[1].nome = 'Rio fundo'; l.camadas[0].mesa.escuro = .5; r.camadas[0].mesa.pos.p1 = { x: 90, y: 0 };
  const f = K.fundeAR(b, l, r); assert.equal(f.camadas[0].mesa.pos.p1.x, 90); assert.equal(f.camadas[0].mesa.escuro, .5); assert.equal(f.camadas[1].nome, 'Rio fundo');
});
test('juntar aparelhos: linha desfeita não volta pro registro', () => {
  const K = novo(), b = luta(K); b.log = [1, 2, 3, 4].map((n) => ({ t: 'l' + n, em: n })); const l = js(b), r = js(b); l.log = l.log.slice(0, 2); r.log.push({ t: 'player', em: 9 });
  assert.deepEqual(js(K.fundeAR(b, l, r)).log.map((x) => x.t), ['l1', 'l2', 'player']);
});
test('tirar da luta: quem está antes na ordem não pula a vez, invocação sai junto, turno do próximo começa', () => {
  const K = novo(), A = luta(K); A.vez = 2; A.comb.push(Object.assign(K.M.lutador({ id: 'cao', nome: 'Cão', lado: 'a', st: st(), mestreDe: 'p1' })));
  K.tiraDaLuta(A, 'p1'); assert.equal(A.ordem[A.vez], 'p2'); assert.ok(!A.comb.some((c) => c.id === 'cao'));
  const n = A.comb.find((c) => c.id === 'chefe'); n.seq = 3; K.tiraDaLuta(A, 'p2'); assert.equal(A.ordem[A.vez], 'chefe'); assert.equal(n.seq, 0);
});
test('ordem na mão: não muda de quem é a vez e vale na próxima rodada; passar a vez não cobra veneno duas vezes', () => {
  const K = novo(), A = luta(K); K.moveNaOrdem(A, 4, -1); assert.equal(A.ordem[A.vez], 'p1'); assert.deepEqual(js(A.ordem), ['p1', 'chefe', 'p2', 'cap', 'chefe']);
  while (A.rodada === 1) K.M.proximo(A); assert.deepEqual(js(A.ordem), ['p1', 'chefe', 'p2', 'cap', 'chefe']);
  const p = A.comb[1]; p.cond = [{ n: 'Envenenado', t: 5 }]; K.daVezPra(A, 2); const v = p.vida; assert.ok(v < 2000); K.daVezPra(A, 0); K.daVezPra(A, 2); assert.equal(p.vida, v);
  p.seq = 2; p.movAcoes = 1; K.devolveAcoes(A, 'p2'); assert.equal(p.seq + p.movAcoes, 0);
  K.M.iniciar(A); assert.deepEqual(js(A.ordem), ['p1', 'chefe', 'p2', 'chefe', 'cap']);
});
test('desfazer: volta tudo, mas o passo do player depois da ação fica, e a experiência sai do pote', () => {
  const K = novo(), A = luta(K); A.mesa = { pos: { p1: { x: 0, y: 0 } } }; const antes = js(A);
  const cap = A.comb[3]; cap.vida = 0; cap.caido = true; cap.xpDado = 70; A.xpLuta = 70; A.log.push({ t: 'caiu', em: 99, r: 1 }); const de = JSON.stringify(A), pra = js(A); pra.mesa.pos.p1.x = 50;
  K.poe(K.leArena(pra), [{ s: JSON.stringify(antes), n: 0 }], [{ n: 1, de, pra: JSON.stringify(pra) }], { pote: 70, fontes: [{ n: 'CAP', xp: 70 }] });
  assert.ok(K.desfazArena()); const d = K.ar(); assert.equal(d.comb[3].vida, 2000); assert.equal(d.mesa.pos.p1.x, 50); assert.equal(K.pote().pote, 0); assert.ok(!d.log.some((l) => l.t === 'caiu'));
});
test('bolsa: o que foi gasto na luta sai pelo nome, mesmo se a bolsa mudou no meio', () => {
  const K = novo(), f = { itens: [{ n: 'Senbon', q: 9 }, { n: 'Kunai', q: 6 }, { n: 'Pílula', q: 2 }] };
  K.gastaItensDaLuta(f, { itens: [{ id: 'fi0', n: 'Kunai', usos: 4, q0: 6 }, { id: 'fi1', n: 'Pílula', usos: 0, q0: 2 }] }); assert.deepEqual(f.itens.map((i) => i.q), [9, 4, 0]);
});
test('luta antiga ou torta abre: campos que faltam ganham valor e a vez cai em alguém que existe', () => {
  const A = limpaArena({ id: 'v', rodada: '2', vez: 2, ordem: ['a', 'x', 'b'], log: ['oi'], comb: [{ id: 'a', nome: 'A', st: { vidaMax: '900' } }, { id: 'b', cond: ['Sangrando'] }, null, 7, { id: 'a' }] });
  assert.equal(A.comb.length, 2); assert.equal(A.ordem[A.vez], 'b'); assert.equal(A.comb[0].vida, 900); assert.deepEqual(A.comb[1].cond, [{ n: 'Sangrando', t: 2 }]); assert.equal(A.log[0].t, 'oi');
  assert.equal(limpaArena(null), null); assert.equal(limpaArena({ comb: 'x' }), null);
  const B = js(A); assert.deepEqual(limpaArena(js(B)), B, 'limpar duas vezes não muda nada');
});
test('luta saudável passa pela limpeza sem perder nada', () => {
  const K = novo(), A = luta(K); A.comb[0].modo = { est: 'II', t: 3 }; A.comb[0].copias = { n: 1, ate: 2 }; A.comb[1].marcas = { cap: 2 }; A.mesa = limpaMesa({}); A.pausa = true;
  const x = js(A); assert.deepEqual(limpaArena(js(x)), x);
});
test('carga maliciosa: nenhum campo de número, cor, id ou imagem da mesa sai como texto livre', () => {
  const M = limpaMesa({ w: XSS, h: XSS, cel: XSS, m: XSS, escuro: XSS, grade: XSS, fundo: XSS, fundoCor: XSS, pos: { [XSS]: { x: 1, y: 1 }, a: { x: XSS, y: 1 }, b: { x: '5', y: 6 } }, rastro: { a: [[XSS, XSS]] }, tracos: [{ k: XSS, c: XSS, p: [XSS, 1, 2, 3] }], areas: [{ k: XSS, c: XSS, x: XSS, y: 1, r: XSS, a: XSS }], terreno: [{ k: XSS, x: XSS, y: XSS, r: XSS }], ping: { x: XSS, c: XSS }, fx: { cor: XSS, elem: XSS, de: XSS, alvos: [{ id: XSS, cor: XSS }] }, clima: { t: XSS, h: XSS }, rod: XSS });
  assert.ok(!JSON.stringify(M).includes('<img')); assert.deepEqual(M.pos, { b: { x: 5, y: 6 } });
  const c = limpaArena({ id: XSS, vez: XSS, comb: [{ id: 'a', cor: XSS, ret: XSS, vida: XSS, ck: XSS, seq: XSS, nv: XSS, camada: XSS, dono: XSS, st: { vidaMax: XSS, agi: XSS, cls: XSS }, escudo: { v: XSS }, cond: [{ n: 'x', t: XSS, c: XSS }], modo: { est: XSS }, itens: [{ id: XSS, n: 'k', usos: XSS, dano: XSS, rank: XSS }] }, { id: XSS }] });
  assert.ok(!JSON.stringify(c).includes('<img'));
});
test('servidor: grava a luta já limpa e recusa a que passa do limite com aviso claro', async () => {
  const { store, arena, post } = await mesa();
  assert.equal((await post(arena, { base: 0, s: JSON.stringify({ id: 'l', comb: [{ id: 'a', nome: 'A', cor: XSS, vida: XSS, st: {} }] }) }, true)).st, 200);
  assert.ok(!(await store.get('arena')).s.includes('<img'));
  const r = await post(arena, { base: 1, s: JSON.stringify({ id: 'l', comb: [], x: 'y'.repeat(3_100_000) }) }, true); assert.equal(r.st, 413); assert.match(r.v.erro, /grande demais/);
});
test('permissão: player só mexe no que é dele, e nada com a luta pausada', async () => {
  const { store, arena, feed, post, kyo, lia } = await mesa();
  const L = { id: 'l', rodada: 1, vez: 0, ordem: ['k', 'l'], lib: ['k'], log: [], comb: [{ id: 'k', nome: 'K', dono: kyo.perfil, st: st() }, { id: 'l', nome: 'L', dono: lia.perfil, st: st(), caido: true, quedas: 1, queda: { estado: 'pronto', dt: 10 } }], mesa: { w: 30, h: 20, cel: 50, m: 1.5, pos: { k: { x: 0, y: 0 }, l: { x: 0, y: 0 } } } };
  const grava = async (x) => post(arena, { base: (await store.get('arena'))?.rev || 0, s: JSON.stringify(x) }, true); await grava(L);
  const mover = (q, id) => post(arena, { acao: 'mover', luta: 'l', base: 1, posicoes: { [id]: { x: 50, y: 0 } }, ...q });
  assert.equal((await post(arena, { base: 1, s: JSON.stringify({ ...L, comb: [] }), ...kyo })).st, 403);
  assert.equal((await post(arena, { base: 1, s: 'null', apaga: true, ...kyo })).st, 403);
  assert.equal((await mover(lia, 'k')).st, 403); assert.equal((await mover(kyo, 'l')).st, 403); assert.equal((await mover({ ...kyo, prova: 'c'.repeat(64) }, 'k')).st, 403); assert.equal((await mover(kyo, 'k')).st, 200);
  assert.equal((await post(arena, { acao: 'queda', luta: 'l', base: 1, combatente: 'l', quedas: 1, ...kyo })).st, 403);
  assert.equal((await post(feed, { tipo: 'dado', lados: 20, luta: 'l', combatente: 'k', ...lia })).st, 403);
  assert.equal((await post(feed, { tipo: 'chat', canal: 'avisos', texto: 'x', ...kyo })).st, 403);
  await grava({ ...L, pausa: true });
  const m = await mover(kyo, 'k'); assert.equal(m.st, 403); assert.match(m.v.erro, /pausou/);
  assert.match((await post(feed, { tipo: 'dado', lados: 20, luta: 'l', combatente: 'k', ...kyo })).v.erro, /pausou/);
});
test('feed: ninguém fala com o nome de outra pessoa nem com o de Mestre', async () => {
  const { feed, post, kyo, lia } = await mesa();
  assert.equal((await post(feed, { tipo: 'chat', texto: 'oi', ...kyo, apelido: 'Mestre' })).v.evento.autor, 'Ninja');
  assert.equal((await post(feed, { tipo: 'chat', texto: 'oi', ...lia, apelido: 'kyo' })).v.evento.autor, 'Ninja');
  assert.equal((await post(feed, { tipo: 'nota', nome: 'a', texto: 'b', ...kyo })).st, 403);
});
test('crônica e mapa só o mestre grava; a mesa livre é limpa na entrada', async () => {
  const { store, dados, post, kyo } = await mesa();
  for (const k of ['cronica', 'mapa']) { assert.equal((await post(dados, { k, v: { arcos: [] }, ...kyo })).st, 403); assert.equal((await post(dados, { k, v: { arcos: [], pins: {} }, mestre: TK })).st, 200); }
  assert.equal((await post(dados, { k: 'mesa', v: { pecas: [], mesa: { w: XSS, tracos: [{ k: 's', c: XSS, p: [1, 2, 3, XSS] }] } } })).st, 200);
  assert.ok(!JSON.stringify((await store.get('dados:mesa')).v).includes('<img'));
});
test('máscara: escondido não deixa rastro (camada, dado, efeito, placar) e a nota do mestre não sai do servidor', () => {
  const A = limpaArena({ id: 'l', comb: [{ id: 'z', nome: 'Zabuza', escondido: true, camada: 'c', notas: 'x' }, { id: 'k', nome: 'Kyo', notas: 'SEGREDO', cofreId: 'q' }], log: [{ t: 'Zabuza espera' }, { t: 'Kyo anda' }], ult: { autor: 'Zabuza', nome: 'n' }, rolagem: { t: 1, quem: 'Zabuza', atk: {} }, placar: { z: { d: 5 } }, mesa: { pos: { z: { x: 1, y: 1 } }, fx: { t: 1, de: 'z', alvos: [] } }, camadas: [{ id: 'c', nome: 'Rio', mesa: { pos: { z: { x: 1, y: 1 } } } }], cenario: { id: 'a', n: 'b', nota: 'SEGREDO' } });
  const s = mascaraArena(JSON.stringify(A)); assert.ok(!/Zabuza|SEGREDO/.test(s)); const m = JSON.parse(s);
  assert.equal(m.log.length, 1); assert.deepEqual(m.camadas[0].mesa.pos, {}); assert.deepEqual(m.mesa.pos, {}); assert.equal(m.mesa.fx, null); assert.ok(!m.placar.z); assert.ok(limpaArena(m).comb[0].st);
});
test('ficha: situação de pedido, lesão e parceiro com carga não viram HTML', () => {
  const { numeraFicha: n } = runInNewContext(fonte + '\n;({numeraFicha})');
  const f = n({ id: 'f', pedidos: [{ st: XSS, tipo: XSS, txt: 'ok', em: XSS }, { st: 'pendente', tipo: 'jutsu', em: 5 }], lesoes: [{ n: 'Corte', desc: XSS }], parceiros: [{ id: 'p', nome: 'Cão', tipo: XSS, cls: XSS, nv: XSS, at: { tai: XSS } }, { tipo: 'ninken', cls: 'tai', nv: 4, at: { tai: 3 } }] });
  assert.ok(!JSON.stringify(f).includes('<img')); assert.deepEqual(js(f.pedidos[1]), { st: 'pendente', tipo: 'jutsu', em: 5 }); assert.deepEqual(js(f.parceiros[1]), { tipo: 'ninken', cls: 'tai', nv: 4, at: { tai: 3 } });
});
