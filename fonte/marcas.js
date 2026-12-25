/* ===== MARCAS ESPECIAIS (regra pura, sem tela) =====
   Uma marca é um poder que o mestre escreve num arquivo dele e põe num lutador da arena. Aqui só mora a conta:
   nome, números e texto vêm do Cofre do mestre e nunca do código.
   Como funciona:
   - passiva: enquanto houver recurso guardado (ou a segunda etapa estiver ligada), o dado do lutador ganha +N lados e o bônus ganha +N.
     É ligado ou desligado: ter 1 ou ter o máximo de recurso dá o mesmo número.
   - recurso: sobe quando OUTRO lutador piora de ferimento ou cai. Cada ferimento de cada pessoa conta uma vez por luta.
   - segunda etapa: gasta recurso, dura turnos do dono, cobra vida ou chakra no começo de cada turno e só liga com a estreia autorizada.
   O molde do dado fica em limpaEstigma (arena-limpa.js), que roda no site e no servidor. */
const MARCA=(()=>{
const de=c=>{const m=c?.estigma;return m&&!m.pub&&m.passiva?m:null};
const etapa2=c=>(de(c)?.t||0)>0;
const ligada=c=>{const m=de(c);return !!m&&!c.caido&&(m.t>0||m.h>0)};
/* o que aparece na conta do dado: o nome que o mestre liberou, ou nada que entregue a marca */
const rotulo=c=>{const m=c?.estigma;return m?.vis?.on&&m.vis.nome||'efeito desconhecido'};
const vale=(c,lado,campo)=>{
  if(!ligada(c))return 0;const m=de(c),n=m.t>0?m.seg:m.passiva; /* a segunda etapa troca os números da passiva, não soma */
  return m.passiva.em==='ambos'||m.passiva.em===lado?n[campo]:0;
};
const lados=(c,lado)=>20+vale(c,lado,'dado');
const bonus=(c,lado)=>vale(c,lado,'bonus');
const dano=c=>etapa2(c)?de(c).seg.dano/100:0;
/* linha que o servidor tira do que manda pro player */
const segredo=(A,t)=>{A.log.push({t:'✎ Só mestre: '+t,em:Date.now(),r:A.rodada,mestre:true})};
const conta=x=>!['clone','marionete'].includes(x.parceiro); /* boneco e clone não sofrem */
const visto=x=>[x.ferida||0,!!x.caido];

function aplica(A,c,def){
  const m=limpaEstigma({...def,h:0,t:0,sem:0,usos:0,ganhou:false,viu:{}});if(!m)return 'Essa marca não tem regra de arena.';
  for(const x of A.comb)if(x.id!==c.id&&conta(x))m.viu[x.id]=visto(x); /* ferida de antes não conta */
  c.estigma=m;segredo(A,`${c.nome} recebe a marca ${m.nome}.`);return '';
}
function tira(A,c){const m=de(c);if(!m)return 'Esse lutador não tem marca.';delete c.estigma;segredo(A,`${c.nome} perde a marca ${m.nome}.`);return ''}
function soma(A,c,n,por){
  const m=de(c);if(!m||!n)return 0;const antes=m.h;m.h=Math.max(0,Math.min(m.rec.max,m.h+n));
  if(n>0){m.sem=0;m.ganhou=true}
  if(m.h!==antes)segredo(A,`${m.rec.nome} de ${c.nome} ${m.h>antes?'+':'−'}${Math.abs(m.h-antes)} (${por}) → ${m.h}/${m.rec.max}`);
  return m.h-antes;
}
/* olha o que mudou nos outros desde a última vez. Pode rodar quantas vezes quiser: o que já contou não conta de novo. */
function observa(A,K){
  for(const c of A.comb){
    const m=de(c);if(!m)continue;
    for(const x of A.comb){
      if(x.id===c.id||!conta(x))continue;
      const v=m.viu[x.id];if(!v){m.viu[x.id]=visto(x);continue}
      const [f,q]=visto(x),ganho=q&&!v[1]?m.rec.queda:f>v[0]&&!v[1]?m.rec.ferida*(f-v[0]):0;
      m.viu[x.id]=[Math.max(f,v[0]),q||v[1]];
      if(ganho&&!m.t&&K.vivo(c))soma(A,c,ganho,q?x.nome+' caiu':x.nome+' piorou de ferimento');
    }
    if(m.t>0){const k=!K.vivo(c)?'caiu':m.seg.corta.find(n=>K.temC(c,n));if(k)encerra(A,c,K,k==='caiu'?'o portador caiu':k)}
  }
}
function motivo(A,c,K){
  const m=de(c);if(!m)return 'Esse lutador não tem marca.';
  if(!m.seg.dura)return 'Essa marca não tem segunda etapa.';
  if(!K.vivo(c))return `${c.nome} está fora da luta.`;
  if(!m.estreia)return 'A estreia da segunda etapa está travada. Autorize antes.';
  if(m.t>0)return 'A segunda etapa já está ligada.';
  if(m.seg.porLuta&&m.usos>=m.seg.porLuta)return 'A segunda etapa já foi usada nesta luta.';
  if(m.h<m.seg.limiar)return `Falta ${m.rec.nome.toLowerCase()}: ${m.h} de ${m.seg.limiar}.`;
  const preso=m.seg.corta.find(n=>K.temC(c,n));if(preso)return `${c.nome} está ${preso}: não dá pra ligar agora.`;
  if(K.daVez(A)?.id!==c.id)return `Só no turno de ${c.nome}.`;
  if((c.seq||0)>=K.acoesDe(c))return `${c.nome} não tem ação sobrando neste turno.`;
  return '';
}
function ativa(A,c,K){
  const e=motivo(A,c,K);if(e)return e;const m=de(c);
  m.h=Math.max(0,m.h-m.seg.gasto);m.t=m.seg.dura;m.usos++;m.sem=0;c.seq=(c.seq||0)+1;
  K.log(A,m.vis.on&&(m.vis.txt2||m.vis.nome)?`印 ${c.nome}: ${m.vis.txt2||m.vis.nome}`:`印 Alguma coisa muda em ${c.nome}.`);
  segredo(A,`${m.seg.nome} ligada por ${m.t} turno(s), contando este. Gastou ${m.seg.gasto} e 1 ação.`);return '';
}
function encerra(A,c,K,por){
  const m=de(c);if(!m||!(m.t>0))return 'A segunda etapa não está ligada.';
  m.t=0;m.h=0;m.sem=0;
  K.log(A,`印 ${m.vis.on&&m.vis.nome?m.vis.nome+': ':''}${c.nome} volta ao normal.`);segredo(A,`${m.seg.nome} acabou (${por}). O recurso zera.`);
  if(m.seg.exausto&&K.vivo(c))K.poeCond(c,'Exausto',m.seg.exausto);
  return '';
}
/* começo do turno do dono: cobra o preço. Sem ter como pagar, desliga; o preço nunca derruba. */
function comeca(A,c,K,msgs){
  const m=de(c);if(!m||!(m.t>0))return;
  const v=Math.round(c.st.vidaMax*m.seg.vida/100),ck=m.seg.ck;
  if(v>=c.vida||ck>c.ck){encerra(A,c,K,v>=c.vida?'sem vida pra pagar':'sem chakra pra pagar');return}
  if(v)K.perdeVida(c,v);c.ck-=ck;
  if(v||ck)msgs.push(`${rotulo(c)}${v?' −'+v+' vida':''}${ck?' −'+ck+' chakra':''}`);
}
/* fim do turno do dono: gasta a duração, ou deixa o recurso esfriar */
function fim(A,c,K){
  const m=de(c);if(!m)return;
  if(m.t>0){m.t--;if(!m.t){m.t=1;encerra(A,c,K,'fim da duração')}}
  else if(m.h>0){
    m.sem=m.ganhou?0:m.sem+1;
    if(m.rec.expira&&m.sem>=m.rec.expira){m.h=0;m.sem=0;segredo(A,`${m.rec.nome} de ${c.nome} se apaga: ${m.rec.expira} turno(s) sem nada novo.`)}
  }
  m.ganhou=false;
}
return {de,etapa2,ligada,rotulo,lados,bonus,dano,aplica,tira,soma,observa,motivo,ativa,encerra,comeca,fim};
})();
