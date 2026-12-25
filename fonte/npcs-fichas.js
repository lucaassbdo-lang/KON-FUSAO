/* ===== Fichas de combate dos NPCs do banco =====
   Os bancos (banco-npcs, banco-npcs2, banco-canon2) guardam o texto e os números de cada um. Aqui entra o que falta pra lutar:
   função, classe, afinidade, perks, jutsus, bolsa, arma e o jeito de brigar (tat). Tudo que está aqui é público: segredo entra pelo Cofre.
   A ficha do modelo é montada na hora, no nível que o mestre pedir, com os mesmos pontos que o modelo sempre teve. */

/* golpes de bicho e de gente sem treino ninja: não são jutsu, então ficam fora do catálogo. O motor resolve como técnica física ou arma. */
const GOLPES_NPC={
  'Porretada':['tecnica','D',[],'Pancada de cima pra baixo com o que tiver na mão.'],
  'Rede de Pesca':['tecnica','D',['Derrubado'],'Joga a rede nas pernas. Quem leva cai.'],
  'Golpe de Facão':['arma','D',[],'Corte largo, sem técnica.'],
  'Gancho de Abordagem':['tecnica','D',['Derrubado'],'Puxa o alvo pelo tornozelo.'],
  'Corte de Mercenário':['arma','C',['Sangrando'],'Corte de quem já fez isso muitas vezes. Abre ferida.'],
  'Corrente com Peso':['arma','C',['Derrubado'],'Enrola a perna e puxa.'],
  'Corrente Envenenada':['arma','C',['Envenenado'],'Garra presa na corrente, com veneno nas pontas.'],
  'Agulha Envenenada':['arma','C',['Envenenado'],'Senbon no pescoço ou no pulso.'],
  'Bastão do Templo':['tecnica','C',['Derrubado'],'Varre as pernas e para antes de quebrar.'],
  'Guarda-chuva de Agulhas':['arma','C',['Sangrando'],'O guarda-chuva abre e solta agulhas em volta.'],
  'Braçadeira de Eco':['tecnica','C',['Derrubado'],'O soco passa raspando e o som derruba.'],
  'Mordida':['tecnica','D',[],'Dentes no braço ou na perna.'],
  'Mordida de Arrasto':['tecnica','C',['Derrubado'],'Morde e puxa pro chão.'],
  'Mandíbula':['tecnica','B',['Sangrando'],'Fecha a boca e balança a cabeça.'],
  'Patada':['tecnica','C',['Derrubado'],'O peso do corpo inteiro numa pata.'],
  'Investida':['tecnica','C',['Derrubado'],'Corre em linha reta e não freia.'],
  'Garras':['tecnica','C',['Sangrando'],'Dois cortes seguidos.'],
  'Rasante':['tecnica','D',[],'Desce no rosto e sobe antes do troco.'],
  'Bote':['tecnica','C',['Sangrando'],'Um salto só, de onde ninguém estava olhando.'],
  'Constrição':['tecnica','B',['Derrubado'],'Enrola, aperta e derruba.'],
  'Ferrão':['tecnica','C',['Envenenado'],'A pinça segura e a cauda acerta.'],
  'Presas com Veneno':['tecnica','B',['Envenenado'],'Morde uma vez e espera o veneno trabalhar.'],
  'Teia Pegajosa':['tecnica','B',['Derrubado'],'Fio grosso nas pernas do alvo.'],
  'Língua':['tecnica','C',['Derrubado'],'Agarra de longe e puxa pra perto.'],
  'Cauda':['tecnica','A',['Derrubado'],'Varre tudo que estiver na frente.'],
  'Braço Deformado':['tecnica','B',['Derrubado'],'O braço cresce no meio do golpe.'],
  'Lâminas de Madeira':['arma','B',['Sangrando'],'Os braços do boneco abrem e cortam.'],
  'Rendan do Naruto':['tecnica','C',['Derrubado'],'Os clones chutam pra cima e o último desce com o calcanhar.'],
  'Punho de Três Braços':['tecnica','B',['Derrubado'],'O irmão põe mais um braço no soco.'],
  'Punho Quebra-Pedra':['tecnica','B',[],'Golpe aberto e pesado, de baixo pra cima.'],
  'Flecha de Teia':['arma','B',['Sangrando'],'Fio endurecido com chakra, disparado de longe.'],
  'Costura da Nuibari':['arma','B',['Sangrando'],'A agulha atravessa e o fio fica.'],
  'Explosão da Shibuki':['arma','B',['Derrubado'],'O pergaminho da lâmina explode no contato.'],
  'Relâmpago da Kiba':['arma','B',['Sangrando'],'As duas lâminas descem juntas com descarga.'],
  'Corte da Kubikiribōchō':['arma','A',['Sangrando'],'Um arco largo, na altura do pescoço.'],
  'Raspada da Samehada':['arma','A',['Sangrando'],'As escamas ralam em vez de cortar.'],
  'Disparo de Chakra':['arma','C',[],'Um tiro de chakra comprimido, a até 12 m.'],
  'Rajada Cruzada':['arma','B',['Sangrando'],'As duas pistolas ao mesmo tempo, uma por cima da outra.'],
  'Foice Tripla':['arma','A',['Sangrando'],'Três lâminas presas num cabo. Uma sempre pega.'],
};
const golpeProprio=n=>Object.hasOwn(GOLPES_NPC,n)?GOLPES_NPC[n]:null;
/* entrada de ficha: jutsu do catálogo pelo nome, ou golpe próprio com os números junto */
const jutNpc=(n,m)=>{const g=golpeProprio(n);return {n,m,a:0,ma:0,...(g?{tipo:g[0],r:g[1],...(g[2].length?{conds:[...g[2]]}:{}),e:g[3]}:{})}};

/* bolsas prontas: [nome, quantidade, nota] */
const BOLSA_NPC={
  genin:[['Kunai',5,''],['Shuriken',8,'']],
  chunin:[['Kunai',6,''],['Shuriken',10,''],['Bomba de fumaça',1,'Cobre a fuga.']],
  jounin:[['Kunai',8,''],['Bomba de fumaça',2,'Cobre a fuga.'],['Pílula de soldado',1,'Devolve chakra. O mestre aplica a quantia.']],
  rua:[['Kunai',2,'Roubada, sem fio.']],
  medico:[['Kunai',3,''],['Antídoto',2,'Tira o Envenenado. 1 ação.'],['Kit de primeiros socorros',2,'Fora de luta, para um Sangrando.']],
  fera:[],
};
/* o que a classe pega quando a lista do NPC acaba e ainda sobra ponto de perk */
const PERK_CLASSE={
  tai:['Punho de Aço','Coração de Mamute','Passo Fantasma','Quebra-Guarda','Pele de Ferro','Reflexo de Gato','Golpe Executor'],
  ken:['Gume de Aço','Passo Fantasma','Reflexo de Gato','Dança das Lâminas','Quebra-Guarda','Saque Relâmpago','Velocidade Cegante'],
  nin:['Controle Refinado','Natureza Moldada','Reserva Profunda','Afinidade Primordial','Jutsu Prolongado','Ruptura','Jutsu Supremo'],
  gen:['Ilusão Sutil','Prisão Duradoura','Controle Refinado','Reserva Profunda','Mente Fortaleza','Dor Fantasma','Ferida na Mente'],
  shi:['Coração de Mamute','Pele de Ferro','Muralha Viva','Sangue Grosso','Inquebrável','Postura de Montanha','Teimosia'],
  chi:['Olho Analítico','Mente Estrategista','Controle Refinado','Previsão Calculada','Reserva Profunda','Memória Fotográfica'],
  iya:['Mãos de Cura','Controle Refinado','Anatomia Shinobi','Reserva Profunda','Medicina de Campo','Cirurgião de Campo'],
  kug:['Gênio Inventivo','Controle Refinado','Armadilheiro','Mente Estrategista','Reserva Profunda','Previsão Calculada'],
  bar:['Controle Refinado','Reflexo de Gato','Coração de Mamute','Mente Fortaleza','Reserva Profunda','Afinidade Primordial'],
};
const PERK_MENTE=['Olho Analítico','Mente Fortaleza','Mente Estrategista','Conhecimento Shinobi','Vigília','Furtivo','Investigador','Sobrevivente','Atleta','Memória Fotográfica'];
/* gasta todos os pontos de perk da ficha, começando pela lista do NPC, sem passar do que a classe permite */
function perksNpc(f,lista,teto=3){
  f.perks={};
  for(const L of [lista,PERK_CLASSE[f.cls]||[],PERK_MENTE])for(let lv=1;lv<=teto;lv++)for(const n of L){
    if((f.perks[n]||0)!==lv-1)continue;
    const k=calc(f);if(k.gasto>=k.prof)return f.perks;
    f.perks[n]=lv;if(calc(f).fora){if(lv>1)f.perks[n]=lv-1;else delete f.perks[n]}
  }
  return f.perks;
}
/* reparte os pontos do nível pelos pesos e separa os da classe */
function pontosNpc(f,pesos){
  const L=CLS.find(x=>x.id===f.cls),C=CLAS.find(x=>x.id===f.cla),pts=L.pts||30,dom=k=>(C?.fx?.[k]||0)*f.nivel;
  const tot=(C?.livre?5:3)*f.nivel+pts,at=crReparte(tot,pesos);
  let resta=pts;f.clsp={};f.livres={};
  for(const k of L.at){const v=Math.min(at[k]||0,resta);if(v){f.clsp[k]=v;resta-=v}}
  if(resta){f.clsp[L.at[0]]=(f.clsp[L.at[0]]||0)+resta;let tira=resta;for(const k of Object.keys(at).sort((a,b)=>at[b]-at[a])){const s=Math.min(tira,(at[k]||0)-(f.clsp[k]||0));if(s>0){at[k]-=s;tira-=s}}at[L.at[0]]=(at[L.at[0]]||0)+resta}
  for(const k in at){const v=at[k]-(f.clsp[k]||0);if(v>0)f.livres[k]=v}
  return f;
}
/* controle de chakra: o caminho é o da maioria dos jutsus afinados dele; a maestria segue os mesmos requisitos do player, um degrau por patente */
function controleNpc(f){
  if(f.nivel<15)return null;
  let r=0,t=0;for(const j of f.jutsus||[]){const a=ckAfinado(nomeJutsu(j.n));if(a==='refino')r++;else if(a==='total')t++}
  const cha=attrs(f).cha||0;let m=0;while(m<2&&CK_SOBE[m+1]&&cha>=CK_SOBE[m+1].cha&&f.nivel>=CK_SOBE[m+1].nv)m++;
  return {ramo:t>r?'total':'refino',m:Math.min(m,f.nivel<45?0:f.nivel<60?1:2)};
}
const bolsaNpc=L=>L.map(([n,q,t])=>({n,q,...(t?{t}:{})}));
const armaNpc=(a,tipo='arma')=>({tipo,nome:a[0],modelo:a[1],material:a[2],alcance:a[3],propriedade:a[4]||'precisa',detalhes:a[5]||''});
const PESOS_NPC={iya:{nin:.35,cha:.25,men:.2,con:.2},kug:{men:.35,cha:.25,con:.2,nin:.1,agi:.1}};

