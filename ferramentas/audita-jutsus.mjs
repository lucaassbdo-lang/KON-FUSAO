/* Auditoria dos jutsus: compara o TEXTO que o jogador lê com o que o motor faz de verdade.
   Passa por todo jutsu do catálogo (e nomes antigos, iniciais, técnicas de clã, marcos de linhagem e técnicas
   próprias do mestre), usa cada um numa luta de mentira e confere tipo, custo, ações, dano, condição e duração,
   resistência ignorada, recarga, escudo, cura, clone, projéteis, preço em vida e o lembrete do que é do mestre.
   Uso: node ferramentas/audita-jutsus.mjs          (lista só as divergências)
        node ferramentas/audita-jutsus.mjs --tabela (mostra uma linha por jutsu) */
import { readFileSync, readdirSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { fileURLToPath } from 'node:url';

const le = (n) => readFileSync(new URL('../fonte/' + n + '.js', import.meta.url), 'utf8');
/* presetJutsu é a função que a arena usa pra transformar jutsu em ação; sai do próprio arquivo pra não duplicar */
const preset = /const ELEM_K=.*?;\n/.exec(le('extra'))[0] + /function presetJutsu\(j\)\{[\s\S]*?\n\}\n/.exec(le('extra'))[0];
const lotes = readdirSync(new URL('../fonte/', import.meta.url)).filter((n) => /^jutsus-novos-\w+\.js$/.test(n)).sort().map((n) => n.slice(0, -3));
export const S = runInNewContext(['data', 'elementos-dados', 'jutsus-novos', ...lotes, 'criacao-regras', 'linhagem-regras', 'balanco-dados', 'controle-ck', 'taticas', 'motor', 'conta-combate'].map(le).join('\n')
  + '\n' + preset + '\n;({M:MOTOR,JT,JT_ALIASES,JT_RETIRADOS,INI,GUIA_TECNICAS_CLA,TECNICAS_COM_MARCO,JT_FX,JT_TATICOS,JT_EFEITOS,JT_TEXTO,JT_DRENA,PK,CLAS,CLS,CK_AFINADO,TENKETSU,nomeJutsu,infoJutsu,preset:presetJutsu,jtFicha,JT_FICHA,JT_RARO,EL_RARO,JT_FAIXA,ELEMENTOS,jtNovos,jtConfere,EL,jtLiberado,jutsusKit,opcoesJutsuInicial,naturezaJutsu,chaveElemento,arvoreReq,PERKS:PK.map(p=>p[1])})');
const { M } = S;

export function luta({ perks = {}, cls = '', cla = '', nivel = 60, acoes = 4, alvo = {}, ctrl = null, clima = null } = {}) {
  const st = { vidaMax: 5000, ckMax: 9000, acoes, soco: 400, arma: 380, jut: 600, gen: 500, cura: 450, res: 80, tai: 40, agi: 40, con: 30, cha: 40, nin: 40, genA: 40, men: 40, nivel, cls, cla, perks, ctrl };
  const A = M.novaArena('auditoria');
  const p = M.lutador({ id: 'p', nome: 'Usuário', lado: 'a', nv: nivel, st }), a = M.lutador({ id: 'a', nome: 'Aliado', lado: 'a', nv: nivel, st: { ...st, perks: {}, cls: '', cla: '', ctrl: null } });
  const n = M.lutador({ id: 'n', nome: 'Ninken', lado: 'a', st: { ...st, perks: {}, cls: '', cla: '' }, mestreDe: 'p', parceiro: 'ninken' });
  const mk = (id) => M.lutador({ id, nome: 'Alvo ' + id, lado: 'i', nv: nivel, st: { ...st, perks: {}, cls: '', cla: '', ctrl: null, ...alvo } });
  A.comb = [p, a, n, mk('i'), mk('j'), mk('k')];
  A.mesa = { pos: { p: { x: 0, y: 0 }, i: { x: 1, y: 0 } }, terreno: [], clima: clima || {} };
  M.iniciar(A);
  while (M.daVez(A)?.id !== 'p') M.proximo(A);
  return { A, p, a, n, i: M.achar(A, 'i'), j: M.achar(A, 'j'), k: M.achar(A, 'k') };
}
const proprio = (nome) => !!S.JT_TATICOS[nome]?.soProprio;
export function acaoDe(j, L, extra = {}) {
  const h = S.preset(j), e = S.JT_EFEITOS[h.nomeTec] || {};
  const alvo = proprio(h.nomeTec) ? 'p' : ['cura', 'escudo', 'apoio'].includes(h.tipo) ? 'a' : h.tipo === 'habil' ? (e.drena || e.resiste ? 'i' : '') : 'i';
  const acao = { ...h, autor: 'p', alvos: alvo ? [alvo] : [], dAtk: 12, ...extra };
  if (h.tipo === 'habil' && acao.custo == null) acao.custo = M.custo('jutsu', h.rank, L.p, h.maestria, h.nomeTec);
  return acao;
}
/* nada de NaN, infinito ou número negativo em lugar nenhum da luta */
export function numeroRuim(A) {
  for (const c of A.comb) for (const [k, v] of [['vida', c.vida], ['chakra', c.ck], ['escudo', c.escudo.v], ['ações', c.seq], ['ímpeto', c.impeto], ...c.cond.map((x) => [x.n, x.t])])
    if (!Number.isFinite(v) || v < 0) return `${c.nome}: ${k} = ${v}`;
  const l = A.log.find((x) => /NaN|undefined|Infinity|\[object/.test(x.t));
  return l ? 'registro: ' + l.t : '';
}
const PCT = (r, t) => { const m = r.exec(t); return m ? +m[1] / 100 : null; };
const CONDS = [['Queimado', 'Queimado (Katon)'], ['Paralisado', 'Paralisado (Raiton)'], ['Encharcado', 'Encharcado (Suiton)'], ['Sangrando'], ['Envenenado'], ['Cego'], ['Atordoado'], ['Derrub', 'Derrubado'], ['Preso'], ['Amedrontado'], ['Chakra bloqueado']];
/* textos em que a palavra da condição descreve outra coisa (quem bate no usuário, efeito que o mestre aplica, cura da condição) */
const NAO_NO_ALVO = { 'Uchiha Kaenjin': ['Queimado'], 'Karamatsu no Mai': ['Sangrando'], 'Saikan Chūshutsu': ['Envenenado'] };
/* condição que o texto cita mas só vem depois, ou que o alvo já precisa ter */
const depende = (n, c) => { const e = S.JT_EFEITOS[n] || {}; return e.noAlvo?.depois === c || e.seAlvo?.cond === c; };
/* o que o texto promete, lido do próprio texto */
export function promessas(j) {
  const t = String(j[3]), P = { conds: {} };
  for (const [chave, nome = chave] of CONDS) {
    if (!new RegExp(chave, 'i').test(t) || NAO_NO_ALVO[j[1]]?.includes(chave) || S.JT_TATICOS[j[1]]?.efeito || depende(j[1], nome)) continue; /* apoio nunca põe condição no alvo */
    const m = new RegExp(chave + '\\S*(?: na hora)?(?: por)? (\\d+) turno', 'i').exec(t);
    P.conds[nome] = m ? +m[1] : null;
  }
  if (/bloqueia chakra ao acertar/.test(t)) P.conds['Chakra bloqueado'] = null;
  if (/deixa os alvos encharcados/i.test(t)) P.conds['Encharcado (Suiton)'] = null;
  P.ignora = /ignora toda a resist/i.test(t) ? 1 : PCT(/ignora (\d+)% da resist/i, t);
  P.recarga = +(/Recarga de (\d+) turno/.exec(t)?.[1] || 0);
  P.escudo = PCT(/escudo de (\d+)% da(?: sua)? vida/i, t);
  P.formulaEscudo = /12 × Ninjutsu/.test(t);
  P.fisico = PCT(/\+(\d+)% (?:de|no) dano físico/i, t) ?? PCT(/golpes físicos do usuário causam \+(\d+)%/, t);
  P.reducao = PCT(/reduz em (\d+)% o dano/i, t) ?? PCT(/recebe −(\d+)% de dano/i, t);
  P.drena = PCT(/drena (\d+)% do chakra/i, t) ?? PCT(/absorve (\d+)% do chakra/i, t);
  P.vida = PCT(/perde (\d+)% da(?: sua)? vida/i, t) ?? PCT(/usuário leva (\d+)% da vida/i, t);
  P.projeteis = /(\d) projéteis[^.]*?×0,5/.exec(t)?.[1];
  P.clones = /clone/i.test(t) && /Bunshin/.test(j[1]) && !/Shuriken|Oboro/.test(j[1]);
  P.perdeAcao = /perde 1 ação/.test(t) && !/você perde/.test(t);
  P.tenketsu = +(/fecha (\d) tenketsu/i.exec(t)?.[1] || 0);
  P.dado = /\+1 no seu dado de ataque\. /.test(t) ? 1 : 0;
  P.mestre = /\bmestre\b/i.test(t);
  P.alcance = /Alcance: /.test(t);
  P.turnosEfeito = +(/por (\d) turnos/.exec(t)?.[1] || 0);
  return P;
}

export function auditaJutsu(j, maestria = 'Intermediário') {
  const erros = [], nome = j[1], P = promessas(j), e = (t) => erros.push(t);
  const h = S.preset({ n: nome, m: maestria });
  const cla = j[4] || '', L = luta({ cla, cls: '' }), { A, p, i, a } = L;
  if (nome === 'Kirin') A.katonUsado = true;
  if (nome === 'Saikan Chūshutsu') M.poeCond(a, 'Envenenado', 3);
  if (nome === 'Kai') M.poeCond(a, 'Em genjutsu', 3, { c: 1 });
  if (nome === 'Transferência de Chakra') a.ck = 100;
  if (h.tipo === 'cura') { a.vida = 3000; p.vida = 3000; }
  const acao = acaoDe({ n: nome, m: maestria }, L), alvo = M.achar(A, acao.alvos[0]) || p;
  if (h.rank !== j[2]) e(`rank ${h.rank}, catálogo ${j[2]}`);
  const custo = M.custoAcao(p, acao), pede = M.acoesPede(p, acao), antes = { vida: alvo.vida, ck: p.ck, ckAlvo: alvo.ck, vidaP: p.vida };
  const ataque = ['jutsu', 'genjutsu', 'tecnica'].includes(h.tipo), pv = ataque ? M.previa(A, p, acao, i) : null;
  const r = M.agir(A, acao), txt = A.log.map((x) => x.t).join('\n');
  if (!r.ok) { e('não resolve: ' + r.erro); return { nome, rank: j[2], h, erros, custo: 0, pede, dano: 0, conds: [] }; }
  const ruim = numeroRuim(A); if (ruim) e(ruim);
  if (!txt.includes(nome)) e('uso não aparece no registro');
  const deslocamento = !!h.livre;
/* Guia, Ranks: A sai com 1 ação no Avançado e S nos ocultos; técnica física um degrau antes; Hiraishin desde o Intermediário */
  const grau = ['Iniciante', 'Intermediário', 'Avançado'].indexOf(maestria) < 0 ? 3 : ['Iniciante', 'Intermediário', 'Avançado'].indexOf(maestria);
  const pronto = nome === 'Hiraishin no Jutsu' ? 1 : (j[2] === 'S' ? 3 : 2) - (h.tipo === 'tecnica' ? 1 : 0);
  const esperaPede = deslocamento ? 0 : ['A', 'S'].includes(j[2]) && grau < pronto ? 2 : 1;
  if (p.seq !== esperaPede) e(`gastou ${p.seq} ação(ões), esperado ${esperaPede}`);
  const absorvido = ['Hijutsu: Mushidama', 'Chakra Kyūshū'].includes(nome) || P.drena;
  if (!absorvido && antes.ck - p.ck !== custo) e(`gastou ${antes.ck - p.ck} de chakra, a conta diz ${custo}`);
  if (nome !== 'Kawarimi' && !custo && !deslocamento) e('não custa chakra');
  const dano = antes.vida - alvo.vida;
  if (ataque && !['Hijutsu: Mushidama'].includes(nome)) {
    if (!M.efeitoJutsu(acao).semDano && dano <= 0) e('ataque sem dano');
    if (Math.abs(pv.fim.dano - dano) > 1) e(`prévia ${pv.fim.dano}, tirou ${dano}`);
  }
  if (h.tipo === 'cura' && alvo.vida <= antes.vida) e('cura não curou');
  /* condições e duração */
  const padrao = { Atordoado: 1, Envenenado: 3, 'Queimado (Katon)': 2, 'Paralisado (Raiton)': 1, 'Encharcado (Suiton)': 99 };
  for (const [n, t] of Object.entries(P.conds)) {
    const k = i.cond.find((x) => x.n === n);
    if (!k) e(`texto promete ${n} e o alvo não ficou`);
    else { const quer = t ?? padrao[n] ?? null; if (quer != null && k.t !== quer) e(`${n} por ${k.t} turno(s), texto ${quer}`); }
  }
  if (P.ignora != null && h.ignora !== P.ignora) e(`ignora ${h.ignora}, texto ${P.ignora}`);
  if (P.ignora == null && h.ignora) e(`ignora ${h.ignora} sem o texto dizer`);
  const rec = S.JT_TATICOS[nome]?.recarga || 0;
  if (P.recarga && rec !== P.recarga) e(`recarga ${rec}, texto ${P.recarga}`);
  if (P.recarga && !M.recargaDe(p, acao)) e('não entrou em recarga');
  if (P.escudo && alvo.escudo.v !== Math.round(alvo.st.vidaMax * P.escudo)) e(`escudo ${alvo.escudo.v}, texto ${P.escudo * 100}%`);
  if (P.formulaEscudo && alvo.escudo.v !== Math.round(12 * p.st.nin * M.RKM[j[2]][0])) e(`escudo ${alvo.escudo.v} fora da fórmula`);
  if (P.fisico && M.bonusEfeito(p, 'danoFisico') !== Math.round(P.fisico * 100)) e(`dano físico +${M.bonusEfeito(p, 'danoFisico')}%, texto +${P.fisico * 100}%`);
  if (P.reducao && M.bonusEfeito(alvo, 'reducao') !== Math.round(P.reducao * 100)) e('redução de dano diferente do texto');
  if (P.drena && antes.ckAlvo - alvo.ck !== Math.round(alvo.st.ckMax * P.drena)) e(`drenou ${antes.ckAlvo - alvo.ck} de chakra, texto ${P.drena * 100}%`);
  if (P.vida && antes.vidaP - p.vida !== Math.ceil(p.st.vidaMax * P.vida)) e(`quem usa perdeu ${antes.vidaP - p.vida} de vida, texto ${P.vida * 100}%`);
  if (!P.vida && ataque && antes.vidaP !== p.vida) e('quem usa perdeu vida sem o texto dizer');
  if (P.projeteis && !/Projéteis 3|Projéteis [13] de/.test(txt)) e('projéteis não contam no golpe');
  if (P.tenketsu && M.tenketsuDe(i) !== P.tenketsu) e(`fechou ${M.tenketsuDe(i)} tenketsu, texto ${P.tenketsu}`);
  if (P.dado && !pv.atk.nota.some((x) => x.includes(nome))) e('bônus no dado do texto não entrou');
  if (P.perdeAcao && nome !== 'Shinranshin no Jutsu' && !i.perdeAcao) e('alvo não perde a ação do texto');
  if (P.clones && !(p.clones?.length || A.comb.some((c) => c.parceiro === 'clone'))) e('clone não existe na luta');
  if (P.mestre && !/↳[^\n]*mestre/i.test(txt)) e('falta o lembrete do que é do mestre');
  if (h.tipo === 'habil' && !/↳ /.test(txt)) e('utilidade sem lembrete do efeito');
  return { nome, rank: j[2], h, erros, custo, pede, dano, conds: i.cond.map((c) => `${c.n} ${c.t}`), alvo: alvo.id };
}

/* tudo que pode aparecer numa ficha: catálogo, nomes antigos, iniciais, guia de clã, marcos e técnica do mestre */
export function auditaTudo() {
  const fora = [], linhas = S.JT.map((j) => auditaJutsu(j));
  for (const l of linhas) for (const t of l.erros) fora.push(`${l.nome} (${l.rank}): ${t}`);
  for (const m of ['Iniciante', 'Avançado', 'Oculto II']) for (const j of S.JT) for (const t of auditaJutsu(j, m).erros) fora.push(`${j[1]} ${m}: ${t}`);
  const existe = (n) => !!S.JT.find((j) => j[1] === n);
  const nomes = new Set();
  for (const j of S.JT) { if (nomes.has(j[1])) fora.push('nome repetido no catálogo: ' + j[1]); nomes.add(j[1]); }
  for (const [v, n] of Object.entries(S.JT_ALIASES)) { if (!existe(n)) fora.push(`nome antigo ${v} aponta pra ${n}, que não existe`); else if (S.preset({ n: v }).nomeTec !== n) fora.push(`nome antigo ${v} não vira ${n}`); }
  for (const [c, L] of [...Object.entries(S.INI), ...Object.entries(S.GUIA_TECNICAS_CLA)]) for (const n of L) if (!existe(n)) fora.push(`${c}: ${n} não existe no catálogo`);
  for (const [o, T] of [['JT_FX', S.JT_FX], ['JT_TATICOS', S.JT_TATICOS], ['JT_EFEITOS', S.JT_EFEITOS], ['JT_TEXTO', S.JT_TEXTO], ['JT_DRENA', S.JT_DRENA], ['marcos', S.TECNICAS_COM_MARCO], ['afinados', S.CK_AFINADO], ['tenketsu', S.TENKETSU.golpes]])
    for (const n of Object.keys(T)) if (!existe(n)) fora.push(`${o}: ${n} não existe no catálogo`);
  for (const n of S.JT_RETIRADOS) if (existe(n)) fora.push(`${n} está retirado e no catálogo ao mesmo tempo`);
  return { linhas, fora };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const { linhas, fora } = auditaTudo();
  if (process.argv.includes('--tabela')) for (const l of linhas)
    console.log([l.nome, l.rank, l.h.tipo, l.h.elem || '-', `${l.custo} ck`, `${l.pede} ação`, l.dano ? `dano ${l.dano}` : '-', l.conds.join(', ') || '-', `recarga ${S.JT_TATICOS[l.nome]?.recarga || 0}`].join(' | '));
  console.log(`${linhas.length} jutsus conferidos em 4 maestrias. Divergências: ${fora.length}`);
  for (const t of fora) console.log(' - ' + t);
  process.exitCode = fora.length ? 1 : 0;
}
