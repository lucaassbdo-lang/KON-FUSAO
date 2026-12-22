/* Prérequisitos de jogo. Os nomes das técnicas vêm do anime. */
const trilhasLinhagem = [
  { id:'hyoton', nome:'Hyōton', cla:'yuki', nos:[
    ['agulhas','Sensatsu Suishō',1,10,[], '', 'Treino de agulhas de água de Haku.'],
    ['espelhos','Makyō Hyōshō',2,25,['agulhas'], '', 'Forma os espelhos de gelo usados por Haku.'],
    ['tigre','Hyōton: Haryū Mōko',2,45,['espelhos'], 'Domínio do Hyōton', 'Um tigre de gelo gigante. Pede um marco do mestre: anos de treino ou uma luta que puxou o gelo até o limite.'],
  ]},
  { id:'jiton', nome:'Jiton', cla:'kazekage', nos:[
    ['areia','Satetsu Shigure',1,10,[], '', 'Dispara a Areia de Ferro em projéteis.'],
    ['kesshu','Satetsu Kesshū',1,18,['areia'], '', 'Junta a Areia de Ferro em lanças e cubos sólidos.'],
    ['monumento','Satetsu Kaihō',2,25,['areia'], '', 'Espalha a Areia de Ferro numa formação ramificada.'],
  ]},
  { id:'ossos', nome:'Shikotsumyaku', cla:'kaguya', nos:[
    ['camelia','Tsubaki no Mai',1,10,[],'','Dança da Camélia com uma lâmina de osso.'],
    ['larico','Karamatsu no Mai',2,25,['camelia'],'','Dança do Lariço com ossos projetados em defesa.'],
    ['samambaias','Sawarabi no Mai',3,55,['larico'],'','Dança das Samambaias com crescimento de ossos no campo.'],
    ['tessenka','Tessenka no Mai',2,40,['larico'],'Ossos no limite','Dança da Clematite: espinha vira chicote, braço vira broca. Pede um marco: o corpo do Kaguya passou do ponto numa luta.'],
  ]},
  { id:'ketsuryugan', nome:'Ketsuryūgan', cla:'chinoike', nos:[
    ['sangue1','Genjutsu do Ketsuryūgan',1,10,[],'Despertar do Ketsuryūgan','Aplica genjutsu pelo contato visual.'],
    ['sangue2','Técnica de Transformação de Sangue',2,25,['sangue1'],'','Controla líquidos ricos em ferro, inclusive o sangue do alvo.'],
  ]},
  { id:'mokuton', nome:'Mokuton', natureza:true, nos:[
    ['mokujin','Moku Bunshin',1,20,[],'','Cria um clone de madeira.'],
    ['sashiki','Mokuton: Sashiki no Jutsu',1,25,['mokujin'],'','Estacas de madeira brotam do braço.'],
    ['shichuro','Mokuton: Shichūrō no Jutsu',2,35,['mokujin'],'','Prende o alvo numa prisão de quatro pilares.'],
    ['jukai','Jukai Kōtan',3,50,['sashiki','shichuro'],'','Faz árvores crescerem para tomar o campo.'],
    ['mokuryu','Mokuton: Mokuryū no Jutsu',3,70,['jukai'],'Domínio do Mokuton','Dragão de madeira que suga chakra.'],
  ]},
  { id:'yoton', nome:'Yōton', natureza:true, nos:[
    ['kakogan','Yōton: Kakōgan no Jutsu',1,10,[],'','Bolas de lava que grudam no alvo.'],
    ['yokai','Yōton: Yōkai no Jutsu',2,25,['kakogan'],'','Libera material vulcânico que corrói a área atingida.'],
  ]},
  { id:'futton', nome:'Futton', natureza:true, nos:[
    ['komu','Futton: Kōmu no Jutsu',2,25,[],'','Cria uma névoa ácida de Liberação de Vapor.'],
    ['joki','Futton: Jōki Bōi',2,40,['komu'],'','O vapor do corpo empurra os golpes, como o Han.'],
  ]},
  { id:'bakuton', nome:'Bakuton', natureza:true, nos:[
    ['c1','Bakuton: C1',1,10,[],'','Argila moldada em bichinhos que explodem.'],
    ['jiraiken','Bakuton: Jiraiken',2,25,['c1'],'','Produz uma explosão no ponto de contato do golpe.'],
  ]},
  { id:'ranton', nome:'Ranton', natureza:true, nos:[
    ['laser','Ranton: Reizā Sākasu',2,25,[],'','Dispara feixes de luz que seguem o alvo.'],
  ]},
  { id:'shakuton', nome:'Shakuton', natureza:true, nos:[
    ['kajo','Shakuton: Kajōsatsu',2,30,[],'','Usa esferas de calor para desidratar o alvo.'],
  ]},
  /* ===== trilhas dos clãs que não tinham (pente fino 19/12) ===== */
  { id:'fuin', nome:'Fuuinjutsu Uzumaki', cla:'uzumaki', nos:[
    ['fuunyu','Fūnyū no Jutsu',1,1,[],'','Selamento básico que todo Uzumaki aprende em casa.'],
    ['correntes','Kongō Fūsa',2,25,['fuunyu'],'Correntes despertas','Correntes de chakra do sangue Uzumaki. Pede um marco: o mestre decide quando o sangue responde.'],
    ['shishien','Shishienjin',2,45,['correntes'],'','Barreira de quatro pilares que prende quem está dentro.'],
  ]},
  { id:'senju', nome:'Vontade Senju', cla:'senju', nos:[
    ['mokudesp','Despertar do Mokuton',2,35,[],'Despertar do Mokuton','O mestre confirma o despertar e coloca Mokuton nas afinidades. Aí a trilha do Mokuton abre.'],
  ]},
  { id:'hiraishin', nome:'Relâmpago Amarelo', cla:'namikaze', nos:[
    ['rasengan','Rasengan',1,25,[],'','A esfera de chakra que o Quarto criou.'],
    ['hiraishin','Hiraishin no Jutsu',2,35,[],'Treino da marca','Teleporte até a marca do kunai.'],
    ['hgiri','Hiraishin Giri',2,55,['hiraishin'],'Domínio do Hiraishin','Some até a marca e corta antes do alvo virar.'],
  ]},
  { id:'byakugo', nome:'Força de Tsunade', cla:'haruno', nos:[
    ['okasho','Ōkashō',1,10,[],'','Soco com chakra concentrado no ponto de impacto.'],
    ['tsutenkyaku','Tsūtenkyaku',1,20,['okasho'],'','Calcanhar que racha o chão.'],
    ['byakugo','Byakugō no Jutsu',3,55,['tsutenkyaku'],'Selo do Byakugō cheio','Anos guardando chakra na testa. Pede um marco do mestre.'],
  ]},
  { id:'kikai', nome:'Colmeia Kikaichū', cla:'aburame', nos:[
    ['yose','Mushi Yose no Jutsu',1,1,[],'','Chama os insetos de volta pro corpo.'],
    ['mbunshin','Mushi Bunshin',1,10,['yose'],'','Clone feito de insetos.'],
    ['kame','Mushi Kame no Jutsu',1,15,['yose'],'','Cúpula de insetos que segura golpes.'],
    ['mushidama','Hijutsu: Mushidama',1,18,['mbunshin'],'','Esfera de insetos que drena chakra.'],
    ['kidaichu','Kidaichū: Mushikui',2,35,['mushidama'],'Colônia de Kidaichū','Insetos que comem carne. Precisa criar a colônia antes.'],
  ]},
  { id:'ninken', nome:'Dupla com o ninken', cla:'inuzuka', nos:[
    ['jujin','Jūjin Bunshin',1,1,[],'','O cão vira uma cópia do dono.'],
    ['tsuga','Tsūga',1,10,['jujin'],'','Giro perfurante.'],
    ['gatsuga','Gatsūga',1,18,['tsuga'],'','Giro em dupla com o cão.'],
    ['garoga','Garōga',2,45,['gatsuga'],'Fusão com o ninken','O cão e o dono viram uma fera só. Pede um marco: os dois passaram por algo grande juntos.'],
  ]},
  { id:'sombra', nome:'Sombras Nara', cla:'nara', nos:[
    ['kagemane','Kagemane no Jutsu',1,10,[],'','Prende a sombra do alvo na sua.'],
    ['kubishibari','Kage Kubishibari no Jutsu',1,25,['kagemane'],'','A sombra sobe e aperta o pescoço.'],
    ['kagenui','Kage Nui no Jutsu',2,35,['kagemane'],'','Agulhas de sombra que costuram o alvo.'],
  ]},
  { id:'baika', nome:'Expansão Akimichi', cla:'akimichi', nos:[
    ['bubun','Bubun Baika no Jutsu',1,10,[],'','Aumenta só uma parte do corpo.'],
    ['nikudan','Nikudan Sensha',1,15,['bubun'],'','Vira uma bola de carne que atropela.'],
    ['chodan','Chōdan Bakugeki',1,30,['nikudan'],'','Cai do alto como bala de canhão.'],
    ['chobaika','Chō Baika no Jutsu',2,50,['chodan'],'Pílulas do clã','O corpo inteiro vira gigante. Pede um marco: o mestre libera o uso das pílulas.'],
  ]},
  { id:'mente', nome:'Técnicas da Mente', cla:'yamanaka', nos:[
    ['shintenshin','Shintenshin no Jutsu',1,10,[],'','Entra na mente do alvo.'],
    ['shindenshin','Shindenshin no Jutsu',1,15,['shintenshin'],'','Liga a mente dos aliados pra falar sem som.'],
    ['shinranshin','Shinranshin no Jutsu',2,30,['shintenshin'],'','Controla o corpo do alvo por um instante.'],
  ]},
  { id:'tubarao', nome:'Sangue de Tubarão', cla:'hoshigaki', nos:[
    ['goshoku','Suiton: Goshokuzame',1,20,[],'','Cinco tubarões que comem chakra.'],
    ['bakusui','Dai Bakusui Shōha',2,40,['goshoku'],'','Uma onda que vira mar.'],
    ['senshoku','Suiton: Senshokukō',2,55,['bakusui'],'Mar a favor','Mil tubarões. Pede um marco: luta com muita água por perto ou um mar criado antes.'],
  ]},
  { id:'sarutobi', nome:'Fogo dos Sarutobi', cla:'sarutobi', nos:[
    ['goen','Gōen no Jutsu',1,15,[],'','Sopra o fogo que alimenta o vento.'],
    ['sksb','Shuriken Kage Bunshin no Jutsu',2,40,['goen'],'','Uma shuriken vira centenas.'],
  ]},
  { id:'byakugan', nome:'Byakugan', cla:'hyuuga', nos:[
    ['visao','Visão do Byakugan',1,1,[],'','Enxerga a rede de chakra e amplia o campo de visão.'],
    ['kaiten','Hakkeshō Kaiten',1,15,['visao'],'','Giro defensivo de chakra.'],
    ['palmas','Hakke Rokujūyon Shō',2,25,['kaiten'],'','Sessenta e Quatro Palmas contra os tenketsu.'],
    ['palmas128','Hakke Hyaku Nijūhachi Shō',2,45,['palmas'],'','Sequência de cento e vinte e oito palmas.'],
  ]},
  { id:'sharingan', nome:'Sharingan e Mangekyō', cla:'uchiha', nos:[
    ['tomoe1','Sharingan · um tomoe',1,10,[],'Despertar do Sharingan','Percepção ampliada de movimento e chakra.'],
    ['tomoe2','Sharingan · dois tomoe',1,18,['tomoe1'],'Evolução do Sharingan','Melhora a leitura dos movimentos.'],
    ['tomoe3','Sharingan · três tomoe',2,26,['tomoe2'],'Sharingan completo','Leitura avançada e genjutsu ocular.'],
    ['kasegui','Magen: Kasegui no Jutsu',1,28,['tomoe3'],'','Genjutsu pelo Sharingan que prende o alvo no lugar.'],
    ['mangekyo','Mangekyō Sharingan',2,45,['tomoe3'],'Despertar do Mangekyō','Desperta a técnica ocular do portador com o mestre.'],
    ['susanoo','Susanoo',2,65,['mangekyo'],'Mangekyō nos dois olhos','Materializa uma armadura de chakra.'],
  ]},
  { id:'rinnegan', nome:'Rinnegan', nos:[
    ['olho','Rinnegan',2,45,[],'Obtenção do Rinnegan','Abre o acesso aos poderes dos Seis Caminhos.'],
    ['deva','Caminho Deva',2,60,['olho'],'','Permite atração e repulsão com chakra.'],
    ['preta','Caminho Preta',2,60,['olho'],'','Permite absorver ninjutsu que contém chakra.'],
    ['chibaku','Chibaku Tensei',3,75,['deva'],'','Forma uma massa de matéria em torno de um núcleo gravitacional.'],
  ]},
  { id:'portoes', nome:'Oito Portões', nos:[
    ['portao1','Portão da Abertura',1,10,[],'Treino dos Oito Portões','Libera o primeiro portão.'],
    ['portao3','Portão da Vida',1,25,['portao1'],'','Libera o terceiro portão.'],
    ['portao5','Portão do Limite',2,45,['portao3'],'','Libera o quinto portão.'],
    ['portao6','Portão da Visão',2,65,['portao5'],'','Libera o sexto portão.'],
    ['portao7','Portão do Êxtase',2,80,['portao6'],'','Libera o sétimo portão.'],
    ['portao8','Portão da Morte',3,95,['portao7'],'Sacrifício autorizado','O oitavo portão é fatal. Resolva o sacrifício com o mestre.'],
  ]},
  { id:'sabio', nome:'Modo Sábio', nos:[
    ['senjutsu','Modo Sábio',2,45,[],'Treino de senjutsu','Reúne energia natural usando o treinamento da invocação.'],
  ]},
  { id:'jinchuriki', nome:'Manto da Bijū', nos:[
    ['manto','Manto inicial',1,25,[],'Bijū selada','Libera o primeiro manto de chakra.'],
    ['manto2','Manto de chakra',2,45,['manto'],'','Libera o manto de força intermediária.'],
    ['controle','Controle da Bijū',3,65,['manto2'],'Acordo com a Bijū','Libera a forma controlada após o acordo.'],
  ]},
];
const nosLinhagem = new Map(trilhasLinhagem.flatMap(t=>t.nos.map(n=>[n[0],{t,n}])));
const chavesLinhagem = f => Array.isArray(f?.linhagem) ? [...new Set(f.linhagem.filter(x=>nosLinhagem.has(x)))] : [];
const marcosLinhagemValidos = f => Array.isArray(f?.marcosLinhagem) ?
  [...new Set(f.marcosLinhagem.filter(x=>nosLinhagem.get(x)?.n[5]))] : [];