/* ---------- modelos ----------
   id: [função, classe, vila, afinidade, perks, jutsus, bolsa, arma ou marionete, tat]
   tat: golpe de abertura | abre com | pressiona | recua quando. O golpe tem que estar na ficha (ou ser Soco/Arma). */
const NPC_KIT={
'band-d':['Capanga','tai','Sem vila','Doton','Teimosia,Pés Leves,Fôlego de Fornalha','Porretada,Rede de Pesca','rua',null,'Rede de Pesca|Rede no mais lento.|Os outros batem em quem caiu.|Metade do bando caiu: corre pro mato.'],
'band-arm':['Linha de frente','ken','Sem vila','Katon','Passo Fantasma,Quebra-Guarda,Reflexo de Gato','Golpe de Facão,Porretada','rua',['Espada enferrujada','Katana gasta','Aço velho','Corpo a corpo','precisa','Lascada perto da guarda.'],'Golpe de Facão|Um golpe largo por turno.|Fica no mesmo alvo até ele cair.|Perdeu a espada: levanta as mãos.'],
'band-lider':['Chefe de bando','ken','Sem vila','Doton','Passo Fantasma,Dança das Lâminas,Provocação','Corte de Mercenário,Porretada,Rede de Pesca','chunin',['Espada larga','Dao de lâmina larga','Ferro batido','Corpo a corpo','perfurante','O cabo é de outra arma.'],'Corte de Mercenário|Manda os capangas na frente e escolhe quem ficou sozinho.|Corte em quem já sangra.|Metade da vida: bomba de fumaça e o cofre debaixo do braço.'],
'ronin':['Duelista','ken','Sem vila','Fūton','Saque Relâmpago,Reflexo de Gato,Gume de Aço','Corte de Mercenário,Kaze no Yaiba,Kawarimi','chunin',['Katana de contrato','Katana','Aço do País do Ferro','Corpo a corpo','precisa','Tem um papel dobrado dentro da bainha.'],'Corte de Mercenário|Saque no primeiro que passar do limite.|Defende e deixa o tempo correr a favor dele.|O prazo do contrato acabou: guarda a espada.'],
'cacador':['Captura','ken','Sem vila','Doton','Fio de Aço,Passo Fantasma,Reflexo de Gato','Corrente com Peso,Agulha Envenenada,Shunshin,Kawarimi','jounin',['Corrente com peso','Kusarifundo','Aço trançado','Até 6 m','precisa','Um nó pra cada captura.'],'Corrente com Peso|Corrente no mais rápido.|Agulha em quem caiu e nada nos outros.|Dois de pé contra ela: some e volta outro dia.'],
'ninja-desertor':['Atirador','nin','Sem vila','Katon','Controle Refinado,Natureza Moldada,Reserva Profunda','Gōkakyū,Hibashiri,Bunshin,Kawarimi','chunin',null,'Gōkakyū|Bola de fogo pra abrir espaço.|Hibashiri em quem tenta encostar.|Metade da vida: Bunshin e fuga.'],
'nevoa':['Controle','nin','Kiri','Suiton','Controle Refinado,Jutsu Prolongado,Natureza Moldada','Kirigakure,Suirō,Mizurappa,Mizu Bunshin,Kawarimi','chunin',null,'Kirigakure|Sobe a névoa antes de falar.|Suirō em quem se afastou do grupo.|A névoa baixou: troca o refém pela saída.'],
'genin-rival':['Linha de frente','tai','Konoha','Katon','Punho de Aço,Reflexo de Gato,Provocação','Konoha Reppu,Bunshin,Kawarimi','genin',null,'Konoha Reppu|Vai direto no rival que escolheu.|Repete a rasteira até alguém defender.|Foi ignorado dois turnos: erra de raiva e abre a guarda.'],
'ilusionista':['Controle','gen','Sem vila','Suiton','Ilusão Sutil,Falsa Imagem,Controle Refinado','Narakumi,Kasumi Jūsha,Kai,Kawarimi','genin',null,'Kasumi Jūsha|Miragem no meio da feira.|Narakumi só em quem encurrala ela.|Alguém resistiu duas vezes: larga a barraca.'],
'lobo':['Fera de bando','tai','Sem vila','Nenhuma','Passo Fantasma,Reflexo de Gato,Faro de Caçador','Mordida','fera',null,'Mordida|Cercam o mais lento.|Dois mordem o mesmo alvo.|Um deles caiu ou o fogo subiu: vão embora.'],
'urso':['Fera pesada','shi','Sem vila','Nenhuma','Coração de Mamute,Sangue Grosso,Teimosia','Patada,Investida','fera',null,'Patada|Patada no que estiver mais perto.|Investida em quem corre.|Saiu do território ou a kunai saiu do ombro: para.'],
'cobra':['Fera de emboscada','shi','Sem vila','Nenhuma','Coração de Mamute,Agarrão,Pele de Ferro','Bote,Constrição,Presas com Veneno','fera',null,'Bote|Bote no primeiro que chegar no ninho.|Constrição no mesmo alvo.|O alvo anda pra trás sem correr: volta pro buraco.'],
'kn-guarda':['Contenção','ken','Konoha','Doton','Passo Fantasma,Reflexo de Gato,Quebra-Guarda','Doryūheki,Corte de Mercenário,Shunshin,Kawarimi','chunin',['Tantō do portão','Tantō','Aço temperado','Corpo a corpo','precisa','Número de série no cabo.'],'Doryūheki|Muro na passagem e apito.|Corte em quem tenta pular.|Não recua. Segura até a patrulha chegar.'],
'kn-patrulha':['Atirador','nin','Konoha','Katon','Controle Refinado,Natureza Moldada,Vigília','Gōkakyū,Hōsenka,Bunshin,Kawarimi','chunin',null,'Hōsenka|Sinalizador e fogo de longe.|Gōkakyū em quem se junta.|Ficou sozinho: recua pela muralha chamando reforço.'],
'kn-medico':['Suporte','iya','Konoha','Suiton','Mãos de Cura,Medicina de Campo,Controle Refinado','Shōsen,Chakra no Mesu,Kawarimi','medico',null,'Shōsen|Cura quem ainda pode lutar.|Bisturi em quem passar da linha.|Foi atacada: sai carregando o ferido.'],
'kn-anbu':['Assassino','ken','Konoha','Raiton','Saque Relâmpago,Passo Fantasma,Golpe Executor','Silent Killing,Raikyū,Kage Bunshin,Shunshin','jounin',['Tantō da ANBU','Tantō reto','Aço escuro','Corpo a corpo','perfurante','Sem nome de ferreiro.'],'Silent Killing|Um golpe do escuro no líder.|Clone na frente, corte por trás.|A ordem foi cumprida ou o rosto apareceu: some.'],
'kn-raiz':['Assassino','ken','Konoha','Suiton','Passo Fantasma,Reflexo de Gato,Golpe Executor','Silent Killing,Mizurappa,Fūnyū no Jutsu,Shunshin,Kawarimi','jounin',['Tantō sem marca','Tantō','Aço fosco','Corpo a corpo','perfurante','Nenhuma marca, de propósito.'],'Silent Killing|Observa dois turnos e ataca quem dá as ordens.|Mizurappa pra separar o grupo.|Foi pego: não fala nada.'],
'ki-irmao':['Dupla','ken','Kiri','Suiton','Fio de Aço,Passo Fantasma,Reflexo de Gato','Corrente Envenenada,Mizu Bunshin,Kawarimi','chunin',['Manopla com corrente','Garra e corrente','Aço de Kiri','Até 5 m','precisa','Só funciona inteira com o outro irmão.'],'Corrente Envenenada|Sai da poça e fecha a corrente no alvo.|Os dois correm em volta do mesmo.|A corrente soltou: um cobre a fuga do outro.'],
'ki-cacador':['Assassino','ken','Kiri','Suiton','Mira de Agulha,Passo Fantasma,Reflexo de Gato','Agulha Envenenada,Kirigakure,Suirō,Mizu Bunshin,Shunshin','jounin',['Senbon de caçador','Estojo de senbon','Aço fino','Até 15 m','precisa','Cada agulha tem um ponto certo.'],'Kirigakure|Névoa e silêncio.|Agulha em ponto vital, sempre no nome da lista.|O corpo já é dele: faz reverência e vai.'],
'ki-espada':['Duelista','ken','Kiri','Suiton','Arremesso Brutal,Gume de Aço,Quebra-Guarda','Kirigakure,Silent Killing,Suiton: Teppōdama,Kawarimi','chunin',['Espada provisória','Espadão de treino','Ferro com chumbo','Corpo a corpo','perfurante','Mais pesada do que precisa ser.'],'Kirigakure|Névoa primeiro.|Silent Killing em quem ficou parado.|A lâmina trincou: guarda e promete voltar.'],
'su-batedor':['Batedor','tai','Suna','Fūton','Passo Fantasma,Reflexo de Gato,Sobrevivente','Golpe de Facão,Kaze no Yaiba,Kawarimi','genin',null,'Kaze no Yaiba|Levanta areia e corta de lado.|Bate e some na duna.|Sol a pino ou sem água: larga a briga.'],
'su-marionete':['Marionetista','kug','Suna','Fūton','Gênio Inventivo,Armadilheiro,Controle Refinado','Dokugiri,Henge,Kawarimi','chunin',['Hatamoto, o porta-estandarte','Boneco de teatro com lâminas','Madeira e couro','Fio de até 10 m','precisa','Tem maquiagem de palco no rosto.'],'Dokugiri|Boneco na frente e fumaça nos pés do alvo.|A marionete segura e ele fica longe.|Alguém passou do boneco: solta os fios e se entrega.'],
'su-jonin':['Atirador','nin','Suna','Fūton','Natureza Moldada,Controle Refinado,Reserva Profunda','Kamaitachi,Kazekiri no Jutsu,Daitoppa,Kaze no Yaiba,Shunshin','jounin',null,'Kamaitachi|Sobe no ponto alto e corta de longe.|Daitoppa em quem tenta subir.|Tem criança no meio: propõe trégua.'],
'ku-ninja':['Linha de frente','tai','Kumo','Raiton','Punho de Aço,Coração de Mamute,Fúria da Juventude','Raiton: Jibashi,Raikyū,Kage Buyō','chunin',null,'Kage Buyō|Entra correndo e gritando.|Raiton: Jibashi com a mão no alvo.|Cansou: pede pra marcar outra data.'],
'ku-jonin':['Atirador','nin','Kumo','Raiton','Natureza Moldada,Reserva Profunda,Controle Refinado','Raiton: Kangekiha,Gian,Raiton no Yoroi,Shunshin','jounin',null,'Raiton: Kangekiha|Descarga de longe.|Liga a armadura e chega perto.|O acordo da vila corre risco: encerra e se explica.'],
'iw-ninja':['Contenção','nin','Iwa','Doton','Natureza Moldada,Controle Refinado,Reserva Profunda','Doryūheki,Doton: Iwa Tsubute,Shinjū Zanshu,Kawarimi','chunin',null,'Doryūheki|Muro e paciência.|Shinjū Zanshu em quem cansou.|O muro caiu duas vezes: afunda no chão.'],
'iw-explosivo':['Armadilheiro','nin','Iwa','Doton','Natureza Moldada,Explosão em Área,Controle Refinado','Kajū Gan,Doton: Retsudo Tenshō,Doryūheki,Kawarimi','explosivo',null,'Doton: Retsudo Tenshō|Racha o chão onde as cargas estão.|Kajū Gan no mais rápido.|Acabaram as cargas: recua um dia de marcha.'],
'ot-genin':['Linha de frente','tai','Oto','Fūton','Reflexo de Gato,Passo Fantasma,Terremoto','Braçadeira de Eco,Kaze no Yaiba,Kawarimi','genin',null,'Braçadeira de Eco|Som no ouvido e chute na perna.|Os três no mesmo alvo.|Ficou sozinho: tapa o ouvido e corre.'],
'ot-ninja':['Controle','gen','Oto','Fūton','Genjutsu pelo Som,Prisão Duradoura,Ilusão Sutil','Kanashibari no Jutsu,Narakumi,Kori Shinchū no Jutsu,Kai','chunin',null,'Kanashibari no Jutsu|Uma nota baixa e o alvo trava.|Narakumi em quem ainda se mexe.|Barulho alto no campo: perde o tom e sai.'],
'ot-cobaia':['Tanque','shi','Oto','Nenhuma','Coração de Mamute,Terremoto,Sangue Grosso','Braço Deformado,Investida','fera',null,'Braço Deformado|Vai no que fizer mais barulho.|Investida em linha reta.|Ouve três batidas na madeira: para e escuta.'],
'am-ninja':['Atirador','nin','Ame','Suiton','Natureza Moldada,Controle Refinado,Jutsu Prolongado','Kirigakure,Suiton: Mizu Shuriken,Mizurappa,Guarda-chuva de Agulhas','chunin',null,'Guarda-chuva de Agulhas|Abre o guarda-chuva perto de uma poça.|Suiton: Mizu Shuriken de longe.|Oferecem comida ou semente: abaixa a mão.'],
'fl-pirata':['Capanga','tai','Sem vila','Suiton','Pés Leves,Teimosia,Fôlego de Fornalha','Gancho de Abordagem,Porretada','rua',null,'Gancho de Abordagem|Gancho no mais perto da borda.|Bate com o remo em quem caiu.|O barco virou: rio abaixo, cantando.'],
'fl-contrab':['Capanga','ken','Sem vila','Katon','Pés Leves,Reflexo de Gato,Respiração de Chakra','Golpe de Facão','contrabando',['Espada sem dono','Katana raspada','Aço de Konoha','Corpo a corpo','precisa','A marca da vila foi limada.'],'Golpe de Facão|Fumaça e um golpe na sorte.|Fica entre você e a carga.|Tocaram na carga errada: entrega o resto e foge.'],
'fl-assassino':['Assassino','ken','Sem vila','Suiton','Saque Relâmpago,Passo Fantasma,Reflexo de Gato','Agulha Envenenada,Shunshin,Henge,Kawarimi','chunin',['Pente de aço','Agulha longa de cabelo','Aço polido','Corpo a corpo','perfurante','Parece enfeite até sair do cabelo.'],'Agulha Envenenada|Uma agulha, uma vez.|Troca de rosto no meio da multidão.|Falhou a primeira: some até amanhã.'],
'fl-monge':['Contenção','tai','Sem vila','Katon','Postura de Montanha,Pele de Ferro,Quebra-Guarda','Bastão do Templo,Gōken,Kawarimi','templo',null,'Bastão do Templo|Desequilibra e oferece a mão.|Gōken só em quem insiste.|O outro desistiu: volta a varrer.'],
'fl-samurai':['Duelista','ken','País do Ferro','Fūton','Saque Relâmpago,Gume de Aço,Pele de Ferro,Reflexo de Gato','Iai,Kaze no Yaiba','samurai',['Katana do País do Ferro','Katana','Aço dobrado','Corpo a corpo','perfurante','Bainha laqueada, sem enfeite.'],'Iai|Corta quem começar selo de mão.|Kaze no Yaiba se o alvo abrir distância.|Aceitaram o duelo: para tudo até o fim dele.'],
'fl-desertorA':['Destruição','nin','Sem vila','Katon','Afinidade Primordial,Natureza Moldada,Explosão em Área,Controle Refinado','Karyū Endan,Gōryūka,Haiseki-shō,Kage Bunshin,Shunshin','jounin',null,'Haiseki-shō|Cinza no campo todo no primeiro turno.|Karyū Endan em quem protege alguém.|Descobriu quem é o elo fraco: sai e volta por ele.'],
'fl-desertorS':['Destruição','nin','Sem vila','Katon · Suiton','Jutsu Supremo,Afinidade Primordial,Explosão em Área,Reserva Profunda','Katon: Gōka Mekkyaku,Suiton: Daikōdan no Jutsu,Tajū Kage Bunshin,Kuchiyose,Shunshin','jounin',null,'Tajū Kage Bunshin|Dá um turno pra quem quiser sair.|Katon: Gōka Mekkyaku onde o grupo se juntar.|A conta da hospedaria foi paga por outro: perde o interesse.'],
'fl-ilus':['Controle','gen','Sem vila','Fūton','Ilusão de Ambiente,Prisão Duradoura,Ilusão Sutil,Mente Fortaleza','Nehan Shōja,Kokuangyō,Narakumi,Kai','chunin',null,'Nehan Shōja|Palma, e o grupo inteiro dorme.|Kokuangyō no mais desconfiado.|Alguém acordou os outros pela dor: aplaude e sai.'],
'fe-javali':['Fera pesada','shi','Sem vila','Nenhuma','Coração de Mamute,Terremoto,Teimosia','Investida','fera',null,'Investida|Raspa o chão três vezes e corre.|Dá a volta e corre de novo.|Bateu numa árvore grossa: fica tonto e desiste.'],
'fe-tigre':['Fera de emboscada','tai','Sem vila','Nenhuma','Passo Fantasma,Reflexo de Gato,Agarrão','Bote,Garras','fera',null,'Bote|Salta no último da fila.|Garras no mesmo alvo.|Todo mundo olhando pra ele: volta pro mato.'],
'fe-falcao':['Batedor','tai','Sem vila','Nenhuma','Velocidade Cegante,Reflexo de Gato,Vigília','Rasante','fera',null,'Rasante|Mergulha no rosto.|Sobe antes do troco.|Ouviu assobio de tratador: pousa.'],
'fe-centopeia':['Tanque','shi','Sem vila','Nenhuma','Pele de Ferro,Corpo Endurecido,Coração de Mamute','Presas com Veneno,Constrição','fera',null,'Presas com Veneno|Desce do teto em cima de alguém.|Constrição em quem foi envenenado.|Luz forte na cara: volta pra fenda.'],
'fe-aranha':['Controle','tai','Sem vila','Nenhuma','Agarrão,Passo Fantasma,Reflexo de Gato','Teia Pegajosa,Presas com Veneno','fera',null,'Teia Pegajosa|Fecha a saída com teia.|Veneno em quem está preso no chão.|Queimaram a teia: sobe e espera.'],
'fe-sapo':['Fera pesada','shi','Sem vila','Nenhuma','Coração de Mamute,Muralha Viva,Terremoto','Língua,Investida','fera',null,'Língua|Língua em quem carrega a comida.|Pula em cima do grupo.|Trouxeram saquê de verdade: senta.'],
'ac-aluno':['Treino','tai','Konoha','Katon','Teimosia,Fôlego de Fornalha,Pés Leves','Bunshin,Henge,Kawarimi,Porretada','treino',null,'Porretada|Soco reto de olho fechado.|Bunshin e a mesma ideia de novo.|Chorou: continua. Só para quando o professor manda.'],
'ac-instrutor':['Controle','nin','Konoha','Doton','Controle Refinado,Selamento,Natureza Moldada','Doryūheki,Kajū Gan,Shinjū Zanshu,Kage Bunshin,Shunshin,Kawarimi','jounin',null,'Doryūheki|Separa o time com um muro.|Shinjū Zanshu no que correu sozinho.|Alguém voltou pra buscar o colega: acabou o teste.'],
'ku-espada':['Duelista','ken','Kumo','Raiton','Saque Relâmpago,Velocidade Cegante,Reflexo de Gato','Iai,Raiton: Jibashi,Shunshin,Kawarimi','chunin',['Espada de duas lascas','Ninjatō','Aço condutor de Kumo','Corpo a corpo','precisa','Duas lascas. Ela sabe de quem são.'],'Iai|Conta até três e ataca no dois.|Raiton: Jibashi e recua no mesmo passo.|Deu empate: marca outra data.'],
'ku-esq':['Atirador','nin','Kumo','Raiton','Natureza Moldada,Controle Refinado,Reserva Profunda','Raiton: Kangekiha,Raikyū,Kawarimi','chunin',null,'Raikyū|Os três atiram no mesmo alvo.|Fecham o cerco um passo por turno.|O terceiro caiu: o ritmo quebra e eles recuam.'],
'ku-guarda':['Guarda-costas','tai','Kumo','Raiton','Punho de Aço,Coração de Mamute,Pele de Ferro','Raiton no Yoroi,Gōken,Kage Buyō,Shunshin','jounin',null,'Raiton no Yoroi|Liga a armadura e fica na frente.|Soco em quem mirar no protegido.|O protegido saiu: não persegue ninguém.'],
'iw-sent':['Contenção','nin','Iwa','Doton','Natureza Moldada,Vigília,Controle Refinado','Doryūheki,Doton: Iwa Tsubute,Doton: Retsudo Tenshō,Kawarimi','chunin',null,'Doryūheki|Muro antes da conversa.|Pedra de cima do penhasco.|Trouxeram comida quente: abre passagem.'],
'iw-bomba':['Destruição','nin','Iwa','Doton · Bakuton','Explosão em Área,Afinidade Primordial,Natureza Moldada','Bakuton: C1,Bakuton: Jiraiken,Doryūdan,Shunshin','explosivo',null,'Bakuton: C1|Avisa onde vai explodir e explode.|Bakuton: Jiraiken em quem ficou.|Tem gente presa no prédio: hesita um turno.'],
'vm-kusa':['Controle','gen','Kusa','Doton','Ilusão Sutil,Prisão Duradoura,Falsa Imagem','Kanashibari no Jutsu,Kasumi Jūsha,Agulha Envenenada,Kawarimi','chunin',null,'Kasumi Jūsha|Miragem no capim alto.|Kanashibari em quem saiu da trilha.|Pisaram fora das armadilhas: vende o mapa.'],
'vm-taki':['Atirador','nin','Taki','Suiton','Natureza Moldada,Controle Refinado,Reserva Profunda','Suiton: Mizu Shuriken,Suiton: Teppōdama,Mizu Bunshin,Kawarimi','chunin',null,'Suiton: Mizu Shuriken|Ataca de dentro do rio.|Clone de água de um lado, tiro do outro.|Tiraram ela da água: conversa.'],
'vm-yuki':['Tanque','tai','Yuki','Raiton','Pele de Ferro,Coração de Mamute,Punho de Aço','Raiton no Yoroi,Konoha Gōriki Senpū,Shunshin','chunin',null,'Raiton no Yoroi|Armadura ligada e provocação.|Bate enquanto o contador enche.|Acertaram a junta duas vezes: a armadura trava.'],
'vm-oto':['Capanga','ken','Oto','Fūton','Passo Fantasma,Reflexo de Gato,Quebra-Guarda','Corte de Mercenário,Kaze no Yaiba,Kawarimi','genin',['Duas lâminas curtas','Par de kodachi','Aço barato','Corpo a corpo','precisa','Uma é emprestada do irmão.'],'Corte de Mercenário|Dois na frente, um no contratante.|Trocam de alvo pra ninguém cansar.|A metade paga acabou: vão embora.'],
'ak-deidara':['Destruição','nin','Iwa','Doton · Bakuton','Explosão em Área,Afinidade Primordial,Jutsu Supremo,Controle Refinado','Bakuton: C1,Bakuton: Jiraiken,Doryūheki,Kage Bunshin,Kawarimi','jounin',null,'Bakuton: C1|Sobe no pássaro e larga a primeira leva.|Bakuton: Jiraiken em quem alcançar ele.|A argila acabou ou alguém desdenhou da arte: aposta tudo numa explosão.'],
'ak-sasori':['Marionetista','kug','Suna','Fūton','Gênio Inventivo,Anatomia Shinobi,Armadilheiro,Mente Estrategista','Satetsu Shigure,Satetsu Kesshū,Dokugiri,Kawarimi','veneno',['Hiruko','Marionete de armadura com cauda','Madeira blindada','Fio de até 30 m','perfurante','A cauda sai de onde ninguém espera.'],'Dokugiri|Espera dentro da Hiruko.|Satetsu Shigure pra ferir. Um arranhão basta.|Quebraram a casca: troca de corpo e de paciência.'],
'ak-hidan':['Linha de frente','ken','Sem vila','Doton','Golpe Executor,Retaliação,Passo Fantasma,Reflexo de Gato,Gume de Aço','Foice Tripla,Mikazuki no Mai,Shunshin,Kawarimi','jounin',['Foice de três lâminas','Foice com cabo retrátil','Aço vermelho','Até 8 m','precisa','Precisa de uma gota só.'],'Foice Tripla|Foice em arco, xingando.|Procura um arranhão, não uma morte.|Não recua. O parceiro é que puxa ele pelo colarinho.'],
'ak-kakuzu':['Destruição','nin','Sem vila','Katon · Fūton · Raiton · Doton · Suiton','Afinidade Primordial,Corpo Endurecido,Natureza Moldada,Reserva Profunda,Jutsu Supremo','Katon: Gōka Messhitsu,Fūton: Atsugai,Raiton: Kuropansa,Doton: Kengan no Jutsu,Suiton Suishōha','jounin',null,'Fūton: Atsugai|Abre com vento e emenda o fogo.|Troca de elemento a cada turno.|A luta ficou cara: calcula e vai embora.'],
'ak-konan':['Controle','nin','Ame','Fūton','Natureza Moldada,Clones Sólidos,Controle Refinado,Reserva Profunda','Fūton: Kaze no Tate,Shinkūgyoku,Kamaitachi,Kage Bunshin,Shunshin,Kawarimi','papel',null,'Shinkūgyoku|Folhas afiadas de cima.|Se desfaz em papel e volta do outro lado.|Molharam o papel: ganha altura e observa.'],
'ne-kushimaru':['Assassino','ken','Kiri','Suiton','Fio de Aço,Passo Fantasma,Gume de Aço,Golpe Executor','Costura da Nuibari,Silent Killing,Kirigakure,Shunshin','jounin',['Nuibari','Agulha longa com fio','Aço da Névoa','Até 12 m','perfurante','Uma das sete espadas.'],'Kirigakure|Névoa, e o fio passa no chão.|Costura da Nuibari em dois alvos próximos.|Cortaram o fio: recolhe e some.'],
'ne-jinpachi':['Destruição','ken','Kiri','Katon · Bakuton','Quebra-Guarda,Arremesso Brutal,Gume de Aço,Pele de Ferro','Explosão da Shibuki,Bakuton: Jiraiken,Shunshin,Kawarimi','jounin',['Shibuki','Espadão com rolo de selos','Aço e pergaminho','Corpo a corpo','perfurante','Uma das sete espadas.'],'Explosão da Shibuki|Explode a guarda do mais forte.|Fica na fumaça que ele mesmo fez.|O rolo acabou: ri e pula na água.'],
'ne-ameyuri':['Duelista','ken','Kiri','Raiton','Dança das Lâminas,Velocidade Cegante,Gume de Aço,Reflexo de Gato','Relâmpago da Kiba,Raiton: Jibashi,Raiton: Kangekiha,Shunshin','jounin',['Kiba','Par de espadas serrilhadas','Aço condutor','Corpo a corpo','precisa','Duas das sete espadas, no tempo em que eram dela.'],'Raiton: Jibashi|Molha o chão e manda a descarga.|Relâmpago da Kiba nos dois lados.|Tosse no meio da frase: encerra rápido ou sai.'],
'ne-mangetsu':['Duelista','ken','Kiri','Suiton','Dança das Lâminas,Gume de Aço,Reflexo de Gato,Passo Fantasma,Reserva Profunda','Mikazuki no Mai,Suiton: Teppōdama,Kirigakure,Shunshin','jounin',['Hiramekarei','Espada dupla de chakra','Aço da Névoa','Corpo a corpo','perfurante','Uma das sete espadas. Ele carrega as outras num pergaminho.'],'Kirigakure|Névoa e uma espada diferente por turno.|Vira água quando o golpe chega.|Tem raio em campo: recua pra água funda.'],
'ex-selo':['Linha de frente','tai','Oto','Katon','Fúria da Juventude,Coração de Mamute,Teimosia','Shishi Rendan,Braço Deformado,Shunshin','fera',null,'Shishi Rendan|Luta segurando a força.|Metade da vida: o braço muda.|Chamam pelo nome: a marca recua um turno.'],
'ex-zetsu':['Capanga','shi','Sem vila','Mokuton','Agarrão,Coração de Mamute,Teimosia','Chakra Kyūshū,Moku Bunshin,Porretada','fera',null,'Porretada|Um gruda, os outros cercam.|Chakra Kyūshū em quem foi agarrado.|Fogo no meio deles: afundam no chão.'],
'ex-marionete':['Atirador','nin','Suna','Fūton','Natureza Moldada,Controle Refinado,Eco de Jutsu','Dokugiri,Kamaitachi,Lâminas de Madeira','fera',null,'Dokugiri|Dokugiri, Kamaitachi, lâmina. Nessa ordem.|Repete a ordem sem mudar.|Quebraram o braço: a sequência trava no mesmo ponto.'],
'ex-edo':['Destruição','nin','Sem vila','Doton · Suiton','Afinidade Primordial,Natureza Moldada,Reserva Profunda','Doryūdan,Suiryūdan,Shunshin','fera',null,'Doryūdan|Avisa de que lado vem o golpe.|Suiryūdan no mesmo alvo, pedindo desculpa.|Não recua. Só selo ou o invocador encerram.'],
'fe-lobo':['Fera de bando','tai','Sem vila','Nenhuma','Passo Fantasma,Agarrão,Reflexo de Gato','Mordida de Arrasto,Garras','fera',null,'Mordida de Arrasto|Um manca na frente.|O outro morde por trás.|Descobriram os dois: vão embora juntos.'],
'fe-escorpiao':['Fera de emboscada','tai','Sem vila','Nenhuma','Pele de Ferro,Corpo Endurecido,Passo Fantasma','Ferrão,Garras','fera',null,'Ferrão|Ferrão em quem pisar no círculo.|Pinça no envenenado.|Sentiu vibração longe: enterra e muda de lugar.'],
'fe-corvo':['Controle','gen','Sem vila','Nenhuma','Ilusão Sutil,Falsa Imagem,Controle Refinado','Kanashibari no Jutsu,Rasante','fera',null,'Kanashibari no Jutsu|Todos encaram a mesma pessoa.|Rasante em quem travou.|Ninguém olha pra eles: perdem o interesse.'],
'fe-tubarao':['Fera pesada','shi','Sem vila','Nenhuma','Coração de Mamute,Agarrão,Sangue Grosso','Mandíbula,Investida','fera',null,'Investida|Bate no casco até alguém cair.|Mandíbula em quem está na água.|Jogaram sangue em outro ponto: segue o cheiro.'],
'fe-serpente':['Tanque','shi','Oto','Nenhuma','Coração de Mamute,Terremoto,Pele de Ferro,Muralha Viva','Cauda,Presas com Veneno,Constrição','fera',null,'Cauda|Derruba a construção mais perto.|Constrição em quem ela perguntou o nome.|Provaram que a dívida é de outro: vira as costas.'],
'fl-gato':['Capanga','tai','Sem vila','Suiton','Teimosia,Fôlego de Fornalha,Pés Leves','Porretada,Golpe de Facão','rua',null,'Porretada|Empurra e grita.|Só bate em grupo.|O chefe correu: corre mais.'],
'fl-veneno':['Controle','nin','Sem vila','Suiton','Natureza Moldada,Controle Refinado,Reserva Profunda','Dokugiri,Mizurappa,Shunshin,Kawarimi','veneno',null,'Dokugiri|Névoa preparada antes da conversa.|Espera o alvo cansar e recua um passo por turno.|Pediram com educação: vende o antídoto.'],
'fl-semsenhor':['Duelista','ken','País do Ferro','Fūton','Saque Relâmpago,Gume de Aço,Reflexo de Gato,Quebra-Guarda','Iai,Kaze no Yaiba','samurai',['Katana sem brasão','Katana','Aço dobrado','Corpo a corpo','precisa','O brasão foi raspado com cuidado.'],'Iai|Uma troca limpa por turno.|Mantém o duelo com o mais forte.|O outro protege gente comum: baixa a espada.'],
};
Object.assign(BOLSA_NPC,{
  explosivo:[['Kunai',4,''],['Papel explosivo',3,'','D']],
  contrabando:[['Kunai',9,'Misturada, de quatro vilas.'],['Bomba de fumaça',2,'Cobre a fuga.']],
  templo:[['Rosário de contas',1,'Contas de madeira gastas no polegar.'],['Chá do templo',2,'Pra depois da briga.']],
  samurai:[['Pedra de amolar',1,''],['Bandagem limpa',3,'']],
  treino:[['Shuriken',3,'De treino, sem ponta.']],
  veneno:[['Senbon',6,'Banhado em veneno.'],['Antídoto',1,'Tira o Envenenado. 1 ação.']],
  papel:[['Papel explosivo',5,'','C']],
});
/* papel explosivo usa o dano fixo da loja, então rola na arena como item */
const itemNpc=([n,q,t,rk])=>({n,q,...(t?{t}:{}),...(rk?{loja:{id:'per-explosivo',cat:'pergaminho',rank:rk,dano:danoPergaminho(rk)}}:{})});

