import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';import {runInNewContext} from 'node:vm';import {createHash} from 'node:crypto';
import {criar,POR_DIA} from '../netlify/functions/imagens.mjs';
const ler=n=>readFileSync(new URL('../fonte/'+n,import.meta.url),'utf8');
const loja=()=>{const m=new Map();return {m,get:async(k,o)=>{const v=m.get(k);if(v===undefined)return null;return o?.type==='json'?JSON.parse(v):v},setJSON:async(k,v)=>{m.set(k,JSON.stringify(v))},set:async(k,v)=>{m.set(k,v instanceof Blob?await v.arrayBuffer():v)}}};
const PNG='iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',eu='u'+'a'.repeat(16),prova='b'.repeat(64);
const mesaCom=()=>{const s=loja();s.m.set('credencial:'+eu,JSON.stringify({hash:createHash('sha256').update(prova).digest('hex')}));return s};
const manda=(api,d,h={'x-mesa-perfil':eu,'x-mesa-prova':prova})=>api(new Request('https://x/api/img',{method:'POST',headers:h,body:JSON.stringify({d})}));

test('imagens: quem tem conta guarda, qualquer um da mesa vê pelo endereço, e fica guardada no navegador',async()=>{
  const m=mesaCom(),i=loja(),api=criar(()=>m,()=>i),r=await manda(api,'data:image/png;base64,'+PNG),v=await r.json();
  assert.equal(r.status,200);assert.match(v.u,/^\/api\/img\/[a-f0-9]{32}\.png$/);
  const g=await api(new Request('https://x'+v.u));assert.equal(g.status,200);assert.equal(g.headers.get('content-type'),'image/png');assert.match(g.headers.get('cache-control'),/immutable/);assert.equal(Buffer.from(await g.arrayBuffer()).toString('base64'),PNG);
});
test('imagens: sem conta, arquivo disfarçado e endereço torto não passam',async()=>{
  const m=mesaCom(),i=loja(),api=criar(()=>m,()=>i);
  assert.equal((await manda(api,'data:image/png;base64,'+PNG,{})).status,401);
  assert.equal((await manda(api,'data:image/png;base64,'+Buffer.from('<svg onload=alert(1)>'.repeat(4)).toString('base64'))).status,400);
  assert.equal((await manda(api,'https://x/a.png')).status,400);
  assert.equal((await api(new Request('https://x/api/img/..%2Fcredencial'))).status,400);assert.equal(i.m.size,0);
});
test('imagens: limite por dia',async()=>{
  const m=mesaCom(),i=loja(),api=criar(()=>m,()=>i);m.m.set('cota:img:'+eu,JSON.stringify({dia:new Date(Date.now()-3*36e5).toISOString().slice(0,10),n:POR_DIA}));
  assert.equal((await manda(api,'data:image/png;base64,'+PNG)).status,429);
});
test('classe e clã: toda habilidade vira botão com texto, sem perder nada',()=>{
  const js=ler('kit-ficha.js'),ctx={};runInNewContext(ler('data.js')+';'+js.slice(0,js.indexOf('let kitAberto'))+';globalThis.S={CLS,CLAS,kitClasse,kitCla}',Object.assign(ctx,{claVisto:c=>c,ramoDe:f=>f.r}));
  const {CLS,CLAS,kitClasse,kitCla}=ctx.S,junta=L=>L.map(x=>x[1]).join('').replace(/\s/g,'').length;
  for(const c of CLS){const L=kitClasse(c);assert.ok(L.length>=3,c.id);assert.ok(L.every(x=>x[0]&&x[1]&&['Passiva','Ativa','Fraqueza'].includes(x[2])),c.id);const nomes=L.map(x=>x[0]);assert.equal(new Set(nomes).size,nomes.length);
    const orig=[c.as,c.hb,c.fr].map(x=>x[1]).join('').replace(/\s/g,'').length;assert.ok(orig-junta(L)<80,c.id+' perdeu texto')}
  assert.deepEqual([...kitClasse(CLS.find(c=>c.id==='tai')).map(x=>x[0])],['Ímpeto','Ritmo do Corpo','Folha Rodopiante','Corpo Treinado','Pouco Chakra','Corpo sem Chakra']);
  const ina=kitCla({cla:'inuzuka'},CLAS.find(c=>c.id==='inuzuka'));assert.deepEqual([...ina.find(x=>x[2]==='Hiden')].slice(0,1),['Gatsūga']);
});
test('classe e clã: degraus de maestria guardam o texto todo e marcam só o da ficha',()=>{
  const c0={CLA_KJ:{},claVisto:c=>c,ramoDe:()=>null,podeIni:()=>true,fxTxt:()=>'+1 Taijutsu, +1 Chakra por nível',esc:s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;')};
  runInNewContext(ler('data.js')+';'+ler('kit-ficha.js')+';globalThis.S={CLS,CLAS,kitLista,kitTexto,kitFichaHTML}',c0);
  const {CLS,CLAS,kitLista,kitTexto,kitFichaHTML}=c0.S,limpo=h=>h.replace(/<[^>]+>/g,' ').replace(/\s+/g,'').toLowerCase();let degraus=0;
  for(const cl of CLS)for(const nv of [0,1,2])for(const x of kitLista('c',{},cl)){
    const h=kitTexto(x,nv),marcas=h.split('aria-current').length-1;if(marcas){degraus++;assert.ok(x.as);assert.equal(marcas,1)}
    const t=limpo(h);for(const p of x.t.split(/[\s:]+/))assert.ok(t.includes(p.toLowerCase()),x.n+' perdeu '+p)}
  assert.ok(degraus>=21);
  for(const c of CLAS){const h=kitFichaHTML({id:'<b>',cls:'tai',cla:c.id},CLS[1],c);assert.equal(h.split('data-kf=').length,h.split('class="kfD"').length);assert.ok(!h.includes('undefined'))}
});
