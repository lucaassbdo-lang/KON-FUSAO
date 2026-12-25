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
const JOR_SEC={vila:['Vila','木'],fronteira:['Fronteiras','境'],missao:['Missões','任'],guerra:['Conflitos','戦'],opiniao:['Opinião','論'],boato:['Boatos','噂'],procurado:['Procurados','賞'],tempo:['Tempo','天'],carta:['Cartas','便'],classificado:['Classificados','告']};
let jorEd=null,jorPrevia=null; /* jorPrevia: id da edição que o mestre está vendo como player */
const jorSaiu=e=>e.pub&&!(Number(e.sai)>Date.now());
const jorAgenda=e=>Number(e.sai)>Date.now()?new Date(Number(e.sai)).toLocaleString('pt-BR',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'}):'';
function jorPublicas(){return JORNAL.edicoes.filter(e=>ehMestre()||jorSaiu(e)).sort((a,b)=>b.num-a.num)}
function salvaJornal(){guarda(JOR_KEY,JORNAL)}
function novaEdicao(){
  const num=JORNAL.edicoes.reduce((x,e)=>Math.max(x,e.num),0)+1;
  const e={id:'ed'+Date.now().toString(36),num,data:new Date().toLocaleDateString('pt-BR'),pub:false,preco:5,materias:[]};
  JORNAL.edicoes.push(e);jorEd=e.id;salvaJornal();rJornal();editaMateria(e);
}
function editaEdicao(e){
  const m=modal(`<h2 style="font:400 26px var(--disp);margin:0 0 8px">EDIÇÃO Nº ${e.num}</h2><div class="campos"><div class="campo"><label for="jeN">Número</label><input id="jeN" type="number" min="1" value="${e.num}"></div><div class="campo"><label for="jeD">Data no mundo</label><input id="jeD" value="${esc(e.data)}"></div><div class="campo"><label for="jeP">Preço (ryō)</label><input id="jeP" type="number" min="0" value="${Number(e.preco)||5}"></div><div class="campo"><label for="jeS">Sai em (opcional)</label><input id="jeS" type="datetime-local" value="${e.sai?new Date(Number(e.sai)-new Date().getTimezoneOffset()*6e4).toISOString().slice(0,16):''}"><small class="trv">Publicada com data: os players só leem quando chegar a hora.</small></div></div>
  <div style="display:flex;gap:8px;margin-top:10px;flex-wrap:wrap"><button class="bt pri" data-ok>Salvar</button><button class="bt red" id="jeDel">Apagar edição</button><button class="bt" data-fecha>Cancelar</button></div>`);
  $('[data-ok]',m).onclick=()=>{e.num=Math.max(1,+$('#jeN',m).value||e.num);e.data=$('#jeD',m).value.trim()||e.data;e.preco=Math.max(0,+$('#jeP',m).value||0);{const v=$('#jeS',m).value;if(v)e.sai=new Date(v).getTime();else delete e.sai}salvaJornal();m.remove();rJornal()};
  $('#jeDel',m).onclick=async()=>{if(!await kfConfirma('Apagar a edição inteira?'))return;JORNAL.edicoes=JORNAL.edicoes.filter(x=>x!==e);jorEd=null;salvaJornal();m.remove();rJornal();rTituloExtra();desfaz7('Edição nº '+e.num+' apagada',()=>{JORNAL.edicoes.push(e);jorEd=e.id;salvaJornal();if(atual==='jornal')rJornal()})};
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
  <div class="campo"><label for="jmA">Assina a matéria (opcional)</label><input id="jmA" value="${esc(n.autor||'')}" placeholder="Nome do repórter ou do leitor"></div>
  ${campoImg('jmI',img).replace('<label>Capa</label>','<label>Imagem</label>').replace('Sem capa','Sem imagem')}
  ${aparNoJornal()}
  <details class="jgGal" id="jmG"><summary>Imagens da campanha</summary><div class="jgCorpo"></div></details>
  <div class="campo"><label for="jmL">Legenda</label><input id="jmL" value="${esc(n.leg||'')}"><small class="trv">Aparece embaixo da imagem.</small></div>
  <div style="display:flex;gap:8px;margin-top:10px;flex-wrap:wrap"><button class="bt pri" data-ok>Salvar</button>${M0?'<button class="bt red" id="jmDel">Apagar</button>':''}<button class="bt" data-fecha>Cancelar</button></div>`);
  ligaImg(m,'jmI',u=>{img=u;jorMarca(m,u)});
  $('#jmG',m).addEventListener('toggle',()=>{const c=$('.jgCorpo',m);if(!c.innerHTML)c.innerHTML=jorGaleria();jorMarca(m,img)});
  $('#jmG',m).onclick=ev=>{const b=ev.target.closest('[data-jg]');if(!b)return;img=b.dataset.jg;$('#jmIP',m).style.backgroundImage=`url('${img}')`;const L=$('#jmL',m);if(!L.value.trim())L.value=b.dataset.n;jorMarca(m,img);sfx('aba')};
  {const s=$('#jmR',m);if(s)s.onchange=()=>{const u=aparImg(aparAcha(s.value),'jornal');if(u){img=u;$('#jmIP',m).style.backgroundImage=`url('${u}')`;jorMarca(m,u)}}}
  {const u=$('#jmUsa',m);if(u)u.onclick=()=>{const x=MISSOES_ARCO.find(y=>y.id===$('#jmP',m).value);if(!x)return toast('Escolha a matéria.');
    const nomes=$$('[data-jmq]',m).filter(c=>c.checked).map(c=>fichas.find(f=>f.id===c.dataset.jmq)?.nome).filter(Boolean),lista=nomes.length>1?nomes.slice(0,-1).join(', ')+' e '+nomes.at(-1):nomes[0]||'os genin da vila';
    const sub=t=>String(t||'').replaceAll('{quem}',lista).replaceAll('{vila}','Konoha').replaceAll('{data}',new Date().toLocaleDateString('pt-BR'));
    $('#jmS',m).value=x.noticia.sec||'vila';$('#jmT',m).value=sub(x.noticia.tit);$('#jmU',m).value=sub(x.noticia.sub);$('#jmX',m).value=sub(x.noticia.txt);toast('Preenchido. Ajuste o que quiser e ponha uma imagem.')}}
  $('#jmT',m).focus();
  $('[data-ok]',m).onclick=()=>{n.sec=$('#jmS',m).value;n.tit=$('#jmT',m).value.trim()||'Sem título';n.sub=$('#jmU',m).value.trim();n.txt=$('#jmX',m).value;n.img=img;n.leg=$('#jmL',m).value.trim();n.autor=$('#jmA',m).value.trim();n.dest=$('#jmD',m).checked;
    e.materias||=[];if(n.dest)e.materias.forEach(x=>{if(x!==n)x.dest=false});if(!M0)e.materias.push(n);salvaJornal();m.remove();sfx('ok');rJornal();rTituloExtra()};
  const d=$('#jmDel',m);if(d)d.onclick=()=>{const i=e.materias.indexOf(M0);e.materias=e.materias.filter(x=>x!==M0);salvaJornal();m.remove();rJornal();rTituloExtra();desfaz7('Matéria apagada',()=>{const d=JORNAL.edicoes.find(x=>x.id===e.id);if(!d)return;d.materias.splice(Math.max(0,i),0,M0);salvaJornal();if(atual==='jornal')rJornal()})};
}
/* ---------- galeria "Imagens da campanha": só carrega quando o mestre abre ---------- */
function jorGaleria(){
  const nomes={};if(typeof BANCO_CANON!=='undefined')for(const f of Object.values(BANCO_CANON))nomes[f.id]=f.nome;
  return jorFotos(typeof RETRATOS!=='undefined'?RETRATOS:{},nomes).map(([t,L])=>`<h3>${esc(t)}</h3><div class="jgLista">${L.map(([u,n])=>`<button type="button" data-jg="${esc(u)}" data-n="${esc(n)}" aria-pressed="false"><img src="${esc(u)}" alt="" loading="lazy" decoding="async"><span>${esc(n)}</span></button>`).join('')}</div>`).join('');
}
const jorMarca=(m,u)=>$$('[data-jg]',m).forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.jg===u)));
