/* Táticas de mesa, usadas pelo motor (fonte/motor.js):
   - terreno: zonas de cobertura e de terreno alto que o mestre pinta na mesa (A.mesa.terreno);
   - combo: aliado que bate no mesmo alvo logo depois de outro aliado ganha bônus (+2 se for do mesmo time);
   - fadiga: o mesmo jutsu usado seguido fica mais caro (3º uso +25%, 4º +50%... até o dobro). */
const TATICA = (() => {
  const zonas = (A) => (A && A.mesa && Array.isArray(A.mesa.terreno) ? A.mesa.terreno : []);
  const pos = (A, c) => (c && A && A.mesa && A.mesa.pos ? A.mesa.pos[c.id] : null);
  const dentro = (z, p) => !!p && Math.hypot(p.x - z.x, p.y - z.y) <= z.r;
  const zonaDe = (A, c, k) => { const p = pos(A, c); return p ? zonas(A).find((z) => z.k === k && dentro(z, p)) : null; };
  const distante = (tipo, o) => tipo === 'jutsu' || (!!(o && o.distancia) && ['arma', 'soco', 'tecnica'].includes(tipo));
  const lesao = (c, n) => Array.isArray(c && c.lesoes) && c.lesoes.includes(n);
  const FIS_OU_JUT = ['soco', 'arma', 'tecnica', 'jutsu'];

  function atk(A, autor, alvo, tipo, nota) {
    if (!alvo || !autor || alvo.id === autor.id) return 0;
    let b = 0;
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
  return { atk, def, fadiga, instavel, lesao, registra, quebraCombo, zonaDe, zonas };
})();
if (typeof module !== 'undefined') module.exports = TATICA;
