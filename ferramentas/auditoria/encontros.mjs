/* Simula, no motor de verdade, o grupo do site contra os modelos do banco e contra as lutas de um arquivo de arco ou saga.
   O arquivo do mestre fica fora do repositório: passe o caminho. Nada dele é gravado aqui.
   Robô: cada um usa o melhor golpe que consegue pagar no inimigo mais ferido. Gente na mesa joga melhor (item, cura, defesa, terreno).
   Uso: LUTAS=100 node ferramentas/auditoria/encontros.mjs [arquivo.json ...]
   TIME=Kyomi,Shiro,Kyoko  SO=pedaço do id  ALIADOS=0 tira os aliados NPC  RECUO=0.4 para quando o chefe chega nessa vida  MODELOS=1 roda o banco  RANKMAX=B limita o aliado */
import { readFileSync } from 'node:fs';
import { S } from './base.mjs';
const { M } = S, E = process.env, N = +(E.LUTAS || 100), copia = (o) => JSON.parse(JSON.stringify(o)), RK = ['D', 'C', 'B', 'A', 'S'];
const FICHAS = JSON.parse(readFileSync(new URL('../fichas-site.json', import.meta.url), 'utf8'));
const TIME = (E.TIME || 'Kyomi,Shiro,Kyoko').split(',').map((n) => FICHAS.find((f) => f.nome === n) || S.BANCO_FICHAS[n]).filter(Boolean);
const chefia = (L, ch) => { const cn = +ch && S.CHEFE_NIVEIS[ch - 1]; if (cn) { L.chefe = true; L.st.vidaMax = Math.round(L.st.vidaMax * cn.vida); L.vida = L.st.vidaMax; if (cn.acao) L.st.acoes = Math.min(4, (L.st.acoes || 1) + 1); } return L; };
let seq = 0;
export function poe({ ficha, n, nv, t, chefe, vida, mult }, lado) {
  const f = ficha && copia(ficha), L = f ? chefia(S.lutadorDeFicha(f, lado), chefe) : S.npc(n, nv, t || 'tai', lado, chefe || 0);
  L.__f = f || L.fichaNpc; L.id = 'z' + ++seq; if (vida && !f) L.vida = L.st.vidaMax = vida; if (mult > 0) { L.vida = L.st.vidaMax = Math.round(L.st.vidaMax * mult); L.alvoRecuo = 1; } return L;
}
const golpes = (f) => [{ tipo: 'soco', rank: 'C', nomeTec: 'Soco' }, { tipo: 'arma', rank: 'C', nomeTec: 'Arma' }, ...(f?.jutsus || []).map((j) => S.presetJutsu(j)).filter((h) => ['jutsu', 'genjutsu', 'tecnica', 'arma'].includes(h.tipo))];
function melhor(A, a, d) {
  let b = null;
  for (const ac of (a.__g ||= golpes(a.__f))) {
    if (M.recargaDe(a, ac)) continue; const v = M.previa(A, a, { ...ac, autor: a.id, alvos: [d.id], def: { [d.id]: { tipo: 'esquiva' } } }, d); if (v.custo > a.ck) continue;
    const x = (v.pr.acerto * (v.dano.acerto || 0) + v.pr.raspao * (v.dano.raspao || 0)) / 100; if (Number.isNaN(x)) throw new Error('dano inválido: ' + ac.nomeTec); if (!b || x > b.x) b = { ac, x };
  }
  return b?.ac;
}
export function luta(As, Is, { clima, recuo = 0 } = {}) {
  const A = M.novaArena('s'); A.comb = [...As.map((s) => poe(s, 'a')), ...Is.map((s) => poe(s, 'i'))]; A.mesa = { pos: {}, terreno: [], clima }; M.iniciar(A);
  const vivos = (l) => A.comb.filter((c) => c.lado === l && c.vida > 0 && !c.caido), chefe = recuo && A.comb.find((c) => c.lado === 'i' && (c.chefe || c.alvoRecuo)); let g = 0, fim = 0;
  while (g++ < 500 && vivos('a').length && vivos('i').length && !fim) {
    const eu = M.daVez(A);
    if (eu && eu.vida > 0 && !eu.caido) for (let k = 0; k < 4 && !fim; k++) {
      const al = vivos(eu.lado === 'a' ? 'i' : 'a').sort((x, y) => x.vida - y.vida)[0], ac = al && melhor(A, eu, al); if (!ac) break;
      const r = M.agir(A, { ...ac, autor: eu.id, alvos: [al.id], dAtk: M.d20(), def: { [al.id]: { tipo: Math.random() < .5 ? 'esquiva' : 'bloqueio', d: M.d20() } } }); if (!r?.ok) break;
      if (chefe && chefe.vida <= chefe.st.vidaMax * recuo) fim = 1;
    }
    M.proximo(A);
  }
  return { v: fim || (!vivos('i').length && vivos('a').length > 0) ? 1 : 0, c: A.comb.filter((c) => c.lado === 'a' && (c.vida <= 0 || c.caido)).length, r: A.rodada };
}
export function roda(nome, As, Is, o) { const R = { v: 0, c: 0, r: 0 }; for (let i = 0; i < N; i++) { const x = luta(As, Is, o); for (const k in R) R[k] += x[k]; } return { luta: nome, 'vence%': Math.round(100 * R.v / N), caidos: +(R.c / N).toFixed(1), rodadas: +(R.r / N).toFixed(1) }; }
const G = TIME.map((ficha) => ({ ficha })), T = [], so = E.SO || '';
if (E.MODELOS) for (const x of S.BANCO_NPC.flatMap(([, L]) => L)) if (x.id.includes(so) && x.nv <= +(E.NVMAX || 45)) { const f = S.fichaDoModelo(x); T.push({ nv: x.nv, ...roda(x.id + ' ×' + (E.QTD || x.qtd || 1), G, Array.from({ length: +(E.QTD || x.qtd || 1) }, () => ({ ficha: f, n: x.nome, nv: x.nv, t: x.tipo, chefe: x.chefe }))) }); }
for (const arq of process.argv.slice(2)) {
  const c = JSON.parse(readFileSync(arq, 'utf8')), limita = (f) => (E.RANKMAX && f ? { ...f, jutsus: f.jutsus.filter((j) => RK.indexOf(S.infoJutsu(j.n)?.[2]) <= RK.indexOf(E.RANKMAX)) } : f);
  const acha = (s) => { const p = c.pessoas.find((q) => (s.p ? q.id === s.p : q.n === (s.cofre || s.n))), q = p?.cofre || {}; const it = { nome: p?.n || s.n, estilo: s.t || q.estilo, ...q, nv: s.nv || q.nv || 12 };
    const banco = Object.values(S.BANCO_FICHAS).find((f) => !q.ficha && f.nome.split(' ')[0] === (p?.n || '').split(' ')[0]);
    return Array.from({ length: s.qtd || 1 }, () => ({ ficha: q.ficha || (s.banco && S.BANCO_CANON[s.banco]) || banco, n: it.nome, nv: it.nv, t: it.estilo, chefe: s.chefe ?? q.chefe, vida: q.vida, mult: s.vidaX })); };
  for (const L of c.lutas) if (L.id.includes(so) && L.inimigos?.length) {
    const al = E.ALIADOS === '0' ? [] : (L.aliados || []).filter((s) => !s.fora && !s.civil).flatMap(acha).map((s) => ({ ...s, ficha: limita(s.ficha) })), ini = L.inimigos.filter((s) => !s.oculto && !/ fora$/.test(s.se || '') && !(E.SEOPC && s.opcional)).flatMap(acha);
    T.push(roda(L.id, [...G, ...al], ini, { clima: L.clima, recuo: ini.some((s) => +s.chefe || s.mult) ? +(E.RECUO || 0) : 0 }));
  }
}
if (T.length) console.table(T);
