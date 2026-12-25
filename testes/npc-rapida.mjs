import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { criar } from '../netlify/functions/dados.mjs';
import { hashChave } from '../netlify/lib/mestre.mjs';
import { mascaraArena } from '../netlify/lib/arena-mascara.mjs';
import { fichaPublica } from '../netlify/lib/catalogo-inicial.mjs';

class Memoria {
  map = new Map(); etag = 0;
  async get(k) { return structuredClone(this.map.get(k)?.data ?? null); }
  async set(k, v) { return this.setJSON(k, v); }
  async delete(k) { this.map.delete(k); }
  async getMetadata(k) { return this.map.get(k); }
  async getWithMetadata(k) { return structuredClone(this.map.get(k) ?? null); }
  async setJSON(k, data, o = {}) { this.map.set(k, { data: structuredClone(data), etag: String(++this.etag), metadata: o.metadata || {} }); return { modified: true }; }
}
const hash = (s) => createHash('sha256').update(s).digest('hex');
const pessoa = async (s, c) => { const prova = c.repeat(64), perfil = 'u' + prova.slice(0, 16); await s.setJSON('credencial:' + perfil, { hash: hash(prova) }); return { perfil, prova }; };
const SECRETO = 'marca que so o mestre le';
const shiori = () => ({ id: 'npc-shiori', npc: 1, nome: 'Shiori Nara', vila: 'Konoha', cla: 'nara', cls: 'gen', nivel: 12, patente: 'Genin', time: 'Time 12', ret: 'assets/x.webp', livres: { cha: 12 }, perks: { 'Ilusão Sutil': 1 }, jutsus: [{ n: 'Narakumi' }], vidaAt: 900, hist: SECRETO, segredo: SECRETO, arqId: 'sem-shiori', apar: { modos: { m: { n: SECRETO, quando: '' } } }, aparSeg: { modos: { s: { n: SECRETO, quando: '' } } }, sabe: 'Dorme em telhado.', est: { kanji: '影', cor: '#3f7a2a', bio: SECRETO }, em: 10 });
async function mesa(extra = []) {
  const s = new Memoria(), a = await pessoa(s, '1'), b = await pessoa(s, '2'), fn = criar(() => s);
  await s.setJSON('dados:fichas', { v: [
    { id: 'fa', nome: 'Luan', dono: a.perfil, time: 'Time 12', rep: { v: 10, hist: [{ d: 10, m: SECRETO }] }, notasMestre: [{ t: 'recado', em: 1 }], em: 10 },
    { id: 'fb', nome: 'Kyomi', dono: b.perfil, time: 'Time 4', em: 10 }, shiori(), ...extra], apagadas: { 'npc-traidor': 5, fz: 5 } });
  const le = async (p, k = 'fichas') => (await fn(new Request('https://k.t/api/dados?k=' + k, { headers: p ? { 'x-mesa-perfil': p.perfil, 'x-mesa-prova': p.prova } : {} }))).json();
  const grava = async (p, fichas) => (await fn(new Request('https://k.t/api/dados', { method: 'POST', body: JSON.stringify({ k: 'fichas', fichas, ...p }) }))).json();
  const banco = async (id) => (await s.get('dados:fichas')).v.find((f) => f.id === id);
  return { s, a, b, le, grava, banco };
}

