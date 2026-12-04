import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';

const fonte=['data','criacao-regras','linhagem-regras','motor','conta-combate']
  .map(n=>readFileSync(new URL('../fonte/'+n+'.js',import.meta.url),'utf8')).join('\n');
const {M,api,guia,info,libera} = runInNewContext(fonte+
  '\n;({M:MOTOR,api:contaApiCombate,guia:GUIA_TECNICAS_CLA,info:infoJutsu,libera:jtLiberado})');
function caso(perks={}){
  const st={vidaMax:2000,ckMax:1000,acoes:5,soco:400,arma:400,jut:600,res:100,agi:40,con:30};
  const A=M.novaArena('Teste'),p=M.lutador({id:'p',nome:'Ninja',lado:'a',st:{...st,perks}}),
    i=M.lutador({id:'i',nome:'Rival',lado:'i',st:{...st}}),
    a=M.lutador({id:'a',nome:'Aliado',lado:'a',st:{...st}});
  A.comb=[p,i,a]; M.iniciar(A);
  const acao=(tipo,nomeTec,alvo=i,extra={})=>({tipo,nomeTec,autor:p.id,alvos:[alvo.id],rank:'C',dAtk:10,...extra});
  return {A,p,i,a,acao};
}
test('Fúria exige vida perdida para o lado inimigo e acompanha cura e escudo',()=>{
  const {p,a,i}=caso({'Fúria da Juventude':3});
  for(const origem of [p,a,undefined]){M.descontaDano(p,1200,origem);assert.equal(M.furia(p).dano,0);M.recuperaVida(p,2000)}
  p.escudo.v=900;M.descontaDano(p,900,i);assert.equal(p.vidaPerdidaInimigos||0,0);
  M.descontaDano(p,1000,i);assert.equal(M.furia(p).dano,0);
  M.descontaDano(p,1,i);assert.equal(M.furia(p).dano,.25);assert.equal(M.furia(p).dado,1);
  M.descontaDano(p,500,i);assert.equal(M.furia(p).dano,.4);assert.equal(M.poeCond(p,'Atordoado',1),false);
  M.recuperaVida(p,800);assert.equal(M.furia(p).imune,false);assert.equal(M.furia(p).dano,0);
});
test('Chuva de Aço calcula a defesa em cada acerto e coincide com a vida após resolver',()=>{
  const {A,p,i,acao}=caso({'Chuva de Aço':3,'Mira de Agulha':2});
  const ataque=acao('arma','',i,{distancia:true});
  assert.equal(M.previa(A,p,acao('arma',''),i).dano.acerto,300);
  assert.equal(M.previa(A,p,ataque,i).dano.acerto,900);
  assert(M.agir(A,ataque).ok);assert.equal(i.vida,1100);
  const resultado=api({base:520,chuva:true,acertos:4,resistencia:100});
  assert.deepEqual(Array.from(resultado.acertos,x=>x.total),[420,160,160,160]);
});
test('Regras de resistência, custo e crítico acompanham o nível do perk',()=>{
  const {A,p,i,acao}=caso({'Punho de Aço':'3','Ruptura':2,'Controle Refinado':3,'Fio da Navalha':2});
  assert.equal(M.ignoraResistencia(p,acao('soco','')),.35);
  assert.equal(M.ignoraResistencia(p,acao('arma','')),0);
  assert.equal(M.ignoraResistencia(p,acao('jutsu','')),.5);
  assert.equal(M.custo('jutsu','C',p,'Intermediário'),105);assert.equal(M.criticoMinimo(p),18);
  assert.equal(M.previa(A,p,acao('soco',''),i).dano.acerto,335);
});
test('Técnicas familiares validam parceiros, alvo, custo e recarga antes de gastar',()=>{
  const {A,p,i,a,acao}=caso();
  assert.equal(M.agir(A,acao('tecnica','Gatsūga')).ok,false);
  a.mestreDe=p.id;a.parceiro='ninken';assert(M.agir(A,acao('tecnica','Gatsūga')).ok);
  assert.equal(M.agir(A,acao('apoio','Bubun Baika no Jutsu',a)).ok,false);
  assert(M.agir(A,acao('apoio','Bubun Baika no Jutsu',p)).ok);
  assert.equal(M.previa(A,p,acao('soco',''),i).dano.acerto,380);
  assert.equal(M.previa(A,p,acao('jutsu',''),i).dano.acerto,500);
  const antes=i.vida,ck=p.ck;
  assert.equal(M.agir(A,acao('controle','Kagemane no Jutsu',a)).ok,false);assert.equal(p.ck,ck);
  assert(M.agir(A,acao('controle','Kagemane no Jutsu')).ok);assert(M.temC(i,'Preso'));
  assert.equal(i.vida,antes);assert.equal(p.ck,ck-150);
  assert.equal(M.agir(A,acao('controle','Kagemane no Jutsu')).ok,false);
});
test('Regeneração por turno respeita o máximo e reduz a perda hostil que sustenta a Fúria',()=>{
  const {A,p,i}=caso({'Fôlego de Fornalha':3,'Respiração de Chakra':2,'Fúria da Juventude':2});
  M.descontaDano(p,1100,i);p.ck=980;M.poeCond(p,'Cego',2);M.comecaTurno(A,p);
  assert.equal(p.vida,900+Math.round(160*.9));assert.equal(p.ck,1000); /* ferimento Médio: a regeneração rende 90% */assert(!M.temC(p,'Cego'));assert.equal(M.furia(p).dano,0);
});
test('Todos os guias apontam para técnicas cadastradas e respeitam clã, marco e elemento',()=>{
  assert.equal(Object.keys(guia).length,18);
  for(const nomes of Object.values(guia))for(const n of nomes)assert(info(n),n);
  const larico=info('Karamatsu no Mai');
  assert(!libera(larico,{cla:'kaguya'}));assert(libera(larico,{cla:'kaguya',linhagem:['larico']}));
  assert(!libera(larico,{cla:'yuki',linhagem:['larico']}));
  assert(!libera(info('Suiton: Suidanha'),{cla:'senju',afin:'Katon'}));assert(libera(info('Suiton: Suidanha'),{cla:'senju',afin:'Suiton'}));
});

