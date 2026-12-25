/* ===== LOJA NINJA: catálogo, escala e compra =====
   Mesmo arquivo no site e no servidor (catalogo-inicial.mjs): o preço e o efeito que o player vê
   são os mesmos que o servidor confere na hora de descontar o ryō.

   Escala (a mesma fórmula de dano do resto do sistema):
   · Arma: 10 × atributo da arma × peso do rank. A kunai comum (rank D) é o peso 1, que é o que todo mundo já tem sem comprar nada.
   · Armadura: soma Constituição × multiplicador do rank na resistência. Armadura pesada dá −1 no dado de Desviar.
   · Pergaminho selado: guarda um jutsu feito por outro ninja. Dano = 18 × Ninjutsu de quem selou × peso do rank (igual a um jutsu).
   · Livro: vira um pedido de aprendizado pro mestre (só o mestre ensina jutsu). O livro fica na bolsa. */
const LOJA_CATS = {
  arma:      { n: 'Armas',       kj: '刃', t: 'arma' },
  armadura:  { n: 'Armaduras',   kj: '鎧', t: 'armadura' },
  livro:     { n: 'Livros',      kj: '書', t: 'livro' },
  pergaminho:{ n: 'Pergaminhos', kj: '巻', t: 'selo' },
  ferramenta:{ n: 'Ferramentas', kj: '具', t: 'ferramenta' },
  remedio:   { n: 'Remédios',    kj: '薬', t: 'remédio' },
};
const LOJA_RANKS = ['D', 'C', 'B', 'A', 'S'];
const LOJA_PESO_ARMA = { D: 1, C: 1.1, B: 1.2, A: 1.35, S: 1.5 };
const LOJA_ARMADURA = { D: 1, C: 2, B: 3, A: 4, S: 5 };
const LOJA_RK = { D: .7, C: 1, B: 1.2, A: 1.5, S: 2 };          /* igual ao peso de rank dos jutsus */
const LOJA_NJ_SELO = { D: 15, C: 25, B: 40, A: 60, S: 80 };      /* Ninjutsu de quem selou o pergaminho */
const LOJA_PRECO = { D: 500, C: 2500, B: 8000, A: 25000, S: 80000 }; /* preço de referência por rank */
const LOJA_ATR = { agi: 'Agilidade', tai: 'Taijutsu', cha: 'Chakra' };
const LOJA_PROP = {
  precisa: ['Precisa', '+1 no dado de ataque com ela.'],
  perfurante: ['Perfurante', 'Ignora 10% da resistência.'],
};
const LOJA_CONDS = ['', 'Sangrando', 'Derrubado', 'Cego', 'Amedrontado', 'Preso', 'Envenenado'];

const LOJA_EF = ['antidoto', 'estanca', 'vida', 'ck', 'escudo']; /* efeito de item que o motor resolve sozinho (usaItem) */

const danoPergaminho = rank => Math.round(18 * (LOJA_NJ_SELO[rank] || 25) * (LOJA_RK[rank] || 1));

