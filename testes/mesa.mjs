import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { criar as criarArena } from '../netlify/functions/arena.mjs';
import { criar as criarFeed } from '../netlify/functions/mesa-feed.mjs';
import { criar as criarDados } from '../netlify/functions/dados.mjs';
import { hashChave } from '../netlify/lib/mestre.mjs';
import { validaIniciais } from '../netlify/lib/jutsus-iniciais.mjs';
import { validaCompras } from '../netlify/lib/catalogo-inicial.mjs';

class Memoria {
  map=new Map(); etag=0;
  async get(k){return this.map.get(k)?.data??null}
  async set(k,value){return this.setJSON(k,value)}
  async getMetadata(k){return this.map.get(k)}
  async getWithMetadata(k){return structuredClone(this.map.get(k)??null)}
  async setJSON(k,data,opts={}){
    const antigo=this.map.get(k);
    if(opts.onlyIfNew&&antigo||opts.onlyIfMatch&&antigo?.etag!==opts.onlyIfMatch)return {modified:false};
    this.map.set(k,{data:structuredClone(data),etag:String(++this.etag),metadata:opts.metadata||{}});
    return {modified:true};
  }
}
const store=new Memoria(), token='mestre-token-de-teste-nao-real';
await store.setJSON('mestre:aparelhos',[{h:hashChave(token)}]);
const arena=criarArena(()=>store);
const feed=criarFeed(()=>store,()=>17);
const prova='1'.repeat(64), perfil='u'+prova.slice(0,16);
const hashProva=(await import('node:crypto')).createHash('sha256').update(prova).digest('hex');
await store.setJSON('credencial:'+perfil,{hash:hashProva});
const pessoa={perfil,prova,apelido:'Aoi'};
const guerra={id:'ponte',rodada:1,vez:0,ordem:['ryuu','npc'],lib:['ryuu','npc'],
  comb:[{id:'ryuu',nome:'Ryuu',dono:perfil,seq:0},{id:'npc',nome:'NPC',dono:perfil}],
  mesa:{w:20,h:12,cel:40,pos:{ryuu:{x:33,y:46}}}};
const req=(body,auth=false,headers={})=>new Request('https://kon.test/api',{
  method:body?'POST':'GET',headers:{...headers,...auth?{authorization:'Bearer '+token}:{}},
  body:body?JSON.stringify(body):undefined,
});
assert.equal((await arena(req({s:JSON.stringify(guerra),base:0}))).status,403);
assert.equal((await arena(req({s:JSON.stringify(guerra),base:0},true))).status,200);
assert.equal((await arena(req({acao:'mover',luta:'ponte',base:1,posicoes:{npc:{x:80,y:60}},...pessoa}))).status,403);
const mover=await arena(req({acao:'mover',luta:'ponte',base:1,posicoes:{ryuu:{x:80,y:60}},...pessoa}));
assert.equal(mover.status,200);
assert.equal(JSON.parse((await mover.json()).s).mesa.pos.ryuu.x,80);

const dado=(id)=>feed(req({tipo:'dado',lados:20,luta:'ponte',combatente:id,...pessoa}));
assert.equal((await dado('npc')).status,403);
const d=await (await dado('ryuu')).json();
assert.equal(d.evento.total,17);
const repetido=await (await dado('ryuu')).json();
assert.equal(repetido.evento.id,d.evento.id);
assert.equal((await feed(req())).status,401);
assert.equal((await (await feed(req(null,true))).json()).eventos[0].total,17);

assert.equal((await feed(req({tipo:'nota',nome:'Nota',texto:'Pública',...pessoa}))).status,403);
const nota=await feed(req({tipo:'nota',nome:'Nota',texto:'Pública',segredo:'SEGREDO'},true));
assert.equal(nota.status,201);
assert.equal((await nota.json()).evento.canal,'avisos');
assert.equal((await feed(req({tipo:'chat',canal:'avisos',texto:'Bloqueado',...pessoa}))).status,403);
assert.equal((await feed(req({tipo:'chat',canal:'cena',texto:'Avançamos',...pessoa}))).status,201);
const ultima=store.map.get('mesa:feed').data.eventos.at(-1);
assert.equal(ultima.canal,'cena');
ultima.em-=1000;
assert.equal((await feed(req({tipo:'chat',texto:'Oi',...pessoa}))).status,201);
const provaOutro='2'.repeat(64);
await store.setJSON('credencial:u'+provaOutro.slice(0,16),{hash:(await import('node:crypto')).createHash('sha256').update(provaOutro).digest('hex')});
const reqOutro=req(null,false,{'x-mesa-perfil':'u'+provaOutro.slice(0,16),'x-mesa-prova':provaOutro});
const publico=await (await feed(reqOutro)).text();
assert.match(publico,/Pública/);assert.match(publico,/Oi/);
assert(!publico.includes('SEGREDO'));assert(!publico.includes('"tipo":"dado"'));

