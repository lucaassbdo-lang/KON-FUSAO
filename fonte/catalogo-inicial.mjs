import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { runInNewContext } from "node:vm";

const fonte = nome => readFileSync(new URL(nome, import.meta.url), "utf8");
const chaves = "JT, INI, INI_ESC, ELEM_JT, JT_ALIASES, HERANCAS, NATUREZAS_HIDEN, TECNICAS_COM_MARCO, ROLA, EL_RARO, JT_RARO";
const lotes = readdirSync(new URL(".", import.meta.url)).filter(n => /^jutsus-novos-\w+\.js$/.test(n)).sort();
const catalogo = runInNewContext(["data.js", "elementos-dados.js", "jutsus-novos.js", ...lotes].map(fonte).join("\n") + "\n;({" + chaves + "})", {}, { timeout: 1000 });
/* o mínimo pra conferir ponto e perk no servidor: quem compra o quê, sem texto */
const REG = runInNewContext(fonte("data.js") + "\n;({ATR, CLAS, CLS, PK, PK_GER})", {}, { timeout: 1000 });
catalogo.PTS = { atr: REG.ATR.map((a) => a.k), cla: Object.fromEntries(REG.CLAS.map((c) => [c.id, { livre: c.livre ? 1 : 0, fx: c.fx || {} }])),
  cls: Object.fromEntries(REG.CLS.map((c) => [c.id, { at: c.at, pts: c.pts || 30, ger: REG.PK_GER.includes(c.id) ? 1 : 0 }])), pk: Object.fromEntries(REG.PK.map((p) => [p[1], p[0]])) };
catalogo.JT = catalogo.JT.map(([grupo, nome, rank, , cla]) => [grupo, nome, rank, null, cla || ""]);
const mod = `/* Gerado pelo build. Edite fonte/data.js, fonte/jutsus-novos*.js e fonte/criacao-regras.js. */
const catalogo = ${JSON.stringify(catalogo)};
const { ${chaves}, PTS } = catalogo;
${fonte("criacao-regras.js")}
${fonte("linhagem-regras.js")}
${fonte("loja-regras.js")}
${fonte("equip-modelos.js")}
${fonte("loja-catalogo.js")}
${fonte("loja-estoque.js")}
${fonte("pontos-regras.js")}
export default catalogo;
export { afinDeNascenca, elsDe, fixosIniciais, vagasIniciais, opcoesJutsuInicial, nomeJutsu, validaCompras, chavesLinhagem, marcosLinhagemValidos, papelKit, jutsusKit, cabeNoKit, KIT_PAPEIS, validaEquipamento, camposBingo, fichaPublica, tiraLacre, devolveLacre, numeraFicha, lojaItens, motivoCompra, aplicaCompra, itensDoPlayer, lojaSnap, lojaVeste, LOJA_BASE, camposSegredo, npcPublico, cofrePublico, muralPublico, validaPontos, perksFora, lojaCompra, lojaEncomenda, lojaRetira, lojaMestre, lojaPublica, lojaCala, estadoLoja, lojaPrateleira, lojaIdsValidos, lojaCatalogo, numLojaReal, diaLojaReal, alinhaEquip, equipDoPlayer };
`;
writeFileSync(new URL("../netlify/lib/catalogo-inicial.mjs", import.meta.url), mod);
