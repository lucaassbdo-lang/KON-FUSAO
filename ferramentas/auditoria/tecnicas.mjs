/* Duelo espelhado: dois lutadores iguais, só um deles tem a técnica testada. 50% = não muda nada.
   Mostra se uma técnica com efeito (bloqueio de chakra, dreno em área, golpe de lâmina lendária) vale muito mais que uma do mesmo rank.
   Uso: LUTAS=200 node ferramentas/auditoria/tecnicas.mjs [nível] */
import { S } from './base.mjs';
const { M } = S, N = +(process.env.LUTAS || 200), nv = +(process.argv[2] || 50);
const base = { nome: 'T', cla: 'semcla', nivel: nv, perks: {}, itens: [], assin: 1 };
const nin = { ...base, cls: 'nin', livres: { nin: nv, cha: nv, con: nv * .6 | 0, agi: nv * .4 | 0 }, clsp: { nin: 15, cha: 15 } }, ken = { ...base, cls: 'ken', livres: { tai: nv, agi: nv, con: nv * .6 | 0, cha: nv * .4 | 0 }, clsp: { tai: 15, agi: 15 } };
const luta = (f, golpes, extra, n) => {
  const mk = (id, lado) => { const L = S.lutadorDeFicha(JSON.parse(JSON.stringify(f)), lado); L.id = id; return L; };
  const A = M.novaArena('d'), a = mk('a', 'a'), b = mk('b', 'i'); A.comb = [a, b]; A.ini = n % 2 ? 'i' : 'a'; A.mesa = { pos: {}, terreno: [] }; M.iniciar(A);
  for (let k = 0; k < 120 && a.vida > 0 && b.vida > 0; k++) {
    const eu = M.daVez(A), ele = eu === a ? b : a;
    if (eu && !eu.caido) for (let q = 0; q < 4 && ele.vida > 0; q++) {
      const L = [...golpes.map((h) => ({ h, x: 0 }))], T = eu === a && extra && !M.recargaDe(eu, extra) ? extra : null; let ac = T;
      if (!ac) { let m = -1; for (const { h } of L) { if (M.recargaDe(eu, h)) continue; const v = M.previa(A, eu, { ...h, autor: eu.id, alvos: [ele.id], def: { [ele.id]: { tipo: 'esquiva' } } }, ele); if (v.custo > eu.ck) continue; const x = v.pr.acerto * (v.dano.acerto || 0) + v.pr.raspao * (v.dano.raspao || 0); if (x > m) { m = x; ac = h; } } }
      if (!ac) break; let r = M.agir(A, { ...ac, autor: eu.id, alvos: [ele.id], dAtk: M.d20(), def: { [ele.id]: { tipo: 'esquiva', d: M.d20() } } });
      if (!r?.ok && ac === T) r = M.agir(A, { ...golpes.at(-1), autor: eu.id, alvos: [ele.id], dAtk: M.d20(), def: { [ele.id]: { tipo: 'esquiva', d: M.d20() } } });
      if (!r?.ok) break;
    }
    M.proximo(A);
  }
  return [b.vida <= 0 && a.vida > 0 ? 1 : 0, A.rodada];
};
const roda = (nome, f, golpes, extra) => { let v = 0, r = 0; for (let i = 0; i < N; i++) { const [x, y] = luta(f, golpes, extra, i); v += x; r += y; } return { nome, 'vence%': Math.round(100 * v / N), rodadas: +(r / N).toFixed(1) }; };
const h = (n) => S.presetJutsu({ n, m: 'Intermediário' }), soco = { tipo: 'soco', rank: 'C', nomeTec: 'Soco' }, arma = { tipo: 'arma', rank: 'C', nomeTec: 'Arma' }, T = [];
const comum = [h('Gōkakyū'), soco]; T.push(roda('(espelho nin)', nin, comum, null));
const peso = (n) => (S.JT_EFEITOS[n]?.noAlvo?.ck || S.JT_TATICOS[n]?.controle ? 1 : 0);
for (const j of S.JT) if (process.env.TODAS ? 'AS'.includes(j[2]) : j[2] === 'A' && (peso(j[1]) || S.presetJutsu({ n: j[1] }).tipo === 'controle')) { const x = h(j[1]); if (['jutsu', 'genjutsu', 'controle', 'tecnica'].includes(x.tipo)) T.push(roda(j[1], nin, comum, x)); }
T.push(roda('(espelho ken)', ken, [arma, soco], null));
if (S.LOJA_GOLPES) for (const g of Object.values(S.LOJA_GOLPES)) T.push(roda(g.n, ken, [arma, soco], { tipo: 'arma', rank: 'C', nomeTec: g.n, conds: [...(g.conds || [])] }));
console.table(T.sort((a, b) => b['vence%'] - a['vence%']));
