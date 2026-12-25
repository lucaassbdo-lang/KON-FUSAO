/* Conta todo NPC dos bancos do site e o que falta em cada um. Rodar antes e depois da expansão.
   Uso: node ferramentas/auditoria/npcs.mjs [saida.json] */
import { writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { S, PERKS } from './base.mjs';
const { M } = S;
const RK = ['D', 'C', 'B', 'A', 'S'];
const temJt = (n) => S.JT.some((j) => j[1] === n) || !!(S.GOLPES_NPC && Object.hasOwn(S.GOLPES_NPC, n)); /* golpe de bicho e de capanga: tabela própria, resolvida pelo motor */
const rankDeNivel = (nv) => nv <= 10 ? 'D' : nv <= 25 ? 'C' : nv <= 45 ? 'B' : nv <= 70 ? 'A' : 'S';

/* cada jutsu é usado uma vez no motor, com chakra e ações de sobra: o comando que a ficha mostra precisa resolver */
export function testaJutsu(f, j) {
  const autor = S.lutadorDeFicha(f, 'a'), alvo = S.npc('Alvo', 60, 'shi', 'i'), amigo = S.npc('Aliado', 60, 'shi', 'a');
  autor.id = 'p'; alvo.id = 'i'; amigo.id = 'a'; autor.ck = autor.st.ckMax = 1e5; autor.st.acoes = 4; amigo.vida = Math.round(amigo.vida / 2);
  const cao = S.npc('Ninken', 20, 'tai', 'a'); Object.assign(cao, { id: 'n', mestreDe: 'p', parceiro: 'ninken' });
  const A = M.novaArena('auditoria'); A.comb = [autor, alvo, amigo, cao]; A.katonUsado = true; M.iniciar(A);
  let g = 0; while (M.daVez(A)?.id !== 'p' && g++ < 9) M.proximo(A);
  const h = S.presetJutsu(j), e = S.JT_EFEITOS[h.nomeTec] || {}, t = S.JT_TATICOS[h.nomeTec];
  const quem = t?.soProprio ? 'p' : ['cura', 'escudo', 'apoio'].includes(h.tipo) ? 'a' : h.tipo === 'habil' && !(e.drena || e.resiste) ? '' : 'i';
  const acao = { ...h, autor: 'p', alvos: quem ? [quem] : [], dAtk: 12 };
  if (h.tipo === 'habil') acao.custo = M.custo('jutsu', h.rank, autor, h.maestria, h.nomeTec);
  try { const r = M.agir(A, acao); return r.ok ? '' : r.erro; } catch (x) { return 'erro do motor: ' + x.message; }
}

function medeFicha(f) {
  const k = S.calc(f), L = [], C = S.CLAS.find((c) => c.id === f.cla), K = S.CLS.find((c) => c.id === f.cls);
  if (!C) L.push('clã inexistente: ' + f.cla); if (!K) L.push('classe inexistente: ' + f.cls);
  const gl = S.soma(f.livres), tl = S.livresTot(f), gc = S.soma(f.clsp), tc = S.clsTot(f);
  if (gl !== tl) L.push(`pontos livres ${gl} de ${tl} (${gl - tl > 0 ? '+' : ''}${gl - tl})`);
  if (gc !== tc) L.push(`pontos da classe ${gc} de ${tc}`);
  const perksRuins = Object.entries(f.perks || {}).filter(([n, v]) => !PERKS.has(n) || !(v >= 1 && v <= 3)).map(([n]) => n);
  if (!Object.keys(f.perks || {}).length) L.push('sem perks');
  if (perksRuins.length) L.push('perk órfã: ' + perksRuins.join(', '));
  if (k.fora) L.push(`${k.fora} ponto(s) de perk fora do limite`);
  if (k.prof - k.gasto > 0) L.push(`${k.prof - k.gasto} ponto(s) de perk sem gastar`);
  const js = f.jutsus || [], orfaos = js.filter((j) => !temJt(S.nomeJutsu(j.n))).map((j) => j.n);
  const apelidos = js.filter((j) => !temJt(j.n) && temJt(S.nomeJutsu(j.n))).map((j) => j.n);
  if (!js.length) L.push('sem jutsus'); if (orfaos.length) L.push('jutsu órfão: ' + orfaos.join(', '));
  if (!f.afin) L.push('sem afinidade');
  const bons = js.filter((j) => !orfaos.includes(j.n));
  const cat = (j) => S.infoJutsu(j.n), travados = bons.filter((j) => cat(j) && !(f.fora || {})[j.n] && !S.jtLiberado(cat(j), f)).map((j) => j.n);
  if (travados.length) L.push('jutsu que a própria ficha não libera (afinidade, clã ou marco): ' + travados.join(', '));
  const acima = bons.filter((j) => RK.indexOf(cat(j)?.[2] || j.r) > RK.indexOf(rankDeNivel(f.nivel))).map((j) => j.n);
  const falha = bons.map((j) => [j.n, testaJutsu(f, j)]).filter((x) => x[1]).map(([n, e]) => n + ': ' + e);
  if (falha.length) L.push('não resolve no motor: ' + falha.join(' | '));
  const ataque = bons.filter((j) => ['arma', 'jutsu', 'genjutsu', 'tecnica', 'controle'].includes(S.presetJutsu(j).tipo)).length;
  if (!ataque) L.push('nenhum jutsu ofensivo');
  if (!(f.itens || []).length && !f.equipamento && !f.natural) L.push('sem equipamento');
  if (f.cls === 'ken' && !f.equipamento) L.push('Kenjutsu sem arma de assinatura');
  if (f.cls === 'ken' && (+f.assin || 0) >= 1 && !(f.lamina || []).length) L.push('Kenjutsu sem Estilo da Lâmina montado');
  if (f.cls === 'kug' && !f.equipamento && !(f.parceiros || []).some((p) => p.tipo === 'marionete')) L.push('Kugutsu sem marionete');
  if (f.cla === 'inuzuka' && !(f.parceiros || []).some((p) => p.tipo === 'ninken')) L.push('Inuzuka sem ninken');
  if (['uchiha', 'hyuuga', 'chinoike'].includes(f.cla) && f.nivel >= 15 && !f.dj) L.push('dōjutsu do clã sem cadastro');
  if (f.assin === undefined && f.nivel >= 20) L.push('maestria da assinatura não informada (conta como Iniciante)');
  if (f.nivel >= 15 && !f.ctrl) L.push('sem controle de chakra');
  if (!f.funcao) L.push('sem função');
  if (!S.taticaNpc?.(f)) L.push('sem tática de combate');
  const vazios = Object.entries({ vida: k.vida, chakra: k.ck, soco: k.soco, arma: k.arma, jutsu: k.jut, genjutsu: k.gen, resistencia: k.res, acoes: k.acoes }).filter(([, v]) => !Number.isFinite(v)).map(([n]) => n);
  if (vazios.length) L.push('número inválido: ' + vazios.join(', '));
  return { lacunas: L, orfaos, apelidos, travados, acima, falha, ataque,
    numeros: { vida: Math.round(k.vida), chakra: Math.round(k.ck), soco: k.soco, arma: k.arma, jutsu: k.jut, genjutsu: k.gen, resistencia: k.res, acoes: k.acoes } };
}
export function auditaNpcs() {
  const R = [], sem = S.sementeCofre(), noCofre = (id) => sem.find((x) => x.id === 'sem-' + id);
  const poe = (o) => { o.faltaTotal = o.lacunas.length; R.push(o); };
  const ficha = (banco, chave, f, x = {}) => {
    const m = medeFicha(f), c = noCofre(chave), L = m.lacunas;
    const texto = f.texto || f.hist || x.texto || c?.texto || '', segredo = f.segredo || x.segredo || c?.segredo || '';
    if (!texto) L.push('sem texto'); if (!segredo) L.push('sem segredo'); if (!f.ret && !x.img && !S.RETRATOS?.[f.id]) L.push('sem retrato');
    if (!f.idade) L.push('sem idade');
    if (banco === 'campanha') { if (!c?.ficha && !(c && S.fichaDoItem?.(c))) L.push('o item do Cofre não leva a ficha: pela aba Cofre ele entra na arena como lutador genérico'); }
    const primeiro = f.nome.split(' ')[0]; if (!Object.keys(S.FALAS_NPC).some((n) => f.nome.includes(n) || n === primeiro) && !S.CENARIOS.some((s) => s.falas.some(([q]) => f.nome.includes(q)))) L.push('sem fala pronta');
    poe({ banco, id: f.id, nome: f.nome, tipo: 'ficha', nivel: f.nivel, patente: f.patente, vila: f.vila, cla: f.cla, classe: f.cls, afin: f.afin, assin: f.assin ?? null, jutsus: (f.jutsus || []).length, perks: Object.keys(f.perks || {}).length, textoLetras: texto.length, ...m });
  };
  for (const [k, f] of Object.entries(S.BANCO_FICHAS)) ficha(k.startsWith('c-') ? 'canon' : 'campanha', k, f);
  for (const x of S.BANCO_CANON2) ficha('canon2', x.nome, x.ficha, x);
  const origem = new Map(); for (const [g, L] of S.BANCO_NPC) for (const x of L) origem.set(x.id, g);
  for (const [g, lista] of S.BANCO_NPC) for (const x of lista) {
    const pronta = S.fichaDoModelo?.(x);
    if (pronta) { const m = medeFicha(pronta), L = m.lacunas; if (!x.segredo) L.push('sem segredo'); if (!x.texto) L.push('sem texto'); if (!S.RETRATOS?.[x.id]) L.push('sem retrato'); if (!S.fichaDoItem({ id: 'sem-' + x.id, pasta: 'ini', nv: x.nv, estilo: x.tipo, nome: x.nome })) L.push('pela aba Cofre entra como lutador genérico');
      poe({ banco: 'modelo', grupo: g, id: x.id, nome: x.nome, tipo: 'ficha', nivel: x.nv, rank: x.rank, classe: pronta.cls, funcao: pronta.funcao, afin: pronta.afin, chefe: x.chefe || 0, qtd: x.qtd || 1, jutsus: pronta.jutsus.length, perks: Object.keys(pronta.perks).length, textoLetras: (x.texto || '').length, ...m }); continue; }
    const L = ['perks: o modelo não tem nenhuma', 'sem função', 'sem tática de combate'], jt = x.jt || [], orfaos = jt.filter((n) => !temJt(S.nomeJutsu(n))), sumidos = jt.filter((n) => !temJt(n));
    const l = S.npc(x.nome, x.nv, x.tipo, 'i', x.chefe || 0, jt);
    if (!jt.length) L.push('sem jutsus (só o texto de "tecs")'); else L.push('jutsus só entram pelo menu Lutador da arena; pelo Cofre entra sem nenhum');
    if (sumidos.length) L.push('nome de jutsu fora do catálogo: ' + sumidos.join(', '));
    const rk = rankDeNivel(x.nv); if (rk !== x.rank && !(x.rank === 'S' && x.nv > 70)) L.push(`rank ${x.rank} com nível ${x.nv} (a régua dá ${rk})`);
    if (!x.segredo) L.push('sem segredo'); if (!x.texto) L.push('sem texto');
    L.push('sem clã, afinidade, equipamento, retrato e iniciativa próprios');
    const falha = jt.filter((n) => temJt(n)).map((n) => [n, testaJutsu({ ...l.fichaNpc, cls: x.tipo }, { n, m: 'Intermediário' })]).filter((z) => z[1]).map(([n, e]) => n + ': ' + e);
    if (falha.length) L.push('não resolve no motor: ' + falha.join(' | '));
    poe({ banco: 'modelo', grupo: g, id: x.id, nome: x.nome, tipo: 'modelo', nivel: x.nv, rank: x.rank, classe: x.tipo, chefe: x.chefe || 0, qtd: x.qtd || 1, tecs: x.tecs, jutsus: jt.length, perks: 0, textoLetras: (x.texto || '').length, lacunas: L, orfaos, falha,
      numeros: { vida: l.st.vidaMax, chakra: l.st.ckMax, soco: l.st.soco, arma: l.st.arma, jutsu: l.st.jut, genjutsu: l.st.gen, resistencia: l.st.res, acoes: l.st.acoes } });
  }
  /* gente que só existe em missão, cenário ou fala */
  const norm = (s) => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase(), conhecido = (n) => R.find((r) => r.tipo !== 'citado' && norm(r.nome).includes(norm(n)));
  const cita = new Map(), marca = (n, onde) => { if (!conhecido(n)) cita.set(n, [...new Set([...(cita.get(n) || []), onde])]); };
  for (const c of S.CENARIOS) { for (const i of c.inimigos) marca(i.cofre, 'cenário ' + c.id); for (const [q] of c.falas) marca(q, 'cenário ' + c.id); }
  for (const n of Object.keys(S.FALAS_NPC)) if (n !== 'Hokage') marca(n, 'FALAS_NPC');
  for (const [n, onde] of [['Kogane (ninken do Hayato)', 'banco.js sementeCofre'], ['Comerciante de ervas', 'missão sem-mis-1a'], ['Menino perdido', 'missão sem-mis-1a'], ['Mercador da fronteira', 'missão sem-mis-1b'], ['Construtor de pontes', 'missão arco-tazuna'], ['Esposa do daimyō e o gato', 'missão arco-gato'], ['Desertor do resgate', 'missão arco-resgate'], ['O Mascarado', 'extra3.js:127 (Cofre inicial)'], ['Examinador da Academia', 'extra3.js:127 (Cofre inicial)'], ['Velho da loja', 'loja-cena.js'], ['Chūnin renegado', 'vila-rep.js IMPREVISTOS'], ['Mercenário', 'vila-rep.js IMPREVISTOS'], ['Jōnin desertor', 'vila-rep.js IMPREVISTOS'], ['Assassino contratado', 'vila-rep.js IMPREVISTOS'], ['Membro da Akatsuki', 'vila-rep.js IMPREVISTOS'], ['ANBU estrangeiro', 'vila-rep.js IMPREVISTOS']]) cita.set(n, [onde]);
  /* quem ganhou ficha, item próprio ou modelo por trás deixa de ser só citado */
  const resolve = { 'Kogane (ninken do Hayato)': () => S.BANCO_FICHAS.hayato.parceiros?.length, 'Comerciante de ervas': 'npc-heiji', 'Menino perdido': 'npc-taro', 'Mercador da fronteira': 'npc-bunta', 'Construtor de pontes': 'npc-construtor', 'Esposa do daimyō e o gato': 'npc-daimyo', 'Examinador da Academia': 'npc-examinador', 'Velho da loja': 'npc-genpachi', 'Chūnin renegado': 'ninja-desertor', 'Mercenário': 'ronin', 'Jōnin desertor': 'nevoa', 'Assassino contratado': 'fl-assassino', 'Membro da Akatsuki': 'fl-desertorS', 'ANBU estrangeiro': 'kn-anbu' };
  for (const n of [...cita.keys()]) { const r = resolve[n]; if (r && (typeof r === 'function' ? r() : S.NPC_CIVIL?.[r] || S.NPC_KIT?.[r])) cita.delete(n); }
  for (const id of Object.keys(S.NPC_CIVIL || {})) { const c = S.NPC_CIVIL[id], L = []; if (!c.pede?.length) L.push('civil sem utilidade'); if (c.pede?.some(([o, at, dt, preco, falha]) => !o || !preco || (dt && (!S.ATR.some((a) => a.k === at) || !falha)))) L.push('resolução incompleta'); poe({ banco: 'civil', id, nome: S.sementeCivis().find((x) => x.id === 'sem-' + id).nome, tipo: 'civil', lacunas: L }); }
  for (const [nome, onde] of cita) poe({ banco: 'citado', id: null, nome, tipo: 'citado', onde, lacunas: ['sem ficha, sem item próprio no Cofre'] });
  return R;
}
export function resumo(R) {
  const conta = (f) => R.filter(f).length, por = (campo) => R.reduce((o, r) => { o[r[campo]] = (o[r[campo]] || 0) + 1; return o; }, {});
  const temL = (re) => R.filter((r) => r.lacunas.some((l) => re.test(l))).length;
  return { total: R.length, porBanco: por('banco'), porTipo: por('tipo'), comFichaCompletaDeCombate: conta((r) => r.tipo === 'ficha'),
    lacunas: Object.fromEntries([['jutsu órfão', /jutsu órfão|fora do catálogo/], ['perk órfã', /perk órfã/], ['perk fora do limite', /de perk fora/], ['perk sem gastar', /perk sem gastar/], ['pontos livres errados', /^pontos livres/], ['pontos da classe errados', /^pontos da classe/], ['sem perks', /sem perks|nenhuma$/], ['sem jutsus', /^sem jutsus/], ['jutsu travado na própria ficha', /não libera/], ['jutsu não resolve', /não resolve/], ['nenhum ofensivo', /nenhum jutsu ofensivo/], ['sem afinidade', /sem afinidade|sem clã, afinidade/], ['sem equipamento', /sem equipamento|equipamento, retrato/], ['Kenjutsu sem arma', /arma de assinatura/], ['Kugutsu sem marionete', /sem marionete/], ['Inuzuka sem ninken', /sem ninken/], ['dōjutsu sem cadastro', /dōjutsu do clã/], ['sem controle de chakra', /controle de chakra/], ['sem função', /sem função/], ['sem tática', /sem tática/], ['número inválido', /número inválido/], ['civil incompleto', /civil sem|resolução incompleta/], ['sem segredo', /sem segredo/], ['sem texto', /sem texto/], ['sem retrato', /sem retrato|retrato e/], ['sem idade', /sem idade/], ['sem fala', /sem fala/], ['Cofre entra genérico', /genérico$|pelo Cofre entra sem|sem jutsus \(só/]].map(([n, re]) => [n, temL(re)])) };
}
if (import.meta.url === pathToFileURL(process.argv[1] || '').href) {
  const R = auditaNpcs(), r = resumo(R);
  if (process.argv[2]) writeFileSync(process.argv[2], JSON.stringify({ base: 'fonte/ em ' + new Date().toISOString().slice(0, 10), resumo: r, npcs: R }, null, 1));
  console.log(JSON.stringify(r, null, 1));
}
