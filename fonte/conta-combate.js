/* Ordem de resolução da calculadora de API//CULTURA. Sem efeitos na arena. */
function contaApiCombate(op = {}) {
  const faixa = (v, min, max) => Number.isFinite(Number(v)) ? Math.max(min, Math.min(max, Number(v))) : Math.max(min, 0);
  const base = faixa(op.base, 0, 1e9);
  const bonusFixo = faixa(op.fixo, -1e9, 1e9);
  const bonusPct = faixa(op.bonus, -100, 1000) / 100;
  const lancamentos = Math.trunc(faixa(op.acertos, 1, 20));
  const criticoFixo = faixa(op.criticoFixo, 0, 1e9);
  const multCritico = faixa(op.multCritico ?? 2, 1, 20);
  const nivelImpeto = Math.trunc(faixa(op.impetoNivel, 0, 3));
  const corpo = op.corpo !== false;
  const bonusImpeto = corpo ? [0, .1, .2, .4][nivelImpeto] : 0;
  const limiteExecutor = op.executor === '2' ? 25 : op.executor === '1' ? 20 : 0;
  const bonusExecutor = limiteExecutor && faixa(op.vidaPct ?? 100, 0, 100) < limiteExecutor ? .3 : 0;
  let impeto = Math.trunc(faixa(op.impeto, 0, 5));
  let armado = corpo && nivelImpeto === 3 && !!op.armado;
  let total = 0, bruto = 0;
  const acertos = [];
  for (let i = 0; i < lancamentos; i++) {
    if (bonusImpeto) impeto = Math.min(5, impeto + 1);
    const critico = armado || (i === 0 && !!op.critico);
    const baseAcerto=op.chuva && i>0?base*.5:base;
    const passos = [['Dano base', baseAcerto]];
    if(op.chuva&&i>0)passos.push(['Chuva de Aço','50% da base']);
    if (bonusFixo) passos.push(['Dano fixo extra', bonusFixo]);
    if (critico && criticoFixo) passos.push(['Dano crítico fixo', criticoFixo]);
    const multiplicador = Math.max(0, 1 + bonusPct + (bonusImpeto * impeto) + bonusExecutor);
    const sai = Math.max(0, Math.floor((baseAcerto + bonusFixo + (critico ? criticoFixo : 0))
      * multiplicador * (critico ? multCritico : 1) + 1e-7));
    if (multiplicador !== 1) passos.push(['Bônus somados', '×' + multiplicador.toLocaleString('pt-BR')]);
    if (critico) passos.push(['Multiplicador crítico', '×' + multCritico.toLocaleString('pt-BR')]);
    passos.push(['Sai da mão', sai]);
    const defesa = defesaApiCombate(sai, { ...op, reducao: Math.max(0, Number(op.reducao) || 0) });
    total += defesa.total; bruto += sai;
    acertos.push({ critico, impeto: bonusImpeto ? impeto : 0, bruto: sai, total: defesa.total,
      passos: passos.concat(defesa.passos.slice(1)) });
    if (bonusImpeto && nivelImpeto === 3) {
      if (armado) { impeto = 0; armado = false; }
      else if (impeto === 5) armado = true;
    }
  }
  return { total, bruto, acertos, impeto, armado };
}

function defesaApiCombate(bruto, op = {}) {
  bruto = Math.min(Number.MAX_SAFE_INTEGER, Math.max(0, Math.floor(Number(bruto) || 0)));
  const reducao = Math.max(-100, Math.min(100, Number(op.reducao) || 0));
  const defesa = op.defendendo ? Math.max(1, Math.min(10, Number(op.multDefesa) || 2)) : 1;
  const resistencia = Math.floor(Math.min(1e9, Math.max(0, Number(op.resistencia) || 0)) *
    defesa * (1 - Math.max(0, Math.min(100, Number(op.ignora) || 0)) / 100));
  const reduzido = Math.floor(bruto * (1 - reducao / 100) + 1e-7);
  const total = Math.max(0, reduzido - resistencia);
  const passos = [['Dano que chegou', bruto]];
  if (reducao) passos.push(['Após redução de ' + reducao + '%', reduzido]);
  if (resistencia) passos.push(['Resistência' + (op.defendendo ? ' · ×' + defesa : ''), '−' + resistencia.toLocaleString('pt-BR')]);
  passos.push(['Dano final', total]);
  return { total, passos };
}
