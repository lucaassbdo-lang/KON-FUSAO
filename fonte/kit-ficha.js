/* Classe e clã na ficha: faixa curta com o nome de cada habilidade. Tocou, abre a explicação embaixo. */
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
let kitAberto='';
const KIT_ORDEM=[['Passiva',['Passiva','Passivas']],['Ativa',['Ativa','Ativas']],['Hiden',['Hiden']],['Fraqueza',['Fraqueza','Fraquezas']],['Clã',['Sobre']]];
function kitFichaHTML(f,cl,c){
  const linha=(k,kj,rot,nome,frase,L,mais='')=>{const ab=L.findIndex((x,i)=>kitAberto===f.id+k+i);
    return `<div class="kfL kf-${k}"><i class="kfK" aria-hidden="true">${esc(kj)}</i><div class="kfT"><small>${rot}</small><b>${esc(nome)}</b>${frase?`<span>${esc(frase)}</span>`:''}${mais}</div>
      <div class="kfB">${KIT_ORDEM.map(([t,g])=>{const G=L.map((x,i)=>[x,i]).filter(([x])=>x[2]===t);return G.length?`<div class="kfG" data-t="${esc(t)}"><em>${G.length>1&&g[1]||g[0]}</em><span>${G.map(([x,i])=>`<button type="button" class="verSo" data-kf="${k}${i}" aria-expanded="${i===ab}" aria-controls="kfD-${k}">${esc(x[0])}</button>`).join('')}</span></div>`:''}).join('')}</div>
      <div class="kfD" id="kfD-${k}" aria-live="polite"${ab<0?' hidden':''}>${ab<0?'':`<p>${esc(L[ab][1])}</p>`}</div></div>`};
  const r=ramoDe(f);
  return `<section class="kitF" aria-label="Classe e clã">${linha('c',KIT_KJ[f.cls]||'忍','Classe',cl.n,cl.dado,kitClasse(cl))}${linha('l',(typeof CLA_KJ!=='undefined'&&CLA_KJ[f.cla])||'族','Clã',c.n,r?r.n:'',kitCla(f,c),!r&&c.ramos&&podeIni(f)?'<button type="button" class="bt mini" id="fCasa">Escolher casa do clã</button>':'')}</section>`;
}
function kitFichaBind(f){
  $$('.kitF [data-kf]').forEach(b=>b.onclick=()=>{const k=b.dataset.kf[0],i=+b.dataset.kf.slice(1),L=k==='c'?kitClasse(CLSF(f.cls)):kitCla(f,CLA(f.cla)),D=$('#kfD-'+k),abre=b.getAttribute('aria-expanded')!=='true';
    $$('.kitF .kf-'+k+' [data-kf]').forEach(o=>o.setAttribute('aria-expanded',o===b&&abre));kitAberto=abre?f.id+k+i:'';toca('aba');
    D.hidden=!abre;D.innerHTML=abre?`<p>${esc(L[i][1])}</p>`:''});
}
