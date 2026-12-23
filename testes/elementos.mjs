import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';import {runInNewContext} from 'node:vm';
const X=runInNewContext(readFileSync(new URL('../fonte/elementos-dados.js',import.meta.url),'utf8')+';({ELEMENTOS,elAcha,elSelo})');
test('elementos: todos com origem válida, sem repetir id nem lugar na roda',()=>{
  const ids=new Set(X.ELEMENTOS.map(e=>e.id));assert.equal(ids.size,X.ELEMENTOS.length);assert.equal(X.ELEMENTOS.length,53);
  for(const e of X.ELEMENTOS)for(const k of e.de)assert.ok(ids.has(k)&&k!==e.id,e.id+' '+k);
  for(const a of X.ELEMENTOS)for(const b of X.ELEMENTOS)if(a!==b)assert.ok(Math.hypot(a.x-b.x,a.y-b.y)>80,a.id+' em cima de '+b.id);
});
test('elementos: acha pelo nome escrito na ficha',()=>{
  for(const [t,id] of [['Fūton','fuuton'],['futon','fuuton'],['Futton','futton'],['Shōton','shouton'],['Gelo','hyoton'],['Jinton','po'],['Yōton','yoton'],['corpo','corpo']])assert.equal(X.elAcha(t)?.id,id,t);
  assert.equal(X.elAcha('nada'),null);assert.equal(X.elSelo('<b>'),'');assert.match(X.elSelo('Fūton'),/sx:2;--sy:0/);
});
