/* Maestria por uso: um ganho por execução, limite por luta, promoção, desfazer, reenvio e duas sessões com save e reconexão. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { S } from '../ferramentas/auditoria/base.mjs';
import { lojaMemoria, como, CONTAS } from './apoio/save-antigo.mjs';
import { limpaArena } from '../netlify/lib/arena-limpa.mjs';
import { criar as criaDados } from '../netlify/functions/dados.mjs';
import { criar as criaArena } from '../netlify/functions/arena.mjs';

const { M } = S, P = S.maeCfg(), copia = (o) => JSON.parse(JSON.stringify(o));
const fundeAR = runInNewContext(readFileSync(new URL('../fonte/arena-merge.js', import.meta.url), 'utf8').split('/* ---------- controle do mestre')[0] + ';fundeAR', { maeUne: S.maeUne, JSON, Map, Set, Math });
const F = (o) => ({ nivel: 30, cla: 'semcla', cls: 'nin', nome: o.id, livres: { nin: 40, cha: 60, con: 30, agi: 50 }, clsp: {}, perks: {}, afin: 'Suiton · Katon', ctrl: { ramo: 'refino', m: 0 }, assin: 0, jutsus: [{ n: 'Mizurappa', m: 'Iniciante', a: 100, ma: 0 }], ...o });
function mesa(fs, n = 1, extra = {}) {
  const A = Object.assign(M.novaArena('Treta'), extra);
  for (const f of fs) { const l = S.lutadorDeFicha(f, 'a'); Object.assign(l, { id: 'c-' + f.id, fichaId: f.id, ck: 99999, vida: 9e5 }); l.st.ckMax = 99999; l.st.vidaMax = 9e5; l.st.acoes = 4; A.comb.push(l); }
  for (let i = 0; i < n; i++) { const l = S.npc('Alvo ' + i, 30, 'tai', 'i', 0, []); Object.assign(l, { id: 'i' + i, vida: 9e6 }); l.st.vidaMax = 9e6; l.st.acoes = 4; A.comb.push(l); }
  A.fs = undefined; M.iniciar(A); return A;
}
const usa = (A, fs, acao, p = P) => { const c = A.comb.find((x) => x.id === acao.autor); A.vez = Math.max(0, A.ordem.indexOf(c.mestreDe || c.id)); c.seq = 0; c.soCorpo = false; c.chanceMao = false; c.recargas = {}; if (!A.comb.some((x) => x.id === acao.autor && x.par)) delete c.fadiga;
  const ctx = S.maeAntes(A, acao), r = M.agir(A, acao); return { r, novas: S.maeAnota(A, acao, r, ctx, (id) => fs.find((f) => f.id === id) || null, p) }; };
const agua = (f, o = {}) => ({ ...S.presetJutsu({ n: 'Mizurappa', m: 'Iniciante' }), autor: 'c-' + f.id, alvos: ['i0'], dAtk: 15, ...o });
const g = (novas, t, f) => novas.filter((l) => l.t === t && (!f || l.f === f)).reduce((s, l) => s + l.g, 0);
const fecha = (f, A, p = P) => S.maeFecha(f, A, p, S.attrs(f));

test('cada uso rende uma vez: controle e assinatura dividem, nunca somam mais que um uso', () => {
  const f = F({ id: 'a' }), A = mesa([f]), { novas } = usa(A, [f], agua(f));
  assert.equal(g(novas, 'j:Mizurappa'), P.j1C); assert.ok(g(novas, 'ctrl') > 0 && g(novas, 'assin') > 0);
  assert.ok(g(novas, 'ctrl') + g(novas, 'assin') <= P.as); assert.equal(new Set(novas.map((l) => l.x)).size, 1);
  assert.match(S.maeLinha(A, novas, () => f, P)[0], /^修 a: Mizurappa \+4% \(4%\)/);
  usa(A, [f], agua(f)); assert.equal(A.prat.length, 6, 'duas execuções de verdade contam duas vezes');
});
test('área com cinco alvos, vários golpes e dano contínuo: um ganho só', () => {
  const f = F({ id: 'a' }), A = mesa([f], 5), { r, novas } = usa(A, [f], agua(f, { alvos: ['i0', 'i1', 'i2', 'i3', 'i4'], conds: ['Sangrando'], fixo: 0 }));
  assert.ok(r.ok, r.erro); assert.equal(novas.filter((l) => l.t === 'j:Mizurappa').length, 1);
  const n = A.prat.length; for (let i = 0; i < 6; i++) M.proximo(A); assert.equal(A.prat.length, n, 'veneno e sangramento não rendem');
});
test('esquivado conta, e o mestre pode desligar', () => {
  const f = F({ id: 'a' }), def = { i0: { tipo: 'esquiva', d: 20 } }; let A = mesa([f]), q = usa(A, [f], agua(f, { dAtk: 2, def }));
  assert.equal(q.r.fora, 1); assert.ok(q.novas.length);
  A = mesa([f]); q = usa(A, [f], agua(f, { dAtk: 2, def }), S.maeCfg({ esquiva: 0 })); assert.equal(q.novas.length, 0);
});
test('cancelada, sem chakra, item, passiva e luta sem inimigo não rendem', () => {
  const f = F({ id: 'a' }), A = mesa([f]), c = A.comb[0];
  c.ck = 0; assert.equal(usa(A, [f], agua(f)).r.ok, false); c.ck = 9999; assert.equal(usa(A, [f], agua(f, { alvos: [] })).r.ok, false);
  assert.equal((A.prat || []).length, 0); M.proximo(A); assert.equal((A.prat || []).length, 0, 'passar a vez não rende');
  A.comb[1].caido = true; assert.equal(usa(A, [f], agua(f, { alvos: ['c-a'] })).novas.length, 0);
});
test('suporte: cura rende, curar quem está inteiro não', () => {
  const f = F({ id: 'm', cls: 'iya', cla: 'haruno', jutsus: [{ n: 'Shōsen', m: 'Iniciante', a: 100, ma: 0 }] }), b = F({ id: 'b' }), A = mesa([f, b]), cura = { ...S.presetJutsu({ n: 'Shōsen' }), autor: 'c-m', alvos: ['c-b'] };
  assert.equal(usa(A, [f, b], cura).novas.length, 0); A.comb[1].vida = 1000;
  const n = usa(A, [f, b], cura).novas; assert.equal(g(n, 'j:Shōsen'), P.j1C); assert.equal(g(n, 'ctrl') + g(n, 'assin'), P.as); assert.equal(g(n, 'ctrl'), g(n, 'assin'), 'afinado divide ao meio');
  assert.ok(n.every((l) => l.f === 'm'), 'quem recebe a cura não ganha');
});
test('defesa com técnica rende pra quem se defendeu; NPC não ganha nada', () => {
  const f = F({ id: 'a', jutsus: [{ n: 'Kawarimi', m: 'Iniciante', a: 0, ma: 0 }] }), A = mesa([f]);
  const { novas } = usa(A, [f], { autor: 'i0', tipo: 'soco', alvos: ['c-a'], dAtk: 10, def: { 'c-a': { tipo: 'kawarimi', d: 18 } } });
  assert.equal(g(novas, 'j:Kawarimi'), P['j0' + 'D']); assert.ok(novas.every((l) => l.f === 'a'));
  const s = F({ id: 's', cls: 'shi', jutsus: [] }), B = mesa([s]); assert.equal(g(usa(B, [s], { autor: 'i0', tipo: 'soco', alvos: ['c-s'], dAtk: 10, def: { 'c-s': { tipo: 'bloqueio', d: 18 } } }).novas, 'assin'), P.as);
});
test('marionete treina a assinatura do dono', () => {
  const f = F({ id: 'k', cls: 'kug', jutsus: [] }), A = mesa([f]), m = S.npc('Boneco', 30, 'tai', 'a', 0, []); Object.assign(m, { id: 'mar', mestreDe: 'c-k', parceiro: 'marionete' }); A.comb.push(m);
  const { r, novas } = usa(A, [f], { autor: 'mar', tipo: 'arma', alvos: ['i0'], dAtk: 15 }); assert.ok(r.ok, r.erro);
  assert.deepEqual(copia(novas.map((l) => [l.f, l.t, l.g])), [['k', 'assin', P.as]]);
});
test('híbrido e controle errado: menos que o afinado, nunca mais', () => {
  const pts = (ramo, n) => { const f = F({ id: 'a', cls: 'tai', ctrl: { ramo, m: 0 }, jutsus: [] }), A = mesa([f]); const q = usa(A, [f], agua(f, { nomeTec: n, livre: true })); assert.ok(q.r.ok, q.r.erro); return g(q.novas, 'ctrl'); };
  assert.equal(pts('refino', 'Suiton: Mizu Shuriken'), P.cAf); assert.equal(pts('total', 'Suiton: Mizu Shuriken'), P.cFo);
  assert.equal(pts('refino', 'Mizurappa'), P.cNe); assert.equal(pts('refino', 'Shuriken Kage Bunshin') + pts('total', 'Shuriken Kage Bunshin'), P.cAf, 'as duas metades somam um uso');
});
test('limite por luta: cheio até 8, mínimo até 16, depois nada', () => {
  const f = F({ id: 'a' }), A = mesa([f]); let total = 0; for (let i = 0; i < 20; i++) total += g(usa(A, [f], agua(f)).novas, 'j:Mizurappa');
  assert.equal(total, P.cheio * P.j1C + (P.teto - P.cheio)); assert.equal(A.prat.filter((l) => l.t === 'j:Mizurappa').length, P.teto);
});
test('sino e amistosa rendem metade, com metade do limite', () => {
  const f = F({ id: 'a' }), A = mesa([f], 1, { amistosa: true }); let t = 0; for (let i = 0; i < 20; i++) t += g(usa(A, [f], agua(f)).novas, 'j:Mizurappa');
  assert.equal(t, 4 * 2 + 4); assert.equal(usa(mesa([f], 1, { amistosa: true }), [f], agua(f), S.maeCfg({ treino: 0 })).novas.length, 0);
});
test('a um uso da promoção: sobe sozinho, com o excedente guardado', () => {
  const f = F({ id: 'a', jutsus: [{ n: 'Mizurappa', m: 'Iniciante', a: 100, ma: 97 }] }), A = mesa([f]); usa(A, [f], agua(f));
  assert.equal(f.jutsus[0].ma, 97, 'durante a luta a ficha não muda'); const r = fecha(f, A);
  assert.equal(f.jutsus[0].m, 'Intermediário'); assert.equal(f.jutsus[0].ma, 1); assert.deepEqual(copia(r.subiu)[0], { t: 'j:Mizurappa', nome: 'Mizurappa', de: 'Iniciante', pra: 'Intermediário', sobra: 1 });
});
test('aprendizagem enche primeiro e o que passa já vira maestria', () => {
  const f = F({ id: 'a', jutsus: [{ n: 'Mizurappa', m: 'Iniciante', a: 95, ma: 0 }] }), A = mesa([f]); usa(A, [f], agua(f)); fecha(f, A); assert.deepEqual([f.jutsus[0].a, f.jutsus[0].ma], [100, 5]);
});
test('treino pendente guarda tudo; confirmar depois promove na hora e só gasta a prática', () => {
  const f = F({ id: 'a', ctrl: { ramo: 'refino', m: 0, p: 119 } }), A = mesa([f]); for (let i = 0; i < 5; i++) usa(A, [f], agua(f)); fecha(f, A);
  const p = f.ctrl.p, a = copia(f.livres); assert.ok(p > 120); assert.equal(f.ctrl.m, 0); assert.ok(S.maeEstado(f, 'ctrl', P, S.attrs(f)).espera);
  S.maeTreino(f, 'ctrl', 1); assert.equal(S.maeSobe(f, P, S.attrs(f)).length, 1); assert.deepEqual([f.ctrl.m, f.ctrl.p, f.ctrl.tr], [1, p - 120, undefined]); assert.deepEqual(f.livres, a, 'Chakra não é descontado');
  assert.equal(S.maeSobe(f, P, S.attrs(f)).length, 0);
});
test('confirmar antes da hora espera a prática; atributo e nível também travam', () => {
  const f = F({ id: 't', nivel: 14, livres: { cha: 11 }, ctrl: { ramo: 'refino', m: 0, p: 130 } }); S.maeTreino(f, 'ctrl', 1);
  assert.equal(S.maeSobe(f, P, S.attrs(f)).length, 0); assert.deepEqual(copia(S.maeEstado(f, 'ctrl', P, S.attrs(f)).req.map((r) => r.ok)), [false, false, true]);
  f.nivel = 20; f.livres.cha = 25; assert.equal(S.maeSobe(f, P, S.attrs(f))[0].pra, 'Intermediário'); assert.equal(f.ctrl.p, 10);
});
test('mestre baixa o grau: não volta sozinho; quem já tem grau não perde com a régua nova', () => {
  const f = F({ id: 'a', nivel: 14, livres: { cha: 5 }, assin: 2, ctrl: { ramo: 'total', m: 2 }, jutsus: [{ n: 'Mizurappa', m: 'Avançado', a: 100, ma: 0 }] }), antes = copia(f);
  S.maeSobe(f, P, S.attrs(f)); assert.deepEqual(copia(f), antes);
  f.nivel = 60; f.assinP = 500; S.maeAjusta(f, 'assin', 0, P, S.attrs(f)); assert.equal(f.assin, 0); assert.equal(f.assinP, 119); assert.equal(S.maeSobe(f, P, S.attrs(f), 'assin').length, 0);
});
test('desfazer tira só o ganho ligado à ação, mesmo com progresso posterior de fora', () => {
  const f = F({ id: 'a' }), b = F({ id: 'b' }); let A = mesa([f, b]); usa(A, [f, b], agua(f)); const foto = JSON.stringify(A); usa(A, [f, b], agua(f));
  const erro = JSON.stringify(A), depois = copia(A); usa(depois, [f, b], agua(b)); /* outro aparelho anotou depois */
  A = fundeAR(JSON.parse(erro), JSON.parse(foto), depois);
  assert.equal(A.prat.filter((l) => l.f === 'a' && l.t === 'j:Mizurappa').length, 1); assert.equal(A.prat.filter((l) => l.f === 'b' && l.t === 'j:Mizurappa').length, 1);
  f.jutsus[0].ma = 20; fecha(f, A); assert.equal(f.jutsus[0].ma, 20 + P.j1C);
});
test('reenvio, dois aparelhos e fechar duas vezes não dobram', () => {
  const f = F({ id: 'a' }), A = mesa([f]); usa(A, [f], agua(f, { x: 'p.jogada1' })); assert.equal(usa(A, [f], agua(f, { x: 'p.jogada1' })).novas.length, 0);
  const B = fundeAR(copia(A), copia(A), copia(A)), C = limpaArena(copia({ ...B, prat: [...B.prat, ...B.prat] })); assert.equal(C.prat.length, A.prat.length);
  fecha(f, C); const s = copia(f); assert.equal(fecha(f, C), null); assert.deepEqual(copia(f), s);
});
test('parâmetro torto do mestre cai no padrão', () => { const p = S.maeCfg({ cp1: 'x', cn1: 999, teto: 1, lixo: 3 }); assert.equal(p.cp1, 120); assert.equal(p.cn1, 100); assert.equal(p.teto, p.cheio); assert.equal(p.lixo, undefined); });

