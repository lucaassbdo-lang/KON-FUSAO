import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
const ler=n=>readFileSync(new URL('../fonte/'+n,import.meta.url),'utf8');
const pega=(txt,ini,fim)=>{const a=txt.indexOf(ini);assert.ok(a>=0,ini);return txt.slice(a,txt.indexOf(fim,a)+fim.length)};
test('hora da vila: de dia por padrão, noite só quando o mestre escolhe',()=>{
  const f=pega(ler('imagens.js'),'function horaVila()','return x>=19||x<6?\'noite\':x>=16?\'tarde\':\'dia\'}');
  const h=(hora,rel=23)=>runInNewContext(f+';horaVila()',{MAPA:hora===undefined?{}:{hora},Date:class{getHours(){return rel}}});
  assert.equal(h(),'dia');assert.equal(h('auto'),'dia');assert.equal(h('noite'),'noite');assert.equal(h('tarde'),'tarde');assert.equal(h('relogio',23),'noite');assert.equal(h('relogio',12),'dia');
});
test('cenário de batalha abre claro: sem véu e nunca de noite sozinho',()=>{
  const c=ler('cenarios.js');
  const C=runInNewContext(pega(c,'const CENARIOS',']}];')+';CENARIOS',{});
  assert.ok(C.length>=8);for(const x of C)assert.equal(x.escuro,0,x.id);
  for(const x of C){const AR={comb:[]},M={cel:50,pos:{},clima:{t:'limpo',h:'noite'}};
    runInNewContext(pega(c,'const TERRENO_CEN','\n};')+pega(c,'function aplicaCenario','\n}')+';aplicaCenario(id)',{CENARIOS:C,AR,id:x.id,mesaDoAR:()=>M,ARQ:{itens:[]},semAcento:s=>s,inimigoPraArena(){},npc:n=>({id:n,lado:'i'}),MOTOR:{log(){}},salvaAR(){}});
    assert.notEqual(M.clima?.h,'noite',x.id)}
});
test('mapa: "vocês estão aqui" acha a mesa no mapa que aparece hoje, não no antigo guardado',()=>{
  const js=ler('mundo-v7.js'),MAPAS=[['mundo','Mundo ninja'],['konoha','Konoha'],['suna','Suna'],['kiri','Kiri']];
  const roda=pins=>runInNewContext(pega(js,'const m7ChavePins','||id;')+pega(js,'function m7Mesa()','return null}')+';m7Mesa()',{MAPAS,MAPA:{pins}});
  assert.equal(roda({mundo:[{t:'mesa',n:'antigo'}],mundo2:[{t:'nota',n:'x'}],suna2:[{t:'mesa',n:'Portão'}]}).id,'suna');
  assert.equal(roda({mundo:[{t:'mesa',n:'antigo'}]}),null);
  assert.equal(roda(undefined),null);
});
test('relações: afinidade que não é número nunca chega no HTML',()=>{
  const js=ler('ficha-mais.js'),src=pega(js,'const REL_T=','];')+pega(js,'const relT=','REL_T[0];')+pega(js,'const relAf=','));')+pega(js,'function relacoesHTML','\n}');
  const html=af=>runInNewContext(src+';relacoesHTML(f)',{f:{nome:'A',rel:[{nome:'B',tipo:'amigo',af}]},fichas:[],esc:s=>String(s).replace(/</g,'&lt;'),podeIni:()=>true,ehMestre:()=>false,vazioHTML:()=>''});
  assert.ok(!html('"><img src=x onerror=1>').includes('<img'));assert.match(html(80),/\+80/);assert.match(html(-999),/-100/);
});
