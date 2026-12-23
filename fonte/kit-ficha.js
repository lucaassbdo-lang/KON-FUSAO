/* Classe e clã na ficha: duas metades penduradas no quadro de atributos, uma linha por habilidade. Tocou, a explicação abre embaixo da linha. */
const KIT_ATIVA=new Set(['Estilo da Lâmina','Aparar','Folha Rodopiante','Postura','Plano','Leitura de Combate','Palma Mística','Bisturi de Chakra','Oculto','Fios de Chakra','Escudo de Madeira',
  'Sharingan','Byakugan','Ketsuryūgan','Gênio Tático','Reserva Calórica','Escudo da Casa']);
const KIT_KJ={ken:'剣',tai:'体',nin:'忍',gen:'幻',shi:'盾',chi:'知',iya:'癒',bar:'均',kag:'影',kug:'傀'};
/* "Ímpeto: ... Ritmo do Corpo: ..." vira duas habilidades. Só separa nome com duas palavras ou mais. */
function kitPartes(n,t,tipo){
  const out=[],re=/(^|[.!?] )(\p{Lu}[\p{L}]+(?: (?:de|do|da|dos|das|sem|pra|\p{Lu}[\p{L}]*))+): /gu;let m,de=0,nome=n;t=String(t||'');
  while((m=re.exec(t))){const ate=m.index+(m[1]?1:0);if(ate>de)out.push([nome,t.slice(de,ate).trim(),tipo]);nome=m[2];de=re.lastIndex}
  out.push([nome,t.slice(de).trim(),tipo]);return out.filter(x=>x[1]);
}
const kitTipo=x=>[x[0],x[1],x[2]==='hab'?(KIT_ATIVA.has(x[0])?'Ativa':'Passiva'):x[2]];
function kitClasse(cl){
  if(!cl?.as)return [];
  return [...kitPartes(cl.as[0],cl.as[1],'hab'),...kitPartes(cl.hb[0],cl.hb[1],'hab'),...kitPartes(cl.fr[0],cl.fr[1],'Fraqueza')].map(kitTipo);
}
function kitCla(f,c){
  const v=claVisto(c),L=(v.p||[]).flatMap(p=>kitPartes(p[0],p[1],'hab')),r=ramoDe(f)&&(v.ramos||[]).find(x=>x.id===f.ramo);
  if(r)L.push(...r.p.map(p=>[p[0],p[1],'hab']));
  if(v.h){const m=/^([^:.]{3,28}): (.+)$/s.exec(v.h);L.push(m?[m[1],m[2],'Hiden']:['Técnica do clã',v.h,'Hiden'])}
  if(v.w)L.push(['Peso do clã',v.w,'Clã']);
  if(c.t)L.push(['História',c.t,'Clã']);
  return L.map(kitTipo);
}
let kitAberto=new Set();
const KIT_TIPO={Passiva:'常',Ativa:'発',Hiden:'秘',Fraqueza:'弱','Clã':'重'},KIT_ORDEM=Object.keys(KIT_TIPO);
const KIT_GRAU=[['初','Iniciante'],['中','Intermediário'],['上','Avançado']];
/* A lista na ordem em que aparece. as = faz parte da assinatura, então segue a maestria da ficha. */
function kitLista(k,f,cl,c){
  const nAs=k==='c'&&cl?.as?kitPartes(cl.as[0],cl.as[1],'hab').length:0;
  return (k==='c'?kitClasse(cl):kitCla(f,c)).map((x,i)=>({n:x[0],t:x[1],tipo:x[2],kj:x[0]==='História'?'史':KIT_TIPO[x[2]]||'技',as:i<nAs}))
    .sort((a,b)=>KIT_ORDEM.indexOf(a.tipo)-KIT_ORDEM.indexOf(b.tipo));
}
/* nome curto seguido de dois-pontos ("Muralha: ...") sai em negrito */
const kitProsa=t=>esc(t).replace(/(^|[.!?] )(\p{Lu}[\p{L}-]+:)(?= )/gu,'$1<b>$2</b>');
/* Texto da habilidade. Na assinatura, o que muda com a maestria vira três degraus e o da ficha fica marcado. */
function kitTexto(x,nv){
  const cap=t=>t.charAt(0).toUpperCase()+t.slice(1);x={...x,t:cap(x.t)};
  const agora=i=>i===nv?' class="on" aria-current="true"':'',grau=i=>`<small><i aria-hidden="true">${KIT_GRAU[i][0]}</i>${KIT_GRAU[i][1]}</small>`,leg=`<p class="kfLeg">Sua maestria: <b>${KIT_GRAU[nv][1]}</b></p>`;
  let m=x.as&&/^(.*?)Iniciante: (.+?) Intermediário: (.+?) Avançado: (.+)$/s.exec(x.t);
  if(m)return `${m[1]?`<p>${kitProsa(m[1])}</p>`:''}${leg}<ol class="kfGr txt">${m.slice(2,5).map((t,i)=>`<li${agora(i)}>${grau(i)}<span>${kitProsa(cap(t))}</span></li>`).join('')}</ol>`;
  m=x.as&&/([+−-]?\d+%?)( \/ |, )([+−-]?\d+%?)( \/ | ou )([+−-]?\d+%?)/.exec(x.t);
  if(!m)return `<p>${kitProsa(x.t)}</p>`;
  const V=[m[1],m[3],m[5]],num=i=>i===nv?`<mark>${esc(V[i])}</mark>`:esc(V[i]);
  return `<p>${kitProsa(x.t.slice(0,m.index))}${num(0)}${m[2]}${num(1)}${m[4]}${num(2)}${kitProsa(x.t.slice(m.index+m[0].length))}</p>${leg}<ol class="kfGr">${V.map((v,i)=>`<li${agora(i)}>${grau(i)}<strong>${esc(v)}</strong></li>`).join('')}</ol>`;
}
/* o letreiro não tem vogal com mácron: a letra vai lisa e o traço é desenhado em cima */
const kitLetreiro=n=>[...String(n)].map(c=>{const d=c.normalize('NFD');return d[1]==='\u0304'?`<span class="kfMc">${esc(d[0])}</span>`:esc(c)}).join('');
function kitFichaHTML(f,cl,c){
  const nv=Math.max(0,Math.min(2,+f.assin||0)),r=ramoDe(f);
  const metade=(k,kj,rot,nome,lema,bonus,extra='')=>{
    const L=kitLista(k,f,cl,c),ab=i=>kitAberto.has(f.id+k+i);
    const bt=(x,i)=>`<button type="button" class="verSo" data-kf="${k}${i}" data-t="${esc(x.tipo)}" aria-expanded="${ab(i)}" aria-controls="kfD-${k}${i}"><i aria-hidden="true">${x.kj}</i><b>${esc(x.n)}</b>${x.tipo==='Clã'?'':`<small>${esc(x.tipo)}</small>`}</button>`;
    const pn=(x,i,nome)=>`<div class="kfD" id="kfD-${k}${i}"${ab(i)?'':' hidden'}><div>${nome?`<h4>${esc(x.n)}</h4>`:''}${kitTexto(x,nv)}</div></div>`;
    /* peso e história do clã dividem a última linha */
    const I=L.map((x,i)=>[x,i]),sobre=I.filter(([x])=>x.tipo==='Clã'),lin=I.filter(([x])=>x.tipo!=='Clã').map(p=>[p]);if(sobre.length)lin.push(sobre);
    const n=/^([+−]\d+) (.+)$/s.exec(bonus),igual=n&&n[2].split(n[1]+' ');
    /* "+1 Taijutsu, +1 Chakra" vira +1 grande e "Taijutsu e Chakra"; com valores diferentes, a frase fica inteira */
    const num=n&&(k==='c'||!/[+−]\d/.test(igual.join(''))),frase=num?(k==='c'?n[2]:igual.map(x=>x.replace(/, $/,'')).join(' e ')):bonus;
    return `<div class="kfM kf-${k}"><header><i class="kfK" aria-hidden="true">${esc(kj)}</i><div><h3 aria-label="${esc(nome)}">${kitLetreiro(nome)}</h3><small>${rot}</small>${lema?`<p>${esc(lema)}</p>`:''}</div></header>
      <div><p class="kfBn">${num?`<b>${esc(n[1])}</b>`:`<b class="kj" aria-hidden="true">${k==='c'?'賽':'血'}</b>`}<span>${esc(frase)}</span></p>
      <ul>${extra}${lin.map(P=>`<li${P.length>1?' class="par"':''}>${P.map(([x,i])=>bt(x,i)).join('')}${P.map(([x,i])=>pn(x,i,P.length>1)).join('')}</li>`).join('')}</ul></div></div>`};
  return `<section class="kitF" aria-label="Classe e clã">${metade('c',KIT_KJ[f.cls]||'忍','Classe',cl.n,cl.f,cl.dado)}${metade('l',(typeof CLA_KJ!=='undefined'&&CLA_KJ[f.cla])||'族','Clã',c.n,r?r.n:c.id==='semcla'?'':c.u?'Clã único, só um player':'Clã comum',fxTxt(c),
    !r&&c.ramos&&podeIni(f)?'<li><button type="button" class="kfCasa" id="fCasa"><i aria-hidden="true">家</i><b>Escolher casa do clã</b><small>Pendente</small></button></li>':'')}</section>`;
}
function kitFichaBind(f){
  $$('.kitF [data-kf]').forEach(b=>b.onclick=()=>{
    const D=$('#kfD-'+b.dataset.kf),abre=D.hidden,id=f.id+b.dataset.kf;
    b.setAttribute('aria-expanded',abre);D.hidden=!abre;D.classList.toggle('abre',abre);kitAberto[abre?'add':'delete'](id);toca('aba')});
}