/* catálogo de fábrica: o mestre muda tudo (nome, rank, preço, texto, estoque) e pode criar itens novos */
const LOJA_BASE = [
  /* armas */
  { id: 'arm-kunai', cat: 'arma', n: 'Kunai reforçada', rank: 'D', preco: 400, at: 'agi', prop: '', txt: 'Aço temperado de Konoha. Não quebra no primeiro bloqueio.' },
  { id: 'arm-tanto', cat: 'arma', n: 'Tantō', rank: 'D', preco: 900, at: 'agi', prop: 'precisa', txt: 'Lâmina curta de ANBU, boa pra golpe rápido.' },
  { id: 'arm-bo', cat: 'arma', n: 'Bastão de ferro (Bō)', rank: 'C', preco: 2200, at: 'tai', prop: '', txt: 'Pesado. Bate com a força do corpo, não com a velocidade.' },
  { id: 'arm-wakizashi', cat: 'arma', n: 'Wakizashi', rank: 'C', preco: 2500, at: 'agi', prop: '', txt: 'Espada curta de guarda-costas.' },
  { id: 'arm-kusarigama', cat: 'arma', n: 'Kusarigama', rank: 'C', preco: 3000, at: 'agi', prop: 'precisa', txt: 'Foice com corrente: alcança de longe e prende a arma do outro.' },
  { id: 'arm-laminas', cat: 'arma', n: 'Lâminas de chakra', rank: 'B', preco: 11000, at: 'cha', prop: 'perfurante', txt: 'Soqueiras de metal que conduzem chakra. Escala no Chakra de quem usa.' },
  { id: 'arm-katana', cat: 'arma', n: 'Katana', rank: 'B', preco: 9000, at: 'agi', prop: 'precisa', txt: 'Forjada no País do Ferro. Corte limpo, guarda firme.' },
  { id: 'arm-espadao', cat: 'arma', n: 'Espadão da Névoa', rank: 'A', preco: 28000, at: 'tai', prop: 'perfurante', txt: 'Lâmina larga no estilo dos Sete Espadachins. Pede braço forte.' },
  { id: 'arm-nodachi', cat: 'arma', n: 'Nodachi de mestre ferreiro', rank: 'A', preco: 30000, at: 'agi', prop: 'precisa', txt: 'Espada longa feita sob medida. Uma por ano sai da forja.' },
  { id: 'arm-lendaria', cat: 'arma', n: 'Lâmina lendária', rank: 'S', preco: 90000, at: 'agi', prop: 'perfurante', txt: 'Peça única. O mestre decide a história, o nome e quem vende.' },
  /* armaduras */
  { id: 'ard-malha', cat: 'armadura', n: 'Malha ninja', rank: 'D', preco: 600, pesada: false, txt: 'Tecido de fio de aço por baixo da roupa.' },
  { id: 'ard-iwa', cat: 'armadura', n: 'Placas de Iwa', rank: 'C', preco: 2200, pesada: true, txt: 'Barata e dura, mas pesa nas pernas.' },
  { id: 'ard-chunin', cat: 'armadura', n: 'Colete tático de Chunin', rank: 'C', preco: 3000, pesada: false, txt: 'Bolsos pra pergaminho e placas leves no peito.' },
  { id: 'ard-samurai', cat: 'armadura', n: 'Armadura de samurai', rank: 'B', preco: 8000, pesada: true, txt: 'Laca e aço do País do Ferro.' },
  { id: 'ard-jounin', cat: 'armadura', n: 'Colete de Jounin', rank: 'B', preco: 12000, pesada: false, txt: 'Fibra reforçada com chakra. Não atrapalha o movimento.' },
  { id: 'ard-cla', cat: 'armadura', n: 'Armadura de clã guerreiro', rank: 'A', preco: 25000, pesada: true, txt: 'Do tempo das guerras de clã. Pesada e quase impossível de furar.' },
  { id: 'ard-manto', cat: 'armadura', n: 'Manto selado', rank: 'A', preco: 40000, pesada: false, txt: 'Selos de proteção costurados no forro.' },
  { id: 'ard-lendaria', cat: 'armadura', n: 'Armadura lendária', rank: 'S', preco: 90000, pesada: true, txt: 'Peça única. O mestre decide de quem foi.' },
  /* livros de técnica */
  { id: 'liv-kawarimi', cat: 'livro', n: 'Cartilha da Academia: Kawarimi', rank: 'D', preco: 500, jt: 'Kawarimi', txt: 'A troca de lugar que todo genin aprende primeiro.' },
  { id: 'liv-fuunyu', cat: 'livro', n: 'Selos básicos: Fūnyū no Jutsu', rank: 'D', preco: 600, jt: 'Fūnyū no Jutsu', txt: 'Guardar coisas em pergaminho, do jeito certo.' },
  { id: 'liv-goken', cat: 'livro', n: 'Tratado do Punho Forte', rank: 'D', preco: 600, jt: 'Gōken', txt: 'O estilo de Konoha pra quem não tem chakra sobrando.' },
  { id: 'liv-shunshin', cat: 'livro', n: 'Manual do Shunshin', rank: 'C', preco: 2500, jt: 'Shunshin', txt: 'Passo do corpo cintilante, com os exercícios de perna.' },
  { id: 'liv-kagebuyo', cat: 'livro', n: 'A Folha Dançante', rank: 'C', preco: 2500, jt: 'Kage Buyō', txt: 'Como ficar atrás do inimigo no ar.' },
  { id: 'liv-narakumi', cat: 'livro', n: 'Tomo das Miragens I', rank: 'C', preco: 2800, jt: 'Narakumi', txt: 'A primeira ilusão de pesadelo.' },
  { id: 'liv-shosen', cat: 'livro', n: 'Anotações de médico: Shōsen', rank: 'C', preco: 3000, jt: 'Shōsen', txt: 'Fechar ferida com chakra na palma da mão.' },
  { id: 'liv-gokakyu', cat: 'livro', n: 'Katon: Gōkakyū (Uchiha)', rank: 'C', preco: 2500, jt: 'Gōkakyū', txt: 'Pede afinidade com Katon.' },
  { id: 'liv-daitoppa', cat: 'livro', n: 'Fūton: Daitoppa', rank: 'C', preco: 2500, jt: 'Daitoppa', txt: 'Pede afinidade com Fūton.' },
  { id: 'liv-raikyu', cat: 'livro', n: 'Raiton: Raikyū', rank: 'C', preco: 2500, jt: 'Raikyū', txt: 'Pede afinidade com Raiton.' },
  { id: 'liv-doryuheki', cat: 'livro', n: 'Doton: Doryūheki', rank: 'C', preco: 2500, jt: 'Doryūheki', txt: 'Pede afinidade com Doton.' },
  { id: 'liv-mizurappa', cat: 'livro', n: 'Suiton: Mizurappa', rank: 'C', preco: 2500, jt: 'Mizurappa', txt: 'Pede afinidade com Suiton.' },
  { id: 'liv-kagebunshin', cat: 'livro', n: 'Pergaminho Proibido: Kage Bunshin', rank: 'B', preco: 9000, jt: 'Kage Bunshin', txt: 'Cópia de verdade. Cansa o dono no fim do dia.' },
  { id: 'liv-omote', cat: 'livro', n: 'Diário do Primeiro Portão', rank: 'B', preco: 9000, jt: 'Omote Renge', txt: 'Kinjutsu. Quem lê sem treino se machuca.' },
  { id: 'liv-kokuangyo', cat: 'livro', n: 'Tomo das Miragens II', rank: 'B', preco: 8500, jt: 'Kokuangyō', txt: 'Escuridão total na cabeça do alvo.' },
  { id: 'liv-fuuka', cat: 'livro', n: 'Selos de fogo: Fūka Hōin', rank: 'B', preco: 8000, jt: 'Fūka Hōin', txt: 'Selar chamas num pergaminho.' },
  /* pergaminhos e selos (uso único) */
  { id: 'per-explosivo', cat: 'pergaminho', n: 'Papel explosivo (pacote com 3)', rank: 'D', preco: 600, q: 3, selado: true, cond: '', txt: 'Gruda, espera, explode.' },
  { id: 'per-katon', cat: 'pergaminho', n: 'Pergaminho selado: Katon', rank: 'C', preco: 2000, q: 1, selado: true, cond: '', txt: 'Uma bola de fogo guardada por um ninja de Ninjutsu 25.' },
  { id: 'per-futon', cat: 'pergaminho', n: 'Pergaminho selado: Fūton', rank: 'B', preco: 6500, q: 1, selado: true, cond: 'Sangrando', txt: 'Lâminas de vento que cortam ao abrir.' },
  { id: 'per-raiton', cat: 'pergaminho', n: 'Pergaminho selado: Raiton', rank: 'B', preco: 7000, q: 1, selado: true, cond: 'Derrubado', txt: 'Um raio que derruba quem estiver na frente.' },
  { id: 'per-mestre', cat: 'pergaminho', n: 'Selo explosivo de mestre', rank: 'A', preco: 20000, q: 1, selado: true, cond: 'Derrubado', txt: 'Feito por um especialista em fūinjutsu. Abre cratera.' },
  { id: 'per-selamento', cat: 'pergaminho', n: 'Pergaminho de selamento', rank: 'C', preco: 1500, q: 1, txt: 'Guarda uma arma ou objeto. Abrir custa 1 ação.' },
  { id: 'per-barreira', cat: 'pergaminho', n: 'Pergaminho de barreira', rank: 'B', preco: 7500, q: 1, txt: 'Ergue uma barreira por 1 turno. O mestre resolve na mesa.' },
  { id: 'per-invocacao', cat: 'pergaminho', n: 'Contrato de invocação em branco', rank: 'A', preco: 30000, q: 1, txt: 'O mestre decide com quem é o contrato.' },
  /* ferramentas */
  { id: 'fer-fumaca', cat: 'ferramenta', n: 'Bomba de fumaça', rank: 'D', preco: 200, q: 1, txt: 'Cobre a fuga. Kage usa 1x por luta de graça.' },
  { id: 'fer-luz', cat: 'ferramenta', n: 'Bomba de luz', rank: 'D', preco: 250, q: 1, txt: 'Clarão que cega por um instante.' },
  { id: 'fer-makibishi', cat: 'ferramenta', n: 'Makibishi (saco)', rank: 'D', preco: 150, q: 1, txt: 'Espinhos no chão pra atrasar perseguição.' },
  { id: 'fer-fio', cat: 'ferramenta', n: 'Fio de aço (rolo)', rank: 'D', preco: 300, q: 1, txt: 'Armadilha, amarra, ponte.' },
  { id: 'fer-senbon', cat: 'ferramenta', n: 'Senbon (estojo com 10)', rank: 'D', preco: 300, q: 10, txt: 'Agulhas de médico e de assassino.' },
  /* remédios */
  { id: 'rem-antidoto', cat: 'remedio', n: 'Antídoto', rank: 'D', preco: 400, q: 1, txt: 'Tira o Envenenado. 1 ação.' },
  { id: 'rem-kit', cat: 'remedio', n: 'Kit de primeiros socorros', rank: 'D', preco: 500, q: 1, txt: 'Fora de luta, para um Sangrando e trata ferida leve.' },
  { id: 'rem-soldado', cat: 'remedio', n: 'Pílula de soldado', rank: 'C', preco: 1500, q: 1, txt: 'Devolve chakra na hora. O mestre aplica a quantia.' },
  { id: 'rem-sangue', cat: 'remedio', n: 'Pílula de sangue', rank: 'C', preco: 1500, q: 1, txt: 'Repõe sangue perdido. O mestre aplica a quantia.' },
];

