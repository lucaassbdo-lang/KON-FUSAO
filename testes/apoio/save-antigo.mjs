/* Cópia realista de um save de antes da expansão, pra testar migração.
   Tudo aqui é inventado pro teste: usa os nomes da mesa, mas não é o save de ninguém e não traz segredo de campanha.

   saveAntigo()          -> { local: {chave: objeto}, blobs: {chave: objeto} }   sempre igual (relógio fixo)
   localStorageDe(save)  -> { chave: texto }   pronto pra localStorage.setItem
   lojaMemoria(save)     -> loja de mentira do Netlify Blobs (get, set, setJSON, getWithMetadata, getMetadata, delete)
   CONTAS                -> perfil e prova dos players e a chave do mestre, pra chamar as funções do servidor
   Linha de comando:  node testes/apoio/save-antigo.mjs saida.json [local|blobs]

   O que tem de antigo de propósito (cada item já deu ou pode dar problema numa migração):
   · ficha sem apar, sem npc, sem eq/origem no equipamento, sem ctrl, sem lamina, sem _base;
   · número guardado como texto (nivel, q), nome antigo de jutsu (Hyōhari, Kikaichū Kabe), jutsu criado pelo mestre fora do catálogo;
   · arma de assinatura já batizada (Kyoko), marionete de assinatura e parceiro avulso (Luan), arma da loja vestida (Shiro);
   · ficha sem dono (Tsubaki), ficha de outra mesa (Luan), lesões e notas do mestre;
   · arena no meio da rodada 3, com condição em texto solto, registro em texto solto, combatente escondido e clone de NPC sem ficha;
   · Cofre com oculto:true (formato velho) ao lado de ver:"nome", missão paga, item sem campo nenhum opcional, arco importado;
   · loja editada pelo mestre com estoque e item fora da vitrine, sem dia nem compras;
   · jornal com edição publicada, rascunho e edição marcada pra sair depois. */