/* nível 12 já é C na régua */
{const g=BANCO_NPC_MAIS.flatMap(([,L])=>L).find(x=>x.id==='ot-genin');if(g)g.rank='C'}

/* quem não carrega nada luta com o corpo */
const NATURAL_NPC={lobo:'Presas',urso:'Patas e peso',cobra:'Presas e o corpo inteiro','ot-cobaia':'Braço que cresce','fe-javali':'Presas e cabeça dura','fe-tigre':'Garras e presas','fe-falcao':'Garras e bico','fe-centopeia':'Couraça e presas com veneno','fe-aranha':'Teia e presas com veneno','fe-sapo':'Língua e peso','ex-selo':'Braço marcado','ex-zetsu':'O próprio corpo, que gruda','ex-marionete':'Lâminas nos braços','ex-edo':'Corpo de papel e cinza','fe-lobo':'Presas','fe-escorpiao':'Pinças e ferrão','fe-corvo':'Bico e olhar','fe-tubarao':'Mandíbula','fe-serpente':'Cauda, presas e tamanho'};
const FORA_NPC={'ak-sasori':{'Satetsu Shigure':'Sai da marionete do Terceiro Kazekage, não dele.','Satetsu Kesshū':'Sai da marionete do Terceiro Kazekage, não dele.'}};

