import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { S, luta, acaoDe, auditaJutsu, numeroRuim } from '../ferramentas/audita-jutsus.mjs';
import { criar as criarDados } from '../netlify/functions/dados.mjs';
import { hashChave } from '../netlify/lib/mestre.mjs';
import servidor, { afinDeNascenca, jutsusKit as kitServidor, opcoesJutsuInicial as opcoesServidor } from '../netlify/lib/catalogo-inicial.mjs';
/* Lote A: técnicas das kekkei genkai. Conta, fórmula, interação, faixa por rank e trava de quem pode aprender. */
const { M, JT } = S;
const LOTE = 'shakuton yoton futton hyoton mokuton ranton bakuton jiton shouton enton po aco veloz taiton'.split(' ');
const novos = JT.filter((j) => LOTE.includes(S.JT_RARO[j[1]])), velhos = JT.filter((j) => !Object.hasOwn(S.JT_RARO, j[1]));
const nome = new Map(S.ELEMENTOS.map((e) => [S.chaveElemento(e.jp), e.id]));
const doElemento = (id) => JT.filter((j) => S.naturezaJutsu(j) === id || j[0] === 'cla' && nome.get(S.chaveElemento(j[1].split(':')[0])) === id);
const usa = (L, n, extra) => { const r = M.agir(L.A, acaoDe({ n }, L, extra)); assert.ok(r.ok, n + ': ' + r.erro); return r; };
const vezDe = (L, id) => { for (let k = 0; k < 20 && M.daVez(L.A).id !== id; k++) M.proximo(L.A); assert.equal(M.daVez(L.A).id, id); };
const bate = (L, extra = {}) => { const v = L.i.vida; const r = M.agir(L.A, { tipo: 'soco', autor: 'p', alvos: ['i'], dAtk: 12, ...extra }); assert.ok(r.ok, r.erro); return v - L.i.vida; };
const apanha = (L, extra = {}) => { vezDe(L, 'i'); const v = L.p.vida; const r = M.agir(L.A, { tipo: 'soco', autor: 'i', alvos: ['p'], dAtk: 12, ...extra }); assert.ok(r.ok, r.erro); return v - L.p.vida; };

test('cada kekkei genkai tem 5 técnicas ou mais, em ranks e papéis diferentes', () => {
  for (const id of LOTE) {
    const L = doElemento(id), meus = novos.filter((j) => j[0] === id);
    assert.ok(L.length >= 5, `${id}: ${L.length}`);
    assert.ok(new Set(L.map((j) => j[2])).size >= 3, id + ': ranks ' + L.map((j) => j[2]));
    assert.ok(new Set(L.map((j) => S.preset({ n: j[1] }).tipo)).size >= 2, id + ': papéis iguais');
    const cara = L.map((j) => { const h = S.preset({ n: j[1] }), e = S.JT_EFEITOS[j[1]] || {}; return [h.tipo, j[2], h.elem, h.ignora, h.conds, JSON.stringify(e), JSON.stringify(S.JT_TATICOS[j[1]]?.efeito || '')].join('|'); });
    assert.equal(new Set(cara).size, L.length, id + ': duas técnicas com a mesma mecânica');
    if (id !== 'mokuton') assert.ok(meus.length >= 3, id);
  }
  assert.equal(new Set(JT.map((j) => j[1])).size, JT.length);
});

