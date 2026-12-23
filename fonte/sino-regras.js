/* ===== TESTE DO SINO: as regras (sem tela) =====
   Fica em A.sino: {n sinos, com:[quem pegou], dt, prazo em rodadas, dono: id do sensei, fez:{id: rodada em que atrapalhou o sensei}, stat, fim}.
   Pegar custa 1 ação e um d20 contra a DT. Sozinho quase não dá; cada colega que agiu contra o sensei há pouco soma +3.
   Ninguém morre: quem cai vai pro toco, e a ficha sai do teste como entrou. */
const SINO_DT = { leve: 16, normal: 18, duro: 20 };
const SINO_AJUDA = 3, SINO_PERTO = 3; /* metros */
const SINO_ABERTO = ['Preso', 'Derrubado', 'Atordoado', 'Cego', 'Em genjutsu', 'Paralisado', 'Agarrado', 'Amedrontado'];
const sinoNovo = (o = {}) => ({ n: Math.max(1, Math.min(9, Math.round(+o.n || 2))), com: [], dt: Object.hasOwn(SINO_DT, o.dt) ? o.dt : 'normal', prazo: Math.max(1, Math.min(60, Math.round(+o.prazo || 8))), dono: o.dono || '', fez: {}, stat: {}, fim: '' });
const sinoSensei = A => A?.sino ? (A.comb.find(c => c.id === A.sino.dono) || A.comb.find(c => c.lado === 'i' && !c.mestreDe) || null) : null;
const sinoRestam = A => Math.max(0, A.sino.n - A.sino.com.length);
const sinoFalta = A => Math.max(0, A.sino.prazo - (A.rodada || 1) + 1);
const sinoStat = (A, id) => A.sino.stat[id] || (A.sino.stat[id] = { t: 0, a: 0 });
/* quem distraiu o sensei nesta rodada ou na passada (fora quem tá tentando) */
const sinoAjudas = (A, a) => A.comb.filter(c => c.id !== a.id && !c.mestreDe && c.lado === a.lado && A.sino.fez[c.id] && (A.rodada || 1) - A.sino.fez[c.id] <= 1);
function sinoConta(A, a) {
  const s = sinoSensei(A), dt = SINO_DT[A.sino.dt] || 18, notas = [];
  if (!s) return { erro: 'Falta o sensei na arena.' };
  if (A.sino.fim) return { erro: 'O teste já acabou.' };
  if (!sinoRestam(A)) return { erro: 'Não sobrou sino no cinto dele.' };
  if (A.sino.com.includes(a.id)) return { erro: `${a.nome} já tem um sino.` };
  if (a.caido) return { erro: `${a.nome} tá fora do teste.` };
  const base = MOTOR.bonusAtaque(A, a, 'soco', 0, s, { previa: true }); let b = base.b; notas.push(...base.nota.map(n => n === '+1 dono' ? '+1 no próprio turno' : n));
  const L = sinoAjudas(A, a); if (L.length) { b += SINO_AJUDA * L.length; notas.push(`+${SINO_AJUDA * L.length} distração de ${L.map(c => c.nome).join(' e ')}`); }
  const ab = s.caido ? 'fora de combate' : s.cond?.find(k => SINO_ABERTO.includes(k.n))?.n; if (ab) { b += SINO_AJUDA; notas.push(`+${SINO_AJUDA} sensei ${ab === 'fora de combate' ? ab : 'com ' + ab}`); }
  /* 20 natural sempre pega, 1 natural nunca */
  let ok = 0; for (let d = 1; d <= 20; d++) if (d === 20 || d > 1 && d + b >= dt) ok++;
  return { s, dt, b, notas, chance: ok * 5, ajudas: L };
}
function sinoTenta(A, id, d) {
  const a = MOTOR.achar(A, id), k = a ? sinoConta(A, a) : { erro: 'Quem tenta saiu da arena.' }; if (k.erro) return { ok: false, erro: k.erro };
  if (!(Number.isInteger(d) && d >= 1 && d <= 20)) return { ok: false, erro: 'O d20 vai de 1 a 20.' };
  if (MOTOR.acoesDe(a) - (a.seq || 0) < 1) return { ok: false, erro: `${a.nome} não tem ação sobrando neste turno.` };
  a.seq = (a.seq || 0) + 1; sinoStat(A, id).t++; A.sino.fez[id] = A.rodada || 1;
  const tot = d + k.b, pegou = d === 20 || d > 1 && tot >= k.dt;
  MOTOR.log(A, `鈴 ${a.nome} tenta pegar um sino de ${k.s.nome}: d20=${d}${k.b ? ` ${k.b > 0 ? '+' : '−'}${Math.abs(k.b)}` : ''} = ${tot} contra DT ${k.dt}.${k.notas.length ? ' (' + k.notas.join(', ') + ')' : ''}`);
  if (pegou) { A.sino.com.push(id); for (const c of k.ajudas) sinoStat(A, c.id).a++; const r = sinoRestam(A); MOTOR.log(A, `   ↳ ✔ Pegou! ${r ? `Sobra${r > 1 ? 'm' : ''} ${r} no cinto.` : 'Era o último sino.'}`); }
  else MOTOR.log(A, `   ↳ ✗ Errou. ${k.ajudas.length ? 'Passou raspando a mão no cinto.' : 'Sozinho, o sensei viu chegando de longe.'}`);
  return { ok: true, pegou, tot, ...k };
}
/* chamada depois de cada ação que valeu: agir contra o sensei abre brecha pro próximo colega */
function sinoAgiu(A, acao) {
  if (!A?.sino || A.sino.fim) return; const s = sinoSensei(A), a = MOTOR.achar(A, acao?.autor), dono = a?.mestreDe ? MOTOR.achar(A, a.mestreDe) : a;
  if (!s || !dono || dono.lado === s.lado) return; if ((acao.alvos || []).includes(s.id)) A.sino.fez[dono.id] = A.rodada || 1;
}
/* 'todos' = acabaram os sinos, 'tempo' = passou do meio-dia, 'caiu' = ninguém mais de pé */
function sinoPronto(A) {
  if (!A?.sino || A.sino.fim || !(A.ordem || []).length) return ''; if (!sinoRestam(A)) return 'todos'; if (!sinoFalta(A)) return 'tempo';
  const s = sinoSensei(A); return s && !A.comb.some(c => c.lado !== s.lado && !c.mestreDe && !c.caido) ? 'caiu' : '';
}
