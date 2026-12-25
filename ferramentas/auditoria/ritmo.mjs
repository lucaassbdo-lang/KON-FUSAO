/* Ritmo da campanha medido no código: nível, atributo, experiência e usos por luta. Tudo aqui é ESTIMATIVA de simulação, sem log de mesa.
   Uso: node ferramentas/auditoria/ritmo.mjs [fichas.json]   (LUTAS=200) */
import { readFileSync } from 'node:fs';
import { S, media } from './base.mjs';
const { M } = S, N = +(process.env.LUTAS || 200);
const xpProx = (nv) => 100 + 25 * nv, xpDe = (nv, chefe) => 10 * nv * (chefe ? 2 : 1); /* iguais a fonte/arena-fim.js:5-6 */
const fichas = JSON.parse(readFileSync(process.argv[2] || new URL('../fichas-site.json', import.meta.url), 'utf8'));
console.log('experiência por nível (inimigos do mesmo nível derrubados):');
for (const nv of [10, 14, 15, 20, 25, 35, 45]) console.log(`  nv ${nv}: faltam ${xpProx(nv)} · inimigo dá ${xpDe(nv)} (chefe ${xpDe(nv, 1)}) · sozinho ${(xpProx(nv) / xpDe(nv)).toFixed(1)} · dividido por 3 ${(3 * xpProx(nv) / xpDe(nv)).toFixed(1)}`);
let soma = 0; for (let n = 14; n < 15; n++) soma += xpProx(n);
console.log('missões do arco inicial: níveis por missão', S.MISSOES_ARCO.map((m) => m.nome + ' +' + m.niveis).join(' · '), '= +' + S.MISSOES_ARCO.reduce((t, m) => t + m.niveis, 0));
console.log('menor nível em que cada classe com foco total em Chakra chega aos requisitos (pontos da classe + 3 ou 5 livres por nível + clã):');
for (const c of S.CLS) for (const cla of ['semcla', 'uzumaki', 'uchiha']) { const C = S.CLAS.find((x) => x.id === cla), porNv = (C.livre ? 5 : 3) + (C.fx.cha || 0), ini = c.at.includes('cha') ? (c.pts || 30) : 0; const nv = (alvo) => Math.max(1, Math.ceil((alvo - ini) / porNv)); console.log(`  ${c.id}/${cla}: Chakra 20 no nv ${nv(20)}, Chakra 40 no nv ${nv(40)}`); }
/* lutas: grupo de até 3 fichas contra 3 modelos do mesmo nível, cada um usa o melhor jutsu que consegue pagar, senão soco/arma */
const melhor = (A, a, f) => { const alvo = A.comb.filter((c) => c.lado !== a.lado && !c.caido).sort((x, y) => x.vida - y.vida)[0]; if (!alvo) return null;
  const L = [{ tipo: a.st.arma > a.st.soco ? 'arma' : 'soco', rank: 'C', nomeTec: '' }]; for (const j of f?.jutsus || []) { const h = S.presetJutsu(j); if (['jutsu', 'genjutsu', 'tecnica'].includes(h.tipo)) L.push({ ...h }); }
  return L.map((ac) => { const acao = { ...ac, autor: a.id, alvos: [alvo.id], def: { [alvo.id]: { tipo: 'esquiva' } } }; const p = M.previa(A, a, acao, alvo); return { acao, custo: p.custo, v: ((p.pr?.acerto || 0) * (p.dano?.acerto || 0) + (p.pr?.raspao || 0) * (p.dano?.raspao || 0)) }; }).filter((x) => x.custo <= a.ck).sort((x, y) => y.v - x.v); };
const R = {};
for (let k = 0; k < N; k++) {
  const A = M.novaArena('r'), F = new Map(), nv = Math.round(media(fichas.map((f) => f.nivel)));
  for (const f of fichas.slice(0, 3)) { const l = S.lutadorDeFicha(f, 'a'); l.id = 'p' + f.id; F.set(l.id, f); A.comb.push(l); }
  ['tai', 'nin', 'ken'].forEach((t, i) => { const l = S.npc('I' + i, nv, t, 'i', 0, ['Kawarimi', 'Mizurappa']); l.id = 'i' + i; F.set(l.id, l.fichaNpc); A.comb.push(l); });
  M.iniciar(A); let g = 0; const u = {};
  while (g++ < 600 && A.comb.some((c) => c.lado === 'a' && !c.caido) && A.comb.some((c) => c.lado === 'i' && !c.caido)) {
    const c = M.daVez(A); let t = 0;
    while (c && !c.caido && M.acoesDe(c) > (c.seq || 0) && t++ < 6) { const L = melhor(A, c, F.get(c.id)); if (!L?.length) break; let ok = false; for (const x of L) { const r = M.agir(A, x.acao); if (r.ok) { ok = r; if (c.lado === 'a' && x.acao.nomeTec) (u[c.id] ||= {})[x.acao.nomeTec] = (u[c.id][x.acao.nomeTec] || 0) + 1; if (c.lado === 'a') (u[c.id] ||= {})._ = (u[c.id]._ || 0) + 1; break; } } if (!ok || ok.fimTurno) break; }
    M.proximo(A);
  }
  (R.rodadas ||= []).push(A.rodada); (R.venceu ||= []).push(A.comb.some((c) => c.lado === 'a' && !c.caido) ? 1 : 0);
  for (const [id, x] of F) if (id[0] === 'p') { const z = (R[x.nome] ||= { acoes: [], jutsus: [] }); z.acoes.push(u[id]?._ || 0); z.jutsus.push(Object.entries(u[id] || {}).filter(([n]) => n !== '_').reduce((t, [, v]) => t + v, 0)); }
}
console.log(`${N} lutas 3 contra 3 no mesmo nível: ${media(R.rodadas)} rodadas em média, grupo vence ${Math.round(100 * media(R.venceu))}%`);
for (const [n, z] of Object.entries(R)) if (z.acoes) console.log(`  ${n}: ${media(z.acoes)} ações por luta, ${media(z.jutsus)} delas com técnica nomeada`);