test('cada técnica resolve no motor em 4 maestrias e a fórmula do rank bate', () => {
  const erros = [];
  for (const j of novos) {
    for (const m of ['Iniciante', 'Intermediário', 'Avançado', 'Oculto II']) for (const e of auditaJutsu(j, m).erros) erros.push(`${j[1]} ${m}: ${e}`);
    const L = luta(), h = S.preset({ n: j[1] }), T = S.JT_TATICOS[j[1]] || {}, X = S.JT_EFEITOS[j[1]] || {}, ck = L.p.ck, va = L.a.vida, custo = M.custoAcao(L.p, acaoDe({ n: j[1] }, L));
    usa(L, j[1]); assert.equal(numeroRuim(L.A), '', j[1]);
    assert.equal(ck - L.p.ck, custo, j[1] + ' custo');
    assert.equal(custo, { D: 50, C: 150, B: 300, A: 600, S: 1000 }[j[2]] / (h.tipo === 'tecnica' ? 2 : 1), j[1]);
    if (['jutsu', 'tecnica'].includes(h.tipo) && !X.semDano) {
      const mult = { D: .7, C: 1, B: 1.2, A: 1.5, S: 2 }[j[2]], base = h.tipo === 'jutsu' ? 600 * mult : 400 * Math.max(1, mult);
      const golpe = base * (['doton', 'fuuton'].includes(h.elem) ? 1.1 : 1) * (X.mult || 1), tiros = X.projeteis && !X.distintos ? X.projeteis : 1;
      const quer = tiros * Math.round(golpe - Math.min(golpe / 2, 80 * (1 - h.ignora)));
      assert.ok(Math.abs(5000 - L.i.vida - quer) <= 1, `${j[1]}: ${5000 - L.i.vida}, conta ${quer}`);
    }
    const ef = T.efeito;
    if (ef) { const c = T.soProprio ? L.p : L.a; if (ef.escudo) assert.equal(c.escudo.v, 50 * ef.escudo); for (const k of ['reducao', 'danoFisico', 'dado']) if (ef[k]) assert.equal(M.bonusEfeito(c, k), ef[k], j[1] + ' ' + k); }
    if (X.noAlvo) for (const k of ['resist', 'dado']) assert.equal(M.bonusEfeito(L.i, k), X.noAlvo[k] || 0, j[1] + ' ' + k);
    if (T.recarga) assert.match(M.agir({ ...L.A, x: (L.p.seq = 0) }, acaoDe({ n: j[1] }, L)).erro, /ecarga/, j[1]);
    assert.equal(L.a.vida, va);
  }
  assert.deepEqual(erros, []);
});

test('errou, não aplica nada: condição, controle e enfraquecimento ficam de fora', () => {
  for (const j of novos) {
    const h = S.preset({ n: j[1] }); if (!['jutsu', 'tecnica', 'controle'].includes(h.tipo)) continue;
    const L = luta(); usa(L, j[1], { dAtk: 1 });
    assert.equal(L.i.vida, 5000, j[1]); assert.equal(L.i.cond.length, 0, j[1]); assert.equal((L.i.efeitos || []).length, 0, j[1]); assert.ok(!L.i.perdeAcao, j[1]);
  }
});

test('ficha técnica completa: pré-requisito, custo, ação, alcance, alvos, rolagem, efeito, falha e contrajogo', () => {
  for (const j of novos) {
    const F = Object.fromEntries(S.jtFicha(j[1]));
    for (const k of ['Pede', 'Custo', 'Ação', 'Alcance', 'Alvos', 'Rolagem', 'Efeito', 'Falha', 'Contrajogo']) assert.ok(F[k]?.length > 1, j[1] + ' ' + k);
    if (F.Rolagem !== 'Nenhuma') assert.ok(F.Defesa, j[1]);
    assert.ok(!/undefined|NaN|—/.test(JSON.stringify(F) + j[3]), j[1]);
  }
  assert.equal(S.jtFicha('Gōkakyū'), null);
});

