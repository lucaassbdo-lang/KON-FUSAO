/* Crônica v7: o que o mestre muda com o caderno aberto fica salvo, player só vê os próprios pedidos e item "só o nome" não vaza texto. */
import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync as rf} from 'node:fs';
import {cofrePublico} from '../netlify/lib/catalogo-inicial.mjs';
const E3=rf(new URL('../fonte/extra3.js',import.meta.url),'utf8'),C7=rf(new URL('../fonte/cronica-v7.js',import.meta.url),'utf8');
const corta=(s,a,b)=>{const i=s.indexOf(a);assert.ok(i>=0,a);return s.slice(i,s.indexOf(b,i))};

test('com o caderno aberto, o mestre grava o caderno e o Cofre; o player só o caderno',()=>{
  const src=corta(E3,'const salvaArq=()=>','let ARQ=pega');
  const roda=(pasta,mestre)=>{const log=[];new Function('arqPasta','editaCofre','localStorage','CAD','CAD_KEY','ARQ','ARQ_KEY','nuvemOn','cacheArq','nuvemSobe','guarda','toast',src+';salvaArq()')(pasta,()=>mestre,{setItem:k=>log.push(k)},{},'cad',{},'arq',false,()=>{},()=>{},k=>log.push(k),()=>{});return log};
  assert.deepEqual(roda('meu',true),['cad','arq']);assert.deepEqual(roda('meu',false),['cad']);assert.deepEqual(roda('ini',true),['arq']);
});
test('pedidos: player vê só os das próprias fichas, mestre vê todos',()=>{
  const src=corta(C7,'function rPedidosTodos(B){','/* ======================= COFRE');
  const fichas=[{dono:'eu',nome:'Minha',pedidos:[{st:'pendente',em:1}]},{dono:'outro',nome:'Alheia',pedidos:[{st:'pendente',em:2}]}];
  const roda=M=>{const B={};new Function('B','ehMestre','EU','fichas','pedidoHTML','vazioHTML','bindPedidos','rCronica',src+';rPedidosTodos(B)')(B,()=>M,()=>({id:'eu'}),fichas,f=>f.nome,()=>'',()=>{},()=>{});return B.innerHTML};
  assert.ok(!roda(false).includes('Alheia'));assert.ok(roda(false).includes('Minha'));assert.ok(roda(true).includes('Alheia'));
});
test('item "só o nome" aberto pelo player não traz texto nem segredo',()=>{
  const pub=cofrePublico;assert.match(E3,/function publicoArq\(x\)\{return cofrePublico\(x\)\}/);
  const x=pub({id:'1',pasta:'ini',nome:'Alvo',texto:'fraqueza: fogo',segredo:'trai',tecs:'x',ver:'nome'});
  assert.equal(x.texto,'');assert.ok(!('segredo' in x)&&!('tecs' in x));
  assert.match(C7,/if\(!ehMestre\(\)&&x\.pasta!=='meu'\)x=publicoArq\(x\)/);
});
