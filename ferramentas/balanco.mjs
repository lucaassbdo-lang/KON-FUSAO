/* Teste de balanceamento do KON//FUSÃO.
   Roda o motor de verdade (index.html no Chrome sem tela) com as fichas do site (ferramentas/fichas-site.json),
   genins canônicos e inimigos gerados, e mede:
   1. quanto cada +1 de situação (terreno, combo, noite…) muda a chance de acerto, e qual teto segura um genin
      bem posicionado sem atropelar um chūnin;
   2. quanto o Controle Total e o Refino rendem em jutsu afinado (dano por ação e dano por chakra);
   3. o pior caso do custo de chakra empilhado (fadiga, lesão, controle, tenketsu);
   4. mil lutas 1 contra 1 com e sem os tetos.
   Uso: node ferramentas/balanco.mjs  (escreve fonte/balanco-dados.js, que o Guia Shinobi mostra) */
import { chromium } from '../node_modules/playwright-core/index.mjs';
import { readFileSync, writeFileSync } from 'node:fs';
const raiz = new URL('..', import.meta.url).pathname;
const FICHAS = JSON.parse(readFileSync(raiz + 'ferramentas/fichas-site.json', 'utf8'));
const LUTAS = +(process.env.LUTAS || 1000);

const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
const p = await b.newPage();
p.on('pageerror', (e) => console.error('erro na página:', e.message));
await p.addInitScript(() => { localStorage.setItem('konfusao.cfg', JSON.stringify({ som: false, semIntro: 1, tutorial: 1, loginAdiado: 1, donoVisto: 1 })); });
await p.goto('file://' + raiz + 'index.html');
await p.waitForFunction(() => window.__SIM && typeof MOTOR !== 'undefined', null, { timeout: 20000 });