/* ---------- uma interação por elemento ---------- */
test('shakuton: Kassui deixa Exausto e o alvo paga 25% a mais; chuva enfraquece Hiderigami', () => {
  const L = luta(), antes = M.custo('jutsu', 'C', L.i, 'Intermediário', ''); usa(L, 'Shakuton: Kassui');
  assert.equal(M.custo('jutsu', 'C', L.i, 'Intermediário', ''), Math.round(antes * 1.25));
  const s = luta(), c = luta({ clima: { t: 'chuva' } }); usa(s, 'Shakuton: Hiderigami'); usa(c, 'Shakuton: Hiderigami'); assert.ok(c.i.vida > s.i.vida);
});
test('yoton: a rocha acesa amolece o alvo e o próximo golpe entra mais, por 2 turnos', () => {
  const L = luta(), puro = bate(luta()); usa(L, 'Yōton: Shakugaryūgan no Jutsu'); assert.equal(bate(L) - puro, 16);
  M.fimTurno(L.A, L.i); assert.equal(M.bonusEfeito(L.i, 'resist'), -20); M.fimTurno(L.A, L.i); assert.equal(M.bonusEfeito(L.i, 'resist'), 0);
});
test('futton: Yukemuri tira a esquiva; Jōki Suishin divide o limite com o Shunshin e não sai preso', () => {
  let L = luta(); usa(L, 'Futton: Yukemuri'); assert.ok(bate(L, { def: { i: { tipo: 'esquiva', d: 20 } } }) > 0);
  L = luta(); usa(L, 'Futton: Jōki Suishin'); assert.equal(L.p.seq, 0); assert.match(M.agir(L.A, acaoDe({ n: 'Shunshin' }, L)).erro, /Shunshin já usado/);
  L = luta(); M.poeCond(L.p, 'Preso', 2); assert.match(M.agir(L.A, acaoDe({ n: 'Futton: Jōki Suishin' }, L)).erro, /Preso/);
});
test('hyoton: Tsubame Fubuki molha até 3 e abre pra raio; quarto alvo é recusado', () => {
  const L = luta(), seco = luta(); usa(L, 'Hyōton: Tsubame Fubuki', { alvos: ['i', 'j', 'k'] });
  for (const c of [L.i, L.j, L.k]) assert.ok(M.temC(c, 'Encharcado (Suiton)'));
  const v = L.i.vida; usa(L, 'Raikyū'); usa(seco, 'Raikyū'); assert.equal(v - L.i.vida - (5000 - seco.i.vida), 180);
  L.p.seq = 0; assert.match(M.agir(L.A, acaoDe({ n: 'Hyōton: Tsubame Fubuki' }, L, { alvos: ['i', 'j', 'k', 'a'] })).erro, /até 3 alvos/);
});
test('mokuton: a cúpula segura o golpe antes da vida e some no segundo turno', () => {
  const L = luta(); usa(L, 'Mokuton: Mokujōheki'); vezDe(L, 'i'); M.agir(L.A, { tipo: 'soco', autor: 'i', alvos: ['a'], dAtk: 12 });
  assert.equal(L.a.vida, 5000); assert.equal(L.a.escudo.v, 1000 - 320); M.fimTurno(L.A, L.a); M.fimTurno(L.A, L.a); assert.equal(L.a.escudo.v, 0);
});
test('ranton: Kokuun molha e Tenrai Gōu bate 30% mais em quem está molhado', () => {
  const L = luta({ acoes: 9 }), seco = luta(); usa(L, 'Ranton: Kokuun'); const v = L.i.vida; usa(L, 'Ranton: Tenrai Gōu'); usa(seco, 'Ranton: Tenrai Gōu');
  assert.equal(v - L.i.vida - (5000 - seco.i.vida), 360);
});
test('bakuton: o clone de argila leva o primeiro golpe, o segundo pega o dono', () => {
  const L = luta({ alvo: { acoes: 4 } }); usa(L, 'Bakuton: Nendo Bunshin'); assert.equal(apanha(L), 0); assert.ok(apanha(L) > 0);
});
test('jiton: Hikiyose desarma o espadachim e corta metade do golpe dele', () => {
  const golpe = (n) => { const L = luta({ alvo: { cls: 'ken' } }); if (n) usa(L, n); return apanha(L, { tipo: 'arma' }); };
  assert.ok(golpe('Jiton: Hikiyose') < golpe('') * .6);
});
test('shouton: quem ficou no cristal não ataca com o corpo e perde 1 ação', () => {
  const L = luta(); usa(L, 'Shōton: Suishōrō no Jutsu'); assert.equal(L.i.perdeAcao, 1); vezDe(L, 'i');
  assert.equal(L.i.seq, 1); assert.match(M.agir(L.A, { tipo: 'soco', autor: 'i', alvos: ['p'], dAtk: 12 }).erro, /Preso/);
});
test('enton: chuva não apaga, bloquear não livra da queimadura, e Kagutsuchi queima quem encosta', () => {
  const tira = (n, clima) => { const L = luta({ clima }); usa(L, n); return 5000 - L.i.vida; };
  assert.equal(tira('Enton: Kokuen Ya', { t: 'chuva' }), tira('Enton: Kokuen Ya', {})); assert.ok(tira('Gōkakyū', { t: 'chuva' }) < tira('Gōkakyū', {}));
  let L = luta(); usa(L, 'Enton: Kokuen Ya', { def: { i: { tipo: 'bloqueio', d: 2 } } }); assert.ok(M.temC(L.i, 'Queimado (Katon)'));
  L = luta(); usa(L, 'Enton: Kokuen Rō', { def: { i: { tipo: 'bloqueio', d: 2 } } }); assert.ok(!M.temC(L.i, 'Preso'));
  L = luta(); usa(L, 'Enton: Kagutsuchi'); assert.ok(bate(L) > 320); apanha(L); assert.ok(M.temC(L.i, 'Queimado (Katon)')); assert.match(L.A.log.map((x) => x.t).join(), /Enton: Kagutsuchi: Alvo i fica Queimado/);
});
test('poeira: Genkai Hakuri cobra 5% da vida e fura a resistência; o véu esconde quem usa', () => {
  let L = luta({ alvo: { res: 400 } }); usa(L, 'Jinton: Genkai Hakuri no Jutsu'); assert.equal(L.p.vida, 4750); assert.equal(5000 - L.i.vida, 1200 - 280);
  L = luta(); usa(L, 'Jinton: Chiri no Maku'); assert.equal(L.i.vida, 5000); assert.ok(M.temC(L.i, 'Cego')); M.fimTurno(L.A, L.p); assert.ok(M.temC(L.p, 'Furtivo'));
});
test('aço: Kōhada corta 20% do golpe e Kongō Fudō bate mais enquanto segura', () => {
  const L = luta(), F = luta(), puro = luta(); usa(L, 'Kōton: Kōhada'); assert.equal(apanha(L), 400 * .8 - 80); assert.equal(apanha(puro), 320);
  usa(F, 'Kōton: Kongō Fudō'); assert.equal(bate(F), 400 * 1.25 - 80); assert.equal(apanha(F), 400 * .7 - 80);
});
test('velocidade: Hikari no Ato só cai no Kawarimi, Kasoku soma 1 nos dados até o fim do próximo turno', () => {
  let L = luta(); usa(L, 'Jinton Veloz: Hikari no Ato', { def: { i: { tipo: 'esquiva', d: 20 } } }); assert.ok(L.i.vida < 5000);
  L = luta(); usa(L, 'Jinton Veloz: Hikari no Ato', { def: { i: { tipo: 'kawarimi', d: 19 } } }); assert.equal(L.i.vida, 5000);
  L = luta(); const b = M.bonusAtaque(L.A, L.p, 'soco', 0, L.i, {}).b; usa(L, 'Jinton Veloz: Kasoku'); L.p.seq = 0; assert.equal(M.bonusAtaque(L.A, L.p, 'soco', 0, L.i, {}).b, b + 1);
  M.fimTurno(L.A, L.p); assert.equal(M.bonusEfeito(L.p, 'dado'), 1); M.fimTurno(L.A, L.p); assert.equal(M.bonusEfeito(L.p, 'dado'), 0);
});
test('tufão: no olho do tufão o alvo leva −1 em tudo e passa depois do turno dele', () => {
  const L = luta(), b = M.bonusAtaque(L.A, L.i, 'soco', 0, L.p, {}).b; usa(L, 'Taiton: Taifū no Me', { alvos: ['i', 'j'] });
  assert.equal(M.bonusAtaque(L.A, L.i, 'soco', 0, L.p, {}).b, b - 1); assert.equal(M.bonusEfeito(L.j, 'dado'), -1); M.fimTurno(L.A, L.i); assert.equal(M.bonusEfeito(L.i, 'dado'), 0);
});

