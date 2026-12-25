/* Ritmo das maestrias: três perfis jogando no motor de verdade, com a regra de fonte/maestria.js. ESTIMATIVA: não existe log de mesa.
   Suposições: começa no nível 14, +1,6 nível por sessão (missões do arco + experiência de 2 lutas), 3 contra 3 no mesmo nível,
   o mestre confirma o treino na sessão em que a prática e os requisitos fecham.
   Uso: node ferramentas/auditoria/maestria.mjs   (RODADAS=6 LUTAS=2 SESSOES=45) */
import { S, media } from './base.mjs';
const { M } = S, REP = +(process.env.RODADAS || 6), LUTAS = +(process.env.LUTAS || 2), SES = +(process.env.SESSOES || 45), P = S.maeCfg();
const j = (n, m = 'Iniciante', a = 100, ma = 0) => ({ n, m, a, ma });
/* parte dos pontos que vai pra cada atributo (classe e livres) */
const PERFIS = [
  { nome: 'Especialista', cla: 'uchiha', cls: 'nin', ctrl: 'refino', w: { nin: 0.45, cha: 0.3, con: 0.15, men: 0.1 }, wc: { nin: 18, cha: 12 }, jut: ['Mizurappa', 'Suiton: Mizu Shuriken', 'Suiton: Teppōdama', 'Kawarimi'] },
  { nome: 'Baransu', cla: 'semcla', cls: 'bar', ctrl: 'total', w: { tai: 0.2, nin: 0.2, con: 0.2, agi: 0.15, cha: 0.2, gen: 0.05 }, wc: { tai: 10, nin: 10, cha: 8, con: 6, agi: 6 }, jut: ['Gōkakyū', 'Hibashiri', 'Konoha Reppu', 'Kawarimi'] },
  { nome: 'Suporte', cla: 'haruno', cls: 'iya', ctrl: 'refino', w: { nin: 0.4, cha: 0.2, con: 0.25, men: 0.15 }, wc: { nin: 18, cha: 8, men: 4 }, jut: ['Shōsen', 'Chakra no Mesu', 'Kawarimi', 'Hibashiri'] }];
const nova = (p, i) => ({ id: 's' + i, nome: p.nome, cla: p.cla, cls: p.cls, nivel: 14, livres: {}, clsp: { ...p.wc }, perks: {}, afin: 'Katon · Suiton', ctrl: { ramo: p.ctrl, m: 0 }, assin: 0, jutsus: p.jut.map((n) => j(n, 'Iniciante', n === 'Kawarimi' ? 0 : 0)) });
const pontos = (f, p) => { const n = Math.floor(f.nivel) * (p.cla === 'semcla' ? 5 : 3); for (const k in p.w) f.livres[k] = Math.floor(n * p.w[k]); };
const vivo = (c) => c && !c.caido;
function joga(A, c, f, t) { /* um uso: devolve as ações possíveis em ordem de preferência */
  const ini = A.comb.filter((x) => x.lado !== c.lado && vivo(x)).sort((x, y) => x.vida - y.vida)[0], ali = A.comb.filter((x) => x.lado === c.lado && vivo(x)).sort((x, y) => x.vida / x.st.vidaMax - y.vida / y.st.vidaMax)[0]; if (!ini) return [];
  const L = (f?.jutsus || []).filter((x) => x.n !== 'Kawarimi').map((x) => S.presetJutsu(x)), bate = L.filter((h) => ['jutsu', 'genjutsu', 'tecnica'].includes(h.tipo)), O = [];
  const cura = L.find((h) => h.tipo === 'cura'); if (cura && ali.vida < ali.st.vidaMax * 0.8) O.push({ ...cura, alvos: [ali.id] });
  const roda = f?.cls === 'bar' ? bate.concat([{ tipo: 'soco', rank: 'C' }, { tipo: 'arma', rank: 'C' }]) : bate; for (let i = 0; i < roda.length; i++) O.push({ ...roda[(t + i) % roda.length], alvos: [ini.id] });
  O.push({ tipo: c.st.arma > c.st.soco ? 'arma' : 'soco', rank: 'C', alvos: [ini.id] }); return O; }