const _fichaModelo=new Map();
/* ficha completa do modelo x (item do banco) no nível pedido; null quando não tem kit */
function fichaDoModelo(x,nv){
  const id=String(x?.id||'').replace(/^sem-/,'');if(!Object.hasOwn(NPC_KIT,id))return null;
  const nivel=Math.max(1,Math.min(100,Math.round(+nv||x.nv||10))),ch=id+'|'+nivel;
  if(!_fichaModelo.has(ch)){
    const [funcao,cls,vila,afin,pk,js,bolsa,arma]=NPC_KIT[id],base=[...BANCO_NPC_MAIS,...BANCO_NPC_MAIS2,...(typeof BANCO_NPC!=='undefined'?BANCO_NPC:[])].flatMap(([,L])=>L).find(b=>b.id===id)||x;
    const m=crMaestria(nivel),max=nivel>=base.nv?9:CR_RANK.indexOf(crRankMax(nivel));
    const f={id,npc:1,nome:base.nome,vila,cla:'semcla',cls,nivel,patente:'Rank '+(nivel===base.nv?base.rank:crRankMax(nivel)),funcao,afin,assin:nivel>=45?2:nivel>=20?1:0,livres:{},clsp:{},perks:{},
      jutsus:js.split(',').filter(n=>CR_RANK.indexOf(golpeProprio(n)?.[1]||infoJutsu(n)?.[2]||'D')<=max).map(n=>jutNpc(n,m)),romp:0,vidaAt:null,ckAt:null,itens:BOLSA_NPC[bolsa].map(itemNpc),hist:base.texto||'',iniOk:1,est:{kanji:base.kanji||'敵'}};
    pontosNpc(f,PESOS_NPC[cls]||NPC_TIPO[base.tipo||base.estilo]?.[1]||NPC_TIPO.tai[1]);
    perksNpc(f,pk.split(','),nivel<=10?1:nivel<=25?2:3);
    if(Object.hasOwn(NATURAL_NPC,id))f.natural=NATURAL_NPC[id];if(Object.hasOwn(FORA_NPC,id))f.fora={...FORA_NPC[id]};
    if(arma)f.equipamento=armaNpc(arma,classeEquipamento(f)||'arma');
    if(cls==='ken'&&f.assin)f.lamina=['rapido',/Tanque|Linha|Destruição|Chefe/.test(funcao)?'pesado':'defensivo'];
    const c=controleNpc(f);if(c)f.ctrl=c;
    _fichaModelo.set(ch,JSON.stringify(f));
  }
  return JSON.parse(_fichaModelo.get(ch));
}

