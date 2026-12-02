import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import catalogo,{papelKit} from '../netlify/lib/catalogo-inicial.mjs';
const ler=n=>readFileSync(new URL('../fonte/'+n,import.meta.url),'utf8');
const conta=runInNewContext(ler('calc.js').split('const KC_TECLAS')[0]+'\nkcConta');
test('Potências, parênteses e percentuais seguem a expressão digitada',()=>{
  for(const [expressao,esperado] of [['-2^2',-4],['(-2)^2',4],['2^-2',.25],['2^3^2',512],['200+(10%)',220],['200 + -10%',180],['2(3+4)',14]])
    assert.equal(conta(expressao,[]),esperado,expressao);
});
test('Transformação, ampliação e busca com insetos ocupam vagas de apoio',()=>{
  for(const n of ['Jūjin Bunshin','Bubun Baika no Jutsu','Mushi Yose no Jutsu'])
    assert.equal(papelKit(catalogo.JT.find(j=>j[1]===n)),'apoio',n);
});
