import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import vm from 'node:vm';
const le=f=>fs.readFileSync(new URL('../'+f,import.meta.url),'utf8');
const cena=cfg=>{const cl=new Set(),X={cfg,document:{documentElement:{classList:{toggle:(c,v)=>v?cl.add(c):cl.delete(c)}}},$:()=>null,$$:()=>[],salvaCfg(){},toast(){}};vm.createContext(X);vm.runInContext(le('fonte/layouts.js')+';globalThis.L={LAYOUTS,LAY_CLS,layPoe,layAplica,layAntigo}',X);return {X,cl,L:X.L}};
test('sem escolha nenhuma, tudo é o layout novo',()=>{const {cl,L}=cena({});assert.equal(cl.size,0);for(const [k] of L.LAYOUTS)assert.equal(L.layAntigo(k),false,k)});
test('cada aba troca sozinha e volta',()=>{const c={},{cl,L}=cena(c);for(const [k] of L.LAYOUTS){L.layPoe(k,true);L.layAplica();assert.equal(L.layAntigo(k),true);assert.equal(cl.size,L.LAY_CLS[k]?1:0,k);L.layPoe(k,false);L.layAplica();assert.equal(cl.size,0)}});
test('toda classe do layout antigo existe no css',()=>{const css=['arvore-v6','maestria','layouts'].map(f=>le('fonte/'+f+'.css')).join('');const {L}=cena({});for(const c of Object.values(L.LAY_CLS))assert.ok(css.includes('.'+c),c)});
