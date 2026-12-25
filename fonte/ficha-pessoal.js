const CAMPOS_BIO=[
  ['genero','Gênero',60],['pronomes','Pronomes',40],['altura','Altura (cm)',300],
  ['peso','Peso (kg)',999],['aniversario','Aniversário',40],['origem','Local de nascimento',80],
  ['aparencia','Aparência',1200],['personalidade','Personalidade e objetivos',1200],
];
function campoPessoal(nome,label,valor,limite,modo='text'){
  const validacao=modo==='number'
    ? `min="1" max="${limite}" step="any"` : `maxlength="${limite}"`;
  return `<label class="campo">${esc(label)}${modo==='area'
    ? `<textarea name="${nome}" ${validacao}>${esc(valor??'')}</textarea>`
    : `<input name="${nome}" type="${modo}" value="${esc(valor??'')}" ${validacao}>`}</label>`;
}
EXTRA_ABA.bio={
  html(f){
    return `<section class="bloco"><h2>Biografia</h2>
      <form id="bioForm"><fieldset class="fichaCampos"${podeIni(f)?'':' disabled'}><div class="campos">
      ${campoPessoal('idade','Idade',f.idade,24)}
      ${CAMPOS_BIO.map(([k,label,max])=>campoPessoal(k,label,f.bio?.[k],max,
        max>=1000?'area':['altura','peso'].includes(k)?'number':'text')).join('')}
      </div>${campoPessoal('hist','História do personagem',f.hist,5000,'area')}
      ${podeIni(f)?'<button class="bt pri" type="submit">Salvar biografia</button>':''}</fieldset></form></section>`;
  },
  bind(f,re){
    const form=$('#bioForm');if(!form)return;
    const le=()=>{
      const campos=form.elements;
      f.idade=campos.idade.value.trim().slice(0,24);
      f.hist=campos.hist.value.trim().slice(0,5000);
      f.bio=Object.fromEntries(CAMPOS_BIO.map(([k,,max])=>{
        const v=campos[k].value.trim();
        return [k,campos[k].type==='number'&&v?Math.max(1,Math.min(max,Number(v))):v.slice(0,max)];
      }));
    };
    /* salva sozinho enquanto digita: antes só gravava no botão, e uma atualização da nuvem apagava o que não foi salvo */
    form.oninput=()=>{if(!podeIni(f))return;clearTimeout(form._t);form._t=setTimeout(()=>{form._t=0;le();salvar()},500)};
    form.addEventListener('focusout',()=>{if(form._t){clearTimeout(form._t);form._t=0;le();salvar()}});
    form.onsubmit=e=>{
      e.preventDefault();
      if(!podeIni(f))return;
      clearTimeout(form._t);le();salvar();
      re();toast('Biografia salva.');
    };
  },
};
/* a tela é de equip-escolha.js; classes-v7.js pendura o Estilo da Lâmina aqui */
EXTRA_ABA.equip={html:()=>'',bind(){}};
function parceirosDaFicha(f){
  const e=validaEquipamento(f,f?.equipamento);
  const base=f?.parceiros||[];
  return e?.tipo==='marionete'?[{id:'assinatura',nome:e.nome,tipo:'marionete',nv:f.nivel,ret:e.art?eqArteSrc(e.art,1):'',
    notas:[e.modelo,e.material,e.alcance,e.detalhes].filter(Boolean).join(' · '),equipamento:e}, ...base]:base;
}
