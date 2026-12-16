/* ===== Criador rápido do mestre: ficha completa de NPC e invocação em poucos toques =====
   Segue as mesmas regras da ficha de player: pontos do clã e da classe, perks dentro do limite
   e jutsus que existem no site, no rank que o nível permite. */
const CR_RANK = ['D', 'C', 'B', 'A', 'S'];
const crRankMax = (nv) => nv <= 10 ? 'D' : nv <= 25 ? 'C' : nv <= 45 ? 'B' : nv <= 70 ? 'A' : 'S';
const crMaestria = (nv) => nv >= 45 ? 'Avançado' : nv >= 20 ? 'Intermediário' : 'Iniciante';
const crPatente = (nv) => nv <= 10 ? 'Estudante' : nv <= 25 ? 'Genin' : nv <= 45 ? 'Chunin' : nv <= 80 ? 'Jounin' : 'Kage';
const CR_VILAS = {
  Konoha: { el: ['katon', 'fuuton', 'raiton', 'doton', 'suiton'], clas: ['semcla', 'semcla', 'semcla', 'sarutobi', 'aburame', 'inuzuka', 'nara', 'akimichi', 'yamanaka', 'hyuuga', 'haruno', 'uchiha', 'senju'] },
  Kiri: { el: ['suiton', 'suiton', 'fuuton', 'raiton'], clas: ['semcla', 'semcla', 'yuki', 'hoshigaki', 'kaguya'] },
  Suna: { el: ['fuuton', 'fuuton', 'doton', 'katon'], clas: ['semcla', 'semcla', 'kazekage'] },
  Kumo: { el: ['raiton', 'raiton', 'suiton', 'doton'], clas: ['semcla'] },
  Iwa: { el: ['doton', 'doton', 'katon', 'fuuton'], clas: ['semcla'] },
  'Sem vila': { el: ['katon', 'fuuton', 'raiton', 'doton', 'suiton'], clas: ['semcla', 'semcla', 'chinoike', 'kaguya', 'uzumaki'] },
};
const CR_KANJI = { uchiha: '写', uzumaki: '渦', senju: '千', kaguya: '骨', yuki: '氷', chinoike: '血', hyuuga: '白', namikaze: '閃', sarutobi: '猿', haruno: '桜', aburame: '蟲', inuzuka: '牙', nara: '影', akimichi: '蝶', yamanaka: '心', kazekage: '砂', hoshigaki: '鮫', semcla: '忍' };
const CR_EL_NOME = { katon: 'Katon', fuuton: 'Fūton', raiton: 'Raiton', doton: 'Doton', suiton: 'Suiton' };
const CR_NOMES = ['Akira', 'Daichi', 'Haruto', 'Ichiro', 'Jun', 'Kaito', 'Kenta', 'Raiden', 'Ren', 'Riku', 'Ryō', 'Sora', 'Takumi', 'Tetsu', 'Yūma', 'Ayame', 'Chiyo', 'Fuyu', 'Hana', 'Kaede', 'Kasumi', 'Mei', 'Nami', 'Rin', 'Sakuya', 'Suzu', 'Tsubame', 'Yui', 'Gorō', 'Hayate', 'Isamu', 'Kōji', 'Masaru', 'Shin', 'Tora', 'Zen'];
const CR_SOBRE = { semcla: ['Kurogane', 'Mizuno', 'Takeda', 'Ishida', 'Fujimoto', 'Kagami', 'Hoshino', 'Nakamura', 'Saitō', 'Tanaka', 'Moriyama', 'Arashi'] };
const crSorteia = (L) => L[Math.floor(Math.random() * L.length)];
const crEmbaralha = (L) => { const a = [...L]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
function crNome(cla) {
  const c = CLAS.find((x) => x.id === cla);
  const sob = cla && cla !== 'semcla' && c ? c.n.split(/[ (]/)[0] : crSorteia(CR_SOBRE.semcla);
  return `${crSorteia(CR_NOMES)} ${sob}`;
}
/* divide um total inteiro pelos pesos (o resto vai pros maiores) */
function crReparte(total, pesos) {
  const ks = Object.keys(pesos).filter((k) => pesos[k] > 0), soma = ks.reduce((t, k) => t + pesos[k], 0), out = {}; let dado = 0;
  if (!ks.length || total <= 0) return out;
  for (const k of ks) { out[k] = Math.floor(total * pesos[k] / soma); dado += out[k]; }
  const ordem = [...ks].sort((a, b) => pesos[b] - pesos[a]);
  for (let i = 0; dado < total; i++, dado++) out[ordem[i % ordem.length]]++;
  return out;
}
/* pesos: atributos da classe pesam mais; um pouco de sorte pra dois NPCs iguais não saírem idênticos */
function crPesos(cls) {
  const L = CLS.find((x) => x.id === cls), p = {};
  for (const a of ATR) p[a.k] = (L.at.includes(a.k) ? 3 + Math.random() * 2 : Math.random() < .5 ? Math.random() : 0);
  if (cls !== 'bar') p[L.at[0]] += 2;
  return p;
}
function gerarFichaNpc(o) {
  const nv = Math.max(1, Math.min(100, Math.round(+o.nivel || 10)));
  const vila = CR_VILAS[o.vila] ? o.vila : 'Konoha';
  const cla = o.cla && o.cla !== 'auto' ? o.cla : crSorteia(CR_VILAS[vila].clas);
  const cls = o.cls && o.cls !== 'auto' ? o.cls : crSorteia(['tai', 'ken', 'nin', 'gen', 'shi', 'chi', 'iya', 'bar', 'kug']);
  const C = CLAS.find((x) => x.id === cla) || CLAS.find((x) => x.id === 'semcla'), L = CLS.find((x) => x.id === cls);
  const livres = crReparte((C.livre ? 5 : 3) * nv, crPesos(cls));
  const clsp = crReparte(L.pts || 30, Object.fromEntries(L.at.map((k, i) => [k, L.at.length - i + Math.random()])));
  const at = {}; for (const a of ATR) at[a.k] = (livres[a.k] || 0) + (clsp[a.k] || 0) + (C.fx?.[a.k] || 0) * nv;
  /* perks: mesmos limites do calc da ficha */
  const alvo = [...L.at, ...(PK_GER.includes(cls) ? ['ger'] : [])];
  const papel = o.papel || 'elite', teto = papel === 'lacaio' ? 1 : papel === 'chefe' ? 3 : 2;
  const romp = papel === 'chefe' ? Math.min(3, Math.floor(nv / 30)) : nv >= 60 ? 1 : 0;
  let prof = 3 + ATR.reduce((t, a) => t + Math.floor(at[a.k] / 50), 0) + romp, mente = Math.floor((at.men || 0) / 25);
  const perks = {};
  for (const p of crEmbaralha(PK.filter((x) => alvo.includes(x[0])))) { if (prof <= 0) break; const l = Math.min(teto, prof); perks[p[1]] = l; prof -= l; }
  for (const p of crEmbaralha(PK.filter((x) => (x[0] === 'ger' || x[0] === 'men') && !perks[x[1]]))) { if (mente <= 0) break; perks[p[1]] = 1; mente--; }
  /* afinidade: a da vila, e uma segunda a partir do nível 30 */
  const els = o.afin && o.afin.length ? o.afin : [...new Set([crSorteia(CR_VILAS[vila].el), ...(nv >= 30 ? [crSorteia(CR_VILAS[vila].el)] : [])])];
  /* jutsus: do clã, da especialidade e do elemento, no rank que o nível deixa */
  const max = CR_RANK.indexOf(crRankMax(nv)), pode = (j) => CR_RANK.indexOf(j[2]) <= max;
  const pega = (filtro, n) => crEmbaralha(JT.filter((j) => filtro(j) && pode(j))).sort((a, b) => CR_RANK.indexOf(b[2]) - CR_RANK.indexOf(a[2])).slice(0, n).map((j) => j[1]);
  const quant = nv >= 45 ? 3 : nv >= 20 ? 2 : 1;
  const nomes = new Set(['Kawarimi', nv >= 20 ? 'Shunshin' : 'Bunshin']);
  pega((j) => j[0] === 'cla' && j[4] === cla, 2).forEach((n) => nomes.add(n));
  const esp = { tai: 'corpo', ken: 'corpo', gen: 'gen', iya: 'med' }[cls];
  if (esp) pega((j) => j[0] === esp, quant).forEach((n) => nomes.add(n));
  if (!['tai', 'ken'].includes(cls) || nv >= 30) for (const e of els) pega((j) => j[0] === e, cls === 'nin' || cls === 'bar' ? quant + 1 : quant).forEach((n) => nomes.add(n));
  if (cls === 'chi') pega((j) => j[0] === 'neutro', 1).forEach((n) => nomes.add(n));
  const jutsus = [...nomes].filter((n) => JT.some((j) => j[1] === n)).map((n) => ({ n, m: crMaestria(nv), a: 0, ma: 0 }));
  const nome = (o.nome || '').trim() || crNome(cla);
  return {
    id: 'npc-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5), nome, idade: '', vila, ret: '', cla, cls, nivel: nv, patente: crPatente(nv),
    afin: els.map((e) => CR_EL_NOME[e] || e).join(' · '), assin: nv >= 45 ? 2 : nv >= 20 ? 1 : 0, livres, clsp, perks, jutsus, romp,
    vidaAt: null, ckAt: null, inv: '', hist: '', parc: '', alem: '', morto: false, iniOk: 1, est: { kanji: CR_KANJI[cla] || '忍' },
  };
}

/* invocação: distribui 5 pontos por nível + 30 pelo molde do bicho */
function gerarInvocacao(moldeId, nv, nome) {
  const M = MOLDES_INVOCACAO.find((x) => x.id === moldeId) || MOLDES_INVOCACAO[0];
  const n = Math.max(1, Math.min(100, Math.round(+nv || 10)));
  return { id: 'pc' + Date.now().toString(36), nome: (nome || '').trim() || M.nome, tipo: 'invocacao', nv: n, cls: M.cls, ret: '', notas: M.notas, molde: M.id, at: crReparte(parcPts({ tipo: 'invocacao', nv: n }), M.pesos) };
}

function crResumo(f) {
  const k = calc(f), C = CLAS.find((x) => x.id === f.cla), L = CLS.find((x) => x.id === f.cls);
  return `<div class="crRes"><header><i>${esc(f.est?.kanji || '忍')}</i><div><b>${esc(f.nome)}</b><small>${esc(C?.n || 'Sem clã')} · ${esc(L?.n || f.cls)} · nível ${f.nivel} · ${esc(f.patente)}${f.afin ? ' · ' + esc(f.afin) : ''}</small></div></header>
    <div class="crNum">${[['Vida', k.vida], ['Chakra', k.ck], ['Golpe', Math.max(k.soco, k.arma)], ['Jutsu', Math.max(k.jut, k.gen)], ['Ações', k.acoes]].map(([t, v]) => `<div><small>${t}</small><b>${fmt(Math.round(v))}</b></div>`).join('')}</div>
    <p><b>Perks:</b> ${Object.entries(f.perks).map(([n, l]) => `${esc(n)} ${['', 'I', 'II', 'III'][l]}`).join(', ') || 'nenhuma'}</p>
    <p><b>Jutsus:</b> ${f.jutsus.map((j) => esc(j.n)).join(', ')} <small>(${esc(f.jutsus[0]?.m || '')})</small></p></div>`;
}

function abreCriadorRapido(aba = 'npc') {
  if (!ehMestre()) return;
  let f = null;
  const ops = (L, v) => L.map(([k, n]) => `<option value="${esc(k)}"${k === v ? ' selected' : ''}>${esc(n)}</option>`).join('');
  const m = modal(`<h2 style="font:400 26px var(--disp);margin:0 0 8px">CRIADOR RÁPIDO</h2>
    <nav class="abas crAbas"><button class="${aba === 'npc' ? 'on' : ''}" data-cra="npc">NPC</button><button class="${aba === 'inv' ? 'on' : ''}" data-cra="inv">Invocação</button></nav>
    <div data-crp="npc"${aba === 'npc' ? '' : ' hidden'}>
      <div class="campos"><div class="campo"><label for="crN">Nome <small>(vazio = sorteado)</small></label><input id="crN" placeholder="Sorteia um nome"></div>
      <div class="campo"><label for="crV">Nível</label><input id="crV" type="number" min="1" max="100" value="20"></div>
      <div class="campo"><label for="crVi">Vila</label><select id="crVi">${ops(Object.keys(CR_VILAS).map((v) => [v, v]), 'Konoha')}</select></div>
      <div class="campo"><label for="crCl">Clã</label><select id="crCl"><option value="auto">Sorteado pela vila</option>${ops(CLAS.map((c) => [c.id, c.n]), '')}</select></div>
      <div class="campo"><label for="crCs">Classe</label><select id="crCs"><option value="auto">Sorteada</option>${ops(CLS.map((c) => [c.id, c.n]), '')}</select></div>
      <div class="campo"><label for="crPa">Papel</label><select id="crPa">${ops([['lacaio', 'Lacaio (perks nível I)'], ['elite', 'Elite'], ['chefe', 'Chefe (perks altas, rompimento)']], 'elite')}</select></div>
      <div class="campo"><label for="crPs">Guardar em</label><select id="crPs">${ops([['ini', 'Cofre · Inimigos'], ['ind', 'Cofre · Indivíduos']], 'ini')}</select></div></div>
      <div id="crPrev" class="crPrev2"></div>
      <div class="loreAcoes" style="margin-top:10px;flex-wrap:wrap"><button class="bt" id="crRola">Gerar de novo</button><button class="bt pri" id="crSalva">Salvar no Cofre</button>${typeof AR !== 'undefined' && AR ? '<button class="bt" id="crArena">Mandar pra arena</button>' : ''}<button class="bt" data-fecha>Fechar</button></div>
    </div>
    <div data-crp="inv"${aba === 'inv' ? '' : ' hidden'}>
      <div class="campos"><div class="campo"><label for="ciD">Invocador</label><select id="ciD">${ops(fichas.filter((x) => !x.morto).map((x) => [x.id, `${x.nome} · nv ${x.nivel}`]), fichas[0]?.id)}</select></div>
      <div class="campo"><label for="ciM">Bicho</label><select id="ciM">${ops(MOLDES_INVOCACAO.map((x) => [x.id, x.nome]), MOLDES_INVOCACAO[0].id)}</select></div>
      <div class="campo"><label for="ciV">Nível <small>(metade do invocador por padrão)</small></label><input id="ciV" type="number" min="1" max="100"></div>
      <div class="campo"><label for="ciN">Nome</label><input id="ciN" placeholder="Ex.: Gamakichi"></div></div>
      <div id="ciPrev" class="crPrev2"></div>
      <div class="loreAcoes" style="margin-top:10px;flex-wrap:wrap"><button class="bt pri" id="ciSalva">Dar pro invocador</button><button class="bt" data-fecha>Fechar</button></div>
    </div>`);
  $$('[data-cra]', m).forEach((b) => b.onclick = () => { $$('[data-cra]', m).forEach((x) => x.classList.toggle('on', x === b)); $$('[data-crp]', m).forEach((p) => p.hidden = p.dataset.crp !== b.dataset.cra); });
  /* NPC */
  const gera = () => { f = gerarFichaNpc({ nome: $('#crN', m).value, nivel: $('#crV', m).value, vila: $('#crVi', m).value, cla: $('#crCl', m).value, cls: $('#crCs', m).value, papel: $('#crPa', m).value }); $('#crPrev', m).innerHTML = crResumo(f); };
  gera();
  $('#crRola', m).onclick = gera;
  for (const id of ['#crV', '#crVi', '#crCl', '#crCs', '#crPa']) $(id, m).onchange = gera;
  $('#crN', m).onchange = () => { if (f) { f.nome = $('#crN', m).value.trim() || f.nome; $('#crPrev', m).innerHTML = crResumo(f); } };
  $('#crSalva', m).onclick = () => {
    if (typeof editaCofre === 'function' && !editaCofre()) return;
    const pasta = $('#crPs', m).value, chefe = $('#crPa', m).value === 'chefe' ? 1 : 0;
    const L = CLS.find((x) => x.id === f.cls), C = CLAS.find((x) => x.id === f.cla);
    ARQ.itens.push({ id: 'a' + Date.now().toString(36), pasta, nome: f.nome, img: '', kanji: f.est.kanji, tags: `NPC · ${f.vila} · ${crPatente(f.nivel)}`, ver: 'oculto',
      texto: `${C?.n || 'Sem clã'} · ${L?.n || f.cls} · nível ${f.nivel}${f.afin ? ' · ' + f.afin : ''}. Jutsus: ${f.jutsus.map((j) => j.n).join(', ')}.`, segredo: '', ficha: JSON.parse(JSON.stringify(f)), nv: f.nivel, chefe, qtd: 1 });
    const a = arqPasta; arqPasta = pasta; salvaArq(); arqPasta = a; sfx('ok'); toast(`${f.nome} guardado no Cofre (${pasta === 'ini' ? 'Inimigos' : 'Indivíduos'})`); gera();
  };
  const ba = $('#crArena', m);
  if (ba) ba.onclick = () => { snapshot(); const L = lutadorDeFicha(JSON.parse(JSON.stringify(f)), 'i'); L.fichaId = null; L.fichaNpc = f; if ($('#crPa', m).value === 'chefe') L.chefe = true; AR.comb.push(L); MOTOR.log(AR, `＋ ${f.nome} (NPC) entrou na luta.`); salvaAR(); rArena(); toast(f.nome + ' entrou na luta'); gera(); };
  /* invocação */
  const donoDe = () => fichas.find((x) => x.id === $('#ciD', m).value);
  const pintaInv = () => {
    const d = donoDe(); if (!d) { $('#ciPrev', m).innerHTML = '<p class="trv">Nenhuma ficha pra dar a invocação.</p>'; return; }
    if (!$('#ciV', m).value) $('#ciV', m).value = Math.max(1, Math.round(d.nivel / 2));
    const p = gerarInvocacao($('#ciM', m).value, $('#ciV', m).value, $('#ciN', m).value), s = parcStats(d, p), M = MOLDES_INVOCACAO.find((x) => x.id === p.molde);
    $('#ciPrev', m).innerHTML = `<div class="crRes"><header><i>${esc(M.kanji)}</i><div><b>${esc(p.nome)}</b><small>Invocação de ${esc(d.nome)} · nível ${p.nv} · ${ATR.filter((a) => p.at[a.k]).map((a) => `${a.n} ${p.at[a.k]}`).join(' · ')}</small></div></header>
      <div class="crNum">${[['Vida', s.vidaMax], ['Chakra', s.ckMax], ['Golpe', Math.max(s.soco, s.arma)], ['Jutsu', s.jut], ['Ações', s.acoes]].map(([t, v]) => `<div><small>${t}</small><b>${fmt(Math.round(v))}</b></div>`).join('')}</div><p>${esc(p.notas)}</p></div>`;
  };
  if (fichas.length) pintaInv(); else $('#ciPrev', m).innerHTML = '<p class="trv">Nenhuma ficha pra dar a invocação.</p>';
  $('#ciD', m).onchange = () => { $('#ciV', m).value = ''; pintaInv(); };
  for (const id of ['#ciM', '#ciV', '#ciN']) $(id, m).oninput = pintaInv;
  $('#ciSalva', m).onclick = () => {
    const d = donoDe(); if (!d) return;
    const p = gerarInvocacao($('#ciM', m).value, $('#ciV', m).value, $('#ciN', m).value);
    d.parceiros = d.parceiros || []; d.parceiros.push(p); salvar(); sfx('ok'); toast(`${p.nome} virou parceiro de ${d.nome}`);
  };
}
/* atalho pra teste e console do mestre */
window.KON_NPC = { gerarFichaNpc, gerarInvocacao, crRankMax, vilas: Object.keys(CR_VILAS), canon: () => Object.keys(BANCO_CANON), modelos: () => bancoTodos() };
