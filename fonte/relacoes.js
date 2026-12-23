/* Relações: quadro livre. Pessoas, notas, imagens e grupos em qualquer lugar, ligados por linhas com texto.
   Na ficha: f.rel (cartas, o formato antigo continua valendo), f.relL (linhas), f.relT (tipos criados), f.relCfg (fundo e rótulos), f.relEu (lugar da própria ficha). */
const REL_T=[['amigo','Amigo','#5fae6b'],['rival','Rival','#e0a73a'],['sensei','Sensei','#3aa6c9'],['aluno','Aluno','#8fd1c3'],['familia','Família','#c58966'],['interesse','Interesse','#fd7299'],['inimigo','Inimigo','#e0303c']];
const REL_CORES=['#5fae6b','#e0a73a','#3aa6c9','#8fd1c3','#c58966','#fd7299','#e0303c','#8b6fd1','#f2ead6','#3a3530'];
const REL_FUNDOS=[['papel','Papel'],['cortica','Cortiça'],['pontos','Pontilhado'],['noite','Noite']];
const REL_MAX=80,REL_LIN=160;
/* a ficha de um player abre na tela dos outros: número é número, cor é cor */
const relAf=v=>Math.max(-100,Math.min(100,Math.round(Number(v)||0)));
const relNum=(v,p=0)=>{v=Number(v);return Number.isFinite(v)?Math.max(-6000,Math.min(6000,v)):p};
const relCor=(v,p='')=>/^#[0-9a-f]{6}$/i.test(v)?v:p;
const relTipos=f=>[...REL_T,...(Array.isArray(f.relT)?f.relT:[]).filter(t=>t&&t.id).map(t=>[String(t.id),String(t.n||'Tipo').slice(0,24),relCor(t.c,'#8b6fd1')])];
const relT=(f,k)=>{const T=relTipos(f);return T.find(t=>t[0]===k)||T[0]};
const relQuem=n=>n.fichaId?fichas.find(x=>x.id===n.fichaId):null;
const relArq=n=>n.arqId?ARQ.itens.find(x=>x.id===n.arqId):null;
const REL_TAM={p:.8,m:1,g:1.35};
function relLe(f){
  const base=(Array.isArray(f.rel)?f.rel:[]).filter(x=>x&&typeof x==='object'),P=base.filter(x=>!x.k||x.k==='pessoa').length;let pi=0;
  const nos=base.map((r,i)=>{const k=['nota','img','grupo'].includes(r.k)?r.k:'pessoa',o=relQuem(r),a=relArq(r),t=relT(f,r.tipo);
    const an=-Math.PI/2+(k==='pessoa'?pi++:i)*2*Math.PI/Math.max(1,k==='pessoa'?P:base.length),ra=P>8&&i%2?330:215;
    return {i,id:String(r.id||'r'+i),k,x:relNum(r.x,Math.round(Math.cos(an)*ra*1.25)),y:relNum(r.y,Math.round(Math.sin(an)*ra)),w:Math.max(80,Math.min(1600,relNum(r.w,k==='grupo'?360:200))),h:Math.max(60,Math.min(1600,relNum(r.h,240))),
      nome:String(o?.nome||r.nome||a?.nome||'').slice(0,60),img:imgOk(r.img)||imgOk(o?.ret)||imgOk(a?.img||a?.ficha?.ret),nota:String(r.nota||'').slice(0,1200),tipo:t,af:relAf(r.af),cor:relCor(r.cor,k==='pessoa'?t[2]:k==='nota'?'#f4dc8b':'#c58966'),corP:relCor(r.cor),tam:REL_TAM[r.tam]?r.tam:'m',forma:r.forma==='quadro'?'quadro':'redonda',solta:!!r.solta,fichaId:o?r.fichaId:'',arqId:r.arqId||''}});
  const ids=new Set(['eu',...nos.map(n=>n.id)]);
  const lin=(Array.isArray(f.relL)?f.relL:[]).filter(l=>l&&ids.has(l.a)&&ids.has(l.b)&&l.a!==l.b).map(l=>({id:String(l.id),a:l.a,b:l.b,rot:String(l.rot||'').slice(0,60),cor:relCor(l.cor,'#7a6a58'),est:['tracejada','grossa'].includes(l.est)?l.est:'cheia',seta:['ida','dois'].includes(l.seta)?l.seta:''}));
  const c=f.relCfg||{};
  return {nos,lin,eu:{id:'eu',k:'eu',x:relNum(f.relEu?.x),y:relNum(f.relEu?.y),nome:String(f.nome||'?'),img:imgOk(f.ret),cor:'var(--selo)',tam:'g'},cfg:{fundo:REL_FUNDOS.some(x=>x[0]===c.fundo)?c.fundo:'papel',rot:c.rot!==0}};
}
function relacoesHTML(f){
  const pode=podeIni(f),n=(f.rel||[]).length;
  return `<section class="bloco rlSec"><div class="glTopo"><div><small>RELAÇÕES</small><h2>Quem importa pra ${esc(f.nome)}</h2></div><button type="button" class="bt${pode?' pri':''} verSo" id="rqAbre">${pode?'Abrir quadro':'Ver quadro'}</button></div>
    ${n||pode?'<div id="rqAqui"></div>':vazioHTML('縁','Nenhuma relação anotada','')}${n?`<details class="rqLista"><summary class="verSo">Ver em lista</summary><ul class="rlLista">${relListaHTML(f)}</ul></details>`:''}</section>`;
}
function relListaHTML(f){
  return relLe(f).nos.filter(n=>n.k==='pessoa').map(r=>`<li style="--rc:${r.cor}"><span class="rlTipo">${esc(r.tipo[1])}</span><b>${r.fichaId?`<button type="button" class="rlLink verSo" data-rlf="${esc(r.fichaId)}">${esc(r.nome)}</button>`:esc(r.nome)}</b>
    <span class="rlAf" title="Afinidade ${r.af}"><i style="--v:${Math.abs(r.af)}%" class="${r.af<0?'neg':''}"></i></span><small>${r.af>0?'+':''}${r.af}</small>${r.nota?`<p>${esc(r.nota)}</p>`:''}</li>`).join('');
}
function relacoesBind(f,re){
  const H=$('#rqAqui');if(H)relQuadro(H,f.id,{pode:podeIni(f),abre:()=>relCheio(f,re),mudou:()=>{const u=$('.rqLista ul');if(u)u.innerHTML=relListaHTML(fichas.find(x=>x.id===f.id)||f)}});
  const a=$('#rqAbre');if(a)a.onclick=()=>relCheio(f,re);
  const l=$('.rqLista');if(l)l.onclick=e=>{const b=e.target.closest('[data-rlf]');if(b)abreNinja(b.dataset.rlf)};
}
function relCheio(f,re){
  $('#rqCheio')?.remove();const el=document.createElement('div');el.id='rqCheio';el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.setAttribute('aria-label','Quadro de relações');
  el.innerHTML=`<header><b>${esc(f.nome)}</b><span>Quadro de relações</span><button type="button" class="bt" data-sai>Fechar</button></header><div class="rqCorpo"></div>`;document.body.append(el);
  const sai=()=>{el.remove();document.removeEventListener('keydown',tecla);removeEventListener('hashchange',sai);if(atual==='ficha'&&fAtual===f.id)rFicha();$('#rqAbre')?.focus({preventScroll:true})};
  const tecla=e=>{if(e.key==='Escape'&&!$('.modal')&&!$('.veImg')&&!e.defaultPrevented)sai()};
  document.addEventListener('keydown',tecla);addEventListener('hashchange',sai);$('[data-sai]',el).onclick=sai;
  relQuadro($('.rqCorpo',el),f.id,{pode:podeIni(f),cheio:true,mudou(){},ficha:id=>{sai();abreNinja(id)}});
}

