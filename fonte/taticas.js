/* Táticas de mesa, usadas pelo motor (fonte/motor.js):
   - terreno: zonas de cobertura e de terreno alto que o mestre pinta na mesa (A.mesa.terreno);
   - combo: aliado que bate no mesmo alvo logo depois de outro aliado ganha bônus (+2 se for do mesmo time);
   - fadiga: o mesmo jutsu usado seguido fica mais caro (3º uso +25%, 4º +50%... até o dobro). */
const TATICA = (() => {
  /* a luta pode estar dividida em camadas (fonte/camadas.js): cada lutador usa a mesa do lugar onde está */
  const mesaDe = (A, c) => {
    if (!A) return null;
    const dono = c && !c.camada && c.mestreDe && Array.isArray(A.comb) ? A.comb.find((x) => x.id === c.mestreDe) : null;
    const id = c && (c.camada || (dono && dono.camada));
    const L = id && Array.isArray(A.camadas) ? A.camadas.find((l) => l && l.id === id) : null;
    return (L && L.mesa) || A.mesa;
  };
  const zonas = (A, c) => { const M = mesaDe(A, c); return M && Array.isArray(M.terreno) ? M.terreno : []; };
  const pos = (A, c) => { const M = mesaDe(A, c); return c && M && M.pos ? M.pos[c.id] : null; };
  const dentro = (z, p) => !!p && Math.hypot(p.x - z.x, p.y - z.y) <= z.r;
  const zonaDe = (A, c, k) => { const p = pos(A, c); return p ? zonas(A, c).find((z) => z.k === k && dentro(z, p)) : null; };
  const distante = (tipo, o) => tipo === 'jutsu' || (!!(o && o.distancia) && ['arma', 'soco', 'tecnica'].includes(tipo));
  const lesao = (c, n) => Array.isArray(c && c.lesoes) && c.lesoes.includes(n);
  const FIS_OU_JUT = ['soco', 'arma', 'tecnica', 'jutsu'];

  const climaDe = (A, c) => { const M = mesaDe(A, c); return (M && M.clima) || {}; };
  const ck = (autor, nomeTec) => (typeof ckEfeito === 'function' ? ckEfeito(autor && autor.st && autor.st.ctrl, nomeTec) : null);
  function atk(A, autor, alvo, tipo, nota, o) {
    if (!alvo || !autor || alvo.id === autor.id) return 0;
    let b = 0;
    const cl = climaDe(A, autor), longe = distante(tipo, o), olho = !!autor.olho;
    if (longe && cl.t === 'nevoa' && !olho) { b -= 2; nota.push('−2 névoa'); }
    if (longe && cl.t === 'tempestade') { b -= 1; nota.push('−1 tempestade'); }
    if (longe && cl.h === 'noite' && !olho) { b -= 1; nota.push('−1 noite'); }
    if (cl.h === 'noite' && autor.st && autor.st.cls === 'kag') { b += 1; nota.push('+1 sombra da noite'); }
    if (['jutsu', 'genjutsu'].includes(tipo)) { const e = ck(autor, o && o.nomeTec); if (e && e.dado) { b += e.dado; nota.push(`+${e.dado} ${e.t}`); } }
    if (['soco', 'arma', 'tecnica'].includes(tipo) && lesao(autor, 'Braço ferido')) { b -= 1; nota.push('−1 braço ferido'); }
    if (FIS_OU_JUT.includes(tipo) && zonaDe(A, autor, 'alto') && !zonaDe(A, alvo, 'alto')) { b += 1; nota.push('+1 terreno alto'); }
    const u = A && A.ultGolpe;
    if (u && FIS_OU_JUT.concat('genjutsu').includes(tipo) && u.alvo === alvo.id && u.autor !== autor.id && u.lado === autor.lado && u.rodada === A.rodada && alvo.lado !== autor.lado) {
      const v = u.time && autor.time && u.time === autor.time ? 2 : 1;
      b += v; nota.push(`+${v} combo com ${u.nome}${v === 2 ? ' (mesmo time)' : ''}`);
    }
    return b;
  }
  function def(A, alvo, atacante, tipoAtq, o, nota, tipoDef) {
    if (!atacante || !alvo) return 0;
    let b = 0;
    if (['bloqueio', 'esquiva'].includes(tipoDef) && lesao(alvo, 'Costela trincada')) { b -= 1; nota.push('−1 costela trincada'); }
    const z = zonaDe(A, alvo, 'cob');
    if (z && !dentro(z, pos(A, atacante)) && distante(tipoAtq, o)) { b += 2; nota.push('+2 cobertura'); }
    if (FIS_OU_JUT.includes(tipoAtq) && zonaDe(A, alvo, 'alto') && !zonaDe(A, atacante, 'alto')) { b += 1; nota.push('+1 terreno alto'); }
    return b;
  }
  /* quanto o próximo uso dessa técnica custa a mais (0 = normal) */
  function fadiga(autor, nomeTec) {
    const f = autor && autor.fadiga;
    if (!nomeTec || !f || f.n !== nomeTec) return 0;
    return Math.min(1, 0.25 * Math.max(0, f.k - 1));
  }
  /* dano extra: clima mexe nos elementos e o controle de chakra afinado bate mais */
  const CLIMA_EL = { chuva: { suiton: .15, raiton: .1, katon: -.15 }, tempestade: { raiton: .2, fuuton: .1, katon: -.2 }, neve: { suiton: .1, katon: -.1 } };
  function danoExtra(A, autor, acao, tipo) {
    const R = [], cl = climaDe(A, autor), el = acao && acao.elem, m = CLIMA_EL[cl.t];
    if (tipo === 'jutsu' && m && el && m[el]) R.push([({ chuva: 'chuva', tempestade: 'tempestade', neve: 'neve' })[cl.t], m[el]]);
    if (tipo === 'jutsu') { const e = ck(autor, acao && acao.nomeTec); if (e && e.dano) R.push([e.t, e.dano]); }
    return R;
  }
  const ckCusto = (autor, nomeTec) => ck(autor, nomeTec);
  /* lesão Chakra instável: +20% no custo */
  const instavel = (autor) => (lesao(autor, 'Chakra instável') ? 0.2 : 0);
  /* depois de uma ação que deu certo: anota combo e fadiga */
  function registra(A, autor, acao) {
    if (!A || !autor || !acao) return;
    const t = acao.tipo;
    if (['jutsu', 'genjutsu', 'cura', 'escudo', 'tecnica'].includes(t) && acao.nomeTec) {
      const f = autor.fadiga;
      autor.fadiga = f && f.n === acao.nomeTec ? { n: f.n, k: f.k + 1 } : { n: acao.nomeTec, k: 1 };
    } else if (['soco', 'arma'].includes(t)) delete autor.fadiga;
    const alvo = (acao.alvos || [])[0];
    if (FIS_OU_JUT.concat('genjutsu').includes(t) && alvo)
      A.ultGolpe = { autor: autor.id, nome: autor.nome, lado: autor.lado, time: autor.time || '', alvo, rodada: A.rodada };
    else if (A.ultGolpe && A.ultGolpe.lado !== autor.lado) delete A.ultGolpe;
  }
  /* inimigo agiu: o combo do outro lado quebra */
  function quebraCombo(A, autor) { if (A && A.ultGolpe && autor && A.ultGolpe.lado !== autor.lado) delete A.ultGolpe; }
  return { atk, def, fadiga, instavel, lesao, danoExtra, ckCusto, climaDe, registra, quebraCombo, zonaDe, zonas, mesaDe };
})();
if (typeof module !== 'undefined') module.exports = TATICA;
