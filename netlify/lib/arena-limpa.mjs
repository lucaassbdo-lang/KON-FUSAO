/* gerado pelo build a partir de fonte/arena-limpa.js */
/* Arena: tudo que chega de fora (servidor, armazenamento do aparelho, backup, mesa livre) passa por aqui antes de ir pra tela.
   Número vira número, cor vira cor, imagem vira imagem e id vira id, então nenhum campo consegue virar HTML.
   Também completa o que falta em luta salva por versão antiga do site. Usado no site e nas funções do Netlify. */
const alNum = (v, pad = 0, min = -1e9, max = 1e9) => { const n = typeof v === 'number' ? v : typeof v === 'string' && v.trim() !== '' ? Number(v) : NaN; return Number.isFinite(n) ? Math.max(min, Math.min(max, n)) : pad; };
const alTxt = (v, n = 200) => (typeof v === 'string' ? v : typeof v === 'number' ? String(v) : '').slice(0, n);
const alObj = (v) => (v && typeof v === 'object' && !Array.isArray(v) ? v : null);
const alId = (v) => { const s = typeof v === 'number' ? String(v) : v; return typeof s === 'string' && /^[\w.:-]{1,90}$/.test(s) && !['__proto__', 'constructor', 'prototype'].includes(s) ? s : ''; };
const alCor = (v, pad = '') => (typeof v === 'string' && /^(#[0-9a-f]{3,8}|[a-z]{3,20}|(rgb|hsl)a?\([\d\s.,%/deg-]{3,40}\))$/i.test(v.trim()) ? v.trim() : pad);
const alImg = (v) => (typeof v === 'string' && /^(data:image\/(webp|png|jpe?g|gif|avif);base64,[a-z0-9+/=\s]+|https?:\/\/[^\s"'<>()\\]+|(\.?\/)?assets\/[^\s"'<>()\\]+|\/api\/img\/[a-f0-9]{32}\.(jpg|png|webp|gif))$/i.test(v) ? v : '');
const alUm = (v, L, pad) => (L.includes(v) ? v : pad);
const alLista = (v) => (Array.isArray(v) ? v : []);
/* campos que são número em qualquer objeto simples (condição, efeito, buff...): texto solto fica texto, o resto vira número */
const alNumeros = (o, campos) => { for (const k of campos) if (o[k] !== undefined && typeof o[k] !== 'boolean') o[k] = alNum(o[k]); return o; };

function limpaMesa(M) {
  if (!alObj(M)) return null;
  M.w = Math.round(alNum(M.w, 30, 6, 200)); M.h = Math.round(alNum(M.h, 20, 6, 200));
  M.cel = alNum(M.cel, 50, 10, 400); M.m = alNum(M.m, 1.5, .1, 1000);
  M.grade = alUm(M.grade, ['quad', 'hex', 'nada'], 'quad'); M.enc = !!M.enc;
  M.fundo = alImg(M.fundo); M.fundoCor = alCor(M.fundoCor, '#17161b'); M.escuro = alNum(M.escuro, .25, 0, 1); M.rod = alNum(M.rod);
  const pos = {}; for (const [id, p] of Object.entries(alObj(M.pos) || {})) if (alId(id) && alObj(p) && Number.isFinite(Number(p.x)) && Number.isFinite(Number(p.y))) pos[id] = { x: alNum(p.x), y: alNum(p.y) };
  M.pos = pos;
  const ras = {}; for (const [id, r] of Object.entries(alObj(M.rastro) || {})) if (alId(id)) ras[id] = alLista(r).filter(Array.isArray).slice(-8).map((p) => [alNum(p[0]), alNum(p[1])]);
  M.rastro = ras;
  M.tracos = alLista(M.tracos).filter((t) => alObj(t) && Array.isArray(t.p)).slice(-120).map((t) => ({ k: t.k === 's' ? 's' : 'p', c: alCor(t.c, '#ff6a13'), p: t.p.slice(0, 4000).map((n) => alNum(n)) })).filter((t) => t.p.length >= 4);
  M.areas = alLista(M.areas).filter(alObj).slice(-30).map((a) => ({ ...a, k: alUm(a.k, ['circ', 'cone', 'linha'], 'circ'), c: alCor(a.c, '#ff6a13'), x: alNum(a.x), y: alNum(a.y), r: alNum(a.r, 0, 0), a: alNum(a.a) }));
  if (M.terreno !== undefined) M.terreno = alLista(M.terreno).filter(alObj).slice(-24).map((z) => ({ ...z, k: alUm(z.k, ['cob', 'alto'], 'cob'), x: alNum(z.x), y: alNum(z.y), r: alNum(z.r, 0, 0) }));
  M.faixas = alLista(M.faixas).filter((f) => Array.isArray(f) && alNum(f[0]) > 0).slice(0, 12).map((f) => [alNum(f[0]), alTxt(f[1], 40)]);
  if (!M.faixas.length) M.faixas = [[2, 'corpo a corpo'], [10, 'curto'], [25, 'médio'], [50, 'longo']];
  M.ping = alObj(M.ping) ? { x: alNum(M.ping.x), y: alNum(M.ping.y), t: alNum(M.ping.t, 0, 0, 1e15), c: alCor(M.ping.c, '#ff6a13') } : null;
  M.fx = alObj(M.fx) ? { ...M.fx, t: alNum(M.fx.t, 0, 0, 1e15), de: alId(M.fx.de), cor: alCor(M.fx.cor, '#ff6a13'), elem: /^[a-z]{1,14}$/.test(M.fx.elem || '') ? M.fx.elem : '',
    alvos: alLista(M.fx.alvos).filter(alObj).slice(0, 40).map((a) => ({ id: alId(a.id), txt: alTxt(a.txt, 60), cor: alCor(a.cor, '#ffffff') })) } : null;
  if (M.clima !== undefined) { const c = alObj(M.clima); if (c) M.clima = { t: alUm(c.t, ['limpo', 'chuva', 'tempestade', 'nevoa', 'neve'], 'limpo'), h: alUm(c.h, ['dia', 'tarde', 'noite'], 'dia') }; else delete M.clima; }
  return M;
}

const AL_ST_TXT = ['cls', 'cla', 'armaProp', 'armaGolpe'], AL_ST_OBJ = ['perks', 'ctrl', 'equipamento', 'els', 'lamina', 'bijuu'];
const alPalavras = (v) => alLista(v).filter((x) => typeof x === 'string' && /^[\p{L}\w-]{1,30}$/u.test(x)).slice(0, 12);
/* marca especial que o mestre põe num lutador (regra em marcas.js). `pub` é a versão sem regra que o player recebe. */
function limpaEstigma(e) {
  if (!alObj(e)) return null;
  const t = (v, n = 80) => alTxt(v, n).trim(), int = (v, pad, min, max) => Math.round(alNum(v, pad, min, max));
  if (e.pub) { const nome = t(e.nome), txt = t(e.txt, 400); return nome || txt ? { pub: true, nome, txt } : null; }
  const p = alObj(e.passiva), r = alObj(e.rec), s = alObj(e.seg) || {}, v = alObj(e.vis) || {}; if (!p || !r) return null;
  const dado = int(p.dado, 0, 0, 5), bonus = int(p.bonus, 0, 0, 5), max = int(r.max, 1, 1, 99), dura = int(s.dura, 0, 0, 20), viu = {};
  for (const [id, x] of Object.entries(alObj(e.viu) || {})) if (alId(id) && Array.isArray(x)) viu[id] = [int(x[0], 0, 0, 9), !!x[1]];
  return { id: alId(e.id) || 'marca', nome: t(e.nome) || 'Marca',
    passiva: { nome: t(p.nome, 120), dado, bonus, em: alUm(p.em, ['atk', 'def', 'ambos'], 'ambos') },
    rec: { nome: t(r.nome, 40) || 'Recurso', max, ferida: int(r.ferida, 1, 0, 9), queda: int(r.queda, 1, 0, 9), expira: int(r.expira, 0, 0, 20) },
    seg: { nome: t(s.nome, 120) || 'Segunda etapa', dura, limiar: int(s.limiar, max, 1, max), gasto: int(s.gasto, max, 0, max), dado: int(s.dado, dado, 0, 5), bonus: int(s.bonus, bonus, 0, 5), dano: int(s.dano, 0, 0, 100),
      vida: int(s.vida, 0, 0, 50), ck: int(s.ck, 0, 0, 99999), exausto: int(s.exausto, 0, 0, 20), porLuta: int(s.porLuta, 0, 0, 9), corta: alLista(s.corta).map((n) => t(n, 60)).filter(Boolean).slice(0, 8) },
    estreia: e.estreia === true, vis: { on: v.on === true, nome: t(v.nome), txt: t(v.txt, 400), txt2: t(v.txt2, 400) },
    h: int(e.h, 0, 0, max), t: dura ? int(e.t, 0, 0, dura) : 0, sem: int(e.sem, 0, 0, 99), usos: int(e.usos, 0, 0, 99), ganhou: !!e.ganhou, viu };
}
/* o que sai do servidor pro player: só o que o mestre liberou, com o texto da etapa em que a marca está */
function estigmaPublico(e) {
  const m = limpaEstigma(e); if (!m || m.pub) return m;
  return m.vis.on ? limpaEstigma({ pub: true, nome: m.vis.nome, txt: m.t > 0 ? m.vis.txt2 || m.vis.txt : m.vis.txt }) : null;
}
function limpaLutador(c) {
  c.nome = alTxt(c.nome, 80) || '?'; c.lado = c.lado === 'i' ? 'i' : 'a'; c.ret = alImg(c.ret); c.cor = alCor(c.cor); c.kanji = alTxt(c.kanji, 4);
  c.dono = alId(c.dono) || null; c.fichaId = alId(c.fichaId) || null; c.mestreDe = alId(c.mestreDe) || null; c.parceiro = /^[a-z]{1,20}$/.test(c.parceiro || '') ? c.parceiro : '';
  for (const k of ['chefe', 'caido', 'oculto']) c[k] = !!c[k];
  if (c.escondido !== undefined) c.escondido = !!c.escondido;
  if (c.camada !== undefined && !alId(c.camada)) delete c.camada;
  const st = c.st = alObj(c.st) || {};
  for (const k of Object.keys(st)) {
    if (AL_ST_TXT.includes(k)) st[k] = /^[\w-]{1,30}$/.test(st[k] || '') ? st[k] : '';
    else if (!AL_ST_OBJ.includes(k) && typeof st[k] !== 'boolean') st[k] = alNum(st[k]);
  }
  for (const k of ['els', 'lamina']) if (st[k] !== undefined) st[k] = alPalavras(st[k]);
  if (st.bijuu !== undefined) { const b = alObj(st.bijuu); st.bijuu = b && alId(b.id) ? { id: b.id, n: alTxt(b.n, 60), laco: alNum(b.laco, 0, 0, 100) } : null; }
  if (st.ctrl !== undefined) { const k = alObj(st.ctrl); if (k) { k.m = alNum(k.m, 0, 0, 2); if (k.ramo) k.ramo = /^[a-z]{1,14}$/.test(k.ramo) ? k.ramo : ''; } else st.ctrl = null; }
  st.vidaMax = alNum(st.vidaMax ?? c.vidaMax, 1, 1); st.ckMax = alNum(st.ckMax ?? c.ckMax, 0, 0); st.acoes = alNum(st.acoes, 1, 0, 20); st.res = alNum(st.res);
  const pk = {}; for (const [n, v] of Object.entries(alObj(st.perks) || {})) if (alNum(v) > 0) pk[n] = alNum(v, 0, 0, 3); st.perks = pk;
  if (st.equipamento !== undefined) { const e = alObj(st.equipamento); if (e && /^\w{1,20}$/.test(e.tipo || '') && /^\w{1,30}$/.test(e.propriedade || '')) { e.nome = alTxt(e.nome, 80); if (e.pecas !== undefined) e.pecas = alPalavras(e.pecas); if (e.evo !== undefined) { const v = alObj(e.evo); e.evo = { ...(v && ['C', 'B', 'A', 'S'].includes(v.rank) ? { rank: v.rank } : {}), ...(v && alNum(v.cap) > 0 ? { cap: 1 } : {}) }; } for (const k of ['eq', 'ta', 'mid', 'art', 'origem']) if (e[k] !== undefined && !/^[\w:-]{1,60}$/.test(e[k])) delete e[k]; } else delete st.equipamento; }
  c.nv = alNum(c.nv, 1, 1, 999); c.vida = alNum(c.vida, st.vidaMax, 0); c.ck = alNum(c.ck, st.ckMax, 0);
  for (const k of ['seq', 'impeto', 'planos', 'quedas']) c[k] = alNum(c[k], 0, 0);
  c.ferida = Math.round(alNum(c.ferida, 0, 0, 4));
  alNumeros(c, ['mov', 'movAcoes', 'acoesT', 'nTurno', 'vidaPerdidaInimigos', 'sobrecarga', 'perdeAcao', 'defesaPreparada', 'colmeiaOff', 'xpDado', 'apiImpeto', 'rodT', 'supremo', 'passoTurno', 'perdida', 'acaoComando', 'proxGolpe', 'instantaneo', 'miragem', 'vidaPaga']);
  if (c.muralha !== undefined) { const w = alObj(c.muralha); if (w && alId(w.por)) c.muralha = { por: w.por, ate: alNum(w.ate), reduz: alNum(w.reduz, 0, 0, 1), ...(w.n ? { n: alTxt(w.n, 60) } : {}) }; else delete c.muralha; }
  if (c.copias !== undefined) { const w = alObj(c.copias); if (w) c.copias = { ...w, n: alNum(w.n, 0, 0, 20), ate: alNum(w.ate) }; else delete c.copias; }
  if (c.clones !== undefined) c.clones = alLista(c.clones).filter(alObj).slice(0, 12).map((k) => ({ ...k, n: alTxt(k.n, 60), q: alNum(k.q, 0, 0, 99), t: alNum(k.t, 0, 0, 999), chance: k.chance === undefined ? undefined : alNum(k.chance, 1, 0, 1) }));
  const e = alObj(c.escudo) || {}; c.escudo = { ...e, v: alNum(e.v, 0, 0), t: alNum(e.t, 0, 0) };
  c.cond = alLista(c.cond).map((k) => (typeof k === 'string' ? { n: k, t: 2 } : k)).filter((k) => alObj(k) && k.n).map((k) => { k.n = alTxt(k.n, 60); k.t = alNum(k.t, 1, 0, 999); return alNumeros(k, ['c', 'p', 'dreno', 'dor']); });
  c.efeitos = alLista(c.efeitos).filter(alObj).map((x) => { x.n = alTxt(x.n, 80); x.t = alNum(x.t, 1); for (const k of ['depois', 'revida', 'de']) if (x[k] !== undefined) x[k] = alTxt(x[k], 90); return alNumeros(x, ['dano', 'dado', 'danoFisico', 'reducao', 'escudo', 'resist', 'ck', 'regen']); });
  c.buffs = alLista(c.buffs).filter(alObj).map((x) => { x.v = alNum(x.v, 0, -20, 20); if (x.n !== undefined) x.n = alTxt(x.n, 80); return x; });
  for (const k of ['marcas', 'recargas']) { const o = {}; for (const [n, v] of Object.entries(alObj(c[k]) || {})) o[n] = alNum(v); c[k] = o; }
  for (const k of ['adapt', 'usos']) c[k] = alObj(c[k]) || {};
  c.postura = alUm(c.postura, ['muralha', 'contra'], '');
  const mo = alObj(c.modo); c.modo = mo && ['I', 'II', 'III', 'IV', 'V'].includes(mo.est) ? { ...mo, t: alNum(mo.t, 1), ...(mo.n !== undefined ? { n: alTxt(mo.n, 80) } : {}) } : null;
  if (c.olho) { const o = alObj(c.olho); if (o) { for (const k of Object.keys(o)) if (['custo', 'custoVida', 'dado', 'esq', 'dano', 'atk', 'def'].includes(k)) o[k] = alNum(o[k]); o.nome = alTxt(o.nome, 80); } else c.olho = null; }
  if (c.queda !== undefined) { const q = alObj(c.queda); if (q && ['pendente', 'pronto', 'estavel', 'critico', 'retirado'].includes(q.estado)) alNumeros(q, ['dt', 'turnos']); else delete c.queda; }
  /* luta antiga: caiu antes de existir o teste de queda */
  if (c.aj !== undefined) { const a = alObj(c.aj); if (a) { alNumeros(a, ['dano', 'reduz', 'atk', 'def', 'crit']); a.imune = alLista(a.imune).map((n) => alTxt(n, 60)); } else delete c.aj; }
  if (c.habs !== undefined) c.habs = alLista(c.habs).filter((h) => alObj(h) && h.n).map((h) => ({ ...h, n: alTxt(h.n, 120), e: alTxt(h.e, 1200), tipo: /^[a-z]{1,14}$/.test(h.tipo || '') ? h.tipo : 'habil', r: alUm(h.r, ['D', 'C', 'B', 'A', 'S'], 'C'), elem: /^[a-z]{1,14}$/.test(h.elem || '') ? h.elem : '', ign: alNum(h.ign), custo: alNum(h.custo, 0, 0) }));
  if (c.itens !== undefined) c.itens = alLista(c.itens).filter((i) => alObj(i) && i.n).map((i, ix) => { const x = { ...i, id: alId(i.id) || 'it' + ix, n: alTxt(i.n, 120), nota: alTxt(i.nota, 1200), usos: i.usos === '' || i.usos == null ? '' : alNum(i.usos, 0, 0) }; if (x.dano !== undefined) x.dano = alNum(x.dano, 0, 0); if (x.cond !== undefined) x.cond = alTxt(x.cond, 60); if (x.rank !== undefined) x.rank = alUm(x.rank, ['D', 'C', 'B', 'A', 'S'], 'C'); return alNumeros(x, ['q0']); });
  if (c.lesoes !== undefined) c.lesoes = alLista(c.lesoes).map((l) => alTxt(alObj(l) ? l.n : l, 60)).filter(Boolean);
  if (c.estigma !== undefined) { const m = limpaEstigma(c.estigma); if (m) c.estigma = m; else delete c.estigma; }
  /* aparência: forma que o mestre escolheu e a memória de como voltar (regra em aparencia-regras.js) */
  if (c.forma !== undefined) { const o = alObj(c.forma), id = alId(o?.id), n = alTxt(o?.n, 40); if (id || n) c.forma = { ...(id ? { id } : {}), n, t: Math.round(alNum(o.t, 0, 0, 99)) }; else delete c.forma; }
  if (c.apar !== undefined) { const o = alObj(c.apar), M = {};
    if (o) { for (const [id, m] of Object.entries(alObj(o.modos) || {}).slice(0, 24)) if (alId(id) && alObj(m)) M[id] = { n: alTxt(m.n, 40), quando: alTxt(m.quando, 90), ...(alImg(m.img) ? { img: m.img } : {}), ...(alImg(m.arena) ? { arena: m.arena } : {}) };
      c.apar = { modos: M, ...(o.f !== undefined ? { f: alTxt(o.f, 30) } : {}), ...(alId(o.ativo) ? { ativo: o.ativo, g: alTxt(o.g, 90), h: alTxt(o.h, 30), base: alImg(o.base) } : {}) }; } else delete c.apar; }
  if (c.notas !== undefined) c.notas = alTxt(c.notas, 6000);
  if (c.maeUlt !== undefined) c.maeUlt = alTxt(c.maeUlt, 60);
  if (c.time !== undefined) c.time = alTxt(c.time, 60);
  if (c.bijuu !== undefined) c.bijuu = alTxt(c.bijuu, 60);
  if (alObj(c.fichaNpc) && typeof numeraFicha === 'function') try { numeraFicha(c.fichaNpc); } catch { delete c.fichaNpc; }
  return c;
}

function limpaArena(A) {
  if (!alObj(A) || !Array.isArray(A.comb)) return null;
  A.id = alId(A.id) || 'a' + Date.now().toString(36); A.nome = alTxt(A.nome, 120) || 'Arena';
  A.rodada = Math.round(alNum(A.rodada, 1, 1)); A.ini = A.ini === 'i' ? 'i' : 'a'; A.rev = alNum(A.rev, 0, 0); A.auto = !!A.auto; if (!A.auto) delete A.auto;
  const ja = new Set();
  A.comb = A.comb.filter((c) => { if (!alObj(c)) return false; const id = alId(c.id); if (!id || ja.has(id)) return false; c.id = id; ja.add(id); return true; }).map(limpaLutador);
  const ordem = alLista(A.ordem), vez = Math.round(alNum(A.vez, 0, 0)), ativo = ordem[vez];
  const antes = ordem.slice(0, vez).filter((id) => ja.has(id)).length;
  A.ordem = ordem.filter((id) => ja.has(id)); A.vez = ja.has(ativo) ? antes : Math.min(antes, Math.max(0, A.ordem.length - 1));
  if (A.ordemFixa !== undefined) { A.ordemFixa = alLista(A.ordemFixa).filter((id) => ja.has(id)); if (!A.ordemFixa.length) delete A.ordemFixa; }
  if (A.lib !== undefined) A.lib = alLista(A.lib).filter((id) => ja.has(id));
  if (A.pausa !== undefined) { if (A.pausa) A.pausa = true; else delete A.pausa; }
  A.log = alLista(A.log).map((l) => (typeof l === 'string' ? { t: l } : l)).filter(alObj).slice(-400).map((l) => ({ ...l, t: alTxt(l.t, 2000), em: alNum(l.em, 0, 0, 1e15), r: alNum(l.r, 1) }));
  if (A.mesa !== undefined) { const M = limpaMesa(A.mesa); if (M) A.mesa = M; else delete A.mesa; }
  if (A.camadas !== undefined) A.camadas = alLista(A.camadas).filter((l) => alObj(l) && alId(l.id)).map((l) => ({ ...l, nome: alTxt(l.nome, 40) || 'Outro lugar', mesa: limpaMesa(alObj(l.mesa) || {}) }));
  if (A.nomeBase !== undefined) A.nomeBase = alTxt(A.nomeBase, 40);
  if (A.placar !== undefined) { const P = {}; for (const [id, p] of Object.entries(alObj(A.placar) || {})) if (alId(id) && alObj(p)) P[id] = { d: alNum(p.d), k: alNum(p.k), c: alNum(p.c) }; A.placar = P; }
  /* caderno de prática da luta (fonte/maestria.js) */
  if (A.prat !== undefined) { const v = new Set(); A.prat = alLista(A.prat).filter((l) => { if (!alObj(l) || !alId(l.x) || !alId(l.f) || typeof l.t !== 'string' || !l.t) return false; const k = l.x + '|' + l.f + '|' + l.t; if (v.has(k)) return false; v.add(k); return true; }).slice(-3000).map((l) => ({ x: alId(l.x), f: alId(l.f), t: alTxt(l.t, 90), g: Math.round(alNum(l.g, 0, 0, 100)), n: alTxt(l.n, 60) })); }
  if (A.xpLuta !== undefined) A.xpLuta = alNum(A.xpLuta, 0, 0);
  if (A.dadoOrigem !== undefined) A.dadoOrigem = A.dadoOrigem === 'dc' ? 'dc' : 'site';
  if (A.cenario !== undefined) { const c = alObj(A.cenario); if (c) A.cenario = { ...c, id: alTxt(c.id, 60), n: alTxt(c.n, 120), nota: alTxt(c.nota, 2000) }; else delete A.cenario; }
  if (A.amistosa !== undefined) { if (A.amistosa) A.amistosa = true; else delete A.amistosa; }
  if (A.sino !== undefined) { const s = alObj(A.sino), num = (o, f) => { const r = {}; for (const [k, v] of Object.entries(alObj(o) || {})) if (alId(k)) r[k] = f(v); return r; };
    if (s) A.sino = { n: Math.round(alNum(s.n, 2, 1, 9)), com: [...new Set(alLista(s.com).map(alId))].filter((id) => ja.has(id)), dt: alUm(s.dt, ['leve', 'normal', 'duro'], 'normal'), prazo: Math.round(alNum(s.prazo, 8, 1, 60)), dono: alId(s.dono), fez: num(s.fez, (v) => alNum(v, 0, 0)), stat: num(s.stat, (v) => ({ t: alNum(v?.t, 0, 0), a: alNum(v?.a, 0, 0) })), fim: alUm(s.fim, ['', 'ok', 'nao'], ''), ...(s.fala ? { fala: alTxt(s.fala, 400) } : {}) };
    else delete A.sino; }
  const dado = (d) => (alObj(d) ? { ...d, d: alNum(d.d), b: alNum(d.b), tot: alNum(d.tot) } : null);
  if (A.rolagem !== undefined) { const R = alObj(A.rolagem); if (R && dado(R.atk)) A.rolagem = { ...R, t: alNum(R.t, 0, 0, 1e15), atk: dado(R.atk), def: dado(R.def), res: /^[a-z]{1,14}$/.test(R.res || '') ? R.res : '' }; else delete A.rolagem; }
  if (A.rolagensQueda !== undefined) A.rolagensQueda = alLista(A.rolagensQueda).filter(alObj).slice(-20).map((q) => ({ ...q, id: alTxt(q.id, 200), nome: alTxt(q.nome, 80), dado: alNum(q.dado), bonus: alNum(q.bonus), dt: alNum(q.dt), em: alNum(q.em, 0, 0, 1e15), passou: !!q.passou }));
  if (A.ult !== undefined) { const u = alObj(A.ult); if (u) A.ult = { tipo: alTxt(u.tipo, 20), nome: alTxt(u.nome, 120), autor: alTxt(u.autor, 80), em: alNum(u.em, 0, 0, 1e15) }; else delete A.ult; }
  return A;
}
/* texto guardado (servidor ou aparelho) -> luta pronta pra usar, ou null */
function leArena(s) { try { return limpaArena(typeof s === 'string' ? JSON.parse(s) : s); } catch { return null; } }

export { limpaArena, limpaMesa, estigmaPublico };
