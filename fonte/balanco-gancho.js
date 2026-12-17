/* Ganchos pro teste de balanceamento (ferramentas/balanco.mjs): só expõe funções que já existem, não muda nada. */
window.__SIM={lutador:(f,l)=>lutadorDeFicha(f,l),npc:(n,nv,t,l,c,jt)=>npc(n,nv,t,l,c,jt),preset:j=>presetJutsu(j),get canon(){return BANCO_CANON},calc:f=>calc(f)};
