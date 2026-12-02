import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { validaIniciais } from '../netlify/lib/jutsus-iniciais.mjs';
import {
  elsDe as elsNoServidor,
  fixosIniciais as fixosNoServidor,
  opcoesJutsuInicial as opcoesNoServidor,
} from '../netlify/lib/catalogo-inicial.mjs';

const fonte = nome => readFileSync(new URL('../fonte/'+nome+'.js',import.meta.url),'utf8');
const navegador = runInNewContext(fonte('data') + '\n' + fonte('criacao-regras') + `
;({ elsDe, herancaElemental, jtLiberado, infoJutsu, naturezaJutsu, fixosIniciais,
    opcoesJutsuInicial, revisaEscolhasIniciais, inicioAfinidades, sorteiaAfinidades })
`);
const plain = v => JSON.parse(JSON.stringify(v));
const nomes = lista => Array.from(lista,j=>j[1]);
const contagem = (f, navega, server) => assert.deepEqual(plain(navega(f)), plain(server(f)));
const novo = (n, extra=false) => ({n,m:'Iniciante',a:0,ma:0,...(extra?{ext:1}:{ini:1})});

const yuki = {cla:'yuki', cls:'tai', afin:''};
const yukiNin = {...yuki, cls:'nin'};
assert.deepEqual(plain(navegador.elsDe(yuki)),['suiton','fuuton']);
assert.equal(navegador.herancaElemental(yuki),'Hyōton');
assert.equal(navegador.naturezaJutsu(navegador.infoJutsu('Sensatsu Suishō')),'suiton');
assert.equal(navegador.naturezaJutsu(navegador.infoJutsu('Makyō Hyōshō')),'hyoton');
assert.equal(navegador.inicioAfinidades(yuki),2);
assert.equal(navegador.inicioAfinidades(yukiNin),3);
assert.deepEqual(plain(navegador.sorteiaAfinidades(yukiNin,{n:3},()=>0)).els,['suiton','fuuton','katon']);
assert.deepEqual(plain(navegador.sorteiaAfinidades(yukiNin,{n:3},()=>.99)).els,['suiton','fuuton','doton']);
assert.deepEqual(plain(navegador.fixosIniciais(yuki)),['Mizu Bunshin','Sensatsu Suishō']);
assert(navegador.jtLiberado(navegador.infoJutsu('Makyō Hyōshō'),yuki));
assert(!navegador.jtLiberado(navegador.infoJutsu('Makyō Hyōshō'),{cla:'semcla', afin:'Suiton · Fūton'}));
assert(navegador.jtLiberado(navegador.infoJutsu('Gōen no Jutsu'),{cla:'sarutobi'}));
assert(!navegador.jtLiberado(navegador.infoJutsu('Gōen no Jutsu'),{cla:'uchiha'}));

const extras = nomes(navegador.opcoesJutsuInicial(yuki));
assert(extras.includes('Reppūshō') && extras.includes('Mizurappa'));
for (const n of ['Kawarimi','Makyō Hyōshō','Gōkakyū','Mizu Bunshin','Sensatsu Suishō']) assert(!extras.includes(n), n);

for (const [cla,af] of Object.entries({uchiha:['katon'],sarutobi:['katon'],hoshigaki:['suiton'],kazekage:[]})) {
  assert.deepEqual(plain(navegador.elsDe({cla})),af);
}
assert.deepEqual(plain(navegador.elsDe({cla:'semcla',afin:'FUUTON / Suiton e katon, Fūton; Raiton'})),
  ['fuuton','suiton','katon','raiton']);
assert.equal(navegador.herancaElemental({cla:'kazekage'}),'Jiton');
assert.equal(navegador.herancaElemental({cla:'senju'}),'');
assert.deepEqual(plain(navegador.fixosIniciais({cla:'senju',afin:'Suiton'})),['Shōsen','Mizu Bunshin']);
assert.deepEqual(plain(navegador.fixosIniciais({cla:'senju',afin:'Doton'})),['Shōsen','Doryūheki']);
assert.deepEqual(plain(navegador.fixosIniciais({cla:'senju'})),['Shōsen']);
const primeiro = navegador.sorteiaAfinidades({cla:'senju'},{n:3},()=>0);
assert.equal(primeiro.herdado,'suiton');
assert.equal(navegador.sorteiaAfinidades({cla:'senju'},{...primeiro,n:3},()=>.99).els[0],'suiton');

const sem = {cla:'semcla',cls:'nin',afin:'Katon'};
const quatro = plain(navegador.sorteiaAfinidades(sem,{n:4,livre:'suiton'},()=>0)).els;
assert.equal(quatro[0],'suiton');
assert.equal(new Set(quatro).size,4);
assert.deepEqual(plain(navegador.revisaEscolhasIniciais({...sem,_jx:{
  esc:['Henge','Henge','Reppūshō','Fūnyū no Jutsu'],ext:'Técnica removida',
}})),{esc:['Henge','',''],ext:''});
assert.deepEqual(plain(navegador.revisaEscolhasIniciais({...sem,_jx:{
  esc:['','Henge','Gōkakyū'],ext:'Henge',
}})),{esc:['','Henge','Gōkakyū'],ext:''});

for (const ficha of [yuki,yukiNin,sem,{cla:'senju',afin:'Suiton'},{cla:'senju',afin:'Doton'},{cla:'sarutobi',afin:'Raiton'}]) {
  contagem(ficha,navegador.elsDe,elsNoServidor);
  contagem(ficha,navegador.fixosIniciais,fixosNoServidor);
  assert.deepEqual(plain(nomes(navegador.opcoesJutsuInicial(ficha))), nomes(opcoesNoServidor(ficha)));
}
const novoYuki={...yuki,iniOk:1,jutsus:[novo('Mizu Bunshin'),novo('Sensatsu Suishō'),novo('Reppūshō',true)]};
assert.deepEqual(validaIniciais(novoYuki),novoYuki.jutsus);
assert.deepEqual(validaIniciais({...novoYuki,jutsus:[...novoYuki.jutsus.slice(0,2),novo('Gōkakyū',true)]}),[]);
assert.deepEqual(validaIniciais({...novoYuki,jutsus:[...novoYuki.jutsus,novo('Reppūshō',true)]}),[]);
const guardado={...yuki,iniOk:1,jutsus:[{...novo('Hyōhari'),a:70}]};
assert.deepEqual(validaIniciais(novoYuki,guardado),guardado.jutsus);
console.log('Criação OK — matriz de afinidades, herança, rerrolagem, jutsus, rascunhos e paridade com o servidor.');
