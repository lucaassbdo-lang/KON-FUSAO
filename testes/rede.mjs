import { test } from 'node:test';
import assert from 'node:assert/strict';
import { aplicaRede, redePublica, redeVazia } from '../netlify/lib/rede-logica.mjs';

const M = { id: 'mestre', mestre: true }, A = { id: 'u1' }, B = { id: 'u2' }, C = { id: 'u3' };
const faz = (R, a, q) => { const r = aplicaRede(R, a, q); return r; };
test('rede: perfil, @ único, time só do mestre e conversa só pra quem está no time', () => {
  let R = redeVazia();
  R = faz(R, { acao: 'conta', nome: 'Shiro', h: '@Shiro.Aburame' }, A).R;
  assert.equal(R.contas.u1.h, 'shiro.aburame');
  assert.equal(faz(R, { acao: 'conta', nome: 'X', h: 'shiro.aburame' }, B).ok, false);
  R = faz(R, { acao: 'conta', nome: 'Kyomi', h: 'kyomi' }, B).R;
  R = faz(R, { acao: 'conta', nome: 'Luan', h: 'luan' }, C).R;
  assert.equal(faz(R, { acao: 'grupo', nome: 'Time Reina', membros: ['u1', 'u2'] }, A).ok, false);
  const g = faz(R, { acao: 'grupo', nome: 'Time Reina', membros: ['u1', 'u2'] }, M); R = g.R;
  assert.equal(faz(R, { acao: 'msg', g: g.id, txt: 'oi' }, C).ok, false);
  R = faz(R, { acao: 'msg', g: g.id, txt: 'oi' }, A).R;
  assert.equal(faz(R, { acao: 'missao', g: g.id, m: { nome: 'X' } }, A).ok, false);
  const mi = faz(R, { acao: 'missao', g: g.id, m: { nome: 'O filho do comerciante', rank: 'D', ryo: 2000 } }, M); R = mi.R;
  R = faz(R, { acao: 'aceita', g: g.id, id: mi.id }, B).R;
  assert.deepEqual(R.msgs[g.id].at(-1).missao.aceitos, ['u2']);
  assert.equal(redePublica(R, C).grupos.length, 0);
  assert.equal(Object.keys(redePublica(R, C).msgs).length, 0);
  assert.equal(redePublica(R, A).msgs[g.id].length, 2);
});
test('rede: player não posta como NPC; mestre sim; só o dono apaga o post', () => {
  let R = redeVazia();
  R = faz(R, { acao: 'conta', nome: 'Shiro', h: 'shiro' }, A).R;
  const n = faz(R, { acao: 'npc', nome: 'Reina', h: 'reina' }, M); R = n.R;
  assert.equal(faz(R, { acao: 'npc', nome: 'Y', h: 'yy' }, A).ok, false);
  assert.equal(faz(R, { acao: 'post', txt: 'oi', como: n.id }, A).ok, false);
  R = faz(R, { acao: 'post', txt: 'treino amanhã', como: n.id }, M).R;
  assert.equal(R.posts[0].de, n.id);
  assert.equal(faz(R, { acao: 'apagaPost', id: R.posts[0].id }, A).ok, false);
  assert.equal(faz(R, { acao: 'post', txt: 'x', img: 'javascript:alert(1)' }, A).R.posts[0].img, '');
});
