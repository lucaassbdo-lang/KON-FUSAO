import { test } from 'node:test';
import assert from 'node:assert/strict';
import { aplicaRede, redePublica, redeVazia } from '../netlify/lib/rede-logica.mjs';
test('boato: player não vê quem escreveu, o mestre vê; corvo limita a 280 letras',()=>{
  let R=redeVazia();const aoi={id:'u1',mestre:false},kai={id:'u2',mestre:false},M={id:'mestre',mestre:true};
  R=aplicaRede(R,{acao:'conta',h:'aoi',nome:'Aoi'},aoi).R;R=aplicaRede(R,{acao:'conta',h:'kai',nome:'Kai'},kai).R;
  let r=aplicaRede(R,{acao:'post',site:'boato',txt:'O sensei não dorme.'},aoi);assert.ok(r.ok);R=r.R;
  const id=R.posts[0].id;R=aplicaRede(R,{acao:'comenta',id,txt:'verdade'},kai).R;
  const visto=redePublica(R,kai).posts[0];assert.equal(visto.de,'anon');assert.equal(visto.coms[0].de,'anon');
  assert.equal(redePublica(R,M).posts[0].de,'u1');
  r=aplicaRede(R,{acao:'post',site:'corvo',txt:'x'.repeat(400)},aoi);assert.equal(r.R.posts[0].txt.length,280);assert.equal(r.R.posts[0].site,'corvo');
  assert.equal(aplicaRede(r.R,{acao:'post',site:'corvo',txt:'',img:'data:image/png;base64,AAAA'},aoi).ok,false);
});
