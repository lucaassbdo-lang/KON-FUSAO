/* Atalhos da ficha, ajuste de tela e backup do Kon Fusão. */
const PALETAS = [['vila','Da vila (troca sozinha)',['#0c110d','#ff6a13','#e0b35a','#3aa6c9']],['selo','Selo//Sinal',['#0d0c11','#d8232f','#37d6e6','#efe6d2']],['lua','Lua de Sangue',['#0a0809','#b3121f','#c9c9d6','#e9e2e4']],
  ['folha','Folha',['#0c110d','#ff6a13','#8fd16a','#ecebd6']],['nevoa','Névoa',['#0b1014','#3aa6c9','#a8e6f0','#e6edf0']],
  ['areia','Areia',['#15100b','#c4502a','#e0b35a','#f2e3c6']],['raio','Relâmpago',['#0d0b14','#f2c230','#a873ff','#ece8f6']],
  ['rosinha','Rosinha',['#020413','#fd7299','#3d7bff','#eef1ff']],['terracota','Terracota',['#1c0e08','#fd4c02','#c58966','#f6e8de']],
  ['trilha','Trilha',['#04202b','#da3997','#1bb0e3','#fdfdff']],['rocha','Rocha',['#13110f','#c06a3a','#9cb4a8','#ece4d8']],['papel','Papel (claro)',['#efe7d3','#c0362c','#1a6f8a','#1d1712']],
  ['contraste','Alto contraste',['#000','#ff3340','#4ff0ff','#fff']]];
const FONTES_SITE = [['corte','Corte','Anton'],['pergaminho','Pergaminho','Kaisei Decol'],['terminal','Terminal','Chakra Petch'],
  ['recorte','Recorte','Archivo Black'],['pincel','Pincel','Shojumaru'],['arcade','Arcade','Bebas Neue']];
/* tema antigo -> paleta nova */
if (cfg.temaMesa && !cfg.pal) cfg.pal = { noturno: 'nevoa', contraste: 'contraste' }[cfg.temaMesa] || 'selo';
/* Paleta própria pela proporção áurea (regra da aula): principal → destaque (matiz −137,5°, brilho 95%),
   claro (saturação × 0,382, brilho sobe 38,2% do que falta) e escuro (brilho × 0,382). O fundo sai do escuro. */
const corHsb = (h) => { const n = parseInt(h.slice(1), 16), r = (n >> 16 & 255) / 255, g = (n >> 8 & 255) / 255, b = (n & 255) / 255, M = Math.max(r, g, b), m = Math.min(r, g, b), d = M - m; let H = 0;
  if (d) H = M === r ? ((g - b) / d) % 6 : M === g ? (b - r) / d + 2 : (r - g) / d + 4; return { h: (H * 60 + 360) % 360, s: M ? d / M * 100 : 0, b: M * 100 }; };
const hsbCor = ({ h, s, b }) => { s = Math.max(0, Math.min(100, s)) / 100; b = Math.max(0, Math.min(100, b)) / 100; const f = (n) => { const k = (n + h / 60) % 6; return b - b * s * Math.max(0, Math.min(k, 4 - k, 1)); };
  return '#' + [f(5), f(3), f(1)].map((v) => Math.round(v * 255).toString(16).padStart(2, '0')).join(''); };
