import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';import {runInNewContext} from 'node:vm';
const X=runInNewContext(readFileSync(new URL('../fonte/elementos-dados.js',import.meta.url),'utf8')+';({ELEMENTOS,elAcha,elSelo})');
test('elementos: todos com origem válida, sem repetir id nem lugar na roda',()=>{
  const ids=new Set(X.ELEMENTOS.map(e=>e.id));assert.equal(ids.size,X.ELEMENTOS.length);assert.equal(X.ELEMENTOS.length,52);
  for(const e of X.ELEMENTOS)for(const k of e.de)assert.ok(ids.has(k)&&k!==e.id,e.id+' '+k);
  for(const a of X.ELEMENTOS)for(const b of X.ELEMENTOS)if(a!==b)assert.ok(Math.hypot(a.x-b.x,a.y-b.y)>80,a.id+' em cima de '+b.id);
});
test('elementos: acha pelo nome escrito na ficha',()=>{
  for(const [t,id] of [['Fūton','fuuton'],['futon','fuuton'],['Futton','futton'],['Shōton','shouton'],['Gelo','hyoton'],['Jinton','po'],['Yōton','yoton'],['corpo','corpo']])assert.equal(X.elAcha(t)?.id,id,t);
  assert.equal(X.elAcha('nada'),null);assert.equal(X.elSelo('<b>'),'');assert.match(X.elSelo('Fūton'),/sx:2;--sy:0/);
});
test('elementos: o desenho de cada um continua na casa certa da folha de ícones',()=>{
  const sp=Object.fromEntries(X.ELEMENTOS.map(e=>[e.id,e.sp]));
  assert.deepEqual([sp.katon,sp.treva,sp.shakuton,sp.enton,sp.tsombra],[0,10,12,21,52]);assert.ok(!X.ELEMENTOS.some(e=>e.sp===11),'a casa 11 fica vazia');
});
test('elementos: nenhum público fora das cinco famílias, e o centro da roda está ocupado',()=>{
  for(const e of X.ELEMENTOS)assert.ok('bpkrs'.includes(e.g),e.id);assert.equal(X.ELEMENTOS.find(e=>e.x===520&&e.y===520)?.id,'yinyang');
});
test('afinidade lacrada de ficha antiga: guardada, só o mestre recebe, e o player salvar não apaga',async()=>{
  const {fichaPublica,elsDe,tiraLacre,devolveLacre}=await import('../netlify/lib/catalogo-inicial.mjs'),{criar}=await import('../netlify/functions/dados.mjs'),{hashChave}=await import('../netlify/lib/mestre.mjs');
  const X1=atob('Q2hhb3M='),X2=atob('Q2Fvcw=='),f={id:'v1',nome:'Velha',cla:'semcla',cls:'nin',nivel:10,vila:'Konoha',afin:'Katon · '+X1+' · Tinta',ganhos:[{em:1,tipo:'elementos',valor:'Katon · '+X1,motivo:'',u:{c:'afin',de:'Katon'}},{em:2,tipo:'nivel',valor:'+1'}],jutsus:[]};
  const p=fichaPublica(f);assert.equal(p.afin,'Katon · Tinta');assert.equal(p.ganhos.length,1);assert.ok(f.afin.includes(X1),'a original não muda');
  assert.equal(tiraLacre({afin:X2}).afin,'');assert.equal(fichaPublica({...f,afin:'Fūton, Suiton'}).afin,'Fūton, Suiton','ficha comum sai igual');assert.deepEqual([...elsDe(f)],['katon']);
  assert.equal(devolveLacre({ganhos:p.ganhos},f).ganhos.length,2);assert.equal(devolveLacre(devolveLacre({ganhos:p.ganhos},f),f).ganhos.length,2);
  const map=new Map();let e=0;const store={get:async k=>map.get(k)?.data??null,set:async(k,v)=>store.setJSON(k,v),delete:async k=>{map.delete(k)},list:async()=>({blobs:[]}),getMetadata:async k=>map.get(k),getWithMetadata:async k=>structuredClone(map.get(k)??null),setJSON:async(k,data,o={})=>{map.set(k,{data:structuredClone(data),etag:String(++e),metadata:o.metadata});return {modified:true}}};
  const tk='token-do-mestre-1234';await store.setJSON('mestre:aparelhos',[{h:hashChave(tk)}]);await store.setJSON('dados:fichas',{v:[f],apagadas:{},em:1});
  const g=t=>criar(()=>store)(new Request('https://kon.test/api/dados?k=fichas',{headers:t?{authorization:'Bearer '+t}:{}})).then(r=>r.text());
  assert.ok(!(await g()).includes(X1),'vazou pro player');assert.ok((await g(tk)).includes(X1),'o mestre perdeu a afinidade');
});