const dados=criarDados(()=>store);
const endereco=k=>'https://kon.test/api/dados?k='+k;
const fichaAssinatura={id:'f-ken',nome:'Ken',dono:perfil,cls:'ken',nivel:20,cla:'semcla',idade:'18',
  bio:{genero:'Mulher'},bbRec:25000,bbCond:'Só vivo',bbTx:'Recado privado do mestre',em:1};
await store.setJSON('dados:fichas',{v:[fichaAssinatura],apagadas:{}});
for(const k of ['tudo','fichas']){
  const publico=await (await dados(new Request(endereco(k)))).text();
  const privado=await (await dados(new Request(endereco(k),{headers:{authorization:'Bearer '+token}}))).text();
  assert(!publico.includes('Recado privado')&&!publico.includes('bbRec'));
  assert(privado.includes('Recado privado')&&privado.includes('25000'));
}
assert.equal((await dados(new Request(endereco('lixeira')))).status,403);
/* Cofre: escondido some, "só o nome" mostra nome e rank sem texto, completo mostra tudo menos o segredo */
await store.setJSON('dados:arquivos',{v:{itens:[
  {id:'a1',pasta:'ini',nome:'Zabuza',ver:'oculto',texto:'Espadachim da névoa'},
  {id:'a2',pasta:'ini',nome:'Haku',ver:'nome',rank:'B',texto:'Usa Hyōton',segredo:'É menino'},
  {id:'a3',pasta:'mis',nome:'Ponte de Nami',ver:'tudo',texto:'Escoltar Tazuna',segredo:'Gatō paga os ninjas',rec:9},
  {id:'a4',pasta:'ini',nome:'Gatō',oculto:true,texto:'Mafioso'}]},rev:1});
const cofrePub=await (await dados(new Request(endereco('arquivos')))).json();
const nomesCofre=cofrePub.v.itens.map(x=>x.nome);
assert.deepEqual(nomesCofre,['Haku','Ponte de Nami']);
assert.equal(cofrePub.v.itens[0].texto,'');assert.equal(cofrePub.v.itens[0].rank,'B');
assert.equal(cofrePub.v.itens[1].texto,'Escoltar Tazuna');
assert(!JSON.stringify(cofrePub).includes('Gatō paga')&&!JSON.stringify(cofrePub).includes('É menino'));
const assinatura={tipo:'arma',nome:' Lâmina de treino ',propriedade:'precisa',alcance:' Curto '};
const edicao={...fichaAssinatura,idade:'23',bio:{altura:177},bbTx:'Tentativa ignorada',equipamento:assinatura,em:2};
assert.equal((await dados(req({k:'fichas',fichas:[edicao],...pessoa}))).status,200);
const apos=await store.get('dados:fichas');
assert.equal(apos.v[0].idade,'23');
assert.equal(apos.v[0].bio.altura,177);
assert.equal(apos.v[0].bbTx,fichaAssinatura.bbTx);
assert.equal(apos.v[0].equipamento.nome,'Lâmina de treino');
const alteracaoOutro={...apos.v[0],idade:'50',equipamento:{...assinatura,nome:'Equipamento de outro jogador'},em:apos.v[0].em+1};
assert.equal((await dados(req({k:'fichas',fichas:[alteracaoOutro],perfil:'u'+provaOutro.slice(0,16),prova:provaOutro}))).status,200);
const protegido=(await store.get('dados:fichas')).v[0];
assert.equal(protegido.idade,'23');
assert.equal(protegido.equipamento.nome,'Lâmina de treino');

const yuki={nivel:35,cla:'yuki'};
const byakugan={nivel:25,cla:'hyuuga',djEst:1};
assert.deepEqual(validaCompras(byakugan,byakugan,['visao','kaiten']),['kaiten']);
assert.deepEqual(validaCompras({nivel:20,cls:'tai'},{},['portao1']),[]);
assert.deepEqual(validaCompras({nivel:20,cls:'tai'},{marcosLinhagem:['portao1']},['portao1']),['portao1']);
assert.deepEqual(validaCompras(yuki,yuki,['espelhos','agulhas','espelhos']),['agulhas','espelhos']);
assert.deepEqual(validaCompras({nivel:1,cla:'yuki'},{linhagem:['agulhas']},['espelhos']),['agulhas']);
assert.deepEqual(validaCompras({nivel:100,cla:'uchiha'},{},['tomoe1','mangekyo']),[]);
assert.deepEqual(validaCompras({nivel:100,cla:'uchiha'},{marcosLinhagem:['tomoe1','tomoe2','tomoe3']},['tomoe1','tomoe2','tomoe3','mangekyo']),
  ['tomoe1','tomoe2','tomoe3']);
