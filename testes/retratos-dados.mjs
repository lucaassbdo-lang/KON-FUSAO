import {test} from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
const le=f=>fs.readFileSync(new URL('../'+f,import.meta.url),'utf8');
const R=new Function(le('fonte/retratos-dados.js')+';return RETRATOS')();
const banco=['banco.js','banco-npcs.js','banco-npcs2.js','banco-canon2.js','npcs-fichas.js'].map(f=>le('fonte/'+f)).join('\n');
const imgs=r=>[r.base,r.arena,r.dialogo,...Object.values(r.modos||{}).flatMap(m=>[m.img,m.arena])].filter(Boolean);
const orig=[...le('fonte/banco-originais.js').matchAll(/^  \['([a-z]+)','/gm)].map(m=>'npc-'+m[1]);
test('todo retrato aponta pra id que existe no banco',()=>{for(const id in R)assert.ok(banco.includes(`"id":"${id}"`)||banco.includes(`id:'${id}'`)||orig.includes(id),id)});
test('todo arquivo de retrato existe, é webp e é leve',()=>{for(const id in R)for(const p of imgs(R[id])){const b=fs.readFileSync(new URL('../'+p,import.meta.url));assert.equal(b.toString('latin1',8,12),'WEBP',p);assert.ok(b.length<140000,p)}});