const luz = (h) => { const n = parseInt(h.slice(1), 16), c = [n >> 16 & 255, n >> 8 & 255, n & 255].map((v) => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }); return .2126 * c[0] + .7152 * c[1] + .0722 * c[2]; };
const contraste = (a, b) => { const x = luz(a), y = luz(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };
function paletaAurea(base) {
  const P = corHsb(/^#[0-9a-f]{6}$/i.test(base || '') ? base : '#003bb2');
  const D = { h: (P.h - 137.5 + 360) % 360, s: P.s, b: 95 };
  const C = { h: P.h, s: P.s * .382, b: P.b + (100 - P.b) * .382 };
  const E = { h: P.h, s: P.s, b: P.b * .382 };
  const fundo = (b, s = .55) => hsbCor({ h: E.h, s: E.s * s, b });
  const v = {
    '--sumi': fundo(6), '--sumi2': fundo(9), '--sumi3': fundo(13), '--risco': fundo(24, .4), '--tintaPapel': fundo(9),
    '--selo': hsbCor(P), '--selo2': hsbCor({ ...P, b: P.b + (100 - P.b) * .382 }),
    '--sinal': hsbCor(D), '--sinal2': hsbCor({ ...D, s: D.s * .382 }),
    '--washi': hsbCor({ h: C.h, s: C.s * .2, b: 94 }), '--washi2': hsbCor({ h: C.h, s: C.s * .35, b: 82 }),
    '--txt': hsbCor({ h: C.h, s: C.s * .12, b: 96 }), '--mutd': hsbCor({ h: C.h, s: C.s * .3, b: 68 }), '--dimd': hsbCor({ h: C.h, s: C.s * .3, b: 46 }),
    '--brilho1': hsbCor({ ...P, b: 18 }), '--brilho2': hsbCor({ ...D, b: 14 }), '--ouro': hsbCor({ h: (P.h + 137.5) % 360, s: 62, b: 88 }),
    '--claroAureo': hsbCor(C), '--escuroAureo': hsbCor(E),
  };
  /* contraste garantido: a cor principal e o destaque precisam aparecer no fundo (3:1 pra botão e borda) */
  for (const k of ['--selo', '--sinal']) { let x = corHsb(v[k]), i = 0; while (contraste(hsbCor(x), v['--sumi']) < 3 && i++ < 20) x.b = Math.min(100, x.b + 4), x.s = Math.max(0, x.s - 2); v[k] = hsbCor(x); }
  v['--sobreSelo'] = contraste('#ffffff', v['--selo']) >= 4.5 ? '#ffffff' : v['--sumi'];
  return v;
}
const VARS_AUREAS = Object.keys(paletaAurea('#003bb2'));
/* paleta 'vila': Konoha folha, Suna areia, Kiri névoa, Kumo relâmpago, Iwa rocha (fonte/design.js põe o kanji) */
const VILA_PALETA = { Konoha: 'folha', Suna: 'areia', Kiri: 'nevoa', Kumo: 'raio', Iwa: 'rocha' };
function vilaDoTema() {
  const eu = EU(), f = (atual === 'ficha' && fichas.find((x) => x.id === fAtual)) || fichas.find((x) => x.id === cfg.ultimo) || (eu && fichas.find((x) => x.dono === eu.id));
  return f?.vila || 'Konoha';
}
const temaMesa = () => {
  const R = document.documentElement, escolha = cfg.pal || 'vila', pal = escolha === 'vila' ? (VILA_PALETA[vilaDoTema()] || 'folha') : escolha, fo = cfg.fonte || 'corte';
  delete R.dataset.temaMesa;
  if (pal === 'selo' || pal === 'propria') delete R.dataset.pal; else R.dataset.pal = pal;
  for (const k of VARS_AUREAS) R.style.removeProperty(k);
  if (pal === 'propria') for (const [k, x] of Object.entries(paletaAurea(cfg.palCor))) R.style.setProperty(k, x);
  if (fo === 'corte') delete R.dataset.fonte; else R.dataset.fonte = fo;
  /* fonte de tema só baixa quando alguém escolhe o tema (deixa a primeira abertura mais leve) */
  { const F = { pergaminho: 'Kaisei+Decol:wght@700&family=Zen+Kaku+Gothic+New:wght@500;700&family=IBM+Plex+Mono:wght@500;700', terminal: 'Chakra+Petch:wght@500;600;700&family=Share+Tech+Mono', recorte: 'Archivo+Black&family=Archivo+Narrow:wght@600;700&family=JetBrains+Mono:wght@500;700', pincel: 'Shojumaru&family=Barlow+Condensed:wght@600;700&family=JetBrains+Mono:wght@500;700', arcade: 'Bebas+Neue&family=Barlow+Condensed:wght@600;700' }[fo];
    if (F && !document.getElementById('fonteTema-' + fo)) { const l = document.createElement('link'); l.rel = 'stylesheet'; l.id = 'fonteTema-' + fo; l.href = 'https://fonts.googleapis.com/css2?family=' + F + '&display=swap'; document.head.append(l); } }
  R.classList.toggle('letraMaior', !!cfg.letraMaior);
};
temaMesa();

const telaMesa = document.createElement('div');
telaMesa.className = 'bloco';
const desenhaAparencia = () => {
  telaMesa.innerHTML = `<h2>Aparência</h2>
  <p class="trv">Fica salvo neste aparelho. Cada player pode usar a sua.</p>
  <label>Paleta</label><div class="apGrade" role="group" aria-label="Paleta">${PALETAS.map(([id, n, c]) =>
    `<button type="button" class="apOpc" data-ap-pal="${id}" aria-pressed="${(cfg.pal || 'vila') === id}"><span class="am">${c.map((x) => `<i style="background:${x}"></i>`).join('')}</span>${n}</button>`).join('')}</div>
  <div class="apPropria${cfg.pal === 'propria' ? ' on' : ''}"><label for="apCor">Paleta própria <small>(proporção áurea)</small></label>
    <div class="apLinha"><input type="color" id="apCor" value="${esc(cfg.palCor || '#003bb2')}" aria-label="Cor principal"><span class="am apAurea">${(() => { const v = paletaAurea(cfg.palCor); return ['--selo', '--sinal', '--claroAureo', '--escuroAureo'].map((k, i) => `<i style="background:${v[k]}" title="${['Principal', 'Destaque', 'Claro', 'Escuro'][i]}"></i>`).join(''); })()}</span>
    <button type="button" class="bt mini" data-ap-pal="propria" aria-pressed="${cfg.pal === 'propria'}">${cfg.pal === 'propria' ? 'Usando' : 'Usar'}</button></div>
    <div class="apVilas" role="group" aria-label="Cor de vila">${[['Konoha', '#e8590c'], ['Suna', '#c8902e'], ['Kiri', '#2f7fb5'], ['Kumo', '#d9a400'], ['Iwa', '#8a5a3b']].map(([v, c]) => `<button type="button" class="bt mini" data-ap-vila="${c}" style="--vc:${c}">${v}</button>`).join('')}</div>
    <p class="trv">Escolha uma cor: o destaque gira 137,5° no círculo, o claro e o escuro saem de 61,8% e 38,2%. O site ajusta o brilho se faltar contraste.</p></div>
  <label>Fonte</label><div class="apGrade" role="group" aria-label="Fonte">${FONTES_SITE.map(([id, n, f]) =>
    `<button type="button" class="apOpc" data-ap-fonte="${id}" aria-pressed="${(cfg.fonte || 'corte') === id}" style="font-family:'${f}'">${n}</button>`).join('')}</div>
  <label class="mesaCheck"><input type="checkbox" data-letra-mesa${cfg.letraMaior ? ' checked' : ''}>Texto maior</label>
  <p class="trv">Ctrl+K ou ⌘K abre a busca global. D abre o dado rápido.</p>`;
};
desenhaAparencia();
$('#cfEspaco').before(telaMesa);
telaMesa.addEventListener('click', (e) => {
  const vb = e.target.closest('[data-ap-vila]');
  if (vb) { cfg.palCor = vb.dataset.apVila; cfg.pal = 'propria'; temaMesa(); salvaCfg(); desenhaAparencia(); sfx('ok'); return; }
  const b = e.target.closest('[data-ap-pal],[data-ap-fonte]'); if (!b) return;
  if (b.dataset.apPal) cfg.pal = b.dataset.apPal; else cfg.fonte = b.dataset.apFonte;
  temaMesa(); if (typeof marcaVila === 'function') marcaVila(); salvaCfg(); desenhaAparencia(); sfx('ok');
});
telaMesa.addEventListener('input', (e) => {
  if (!e.target.matches('#apCor')) return;
  cfg.palCor = e.target.value; cfg.pal = 'propria'; temaMesa(); salvaCfg();
  const v = paletaAurea(cfg.palCor); telaMesa.querySelectorAll('.apAurea i').forEach((i, n) => { i.style.background = v[['--selo', '--sinal', '--claroAureo', '--escuroAureo'][n]]; });
});
telaMesa.addEventListener('change', (e) => {
  if (e.target.matches('#apCor')) { desenhaAparencia(); return; }
  if (!e.target.matches('[data-letra-mesa]')) return;
  cfg.letraMaior = e.target.checked ? 1 : 0; temaMesa(); salvaCfg();
});
$$('input[type=number]').forEach((i) => { i.inputMode = 'decimal'; });
document.addEventListener('focusin', (e) => {
  if (e.target.matches?.('input[type=number]')) e.target.inputMode = Number(e.target.step) % 1 ? 'decimal' : 'numeric';
});

const fichaTemporaria = () => fichas.find((f) => f.id === fAtual);
const favorita = (f) => (cfg.favoritas || []).includes(f.id);
let filtroElenco = '', tipoElenco = 'todas', ordemElenco = 'recentes';
function listaElenco() {
  const termo = nomeLore(filtroElenco);
  return fichas.filter((f) => !f.npc && /* NPC mora no mural, junto do time */
    (tipoElenco !== 'favoritas' || favorita(f)) &&
    (tipoElenco !== 'vivas' || !f.morto) &&
    [f.nome, f.vila, f.patente, CLA(f.cla)?.n, CLSF(f.cls)?.n].some((x) => nomeLore(x).includes(termo)))
    .sort((a,b) => ordemElenco==='nome'?a.nome.localeCompare(b.nome,'pt-BR'):ordemElenco==='nivel'?b.nivel-a.nivel:((b.em||0)-(a.em||0)));
}

const filtroMesa = document.createElement('div');
filtroMesa.className = 'filtroElenco';
filtroMesa.innerHTML = `<label>Buscar ficha<input type="search" placeholder="Nome, clã, classe ou vila"></label>
  <label>Mostrar<select><option value="todas">Todas</option><option value="favoritas">Favoritas</option><option value="vivas">Ativas</option></select></label>
  <label>Ordenar<select data-ordem><option value="recentes">Recentes</option><option value="nome">Nome</option><option value="nivel">Nível</option></select></label>
  <button class="bt" data-compara-fichas type="button">Comparar duas fichas</button>`;
$('#selGrade').before(filtroMesa);
$('input',filtroMesa).oninput = (e) => { filtroElenco = e.target.value; rFichas2(); };
$('select',filtroMesa).onchange = (e) => { tipoElenco = e.target.value; rFichas2(); };
$('[data-ordem]',filtroMesa).onchange=e=>{ordemElenco=e.target.value;rFichas2()};
$('[data-compara-fichas]',filtroMesa).onclick = () => comparaFichas(selFoco);

function favoritaFicha(f) {
  const novas = new Set(cfg.favoritas || []);
  if (novas.has(f.id)) novas.delete(f.id); else novas.add(f.id);
  cfg.favoritas = [...novas];
  salvaCfg(); rFichas2();
}
async function duplicaFicha(f) {
  const nome = (await kfPergunta('Nome da nova ficha', f.nome + ' (cópia)'))?.trim();
  if (!nome) return;
  const nova = structuredClone(f);
  const eu = cfg.perfil;
  Object.assign(nova, { id: 'f' + uuidLore().replace(/-/g,''), nome: nome.slice(0,80), em: Date.now(), teste: false,
    dono: eu?.id ?? null, donoNome: eu?.apelido ?? null, morto: false });
  if (!ehMestre()) {
    delete nova.mestre;
    delete nova.ganhos;
    nova.pedidos = [];
  }
  fichas.push(nova);
  salvar(); abreNinja(nova.id);
}

function comparaFichas(id) {
  if (fichas.length < 2) return toast('Crie uma segunda ficha para comparar.');
  const op = fichas.map((f) => `<option value="${esc(f.id)}">${esc(f.nome)}</option>`).join('');
  const m = modal(`<h2>Comparar fichas</h2><div class="campos"><label class="campo">Ficha A<select data-comp-a>${op}</select></label>
    <label class="campo">Ficha B<select data-comp-b>${op}</select></label></div><div class="scroll" data-comp-res></div><button class="bt" data-fecha>Fechar</button>`);
  const a = $('[data-comp-a]', m), b = $('[data-comp-b]',m);
  if (fichas.some((f) => f.id === id)) a.value=id;
  b.value=fichas.find((f) => f.id !== a.value).id;
  const muda = () => {
    const A = fichas.find((f)=>f.id===a.value), B = fichas.find((f)=>f.id===b.value);
    if (!A || !B) return;
    const v = calc(A), w = calc(B), total = [['Nível',A.nivel,B.nivel],['Vida',v.vida,w.vida],['Chakra',v.ck,w.ck],
      ['Soco',v.soco,w.soco],['Arma',v.arma,w.arma],['Jutsu C',v.jut,w.jut],['Genjutsu C',v.gen,w.gen],
      ['Cura C',v.cura,w.cura],['Resistência',v.res,w.res],['Ações',v.acoes,w.acoes],
      ...ATR.map(({k,n})=>[n,v.a[k],w.a[k]])];
    $('[data-comp-res]',m).innerHTML=`<table><thead><tr><th>Característica</th><th>${esc(A.nome)}</th><th>${esc(B.nome)}</th></tr></thead><tbody>${total
      .map(([l,x,y])=>`<tr><th scope="row">${esc(l)}</th><td>${fmt(x)}</td><td>${fmt(y)}</td></tr>`).join('')}</tbody></table>`;
  };
  a.onchange=b.onchange=muda; muda();
}

const vitrineOrigem = vitrine;
vitrine = function () {
  vitrineOrigem();
  const f = fichas.find((x)=>x.id===selFoco), info = $('.vtInfo',$('#selVitrine'));
  if (!f || !info) return;
  const acoes = document.createElement('div');
  acoes.className='loreAcoes';
  acoes.innerHTML=`<button type="button" class="bt" aria-pressed="${favorita(f)}" data-favorita>${favorita(f)?'★ Favorita':'☆ Favoritar'}</button>
    ${podeIni(f) ? '<button type="button" class="bt" data-dup-ficha>Duplicar ficha</button>' : ''}`;
  info.append(acoes);
  $('[data-favorita]',acoes).onclick=()=>favoritaFicha(f);
  const dup=$('[data-dup-ficha]',acoes);
  if(dup) dup.onclick=()=>duplicaFicha(f);
};

function notasFicha(f) {
  const m = modal(`<h2>Notas de ${esc(f.nome)}</h2><label class="campo">Notas pessoais neste navegador<textarea rows="6" maxlength="12000" placeholder="Use [[nome]] para ligar ao Lore.">${esc(cfg.notasFichas?.[f.id] || '')}</textarea></label>
    <div class="loreSugestoes" hidden></div><p role="status"></p><div data-nota-ficha></div><button class="bt" data-fecha>Fechar</button>`);
  const T = $('textarea',m), status=$('[role=status]',m), preview=$('[data-nota-ficha]',m);
  let paginas = [], mestre = false;
  const pinta = () => {
    preview.innerHTML = htmlLore(T.value, paginas, false);
    ligaPaginaLore(preview, paginas, mestre);
  };
  T.oninput = () => {
    const atual = { ...cfg.notasFichas, [f.id]: T.value };
    if (escreveLore(CFG, { ...cfg, notasFichas: atual })) {
      cfg.notasFichas = atual;
      status.textContent = 'Nota salva neste navegador.';
    } else status.textContent = 'Sem espaço neste navegador.';
    pinta();
  };
  pinta();
  const papel = ehMestre(), t = arqToken();
  carregaLore().then((dados) => {
    if (!m.isConnected || papel !== ehMestre() || t !== arqToken()) return;
    paginas = dados.paginas; mestre = dados.mestre;
    completaLore(T, $('.loreSugestoes', m), paginas);
    pinta();
  }).catch(()=>{});
}
$('#btFichaTeste').onclick = abreFichaTeste;
$('#fMais').insertAdjacentHTML('beforeend','<button class="bt" id="fNotaRapida">Notas</button>');
$('#fMais').insertAdjacentHTML('afterbegin','<button class="bt" id="fImagem">Imagem da ficha</button>');
$('#fNotaRapida').onclick = () => { const f = fichaTemporaria(); if (f) notasFicha(f); };
$('#fImagem').onclick = async (e) => {
  const f = fichaTemporaria();
  if (!f) return;
  const b = e.currentTarget;
  b.disabled=true;
  const cv=document.createElement('canvas'); cv.width=1080; cv.height=1440;
  try {
    await cartaoNinja(f,cv);
    await baixaCanvas(cv,'ficha-' + slug(f.nome) + '.png');
  } catch { toast('Não foi possível gerar a imagem da ficha.'); }
  finally { b.disabled=false; }
};

function vidaUndo(f, vida, chakra) {
  const mudouVida=f.vidaAt!==vida, mudouChakra=f.ckAt!==chakra;
  const depoisVida=f.vidaAt, depoisChakra=f.ckAt;
  salvar(); rFicha();
  if (!mudouVida && !mudouChakra) return;
  avisoAcao('Vida e chakra atualizados.','Desfazer',() => {
    const atual=fichas.find((x)=>x.id===f.id);
    if (!atual || (mudouVida && atual.vidaAt!==depoisVida) || (mudouChakra && atual.ckAt!==depoisChakra)) {
      toast('A ficha recebeu outra alteração.');return;
    }
    if(mudouVida)atual.vidaAt=vida;
    if(mudouChakra)atual.ckAt=chakra;
    salvar();
    if(fAtual===atual.id)rFicha();
    toast('Alteração desfeita.');
  });
}

function estadoSyncMesa() {
  const s = $('[data-estado-sync]', acoesMesa);
  if (!s) return;
  const pendentes = filaLore();
  const pendente = loreSincronizando || NUVEM.salvando || NUVEM.sujo || NUV.fichasEnviando || Object.values(NUV.pend).some(Boolean);
  const falha = navigator.onLine === false || NUV.falhas || NUVEM.falhas || NUVEM.esperando || pendentes.some((q) => !q.erro);
  const status = falha ? 'Sem conexão' : pendentes.some((q)=>q.erro) ? 'Revisar fila' : pendente ? 'Salvando…' :
    nuvemOn ? 'Salvo' : 'Neste aparelho';
  if (s.textContent !== status) s.textContent = status;
  s.hidden = !['Sem conexão', 'Revisar fila', 'Salvando…'].includes(status);
}
acoesMesa.insertAdjacentHTML('beforeend','<span class="estadoSync" data-estado-sync role="status"></span>');
setInterval(estadoSyncMesa,1000);
window.addEventListener('online', () => {
  estadoSyncMesa();
  if (!window.__loreDemo) {
    if (nuvemOn) nuvemPuxa(true);
    else nuvemLiga();
    sobeFichas();
    if (NUVEM.esperando) NUVEM.reconecta();
    else if (NUVEM.sujo) NUVEM.iniciaEnvio();
  }
});
window.addEventListener('offline',estadoSyncMesa);

$('#bkExp').onclick = async () => {
  const o = { kf: 2, em: new Date().toISOString() };
  for (const k of BK_K) o[k] = leituraLore(k, null);
  o['konfusao.fichas'] = fichas;
  o['konfusao.cronica'] = CRON;
  o['konfusao.mapa'] = MAPA;
  o['konfusao.arena'] = AR ?? o['konfusao.arena'];
  if (pendenciaArena()?.luta) o.arenaPendente = pendenciaArena().luta;
  o['konfusao.arquivos'] = editaCofre() ? ARQ : filtraArq(ARQ);
  o['konfusao.cfg'] = { ...cfg };
  delete o['konfusao.cfg'].pinM;
  delete o['konfusao.cfg'].perfil;
  const lore = await carregaLore().catch(() => null);
  if (lore) o.lore = lore.paginas;
  const marca = marcaLore();
  if (marca && !window.__loreDemo) {
    o.rascunhosLore = {};
    const pre = LORE_RASC + '.' + marca + '.';
    for (const k of Object.keys(localStorage).filter((n)=>n.startsWith(pre))) {
      o.rascunhosLore[k.slice(pre.length)] = leituraLore(k,null);
    }
  }
  baixaMesa(new Blob([JSON.stringify(o)],{type:'application/json'}), 'konfusao-backup-' + new Date().toISOString().slice(0,10) + '.json');
  toast(lore?.offline || !lore ? 'Backup baixado. O Lore estava sem conexão.' : 'Backup baixado.');
};

function validaBackupMesa(o) {
  if (!o || ![1,2].includes(o.kf)) throw new Error('Este arquivo não é um backup do Kon Fusão.');
  const valida = {
    'konfusao.fichas': (v) => Array.isArray(v) && v.every((f) => typeof f?.nome === 'string' && typeof f?.id === 'string' && typeof f?.cla === 'string'),
    'konfusao.cronica': (v) => Array.isArray(v.arcos) && v.arcos.every((a) => typeof a?.id === 'string' && Array.isArray(a.sessoes)),
    'konfusao.mapa': (v) => v.pins && typeof v.pins === 'object' && Object.values(v.pins).every(Array.isArray),
    'konfusao.arquivos': (v) => Array.isArray(v.itens) && v.itens.every((a) => typeof a?.nome === 'string'),
    'konfusao.caderno': (v) => Array.isArray(v.itens),
    'konfusao.arena': (v) => Array.isArray(v.comb) && Array.isArray(v.ordem),
    'konfusao.cfg': (v) => typeof v === 'object' && !Array.isArray(v),
  };
  for (const k of BK_K) if (o[k] != null && !valida[k](o[k])) throw new Error('O backup contém uma seção inválida: ' + k.split('.').at(-1) + '.');
}

$('#bkImp').onclick = () => {
  const m = modal(`<h2>Restaurar backup</h2><p class="trv">Substitui os dados locais. No Lore, o mestre pode mesclar as páginas novas como privadas.</p>
    <label class="campo">Arquivo JSON<input type="file" data-bk-arq accept=".json,application/json"></label>
    <label class="campo">Ou cole o JSON<textarea rows="5" data-bk-texto></textarea></label>
    ${marcaLore() ? '<label class="mesaCheck"><input type="checkbox" data-bk-lore>Adicionar ao Lore as páginas com nomes novos</label>' : ''}
    <p role="status"></p><div class="loreAcoes"><button class="bt pri" data-bk-restaura>Restaurar</button><button class="bt" data-fecha>Fechar</button></div>`);
  const status = $('[role=status]',m), b=$('[data-bk-restaura]',m), f=$('[data-bk-arq]',m);
  b.onclick=async()=>{
    b.disabled=true;
    const antes = new Map();
    let restaurouLore = false;
    try {
      const arquivo = f.files[0];
      if (arquivo?.size > 20_000_000) throw new Error('O arquivo deve ter até 20 MB.');
      const o=JSON.parse(arquivo ? await arquivo.text() : $('[data-bk-texto]',m).value);
      validaBackupMesa(o);
      if (!await kfConfirma('Restaurar os dados locais deste backup?')) return;
      const marca = marcaLore();
      const grava = new Map();
      for (const k of BK_K) {
        if (o[k] === undefined) continue;
        if (k === CFG) {
          const c = { ...o[k] };
          delete c.pinM; delete c.perfil;
          grava.set(k, { ...cfg, ...c });
        } else grava.set(k, o[k]);
      }
      if (marca && o.rascunhosLore && typeof o.rascunhosLore === 'object') {
        for (const [id,p] of Object.entries(o.rascunhosLore)) {
          if (/^(?:novo|[\da-f-]{36})$/.test(id) && p && typeof p.nome === 'string') grava.set(LORE_RASC+'.'+marca+'.'+id,p);
        }
      }
      for (const [k,v] of grava) { antes.set(k,localStorage.getItem(k)); localStorage.setItem(k,JSON.stringify(v)); }
      if ($('[data-bk-lore]',m)?.checked && Array.isArray(o.lore) && o.lore.length) {
        const paginas = dadosDoSlotLore(o.lore);
        if (paginas.length) {
          await gravaLore('/importar','POST',{paginas});
          restaurouLore = true;
        }
      }
      status.textContent='Backup restaurado. Recarregando…';
      setTimeout(()=>location.reload(),600);
    } catch(e) {
      if (!restaurouLore) for (const [k,v] of antes) { try { if (v===null) localStorage.removeItem(k); else localStorage.setItem(k,v); } catch {} }
      status.textContent = e.message || 'Não foi possível restaurar.';
    } finally { b.disabled=false; }
  };
};

/* Fechar menus secundários sem interceptar ações de campos e modais. */
document.addEventListener('click', (e) => {
  for (const menu of $$('details.grupoAcoes[open]')) {
    if (!menu.contains(e.target) || e.target.closest('button')) menu.open = false;
  }
});
document.addEventListener('keydown', (e) => {
  if (e.key !== 'Escape' || $('.modal')) return;
  const aberto = $('details.grupoAcoes[open]', document.activeElement?.closest('.cena') || document);
  if (!aberto || aberto.closest('[hidden]')) return;
  e.preventDefault();
  e.stopImmediatePropagation();
  aberto.open = false;
  $('summary', aberto)?.focus();
}, true);