/* evoluir o Sharingan também pede o requisito secreto marcado pelo mestre */
assert.deepEqual(validaCompras({nivel:100,cla:'uchiha'},{marcosLinhagem:['tomoe1']},['tomoe1','tomoe2','tomoe3']),['tomoe1']);
/* kit: apoio, ofensivo da natureza do ninja, apoio opcional */
const ficha={cla:'yuki',afin:'',iniModelo:2,iniOk:1,jutsus:[{n:'Mizu Bunshin'},{n:'Sensatsu Suishō'},{n:'Kirigakure'}]};
assert.equal(validaIniciais(ficha).length,3);
assert.equal(validaIniciais({...ficha,jutsus:[{n:'Mizu Bunshin'},{n:'Reppūshō'}]}).length,2);
assert.deepEqual(validaIniciais({...ficha,jutsus:[{n:'Mizu Bunshin'},{n:'Konoha Reppu'}]}),[],'ofensivo sem natureza não entra');
assert.deepEqual(validaIniciais({...ficha,jutsus:[{n:'Sensatsu Suishō'},{n:'Mizu Bunshin'}]}),[],'ordem errada');
assert.deepEqual(validaIniciais({...ficha,jutsus:[{n:'Mizu Bunshin'},{n:'Gōkakyū'}]}),[],'katon não é do yuki');
assert.deepEqual(validaIniciais({cla:'senju',afin:'Doton',iniModelo:2,iniOk:1,jutsus:[{n:'Shōsen'},{n:'Mokuton: Sashiki no Jutsu'}]}),[],'mokuton sem despertar');
assert.equal(validaIniciais({cla:'senju',afin:'Doton · Mokuton',iniModelo:2,iniOk:1,jutsus:[{n:'Moku Bunshin'},{n:'Mokuton: Sashiki no Jutsu'}]}).length,2);

const js=nomes=>nomes.map(n=>readFileSync(new URL('../fonte/'+n+'.js',import.meta.url),'utf8')).join('\n');
const motor=runInNewContext(js(['data','motor'])+'\n;MOTOR');
const combate=motor.novaArena('teste');
const st={hp:1000,vidaMax:1000,ckMax:500,acoes:1,soco:160,res:0};
const um=motor.lutador({id:'um',nome:'Atacante',st});
const dois=motor.lutador({id:'dois',nome:'Esquiva',st:{...st,passo:3},lado:'i'});
combate.comb=[um,dois];
motor.iniciar(combate);
assert(motor.agir(combate,{autor:um.id,tipo:'soco',dAtk:10,alvos:[dois.id],def:{[dois.id]:{tipo:'esquiva',d:20}}}).ok);
assert.equal(motor.acoesDe(dois),1);
motor.comecaTurno(combate,dois);
assert.equal(motor.acoesDe(dois),2);
motor.comecaTurno(combate,dois);
assert.equal(motor.acoesDe(dois),1);
const lutaAssinatura=motor.novaArena('Assinaturas');
const assinaturaSt={...st,cls:'ken',arma:160,equipamento:{tipo:'arma',propriedade:'precisa'}};
const ken=motor.lutador({id:'ken',nome:'Ken',st:assinaturaSt});
const alvoArma=motor.lutador({id:'alvo',nome:'Alvo',lado:'i',st:{...st,res:60}});
lutaAssinatura.comb=[ken,alvoArma];
motor.iniciar(lutaAssinatura);
const ataque={autor:ken.id,tipo:'arma',alvos:[alvoArma.id],dAtk:10};
const semAssinatura=motor.previa(lutaAssinatura,ken,ataque,alvoArma);
assert.equal(motor.previa(lutaAssinatura,ken,{...ataque,assinatura:true},alvoArma).atk.b,semAssinatura.atk.b+1);
motor.poeCond(ken,'Desarmado',1);
assert.equal(motor.agir(lutaAssinatura,{...ataque,assinatura:true}).ok,false);
ken.cond=[];
ken.st.equipamento.propriedade='perfurante';
const comAssinatura={...ataque,assinatura:true};
const antes=motor.previa(lutaAssinatura,ken,comAssinatura,alvoArma);
assert(antes.dano.acerto>semAssinatura.dano.acerto);
assert(motor.agir(lutaAssinatura,comAssinatura).ok);
assert.equal(alvoArma.vida,alvoArma.st.vidaMax-antes.dano.acerto);
const boneco=motor.lutador({id:'boneco',nome:'Boneco',mestreDe:ken.id,parceiro:'marionete',
  st:{...st,cls:'kug',arma:160,equipamento:{tipo:'marionete',propriedade:'precisa'}}});