/* ---------- faixa ---------- */
function medias(L) {
  const R = {};
  for (const j of L) {
    const h = S.preset({ n: j[1] }), e = S.JT_EFEITOS[j[1]] || {}; if (!['jutsu', 'tecnica'].includes(h.tipo) || e.semDano || e.distintos || S.JT_FX[j[1]]?.tipo === 'habil' || j[1] === 'Hijutsu: Mushidama') continue;
    const X = luta(); if (j[1] === 'Kirin') X.A.katonUsado = true;
    const ac = acaoDe({ n: j[1] }, X, { dAtk: 0, def: { i: { tipo: 'esquiva' } } }), p = M.previa(X.A, X.p, ac, X.i), k = h.tipo + ' ' + j[2];
    (R[k] ||= []).push({ d: p.dano.acerto, a: p.pr.acerto, ck: M.custoAcao(X.p, ac), c: (h.conds || []).length });
  }
  return Object.fromEntries(Object.entries(R).map(([k, v]) => [k, { n: v.length, ...Object.fromEntries(['d', 'a', 'ck', 'c'].map((q) => [q, +(v.reduce((t, x) => t + x[q], 0) / v.length).toFixed(1)])) }]));
}
test('média por rank perto das antigas: dano, acerto, custo e controle', () => {
  const a = medias(velhos), b = medias(novos); if (process.env.VER) console.log(JSON.stringify({ antigas: a, novas: b }, null, 1));
  let n = 0;
  for (const k of Object.keys(b)) { const v = a[k], x = b[k]; if (!v) continue; n++;
    assert.ok(Math.abs(x.d / v.d - 1) <= .1, `${k}: dano ${x.d} contra ${v.d}`); assert.ok(x.a - v.a <= 5, `${k}: acerto ${x.a} contra ${v.a}`); assert.equal(x.ck, v.ck, k); assert.ok(x.c - v.c <= .75, `${k}: condições ${x.c} contra ${v.c}`); }
  assert.ok(n >= 7, String(n));
});

