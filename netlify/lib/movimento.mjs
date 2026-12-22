/* gerado pelo build a partir de fonte/movimento.js */
/* Deslocamento na mesa da arena. A mesma regra roda na arena local e na função que grava o movimento online.
   Cada combatente anda de graça até o limite da Agilidade no seu turno; passou disso, cada novo trecho
   do mesmo tamanho gasta 1 ação. Fora do turno dele (ou com a luta parada) o mestre mexe a peça sem custo. */
const MOV_BASE = 5, MOV_AGI = 10;
/* metros livres por turno: 5 m + 1 m a cada 10 de Agilidade */
function movLivre(c, luta) {
  /* Pernas Namikaze: deslocamento +50%. Shīrudoāto (Lento): metade */
  const cheio = Math.floor((MOV_BASE + Math.floor(Math.max(0, Number(c?.st?.agi) || 0) / MOV_AGI)) * (c?.st?.cla === 'namikaze' && !c.mestreDe ? 1.5 : 1));
  const base = c?.st?.cls === 'shi' ? Math.max(2, Math.floor(cheio / 2)) : cheio;
  const dobro = (Number(c?.st?.perks?.Shunshin) || 0) > 0 ? 2 : 1; /* perk Shunshin: o deslocamento dobra */
  /* lesão Perna ferida (fonte/vila-rep.js): metade */
  const b2 = Array.isArray(c?.lesoes) && c.lesoes.includes('Perna ferida') ? Math.max(2, Math.floor(base / 2)) : base;
  /* neve na mesa (clima): −2 m */
  return (typeof TATICA!=="undefined"&&TATICA.mesaDe?TATICA.mesaDe(luta,c):luta?.mesa)?.clima?.t === "neve" ? Math.max(2, b2 - 2) * dobro : b2 * dobro;
}
/* Derrubado: levantar come o deslocamento livre, então o primeiro passo já custa isso */
const movCaido = c => Array.isArray(c?.cond) && c.cond.some(k => k.n === 'Derrubado');
function movVez(luta, c) {
  if (!luta || !c || c.mestreDe || !Array.isArray(luta.ordem) || !luta.ordem.length) return false;
  return luta.ordem[luta.vez] === c.id;
}
/* Quanto custa andar mais `metros` agora. Não muda nada. */
function movCusto(luta, c, metros) {
  const livre = movLivre(c, luta);
  if (!movVez(luta, c)) return { cobra: false, livre, andou: 0, acoes: 0, sobra: Infinity };
  const andou = Math.max(0, Number(c.mov) || 0), total = andou + (movCaido(c) ? livre : 0) + Math.max(0, Number(metros) || 0);
  const trechos = Math.max(0, Math.ceil(total / livre - 1e-9) - 1);
  const acoes = Math.max(0, trechos - (c.movAcoes || 0));
  const restam = Math.max(0, (Number.isFinite(c.acoesT) ? c.acoesT : (c.st?.acoes || 1)) - (c.movAcoes || 0) - (c.seq || 0));
  return { cobra: true, livre, andou, total, acoes, restam, sobra: (trechos + 1) * livre - total };
}
/* Aplica o movimento: devolve {ok:false,erro} se não tiver ação pra pagar. */
function movCobra(luta, c, metros) {
  const k = movCusto(luta, c, metros);
  if (!k.cobra) return { ok: true, acoes: 0 };
  if (k.acoes > k.restam)
    return { ok: false, erro: `${c.nome} não tem ação sobrando pra andar tanto (livre: ${k.livre} m por ação).` };
  if (movCaido(c)) c.cond = c.cond.filter(x => x.n !== 'Derrubado');
  c.mov = Math.round(k.total * 10) / 10;
  c.movAcoes = (c.movAcoes || 0) + k.acoes;
  return { ok: true, acoes: k.acoes, total: c.mov, livre: k.livre };
}

export { movLivre, movCusto, movCobra };