test('Punho de Aço soma 2 / 3 / 3 por Taijutsu por Taijutsu conforme o nível',()=>{
  for(const tai of [0,1,36,40]){
    assert.equal(M.bonusPunho(tai,0),0);
    for(const nivel of [1,2,3])assert.equal(M.bonusPunho(tai,nivel),[0,2,3,3][nivel]*tai);
  }
});
test('Suirō imobiliza os dois combatentes no acerto e preserva a vida',()=>{
  const {A,p,i,acao}=caso();const vida=i.vida;
  assert(M.agir(A,acao('controle','Suirō')).ok);assert(M.temC(p,'Preso'));assert(M.temC(i,'Preso'));assert.equal(i.vida,vida);
});
test('Shunshin cobra chakra uma vez no turno e deixa as ações disponíveis',()=>{
  const {A,p,i,acao}=caso(),habil=acao('habil','Shunshin',i,{livre:true,deslocamento:true,custo:150}),ck=p.ck;
  assert(M.agir(A,habil).ok);assert(!M.agir(A,habil).ok);assert.equal(p.seq,0);assert.equal(p.ck,ck-150);
  M.comecaTurno(A,p);assert(M.agir(A,habil).ok);
});
test('Baransu adapta por inimigo após dano à vida em ambas as contas',()=>{
  for(const [assin,pct] of [[0,10],[1,15],[2,20]])for(const api of [false,true]){
    const {A,p,i,a,acao}=caso();Object.assign(p.st,{cls:'bar',assin});
    M.descontaDano(p,5,a);M.descontaDano(p,5,p);assert.equal(M.adaptacao(p,a),0);
    p.escudo={v:50,t:2};M.descontaDano(p,50,i);assert.equal(M.adaptacao(p,i),0);
    const ataque=()=>M.bonusAtaque(A,p,'soco',0,i,{previa:true}).b;
    const defesa=()=>M.bonusDefesa(A,p,'bloqueio',0,i,{previa:true}).b;
    const at=ataque(),df=defesa();
    const recebido={autor:i.id,alvos:[p.id],tipo:'soco',dAtk:10,confirmado:'acerto'};
    if(api)recebido.apiImpacto={total:10};
    assert(M.agir(A,recebido).ok);assert.equal(M.adaptacao(p,i),pct);
    assert.equal(ataque(),at+1);assert.equal(defesa(),df+1);
    assert.equal(M.descontaDano(p,10,i).adaptou,false);
    const golpe=acao('soco',''),v=M.previa(A,p,golpe,i).dano.acerto;
    assert.equal(v,Math.round(400*(1+pct/100))-100);
    const antes=i.vida;assert(M.agir(A,golpe).ok);assert.equal(antes-i.vida,v);
  }
});