const habilidadeDeLinhagem=f=>new Set((Array.isArray(f?.jutsus)?f.jutsus:[]).map(j=>nomeJutsu(j?.n)));
const creditoLinhagem = f => Math.max(1,1+Math.floor(Math.min(100,Number(f?.nivel)||1)/10));
const saldoLinhagem = f => creditoLinhagem(f)-chavesLinhagem(f).reduce((n,x)=>n+nosLinhagem.get(x).n[2],0);
function temLinhagem(f,t) {
  const compradas=chavesLinhagem(f);
  const marcos=marcosLinhagemValidos(f);
  if(t.nos.some(([id])=>compradas.includes(id)))return true;
  if(t.id==='sharingan'||t.id==='ketsuryugan'){
    return f?.dj===t.id || f?.cla===t.cla&&(+f.djEst>0&&!f.dj||marcos.includes(t.nos[0][0]));
  }
  if(t.nos.some(([id,,,,antes])=>!antes.length&&marcos.includes(id)))return true;
  if(t.cla&&f?.cla===t.cla||f?.dj===t.id)return true;
  if(t.natureza&&afinidadesEscritas(f).some(e=>chaveElemento(e)===t.id))return true;
  const tecnicas=habilidadeDeLinhagem(f);
  return (t.cla||t.natureza)&&t.nos.some(([id,n])=>id!=='agulhas'&&tecnicas.has(n));
}
const trilhasDaFicha=f=>trilhasLinhagem.filter(t=>temLinhagem(f,t));
const etapasOculares={
  byakugan:['visao','kaiten','palmas','palmas128'],
  sharingan:['tomoe1','tomoe2','tomoe3','mangekyo','susanoo'],
  ketsuryugan:['sangue1','sangue2'],
  rinnegan:['olho','deva','chibaku'],
};
function etapasDaLinhagem(f,t){
  const compradas=chavesLinhagem(f);
  const olho=f?.dj||{hyuuga:'byakugan',uchiha:'sharingan',chinoike:'ketsuryugan'}[f?.cla];
  const nivel=olho===t.id?Math.max(0,Math.trunc(+f.djEst||0)):0;
  const concedidas=(etapasOculares[t.id]||[]).slice(0,t.id==='rinnegan'&&nivel===2?1:nivel);
  /* técnica que a ficha já sabe conta como etapa liberada: não paga de novo e destrava a próxima */
  const sabe=(t.cla||t.natureza)?habilidadeDeLinhagem(f):new Set();
  const jaSabe=t.nos.filter(([,n])=>sabe.has(n)).map(([id])=>id);
  return new Set([...compradas,...concedidas,...jaSabe]);
}
function motivoLinhagem(f,id) {
  const no=nosLinhagem.get(id);
  if(!no||!temLinhagem(f,no.t))return 'Herança ou treino necessário.';
  const [, , custo, nivel, anteriores, marco]=no.n;
  const ja=etapasDaLinhagem(f,no.t);
  if(ja.has(id))return 'Já liberado.';
  if((f.nivel||0)<nivel)return 'Precisa do nível '+nivel+'.';
  if(anteriores.some(x=>!ja.has(x)))return 'Libere a etapa anterior.';
  if(marco&&!marcosLinhagemValidos(f).includes(id))return 'Aguardando marco do mestre.';
  if(saldoLinhagem(f)<custo)return 'Pontos insuficientes.';
  return '';
}
function validaCompras(f,anterior,pedido) {
  const estado={...f,linhagem:chavesLinhagem(anterior),marcosLinhagem:marcosLinhagemValidos(anterior)};
  for(const id of pedido)if(!estado.linhagem.includes(id)&&!motivoLinhagem(estado,id))estado.linhagem.push(id);
  return estado.linhagem;
}
