/* Controle de chakra (Refino e Controle Total) e requisitos da árvore de jutsus.
   Fica fora do bloco principal: o motor (fonte/taticas.js) e a interface usam. */
const CK_AFINADO=(()=>{const o={};
  'Rasengan|Rasenshuriken|Chidori|Chidori Nagashi|Raikiri|Shinkūgyoku|Kaze no Yaiba|Kazekiri no Jutsu|Shōsen|Chakra no Mesu|Saikan Chūshutsu|Ranshinshō|Kinobori|Suimen Hokō|Chakra Kyūshū|Transferência de Chakra|Suiton: Teppōdama|Suiton: Mizu Shuriken|Raiton no Yoroi|Raiton: Jibashi|Kai|Narakumi|Kasumi Jūsha|Kokuangyō|Nehan Shōja|Jubaku Satsu|Fuuja Hōin|Shiki Fuin|Fūnyū no Jutsu|Fūka Hōin|Shishienjin|Shuriken Kage Bunshin|Doton: Kengan no Jutsu|Raiton: Kangekiha'
    .split('|').forEach(n=>o[n]='refino');
  'Gōkakyū|Gōryūka|Karyū Endan|Katon: Gōka Mekkyaku|Katon: Gōka Messhitsu|Haiseki-shō|Katon: Haisekishō Bakuen|Daitoppa|Shinkū Taigyoku|Fūton: Atsugai|Fūton: Kazekiri Senpū|Kirin|Gian|Raiton: Kuropansa|Kajū Gan|Doton: Chōkajū Gan|Doryū Taiga|Yomi Numa|Doton: Ganchūrō no Jutsu|Daibakufu|Suiton: Bakusui Shōha|Suiton: Daikōdan no Jutsu|Suiryūdan|Suikōdan|Suiton Suishōha|Kage Bunshin|Tajū Kage Bunshin|Kuchiyose|Jukai Kōtan|Mokuton: Mokuryū no Jutsu|Kirigakure'
    .split('|').forEach(n=>o[n]='total');
  if(typeof JT_CTRL!=='undefined')Object.assign(o,JT_CTRL); /* lotes novos (jutsus-novos.js) */
  return o})();
/* o que cada nível de maestria do controle dá (soma com CONTROLE_CK de data.js) */
const CK_NIVEIS={
  refino:{lema:'Pouco chakra, muito resultado.',
    passos:[['Iniciante','Jutsu afinado com Refino custa −10%.'],['Intermediário','Jutsu afinado custa −15% e ganha +1 no dado. Todo jutsu custa −15%.'],['Avançado','Jutsu afinado custa −20% e ganha +1 no dado. Todo jutsu custa −25%.']]},
  total:{lema:'Joga tudo e mais um pouco.',
    passos:[['Iniciante','Jutsu afinado com Controle Total bate +10%.'],['Intermediário','Jutsu afinado bate +15%. Todo jutsu ganha +1 no dado e +15% de dano, custando +15%.'],['Avançado','Jutsu afinado bate +25% e ganha +1 no dado. Todo jutsu bate +25%.']]}};
/* pra subir de maestria: ATRIBUTO Chakra e nível mínimos (precisa ter, não gasta), prática e o treino confirmado. Padrão: o mestre ajusta em maestria.js.
   Antes era 20/nv 15 e 40/nv 35: classe de Chakra nascia com 20. */
const CK_SOBE=[null,{cha:25,nv:20},{cha:45,nv:40}];
/* nenhum desconto leva técnica de chakra a menos de 40% do preço do rank (motor.js, custoDetalhe) */
const CUSTO_PISO=.4;
const ckAfinado=n=>Object.hasOwn(CK_AFINADO,n||'')?CK_AFINADO[n]:'';
/* efeito do controle num jutsu: {custo, dado, dano, t} */
function ckEfeito(ctrl,nomeTec){
  const af=ckAfinado(nomeTec);if(!af||!ctrl||!ctrl.ramo)return null;
  const m=Math.max(0,Math.min(2,+ctrl.m||0));
  if(af!==ctrl.ramo)return {custo:.1,dado:0,dano:0,t:'fora do seu controle'};
  if(af==='refino')return {custo:-[.1,.15,.2][m],dado:m>=1?1:0,dano:0,t:'afinado com Refino'};
  return {custo:0,dado:m>=2?1:0,dano:[.1,.15,.25][m],t:'afinado com Controle Total'};
}
/* ---------- árvore de jutsus: requisitos ---------- */
const ARV_RANK=['D','C','B','A','S'];
const ARV_MIN={D:{at:0,nv:1},C:{at:8,nv:5},B:{at:20,nv:15},A:{at:50,nv:30},S:{at:80,nv:50}};
const ARV_ATR={corpo:['tai','Taijutsu'],gen:['gen','Genjutsu']};
/* f: ficha; a: atributos calculados; retorna [{t, ok, mestre?}] */
function arvoreReq(j,f,a){
  /* técnica de clã cobra o atributo do jeito que ela é usada: golpe físico pede Taijutsu, ilusão pede Genjutsu (antes tudo pedia Ninjutsu) */
  /* clãs de luta corporal (Hyūga, Kaguya, Akimichi, Inuzuka): o que não é jutsu nem ilusão sai do corpo, então pede Taijutsu */
  const CORPO_CLA={hyuuga:1,kaguya:1,akimichi:1,inuzuka:1};
  let papel=j[0]==='cla'&&typeof presetJutsu==='function'?presetJutsu({n:j[1]}).tipo:'';
  if(papel&&CORPO_CLA[j[4]]&&!['jutsu','genjutsu'].includes(papel))papel='tecnica';
  const r=j[2],min=ARV_MIN[r]||ARV_MIN.C,[ak,an]=papel==='tecnica'?['tai','Taijutsu']:papel==='genjutsu'?['gen','Genjutsu']:ARV_ATR[j[0]]||['nin','Ninjutsu'],R=[];
  if(min.at)R.push({t:`${an} ${min.at}`,ok:(a[ak]||0)>=min.at});
  if(min.nv>1)R.push({t:`Nível ${min.nv}`,ok:(+f.nivel||1)>=min.nv});
  if(j[0]!=='corpo'&&papel!=='tecnica'){
    const c=f.ctrl||{},af=ckAfinado(j[1]);
    if(r==='B')R.push({t:'Controle de chakra escolhido ou '+an+' '+(min.at+10),ok:!!c.ramo||(a[ak]||0)>=min.at+10});
    if(r==='A'||r==='S'){
      const mm=r==='S'?2:1;
      R.push({t:(af?(af==='refino'?'Refino':'Controle Total'):'Controle de chakra')+' '+['Iniciante','Intermediário','Avançado'][mm],ok:!!c.ramo&&(!af||c.ramo===af)&&(+c.m||0)>=mm});
    }
  }
  if(r==='A'||r==='S')R.push({t:'Liberado pelo mestre',ok:(f.jutLib||[]).includes(j[1]),mestre:true});
  return R;
}
if(typeof module!=='undefined')module.exports={CK_AFINADO,ckEfeito,arvoreReq,CK_SOBE};