assert.match(motor.previa(lutaAssinatura,boneco,{...comAssinatura,autor:boneco.id},alvoArma).atk.nota.join(' '),/assinatura/);

console.log('Mesa OK — chat, publicação, dados, turnos, resolução do mestre, linhagem, jutsus, Passo Fantasma, biografia, Bingo Book e equipamentos.');

const merge=runInNewContext(readFileSync(new URL('../fonte/arena-merge.js',import.meta.url),'utf8')+';fundeAR');
const base={id:'t',ordem:['a','b'],vez:1,comb:[{id:'a'},{id:'b'}],mesa:{pos:{a:{x:10},b:{x:10}}}};
const local=structuredClone(base),remoto=structuredClone(base);
local.mesa.pos.a.x=70;remoto.mesa.pos.a.x=80;remoto.mesa.pos.b.x=200;
local.comb.shift();const unido=merge(base,local,remoto);
assert.equal(unido.mesa.pos.a.x,70);assert.equal(unido.mesa.pos.b.x,200);
assert.equal(unido.ordem[unido.vez],'b');assert.doesNotThrow(()=>merge({id:'t'},{id:'t'},{id:'t'}));
const {perfilDaMesa}=await import('../netlify/lib/mesa-permissoes.mjs');
assert.equal((await perfilDaMesa(store,pessoa)).id,perfil);
assert.equal(await perfilDaMesa(store,{...pessoa,prova:prova.slice(0,16)+'2'.repeat(48)}),null);
const concorrente=new Memoria();await concorrente.setJSON('mestre:aparelhos',[{h:hashChave(token)}]);
await concorrente.setJSON('credencial:'+perfil,{hash:hashProva});
const moverAgora=criarArena(()=>concorrente);
const mesaConc=structuredClone(guerra);
for(const id of ['b','c']){mesaConc.comb.push({id,mestreDe:'ryuu',dono:perfil});mesaConc.lib.push(id)}
await moverAgora(req({s:JSON.stringify(mesaConc),base:0},true));
const resultados=await Promise.all([moverAgora(req({s:JSON.stringify(mesaConc),base:1},true)),...['ryuu','b','c'].map(id=>moverAgora(req({acao:'mover',luta:'ponte',base:0,posicoes:{[id]:{x:200,y:200}},...pessoa})))]);
assert(resultados.slice(1).every(r=>r.status===200));
for(const id of ['ryuu','b','c'])assert.equal(JSON.parse((await concorrente.get('arena')).s).mesa.pos[id].x,200);

