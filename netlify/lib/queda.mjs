/* A mesma resolução roda na arena local e na função que grava a rolagem online. */
function rolaQueda(luta, combatente, dado, em = Date.now()) {
  const queda = combatente.queda;
  if (queda?.estado !== 'pronto' || !combatente.caido ||
      !Number.isInteger(queda.dt) || queda.dt < 1 || queda.dt > 20 ||
      !Number.isInteger(dado) || dado < 1 || dado > 20) return null;

  /* quem atende o caído: Medicina de Campo II dá +3, e o Iyashino Avançado tira 5 da DT */
  const med = queda.med && (luta.comb || []).find(c => c.id === queda.med && !c.caido);
  const atende = med && Number(med.st?.perks?.['Medicina de Campo']) >= 2 ? 3 : 0;
  const dt = Math.max(1, queda.dt - (med && med.st?.cls === 'iya' && Number(med.st?.assin) >= 2 ? 5 : 0));
  const bonus = Math.max(0, Math.min(2, Math.trunc(Number(combatente.st?.perks?.Teimosia) || 0))) * 2 + atende;
  const passou = dado + bonus >= dt;
  Object.assign(queda, { estado: passou ? 'estavel' : 'critico', turnos: passou ? 0 : 3 });
  const evento = {
    id: [combatente.id, combatente.quedas, em].join(':'),
    nome: combatente.nome, dado, bonus, atende, dt, passou, em,
  };
  luta.rolagensQueda = [...(luta.rolagensQueda || []).slice(-19), evento];
  const resultado = passou ? 'estável, incapacitado' : 'em risco · 3 turnos para resgate';
  (luta.log ||= []).push({ t: combatente.nome + ' · d20 ' + dado +
    (bonus ? ' + ' + bonus : '') + ' contra DT ' + dt + (med ? ' (atendido por ' + med.nome + ')' : '') + ' · ' + resultado, em, r: luta.rodada });
  if (luta.log.length > 400) luta.log.splice(0, luta.log.length - 400);
  return evento;
}

export { rolaQueda };