test('NPC no mural: o player recebe só a versão pública', async () => {
  const { a, le } = await mesa();
  for (const quem of [a, null]) for (const k of ['fichas', 'tudo']) {
    const r = await le(quem, k), n = (r.fichas || r.v).find((f) => f.id === 'npc-shiori');
    assert.deepEqual(Object.keys(n).sort(), ['cla', 'em', 'est', 'id', 'iniOk', 'nome', 'npc', 'patente', 'pubNpc', 'ret', 'sabe', 'time', 'vila']);
    assert.deepEqual(n.est, { kanji: '影', cor: '#3f7a2a' });
    assert.ok(!JSON.stringify(r).includes(SECRETO));
  }
});
test('NPC sem time não sai do servidor, nem o id', async () => {
  const { a, le } = await mesa([{ ...shiori(), id: 'npc-traidor2', nome: 'Traidor', time: '' }]);
  for (const k of ['fichas', 'tudo']) assert.ok(!/traidor/i.test(JSON.stringify(await le(a, k))));
});
test('NPC segue a mesa dos players do time', async () => {
  const { s, a, b, le } = await mesa();
  await s.setJSON('mesas', { nomes: { 1: 'Mesa 1', 2: 'Mesa 2' }, perfis: { [a.perfil]: ['1'], [b.perfil]: ['2'] } });
  assert.ok((await le(a)).v.some((f) => f.id === 'npc-shiori'));
  const r = await le(b); assert.ok(!JSON.stringify(r).includes('npc-shiori'));
});
test('player não grava, não vincula e não cria NPC', async () => {
  const { a, grava, banco } = await mesa(), antes = JSON.stringify(await banco('npc-shiori'));
  await grava(a, [{ ...shiori(), dono: a.perfil, nivel: 99, em: 9e12 }]);
  await grava(a, [{ ...fichaPublica(shiori()), em: 9e12 }]);
  assert.equal(JSON.stringify(await banco('npc-shiori')), antes);
  await grava(a, [{ id: 'nova', nome: 'Nova', npc: 1, time: 'Time 12', em: 9e12 }, { id: 'fa', nome: 'Luan', dono: a.perfil, npc: 1, em: 9e12 }]);
  assert.equal((await banco('nova')).npc, undefined);
  assert.equal((await banco('fa')).npc, undefined);
});
test('cópia rala nunca entra por cima da ficha, nem vinda do mestre', async () => {
  const { s, grava, banco } = await mesa();
  const tk = 'm'.repeat(48); await s.setJSON('mestre:aparelhos', [{ h: hashChave(tk) }]);
  await grava({ mestre: tk }, [{ ...fichaPublica(shiori()), em: 9e12 }]);
  assert.equal((await banco('npc-shiori')).nivel, 12);
  await grava({ mestre: tk }, [{ ...shiori(), nivel: 13, em: 9e12 }]); assert.equal((await banco('npc-shiori')).nivel, 13);
});
test('player não grava reputação, lesão, ferimento, experiência nem nota', async () => {
  const { a, grava, banco } = await mesa();
  await grava(a, [{ id: 'fa', nome: 'Luan', dono: a.perfil, bio: { x: 'mudei' }, rep: { v: 100 }, lesoes: [{ n: 'Perna ferida' }], ferida: 3, xp: 9999, time: 'Time 1', notasMestre: [], em: 9e12 }]);
  const f = await banco('fa');
  assert.deepEqual(f.bio, { x: 'mudei' });
  assert.equal(f.rep.v, 10); assert.equal(f.rep.hist.length, 1); assert.equal(f.time, 'Time 12'); assert.equal(f.notasMestre.length, 1);
  for (const k of ['lesoes', 'ferida', 'xp']) assert.ok(!(k in f), k);
});
test('a resposta traz só o número da reputação, e a nota só pro dono', async () => {
  const { a, b, le } = await mesa(), acha = async (p) => (await le(p)).v.find((f) => f.id === 'fa');
  assert.deepEqual((await acha(a)).rep, { v: 10 }); assert.equal((await acha(a)).notasMestre.length, 1);
  assert.equal((await acha(b)).notasMestre, undefined);
});
test('zero registrado e vazio continuam diferentes no servidor', async () => {
  const { a, le, grava, banco } = await mesa([{ id: 'fc', nome: 'Zero', dono: 'u' + '1'.repeat(16), xp: 0, em: 10 }]);
  const v = (await le(a)).v; assert.equal(v.find((f) => f.id === 'fc').xp, 0); assert.ok(!('xp' in v.find((f) => f.id === 'fa')));
  await grava(a, [{ id: 'fc', nome: 'Zero', dono: a.perfil, em: 9e12 }]); assert.equal((await banco('fc')).xp, 0);
});
test('arena: a ficha inteira do NPC não vai pro player', () => {
  const c = (o) => ({ id: 'n', nome: 'X', lado: 'i', vida: 5, st: { vidaMax: 9 }, fichaNpc: { segredo: SECRETO }, ...o });
  assert.ok(!mascaraArena(JSON.stringify({ comb: [c()] })).includes(SECRETO));
  assert.ok(JSON.parse(mascaraArena(JSON.stringify({ comb: [c({ dono: 'u1' })] }))).comb[0].fichaNpc);
});