import { createHash } from 'node:crypto';
import { writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

export const AGORA = Date.parse('2026-12-20T22:00:00-03:00');
const T = (h) => AGORA - h * 36e5;
const perfil = (n) => 'u' + String(n).repeat(16), prova = (c) => c.repeat(64);
export const CONTAS = {
  shiro: { id: perfil(1), prova: prova('a'), apelido: 'kyo' }, kyomi: { id: perfil(2), prova: prova('b'), apelido: 'mio' },
  kyoko: { id: perfil(3), prova: prova('c'), apelido: 'koko' }, luan: { id: perfil(4), prova: prova('d'), apelido: 'lu' },
  mestre: { chave: 'chave-de-teste-do-mestre-0001' },
};
const j = (n, m = 'Iniciante', a = 0, ma = 0, x = {}) => ({ n, m, a, ma, ...x });
const comum = (o) => ({ vila: 'Konoha', patente: 'Genin', idade: '12', ret: '', vidaAt: null, ckAt: null, inv: '', hist: '', bio: '', parc: '', alem: '', morto: false, iniOk: 1, romp: 0, pkExtra: 0, xp: 0, itens: [], ganhos: [], pedidos: [], rel: [], ...o });

export function fichasAntigas() {
  return [
    comum({ id: 'fsv-shiro', nome: 'Shiro', cla: 'aburame', cls: 'nin', nivel: 17, afin: 'Fūton · Suiton', time: 'Time 4', dono: CONTAS.shiro.id, donoNome: 'kyo', em: T(30),
      livres: { con: 15, cha: 18, men: 18 }, clsp: { nin: 30 }, perks: { 'Controle Refinado': 3 }, est: { kanji: '蟲', cor: '#4b5a38' },
      jutsus: [j('Hijutsu: Mushidama', 'Intermediário', 100, 35), j('Mushi Bunshin', 'Iniciante', 80, 0), j('Kikaichū Kabe', 'Iniciante', 20), j('Daitoppa', 'Iniciante', 100, 90)],
      ryo: 3200, xp: 210, vidaAt: 2900, ckAt: 1400, ctrl: { ramo: 'refino', m: 0 },
      itens: [{ n: 'Kunai', q: '6', t: 'arma' }, { n: 'Tantō', q: 1, t: 'arma', loja: { id: 'arm-tanto', cat: 'arma', rank: 'D', at: 'agi', peso: 1, prop: 'precisa' } }, { n: 'Papel explosivo (pacote com 3)', q: 2, t: 'selo', loja: { id: 'per-explosivo', cat: 'pergaminho', rank: 'D', dano: 189 } }],
      equipArma: 'Tantō', rep: { v: 14, hist: [{ v: 3, m: 'Missão D: O gato fujão', em: T(200) }] },
      rel: [{ nome: 'Kyomi', tipo: 'amigo', af: 40, nota: 'Parceira de time' }, { nome: 'Sensei', tipo: 'sensei', af: 20 }],
      ganhos: [{ em: T(200), tipo: 'ryo', valor: 1500, motivo: 'Missão: O gato fujão' }] }),
    comum({ id: 'fsv-kyomi', nome: 'Kyomi', cla: 'kaguya', cls: 'nin', nivel: '16', afin: 'Raiton', time: 'Time 4', dono: CONTAS.kyomi.id, donoNome: 'mio', em: T(28),
      livres: { cha: 10, nin: 10, men: 10, gen: 8, agi: 10 }, clsp: {}, perks: { Ruptura: 1, Kai: 1, 'Memória Fotográfica': 1 },
      jutsus: [j('Konoha Reppu'), j('Tsubaki no Mai', 'Intermediário', 100, 10), j('Raijū Tsuiga'), j('Passo do Osso Quieto', 'Iniciante', 40, 0, { r: 'C', tipo: 'tecnica', e: 'Técnica própria criada pelo mestre. Golpe baixo com lâmina de osso.' })],
      ryo: 900, lesoes: [{ n: 'Braço ferido', desc: 2, em: T(50) }], ferida: 2, vidaAt: 1800, ckAt: 700, notasMestre: [{ t: 'Nota de teste do mestre', em: T(49), luta: 'Treino' }], marcosLinhagem: ['camelia'], linhagem: [] }),
    comum({ id: 'fsv-kyoko', nome: 'Kyoko', cla: 'yuki', cls: 'ken', nivel: 14, afin: 'Suiton · Fūton', time: 'Time 4', dono: CONTAS.kyoko.id, donoNome: 'koko', em: T(26), assin: 1, lamina: ['rapido'],
      livres: { cha: 11, con: 20, nin: 1 }, clsp: { agi: 30 }, perks: { 'Gume de Aço': 1 }, jutsus: [j('Mizu Bunshin'), j('Hyōhari', 'Iniciante', 60), j('Kawarimi', 'Intermediário', 100, 50)],
      equipamento: { tipo: 'arma', nome: 'Geada Fina', modelo: 'Katana', material: 'Aço do País do Ferro', alcance: 'Corpo a corpo', propriedade: 'precisa', detalhes: 'Guarda redonda, presente da avó.' },
      ryo: 4100, itens: [{ n: 'Antídoto', q: 1, t: 'remédio', loja: { id: 'rem-antidoto', cat: 'remedio', rank: 'D' } }],
      treinoLib: { id: 't1', em: T(20) }, treinoRes: { lib: 't1', tipo: 'jut', alvo: 'Kawarimi', d: 15, bn: 0, tot: 15, dt: 12, r: 'ok', nota: '', em: T(19) } }),
    comum({ id: 'fsv-luan', nome: 'Luan', cla: 'semcla', cls: 'kug', nivel: 13, afin: 'Doton', time: 'Time 12', mesa: '2', dono: CONTAS.luan.id, donoNome: 'lu', em: T(24),
      livres: { cha: 20, men: 30, con: 15 }, clsp: { cha: 10, men: 15, nin: 5 }, perks: { 'Reserva Profunda': 1 }, jutsus: [j('Bunshin'), j('Doryūheki'), j('Kawarimi')],
      equipamento: { tipo: 'marionete', nome: 'Dona Lua', modelo: 'Ataque', material: 'Cipreste', alcance: '10 m', propriedade: 'perfurante', detalhes: 'Lâmina no antebraço.' },
      parceiros: [{ id: 'pc-corvo', nome: 'Corvo Manso', tipo: 'invocacao', nv: 6, cls: 'tai', ret: '', notas: 'Voa e avisa.', molde: 'corvo', at: { agi: 40, tai: 20 } }], ryo: 1200 }),
    comum({ id: 'fsv-tsubaki', nome: 'Tsubaki', cla: 'haruno', cls: 'iya', nivel: 14, afin: 'Katon', time: 'Time 12', em: T(22),
      livres: { tai: 6, con: 12, men: 14, nin: 10 }, clsp: { nin: 15, cha: 11, men: 4 }, perks: { 'Respiração de Chakra': 1, 'Mão Dupla': 1, 'Memória Fotográfica': 1 },
      jutsus: [j('Shōsen', 'Intermediário', 100, 70), j('Chakra no Mesu', 'Iniciante', 30), j('Hibashiri')], ryo: 650, inv: 'Bandagem\nDiário da avó',
      pedidos: [{ id: 'pd1', em: T(23), tipo: 'treino', txt: 'Treino de cura com a sensei', st: 'pendente' }] }),
  ];
}

const st = (o) => ({ vidaMax: 3000, ckMax: 2000, acoes: 1, soco: 150, arma: 200, jut: 400, gen: 100, cura: 0, res: 15, tai: 15, agi: 15, con: 15, cha: 15, nin: 20, genA: 5, men: 5, nivel: 14, cls: 'nin', cla: 'semcla', assin: 0, perks: {}, ...o });
const comb = (id, nome, lado, s, o = {}) => ({ id, nome, lado, chefe: false, dono: null, ret: '', cor: '', kanji: '忍', fichaId: null, mestreDe: null, parceiro: '', nv: s.nivel || 14, st: s, vida: s.vidaMax, ck: s.ckMax,
  escudo: { v: 0, t: 0 }, cond: [], seq: 0, caido: false, impeto: 0, oculto: false, marcas: {}, adapt: {}, postura: '', planos: 0, buffs: [], efeitos: [], recargas: {}, modo: null, quedas: 0, usos: {}, ...o });
export function arenaAntiga() {
  const F = fichasAntigas();
  return { id: 'asv1', nome: 'Emboscada na trilha', rodada: 3, ini: 'a', vez: 1, rev: 41, auto: true, lib: ['c-kyomi'],
    ordem: ['c-shiro', 'c-kyomi', 'c-kyoko', 'c-band', 'c-vulto'],
    comb: [
      comb('c-shiro', 'Shiro', 'a', st({ cla: 'aburame', nivel: 17, vidaMax: 3600, ckMax: 4000, jut: 1134, perks: { 'Controle Refinado': 3 }, ctrl: { ramo: 'refino', m: 0 } }), { fichaId: F[0].id, dono: CONTAS.shiro.id, vida: 2900, ck: 1400, time: 'Time 4', itens: [{ id: 'fi0', n: 'Kunai', nota: 'arma', usos: 6, q0: 6, cat: '' }], fadiga: { n: 'Daitoppa', k: 2 } }),
      comb('c-kyomi', 'Kyomi', 'a', st({ cla: 'kaguya', nivel: 16, vidaMax: 3600, ckMax: 1500 }), { fichaId: F[1].id, dono: CONTAS.kyomi.id, vida: 1800, ck: 700, cond: ['Sangrando', { n: 'Encharcado (Suiton)', t: 99 }], lesoes: ['Braço ferido'], time: 'Time 4' }),
      comb('c-kyoko', 'Kyoko', 'a', st({ cla: 'yuki', cls: 'ken', assin: 1, nivel: 14, arma: 470, equipamento: { tipo: 'arma', nome: 'Geada Fina', propriedade: 'precisa' } }), { fichaId: F[2].id, dono: CONTAS.kyoko.id, time: 'Time 4', recargas: { 'Nehan Shōja': 1 } }),
      comb('c-band', 'Bandido armado', 'i', st({ cls: 'ken', nivel: 8, vidaMax: 3100, arma: 280 }), { vida: 900, kanji: '賊', cofreId: 'sv-band', notas: 'Foge com metade da vida.' }),
      comb('c-vulto', 'Vulto na copa', 'i', st({ nivel: 20 }), { escondido: true }),
    ],
    log: ['Começou a luta.', { t: '刃 Shiro usa Jutsu C (Daitoppa) em Bandido armado.', em: T(1), r: 2 }, { t: '▶ Vez de Kyomi.', em: T(0.9), r: 3 }],
    mesa: { w: 30, h: 18, cel: 50, m: 1.5, grade: 'quad', fundo: 'assets/bm-floresta.webp', escuro: 0, pos: { 'c-shiro': { x: 200, y: 300 }, 'c-kyomi': { x: 260, y: 340 }, 'c-kyoko': { x: 240, y: 260 }, 'c-band': { x: 500, y: 300 }, 'c-vulto': { x: 620, y: 200 } }, terreno: [{ k: 'cob', x: 300, y: 200, r: 90 }], clima: { t: 'chuva', h: 'tarde' } },
    placar: { 'c-shiro': { d: 2200, k: 0, c: 0 } }, ultGolpe: { autor: 'c-shiro', nome: 'Shiro', lado: 'a', time: 'Time 4', alvo: 'c-band', rodada: 3 } };
}
export function cofreAntigo() {
  return { semente: 3, xp: { pote: 80, fontes: [{ n: 'Bandido de estrada', xp: 60, em: T(100), luta: 'Trilha', k: 'a0|c1' }] },
    mural: { avisos: [{ id: 'av1', t: 'Festival', txt: 'Lanternas na sexta.', em: T(70) }], times: { 'Time 4': { sensei: 'Reina' }, 'Time 12': { sensei: 'Arthur' } }, sessao: { quando: 'sábado, 20h', txt: '' }, lojas: {}, locItens: {} },
    itens: [
      { id: 'sv-exam', pasta: 'ind', nome: 'Examinador da Academia', img: '', tags: 'Konoha · chunin', texto: 'Aplica o exame de formatura.', segredo: '' },
      { id: 'sv-oculto', pasta: 'ind', nome: 'Pessoa escondida (formato velho)', oculto: true, texto: 'Não pode chegar ao player.', segredo: 'Texto de teste' },
      { id: 'sv-nome', pasta: 'ini', nome: 'Só o nome aparece', ver: 'nome', rank: 'B', nv: 30, estilo: 'nin', texto: 'Texto que o player não lê.', segredo: 'Texto de teste', rec: 5000 },
      { id: 'sv-band', pasta: 'ini', nome: 'Bandido armado', ver: 'tudo', rank: 'D', nv: 8, estilo: 'ken', qtd: 2, texto: 'O que segura a espada no bando.', segredo: '', tecs: 'Espada enferrujada' },
      { id: 'sv-mis', pasta: 'mis', nome: 'O gato fujão', ver: 'tudo', rank: 'D', st: 'concluida', data: 'Sessão 2', ryo: 1500, niveis: 0, part: ['fsv-shiro'], texto: 'Achar o gato.', segredo: '', relatorio: 'Achado no telhado.', pago: T(200) },
      { id: 'sv-mis2', pasta: 'mis', nome: 'Entrega no posto', ver: 'nome', rank: 'D', st: 'aberta', ryo: 2000, niveis: 1, part: [], texto: 'Levar a carga.', segredo: 'Texto de teste', mesa: '2' },
      { id: 'sv-minimo', pasta: 'not', nome: 'Item sem mais nada' },
    ],
    arcos: { 'arco-teste': { em: T(90), c: { formato: 'konfusao-arco', versao: 1, id: 'arco-teste', nome: 'Arco de teste', arco: 'Arco 0', time: 'Time 4', rank: 'C', contadores: [{ id: 'tensao', n: 'Tensão', ini: 0 }], estado: [['Ponte aberta', true]], pessoas: [{ id: 'guia', n: 'Guia da trilha', papel: 'civil', cofre: { pasta: 'ind', texto: 'Guia.' } }], docs: [{ id: 'carta', n: 'Carta', texto: 'Oi.' }], lugares: [{ id: 'posto', n: 'Posto' }], atos: [], lutas: [], finais: [] },
      e: { cont: { tensao: 2 }, horas: 5, seloRompido: false, estado: { 'Ponte aberta': false }, check: { a1: 1 }, disp: { carta: 1 }, cena: 'c2', final: '', notas: 'Paramos no posto.', hist: [{ t: T(90), x: 'Chegaram ao posto' }], rota: '' } } } };
}
export function jornalAntigo() {
  const m = (id, sec, tit, dest) => ({ id, sec, tit, sub: '', txt: 'Texto da matéria.\n\nSegundo parágrafo.', img: '', dest: !!dest });
  return { edicoes: [
    { id: 'edsv1', num: 1, data: '01/12/2026', pub: true, preco: 5, materias: [m('m1', 'vila', 'Nova turma de genin', 1), m('m2', 'boato', 'Lámen novo')] },
    { id: 'edsv2', num: 2, data: '18/12/2026', pub: false, preco: 5, materias: [m('m3', 'missao', 'Rascunho que o player não pode ler', 1)] },
    { id: 'edsv3', num: 3, data: '30/12/2026', pub: true, sai: Date.parse('2099-12-30T12:00:00-03:00'), preco: 5, materias: [m('m4', 'vila', 'Marcada pra depois', 1)] }] };
}
export function lojaAntiga() {
  return { dono: { nome: 'Velho Genpachi' }, itens: [
    { id: 'arm-kunai', cat: 'arma', n: 'Kunai reforçada', rank: 'D', preco: 400, at: 'agi', prop: '', txt: 'Aço temperado.' },
    { id: 'arm-tanto', cat: 'arma', n: 'Tantō', rank: 'D', preco: 900, at: 'agi', prop: 'precisa', txt: 'Lâmina curta.', estoque: 1 },
    { id: 'ard-malha', cat: 'armadura', n: 'Malha ninja', rank: 'D', preco: 600, pesada: false, txt: 'Fio de aço.' },
    { id: 'rem-antidoto', cat: 'remedio', n: 'Antídoto', rank: 'D', preco: 400, q: 1, txt: 'Tira o Envenenado.', estoque: 0 },
    { id: 'fer-fumaca', cat: 'ferramenta', n: 'Bomba de fumaça', rank: 'D', preco: 200, q: 1, txt: 'Cobre a fuga.' },
    { id: 'lj-caneca', cat: 'ferramenta', n: 'Caneca do velho', rank: 'D', preco: 50, q: 1, txt: 'Item criado pelo mestre.', off: true, nvMin: 5 }] };
}
const cronica = () => ({ arcos: [{ id: 'arco1', titulo: 'Os Novos Genin', sub: 'Arco 1', capa: 'assets/academia.webp', cor: '#4cc3ff', sessoes: [{ id: 's1', num: 1, titulo: 'Primeiro dia', data: '29/11/2026', capa: '', resumo: 'O time se conhece.', log: '# Campo 3\nShiro:: Bom dia.' }] }] });
const mapa = () => ({ pins: { mundo: [{ id: 'p0', x: 40, y: 40, t: 'nota', n: 'Ponto do mapa velho', d: '' }], konoha: [{ id: 'p2', x: 17.6, y: 51.7, t: 'missao', n: 'Academia Ninja', d: '' }], suna: [] } });

export function saveAntigo() {
  const fichas = fichasAntigas(), arquivos = cofreAntigo(), jornal = jornalAntigo(), loja = lojaAntiga(), arena = arenaAntiga(), copia = (o) => JSON.parse(JSON.stringify(o));
  const doc = (v, h = 20) => ({ v, em: T(h) });
  const local = { 'konfusao.fichas': fichas, 'konfusao.cfg': { som: false, semIntro: 1, tutorial: 1, donoVisto: 1, loginAdiado: 1, perfil: { id: CONTAS.shiro.id, apelido: 'kyo' } }, 'konfusao.arquivos': arquivos, 'konfusao.jornal': jornal, 'konfusao.loja': loja,
    'konfusao.arena': arena, 'konfusao.cronica': cronica(), 'konfusao.mapa': mapa(), 'konfusao.caderno': { itens: [{ id: 'cd1', pasta: 'meu', nome: 'Minha nota', texto: 'Só neste aparelho.', ver: 'tudo' }] }, 'konfusao.segredos': { gato: 1 } };
  const sha = (t) => createHash('sha256').update(t).digest('hex'), blobs = {
    'dados:fichas': { v: fichas, apagadas: { 'fsv-velha': T(500) }, em: T(20) }, 'dados:arquivos': { v: arquivos, em: T(20), rev: T(20) }, 'dados:jornal': doc(jornal), 'dados:loja': doc(loja), 'dados:cronica': doc(cronica()), 'dados:mapa': doc(mapa()), 'dados:doujutsus': doc({ itens: [] }),
    arena: { s: JSON.stringify(arena), rev: 41, em: T(1) }, mesas: { nomes: { 1: 'Mesa 1', 2: 'Mesa 2' }, perfis: { [CONTAS.shiro.id]: ['1'], [CONTAS.kyomi.id]: ['1'], [CONTAS.kyoko.id]: ['1'], [CONTAS.luan.id]: ['2'] } },
    'mestre:aparelhos': [{ h: sha('kf-mestre:' + CONTAS.mestre.chave), nome: 'Teste', em: T(900) }],
    ...Object.fromEntries(Object.values(CONTAS).filter((c) => c.id).map((c) => ['credencial:' + c.id, { hash: sha(c.prova) }])) };
  for (const k of ['fichas', 'arquivos', 'jornal', 'loja', 'cronica', 'mapa', 'doujutsus']) blobs['rev:' + k] = T(20);
  return copia({ local, blobs });
}
export const localStorageDe = (s = saveAntigo()) => Object.fromEntries(Object.entries(s.local).map(([k, v]) => [k, JSON.stringify(v)]));
export function lojaMemoria(s = saveAntigo()) {
  const D = new Map(Object.entries(s.blobs).map(([k, v]) => [k, { t: typeof v === 'object' ? JSON.stringify(v) : String(v), etag: 'e0', metadata: v?.rev !== undefined ? { rev: v.rev } : {} }]));
  let n = 0;
  const le = (r, o) => (o?.type === 'json' ? JSON.parse(r.t) : r.t);
  const poe = (k, t, o = {}) => { const a = D.get(k); if (o.onlyIfNew && a || o.onlyIfMatch && a?.etag !== o.onlyIfMatch) return { modified: false }; D.set(k, { t, etag: 'e' + ++n, metadata: o.metadata || {} }); return { modified: true, etag: 'e' + n }; };
  return { mapa: D, le: (k) => (D.has(k) ? JSON.parse(D.get(k).t) : null), get: async (k, o) => (D.has(k) ? le(D.get(k), o) : null), set: async (k, v, o) => poe(k, String(v), o), setJSON: async (k, v, o) => poe(k, JSON.stringify(v), o), delete: async (k) => { D.delete(k); },
    getMetadata: async (k) => (D.has(k) ? { etag: D.get(k).etag, metadata: D.get(k).metadata } : null), getWithMetadata: async (k, o) => (D.has(k) ? { data: le(D.get(k), o), etag: D.get(k).etag, metadata: D.get(k).metadata } : null) };
}
/* cabeçalhos e corpo pra chamar as funções como cada pessoa */
export const como = (q) => (q === 'mestre' ? { headers: { authorization: 'Bearer ' + CONTAS.mestre.chave }, corpo: { mestre: CONTAS.mestre.chave } } : { headers: { 'x-mesa-perfil': CONTAS[q].id, 'x-mesa-prova': CONTAS[q].prova }, corpo: { perfil: CONTAS[q].id, prova: CONTAS[q].prova } });

if (import.meta.url === pathToFileURL(process.argv[1] || '').href) {
  const s = saveAntigo(), o = process.argv[3] === 'local' ? localStorageDe(s) : process.argv[3] === 'blobs' ? s.blobs : s;
  if (!process.argv[2]) console.log(JSON.stringify(o, null, 1)); else { writeFileSync(process.argv[2], JSON.stringify(o, null, 1)); console.log('save antigo em ' + process.argv[2]); }
}
