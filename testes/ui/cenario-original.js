Object.assign(cfg,{tutorial:1,semIntro:1,som:0,mus:0,loginAdiado:1,calmo:1,arMesa:1});
window.__porta=true;
$('#portao').hidden=true;
NUVEM.init=async()=>{};NUVEM.salva=async()=>{};
const refLivres={agi:50,con:18,nin:20,cha:14,gen:6},refClasse={nin:25,men:5};
const nomes=['Raikyū','Suirō','Chidori','Shōsen','Narakumi','Hakke Kūshō','Raijū Tsuiga','Suijinheki','Saikan Chūshutsu','Transferência de Chakra'];
const ref={
  ...fichaTeste(),id:'demo-ficha',nome:'Ryuu Hyūga',idade:'19',nivel:36,patente:'Chunin',iniOk:1,
  afin:'Raiton · Suiton',cla:'hyuuga',cls:'nin',ramo:'principal',dj:'byakugan',djEst:1,dono:'demo-ryuu',
  vidaAt:3550,ckAt:null,livres:refLivres,clsp:refClasse,pkExtra:4,diario:[],ryo:2500,
  perks:{'Punho de Aço':2,'Afinidade Primordial':2,'Reserva Profunda':3,'Passo Fantasma':1},
  jutsus:[...jtIniciais('hyuuga'),...nomes.map(n=>({n,m:'Intermediário',a:100,ma:50}))],
  trava:{livres:{...refLivres},clsp:{...refClasse}},
};
fichas=[ref];
const a=lutadorDeFicha(ref,'a'), b=npc('Sentinela da Névoa',19,'nin','i',false);
AR=MOTOR.novaArena('Treino na Ponte');AR.comb=[a,b];AR.auto=true;MOTOR.iniciar(AR);ajustaLib();
AR.mesa=Mesa.novo({w:32,h:20,fundo:'assets/bm-ponte.webp',escuro:.13});
AR.mesa.pos[a.id]={x:12*AR.mesa.cel,y:11*AR.mesa.cel};AR.mesa.pos[b.id]={x:18*AR.mesa.cel,y:9*AR.mesa.cel};
window.refIr=(id)=>{fAtual=ref.id;aba='status';ir(id,true)};
window.refJogador=()=>{window.__porta=false;cfg.perfil={id:ref.dono,apelido:ref.nome};rArena()};
window.refIr('titulo');