test('Sobrecarga cobra só uma vez, preserva a preparação em comandos inválidos e consome até no erro',()=>{
  for(const nivel of [1,2,3]){
    const {A,p,i,acao}=caso({'Sobrecarga':nivel,'Fúria da Juventude':3});
    const preparar=acao('habil','Sobrecarga',p,{livre:true,perkNome:'Sobrecarga'});
    assert(M.agir(A,preparar).ok);assert.equal(p.vida,1800);assert.equal(M.furia(p).dano,0);
    assert.equal(M.agir(A,preparar).ok,false);assert.equal(p.vida,1800);
    const jutsu=acao('jutsu','');p.ck=0;
    assert.equal(M.agir(A,jutsu).ok,false);assert(p.sobrecarga);
    p.ck=1000;
    const esperado=600*(1+[0,.3,.5,1][nivel])-100;
    assert.equal(M.previa(A,p,jutsu,i).dano.acerto,esperado);
    assert(M.agir(A,jutsu).ok);assert.equal(i.vida,2000-esperado);assert(!p.sobrecarga);
    assert(M.agir(A,preparar).ok);
    const r=M.agir(A,{...jutsu,confirmado:'erro',dAtk:12,apiImpacto:{total:200}});
    assert(r.ok);assert(!p.sobrecarga);assert(r.linhas.some(x=>x.includes('d20=12 ')));
    assert.equal(i.vida,2000-esperado);
  }
});
test('Perk contextual respeita custo, duração e esgotamento e permite arbitrar cenas',()=>{
  const {A,p,a,acao}=caso({'Previsão Calculada':1});
  const uso=acao('habil','Previsão Calculada',a,{perkNome:'Previsão Calculada',custo:50,livre:true,arbitragem:{dado:2,dano:0,t:1,nota:'Usou a informação'}});
  assert(M.agir(A,uso).ok);assert.equal(p.ck,950);assert.equal(M.bonusEfeito(a,'dado'),2);
  assert(!M.agir(A,uso).ok);assert.equal(p.ck,950);
  M.fimTurno(A,a);assert.equal(M.bonusEfeito(a,'dado'),0);
});
test('Bônus no próximo dado vale para a rolagem inteira contra vários alvos',()=>{
  const {A,p,a,i,acao}=caso({'Voz de Comando':1});
  assert(!M.agir(A,acao('habil','Voz de Comando',i,{livre:true,perkNome:'Voz de Comando'})).ok);
  assert(M.agir(A,acao('habil','Voz de Comando',a,{livre:true,perkNome:'Voz de Comando'})).ok);
  const r=M.agir(A,{autor:a.id,tipo:'soco',dAtk:12,alvos:[p.id,i.id]});
  assert(r.ok);assert.equal(r.linhas.filter(x=>x.includes('+2 Voz de Comando')).length,2);assert.equal(a.buffs.length,0);
});
test('Corpo Endurecido respeita origem, alcance e absorção por escudo nos dois modos',()=>{
  for(const api of [false,true])for(const distancia of [false,true])for(const escudo of [0,300]){
    const {A,p,i,acao}=caso();i.st.perks={'Corpo Endurecido':3};i.escudo.v=escudo;
    const hit=acao('arma','',i,{distancia,...(api?{apiImpacto:{total:300}}:{})});
    assert(M.agir(A,hit).ok);assert.equal(p.vida,distancia||escudo?2000:1955);
  }
});
test('Sangue Grosso bloqueia veneno e encurta atordoamento sem encurtar apoio',()=>{
  const {p}=caso({'Sangue Grosso':3});assert(!M.poeCond(p,'Envenenado',3));assert(!M.poeCond(p,'Sangrando',2));
  assert(M.poeCond(p,'Atordoado',4));assert.equal(p.cond[0].t,2);
  M.poeCond(p,'Lido',2);assert.equal(p.cond[1].t,2);
});
test('Dor Fantasma usa a origem hostil e Selo de Domínio aparece no teste de resistência',()=>{
  const {A,p,i,acao}=caso({'Dor Fantasma':2,'Selo de Domínio':3});
  i.st.perks={'Mente Fortaleza':2,'Kai':2};p.st.gen=200;i.st.cha=0;
  const g=acao('genjutsu','',i,{def:{i:{tipo:'negar',d:1}}});
  assert.equal(M.previa(A,p,g,i).def.b,6);
  const j=acao('jutsu','',i,{def:{i:{tipo:'negar',d:1}}});assert.equal(M.previa(A,p,j,i).def.b,-3);
  assert(M.agir(A,acao('genjutsu','')).ok);const antes=i.vida;
  M.comecaTurno(A,i);assert.equal(antes-i.vida,160);
});
test('Mente Fortaleza III barra genjutsu D/C inclusive na conta API e permite rank B',()=>{
  for(const modo of ['kon','api'])for(const rank of ['D','C','B']){
    const {A,p,i,acao}=caso();p.st.gen=200;i.st.perks={'Mente Fortaleza':3};
    const golpe=acao('genjutsu','',i,{rank,...(modo==='api'?{apiImpacto:{total:100}}:{})});
    assert.equal(M.previa(A,p,golpe,i).dano.acerto===0,rank!=='B');
    assert(M.agir(A,golpe).ok);
    assert.equal(M.temC(i,'Em genjutsu'),rank==='B');assert.equal(i.vida===2000,rank!=='B');
  }
});
test('As 97 perks nos três níveis carregam texto e passam por prévia e resolução sem alterar a ficha',()=>{
  const catalogo=runInNewContext(fonte+';PK');assert.equal(catalogo.length,97);
  for(const e of catalogo)for(const nivel of [1,2,3]){
    const nome=e[1],{A,p,i,acao}=caso({[nome]:nivel});assert(e[1+nivel]?.trim(),nome);
    const antes=JSON.stringify(A),golpe=acao('soco','');
    const previa=M.previa(A,p,golpe,i);assert.equal(JSON.stringify(A),antes,nome);
    const r=M.agir(A,golpe);assert(r.ok,nome);assert.equal(2000-i.vida,previa.dano.acerto,nome);
    assert.equal(p.st.perks[nome],nivel);
  }
});
test('Inquebrável limita a vida por acerto depois do escudo e concede bônus só no próximo turno',()=>{
  const {A,p,i,acao}=caso({'Chuva de Aço':1});i.st.perks={'Inquebrável':3};i.escudo.v=300;p.st.arma=2000;
  const hit=acao('arma','',i,{distancia:true}),prev=M.previa(A,p,hit,i);
  assert.equal(prev.dano.acerto,1500);assert(!i.inquebravelProx);
  assert(M.agir(A,hit).ok);assert.equal(i.vida,800);assert(i.inquebravelProx);assert.equal(M.bonusEfeito(i,'dado'),0);
  M.comecaTurno(A,i);assert.equal(M.bonusEfeito(i,'dado'),1);M.fimTurno(A,i);assert.equal(M.bonusEfeito(i,'dado'),0);
});

