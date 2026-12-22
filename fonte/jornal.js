/* ---------- JORNAL: A FOLHA (o "Arauto" da mesa ninja) ----------
   O mestre monta edições com matérias; os players leem. Fica na nuvem na chave "jornal"
   (só o aparelho do mestre grava). Rascunho não aparece pros players. */
var JOR_KEY='konfusao.jornal';
var JORNAL=(()=>{try{const v=JSON.parse(localStorage.getItem(JOR_KEY)||'null');if(v&&Array.isArray(v.edicoes))return v}catch(e){}return null})();
if(!JORNAL)JORNAL={edicoes:[{id:'ed1',num:1,data:new Date().toLocaleDateString('pt-BR'),pub:true,preco:5,materias:[
  {id:'m1',sec:'vila',dest:true,tit:'Nova turma de genin recebe as bandanas',sub:'Academia forma mais uma geração; times serão anunciados nesta semana.',txt:'A Academia Ninja de Konoha entregou as bandanas à turma deste ano. Os times de três, ou de dois em casos especiais, serão lidos na sala 3 pelo instrutor responsável.\n\nSegundo fontes da torre, alguns jounin ainda não confirmaram se aceitam alunos.',img:''},
  {id:'m2',sec:'fronteira',tit:'Caravana de Suna chega com atraso',sub:'',txt:'A caravana de mercadores do País do Vento chegou dois dias depois do previsto. Os guias falam em tempestades de areia fora de época.',img:''},
  {id:'m3',sec:'boato',tit:'Ichiraku promete ramen novo',sub:'',txt:'O dono do Ichiraku jura que o caldo novo sai antes do festival. Os clientes de sempre já reservaram lugar.',img:''},
  {id:'m4',sec:'classificado',tit:'Procura-se: gato Tora',sub:'',txt:'A esposa do senhor feudal oferece recompensa pela volta do gato Tora. Missão rank D na mesa de missões.',img:''}]}]};
