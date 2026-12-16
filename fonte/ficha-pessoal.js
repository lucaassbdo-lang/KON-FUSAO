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
function equipamentoHTML(f){
  const tipo=classeEquipamento(f),e=validaEquipamento(f,f.equipamento);
  const nome=tipo==='arma'?'Arma de assinatura':'Marionete de assinatura';
  return `<section class="bloco equipFicha"><h2>${nome}</h2>
    <p>${tipo==='arma'?'Selecione o nome da arma nos comandos de ataque da arena para usar sua propriedade.':
      'O mestre pode colocar a marionete na arena. Ela age no seu turno e usa sua Mente para calcular vida e dano.'}</p>
    <fieldset class="fichaCampos"${podeIni(f)?'':' disabled'}><div class="campos">
      ${campoPessoal('nome','Nome',e?.nome,60)}
      ${campoPessoal('modelo',tipo==='arma'?'Tipo de arma':'Modelo e mecanismo',e?.modelo,60)}
      ${campoPessoal('material','Material',e?.material,60)}
      ${campoPessoal('alcance','Alcance',e?.alcance,60)}
      <label class="campo">Propriedade <select name="propriedade">${Object.entries(propriedadesEquipamento)
        .map(([id,[n,fx]])=>`<option value="${id}"${e?.propriedade===id?' selected':''}>${n} · ${fx}</option>`).join('')}</select></label>
    </div>${campoPessoal('detalhes','História e detalhes',e?.detalhes,500,'area')}</fieldset></section>`;
}
function leEquipamento(f,campos){
  return validaEquipamento(f,{tipo:classeEquipamento(f),...Object.fromEntries(
    ['nome','modelo','material','alcance','propriedade','detalhes'].map(k=>[k,$('[name="'+k+'"]',campos).value]))});
}
EXTRA_ABA.equip={
  html(f){
    return `<form id="equipForm">${equipamentoHTML(f)}
      ${podeIni(f)?'<button class="bt pri" type="submit">Salvar equipamento</button>':''}</form>`;
  },
  bind(f,re){
    $('#equipForm').onsubmit=e=>{
      e.preventDefault();
      if(!podeIni(f))return;
      const item=leEquipamento(f,e.currentTarget);
      if(!item)return toast('Dê um nome ao equipamento.');
      f.equipamento=item;
      re();toast('Equipamento salvo.');
    };
  },
};
function parceirosDaFicha(f){
  const e=validaEquipamento(f,f?.equipamento);
  const base=f?.parceiros||[];
  return e?.tipo==='marionete'?[{id:'assinatura',nome:e.nome,tipo:'marionete',nv:f.nivel,
    notas:[e.modelo,e.material,e.alcance,e.detalhes].filter(Boolean).join(' · '),equipamento:e}, ...base]:base;
}