/* ---------- trava ---------- */
test('raro só aparece pra quem tem no sangue ou na afinidade; fora de kit e escolha inicial', () => {
  const pode = (f) => novos.filter((j) => S.jtLiberado(j, f)).map((j) => j[0]);
  for (const cla of S.CLAS.map((c) => c.id)) {
    const L = new Set(pode({ cla, afin: 'Katon · Suiton · Fūton · Raiton · Doton' }));
    assert.deepEqual([...L], { yuki: ['hyoton'], kazekage: ['jiton'] }[cla] || [], cla);
  }
  for (const [afin, id] of [['Shōton', 'shouton'], ['Cristal', 'shouton'], ['Kōton', 'aco'], ['Jinton', 'po'], ['Jinton (Veloz)', 'veloz'], ['Enton', 'enton'], ['Katon · Taiton', 'taiton'], ['Mokuton', 'mokuton'], ['yoton', 'yoton']])
    assert.deepEqual([...new Set(pode({ cla: 'semcla', afin }))], [id], afin);
  for (const f of [{ cla: 'semcla', cls: 'nin', afin: S.ELEMENTOS.map((e) => e.jp || e.n).join(' · ') }, { cla: 'yuki', cls: 'nin', afin: '' }])
    for (const L of [S.jutsusKit(f), S.opcoesJutsuInicial(f), kitServidor(f), opcoesServidor(f)]) assert.ok(!L.some((j) => Object.hasOwn(S.JT_RARO, j[1])));
  assert.ok(S.jtLiberado(JT.find((j) => j[1] === 'Satetsu Kesshū'), { cla: 'kazekage', afin: '' }));
});

test('trava fechada por padrão: cada elemento fora dos cinco básicos só abre pra quem tem, mesmo sem técnica cadastrada', () => {
  const raros = S.ELEMENTOS.filter((e) => e.g !== 'b'); assert.equal(S.ELEMENTOS.length, 52); assert.equal(raros.length, 47);
  const todos = S.CLAS.map((c) => ({ cla: c.id, afin: 'Katon · Suiton · Fūton · Raiton · Doton' }));
  for (const e of raros) {
    const g = e.id === 'yinyang' ? 'yy' : e.id, j = [g, 'Técnica que ainda não existe', 'C', ''];
    for (const f of todos) assert.equal(S.jtLiberado(j, f), f.cla === { hyoton: 'yuki', jiton: 'kazekage' }[g], e.id + ' ' + f.cla);
    for (const afin of [e.n, e.jp, e.id].filter((x) => x && S.EL_RARO[S.chaveElemento(x)] === g)) assert.ok(S.jtLiberado(j, { cla: 'semcla', afin: 'Katon · ' + afin }), e.id + ' ' + afin);
    assert.ok(S.jtLiberado(j, { cla: 'semcla', afin: e.n }), e.id);
  }
  assert.ok(!S.jtLiberado(['grupo-novo', 'x', 'D', ''], { cla: 'semcla', afin: 'Katon' }));
});

