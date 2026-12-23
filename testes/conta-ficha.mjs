import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';import {runInNewContext} from 'node:vm';
/* a conta aberta é refeita linha por linha: tem que dar o mesmo número da ficha (calc) e da arena (motor) */
const ler=n=>readFileSync(new URL('../fonte/'+n+'.js',import.meta.url),'utf8'),corta=(s,a,b)=>s.slice(s.indexOf(a),s.indexOf(b));
const app=ler('app'),ex=ler('extra'),cf=ler('conta-ficha');
const X=runInNewContext(['data','bijuu-dados','clas-regras','criacao-regras','loja-regras','linhagem-regras','conta-combate','queda','movimento','balanco-dados','controle-ck','taticas','motor'].map(ler).join('\n')
  +'\nvar DJS=null;const fmt=v=>String(Math.round(v)),soma=o=>Object.values(o||{}).reduce((a,b)=>a+b,0);'+corta(app,'const CLA=id=>',"const KEY='konfusao.fichas'")+corta(app,'const tierDe=','const livresTot=')
  +app.split('\n').filter(l=>/^const (livresTot|clsTot)=/.test(l)).join('\n')+'\n'+corta(ler('extra6'),'const djItens','function alemLinhas')+corta(ex,'function numerosDeFicha','function atualizaNumerosFicha')+cf.slice(0,cf.indexOf('const contaAtaque='))
  +'\n;({MOTOR,CLAS,CLS,BIJUUS,calc,contaMonta,contaFormula,contaConfere})');
const F=(o={})=>({id:'x',nome:'X',vila:'Konoha',cla:'semcla',cls:'tai',nivel:18,livres:{tai:10,agi:12,con:9,cha:14,nin:11,gen:7,men:8},clsp:{tai:8,agi:6,nin:5},perks:{},itens:[],jutsus:[],...o});
const PK3={'Punho de Aço':3,'Gume de Aço':2,'Afinidade Primordial':1,'Mãos de Cura':3,'Coração de Mamute':3,'Reserva Profunda':2,'Pele de Ferro':3};
const IDS=['soco','arma','jut','gen','cura','vida','ck','res','acoes',...['tai','agi','con','cha','nin','gen','men'].map(k=>'at:'+k),...['D','C','B','A','S'].flatMap(r=>['jut','gen','fis','cura'].map(b=>`r:${r}:${b}`))];
test('a soma bate com a ficha e com a arena em toda classe, clã, nível, perk e bijū',()=>{
  let n=0;for(const c of X.CLAS)for(const k of X.CLS)for(const nivel of [1,11,26,46,90])for(const perks of [{},PK3]){const f=F({cla:c.id,cls:k.id,nivel,perks,...(nivel===26?{bijuu:{id:'kurama',laco:20}}:{})});
    for(const id of IDS){const C=X.contaMonta(f,id);n++;assert.ok(C,id);const e=X.contaConfere(f,C).filter(x=>x[0]==='erro'&&!/limite|perk/.test(x[1]));assert.equal(e.length,0,`${c.id}/${k.id} nv${nivel} ${id}: ${e.map(x=>x[1])}`)}}
  assert.ok(n>30000,String(n));
});
test('Baransu do Luan: 10 × (32 + 20) no soco, e a arma avisa que não soma',()=>{
  const f=F({cla:'semcla',cls:'bar',livres:{tai:32,nin:20,agi:20},clsp:{}}),k=X.calc(f),C=X.contaMonta(f,'soco');
  assert.equal(C.total,10*(k.a.tai+k.a.nin));assert.equal(X.contaFormula(C.partes,'s').replace(/\u00a0/g,' '),'10 × Taijutsu + 10 × Ninjutsu');assert.match(X.contaMonta(f,'arma').nota.join(),/Agilidade/);
});
test('físico por rank: vale o maior entre soco e arma, e rank D não bate menos que o golpe simples',()=>{
  const f=F({cls:'ken',livres:{agi:40,tai:5},clsp:{}}),k=X.calc(f);assert.ok(k.arma>k.soco);assert.equal(X.contaMonta(f,'r:D:fis').total,k.arma);assert.equal(X.contaMonta(f,'r:B:fis').total,Math.round(k.arma*1.2));
});
test('conferência acusa ponto a mais e ponto sobrando',()=>{
  const a=X.contaMonta(F({livres:{tai:500}}),'soco');assert.ok(X.contaConfere(F({livres:{tai:500}}),a).some(x=>x[0]==='erro'&&/acima do limite/.test(x[1])));
  const b=F({livres:{tai:1},clsp:{}});assert.ok(X.contaConfere(b,X.contaMonta(b,'soco')).some(x=>x[0]==='aviso'&&/Sobram/.test(x[1])));
});
test('Kurama: nove caudas, técnica própria e nunca é pego de surpresa',()=>{
  const K=X.BIJUUS.find(b=>b.id==='kurama');assert.equal(K.caudas,9);assert.equal(X.BIJUUS.length,9);const f=F({cls:'chi',bijuu:{id:'kurama',laco:20}});assert.equal(X.calc(f).ck,(500+100*X.calc(f).a.cha)*1.6);
});