/* ---------- personagens com nome ----------
   Só o que muda em cima da ficha do banco. pk refaz as perks, js troca os jutsus, pesos refaz os atributos com os mesmos pontos.
   fora: jutsu que a regra normal barraria e o motivo de ele ter. */
const NPC_NOME={
'npc-reina':{tat:'Doryūheki|Parede de terra na frente de quem está mais exposto.|Troca de elemento a cada golpe e deixa a última ação pro aluno.|Um aluno caiu: larga o objetivo e tira o time dali.',funcao:'Controle',bolsa:'jounin'},
'npc-arthur':{tat:'Fūton: Kaze no Tate|Espera e cobre um aluno.|Muda de escola todo turno: ilusão, espada, corpo.|Um aluno caiu: conversa, puxa o inimigo pra si e abre a saída.',funcao:'Universal',bolsa:'jounin'},
'npc-shiori':{tat:'Kagemane no Jutsu|Sombra no inimigo que o time já escolheu.|Narakumi em quem está preso, contando os segundos em voz alta.|A sombra soltou: Bunshin e distância até a saída.',funcao:'Controle',bolsa:'genin'},
'npc-hayato':{tat:'Dynamic Entry|Entra em quem estiver batendo num aliado.|Tsūga com o Kogane vindo do outro lado.|O Kogane se feriu: pega o cachorro no colo e recua.',funcao:'Linha de frente',bolsa:'genin',cao:['Kogane','Faro bom, humor ruim. Responde pelo dono.']},
'canon-hiruzen':{tat:'Kage Bunshin|Manda clones pra ler a luta.|Um elemento por clone, todos no mesmo turno.|Tem aluno ou civil na linha: para tudo e vira escudo.',funcao:'Universal',bolsa:'jounin'},
'canon-rasa':{tat:'Satetsu Shigure|Agulhas de cima, sem sair do lugar.|Satetsu Kesshū no que se mexer melhor.|A luta custa mais do que vale pra Suna: ordena retirada.',funcao:'Destruição',bolsa:'jounin'},
'canon-yagura':{tat:'Kirigakure|Fecha o campo com névoa.|Suiton em área, sem olhar quem é.|Não recua sozinho.',funcao:'Destruição',bolsa:'jounin'},
'canon-a':{tat:'Raiton no Yoroi|Armadura ligada antes da primeira palavra.|Soco no mais rápido do outro lado.|O alvo saiu do país dele: volta pra reunião.',funcao:'Linha de frente',bolsa:'jounin',ad:'Kage Buyō'},
'canon-onoki':{tat:'Kajū Gan|Flutua e deixa o inimigo pesado.|Doryūdan de cima.|As costas travaram: manda os netos e reclama.',funcao:'Destruição',bolsa:'jounin',afin:'Doton · Fūton · Katon'},
'canon-kakashi':{tat:'Kage Bunshin|Clone na frente e ele embaixo da terra.|Raikiri em quem ficou parado.|O chakra passou da metade: cobre o olho e recua com o time.',funcao:'Universal',bolsa:'jounin',afin:'Raiton · Katon · Doton · Suiton',olho:['sharingan',3,1]},
'canon-gai':{tat:'Dynamic Entry|Chute voador com discurso.|Konoha Daisenpū até a guarda abrir.|Os alunos já estão longe: aí ele começa a pensar em parar.',funcao:'Linha de frente',bolsa:'genin',afin:'Katon'},
'canon-asuma':{tat:'Kaze no Yaiba|Vento nas lâminas e um passo pra dentro.|Haiseki-shō quando o grupo inimigo se junta.|O time ficou sem estrategista: volta pra perto dele.',funcao:'Duelista',bolsa:'jounin',arma:['Lâminas de chakra','Soqueiras com lâmina','Metal que conduz chakra','Corpo a corpo','perfurante','Presente de casa. O vento alonga o corte.']},
'canon-kurenai':{tat:'Kasumi Jūsha|Miragem, e ela já não está onde parecia.|Jubaku Satsu no mais perigoso.|Alguém devolveu a ilusão: morde o lábio e sai.',funcao:'Controle',bolsa:'jounin',afin:'Suiton'},
'canon-naruto':{tat:'Kage Bunshin|Clones pra todo lado.|Rendan do Naruto quando um deles segura o alvo.|Não recua. Alguém tem que puxar pela gola.',funcao:'Linha de frente',bolsa:'genin',ad:'Rendan do Naruto'},
'canon-sasuke':{tat:'Hōsenka|Fogo pequeno pra esconder shuriken.|Shishi Rendan em quem defendeu alto.|O Naruto fez besteira: vai atrás reclamando.',funcao:'Universal',bolsa:'genin'},
'canon-sakura':{tat:'Kai|Confere se é ilusão antes de tudo.|Kanashibari no Jutsu em quem ameaça os colegas.|O time caiu: fica na frente com uma kunai.',funcao:'Suporte',bolsa:'genin',ad:'Kanashibari no Jutsu'},
'canon-shikamaru':{tat:'Kagemane no Jutsu|Sombra pelo caminho mais comprido.|Segura e deixa outro bater.|O chakra ficou curto: desiste em voz alta e fecha a armadilha.',funcao:'Controle',bolsa:'genin'},
'canon-ino':{tat:'Kanashibari no Jutsu|Trava o alvo antes de mirar.|Shintenshin só em quem não consegue sair da linha.|O corpo dela ficou sem guarda: cancela.',funcao:'Controle',bolsa:'genin',afin:'Suiton',ad:'Kanashibari no Jutsu'},
'canon-choji':{tat:'Nikudan Sensha|Rola em cima do grupo.|Bubun Baika no que sobrou de pé.|Acabou o salgadinho: vai pra trás do Shikamaru.',funcao:'Tanque',bolsa:'genin'},
'canon-kiba':{tat:'Tsūga|Entra girando pelo lado do vento.|Gatsūga com o Akamaru.|O Akamaru ganiu: para na hora.',funcao:'Linha de frente',bolsa:'genin',afin:'Doton',cao:['Akamaru','Filhote. Vai no capuz e late antes do dono perceber.']},
'canon-shino':{tat:'Mushi Yose no Jutsu|Espalha os insetos enquanto explica.|Kikaichū em quem gastou chakra.|Tem fogo em campo: recolhe a colônia.',funcao:'Controle',bolsa:'genin',afin:'Doton'},
'canon-hinata':{tat:'Jūken|Toque leve no braço que ataca.|Repete no mesmo lado.|Machucou alguém de verdade: pede desculpa e hesita.',funcao:'Linha de frente',bolsa:'genin',olho:['byakugan',1,0]},
'canon-neji':{tat:'Jūken|Fecha o ponto que o outro mais usa.|Hakke Rokujūyon Shō quando o alvo entra no alcance.|Acertaram o ponto cego: Hakkeshō Kaiten e distância.',funcao:'Duelista',bolsa:'genin',afin:'Suiton',olho:['byakugan',2,0]},
'canon-lee':{tat:'Konoha Senpū|Chute, apresentação, chute.|Konoha Daisenpū até quebrar a guarda.|O Gai mandou parar. Só assim.',funcao:'Linha de frente',bolsa:'genin',afin:'Nenhuma'},
'canon-tenten':{tat:'Shuriken Kage Bunshin|Abre o pergaminho no ar.|Uma arma diferente por distância.|Acabou o aço: recolhe as que caíram perto.',funcao:'Atirador',bolsa:'genin',afin:'Katon',arma:['Pergaminho do arsenal','Pergaminho de armas seladas','Papel e aço','Até 20 m','precisa','Ela sabe quantas entraram e quantas faltam.']},
'canon-gaara':{tat:'Satetsu Kesshū|A areia vai na frente e ele fica parado.|Aperta quem foi pego.|Sentiu o próprio sangue: para de pensar e fica pior.',funcao:'Tanque',bolsa:'areia',afin:'Fūton · Doton'},
'canon-temari':{tat:'Daitoppa|Abre a primeira lua do leque.|Kamaitachi quando ela já leu a distância.|O alvo saiu do alcance: sobe no leque e vai buscar os irmãos.',funcao:'Atirador',bolsa:'genin'},
'canon-kankuro':{tat:'Dokugiri|Karasu sai do pacote e solta a fumaça.|A marionete cola no alvo e ele fica longe.|Acharam o corpo de verdade: grita pela Temari.',funcao:'Marionetista',bolsa:'veneno',afin:'Doton',ad:'Dokugiri',marionete:['Karasu','Corvo de quatro braços','Madeira escura','Fio de até 12 m','precisa','Lâmina no antebraço e veneno na boca.']},
'canon-jiraiya':{idade:'50',tat:'Kage Bunshin|Apresentação completa, com pose.|Óleo do sapo e fogo por cima. Rasengan em quem pular.|Tem informação pra salvar: some e escreve depois.',funcao:'Universal',bolsa:'jounin',ctrl:'refino',afin:'Katon · Doton · Suiton',pk:'Afinidade Primordial,Natureza Moldada,Controle Refinado,Reserva Profunda,Jutsu Supremo,Rede de Contatos,Selamento,Furtivo',js:'Rasengan,Karyū Endan,Katon: Endan,Yomi Numa,Doryūheki,Kage Bunshin,Kuchiyose,Fūka Hōin,Shunshin,Kawarimi'},
'canon-tsunade':{idade:'50',tat:'Tsūtenkyaku|Um chute no chão e o campo muda.|Cura no meio da troca e bate de novo.|Viu sangue: a mão treme e ela para.',funcao:'Suporte',bolsa:'medico',afin:'Suiton · Doton',pesos:{nin:.3,tai:.25,cha:.2,men:.15,con:.1},pk:'Mãos de Cura,Cirurgião de Campo,Anatomia Shinobi,Controle Refinado,Reserva Profunda,Medicina de Campo,Moeda Viciada',js:'Tsūtenkyaku,Shōsen,Inyu Shōmetsu,Saikan Chūshutsu,Chakra no Mesu,Ranshinshō,Kuchiyose,Shunshin,Kawarimi',fora:{'Tsūtenkyaku':'O chute é invenção dela. Os Haruno aprenderam depois.'}},
'canon-anko-mitarashi':{idade:'24',tat:'Ryūka no Jutsu|Fio no pulso do alvo e fogo pelo fio.|Cobra pela manga em quem se soltou.|A marca no pescoço ardeu: encerra antes que piore.',funcao:'Controle',bolsa:'jounin',afin:'Katon',pk:'Natureza Moldada,Controle Refinado,Reserva Profunda,Anatomia Shinobi,Presença Esmagadora,Armadilheiro',js:'Ryūka no Jutsu,Karyū Endan,Gōryūka,Kanashibari no Jutsu,Kuchiyose,Kage Bunshin,Shunshin,Kawarimi'},
'canon-genma-shiranui':{idade:'uns 30',tat:'Iai|Cospe o senbon e entra atrás dele.|Kage Buyō em quem defendeu o senbon.|O Hokage está exposto: volta pra perto dele.',funcao:'Guarda-costas',bolsa:'senbon',afin:'Katon',pk:'Mira de Agulha,Chuva de Aço,Reflexo de Gato,Passo Fantasma',js:'Iai,Kage Buyō,Shuriken Kage Bunshin,Hōsenka,Kage Bunshin,Shunshin,Kawarimi',arma:['Senbon da boca','Senbon longo','Aço fino','Até 10 m','precisa','Ele troca todo dia. Ninguém pergunta onde põe o velho.']},
'canon-ebisu':{idade:'uns 28',tat:'Suijinheki|Ajeita os óculos e ergue a defesa.|Explica o erro do outro enquanto ataca.|Alguém usou Henge de moça bonita: fim da luta.',funcao:'Contenção',bolsa:'jounin',afin:'Suiton · Katon',pk:'Controle Refinado,Natureza Moldada,Olho Analítico,Previsão Calculada,Reserva Profunda',js:'Suijinheki,Mizurappa,Suiryūdan,Gōryūka,Kai,Kage Bunshin,Shunshin,Kawarimi'},
'canon-iruka-umino':{idade:'uns 23',tat:'Fūnyū no Jutsu|Papel no chão antes de começar a conversa.|Gōkakyū pra afastar e bronca pra encerrar.|Tem aluno no meio: vira de costas pro golpe.',funcao:'Contenção',bolsa:'chunin',afin:'Katon · Suiton',pk:'Controle Refinado,Selamento,Voz de Comando,Vigília',js:'Fūnyū no Jutsu,Shishienjin,Gōkakyū,Mizurappa,Henge,Shunshin,Kawarimi'},
'canon-ibiki-morino':{idade:'uns 27',tat:'Kori Shinchū no Jutsu|Faz uma pergunta e espera.|Jubaku Satsu em quem respondeu mentindo.|Já sabe o que queria: abre a porta e deixa sair.',funcao:'Controle',bolsa:'jounin',afin:'Doton',pk:'Medo Implantado,Prisão Duradoura,Ferida na Mente,Mente Fortaleza,Presença Esmagadora',js:'Kori Shinchū no Jutsu,Jubaku Satsu,Kokuangyō,Nehan Shōja,Doryūheki,Kuchiyose,Shunshin,Kawarimi'},
'canon-hayate-gekko':{idade:'uns 23',tat:'Kage Bunshin|Tosse, pede desculpa e já são três dele.|Mikazuki no Mai quando os três cercam.|A tosse não para: sinaliza e sai pelo telhado.',funcao:'Duelista',bolsa:'jounin',afin:'Fūton',pk:'Dança das Lâminas,Gume de Aço,Passo Fantasma,Saque Relâmpago',js:'Mikazuki no Mai,Iai,Kaze no Yaiba,Kage Bunshin,Shunshin,Kawarimi',arma:['Espada das três luas','Katana reta','Aço de Konoha','Corpo a corpo','precisa','Afinada toda noite, porque ele não dorme.']},
'canon-baki':{idade:'uns 35',tat:'Kaze no Yaiba|Dois dedos e um corte que ninguém vê.|Fūton: Atsugai quando o alvo se protege.|A ordem de Suna mudou: para no meio do golpe.',funcao:'Atirador',bolsa:'jounin',afin:'Fūton',pk:'Ruptura,Natureza Moldada,Afinidade Primordial,Controle Refinado',js:'Kaze no Yaiba,Shinkūha,Kamaitachi,Fūton: Atsugai,Fūton: Kaze no Tate,Shunshin,Kawarimi'},
'canon-mizuki':{idade:'uns 26',tat:'Henge|Sorriso, conselho e rosto trocado.|Shuriken gigante em quem virar as costas.|O plano vazou: joga a culpa em outro e corre.',funcao:'Assassino',bolsa:'chunin',afin:'Suiton',pk:'Arremesso Brutal,Passo Fantasma,Reflexo de Gato',js:'Silent Killing,Corte de Mercenário,Suiton: Teppōdama,Henge,Shunshin,Kawarimi',arma:['Fūma Shuriken','Shuriken gigante de quatro lâminas','Aço','Até 20 m','perfurante','Leva duas nas costas.']},
'canon-go-zu':{idade:'uns 25',tat:'Corrente Envenenada|Sai da poça com a corrente aberta.|Corre em volta e fecha.|A corrente partiu: garra solta e fuga.',funcao:'Dupla',bolsa:'chunin',afin:'Suiton',pk:'Fio de Aço,Passo Fantasma,Quebra-Guarda',js:'Corrente Envenenada,Kage Buyō,Mizu Bunshin,Shunshin,Kawarimi',arma:['Manopla da direita','Garra com corrente','Aço de Kiri','Até 5 m','precisa','Encaixa na do irmão.']},
'canon-meizu':{idade:'uns 25',tat:'Corrente Envenenada|Puxa a corrente pelo outro lado.|Garra no que o irmão prendeu.|O irmão caiu: ataca o cliente, que é o alvo.',funcao:'Dupla',bolsa:'chunin',afin:'Suiton',pk:'Fio de Aço,Reflexo de Gato,Retaliação',js:'Corrente Envenenada,Kage Buyō,Mizu Bunshin,Shunshin,Kawarimi',arma:['Manopla da esquerda','Garra com corrente','Aço de Kiri','Até 5 m','precisa','Encaixa na do irmão.']},
'canon-zabuza-momochi':{idade:'26',tat:'Kirigakure|Névoa. Depois a voz dele, de lugar nenhum.|Suirō no líder e lâmina nos outros.|O Haku caiu: a luta deixa de ser serviço.',funcao:'Assassino',bolsa:'jounin',afin:'Suiton',pesos:{agi:.38,tai:.2,nin:.17,cha:.15,con:.1},pk:'Gume de Aço,Passo Fantasma,Golpe Executor,Arremesso Brutal',js:'Kirigakure,Silent Killing,Corte da Kubikiribōchō,Suirō,Suiryūdan,Daibakufu,Mizu Bunshin,Shunshin,Kawarimi',arma:['Kubikiribōchō','Espadão de carrasco','Aço que se refaz com sangue','Corpo a corpo, 2 m','perfurante','Uma das sete espadas.']},
'canon-haku':{idade:'15',cls:'nin',tat:'Sensatsu Suishō|Pisa na água e mil agulhas sobem.|Makyō Hyōshō quando o alvo fica sozinho.|O Zabuza corre perigo: larga qualquer luta.',funcao:'Controle',bolsa:'senbon',afin:'Fūton · Suiton',pesos:{nin:.38,agi:.3,cha:.22,con:.1},pk:'Natureza Moldada,Controle Refinado,Reserva Profunda,Jutsu Prolongado',js:'Sensatsu Suishō,Makyō Hyōshō,Hyōton: Hyōgan Dōmu,Mizu Bunshin,Shunshin,Kawarimi'},
'canon-kabuto-yakushi':{idade:'19',tat:'Chakra no Mesu|Corta o músculo que o outro mais usa.|Shōsen em si mesmo enquanto conversa.|Alguém fez a pergunta certa: sorri e vai embora.',funcao:'Suporte',bolsa:'medico',afin:'Doton · Suiton',pk:'Anatomia Shinobi,Mãos de Cura,Controle Refinado,Disfarce,Investigador',js:'Chakra no Mesu,Ranshinshō,Shōsen,Inyu Shōmetsu,Nehan Shōja,Shinjū Zanshu,Henge,Shunshin,Kawarimi'},
'canon-orochimaru':{idade:'50',tat:'Kanashibari no Jutsu|Solta a intenção de matar e vê quem se mexe.|Cobras em quem se mexeu.|Já testou o que queria testar: afunda no chão.',funcao:'Universal',bolsa:'jounin',afin:'Fūton · Doton · Suiton',pk:'Afinidade Primordial,Natureza Moldada,Reserva Profunda,Jutsu Supremo,Anatomia Shinobi,Controle Refinado,Presença Esmagadora',js:'Kanashibari no Jutsu,Daitoppa,Shinkū Taigyoku,Suiton: Daikōdan no Jutsu,Doryūheki,Fuuja Hōin,Kuchiyose,Kage Bunshin,Shunshin,Kawarimi'},
'canon-dosu-kinuta':{idade:'14',tat:'Braçadeira de Eco|Erra o soco de propósito e acerta o ouvido.|Bate de novo antes do equilíbrio voltar.|O braço quebrou: negocia a saída dos três.',funcao:'Linha de frente',bolsa:'genin',afin:'Fūton',pk:'Terremoto,Quebra-Guarda,Coração de Mamute',js:'Braçadeira de Eco,Kage Buyō,Bunshin,Kawarimi'},
'canon-zaku-abumi':{idade:'14',tat:'Shinkūgyoku|As duas palmas, sem aviso.|Daitoppa em quem tentou chegar pelo lado.|Entupiram os tubos: entra em pânico.',funcao:'Atirador',bolsa:'genin',afin:'Fūton',pk:'Natureza Moldada,Controle Refinado,Reserva Profunda',js:'Shinkūgyoku,Daitoppa,Kaze no Yaiba,Bunshin,Kawarimi'},
'canon-kin-tsuchi':{idade:'14',tat:'Kanashibari no Jutsu|Um sino à esquerda, a agulha pela direita.|Narakumi em quem procura o som.|Acharam o fio: puxa e foge.',funcao:'Controle',bolsa:'senbon',afin:'Fūton',pk:'Genjutsu pelo Som,Ilusão Sutil,Controle Refinado',js:'Kanashibari no Jutsu,Narakumi,Bunshin,Kawarimi'},
'canon-kido-maru':{idade:'14',tat:'Teia Pegajosa|Teia no chão e nas árvores.|Flecha de Teia de longe, corrigindo a mira a cada tiro.|Erraram a contagem dos braços dele: brinca mais um turno e some.',funcao:'Atirador',bolsa:'teia',afin:'Doton',pk:'Mira de Agulha,Fio de Aço,Chuva de Aço,Pés Leves',js:'Flecha de Teia,Teia Pegajosa,Kuchiyose,Shunshin,Kawarimi',arma:['Arco de teia','Arco longo moldado na hora','Teia endurecida','Até 60 m','perfurante','Ele cospe a flecha e a corda.']},
'canon-jiro-bo':{idade:'14',tat:'Doryūheki|Fecha todo mundo numa cúpula de terra.|Chakra Kyūshū enquanto eles discutem.|Acharam o ponto fraco da parede: soco e corrida.',funcao:'Tanque',bolsa:'chunin',afin:'Doton',pesos:{tai:.42,con:.28,agi:.15,nin:.15},pk:'Punho de Aço,Terremoto,Agarrão,Coração de Mamute',js:'Doryūheki,Chakra Kyūshū,Punho Quebra-Pedra,Doryūdan,Shinjū Zanshu,Shunshin,Kawarimi'},
'canon-tayuya':{idade:'14',tat:'Mateki: Mugen Onsa|Uma melodia curta e o alvo não sente os braços.|Os três demônios batem enquanto ela toca.|Tiraram a flauta da boca: xinga e corre.',funcao:'Controle',bolsa:'chunin',afin:'Fūton',pk:'Genjutsu pelo Som,Prisão Duradoura,Ilusão Sutil,Controle Refinado',js:'Mateki: Mugen Onsa,Kokuangyō,Kori Shinchū no Jutsu,Kuchiyose,Shunshin,Kawarimi'},
'canon-sakon-e-ukon':{idade:'14',tat:'Punho de Três Braços|Soco simples que chega três vezes.|Um irmão segura, o outro bate.|Separaram os dois: volta pro corpo e se cura.',funcao:'Linha de frente',bolsa:'chunin',afin:'Doton',pk:'Punho de Aço,Quebra-Guarda,Coração de Mamute,Passo Fantasma',js:'Punho de Três Braços,Shishi Rendan,Kuchiyose,Shunshin,Kawarimi'},
'canon-kimimaro':{idade:'15',tat:'Tsubaki no Mai|Um osso na mão e postura de dança.|Uma dança por turno, cada vez mais larga.|A tosse trouxe sangue: Sawarabi no Mai e tudo ou nada.',funcao:'Duelista',bolsa:'nada',pk:'Punho de Aço,Reflexo de Gato,Coração de Mamute,Pele de Ferro',js:'Tsubaki no Mai,Karamatsu no Mai,Tessenka no Mai,Sawarabi no Mai,Shunshin,Kawarimi'},
'canon-yoroi-akado':{idade:'23',tat:'Chakra Kyūshū|Mão na testa do alvo.|Soco com o chakra que tirou.|Seguraram o pulso dele: não tem segundo plano.',funcao:'Controle',bolsa:'genin',afin:'Doton',pk:'Agarrão,Coração de Mamute,Passo Fantasma',js:'Chakra Kyūshū,Shishi Rendan,Bunshin,Kawarimi'},
'canon-misumi-tsurugi':{idade:'24',tat:'Constrição|Deixa o outro chegar perto e se enrola.|Aperta mais um pouco por turno.|O alvo era um boneco: tarde demais.',funcao:'Controle',bolsa:'genin',afin:'Doton',pk:'Agarrão,Coração de Mamute,Reflexo de Gato',js:'Constrição,Henge,Bunshin,Kawarimi'},
'canon-itachi-uchiha':{idade:'18',tat:'Magen: Kyōten Chiten|Olha uma vez. A ilusão já começou.|Clone na conversa, fogo pelas costas.|Conseguiu o que veio buscar: vira corvo.',funcao:'Controle',bolsa:'jounin',afin:'Katon · Suiton',pk:'Genjutsu Instantâneo,Prisão Duradoura,Ferida na Mente,Previsão Calculada,Controle Refinado,Mente Fortaleza',js:'Magen: Kyōten Chiten,Magen: Kasegui no Jutsu,Jubaku Satsu,Kokuangyō,Gōkakyū,Hōsenka,Suiryūdan,Kage Bunshin,Shunshin,Kawarimi',olho:['sharingan',4,2]},
'canon-kisame-hoshigaki':{idade:'29',tat:'Dai Bakusui Shōha|Enche o campo de água primeiro.|Raspada da Samehada em quem tem mais chakra.|O Itachi disse que basta: ri e guarda a espada.',funcao:'Tanque',bolsa:'jounin',pesos:{agi:.3,nin:.25,tai:.2,con:.15,cha:.1},pk:'Gume de Aço,Reserva Profunda,Golpe Executor,Passo Fantasma,Quebra-Guarda',js:'Dai Bakusui Shōha,Raspada da Samehada,Suiton: Goshokuzame,Suiton: Senshokukō,Suirō,Suiryūdan,Mizu Bunshin,Kuchiyose,Shunshin,Kawarimi',arma:['Samehada','Espadão de escamas','Escama viva','Corpo a corpo, 2 m','perfurante','Uma das sete espadas. Escolhe quem segura.']},
'canon-raiga':{tat:'Raiton: Kangekiha|Descarga no chão molhado antes do discurso.|Relâmpago da Kiba no mais forte.|Perdeu a vantagem ou alguém dele corre perigo: chama a chuva e sai.',funcao:'Duelista',bolsa:'jounin',pk:'Dança das Lâminas,Reflexo de Gato,Gume de Aço,Passo Fantasma'},
'canon-danzo':{tat:'Shinkūgyoku|Projéteis de vento sem mudar a cara.|Shinkūha em quem perdeu a paciência.|O nome dele pode aparecer num relatório: recua e deixa um agente no lugar.',funcao:'Atirador',bolsa:'jounin',pk:'Ruptura,Natureza Moldada,Controle Refinado,Previsão Calculada,Presença Esmagadora,Investigador'},
};
Object.assign(BOLSA_NPC,{areia:[['Cabaça de areia',1,'A areia volta pra ela sozinha.']],senbon:[['Senbon',12,''],['Kunai',3,'']],teia:[['Teia de reserva',3,'Endurece no ar.']],nada:[['Remédio amargo',1,'Segura a tosse por uma luta.']]});