test('servidor: ficha nova de player não nasce com raro escrito à mão', () => {
  assert.equal(afinDeNascenca({ cla: 'semcla', afin: 'Katon · Enton · Yin e Fūton' }), 'Katon · Fūton');
  assert.equal(afinDeNascenca({ cla: 'senju', afin: 'Suiton · Mokuton · Areia' }), 'Suiton · Mokuton');
  assert.equal(afinDeNascenca({ cla: 'yuki', afin: 'Suiton · Fūton · Hyōton' }), 'Suiton · Fūton · Hyōton');
});

test('servidor conhece o lote, barra o player e aceita quando o mestre ensina', async () => {
  for (const j of novos) assert.ok(servidor.JT.some((x) => x[1] === j[1]), j[1] + ' fora do catálogo do servidor: rode o build');
  const m = new Map(); let e = 0;
  const store = { get: async (k) => m.get(k)?.data ?? null, getMetadata: async (k) => m.get(k), getWithMetadata: async (k) => structuredClone(m.get(k) ?? null),
    async set(k, v) { return this.setJSON(k, v); }, async setJSON(k, data, o = {}) { const a = m.get(k); if (o.onlyIfNew && a || o.onlyIfMatch && a?.etag !== o.onlyIfMatch) return { modified: false }; m.set(k, { data: structuredClone(data), etag: String(++e), metadata: {} }); return { modified: true }; } };
  const token = 'mestre-de-teste-nao-real', prova = '3'.repeat(64), perfil = 'u' + prova.slice(0, 16);
  await store.setJSON('mestre:aparelhos', [{ h: hashChave(token) }]); await store.setJSON('credencial:' + perfil, { hash: createHash('sha256').update(prova).digest('hex') });
  const f = { id: 'f1', nome: 'Aoi', dono: perfil, cla: 'semcla', cls: 'nin', nivel: 20, afin: 'Suiton', iniOk: 1, jutsus: [{ n: 'Mizurappa', m: 'Iniciante', a: 0, ma: 0 }], em: 1 };
  await store.setJSON('dados:fichas', { v: [f], apagadas: {} });
  const dados = criarDados(() => store), manda = (b) => dados(new Request('https://kon.test/api/dados', { method: 'POST', body: JSON.stringify(b) }));
  const com = { ...f, jutsus: [...f.jutsus, { n: 'Shōton: Suishōtō', m: 'Iniciante', a: 0, ma: 0 }], em: 2 };
  await manda({ k: 'fichas', fichas: [{ ...f, id: 'f2', afin: 'Suiton · Enton' }], perfil, prova }); assert.equal((await store.get('dados:fichas')).v.find((x) => x.id === 'f2').afin, 'Suiton');
  const r = await (await manda({ k: 'fichas', fichas: [com], perfil, prova })).json(); assert.ok(r.jutsusBarrados);
  assert.equal((await store.get('dados:fichas')).v[0].jutsus.length, 1);
  const base = (await store.get('dados:fichas')).v[0].em, rm = await (await manda({ k: 'fichas', fichas: [{ ...com, _base: base, em: base + 1 }], mestre: token })).json();
  assert.deepEqual(rm.recusadas, []);
  assert.deepEqual((await store.get('dados:fichas')).v[0].jutsus.map((j) => j.n), ['Mizurappa', 'Shōton: Suishōtō']);
});

test('o contrato recusa técnica fora da faixa ou com texto que promete demais', () => {
  const ok = { el: 'po', n: 'Teste', r: 'B', tipo: 'jutsu', d: 'Uma luz.', alc: '5 m', alv: '1 inimigo', contra: 'Sair.' };
  assert.doesNotThrow(() => S.jtConfere(ok));
  for (const [x, re] of [[{ ignora: .5 }, /ignora/], [{ conds: ['Preso'] }, /forte/], [{ d: 'Deixa Cego.' }, /Cego/], [{ el: 'inventado' }, /elemento/], [{ n: 'Chidori' }, /existe/], [{ noAlvo: { resist: -50, t: 2 }, recarga: 2 }, /noAlvo/], [{ dano: 9 }, /desconhecido/], [{ r: 'D', conds: ['Atordoado'], recarga: 3 }, /forte/], [{ projeteis: 5, mult: .5 }, /proj/]])
    assert.throws(() => S.jtConfere({ ...ok, ...x }), re, JSON.stringify(x));
});
