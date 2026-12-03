import { fixosIniciais, nomeJutsu, opcoesJutsuInicial, vagasIniciais, jutsusKit, papelKit, cabeNoKit, KIT_PAPEIS } from "./catalogo-inicial.mjs";

const arr = v => Array.isArray(v) ? v : [];
const novo = (n, extra = false) => ({ n, m: "Iniciante", a: 0, ma: 0, ...(extra ? { ext: 1 } : { ini: 1 }) });

export function validaIniciais(f, anterior) {
  const antes = arr(anterior?.jutsus);
  if (!f.iniOk) return antes;
  const ficha = anterior ?? f;
  if (!anterior && f.iniModelo===2) {
    const entradas=arr(f.jutsus);
    if(entradas.length<2||entradas.length>3)return antes;
    const disponiveis=new Map(jutsusKit(f).map(j=>[j[1],j]));
    const nomes=entradas.map(j=>j?.n);
    if(new Set(nomes).size!==nomes.length||nomes.some(n=>!disponiveis.has(n)))return antes;
    /* ordem do kit: apoio, ofensivo do elemento do ninja, apoio opcional */
    if(nomes.some((n,i)=>!cabeNoKit(disponiveis.get(n),KIT_PAPEIS[i],f)))return antes;
    return nomes.map(n=>novo(n));
  }
  const fixos = fixosIniciais(ficha);
  const conhecidos = new Set(antes.map(j => nomeJutsu(j?.n)));
  if (anterior && (anterior.iniOk || anterior.morto || antes.some(j => j?.ini || j?.ext) ||
    (fixos.length && fixos.every(n => conhecidos.has(n))))) return antes;

  const recebidos = arr(f.jutsus).filter(j => j && !conhecidos.has(nomeJutsu(j.n)) && (j.ini || j.ext));
  if (anterior && !recebidos.length) return antes;
  const marcados = new Set(recebidos.filter(j => j.ini && !j.ext).map(j => nomeJutsu(j.n)));
  const lista = [...antes];
  const candidatos = new Map(opcoesJutsuInicial(ficha, '', [...conhecidos]).map(j => [j[1], j[2]]));
  const vagas = vagasIniciais(ficha);
  const usados = new Set();
  let extra = false;
  for (const nome of fixos) {
    if (conhecidos.has(nome)) continue;
    if (!marcados.has(nome)) return antes;
    lista.push(novo(nome));
  }
  for (const j of recebidos) {
    const nome = nomeJutsu(j.n);
    if (usados.has(nome) || (j.ini && j.ext)) return antes;
    usados.add(nome);
    if (fixos.includes(nome)) continue;
    const rank = candidatos.get(nome);
    if (!rank) return antes;
    if (j.ext) {
      if (extra) return antes;
      extra = true;
    } else {
      const vaga = vagas.indexOf(rank);
      if (vaga < 0) return antes;
      vagas.splice(vaga,1);
    }
    lista.push(novo(nome, !!j.ext));
  }
  return vagas.length ? antes : lista;
}
