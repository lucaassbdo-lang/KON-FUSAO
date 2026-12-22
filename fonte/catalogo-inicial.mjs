import { readFileSync, writeFileSync } from "node:fs";
import { runInNewContext } from "node:vm";

const fonte = nome => readFileSync(new URL(nome, import.meta.url), "utf8");
const chaves = "JT, INI, INI_ESC, ELEM_JT, JT_ALIASES, HERANCAS, NATUREZAS_HIDEN, TECNICAS_COM_MARCO, ROLA";
const catalogo = runInNewContext(fonte("data.js") + "\n;({" + chaves + "})", {}, { timeout: 1000 });
catalogo.JT = catalogo.JT.map(([grupo, nome, rank, , cla]) => [grupo, nome, rank, null, cla || ""]);
const mod = `/* Gerado pelo build. Edite fonte/data.js e fonte/criacao-regras.js. */
const catalogo = ${JSON.stringify(catalogo)};
const { ${chaves} } = catalogo;
${fonte("criacao-regras.js")}
${fonte("linhagem-regras.js")}
${fonte("loja-regras.js")}
export default catalogo;
export { elsDe, fixosIniciais, vagasIniciais, opcoesJutsuInicial, nomeJutsu, validaCompras, chavesLinhagem, marcosLinhagemValidos, papelKit, jutsusKit, cabeNoKit, KIT_PAPEIS, validaEquipamento, camposBingo, fichaPublica,numeraFicha, lojaItens, motivoCompra, aplicaCompra, itensDoPlayer, LOJA_BASE };
`;
writeFileSync(new URL("../netlify/lib/catalogo-inicial.mjs", import.meta.url), mod);