function luta(F, uso) {
  const A = M.novaArena('s'), nv = Math.floor(F[0].nivel), por = new Map(); F.forEach((f) => { f.nivel0 = f.nivel; f.nivel = nv; const l = S.lutadorDeFicha(f, 'a'); l.id = 'p' + f.id; l.fichaId = f.id; por.set(l.id, f); A.comb.push(l); });
  ['tai', 'nin', 'ken'].forEach((t, i) => { const l = S.npc('I' + i, nv, t, 'i', 0, ['Mizurappa']); l.id = 'i' + i; por.set(l.id, l.fichaNpc); A.comb.push(l); });
  M.iniciar(A); let g = 0; const conta = {};
  while (g++ < 500 && ['a', 'i'].every((q) => A.comb.some((c) => c.lado === q && vivo(c)))) { const c = M.daVez(A); let t = 0;
    while (c && vivo(c) && M.acoesDe(c) > (c.seq || 0) && t++ < 6) { let ok = null; const n = (conta[c.id] ||= { k: 0 }).k;
      for (const o of joga(A, c, por.get(c.id), n)) { const acao = { ...o, autor: c.id, def: Object.fromEntries(o.alvos.filter((id) => A.comb.find((x) => x.id === id).lado !== c.lado).map((id) => [id, { tipo: g % 5 === 0 ? 'kawarimi' : g % 2 ? 'bloqueio' : 'esquiva' }])) }, ctx = S.maeAntes(A, acao), r = M.agir(A, acao); if (r.ok) { ok = r; conta[c.id].k++; S.maeAnota(A, acao, r, ctx, (id) => F.find((f) => f.id === id), P); break; } }
      if (!ok || ok.fimTurno) break; }
    M.proximo(A); }
  for (const f of F) for (const l of A.prat || []) if (l.f === f.id) { const u = (uso[f.nome + '|' + (l.t.startsWith('j:') ? 'jut' : l.t)] ||= { n: 0, g: 0 }); u.n++; u.g += l.g; }
  (uso.rodadas ||= []).push(A.rodada); return A; }
const R = {}, uso = {}; let nL = 0;
for (let r = 0; r < REP; r++) {
  const F = PERFIS.map(nova), antes = F.map(() => ({}));
  for (let s = 1; s <= SES; s++) {
    F.forEach((f, i) => { f.nivel = Math.min(100, 14 + 1.6 * (s - 1)); pontos(f, PERFIS[i]); });
    F.forEach((f, i) => { const cha = S.attrs(f).cha; for (const [m, c, n] of [[1, 20, 15], [2, 40, 35]]) if (!antes[i][m] && cha >= c && f.nivel >= n) { antes[i][m] = s; (R[`${f.nome}|ctrl|${m}`] ||= { s: [], a: [], tr: {} }).a.push(s); } });
    for (let q = 0; q < LUTAS; q++) { const A = luta(F, uso); nL++; for (const f of F) { f.nivel = Math.floor(f.nivel); const a = S.attrs(f); const g = S.maeFecha(f, A, P, a); const S1 = [...(g?.subiu || [])];
      for (const t of S.maeTrilhas(f)) { const E = S.maeEstado(f, t, P, a); if (E && !E.fim) { const falta = E.falta || E.apr < 100 ? 'prática' : E.req.filter((x) => !x.ok && x.k !== 'tr').map((x) => (x.k === 'cha' ? 'Chakra' : 'nível')).join('+'); if (falta) (f.trv ||= {})[t] = falta; if (E.espera) { S.maeTreino(f, t, E.g + 1); S1.push(...S.maeSobe(f, P, a, t)); } } }
      for (const x of S1) { const k = `${f.nome}|${x.t}|${(x.t.startsWith('j:') ? S.maeCfg && ['Iniciante', 'Intermediário', 'Avançado', 'Oculto I', 'Oculto II'] : ['Iniciante', 'Intermediário', 'Avançado']).indexOf(x.pra)}`, z = (R[k] ||= { s: [], a: [], tr: {} }); z.s.push(s); const T = f.trv?.[x.t] || 'prática'; z.tr[T] = (z.tr[T] || 0) + 1; } } }
  }
}
console.log(`${nL} lutas, ${media(uso.rodadas)} rodadas em média`);
console.log('por luta:'); for (const [k, v] of Object.entries(uso)) if (v.n) console.log(`  ${k}: ${(v.n / nL).toFixed(1)} usos, +${(v.g / nL).toFixed(1)}`);
console.log('sessão da promoção (começa no nível 14):'); for (const [k, z] of Object.entries(R).sort()) console.log(`  ${k}: agora ${media(z.s) ?? 'não chega'} (${z.s.length}/${REP})${z.a.length ? ', antes ' + media(z.a) : ''} · trava: ${Object.entries(z.tr).map(([t, n]) => t + ' ' + n).join(', ')}`);
/* custo: quanto da reserva um golpe leva */
console.log('custo com todos os descontos (Ninjutsu, Refino, Controle Refinado III, afinado):');
for (const [nv, m, as, c] of [[14, 'Iniciante', 0, 0], [25, 'Intermediário', 1, 1], [50, 'Avançado', 2, 2]]) { const L = { st: { cls: 'nin', assin: as, ctrl: { ramo: 'refino', m: c }, perks: { 'Controle Refinado': 3 }, vidaMax: 1, ckMax: 1 }, vida: 1, cond: [], usos: {} }; console.log('  nv ' + nv + ': ' + ['D', 'C', 'B', 'A', 'S'].map((r) => `${r} ${M.custo('jutsu', r, L, m, 'Chidori')}`).join(' · ')); }
