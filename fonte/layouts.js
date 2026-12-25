/* ===== Layout das abas: cada pessoa escolhe entre o visual novo e o de antes =====
   Só muda o desenho: regra, número e permissão são os mesmos nos dois. Guarda em cfg.antigo (neste aparelho).
   vc* é a classe no <html> que devolve o CSS antigo. O menu usa cfg.menuCena, que já existia. */
const LAYOUTS=[
  ['menu','Menu inicial','Cena no bondinho da Folha','Menu de antes'],
  ['ctrl','Controle de chakra','Graus em lista, um embaixo do outro','Graus lado a lado'],
  ['linhagem','Linhagem','Etapas cabem na tela, sem barra','Etapas em pé. Com tela larga, em linha com barra'],
  ['graus','Graus do jutsu','Só o grau atual tem nome','Os cinco graus com nome'],
  ['escolas','Escolas de jutsu no celular','Grade de duas colunas','Fila que rola pro lado'],
  ['tecnica','Ficha técnica do jutsu','Tabela com alvo, efeito e requisito','Só a descrição'],
  ['brasoes','Clãs e vilas','Brasão do clã e símbolo da vila','Kanji'],
];
const LAY_CLS={ctrl:'vcCtrl',linhagem:'vcLinhagem',graus:'vcGraus',escolas:'vcEscolas',tecnica:'vcTecnica'};
const layAntigo=k=>k==='menu'?!(cfg.menuCena??1):!!cfg.antigo?.[k];
function layAplica(){for(const k in LAY_CLS)document.documentElement.classList.toggle(LAY_CLS[k],layAntigo(k))}
function layPoe(k,antigo){
  if(k==='menu')cfg.menuCena=antigo?0:1;
  else{const a={...(cfg.antigo||{})};if(antigo)a[k]=1;else delete a[k];cfg.antigo=a}
}
function layTela(){
  const B=$('#cfLayouts');if(!B)return;
  B.innerHTML=`<h2>Layout das abas</h2><p>Escolhe como prefere ver cada uma. Muda só o visual, e só neste aparelho.</p>
    ${LAYOUTS.map(([k,n,novo,antes])=>`<fieldset class="lyIt"><legend>${n}</legend>${[[0,'Novo',novo],[1,'Antigo',antes]].map(([v,t,d])=>`<label><input type="radio" name="ly-${k}" data-ly="${k}" value="${v}"${+layAntigo(k)===v?' checked':''}><span><b>${t}</b><small>${d}</small></span></label>`).join('')}</fieldset>`).join('')}
    <div class="lyTodos"><button type="button" class="bt" data-lytodos="0">Tudo novo</button><button type="button" class="bt" data-lytodos="1">Tudo antigo</button></div>`;
  $$('[data-ly]',B).forEach(i=>i.onchange=()=>{layPoe(i.dataset.ly,i.value==='1');salvaCfg();layAplica();toast('Layout trocado')});
  $$('[data-lytodos]',B).forEach(b=>b.onclick=()=>{const v=b.dataset.lytodos==='1';LAYOUTS.forEach(([k])=>layPoe(k,v));salvaCfg();layAplica();layTela();$(`[data-lytodos="${+v}"]`)?.focus();toast(v?'Layout antigo em tudo':'Layout novo em tudo')});
}
layAplica();layTela();