/* a loja que vale: a do mestre (salva na nuvem) ou a de fábrica */
const lojaItens = doc => Array.isArray(doc?.itens) && doc.itens.length ? doc.itens : LOJA_BASE;
/* o que dá pra pôr no corpo: 'arma', 'armadura' ou '' (arremesso e selado gastam, não vestem) */
const lojaGasta = it => it?.cat === 'arma' && (!!it.selado || it.tipoArma === 'arremesso' && +it.q > 1);
const lojaVeste = it => it?.cat === 'armadura' ? 'armadura' : it?.cat === 'arma' && !lojaGasta(it) ? 'arma' : '';
const lojaRank = r => LOJA_RANKS.includes(r) ? r : 'D';

/* o que a compra guarda junto do item na bolsa: só o que o combate precisa */
function lojaSnap(it) {
  const r = lojaRank(it.rank), s = { id: String(it.id), cat: it.cat, rank: r };
  if (lojaGasta(it)) { s.cat = 'ferramenta'; if (!it.selado) s.arr = true; } /* vai pra bolsa como coisa que gasta, não como arma de empunhar */
  else if (it.cat === 'arma') { s.at = Object.hasOwn(LOJA_ATR, it.at) ? it.at : 'agi'; s.peso = LOJA_PESO_ARMA[r]; if (Object.hasOwn(LOJA_PROP, it.prop)) s.prop = it.prop; }
  if (it.cat === 'armadura') { s.mult = LOJA_ARMADURA[r]; if (it.pesada) s.pesada = true; }
  if (['pergaminho', 'ferramenta', 'arma'].includes(it.cat) && it.selado) { s.dano = danoPergaminho(r); if (LOJA_CONDS.includes(it.cond) && it.cond) s.cond = it.cond; }
  if (it.cat === 'livro' && typeof it.jt === 'string') s.jt = it.jt.slice(0, 80);
  if (it.cat === 'arma' && typeof LOJA_GOLPES !== 'undefined' && Object.hasOwn(LOJA_GOLPES, s.id)) s.golpe = LOJA_GOLPES[s.id].n;
  if (LOJA_EF.includes(it.ef)) { s.ef = it.ef; if (+it.efv > 0) s.efv = Math.round(+it.efv); }
  if (it.cena) s.cena = true;
  return s;
}
/* equipamento comprado e vestido pela ficha (só vale item que veio da loja) */
function equipLoja(f, cat) {
  const nome = cat === 'arma' ? f?.equipArma : f?.equipArmadura;
  if (!nome) return null;
  const it = (f.itens || []).find(x => x && x.n === nome && x.loja?.cat === cat && (+x.q || 0) > 0);
  return it ? it.loja : null;
}
/* texto da escala, pra loja e pra ficha */
function lojaEfeito(it, a) {
  const s = it.loja || lojaSnap(it), num = v => String(v).replace('.', ',');
  if (s.dano) return `Dano fixo: 18 × ${LOJA_NJ_SELO[s.rank]} (Ninjutsu de quem selou) × ${num(LOJA_RK[s.rank])} = ${s.dano}${s.cond ? ' · ' + s.cond + ' se acertar' : ''} · 1 uso, sem chakra`;
  if (s.arr) return 'Arremesso: dano da sua arma (sem arma na mão, 10 × Agilidade) · gasta 1 da bolsa';
  if (s.ef) return lojaUsoEf(s.ef, s.efv || 0);
  if (s.cat === 'arma') {
    const at = a ? (a[s.at] || 0) : null, tot = at === null ? '' : ` = ${Math.round(10 * at * s.peso)}`;
    return `Dano de arma: 10 × ${LOJA_ATR[s.at]}${at === null ? '' : ' ' + at} × ${num(s.peso)}${tot}${s.prop ? ' · ' + LOJA_PROP[s.prop][0] + ': ' + LOJA_PROP[s.prop][1] : ''}${s.golpe ? ' · ' + s.golpe + ': ' + LOJA_GOLPES[s.id].d : ''}`;
  }
  if (s.cat === 'armadura') {
    const c = a ? (a.con || 0) : null;
    return `Resistência: +${s.mult} × Constituição${c === null ? '' : ' ' + c + ' = +' + s.mult * c}${s.pesada ? ' · Pesada: −1 no dado de Desviar' : ''}`;
  }
  if (s.cat === 'livro' && s.jt) return `Ensina ${s.jt} (rank ${s.rank}). A compra vira pedido pro mestre.`;
  return LOJA_BASE.find(x => x.id === s.id)?.uso || '';
}
/* por que não dá pra comprar (texto) ou '' */
function motivoCompra(f, it, qtd) {
  if (!f) return 'Escolha uma ficha.';
  if (!it || it.off) return 'Esse item não está à venda.';
  if (!(qtd >= 1 && qtd <= 20)) return 'Quantidade inválida.';
  if (typeof it.estoque === 'number' && it.estoque < qtd) return it.estoque > 0 ? `Só tem ${it.estoque} no estoque.` : 'Esgotado.';
  if ((+it.nvMin || 0) > (+f.nivel || 0)) return `Pede nível ${it.nvMin}.`;
  const total = Math.max(0, Math.round(+it.preco || 0)) * qtd;
  if ((+f.ryo || 0) < total) return `Faltam ${total - (+f.ryo || 0)} ryō.`;
  return '';
}
/* aplica a compra numa cópia da ficha (o servidor e o modo offline do mestre usam a mesma conta) */
function aplicaCompra(f, it, qtd, agora) {
  const total = Math.max(0, Math.round(+it.preco || 0)) * qtd, s = lojaSnap(it);
  const g = { ...f, ryo: (+f.ryo || 0) - total };
  const itens = (f.itens || []).map(x => ({ ...x }));
  const q = Math.max(1, Math.round(+it.q || 1)) * qtd;
  const ja = itens.find(x => x && x.n === it.n && x.loja?.id === s.id);
  if (ja) { ja.q = (+ja.q || 0) + q; ja.loja = s; }
  else itens.push({ n: String(it.n).slice(0, 80), q, t: LOJA_CATS[it.cat]?.t || 'item', loja: s });
  g.itens = itens;
  g.ganhos = [...(f.ganhos || []), { em: agora, tipo: 'loja', valor: `−${total} ryō`, motivo: `Comprou ${qtd}× ${it.n}` }].slice(-300);
  if (it.cat === 'livro' && s.jt)
    g.pedidos = [...(f.pedidos || []), { id: 'pd' + agora.toString(36), em: agora, tipo: 'jutsu', txt: `Aprender ${s.jt} pelo livro "${it.n}" (comprado na loja)`, st: 'pendente' }];
  return g;
}
/* o player só gasta item (usa): não cria, não aumenta e não inventa efeito */
function itensDoPlayer(antes, agora) {
  const A = Array.isArray(antes) ? antes : [], B = Array.isArray(agora) ? agora : [];
  return A.map((x, i) => {
    const y = (B[i] && B[i].n === x.n) ? B[i] : B.find(z => z && z.n === x.n);
    if (!y) return x;
    return { ...x, q: Math.max(0, Math.min(+x.q || 0, +y.q || 0)) };
  });
}