/* dois do cânone que tinham retrato e não tinham ficha */
Object.assign(BANCO_CANON,{
 'c-raiga':{"id":"canon-raiga","nome":"Raiga Kurosuki","idade":"uns 30","vila":"Kiri","ret":"","cla":"semcla","cls":"ken","nivel":58,"patente":"Nukenin rank A","afin":"Raiton","assin":2,"livres":{"agi":112,"tai":60,"con":68,"cha":44,"nin":6},"clsp":{"agi":16,"tai":8,"cha":6},"perks":{"Dança das Lâminas":3,"Gume de Aço":1,"Passo Fantasma":1,"Reflexo de Gato":2},"jutsus":["Relâmpago da Kiba","Raiton: Kangekiha","Raiton: Jibashi","Raiton no Yoroi","Shunshin","Kawarimi"].map(n=>jutNpc(n,'Avançado')),"romp":0,"vidaAt":null,"ckAt":null,"inv":"","hist":"Ex-membro dos Sete Espadachins da Névoa. Luta com as Kiba, as duas espadas que conduzem relâmpago, e faz funeral pros mortos que deixa.","parc":"","alem":"","morto":false,"equipamento":armaNpc(['Kiba','Par de espadas serrilhadas','Aço condutor','Corpo a corpo','precisa','Duas das sete espadas da Névoa.']),"lamina":["rapido","elemental"],"grupo":"Cânone · Foras da lei","est":{"kanji":"雷"},"texto":"Ex-membro dos Sete Espadachins da Névoa. Luta com as Kiba, as duas espadas que conduzem relâmpago, e faz funeral pros mortos que deixa.","tags":"Nukenin, Kiri, Sete Espadachins"},
 'c-danzo':{"id":"canon-danzo","nome":"Danzō Shimura","idade":"uns 69","vila":"Konoha","ret":"","cla":"semcla","cls":"nin","nivel":70,"patente":"Conselheiro","afin":"Fūton","assin":2,"livres":{"nin":120,"cha":85,"men":85,"con":35,"agi":25},"clsp":{"nin":14,"cha":10,"men":6},"perks":{"Ruptura":2,"Natureza Moldada":2,"Controle Refinado":2,"Previsão Calculada":1,"Investigador":1,"Presença Esmagadora":1},"jutsus":["Shinkūgyoku","Shinkūha","Shinkū Taigyoku","Kaze no Yaiba","Fūnyū no Jutsu","Kuchiyose","Shunshin","Kawarimi"].map(n=>jutNpc(n,'Avançado')),"romp":1,"vidaAt":null,"ckAt":null,"inv":"Bengala","hist":"Conselheiro da vila e antigo colega de time do Hokage. Fala baixo, anda de bengala e raramente está onde a agenda diz.","parc":"","alem":"","morto":false,"grupo":"Cânone · Konoha","est":{"kanji":"根"},"texto":"Conselheiro da vila e antigo colega de time do Hokage. Fala baixo, anda de bengala e raramente está onde a agenda diz.","tags":"Conselho, Konoha"},
});
/* a ficha como nasceu, antes de completar: serve pra reconhecer cópia no Cofre que o mestre nunca editou */
const NPC_CRU={};
const cruNpc=f=>{const {grupo,texto,segredo,tags,...r}=f;return JSON.stringify(r)};
function completaNpc(f){
  const K=Object.hasOwn(NPC_NOME,f.id)?NPC_NOME[f.id]:null;if(!K)return f;
  NPC_CRU[f.id]=cruNpc(f);f.npc=1;f.funcao=K.funcao;
  if(K.idade)f.idade=K.idade;if(K.afin)f.afin=K.afin;if(K.cls)f.cls=K.cls;
  if(K.pesos)pontosNpc(f,K.pesos);
  const m=crMaestria(f.nivel);
  if(K.js)f.jutsus=K.js.split(',').map(n=>jutNpc(n,m));if(K.ad)f.jutsus=[...f.jutsus,...K.ad.split(',').map(n=>jutNpc(n,m))];
  if(K.fora)f.fora={...K.fora};
  if(!f.itens?.length)f.itens=BOLSA_NPC[K.bolsa].map(itemNpc);
  if(K.arma)f.equipamento=armaNpc(K.arma);if(K.marionete)f.equipamento=armaNpc(K.marionete,'marionete');
  if(f.cls==='ken'&&f.assin&&!f.lamina)f.lamina=['rapido',/Assassino|Tanque|Linha/.test(K.funcao)?'pesado':'defensivo'];
  if(K.olho){[f.dj,f.djEst]=K.olho;f.djM={[K.olho[0]]:K.olho[2]}}
  if(K.cao)f.parceiros=[{id:'cao',nome:K.cao[0],tipo:'ninken',nv:f.nivel,cls:'tai',at:crReparte(f.nivel,{agi:.4,tai:.35,con:.25}),ret:'',notas:K.cao[1]}];
  if(K.pk)perksNpc(f,K.pk.split(','),f.nivel<=10?1:f.nivel<=25?2:3);
  if(!f.ctrl){const c=controleNpc(f);if(c)f.ctrl={...c,...(K.ctrl?{ramo:K.ctrl}:{})}}
  return f;
}
if(typeof ORIGINAIS_KIT!=='undefined')for(const k in ORIGINAIS_KIT)NPC_NOME['npc-'+k]=ORIGINAIS_KIT[k];
Object.values(BANCO_CANON).forEach(completaNpc);Object.assign(BANCO_FICHAS,BANCO_CANON);
for(const k of ['reina','arthur','hayato','shiori'])completaNpc(BANCO_FICHAS[k]);
BANCO_CANON2.forEach(x=>completaNpc(x.ficha));

