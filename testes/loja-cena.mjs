import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync,existsSync} from 'node:fs';import {runInNewContext} from 'node:vm';
const rd=f=>readFileSync(new URL('../fonte/'+f,import.meta.url),'utf8'),tem=f=>existsSync(new URL('../'+f,import.meta.url));
const src=rd('loja-cena.js'),X=runInNewContext(rd('loja-regras.js')+';let LOJA=null;const imgOk=u=>typeof u==="string"&&/^\\/api\\/img/.test(u)?u:"";'+src.slice(0,src.indexOf('/* ---------- tela'))+';({LOJA_BASE,lojaArte,L2_POS,L2_SEG,l2SegTxt,l2Comenta,poe:v=>{LOJA=v}})',{Math,localStorage:{getItem:()=>null}});
test('todo item de fábrica tem desenho e o inventado acha o mais parecido',()=>{
  for(const i of X.LOJA_BASE){const a=X.lojaArte(i);assert.equal(a,`assets/loja/${i.id}.webp`);assert.ok(tem(a),a)}
  const p=(cat,n)=>X.lojaArte({id:'it1',cat,n});
  assert.match(p('arma','Adaga do Vento'),/arm-tanto/);assert.equal(X.lojaArte({id:'arm-kunai',cat:'arma',n:'Kunai',img:'/api/img/a.webp'}),'/api/img/a.webp');assert.match(p('arma','Coisa'),/arm-katana/);assert.match(p('livro','Suiton secreto'),/liv-mizurappa/);
  for(const cat of ['arma','armadura','livro','pergaminho','ferramenta','remedio'])assert.ok(tem(p(cat,'')),cat);
});
test('cenário, poses e segredos existem no disco, e o texto do mestre vale mais que o padrão',()=>{
  for(const f of ['fundo','estante','dono-normal','dono-corpo','dono-cab','dono-olhos','dono-barba','dono-bd'])assert.ok(tem(`assets/loja/${f}.webp`),f);
  for(const k of Object.keys(X.L2_SEG)){assert.ok(X.L2_POS[k],k);assert.ok(tem(`assets/loja/seg-${k}.webp`),k)}
  X.poe({itens:[],seg:{gato:' miau '}});assert.equal(X.l2SegTxt('gato'),'miau');assert.equal(X.l2SegTxt('carta'),X.L2_SEG.carta[1]);X.poe({itens:[],seg:{gato:{x:1}}});assert.equal(X.l2SegTxt('gato'),X.L2_SEG.gato[1]);
});