const pede = (f, url, q, corpo) => f(new Request('http://mesa' + url, corpo ? { method: 'POST', headers: como(q).headers, body: JSON.stringify({ ...corpo, ...como(q).corpo }) } : { headers: como(q).headers })).then(async (r) => ({ status: r.status, ...(await r.json()) }));
test('duas sessões no servidor, com queda no meio: saldo exato de dois players no mesmo jutsu', async () => {
  const st = lojaMemoria(), dados = criaDados(() => st), arena = criaArena(() => st), le = async () => (await pede(dados, '/api/dados?k=fichas', 'mestre')).v;
  const poe = async (L) => { const r = await pede(dados, '/api/dados', 'mestre', { k: 'fichas', fichas: L.map((f) => ({ ...f, _base: f.em })) }); assert.deepEqual(r.recusadas, []); };
  const base = (id, conta, ma) => ({ ...F({ id, nome: conta, dono: CONTAS[conta].id, ctrl: { ramo: 'refino', m: 0, p: 118 } }), jutsus: [{ n: 'Mizurappa', m: 'Iniciante', a: 100, ma }] });
  await poe([base('z1', 'shiro', 92), base('z2', 'kyomi', 10)]); let rev = (await pede(arena, '/api/arena', 'mestre')).rev;
  const sobe = async (A, apaga) => { const r = await pede(arena, '/api/arena', 'mestre', { s: JSON.stringify(A), base: rev, apaga }); assert.equal(r.status, 200, r.erro); rev = r.rev; };
  const sessao = async (n1, n2) => { let fs = (await le()).filter((f) => /^z/.test(f.id)), A = mesa(fs);
    const vez = async (id, n) => { for (let i = 0; i < n; i++) { usa(A, fs, agua({ id })); await sobe(A); const s = JSON.stringify(A); await sobe(A); /* reenvio do mesmo estado */ if (i === 1) { A = limpaArena(JSON.parse((await pede(arena, '/api/arena', 'mestre')).s)); assert.equal(A.prat.length, JSON.parse(s).prat.length, 'reconectou com o mesmo caderno'); fs = (await le()).filter((f) => /^z/.test(f.id)); } } };
    await vez('z1', n1); await vez('z2', n2); await sobe(null, true);
    fs.forEach((f) => fecha(f, A)); await poe(fs); const outro = (await le()).filter((f) => /^z/.test(f.id)); outro.forEach((f) => assert.equal(fecha(f, A), null, 'outro aparelho não credita de novo')); };
  await sessao(3, 2); let [a, b] = (await le()).filter((f) => /^z/.test(f.id));
  assert.deepEqual([a.jutsus[0].m, a.jutsus[0].ma], ['Intermediário', 92 + 3 * P.j1C - 100]); assert.deepEqual([b.jutsus[0].m, b.jutsus[0].ma], ['Iniciante', 10 + 2 * P.j1C]);
  assert.deepEqual([a.ctrl.m, a.ctrl.p, b.ctrl.p], [0, 121, 120]); /* neutro dividido com a assinatura: +1 por uso, parado esperando o mestre */
  S.maeTreino(a, 'ctrl', 1); S.maeSobe(a, P, S.attrs(a)); await poe([a]);
  await sessao(2, 4); [a, b] = (await le()).filter((f) => /^z/.test(f.id));
  assert.deepEqual([a.ctrl.m, a.ctrl.p], [1, 1 + 2]); assert.equal(a.jutsus[0].ma, 4 + 2 * P.j2C); assert.equal(b.jutsus[0].ma, 10 + 6 * P.j1C); assert.deepEqual([b.ctrl.m, b.ctrl.p], [0, 124]); assert.equal(a.assinP, 5 * 3); assert.equal(b.assinP, 6 * 3);
  /* player tentando inflar a própria ficha */
  const meu = (await pede(dados, '/api/dados?k=fichas', 'shiro')).v.find((f) => f.id === 'z1'); assert.equal(meu.pratX, undefined);
  await pede(dados, '/api/dados', 'shiro', { k: 'fichas', fichas: [{ ...meu, bio: 'Oi', ctrl: { ramo: 'refino', m: 2, p: 999, tr: 2 }, assin: 2, assinP: 9999, assinTr: 2, djP: { x: 9 }, djM: { x: 2 }, pratX: [], jutsus: [{ ...meu.jutsus[0], m: 'Oculto II', ma: 99, tr: 3 }], _base: meu.em }] });
  const fim = (await le()).find((f) => f.id === 'z1'); assert.equal(fim.bio, 'Oi'); for (const k of ['ctrl', 'assin', 'assinP', 'assinTr', 'djP', 'djM', 'jutsus', 'pratX']) assert.deepEqual(fim[k], a[k], k);
});