const R = await p.evaluate(({ FICHAS, LUTAS }) => {
  const S = window.__SIM, M = MOTOR, C = S.canon;
  const canonGenin = Object.values(C).filter((f) => f.patente === 'Genin');
  const genins = [...FICHAS, ...canonGenin];
  const pct = (x) => Math.round(x * 1000) / 10;
  const arena = (a, d) => { const A = M.novaArena('sim'); A.comb = [a, d]; A.mesa = { pos: {}, terreno: [] }; A.ordem = [a.id, d.id]; A.vez = 0; A.rodada = 1; return A; };
  /* melhor ação ofensiva de um lutador contra um alvo (pela prévia) */
  const acoesDe = (c, f) => {
    const L = [{ tipo: 'soco', rank: 'C', nomeTec: 'Soco' }];
    for (const j of (f?.jutsus || [])) { const h = S.preset(j); if (['jutsu', 'genjutsu', 'tecnica', 'arma'].includes(h.tipo)) L.push({ tipo: h.tipo, rank: h.rank, nomeTec: j.n, maestria: j.m, elem: h.elem }); }
    return L;
  };
  /* bônus de situação entra DEPOIS do teto de +5 dos bônus fixos, igual terreno/combo/noite no motor */
  const esperado = (A, a, d, ac, sit = 0) => {
    a.aj = { ...(a.aj || {}), atk: sit };
    const pv = M.previa(A, a, { ...ac, autor: a.id, alvos: [d.id], def: { [d.id]: { tipo: 'esquiva' } } }, d);
    a.aj.atk = 0;
    const pr = pv.pr, D = pv.dano;
    const acerto = (pr.acerto + pr.raspao * 0.5) / 100;
    const dano = (pr.acerto * (D.acerto || 0) + pr.raspao * (D.raspao || 0)) / 100;
    return { acerto, dano, custo: pv.custo, b: pv.atk.b };
  };
  const melhor = (A, a, d, f, extra) => acoesDe(a, f).map((ac) => ({ ac, ...esperado(A, a, d, ac, extra) })).filter((x) => x.custo <= a.ck).sort((x, y) => y.dano - x.dano)[0];

  /* ---------- 1. curva do bônus de situação ---------- */
  const tiers = [
    ['Genin', genins, [['mesmo patamar', 18]]],
    ['Chūnin', [26, 35, 45].flatMap((nv) => ['tai', 'nin', 'ken', 'gen'].map((t) => ({ npc: [t, nv] }))), [['mesmo patamar', 35]]],
    ['Jōnin', Object.values(C).filter((f) => f.patente === 'Jounin'), [['mesmo patamar', 55]]],
    ['Kage', Object.values(C).filter((f) => f.patente === 'Kage'), [['mesmo patamar', 90]]],
  ];
  const curva = {};
  for (const [tier, atacantes, alvos] of tiers) {
    curva[tier] = {};
    for (const [nomeAlvo, nvAlvo] of alvos) {
      const linha = [];
      for (let k = 0; k <= 6; k++) {
        let soma = 0, n = 0;
        for (const x of atacantes) for (const t of ['tai', 'nin', 'ken', 'shi']) {
          const a = x.npc ? S.npc('A', x.npc[1], x.npc[0], 'a') : S.lutador(x, 'a'), d = S.npc('D', nvAlvo, t, 'i');
          const A = arena(a, d), m = melhor(A, a, d, x.npc ? a.fichaNpc : x, k);
          if (m) { soma += m.acerto; n++; }
        }
        linha.push(pct(soma / Math.max(1, n)));
      }
      curva[tier][nomeAlvo] = linha;
    }
  }

  /* ---------- 2. controle de chakra em jutsu afinado ---------- */
  const base = { nome: 'Teste', cla: 'semcla', cls: 'nin', nivel: 30, livres: { nin: 40, cha: 40, con: 20, agi: 10 }, clsp: {}, perks: {}, jutsus: [{ n: 'Gōkakyū', m: 'Intermediário' }] };
  const alvo = () => S.npc('Alvo', 30, 'tai', 'i');
  const ctrl = {};
  /* cada caminho com um jutsu afinado com ele, mesmo rank e mesmo elemento: só o controle muda */
  for (const ramo of ['', 'refino', 'total']) for (const m of ramo ? [0, 1, 2] : [0]) {
    const a = S.lutador({ ...base, ctrl: ramo ? { ramo, m } : null }, 'a'), d = alvo(), A = arena(a, d);
    const e = esperado(A, a, d, { tipo: 'jutsu', rank: 'C', nomeTec: ramo === 'refino' ? 'Chidori' : 'Gōkakyū', maestria: 'Intermediário', elem: 'katon' });
    ctrl[(ramo || 'sem') + (ramo ? m : '')] = { dano: Math.round(e.dano), custo: e.custo, porChakra: Math.round(e.dano / Math.max(1, e.custo) * 100) / 100, b: e.b };
  }

  /* ---------- 3. custo empilhado (pior caso) ---------- */
  const custoPior = (() => {
    const f = { ...base, ctrl: { ramo: 'refino', m: 0 } }, a = S.lutador(f, 'a');
    const semNada = M.custoDetalhe('jutsu', 'B', a, 'Intermediário', 'Gōkakyū').final;
    a.fadiga = { n: 'Gōkakyū', k: 5 }; a.lesoes = ['Chakra instável'];
    const pior = M.custoDetalhe('jutsu', 'B', a, 'Intermediário', 'Gōkakyū');
    return { normal: semNada, pior: pior.final, vezes: Math.round(pior.final / semNada * 100) / 100, passos: pior.passos };
  })();

  /* ---------- 4. lutas 1x1 (monte carlo) ---------- */
  const luta = (fa, fd, extraA) => {
    const a = fa.npc ? S.npc(fa.nome, fa.npc[1], fa.npc[0], 'a') : S.lutador(fa, 'a'), d = fd.npc ? S.npc(fd.nome, fd.npc[1], fd.npc[0], 'i') : S.lutador(fd, 'i');
    const A = arena(a, d);M.iniciar(A);
    for (let i = 0; i < 80 && a.vida > 0 && d.vida > 0; i++) {
      const eu = M.daVez(A); if (!eu) break; const ele = eu === a ? d : a, f = eu === a ? (fa.npc ? a.fichaNpc : fa) : (fd.npc ? d.fichaNpc : fd);
      const m = melhor(A, eu, ele, f, eu === a ? extraA : 0);
      if (m) eu.aj = { atk: eu === a ? extraA : 0 }; M.agir(A, { ...m.ac, autor: eu.id, alvos: [ele.id], dAtk: M.d20(), def: { [ele.id]: { tipo: 'esquiva', d: M.d20() } } });
      M.proximo(A);
    }
    return { venceu: d.vida <= 0 && a.vida > 0, rodadas: A.rodada };
  };
  const duelos = {};
  const pares = [['Genin do site × Chūnin (nv 35)', FICHAS, { npc: ['tai', 35], nome: 'Chūnin' }], ['Genin do site × Genin (nv 16)', FICHAS, { npc: ['nin', 16], nome: 'Genin' }]];
  for (const [nome, As, D] of pares) for (const extra of [0, 1, 2, 3, 4, 6]) {
    let v = 0, r = 0; const n = Math.ceil(LUTAS / As.length);
    for (const fa of As) for (let i = 0; i < n; i++) { const x = luta(fa, D, extra); v += x.venceu; r += x.rodadas; }
    (duelos[nome] ||= []).push({ extra, vitoria: pct(v / (n * As.length)), rodadas: Math.round(r / (n * As.length) * 10) / 10 });
  }
  return { curva, ctrl, custoPior, duelos, fichas: FICHAS.map((f) => f.nome), quando: new Date().toISOString().slice(0, 10) };
}, { FICHAS, LUTAS });
await b.close();