const JOR_SEC={vila:['Vila','木'],fronteira:['Fronteiras','境'],missao:['Missões','任'],guerra:['Conflitos','戦'],boato:['Rumores','噂'],procurado:['Procurados','賞'],classificado:['Classificados','告']};
let jorEd=null;
const jorSaiu=e=>e.pub&&!(Number(e.sai)>Date.now());
const jorAgenda=e=>Number(e.sai)>Date.now()?new Date(Number(e.sai)).toLocaleString('pt-BR',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'}):'';
function jorPublicas(){return JORNAL.edicoes.filter(e=>ehMestre()||jorSaiu(e)).sort((a,b)=>b.num-a.num)}
function salvaJornal(){guarda(JOR_KEY,JORNAL)}
function rJornal(){
  const B=$('#jrCorpo'),M=ehMestre(),eds=jorPublicas();
  $('#jrAcoes').innerHTML=M?`<button class="bt pri" id="jrNova">+ Nova edição</button>`:'';
  if(M)$('#jrNova').onclick=()=>novaEdicao();
  if(!eds.length){B.innerHTML=`<div class="jrVazio"><b>報</b><p>${M?'Nenhuma edição ainda. Monte a primeira.':'A banca está vazia. O jornal sai quando o mestre publicar.'}</p></div>`;return}
  const ed=eds.find(e=>e.id===jorEd)||eds[0];jorEd=ed.id;
  const mats=ed.materias||[],dest=mats.find(m=>m.dest)||mats[0],resto=mats.filter(m=>m!==dest);
  const porSec={};for(const m of resto)(porSec[m.sec]||=[]).push(m);
  const mat=(m,grande)=>`<article class="jrMat${grande?' dest':''}" data-mat="${esc(m.id)}">${m.img?`<figure><img src="${esc(m.img)}" alt=""></figure>`:''}<h3>${esc(m.tit)}</h3>${m.sub?`<p class="jrSub">${esc(m.sub)}</p>`:''}<div class="jrTx">${esc(m.txt||'').split(/\n\n+/).map(p=>`<p>${p.replace(/\n/g,'<br>')}</p>`).join('')}</div>${M?`<button class="bt mini" data-edmat="${esc(m.id)}">Editar</button>`:''}</article>`;
  B.innerHTML=`<div class="jrBanca" role="tablist" aria-label="Edições">${eds.map(e=>`<button class="jrCapa${e.id===ed.id?' on':''}${jorSaiu(e)?'':' rasc'}" data-ed="${esc(e.id)}" role="tab" aria-selected="${e.id===ed.id}"><b>Nº ${e.num}</b><small>${esc(e.data)}</small>${!e.pub?'<em>rascunho</em>':jorAgenda(e)?`<em>sai ${esc(jorAgenda(e))}</em>`:''}</button>`).join('')}</div>
  <div class="jrPapel">
    <header class="jrCab"><div class="jrFaixa"><span>Edição nº ${ed.num}</span><span>${esc(ed.data)}</span><span>${Number(ed.preco)||5} ryō</span></div>
      <h2 class="jrNome"><i aria-hidden="true">報</i>A FOLHA<small>o jornal da Vila Oculta da Folha</small></h2>
      ${M?`<div class="jrMestre"><button class="bt mini" id="jrAdd">+ Matéria</button><button class="bt mini" id="jrEdEd">Edição</button><button class="bt mini${ed.pub?'':' pri'}" id="jrPub">${ed.pub?'Voltar a rascunho':'Publicar'}</button></div>`:''}</header>
    ${dest?`<section class="jrManchete">${mat(dest,true)}</section>`:'<p class="trv">Edição sem matérias.</p>'}
    <div class="jrColunas">${Object.entries(porSec).map(([k,L])=>`<section class="jrSec"><h4><i>${(JOR_SEC[k]||['','記'])[1]}</i>${esc((JOR_SEC[k]||[k])[0])}</h4>${L.map(m=>mat(m)).join('')}</section>`).join('')}</div>
    <footer class="jrPe">Impresso na gráfica da Torre · distribuído por clones · não aceitamos reclamações de jounin</footer>
  </div>`;
  $$('[data-ed]',B).forEach(b=>b.onclick=()=>{jorEd=b.dataset.ed;toca('aba');rJornal()});
  if(M){
    $('#jrAdd').onclick=()=>editaMateria(ed);
    $('#jrEdEd').onclick=()=>editaEdicao(ed);
    $('#jrPub').onclick=()=>{ed.pub=!ed.pub;if(ed.pub&&!ed.repDado&&typeof repGanha==='function'){const tx=semAcento(JSON.stringify(ed.materias||ed.mat||ed)).toLowerCase(),cit=fichas.filter(f=>f.dono&&f.nome&&f.nome.length>2&&new RegExp('\\b'+semAcento(f.nome).toLowerCase().replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'\\b').test(tx));cit.forEach(f=>repGanha(f,3,'Saiu no jornal (nº '+ed.num+')'));if(cit.length){ed.repDado=1;salvar()}}salvaJornal();toast(ed.pub?(jorAgenda(ed)?'Edição agendada: sai '+jorAgenda(ed)+'.':'Edição publicada: os players já leem.'):'Voltou a rascunho.');rJornal();rTituloExtra()};
    $$('[data-edmat]',B).forEach(b=>b.onclick=e=>{e.stopPropagation();editaMateria(ed,mats.find(m=>m.id===b.dataset.edmat))});
  }
}
function novaEdicao(){
  const num=JORNAL.edicoes.reduce((x,e)=>Math.max(x,e.num),0)+1;
  const e={id:'ed'+Date.now().toString(36),num,data:new Date().toLocaleDateString('pt-BR'),pub:false,preco:5,materias:[]};
  JORNAL.edicoes.push(e);jorEd=e.id;salvaJornal();rJornal();editaMateria(e);
}
function editaEdicao(e){
  const m=modal(`<h2 style="font:400 26px var(--disp);margin:0 0 8px">EDIÇÃO Nº ${e.num}</h2><div class="campos"><div class="campo"><label for="jeN">Número</label><input id="jeN" type="number" min="1" value="${e.num}"></div><div class="campo"><label for="jeD">Data no mundo</label><input id="jeD" value="${esc(e.data)}"></div><div class="campo"><label for="jeP">Preço (ryō)</label><input id="jeP" type="number" min="0" value="${Number(e.preco)||5}"></div><div class="campo"><label for="jeS">Sai em (opcional)</label><input id="jeS" type="datetime-local" value="${e.sai?new Date(Number(e.sai)-new Date().getTimezoneOffset()*6e4).toISOString().slice(0,16):''}"><small class="trv">Publicada com data: os players só leem quando chegar a hora.</small></div></div>
  <div style="display:flex;gap:8px;margin-top:10px;flex-wrap:wrap"><button class="bt pri" data-ok>Salvar</button><button class="bt red" id="jeDel">Apagar edição</button><button class="bt" data-fecha>Cancelar</button></div>`);
  $('[data-ok]',m).onclick=()=>{e.num=Math.max(1,+$('#jeN',m).value||e.num);e.data=$('#jeD',m).value.trim()||e.data;e.preco=Math.max(0,+$('#jeP',m).value||0);{const v=$('#jeS',m).value;if(v)e.sai=new Date(v).getTime();else delete e.sai}salvaJornal();m.remove();rJornal()};
  $('#jeDel',m).onclick=async()=>{if(!await kfConfirma('Apagar a edição inteira?'))return;JORNAL.edicoes=JORNAL.edicoes.filter(x=>x!==e);jorEd=null;salvaJornal();m.remove();rJornal();rTituloExtra()};
}
function editaMateria(e,M0){
  const n=M0||{id:'m'+Date.now().toString(36),sec:'vila',tit:'',sub:'',txt:'',img:'',dest:!(e.materias||[]).length};let img=n.img;
  const m=modal(`<h2 style="font:400 26px var(--disp);margin:0 0 8px">${M0?'EDITAR':'NOVA'} MATÉRIA</h2>
  <div class="campos"><div class="campo"><label for="jmS">Seção</label><select id="jmS">${Object.entries(JOR_SEC).map(([k,v])=>`<option value="${k}"${k===n.sec?' selected':''}>${v[0]}</option>`).join('')}</select></div>
  <label class="campo" style="display:flex;gap:8px;align-items:center;min-height:44px"><input type="checkbox" id="jmD"${n.dest?' checked':''}> Manchete da edição</label></div>
  ${M0?'':`<details class="jmPronta"><summary>Usar matéria pronta do arco</summary><div class="campo"><label for="jmP">Matéria</label><select id="jmP"><option value="">Escolha</option>${MISSOES_ARCO.filter(x=>x.noticia).map(x=>`<option value="${x.id}">${esc(x.nome)}</option>`).join('')}</select></div>
    <div class="campo"><label>Quem aparece na matéria</label><div class="axPart">${fichas.filter(f=>!f.morto&&!f.teste).map(f=>`<label><input type="checkbox" data-jmq="${esc(f.id)}"> ${esc(f.nome)}</label>`).join('')}</div></div>
    <button type="button" class="bt mini" id="jmUsa">Preencher</button></details>`}
  <div class="campo"><label for="jmT">Título</label><input id="jmT" value="${esc(n.tit)}"></div>
  <div class="campo"><label for="jmU">Linha fina (opcional)</label><input id="jmU" value="${esc(n.sub)}"></div>
  <div class="campo"><label for="jmX">Texto</label><textarea id="jmX" style="min-height:180px">${esc(n.txt)}</textarea><small class="trv">Linha em branco separa parágrafos.</small></div>
  ${campoImg('jmI',img)}
  <div style="display:flex;gap:8px;margin-top:10px;flex-wrap:wrap"><button class="bt pri" data-ok>Salvar</button>${M0?'<button class="bt red" id="jmDel">Apagar</button>':''}<button class="bt" data-fecha>Cancelar</button></div>`);
  ligaImg(m,'jmI',u=>img=u);
  {const u=$('#jmUsa',m);if(u)u.onclick=()=>{const x=MISSOES_ARCO.find(y=>y.id===$('#jmP',m).value);if(!x)return toast('Escolha a matéria.');
    const nomes=$$('[data-jmq]',m).filter(c=>c.checked).map(c=>fichas.find(f=>f.id===c.dataset.jmq)?.nome).filter(Boolean),lista=nomes.length>1?nomes.slice(0,-1).join(', ')+' e '+nomes.at(-1):nomes[0]||'os genin da vila';
    const sub=t=>String(t||'').replaceAll('{quem}',lista).replaceAll('{vila}','Konoha').replaceAll('{data}',new Date().toLocaleDateString('pt-BR'));
    $('#jmS',m).value=x.noticia.sec||'vila';$('#jmT',m).value=sub(x.noticia.tit);$('#jmU',m).value=sub(x.noticia.sub);$('#jmX',m).value=sub(x.noticia.txt);toast('Preenchido. Ajuste o que quiser e ponha uma imagem.')}}
  $('#jmT',m).focus();
  $('[data-ok]',m).onclick=()=>{n.sec=$('#jmS',m).value;n.tit=$('#jmT',m).value.trim()||'Sem título';n.sub=$('#jmU',m).value.trim();n.txt=$('#jmX',m).value;n.img=img;n.dest=$('#jmD',m).checked;
    e.materias||=[];if(n.dest)e.materias.forEach(x=>{if(x!==n)x.dest=false});if(!M0)e.materias.push(n);salvaJornal();m.remove();sfx('ok');rJornal();rTituloExtra()};
  const d=$('#jmDel',m);if(d)d.onclick=()=>{e.materias=e.materias.filter(x=>x!==M0);salvaJornal();m.remove();rJornal();rTituloExtra()};
}
