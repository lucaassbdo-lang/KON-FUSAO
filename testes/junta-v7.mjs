/* A limpeza que o servidor e o aparelho fazem na luta não pode perder nada do que o combate guarda. */
import assert from 'node:assert/strict';
import test from 'node:test';
import { S, luta, acaoDe } from '../ferramentas/audita-jutsus.mjs';
import { limpaArena } from '../netlify/lib/arena-limpa.mjs';
const { M, JT } = S, js = (x) => JSON.parse(JSON.stringify(x));
const some = (a, b, onde = '') => { /* o que existe antes e muda depois (completar campo que falta pode) */
  if (a && typeof a === 'object') return Object.keys(a).flatMap((k) => b && typeof b === 'object' && k in b ? some(a[k], b[k], onde + '.' + k) : [onde + '.' + k + ' sumiu']);
  return a === b || a == null && !b ? [] : [`${onde}: ${a} virou ${b}`];
};
test('salvar e abrir a luta não perde efeito de jutsu, perk, classe nem clã', () => {
  const fora = new Set(), confere = (A, q) => { const a = js(A); for (const x of some(a, limpaArena(js(A)))) fora.add(q + ': ' + x); };
  for (const j of JT) { const L = luta(); L.a.vida = 900; M.agir(L.A, acaoDe({ n: j[1], m: 'Avançado' }, L)); confere(L.A, j[1]); }
  for (const c of S.CLS) for (const k of S.CLAS) {
    const L = luta({ cls: c.id, cla: k.id, perks: { Kai: 3 } }); Object.assign(L.p.st, { els: ['katon', 'raiton'], lamina: ['rapido', 'pesado'], armaProp: 'precisa', bijuu: { id: 'kurama', n: 'Kurama', laco: 70 }, selo: true, casaSec: false });
    M.agir(L.A, { tipo: 'soco', autor: 'p', alvos: ['i'], dAtk: 20 }); M.agir(L.A, { tipo: 'alem', autor: 'p', alvos: [], est: 'I' }); confere(L.A, c.id + '/' + k.id);
  }
  for (const n of S.PERKS) for (const nv of [1, 2, 3]) for (const alvo of ['i', 'a']) { const L = luta({ perks: { [n]: nv } });
    M.agir(L.A, { tipo: 'jutsu', rank: 'C', elem: 'katon', autor: 'p', alvos: ['i'], dAtk: 12, nomeTec: 'Gōkakyū' });
    M.agir(L.A, { tipo: 'habil', autor: 'p', alvos: [alvo], perkNome: n, nomeTec: n, livre: true, dAtk: 12 }); confere(L.A, n + ' ' + nv); }
  assert.deepEqual([...fora].slice(0, 25), []);
});
