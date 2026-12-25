/* Conta técnicas por elemento real (naturezaJutsu), por grupo do JT e pelo prefixo do nome, com média de custo e dano por rank.
   Números medidos no motor com um lutador de referência (nível 20, todo atributo em 40, sem classe, perk nem controle; chakra 4.500; d20 fixo).
   Uso: node ferramentas/auditoria/jutsus.mjs [saida.json] */
import { writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { S, media } from './base.mjs';
const { M } = S, RANKS = ['D', 'C', 'B', 'A', 'S'];
const semAc = (s) => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().trim();
const PREFIXO = new Map(S.ELEMENTOS.map((e) => [semAc(e.jp), e.id]));
const prefixo = (n) => { const m = /^([^\s:]+)\s*(?::|no\s)/.exec(n) || /^(Suiton)\s/.exec(n); return m ? PREFIXO.get(semAc(m[1])) || '' : ''; };
function mede(j) {
  const st = { vidaMax: 1e6, ckMax: 4500, acoes: 4, soco: 400, arma: 400, jut: 720, gen: 480, cura: 600, res: 0, tai: 40, agi: 40, con: 40, cha: 0, nin: 40, genA: 40, men: 40, nivel: 20, cls: '', cla: '', perks: {}, ctrl: null };
  const A = M.novaArena('m'), mk = (id, lado, x = {}) => M.lutador({ id, nome: id, lado, nv: 20, st: { ...st, perks: {} }, ...x });
  const n = mk('n', 'a'); Object.assign(n, { mestreDe: 'p', parceiro: 'ninken' });
  A.comb = [mk('p', 'a'), mk('a', 'a', { vida: 5e5 }), n, mk('i', 'i'), mk('j', 'i')]; A.katonUsado = true; M.iniciar(A);
  let g = 0; while (M.daVez(A)?.id !== 'p' && g++ < 9) M.proximo(A);
  const p = M.achar(A, 'p'), i = M.achar(A, 'i'), a = M.achar(A, 'a'), h = S.presetJutsu({ n: j[1] }), e = S.JT_EFEITOS[j[1]] || {}, t = S.JT_TATICOS[j[1]];
  const alvo = t?.soProprio ? 'p' : ['cura', 'escudo', 'apoio'].includes(h.tipo) ? 'a' : h.tipo === 'habil' && !(e.drena || e.resiste) ? '' : 'i';
  const acao = { ...h, autor: 'p', alvos: alvo ? [alvo] : [], dAtk: 12 }; if (h.tipo === 'habil') acao.custo = M.custo('jutsu', h.rank, p, h.maestria, h.nomeTec);
  const pede = M.acoesPede(p, acao), custo = M.custoAcao(p, acao), r = M.agir(A, acao);
  return { tipo: h.tipo, elem: h.elem, conds: h.conds, acoes: pede, custo, dano: 1e6 - i.vida, cura: a.vida - 5e5, escudo: a.escudo.v, recarga: t?.recarga || 0, ok: r.ok, erro: r.erro || '' };
}
export function auditaJutsus() {
  const L = S.JT.map((j) => ({ nome: j[1], grupo: j[0], rank: j[2], cla: j[4] || '', natureza: S.naturezaJutsu(j), prefixo: prefixo(j[1]), afinado: S.ckAfinado(j[1]), ...mede(j) }));
  const nomes = {}; for (const x of L) nomes[x.nome] = (nomes[x.nome] || 0) + 1;
  const elementos = S.ELEMENTOS.map((e) => {
    const nat = e.id === 'yinyang' ? 'yy' : e.id, T = L.filter((x) => x.natureza === nat || x.prefixo === e.id);
    return { id: e.id, nome: e.jp, classe: e.g, total: T.length, porNatureza: L.filter((x) => x.natureza === nat).length, porPrefixo: L.filter((x) => x.prefixo === e.id).length,
      faltamPra5: Math.max(0, 5 - T.length), porRank: Object.fromEntries(RANKS.map((r) => [r, T.filter((x) => x.rank === r).length])), tecnicas: T.map((x) => x.nome) };
  });
  const porRank = Object.fromEntries(RANKS.map((r) => { const T = L.filter((x) => x.rank === r), D = T.filter((x) => x.dano > 0);
    const de = (tp) => { const Q = T.filter((x) => x.tipo === tp && x.dano > 0); return { n: Q.length, custo: media(Q.map((x) => x.custo)), dano: media(Q.map((x) => x.dano)) }; };
    return [r, { total: T.length, comDano: D.length, semDano: T.length - D.length, custoMedio: media(T.map((x) => x.custo)), danoMedio: media(D.map((x) => x.dano)), custoMedioDeQuemBate: media(D.map((x) => x.custo)), jutsu: de('jutsu'), genjutsu: de('genjutsu'), tecnica: de('tecnica'), comCondicao: T.filter((x) => x.conds.length || S.JT_TATICOS[x.nome]?.controle).length, comRecarga: T.filter((x) => x.recarga).length }]; }));
  const grupo = {}; for (const x of L) grupo[x.grupo] = (grupo[x.grupo] || 0) + 1;
  const tipo = {}; for (const x of L) tipo[x.tipo] = (tipo[x.tipo] || 0) + 1;
  return { total: L.length, distintos: Object.keys(nomes).length, repetidos: Object.keys(nomes).filter((n) => nomes[n] > 1), porGrupo: grupo, porTipo: tipo, porRank, elementos,
    resumo: { elementos: elementos.length, vazios: elementos.filter((e) => !e.total).length, de1a4: elementos.filter((e) => e.total > 0 && e.total < 5).length, com5ouMais: elementos.filter((e) => e.total >= 5).length, faltamNoTotal: elementos.reduce((t, e) => t + e.faltamPra5, 0) },
    prefixoDivergeDaNatureza: L.filter((x) => x.prefixo && x.prefixo !== x.natureza).map((x) => [x.nome, 'natureza ' + x.natureza, 'prefixo ' + x.prefixo]), naoResolve: L.filter((x) => !x.ok).map((x) => [x.nome, x.erro]), tecnicas: L };
}
if (import.meta.url === pathToFileURL(process.argv[1] || '').href) {
  const R = auditaJutsus(); if (process.argv[2]) writeFileSync(process.argv[2], JSON.stringify(R, null, 1));
  const { tecnicas, elementos, ...r } = R; console.log(JSON.stringify(r, null, 1));
  for (const e of elementos) console.log(e.id.padEnd(12), String(e.total).padStart(3), 'nat', e.porNatureza, 'pref', e.porPrefixo, JSON.stringify(e.porRank), e.total < 5 ? e.tecnicas.join(', ') : '');
}