/* ---------- o quadro ---------- */
const REL_VISTA={};
function relQuadro(H,fid,op){
  const F=()=>fichas.find(x=>x.id===fid),pode=op.pode;for(const k of ['rel','relL','relT']){const f=F();if(Array.isArray(f[k])&&f[k].some(x=>!x||typeof x!=='object'))f[k]=f[k].filter(x=>x&&typeof x==='object')}let D=relLe(F()),sel=null,liga=null,V=null,volta=null;
  H.innerHTML=`<div class="rq${op.cheio?' cheio':''}" data-fundo="${D.cfg.fundo}" tabindex="0" role="application" aria-label="Quadro de relações de ${esc(F().nome)}"><div class="rqM"><svg class="rqS" aria-hidden="true"></svg><div class="rqN"></div></div>
    ${pode?`<div class="rqB" role="toolbar" aria-label="Pôr no quadro"><button type="button" data-q="pessoa"><i>人</i>Pessoa</button><button type="button" data-q="nota"><i>記</i>Nota</button><button type="button" data-q="img"><i>絵</i>Imagem</button><button type="button" data-q="grupo"><i>組</i>Grupo</button><button type="button" data-q="arruma"><i>整</i>Arrumar</button><button type="button" data-q="cfg"><i>設</i>Quadro</button></div>`:''}
    <div class="rqZ"><button type="button" class="verSo" data-q="mais" aria-label="Aproximar">+</button><button type="button" class="verSo" data-q="menos" aria-label="Afastar">−</button><button type="button" class="verSo" data-q="tudo" aria-label="Ver tudo">全</button></div>
    <div class="rqP" hidden></div><p class="rqAviso" role="status" hidden></p></div>`;
  const Q=$('.rq',H),M=$('.rqM',H),S=$('.rqS',H),N=$('.rqN',H),P=$('.rqP',H),A=$('.rqAviso',H),ch=fid+(op.cheio?'+':'');
  const acha=id=>id==='eu'?D.eu:D.nos.find(n=>n.id===id),raw=id=>{const f=F();return (f.rel||[]).find((r,i)=>String(r.id||'r'+i)===id)};
  const avisa=t=>{A.hidden=!t;A.textContent=t||''};
  /* antes da primeira mudança, a relação antiga ganha nome e lugar fixos */
  const fixa=()=>{const f=F();f.rel=Array.isArray(f.rel)?f.rel:[];const L=relLe(f).nos;L.forEach(n=>{const r=f.rel.filter(x=>x&&typeof x==='object')[n.i];if(!r.id)r.id=n.id==='r'+n.i?'a'+n.i+Math.random().toString(36).slice(2,6):n.id;if(r.x==null){r.x=n.x;r.y=n.y}});return f};
  const guarda=()=>{const f=F();if(!f)return;f.em=Date.now();salvar();op.mudou()};
  const muda=(fn,q)=>{const antes=JSON.stringify([F().rel||[],F().relL||[],F().relEu||null]);const velhos=(F().rel||[]).map((r,i)=>String(r.id||'r'+i)),f=fixa();
    const novo=id=>{const i=velhos.indexOf(id);return i<0?id:f.rel[i]?.id||id};if(sel)sel={...sel,id:sel.t==='n'?novo(sel.id):sel.id};
    fn(f,novo);if(q)volta=antes;guarda();D=relLe(F());pinta()};
  const desfaz=()=>{if(!volta)return;const [a,b,c]=JSON.parse(volta),f=F();f.rel=a;f.relL=b;if(c)f.relEu=c;volta=null;sel=null;guarda();D=relLe(f);pinta()};
  const nid=p=>p+Date.now().toString(36)+Math.random().toString(36).slice(2,5);

  /* vista */
  const poeV=()=>{M.style.transform=`translate(${V.x}px,${V.y}px) scale(${V.z})`;Q.style.setProperty('--z',V.z);Q.style.setProperty('--gx',V.x+'px');Q.style.setProperty('--gy',V.y+'px');REL_VISTA[ch]=V};
  const tudo=()=>{const L=[D.eu,...D.nos],w=Q.clientWidth||600,h=Q.clientHeight||400,b=[1e9,1e9,-1e9,-1e9];
    for(const n of L){const e=N.querySelector(`[data-n="${CSS.escape(n.id)}"]`),a=(e?.offsetWidth||100)/2+14,c=(e?.offsetHeight||100)/2+14;b[0]=Math.min(b[0],n.x-a);b[1]=Math.min(b[1],n.y-c);b[2]=Math.max(b[2],n.x+a);b[3]=Math.max(b[3],n.y+c)}
    const topo=$('.rqB',Q)?.offsetHeight?64:12,z=Math.max(.2,Math.min(1.15,(w-24)/(b[2]-b[0]),(h-topo-16)/(b[3]-b[1])));V={z,x:w/2-(b[0]+b[2])/2*z,y:topo+(h-topo-8)/2-(b[1]+b[3])/2*z};poeV()};
  const zoom=(k,px=Q.clientWidth/2,py=Q.clientHeight/2)=>{const z=Math.max(.2,Math.min(2.5,V.z*k));V={z,x:px-(px-V.x)*z/V.z,y:py-(py-V.y)*z/V.z};poeV()};
  const mundo=e=>{const r=Q.getBoundingClientRect();return {x:(e.clientX-r.left-V.x)/V.z,y:(e.clientY-r.top-V.y)/V.z}};
  const meio=()=>({x:Math.round((Q.clientWidth/2-V.x)/V.z),y:Math.round((Q.clientHeight/2-V.y)/V.z)});
  /* lugar vago perto do meio da tela, sem nascer em cima de outra carta */
  const livre=(w=130,h=130)=>{const c=meio(),bate=p=>[D.eu,...D.nos].some(n=>{const nw=n.k==='nota'?190:n.k==='pessoa'||n.k==='eu'?110:n.w,nh=n.k==='grupo'?n.h:n.k==='nota'?130:n.k==='img'?n.w*.8:120;return Math.abs(n.x-p.x)<(nw+w)/2+16&&Math.abs(n.y-p.y)<(nh+h)/2+16});
    for(let k=0;k<160;k++){const a=k*2.4,r=k*11,p={x:Math.round(c.x+Math.cos(a)*r*1.3),y:Math.round(c.y+Math.sin(a)*r)};if(!bate(p))return p}return c};

  /* desenho */
  const noHTML=n=>{const on=sel?.t==='n'&&sel.id===n.id?' on':'',base=`data-n="${esc(n.id)}" style="--c:${n.cor};--t:${REL_TAM[n.tam]||1};transform:translate(${n.x}px,${n.y}px) translate(-50%,-50%)${n.k==='grupo'||n.k==='img'?`;width:${n.w}px`:''}${n.k==='grupo'?`;height:${n.h}px`:''}"`,al=pode&&on&&n.k!=='grupo'?'<i class="rqAlca" data-alca title="Puxe até outra carta pra ligar"></i>':'';
    if(n.k==='nota')return `<div class="rqNo rqNota${on}" ${base}>${n.nome?`<b>${esc(n.nome)}</b>`:''}<p>${esc(n.nota)||(pode?'Nota vazia':'')}</p>${al}</div>`;
    if(n.k==='img')return `<div class="rqNo rqImg${on}" ${base}>${n.img?`<img src="${esc(n.img)}" alt="${esc(n.nome)}" draggable="false">`:'<p>Sem imagem</p>'}${n.nome?`<span>${esc(n.nome)}</span>`:''}${al}${pode&&on?'<i class="rqPuxa" data-puxa></i>':''}</div>`;
    if(n.k==='grupo')return `<div class="rqNo rqGrupo${on}" ${base}><b>${esc(n.nome||'Grupo')}</b>${pode&&on?'<i class="rqPuxa" data-puxa></i>':''}</div>`;
    return `<div class="rqNo rqGente ${n.k==='eu'?'rqEu redonda':n.forma}${on}" ${base}><span class="rqFt">${n.img?`<img src="${esc(n.img)}" alt="" draggable="false">`:`<i>${esc((n.nome||'?').trim().slice(0,1).toUpperCase())}</i>`}</span><b>${esc(n.nome||'Sem nome')}</b>${al}</div>`};
  const curva=(a,b)=>{const dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy)||1,k=Math.min(26,d*.08);return {c:{x:(a.x+b.x)/2-dy/d*k,y:(a.y+b.y)/2+dx/d*k}}};
  const raio=(n,ux,uy)=>{const e=N.querySelector(`[data-n="${CSS.escape(n.id)}"]`);if(n.k==='pessoa'||n.k==='eu')return 34*(REL_TAM[n.tam]||1)+6;const w=(e?.offsetWidth||160)/2,h=(e?.offsetHeight||80)/2;return Math.min(w/Math.max(.01,Math.abs(ux)),h/Math.max(.01,Math.abs(uy)))+5};
  /* a foto fica acima do nome: a linha mira na foto */
  const alvo=n=>{if(n.k!=='pessoa'&&n.k!=='eu')return n;return {...n,y:n.y-11}};
  const linhas=()=>{
    const L=[...D.nos.filter(n=>n.k==='pessoa'&&!n.solta).map(n=>({id:'p:'+n.id,a:'eu',b:n.id,rot:n.tipo[1],cor:n.cor,est:n.af<0?'tracejada':'cheia',w:2+Math.abs(n.af)/28,no:n.id})),...D.lin.map(l=>({...l,w:l.est==='grossa'?6:2.6}))];
    S.innerHTML=L.map(l=>{const a=alvo(acha(l.a)),b=alvo(acha(l.b)),{c}=curva(a,b);const na=Math.hypot(c.x-a.x,c.y-a.y)||1,nb=Math.hypot(c.x-b.x,c.y-b.y)||1,ra=raio(a,(c.x-a.x)/na,(c.y-a.y)/na),rb=raio(b,(c.x-b.x)/nb,(c.y-b.y)/nb)+(l.seta?5:0);
      const x1=a.x+(c.x-a.x)/na*ra,y1=a.y+(c.y-a.y)/na*ra,x2=b.x+(c.x-b.x)/nb*rb,y2=b.y+(c.y-b.y)/nb*rb,d=`M${x1.toFixed(1)} ${y1.toFixed(1)}Q${c.x.toFixed(1)} ${c.y.toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}`,on=sel&&(sel.t==='l'&&sel.id===l.id||l.no&&sel.t==='n'&&sel.id===l.no);
      const ponta=(x,y,qx,qy)=>{const g=Math.atan2(y-qy,x-qx),s=9+l.w;return `<path d="M${x} ${y}L${x-Math.cos(g-.45)*s} ${y-Math.sin(g-.45)*s}L${x-Math.cos(g+.45)*s} ${y-Math.sin(g+.45)*s}Z" fill="${l.cor}"/>`};
      const mx=(x1+2*c.x+x2)/4,my=(y1+2*c.y+y2)/4;
      return `<g class="rqL${on?' on':''}" data-l="${esc(l.id)}"${l.no?` data-no="${esc(l.no)}"`:''}><path class="hit" d="${d}"/><path class="capa" d="${d}" stroke-width="${(l.w+3.5).toFixed(1)}"/><path d="${d}" stroke="${l.cor}" stroke-width="${l.w.toFixed(1)}"${l.est==='tracejada'?' stroke-dasharray="9 7"':''}/>${l.seta?ponta(x2,y2,c.x,c.y):''}${l.seta==='dois'?ponta(x1,y1,c.x,c.y):''}${l.rot&&(D.cfg.rot||!l.no)?`<text x="${mx}" y="${my}">${esc(l.rot)}</text>`:''}</g>`}).join('')};
  const pinta=()=>{Q.dataset.fundo=D.cfg.fundo;N.innerHTML=[...D.nos.filter(n=>n.k==='grupo'),D.eu,...D.nos.filter(n=>n.k!=='grupo')].map(noHTML).join('');linhas();painel();Q.classList.toggle('ligando',!!liga)};

  /* painel do que está escolhido */
  const cores=(v,auto)=>`<div class="rqCores" role="group" aria-label="Cor">${auto?`<button type="button" data-cor="" class="${v?'':'on'}">Do tipo</button>`:''}${REL_CORES.map(c=>`<button type="button" data-cor="${c}" class="${c===v?'on':''}" style="background:${c}" aria-label="Cor ${c}"></button>`).join('')}<label title="Outra cor"><input type="color" value="${relCor(v,'#c58966')}" aria-label="Outra cor"></label></div>`;
  const painel=()=>{
    const n=sel?.t==='n'?acha(sel.id):null,l=sel?.t==='l'?D.lin.find(x=>x.id===sel.id):null;if(!n&&!l||n?.k==='eu'&&!pode){P.hidden=true;return}P.hidden=false;
    if(l){P.innerHTML=`<b class="rqPt">Linha</b>${pode?`<input class="rqTx" maxlength="60" aria-label="Texto da linha" placeholder="Texto da linha" value="${esc(l.rot)}">${cores(l.cor)}<div class="rqSeg">${[['cheia','Cheia'],['tracejada','Tracejada'],['grossa','Grossa']].map(([k,t])=>`<button type="button" data-est="${k}" aria-pressed="${l.est===k}">${t}</button>`).join('')}</div><div class="rqSeg">${[['','Sem seta'],['ida','→'],['dois','↔']].map(([k,t])=>`<button type="button" data-seta="${k}" aria-pressed="${l.seta===k}">${t}</button>`).join('')}</div><div class="rqAc"><button type="button" data-a="apaga">Apagar</button></div>`:`<p>${esc(l.rot||'Sem texto')}</p>`}`;
    }else{
      const g=n.k==='pessoa';
      P.innerHTML=`<b class="rqPt">${esc(n.nome||({nota:'Nota',img:'Imagem',grupo:'Grupo'})[n.k]||'Sem nome')}</b>${g?`<span class="rqTipo" style="--c:${n.tipo[2]}">${esc(n.tipo[1])}</span><span class="rlAf" title="Afinidade"><i style="--v:${Math.abs(n.af)}%" class="${n.af<0?'neg':''}"></i></span><small>Afinidade ${n.af>0?'+':''}${n.af}</small>`:''}${n.nota&&(n.k!=='nota'||!pode||V?.z<.7)?`<p>${esc(n.nota)}</p>`:''}
        <div class="rqAc">${pode&&n.k!=='eu'?'<button type="button" data-a="edita">Editar</button>':''}${pode&&n.k!=='grupo'?'<button type="button" data-a="liga">Ligar</button>':''}${n.k==='img'&&n.img?'<button type="button" class="verSo" data-a="ve">Ampliar</button>':''}${n.fichaId?'<button type="button" class="verSo" data-a="ficha">Abrir ficha</button>':''}${pode&&n.k!=='eu'?'<button type="button" data-a="apaga">Apagar</button>':''}</div>
        ${pode&&n.k!=='eu'?cores(n.corP,g):''}${pode&&g?`<div class="rqSeg">${[['p','P'],['m','M'],['g','G']].map(([k,t])=>`<button type="button" data-tam="${k}" aria-pressed="${n.tam===k}" aria-label="Tamanho ${t}">${t}</button>`).join('')}<button type="button" data-forma="redonda" aria-pressed="${n.forma==='redonda'}">Redonda</button><button type="button" data-forma="quadro" aria-pressed="${n.forma==='quadro'}">Quadro</button></div>`:''}`}
  };
  const poeNo=(id,o)=>muda((f,nv)=>{const r=f.rel.find(x=>x.id===nv(id));if(r)for(const k in o)if(o[k]===undefined||o[k]==='')delete r[k];else r[k]=o[k]});
  const poeLin=(id,o)=>muda(f=>{const l=(f.relL||[]).find(x=>x.id===id);if(l)Object.assign(l,o)});
  const apaga=()=>{if(!sel||sel.id==='eu')return;const id=sel.id,lin=sel.t==='l';muda((f,nv)=>{if(lin)f.relL=(f.relL||[]).filter(l=>l.id!==id);else{const k=nv(id);f.rel=f.rel.filter(r=>r.id!==k);f.relL=(f.relL||[]).filter(l=>l.a!==k&&l.b!==k)}sel=null},true);avisoAcao(lin?'Linha apagada':'Tirado do quadro','Desfazer',desfaz,7000)};
  const une=(a,b)=>{if(a===b||!a||!b)return;if((F().relL||[]).length>=REL_LIN)return toast('O quadro está cheio de linhas.');muda((f,nv)=>{const l={id:nid('l'),a:nv(a),b:nv(b)};(f.relL=f.relL||[]).push(l);sel={t:'l',id:l.id}});$('.rqTx',P)?.focus()};
  P.onclick=e=>{const b=e.target.closest('button');if(!b||!sel)return;const d=b.dataset,s=sel;
    if(d.cor!==undefined)return s.t==='l'?poeLin(s.id,{cor:d.cor}):poeNo(s.id,{cor:d.cor});
    if(d.est)return poeLin(s.id,{est:d.est});if(d.seta!==undefined)return poeLin(s.id,{seta:d.seta});if(d.tam)return poeNo(s.id,{tam:d.tam});if(d.forma)return poeNo(s.id,{forma:d.forma});
    const n=s.t==='n'&&acha(s.id);if(d.a==='apaga')apaga();else if(d.a==='edita')edita(n);else if(d.a==='ve')veImgs([n.img]);else if(d.a==='ficha')(op.ficha||abreNinja)(n.fichaId);
    else if(d.a==='liga'){liga=s.id;avisa('Toque na outra carta. Esc cancela.');Q.classList.add('ligando')}};
  P.addEventListener('change',e=>{if(!sel)return;if(e.target.type==='color')sel.t==='l'?poeLin(sel.id,{cor:e.target.value}):poeNo(sel.id,{cor:e.target.value});else if(e.target.classList.contains('rqTx'))poeLin(sel.id,{rot:e.target.value.trim()})});
  P.addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Enter'&&e.target.classList.contains('rqTx'))e.target.blur()});

  /* janelas */
  const cabe=()=>{if((F().rel||[]).length<REL_MAX)return true;toast(`Até ${REL_MAX} cartas no quadro.`);return false};
  const cria=o=>{muda(f=>{o.id=nid('n');f.rel.push(o);sel={t:'n',id:o.id}});/* nasceu fora da tela: afasta até caber */const x=o.x*V.z+V.x,y=o.y*V.z+V.y;if(x<70||y<90||x>Q.clientWidth-70||y>Q.clientHeight-70)tudo()};
  function edita(n,k=n?.k,em){
    const novo=!n,r=novo?{}:raw(n.id)||{},p=em||(novo?livre(...({nota:[190,130],img:[200,170],grupo:[360,280]})[k]||[]):null),L=novo?[]:[imgOk(r.img)].filter(Boolean);if(novo&&!cabe())return;
    const pe=`<div class="rqPe"><button type="button" class="bt pri" data-ok>${novo?'Pôr no quadro':'Salvar'}</button><button type="button" class="bt" data-fecha>Cancelar</button></div>`;let m,fx;
    const fecha=o=>{if(fx?.ocupado())return toast('Espera a imagem terminar de guardar.');m.remove();if(novo)cria({...o,...p});else poeNo(n.id,o);Q.focus({preventScroll:true})};
    if(k==='nota'){m=modal(`<h2>${novo?'Nova nota':'Nota'}</h2><div class="campo"><label for="rqT">Título (opcional)</label><input id="rqT" maxlength="60" value="${esc(r.nome||'')}"></div><div class="campo"><label for="rqX">Texto</label><textarea id="rqX" rows="6" maxlength="1200">${esc(r.nota||'')}</textarea></div>${pe}`);
      $('[data-ok]',m).onclick=()=>{const o={k,nome:$('#rqT',m).value.trim(),nota:$('#rqX',m).value.trim()};if(!o.nome&&!o.nota)return toast('Escreva algo na nota.');fecha(o)};$('#rqX',m).focus()}
    else if(k==='grupo'){m=modal(`<h2>${novo?'Novo grupo':'Grupo'}</h2><p>Uma moldura com nome. Arrastar o grupo leva junto o que estiver dentro.</p><div class="campo"><label for="rqT">Nome</label><input id="rqT" maxlength="60" value="${esc(r.nome||'')}" placeholder="Time 12"></div>${pe}`);
      $('[data-ok]',m).onclick=()=>fecha({k,nome:$('#rqT',m).value.trim()||'Grupo'});$('#rqT',m).focus()}
    else if(k==='img'){m=modal(`<h2>${novo?'Nova imagem':'Imagem'}</h2><div id="rqF"></div><div class="campo"><label for="rqT">Legenda (opcional)</label><input id="rqT" maxlength="60" value="${esc(r.nome||'')}"></div>${pe}`);fx=faixaImgs($('#rqF',m),L,1);colaImgs(m,fx);
      $('[data-ok]',m).onclick=()=>{if(!L.length&&!fx.ocupado())return toast('Escolha uma imagem.');fecha({k,nome:$('#rqT',m).value.trim(),img:L[0]})}}
    else{const f=F(),outras=fichas.filter(x=>x.id!==fid&&!x.teste),cof=ARQ.itens.filter(x=>x.pasta==='ind'&&x.nome).sort((a,b)=>a.nome.localeCompare(b.nome,'pt')),q=r.fichaId?'f:'+r.fichaId:r.arqId?'a:'+r.arqId:'';
      m=modal(`<h2>${novo?'Nova pessoa':'Relação'}</h2><div class="campos">
        <div class="campo"><label for="rqQ">Quem é</label><select id="rqQ"><option value="">Escrever o nome</option>${outras.length?`<optgroup label="Da mesa">${outras.map(o=>`<option value="f:${esc(o.id)}"${q==='f:'+o.id?' selected':''}>${esc(o.nome)}</option>`).join('')}</optgroup>`:''}${cof.length?`<optgroup label="Do Cofre">${cof.map(o=>`<option value="a:${esc(o.id)}"${q==='a:'+o.id?' selected':''}>${esc(o.nome)}</option>`).join('')}</optgroup>`:''}</select></div>
        <div class="campo"><label for="rqT">Nome</label><input id="rqT" maxlength="60" value="${esc(n?.nome||'')}" placeholder="Kakashi Hatake"></div>
        <div class="campo"><label for="rqK">Tipo</label><select id="rqK">${relTipos(f).map(([k,t])=>`<option value="${esc(k)}"${(r.tipo||'amigo')===k?' selected':''}>${esc(t)}</option>`).join('')}<option value="+">Criar um tipo…</option></select></div>
        <div class="campo"><label for="rqA">Afinidade <output id="rqAo">${relAf(novo?20:r.af)}</output></label><input id="rqA" type="range" min="-100" max="100" step="5" value="${relAf(novo?20:r.af)}"></div></div>
        <div class="campos" id="rqNT" hidden><div class="campo"><label for="rqTn">Nome do tipo</label><input id="rqTn" maxlength="24" placeholder="Dívida de vida"></div><div class="campo"><label for="rqTc">Cor</label><input id="rqTc" type="color" value="#8b6fd1"></div></div>
        <div class="campo"><label for="rqX">Nota</label><textarea id="rqX" maxlength="1200" rows="4" placeholder="Brigaram na academia, mas ele salvou ela na ponte.">${esc(r.nota||'')}</textarea></div>
        <div class="campo"><span>Foto própria <small>(sem ela, usa a da ficha ou do Cofre)</small></span><div id="rqF"></div></div>
        <label class="rqChk"><input type="checkbox" id="rqL"${r.solta?'':' checked'}> Linha até ${esc(f.nome)}</label>${pe}`);
      fx=faixaImgs($('#rqF',m),L,1);colaImgs(m,fx);
      $('#rqA',m).oninput=e=>$('#rqAo',m).textContent=e.target.value;$('#rqK',m).onchange=e=>{$('#rqNT',m).hidden=e.target.value!=='+';if(e.target.value==='+')$('#rqTn',m).focus()};
      $('#rqQ',m).onchange=e=>{const o=e.target.selectedOptions[0];if(e.target.value)$('#rqT',m).value=o.textContent};
      $('[data-ok]',m).onclick=()=>{if(fx.ocupado())return toast('Espera a imagem terminar de guardar.');const v=$('#rqQ',m).value,nome=$('#rqT',m).value.trim();if(!nome&&!v)return toast('Escolha alguém ou escreva o nome.');let tipo=$('#rqK',m).value;
        if(tipo==='+'){const tn=$('#rqTn',m).value.trim();if(!tn)return toast('Dê um nome pro tipo.');const G=F();G.relT=Array.isArray(G.relT)?G.relT:[];if(G.relT.length>=24)return toast('Até 24 tipos próprios.');tipo=nid('t');G.relT.push({id:tipo,n:tn,c:$('#rqTc',m).value})}
        fecha({nome,tipo,af:+$('#rqA',m).value||0,nota:$('#rqX',m).value.trim(),fichaId:v.startsWith('f:')?v.slice(2):undefined,arqId:v.startsWith('a:')?v.slice(2):undefined,img:L[0],solta:$('#rqL',m).checked?undefined:1})}}
  }
  const config=()=>{const f=F(),T=()=>Array.isArray(F().relT)?F().relT:[];const m=modal(`<h2>Quadro</h2><div class="campo"><span>Fundo</span><div class="rqFundos">${REL_FUNDOS.map(([k,t])=>`<button type="button" data-fd="${k}" aria-pressed="${D.cfg.fundo===k}"><i data-fundo="${k}"></i>${t}</button>`).join('')}</div></div><label class="rqChk"><input type="checkbox" id="rqRo"${D.cfg.rot?' checked':''}> Mostrar o tipo escrito na linha</label><div class="campo"><span>Tipos que você criou</span><div id="rqTs"></div></div><div class="rqPe"><button type="button" class="bt pri" data-fecha>Pronto</button></div>`);
    const c=o=>muda(f=>{f.relCfg={...(f.relCfg||{}),...o}});
    const ts=()=>{$('#rqTs',m).innerHTML=T().map((t,i)=>`<div class="rqTl"><input type="color" value="${relCor(t.c,'#8b6fd1')}" data-tc="${i}" aria-label="Cor de ${esc(t.n)}"><input maxlength="24" value="${esc(t.n)}" data-tn="${i}" aria-label="Nome do tipo"><button type="button" class="bt mini" data-tx="${i}" aria-label="Apagar tipo">✕</button></div>`).join('')||'<p>Nenhum ainda. Dá pra criar na hora de pôr uma pessoa.</p>'};ts();
    m.addEventListener('click',e=>{const b=e.target.closest('[data-fd]');if(b){c({fundo:b.dataset.fd});$$('[data-fd]',m).forEach(o=>o.setAttribute('aria-pressed',o===b))}const x=e.target.closest('[data-tx]');if(x){muda(f=>{f.relT.splice(+x.dataset.tx,1)});ts()}});
    m.addEventListener('change',e=>{const d=e.target.dataset;if(e.target.id==='rqRo')c({rot:e.target.checked?1:0});if(d.tc)muda(f=>{f.relT[+d.tc].c=e.target.value});if(d.tn&&e.target.value.trim())muda(f=>{f.relT[+d.tn].n=e.target.value.trim()})})};
  /* pessoas em roda, juntas por tipo; notas e imagens na roda de fora; grupo vai pro lado levando quem está dentro */
  const arruma=()=>{muda(f=>{const L=relLe(f).nos,poe=(n,x,y)=>{const r=f.rel.find(r=>r.id===n.id);r.x=Math.round(x);r.y=Math.round(y)},GR=L.filter(n=>n.k==='grupo').sort((a,b)=>b.w*b.h-a.w*a.h),usado=new Set();
      for(const g of GR){g.dentro=L.filter(o=>o.k!=='grupo'&&!usado.has(o)&&Math.abs(o.x-g.x)<g.w/2&&Math.abs(o.y-g.y)<g.h/2);g.dentro.forEach(o=>usado.add(o))}
      const P=L.filter(n=>n.k==='pessoa'&&!usado.has(n)).sort((a,b)=>a.tipo[1].localeCompare(b.tipo[1])||b.af-a.af),O=L.filter(n=>(n.k==='nota'||n.k==='img')&&!usado.has(n));
      f.relEu={x:0,y:0};let i=0,ra=205;while(i<P.length){const c=Math.min(P.length-i,Math.max(3,Math.floor(2*Math.PI*ra/175)));for(let j=0;j<c;j++){const a=-Math.PI/2+j*2*Math.PI/c+(ra>210?.3:0);poe(P[i+j],Math.cos(a)*ra*1.2,Math.sin(a)*ra)}i+=c;ra+=165}
      if(O.length){ra+=P.length?50:0;O.forEach((n,j)=>{const a=j*2*Math.PI/O.length+.2;poe(n,Math.cos(a)*ra*1.2,Math.sin(a)*ra)});ra+=110}
      const pe=Q.clientHeight>Q.clientWidth;let y=pe?ra-20:-GR.reduce((s,g)=>s+g.h+60,-60)/2;for(const g of GR){const nx=pe?0:(ra-60)*1.2+g.w/2+60,ny=y+g.h/2;y+=g.h+60;poe(g,nx,ny);g.dentro.forEach(o=>poe(o,o.x+nx-g.x,o.y+ny-g.y))}},true);tudo();avisoAcao('Quadro arrumado','Desfazer',()=>{desfaz();tudo()},7000)};

  H.onclick=e=>{const b=e.target.closest('[data-q]');if(!b)return;const q=b.dataset.q;if(q==='mais')zoom(1.25);else if(q==='menos')zoom(.8);else if(q==='tudo')tudo();else if(q==='arruma')arruma();else if(q==='cfg')config();else edita(null,q)};

  /* mouse e dedo */
  const dedos=new Map();let g=null,pin=0;const larga=()=>{g=null;Q.classList.remove('puxando')};
  Q.addEventListener('pointerdown',e=>{
    if(e.button>1||e.target.closest('.rqB,.rqZ,.rqP'))return;
    if(!op.cheio&&e.pointerType==='touch'){g={t:'toque',x:e.clientX,y:e.clientY};return}
    dedos.set(e.pointerId,e);try{Q.setPointerCapture(e.pointerId)}catch(_){}
    if(dedos.size===2){const [a,b]=[...dedos.values()];pin=Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY);g={t:'pinca'};return}
    const no=e.target.closest('[data-n]'),li=e.target.closest('[data-l]'),p=mundo(e);Q.focus({preventScroll:true});
    g={x:e.clientX,y:e.clientY,vx:V.x,vy:V.y,p,mexeu:0,no:no?.dataset.n,li:li&&(li.dataset.no?{t:'n',id:li.dataset.no}:{t:'l',id:li.dataset.l})};
    if(e.target.closest('[data-alca]'))g.t='alca';else if(e.target.closest('[data-puxa]')){g.t='puxa';const n=acha(g.no);g.w=n.w;g.h=n.h;g.nx=n.x;g.ny=n.y}
    else if(no&&pode&&!liga&&e.button===0){g.t='no';const n=acha(g.no);g.vai=[n];if(n.k==='grupo')g.vai.push(...[D.eu,...D.nos].filter(o=>o!==n&&Math.abs(o.x-n.x)<n.w/2&&Math.abs(o.y-n.y)<n.h/2));g.de=g.vai.map(o=>[o.x,o.y])}else g.t='tela'});
  Q.addEventListener('pointermove',e=>{
    if(dedos.has(e.pointerId))dedos.set(e.pointerId,e);if(!g||g.t==='toque')return;
    if(g.t==='pinca'){if(dedos.size<2)return;const [a,b]=[...dedos.values()],d=Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY),r=Q.getBoundingClientRect();if(pin&&d)zoom(d/pin,(a.clientX+b.clientX)/2-r.left,(a.clientY+b.clientY)/2-r.top);pin=d;return}
    const dx=e.clientX-g.x,dy=e.clientY-g.y;if(!g.mexeu&&Math.hypot(dx,dy)<5)return;g.mexeu=1;Q.classList.add('puxando');
    if(g.t==='tela'){V={...V,x:g.vx+dx,y:g.vy+dy};poeV();return}
    if(g.t==='no'){g.vai.forEach((n,i)=>{n.x=Math.round(g.de[i][0]+dx/V.z);n.y=Math.round(g.de[i][1]+dy/V.z);const el=N.querySelector(`[data-n="${CSS.escape(n.id)}"]`);if(el)el.style.transform=`translate(${n.x}px,${n.y}px) translate(-50%,-50%)`});linhas();return}
    if(g.t==='puxa'){const n=acha(g.no),el=N.querySelector(`[data-n="${CSS.escape(n.id)}"]`);n.w=Math.round(Math.max(80,g.w+dx/V.z));n.x=g.nx+(n.w-g.w)/2;el.style.width=n.w+'px';if(n.k==='grupo'){n.h=Math.round(Math.max(60,g.h+dy/V.z));n.y=g.ny+(n.h-g.h)/2;el.style.height=n.h+'px'}el.style.transform=`translate(${n.x}px,${n.y}px) translate(-50%,-50%)`;linhas();return}
    if(g.t==='alca'){const a=alvo(acha(g.no)),b=mundo(e);let t=$('#rqTmp',S);if(!t){t=document.createElementNS('http://www.w3.org/2000/svg','path');t.id='rqTmp';S.append(t)}t.setAttribute('d',`M${a.x} ${a.y}L${b.x} ${b.y}`)}});
  const solta=e=>{
    dedos.delete(e.pointerId);const s=g;if(!s)return;
    if(s.t==='toque'){larga();if(e.type==='pointerup'&&Math.hypot(e.clientX-s.x,e.clientY-s.y)<10)op.abre?.();return}
    if(s.t==='pinca'){if(!dedos.size)larga();return}larga();
    if(e.type==='pointercancel'){D=relLe(F());return pinta()}
    if(s.t==='alca'){const k=document.elementsFromPoint(e.clientX,e.clientY).map(x=>x.closest?.('[data-n]')).find(x=>x&&Q.contains(x)&&x.dataset.n!==s.no&&!x.classList.contains('rqGrupo'));k?une(s.no,k.dataset.n):linhas();return}
    if(s.mexeu&&s.t==='no'){const L=s.vai.map(n=>({id:n.id,x:n.x,y:n.y}));sel={t:'n',id:s.no};muda((f,nv)=>{for(const n of L){if(n.id==='eu')f.relEu={x:n.x,y:n.y};else{const r=f.rel.find(r=>r.id===nv(n.id));if(r){r.x=n.x;r.y=n.y}}}},true);return}
    if(s.mexeu&&s.t==='puxa'){const n=acha(s.no);return poeNo(n.id,{w:n.w,x:Math.round(n.x),y:Math.round(n.y),...(n.k==='grupo'?{h:n.h}:{})})}
    if(s.mexeu)return;
    if(liga){const a=liga;liga=null;avisa('');Q.classList.remove('ligando');if(s.no&&acha(s.no)?.k!=='grupo')une(a,s.no);return}
    sel=s.no?{t:'n',id:s.no}:s.li||null;pinta()};
  Q.addEventListener('pointerup',solta);Q.addEventListener('pointercancel',solta);
  Q.addEventListener('dblclick',e=>{if(e.target.closest('.rqB,.rqZ,.rqP'))return;const k=document.elementsFromPoint(e.clientX,e.clientY).map(x=>x.closest?.('[data-n]')).find(x=>x&&Q.contains(x)),n=k&&acha(k.dataset.n);
    if(!pode){if(n?.k==='img'&&n.img)veImgs([n.img]);return}if(n&&n.k!=='eu'&&n.k!=='grupo')edita(n);else if(!n||n.k==='grupo'){const p=mundo(e);edita(null,'nota',{x:Math.round(p.x),y:Math.round(p.y)})}});
  /* roda do mouse: na ficha só com Ctrl, pra não prender a rolagem da página */
  Q.addEventListener('wheel',e=>{if(e.target.closest('.rqP'))return;if(!op.cheio&&!e.ctrlKey)return;e.preventDefault();const r=Q.getBoundingClientRect();zoom(Math.exp(-e.deltaY*(e.ctrlKey?.01:.0016)),e.clientX-r.left,e.clientY-r.top)},{passive:false});
  Q.addEventListener('keydown',e=>{if(e.target!==Q)return;const n=sel?.t==='n'&&acha(sel.id),d={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];
    if(e.key==='Escape'&&(liga||sel)){e.preventDefault();e.stopPropagation();liga=null;avisa('');sel=null;pinta()}
    else if(d){e.preventDefault();const p=e.shiftKey?40:10;if(n&&pode)n.id==='eu'?muda(f=>{f.relEu={x:n.x+d[0]*p,y:n.y+d[1]*p}}):poeNo(n.id,{x:n.x+d[0]*p,y:n.y+d[1]*p});else{V={...V,x:V.x-d[0]*50,y:V.y-d[1]*50};poeV()}}
    else if((e.key==='Delete'||e.key==='Backspace')&&pode&&sel){e.preventDefault();apaga()}else if(e.key==='Enter'&&n&&pode&&n.k!=='eu'){e.preventDefault();edita(n)}
    else if(e.key==='z'&&(e.ctrlKey||e.metaKey)&&volta){e.preventDefault();desfaz()}else if(e.key==='+'||e.key==='=')zoom(1.2);else if(e.key==='-')zoom(.83);
    else if(e.key==='Tab'&&op.cheio&&sel===null&&D.nos.length&&!e.shiftKey){e.preventDefault();sel={t:'n',id:D.nos[0].id};pinta()}});
  /* imagem solta ou colada vira carta */
  if(pode){const poe=async(fs,p)=>{for(const a of [...fs].filter(x=>/^image\//.test(x.type)).slice(0,6)){if(!cabe())return;avisa('Guardando imagem…');try{const u=await guardaImg(a);cria({k:'img',img:u,...p});p={x:p.x+40,y:p.y+40}}catch(x){toast(x.message)}avisa('')}};
    Q.addEventListener('dragover',e=>{if([...(e.dataTransfer?.types||[])].includes('Files'))e.preventDefault()});Q.addEventListener('drop',e=>{if(e.dataTransfer?.files?.length){e.preventDefault();const p=mundo(e);poe(e.dataTransfer.files,{x:Math.round(p.x),y:Math.round(p.y)})}});
    Q.addEventListener('paste',e=>{if(e.clipboardData?.files?.length){e.preventDefault();poe(e.clipboardData.files,livre())}})}
  pinta();N.addEventListener('load',linhas,true);
  if(REL_VISTA[ch]){V=REL_VISTA[ch];poeV()}else tudo();
  if(!D.nos.length&&pode)avisa(op.cheio?'Comece pondo uma pessoa. Dois cliques no vazio criam uma nota.':'Quadro vazio. Comece pondo uma pessoa.');
}