test('Kagemane prende e tira 1 ação do próximo turno do alvo',()=>{
  const {A,p,i,acao}=caso();
  const r=M.agir(A,acao('controle','Kagemane no Jutsu',i,{dAtk:15}));
  assert.equal(r.ok,true);
  assert.ok(i.cond.some(k=>k.n==='Preso'));
  assert.equal(i.perdeAcao,1);
});
test('Jūken fecha tenketsu: custo +10% por pilha, −1 no dado com 3 e Chakra bloqueado com 6',()=>{
  const {A,p,i,acao}=caso();
  const base=M.custo('jutsu','C',i,'Intermediário');
  M.fechaTenketsu(i,2,true,()=>{});assert.equal(M.tenketsuDe(i),2);
  assert.equal(M.custo('jutsu','C',i,'Intermediário'),Math.round(base*1.2));
  M.fechaTenketsu(i,1,true,()=>{});
  const sem=M.bonusAtaque(A,p,'jutsu',0,i,{}).b,com=M.bonusAtaque(A,i,'jutsu',0,p,{});assert.ok(com.nota.some(n=>n.includes('tenketsu')));
  M.fechaTenketsu(i,3,true,()=>{});assert.ok(M.temC(i,'Chakra bloqueado'));assert.equal(M.tenketsuDe(i),3);
  i.ck=1000;A.vez=A.ordem.indexOf(i.id);
  const r=M.agir(A,{tipo:'jutsu',nomeTec:'',autor:i.id,alvos:[p.id],rank:'C',dAtk:10});
  assert.equal(r.ok,false);assert.match(r.erro,/Chakra bloqueado/);
  const {A:B,p:q,i:j,acao:ac}=caso();
  const res=M.agir(B,{...ac('tecnica','Jūken',j),confirmado:'acerto'});
  assert.ok(res.ok);assert.equal(M.tenketsuDe(j),1);
});
test('Técnica física de rank D nunca bate menos que o soco; Byakugan soma no Punho Suave até 75%',()=>{
  const {p}=caso();
  assert.equal(M.danoBase(p,'tecnica','D'),M.danoBase(p,'soco','C'));
  assert.equal(M.danoBase(p,'tecnica','B'),Math.max(p.st.soco,p.st.arma)*1.2);
  assert.equal(M.ignoraResistencia(p,{tipo:'tecnica',nomeTec:'Jūken',ignora:.5}),.5);
  p.olho={id:'byakugan',ign:.35};
  assert.equal(M.ignoraResistencia(p,{tipo:'tecnica',nomeTec:'Jūken',ignora:.5}),.75);
  assert.equal(M.ignoraResistencia(p,{tipo:'soco'}),.35);
});
test('Jutsus aplicam o efeito que o texto promete (Daitoppa, Chakra no Mesu, Kai)',()=>{
  const fx=runInNewContext(fonte+';({JT_FX,JT_TATICOS})');
  assert.deepEqual([...fx.JT_FX['Daitoppa'].conds],['Derrubado']);
  assert.equal(fx.JT_FX['Chakra no Mesu'].tipo,'jutsu');assert.equal(fx.JT_FX['Chakra no Mesu'].ignora,1);
  assert.deepEqual([...fx.JT_TATICOS['Kai'].efeito.limpa],['Em genjutsu']);
  assert.ok(fx.JT_TATICOS['Omote Renge'].aoAcertar&&fx.JT_TATICOS['Omote Renge'].recarga>=2);
});
test('Punho Suave soma Chakra no golpe de tenketsu e Baransu ganha +1% a cada 5 níveis na Adaptação',()=>{
  const {p}=caso();p.st.juken=30;
  assert.equal(M.danoBase(p,'tecnica','D',{nomeTec:'Jūken'}),430);
  assert.equal(M.danoBase(p,'tecnica','D',{nomeTec:'Konoha Reppu'}),400);
  const {A,i,acao,p:b}=caso();b.st.cls='bar';b.st.nivel=23;b.st.assin=0;b.adapt={[i.id]:true};
  const f=M.fatorDano(A,b,i,i,acao('soco',''),{tipo:'soco',fis:true});
  assert.ok(f.L.some(([t,x])=>t==='Adaptação'&&x==='+14%'));
  b.st.nivel=60;assert.ok(M.fatorDano(A,b,i,i,acao('soco',''),{tipo:'soco',fis:true}).L.some(([t,x])=>t==='Adaptação'&&x==='+18%'));
});
test('Fúria liga mais cedo a cada nível (30% / 40% / 50% da vida)',()=>{
  for(const [nivel,perda] of [[1,1401],[2,1201],[3,1001]]){
    const {p,i}=caso({'Fúria da Juventude':nivel});
    M.descontaDano(p,perda-2,i);assert.equal(M.furia(p).dano,0);
    M.descontaDano(p,2,i);assert.equal(M.furia(p).dano,nivel===1?.15:.25);
  }
});
test('Custo de chakra abre a conta e bate com o custo cobrado',()=>{
  const {p}=caso({'Controle Refinado':2});p.st.cls='nin';
  const d=M.custoDetalhe('jutsu','C',p,'Intermediário');
  assert.equal(d.final,M.custo('jutsu','C',p,'Intermediário'));
  assert.equal(d.bruto-d.descontado+d.adicionado,d.final);
  assert.match(M.custoTexto('jutsu','C',p,'Intermediário'),/Selos Rápidos.*Controle Refinado II/);
});
test('Gume de Aço, Afinidade e Mãos de Cura: número inteiro e o segundo efeito',()=>{
  const {p,i,acao}=caso({'Gume de Aço':3,'Afinidade Primordial':2,'Mãos de Cura':2});
  assert.equal(M.ignoraResistencia(p,acao('arma','')),.35);
  assert.equal(M.ignoraResistencia(p,acao('jutsu','')),.2);
  i.cond=[{n:'Sangrando',t:2},{n:'Envenenado',t:2}];
  assert.equal(M.modCura(i,0,2).m,.65);assert.equal(M.modCura(i,0,3).m,1);assert.equal(M.modCura(i,0,0).m,.52);
});
test('Chain: jutsu que erra deixa ir na mão 1x por turno; o soco que erra quebra',()=>{
  const {A,p,i,acao}=caso();p.st.acoes=4;
  const r1=M.agir(A,acao('jutsu','',i,{dAtk:1}));assert(r1.ok);assert.equal(r1.fimTurno,false);
  assert.equal(M.agir(A,acao('jutsu','',i,{dAtk:20})).ok,false);
  const r2=M.agir(A,acao('soco','',i,{dAtk:1}));assert(r2.ok);assert.equal(r2.fimTurno,true);
});