/* painel da ficha: roda o arquivo de verdade com o mínimo em volta */
const fonte = readFileSync(new URL('../fonte/vila-rep.js', import.meta.url), 'utf8');
function painel(mestre) {
  const cx = { ehMestre: () => mestre, esc: String, fmt: String, xpProx: () => 450, tetoNivel: () => 25, feridaTxt: () => '', MOTOR: { feridaDe: () => ({ n: 'grave' }) }, verArq() {}, console };
  vm.createContext(cx); vm.runInContext(fonte + ';this.P=painelVila', cx); return (f) => cx.P.html({ nome: 'T', nivel: 14, ...f });
}
test('ficha do player: reputação é só barra, porcentagem e número', () => {
  const h = painel(false)({ time: 'Time 12', rep: { v: 0, hist: [{ d: 5, m: 'motivo' }] } });
  assert.match(h, /33%/); assert.match(h, /vlNum1">0</);
  assert.ok(!/<button|<input|<select|Desconhecido|motivo|Time 12|Faltam|Lesões|Experiência/.test(h));
});
test('seção de lesão e experiência: vazio some inteiro, zero registrado aparece', () => {
  for (const m of [true, false]) {
    const P = painel(m), sec = (f, k) => P(f).includes(`data-vl="${k}"`);
    for (const xp of [undefined, null, '']) assert.equal(sec({ xp }, 'xp'), false);
    assert.equal(sec({ xp: 0 }, 'xp'), true); assert.equal(sec({ xp: 30 }, 'xp'), true);
    for (const lesoes of [undefined, []]) assert.equal(sec({ lesoes }, 'lesoes'), false);
    assert.equal(sec({ lesoes: [{ n: 'Perna ferida', desc: 2 }] }, 'lesoes'), true); assert.equal(sec({ ferida: 2 }, 'lesoes'), true);
  }
  const p = painel(false)({ xp: 0, lesoes: [{ n: 'Perna ferida', desc: 2 }], ferida: 2, notasMestre: [{ t: 'oi', em: 1 }] });
  assert.ok(!/<button|<input|<select/.test(p)); assert.match(p, /<b>0<\/b> de 450/);
});

/* ---------- segredo e ponto: o que sai e o que entra ---------- */
import { perksFora, validaPontos } from '../netlify/lib/catalogo-inicial.mjs';
const ficha = (o = {}) => ({ id: 'fz', nome: 'Zed', dono: 'u' + '1'.repeat(16), cla: 'semcla', cls: 'ken', nivel: 10, patente: 'Genin', romp: 0, assin: 0, livres: { agi: 30 }, clsp: { agi: 20 }, perks: { 'Gume de Aço': 1 }, trava: { livres: { agi: 30 }, clsp: { agi: 20 }, perks: { 'Gume de Aço': 1 } }, em: 10, ...o });
test('campo secreto não sai pra ninguém e volta inteiro quando o player salva', async () => {
  const extra = { reqTxt: { x: SECRETO }, aparSeg: { modos: { s: { n: SECRETO, quando: '' } } }, segredo: SECRETO, fichaNpc: { a: SECRETO }, bbTx: SECRETO, soloLib: { nome: 'Solo', etapas: [{ ok: 'fim bom' }] } };
  const { a, b, le, grava, banco } = await mesa([ficha(extra)]);
  for (const p of [a, b, null]) for (const k of ['fichas', 'tudo']) assert.ok(!JSON.stringify(await le(p, k)).includes(SECRETO));
  assert.ok((await le(a)).v.find((f) => f.id === 'fz').soloLib); assert.ok(!(await le(b)).v.find((f) => f.id === 'fz').soloLib);
  await grava(a, [{ ...(await le(a)).v.find((f) => f.id === 'fz'), hist: 'texto meu', reqTxt: { x: 'forjado' }, em: 9e12 }]);
  const f = await banco('fz'); assert.equal(f.hist, 'texto meu');
  for (const k of ['reqTxt', 'aparSeg', 'segredo', 'fichaNpc', 'bbTx']) assert.deepEqual(f[k], extra[k], k);
});
test('player não sobe rompimento, assinatura, patente, olho, controle nem se solta', async () => {
  const { a, grava, banco } = await mesa([ficha({ ctrl: { ramo: 'refino', m: 0 } })]);
  const r = await grava(a, [ficha({ romp: 4, assin: 2, patente: 'Kage', estiloTai: 'kumo', djM: { sharingan: 2 }, ctrl: { ramo: 'total', m: 2 }, libera: true, pkExtra: 50, em: 9e12 })]), f = await banco('fz');
  assert.equal(r.pontosBarrados, true);
  assert.deepEqual([f.romp, f.assin, f.patente, f.estiloTai, f.djM, f.libera, f.pkExtra], [0, 0, 'Genin', undefined, undefined, undefined, undefined]);
  assert.deepEqual(f.ctrl, { ramo: 'refino', m: 0 });
});
test('ponto e perk: fora da regra volta, dentro da regra entra', async () => {
  const caso = async (o, base) => { const m = await mesa([ficha(base)]); const r = await m.grava(m.a, [ficha({ ...base, ...o, em: 9e12 })]); return [await m.banco('fz'), r.pontosBarrados]; };
  let [f, b] = await caso({ livres: { agi: 900 } }); assert.deepEqual([f.livres, b], [{ agi: 30 }, true]);
  [f, b] = await caso({ livres: { agi: 40, tai: 10 } }); assert.deepEqual([f.livres, b], [{ agi: 40, tai: 10 }, false]);           /* 5 por nível, sem clã */
  [f, b] = await caso({ livres: { agi: 10, tai: 20 } }); assert.equal(f.livres.agi, 30); assert.equal(b, true);                      /* ponto travado */
  [f, b] = await caso({ livres: { agi: 10, tai: 40 } }, { libera: true }); assert.deepEqual([f.livres, b], [{ agi: 10, tai: 40 }, false]);
  [f, b] = await caso({ clsp: { agi: 20, gen: 5 } }); assert.deepEqual([f.clsp, b], [{ agi: 20 }, true]);                            /* fora da classe */
  [f, b] = await caso({ clsp: { agi: 20, tai: 10 } }); assert.deepEqual([f.clsp, b], [{ agi: 20, tai: 10 }, false]);
  [f, b] = await caso({ perks: { 'Gume de Aço': 3 } }); assert.deepEqual([f.perks, b], [{ 'Gume de Aço': 3 }, false]);
  [f, b] = await caso({ perks: { 'Gume de Aço': 3, 'Passo Fantasma': 3 } }); assert.deepEqual([f.perks, b], [{ 'Gume de Aço': 1 }, true]); /* não paga */
  [f, b] = await caso({ perks: {} }); assert.deepEqual([f.perks, b], [{ 'Gume de Aço': 1 }, true]);
  [f, b] = await caso({ perks: {}, libera: false }, { libera: true }); assert.deepEqual([f.perks, f.libera, b], [{}, false, false]);
  [f, b] = await caso({ trava: { livres: {}, clsp: {}, perks: {} }, livres: { agi: 1 } }); assert.deepEqual([f.livres, f.trava.livres], [{ agi: 30 }, { agi: 30 }]);
});
test('ponto posto agora ainda pode ser tirado, e o primeiro controle de chakra pode ser escolhido', async () => {
  const { a, grava, banco } = await mesa([ficha()]);
  await grava(a, [ficha({ livres: { agi: 40 }, ctrl: { ramo: 'total', m: 2 }, em: 9e12 })]);
  assert.deepEqual((await banco('fz')).ctrl, { ramo: 'total', m: 0 });
  const r = await grava(a, [ficha({ livres: { agi: 35 }, ctrl: { ramo: 'total', m: 0 }, em: 9e13 })]);
  assert.equal((await banco('fz')).livres.agi, 35); assert.equal(r.pontosBarrados, false);
});
test('ficha antiga que o mestre deixou fora da conta continua como está', () => {
  const l = ficha({ livres: { agi: 200 }, perks: { 'Gume de Aço': 3, 'Passo Fantasma': 3, 'Coração de Mamute': 3 }, trava: undefined });
  const r = validaPontos({ ...structuredClone(l), hist: 'novo' }, l); assert.equal(r.barrado, false); assert.deepEqual(r.f.perks, l.perks); assert.deepEqual(r.f.livres, l.livres);
});
test('a conta de perk do servidor é a mesma da ficha', () => {
  const ler = (n) => readFileSync(new URL('../fonte/' + n, import.meta.url), 'utf8'), app = ler('app.js');
  const cx = { CLA: null, bijuuCk: () => 0, MOTOR: { bonusPunho: () => 0 }, equipLoja: () => null, SEQ: { agi: 50, jounin: 46 } }; vm.createContext(cx);
  vm.runInContext(ler('data.js') + ';' + ler('criacao-regras.js') + ';var CLA=id=>CLAS.find(c=>c.id===id),CLSF=id=>CLS.find(c=>c.id===id);var tierDe=()=>[];' + app.slice(app.indexOf('const pl=(f,n)'), app.indexOf('const livresTot=')) + ';this.R={calc,CLAS,CLS,PK}', cx);
  let s = 7; const rnd = (n) => (s = (s * 1103515245 + 12345) % 2147483648) % n, { calc, CLAS, CLS, PK } = cx.R; let com = 0;
  for (let i = 0; i < 400; i++) {
    const f = { cla: CLAS[rnd(CLAS.length)].id, cls: CLS[rnd(CLS.length)].id, nivel: 1 + rnd(90), romp: rnd(4), pkExtra: rnd(5), livres: {}, clsp: {}, perks: {} };
    for (const k of ['tai', 'agi', 'con', 'cha', 'nin', 'gen', 'men']) { f.livres[k] = rnd(90); f.clsp[k] = rnd(10); }
    for (let j = rnd(9); j--;) f.perks[PK[rnd(PK.length)][1]] = 1 + rnd(3);
    const q = calc(f).fora; if (q) com++; assert.equal(perksFora(f), q);
  }
  assert.ok(com > 50 && com < 400);
});