// Clientes independentes usam HTTP e as Functions reais sobre um store de teste.
const {createServer}=await import('node:http');
const {criar:criarPerfil}=await import('../netlify/functions/perfil.mjs');
const dbHTTP=new Memoria();
const funcs={perfil:criarPerfil(()=>dbHTTP),arena:criarArena(()=>dbHTTP),dados:criarDados(()=>dbHTTP),feed:criarFeed(()=>dbHTTP)};
await dbHTTP.setJSON('mestre:aparelhos',[{h:hashChave(token)}]);
const srv=createServer(async(q,s)=>{
  try{
    const buf=[];for await(const parte of q)buf.push(parte);
    const req=new Request('http://localhost'+q.url,{method:q.method,headers:q.headers,body:q.method==='GET'?undefined:Buffer.concat(buf)});
    const r=await funcs[q.url.slice(1)](req,{ip:'teste'});s.writeHead(r.status);s.end(await r.text());
  }catch{s.writeHead(500);s.end()}
});
await new Promise(r=>srv.listen(0,'127.0.0.1',r));
try{
 const url='http://127.0.0.1:'+srv.address().port;
 const post=(p,b,m=false)=>fetch(url+'/'+p,{method:'POST',headers:{'content-type':'application/json',...(m?{authorization:'Bearer '+token}:{})},body:JSON.stringify(b)});
 const login={apelido:'Ninja teste',pin:'2649'};
 const sessao=await (await post('perfil',{...login,acao:'cadastra'})).json();
 assert.equal((await post('perfil',{...login,acao:'cadastra'})).status,409);
 assert.equal((await post('perfil',{...login,pin:'0000'})).status,403);
 assert.equal((await post('perfil',{apelido:'Ninguem aqui',pin:'1234'})).status,404);
 assert.match(sessao.prova,/^[0-9a-f]{64}$/);
 assert.deepEqual(await (await post('perfil',login)).json(),sessao);
 const luta=structuredClone(guerra);luta.comb[0].dono=sessao.perfil;
 assert.equal((await post('arena',{s:JSON.stringify(luta),base:0},true)).status,200);
 const mover={acao:'mover',base:0,luta:luta.id,posicoes:{ryuu:{x:90,y:120}},...sessao};
 assert.equal((await post('arena',mover)).status,200);
 assert.equal((await post('arena',{...mover,prova:'0'.repeat(64)})).status,403);
 const dado={tipo:'dado',lados:20,manual:13,combatente:'ryuu',luta:luta.id,...sessao};
 assert.equal((await post('feed',{...dado,prova:'0'.repeat(64)})).status,401);
 assert.equal((await post('dados',{k:'fichas',fichas:[],...sessao,prova:'0'.repeat(64)})).status,403);
 const d=await post('feed',dado);
 assert.equal((await d.json()).evento.total,13);
 assert.equal(JSON.parse((await (await fetch(url+'/arena')).json()).s).mesa.pos.ryuu.y,120);
 const remoto=await (await fetch(url+'/arena')).json(), comQueda=JSON.parse(remoto.s);
 const caido=comQueda.comb.find(c=>c.id==='ryuu');
 Object.assign(caido,{vida:0,caido:true,quedas:1,queda:{estado:'pronto',dt:1}});
 assert.equal((await post('arena',{base:remoto.rev,s:JSON.stringify(comQueda)},true)).status,200);
 const pedido={acao:'queda',base:remoto.rev,luta:luta.id,combatente:'ryuu',quedas:1,...sessao};
 assert.equal((await post('arena',{...pedido,prova:'0'.repeat(64)})).status,403);
 const rolagens=await Promise.all([post('arena',pedido),post('arena',pedido)]);
 assert.deepEqual(rolagens.map(r=>r.status).sort(),[200,409]);
 const publicado=await (await fetch(url+'/arena')).json(), compartilhada=JSON.parse(publicado.s);
 assert.equal(compartilhada.rolagensQueda.length,1);
 assert.equal(compartilhada.rolagensQueda[0].passou,true);
 assert.equal(compartilhada.comb.find(c=>c.id==='ryuu').queda.estado,'estavel');
 const antigo=(await import('node:crypto')).createHash('sha256').update('legado:4567').digest('hex');
 const perfilAntigo='u'+antigo.slice(0,16);
 await dbHTTP.setJSON('dados:fichas',{v:[{dono:perfilAntigo}]});
 assert.equal((await post('perfil',{apelido:'Legado',pin:'4567'})).status,403);
 assert.equal((await post('perfil',{acao:'liberar',perfil:perfilAntigo})).status,403);
 const inicio=Date.now();
 const {codigo:expirado}=await (await post('perfil',{acao:'liberar',perfil:perfilAntigo},true)).json();
 const chave='credencial:'+perfilAntigo, emissao=await dbHTTP.get(chave);
 assert(emissao.expira>=inicio+86400000&&emissao.expira<=Date.now()+86400000);
 await dbHTTP.setJSON(chave,{...emissao,expira:Date.now()-1});
 assert.equal((await post('perfil',{apelido:'Legado',pin:'4567',codigo:expirado})).status,403);
 const {codigo}=await (await post('perfil',{acao:'liberar',perfil:perfilAntigo},true)).json();
 const mig=await (await post('perfil',{apelido:'Legado',pin:'4567',codigo})).json();
 assert.equal(mig.perfil,perfilAntigo);assert.notEqual(mig.prova,antigo);
 assert.equal((await dbHTTP.get(chave)).codigo,undefined);
 assert.deepEqual(await (await post('perfil',{apelido:'Legado',pin:'4567'})).json(),mig);
 for(let i=9;i<10;i++)assert.equal((await post('perfil',login)).status,200);
 assert.equal((await post('perfil',login)).status,429);
}finally{srv.closeAllConnections();await new Promise(r=>srv.close(r))}