/* ---------- jeito de brigar ---------- */
/* id do banco por trás de um lutador, ficha ou item do Cofre. Passa pelo nome só quando o item não tem ligação nenhuma. */
function idNpc(x){
  if(!x)return '';if(typeof x==='string')return x.replace(/^sem-(c-|c2-)?/,'');
  const L=[x.fichaNpc?.id,x.ficha?.id,x.id,x.cofreId,x.bancoId].filter(Boolean).map(String);
  for(const s of L){const t=s.replace(/^sem-/,'');for(const id of [t,'npc-'+t])if(Object.hasOwn(NPC_KIT,id)||Object.hasOwn(NPC_NOME,id))return id;
    if(/^c-/.test(t)&&Object.hasOwn(BANCO_CANON,t))return BANCO_CANON[t].id}
  return '';
}
/* {golpe, abre, pressiona, recua} ou null. O campo tat da própria ficha (ou do item do Cofre) ganha do banco. */
function taticaNpc(x){
  const id=idNpc(x),t=x?.tat||x?.fichaNpc?.tat||(Object.hasOwn(NPC_KIT,id)?NPC_KIT[id][8]:Object.hasOwn(NPC_NOME,id)?NPC_NOME[id].tat:'');
  if(!t||typeof t!=='string')return null;const [golpe,abre,pressiona,recua]=t.split('|').map(s=>s.trim());
  return abre?{golpe,abre,pressiona:pressiona||'',recua:recua||''}:null;
}
/* tudo que a tela rápida precisa mostrar, resolvido pelo motor: nenhum número é escrito à mão */
function resumoNpc(f,lado='i'){
  const c=lutadorDeFicha(f,lado),alvo=npc('Alvo',f.nivel,'tai',lado==='i'?'a':'i');alvo.id='alvo';alvo.st.res=0;
  const A=MOTOR.novaArena('resumo');A.comb=[c,alvo];A.mesa={pos:{},terreno:[]};
  const golpes=[{tipo:'soco',nomeTec:'Soco',rank:'C',maestria:'Intermediário'},...(f.equipamento?.tipo==='arma'||c.st.arma>c.st.soco?[{tipo:'arma',nomeTec:f.equipamento?.nome||'Arma',rank:'C',maestria:'Intermediário'}]:[]),...(f.jutsus||[]).map(presetJutsu)].map(p=>{
    const g={n:p.nomeTec,tipo:p.tipo,rank:p.rank,elem:p.elem||'',custo:custoPreset(c,p)||0,conds:[...(p.conds||[])],efeito:p.txt||'',bonus:null,dano:null};
    if(['soco','arma','tecnica','jutsu','genjutsu'].includes(p.tipo)){const v=MOTOR.previa(A,c,{...p,autor:c.id,alvos:['alvo'],def:{alvo:{tipo:'esquiva'}}},alvo);g.bonus=v.atk.b;g.dano=Math.round(v.dano.acerto||0)}
    else if(p.tipo==='cura')g.cura=MOTOR.previaCura(c,c,p.rank).v;
    return g});
  return {id:f.id,nome:f.nome,rank:f.patente,funcao:f.funcao||'',vida:c.st.vidaMax,ck:c.st.ckMax,res:c.st.res,acoes:c.st.acoes,golpes,perks:{...f.perks},tat:taticaNpc(f)};
}

