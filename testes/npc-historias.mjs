import {test} from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';import {runInNewContext} from 'node:vm';
const ler=n=>readFileSync(new URL('../fonte/'+n+'.js',import.meta.url),'utf8');
const X=runInNewContext(['banco-npcs','banco-npcs2','banco-canon2','banco-originais','npc-historias'].map(ler).join('\n')+'\n'+ler('banco').split('function bancoOpcoes')[0].replace('const jtB','var jtB')+'\n;({NPC_HISTORIA,npcHistoria,BANCO_FICHAS,BANCO_NPC,BANCO_CANON})',{});
/* nomes do cânone entre os modelos: ficam fora de propósito */
const CANON=/^(ak|ne)-/;
test('todo personagem nosso do banco tem história pública',()=>{
  const nossos=Object.entries(X.BANCO_FICHAS).filter(([k])=>!X.BANCO_CANON[k]).map(([,f])=>f.id);
  assert.ok(nossos.length>=4);
  for(const id of [...nossos,...X.BANCO_NPC.flatMap(([,L])=>L.map(x=>x.id)).filter(id=>!CANON.test(id))]){
    const h=X.npcHistoria(id);assert.ok(h,id);assert.ok(h.pub.length>40,id+' sem fama');assert.ok(h.habito&&h.gancho,id)}
});
test('história não aponta pra modelo que não existe e não repete texto',()=>{
  const ids=new Set([...X.BANCO_NPC.flatMap(([,L])=>L.map(x=>x.id)),...Object.values(X.BANCO_FICHAS).map(f=>f.id)]);
  const vistos=new Set();
  for(const [k,h] of Object.entries(X.NPC_HISTORIA)){
    assert.ok(ids.has(k)||k.startsWith('npc-'),k);
    for(const t of [h.pub,h.habito,h.gancho,...h.fala||[]]){assert.ok(!/[—–]/.test(t),k+' travessão');assert.ok(!vistos.has(t),k+' repetido: '+t);vistos.add(t)}
  }
});
test('acha pela ficha, pelo id e pelo item do Cofre; cânone devolve null',()=>{
  const r=X.NPC_HISTORIA['npc-reina'];
  assert.equal(X.npcHistoria('npc-reina'),r);assert.equal(X.npcHistoria({id:'sem-reina'}),r);assert.equal(X.npcHistoria({id:'k1',bancoId:'reina'}),r);
  assert.ok(X.npcHistoria({id:'sem-band-d'}));assert.equal(X.npcHistoria('canon-gai'),null);assert.equal(X.npcHistoria(null),null);assert.equal(X.npcHistoria('constructor'),null);
});