/* ---------- escolhe os tetos a partir do teste ----------
   Situação (terreno, combo, noite…): o maior +k em que o atacante bem posicionado ainda não passa de 65% de acerto
   em quem está UM patamar acima. Assim o teto vai abrindo de tico em tico com a patente. */
const LIMITE = { Genin: 10, 'Chūnin': 15, 'Jōnin': 15, Kage: 18 }; /* pontos percentuais a mais de acerto que a situação pode dar */
const teto = {};
for (const [tier, alvos] of Object.entries(R.curva)) {
  const L = Object.values(alvos)[0], base = L[0];
  let k = 0; while (k < 6 && L[k + 1] - base <= LIMITE[tier]) k++;
  teto[tier] = Math.max(1, k);
}
/* garante que só cresce com a patente */
const ordem = ['Genin', 'Chūnin', 'Jōnin', 'Kage'];
for (let i = 1; i < ordem.length; i++) teto[ordem[i]] = Math.max(teto[ordem[i]], teto[ordem[i - 1]]);
/* Controle Total: o bônus de dano somado (geral + afinado) não passa do quanto o Refino rende a mais em dano por chakra */
/* Controle Total: em cada maestria, o bônus de dano somado (geral + afinado) fica no máximo igual ao que o Refino
   da mesma maestria rende a mais em dano por chakra. Os dois caminhos valem o mesmo, de jeitos diferentes. */
const c = R.ctrl, ganhoRefino = [0, 1, 2].map((m) => Math.round((c['refino' + m].porChakra / c.sem.porChakra - 1) * 100) / 100);
const tetoTotal = ganhoRefino.map((g, i) => Math.max([0.1, 0.15, 0.2][i], Math.min(0.4, g)));
for (let i = 1; i < 3; i++) tetoTotal[i] = Math.max(tetoTotal[i], tetoTotal[i - 1]);
/* custo empilhado: situação (fadiga, lesão, controle, tenketsu) mexe no máximo de −40% a +60% */
const R2 = { ...R, limite: LIMITE, teto, tetoTotal, ganhoRefino, custoBanda: [-0.4, 0.6] };
writeFileSync(raiz + 'fonte/balanco-dados.js', '/* gerado por ferramentas/balanco.mjs, não editar na mão */\nconst BALANCO=' + JSON.stringify(R2) + ';\n');
console.log(JSON.stringify(R2, null, 1));