/* ---------- civis: não lutam, mas resolvem cena ----------
   pede: [o que a mesa quer, teste, DT, preço, se falhar]. Sem teste = é só pedir e pagar. */
const NPC_CIVIL={
'npc-genpachi':{oficio:'Lojista de armas',kanji:'商',pede:[['Saber de onde veio uma arma','men',12,'Uma história em troca','Ele acerta a forja e erra o dono.'],['Consertar uma lâmina até amanhã','',0,'200 ryō',''],['Descobrir quem comprou uma peça','cha',15,'Ele pergunta por quê','Fecha o livro e muda de assunto.']]},
'npc-heiji':{oficio:'Comerciante de ervas',kanji:'薬',pede:[['Remédio simples com desconto','',0,'100 ryō a dose',''],['Saber quem compra uma erva rara','cha',10,'Nada, se ajudaram a casa','Diz que freguês é freguês.'],['Antídoto fora de hora','men',13,'300 ryō','Sai fraco: vale por meia dose.']]},
'npc-taro':{oficio:'Filho do Heiji',kanji:'草',pede:[['Trilha segura na beira da floresta','',0,'Um doce',''],['Um desenho do que ele viu','cha',11,'Paciência','Desenha outra coisa e se fecha.'],['Achar uma erva pelo cheiro','agi',10,'Ir junto com ele','Volta com a folha parecida.']]},
'npc-bunta':{oficio:'Mercador de estrada',kanji:'馬',pede:[['Carona até o posto de fronteira','',0,'50 ryō ou ajudar com a carga',''],['Boato de estrada antes do jornal','cha',10,'Um chá','O boato é velho de duas semanas.'],['Levar uma carta sem carimbo','cha',14,'150 ryō','Leva, mas comenta com o guarda.']]},
'npc-construtor':{nome:'Construtor de pontes',oficio:'Mestre de obras',kanji:'橋',pub:'Construtor velho e mal-humorado que faz ponte onde os outros fazem reunião. Bebe cedo e mede tudo duas vezes.',pede:[['Saber se uma ponte aguenta','',0,'Uma bebida',''],['Abrir passagem onde não tem','men',14,'Dois dias e braço emprestado','Aguenta uma travessia só.'],['Que ele conte quem quer parar a obra','cha',13,'Ficar até a última viga','Diz que é azar e pede outra garrafa.']]},
'npc-daimyo':{nome:'Esposa do daimyō',oficio:'Nobre do País do Fogo',kanji:'姫',pub:'Dona do gato mais fugitivo do País do Fogo. Abraça forte demais e paga bem.',pede:[['Convite pra um jantar na mansão','cha',12,'Devolver o gato sem arranhão','Manda um cartão de agradecimento e só.'],['Uma carta de apresentação','cha',16,'Contar uma história boa','Esquece o nome de quem pediu.'],['Adiantamento de missão','',0,'Assinar recibo','']]},
'npc-examinador':{nome:'Examinador da Academia',oficio:'Professor',kanji:'師',pub:'Aplica o exame de formatura. Fala pouco e anota tudo.',pede:[['Rever uma nota','men',15,'Refazer a prova na frente dele','A nota fica, e ele anota o pedido.'],['Saber como foi a turma de alguém','cha',12,'Dizer pra quê','Responde só com a data de formatura.'],['Treino depois do horário','',0,'Arrumar a sala','']]},
'npc-toki':{oficio:'Dona da Kuroda Tōfu',kanji:'豆',pede:[['Refeição e um canto pra dormir','',0,'30 ryō ou lavar a louça',''],['Acalmar alguém abalado','men',10,'Sentar e comer junto','Come calado. Já é alguma coisa.'],['Uma palavra com os comerciantes','cha',13,'Um favor na próxima quinta','Ela tenta, e eles pedem papel assinado.']]},
};
const civilNpc=x=>{const id=String(x?.civilId||x?.id||x||'').replace(/^sem-/,'');return Object.hasOwn(NPC_CIVIL,id)?NPC_CIVIL[id]:null};
const NOMES_CIVIL={'npc-genpachi':'Genpachi','npc-heiji':'Heiji','npc-taro':'Tarō','npc-bunta':'Bunta','npc-toki':'Toki Kuroda'};
/* item do Cofre de cada civil (entra escondido; a história pública vem de npcHistoria) */
const sementeCivis=()=>Object.keys(NPC_CIVIL).map(id=>({id:'sem-'+id,pasta:'ind',nome:NPC_CIVIL[id].nome||NOMES_CIVIL[id],img:'',kanji:NPC_CIVIL[id].kanji,tags:NPC_CIVIL[id].oficio+' · Konoha',ver:'oculto',texto:NPC_CIVIL[id].pub||npcHistoria(id)?.pub||'',segredo:''}));

