import { getStore } from "@netlify/blobs";
import { randomUUID } from "node:crypto";
import { aparelhoDoMestre } from "../lib/mestre.mjs";

const TIPOS = ["nota", "personagem", "inimigo", "local", "faccao", "item", "sessao", "missao"];
const VISIBILIDADES = ["mestre", "todos", "revelado"];
const CHAVE = "paginas";
const IMAGEM = /^data:image\/(?:png|jpeg|webp|gif);base64,([A-Za-z0-9+/]+={0,2})$/;
const json = (dados, status = 200) => Response.json(dados, { status, headers: { "cache-control": "no-store" } });

class Recusa extends Error {
  constructor(status, mensagem) {
    super(mensagem);
    this.status = status;
  }
}

function texto(valor, limite, campo) {
  if (typeof valor !== "string" || valor.length > limite) throw new Recusa(400, campo + " inválido.");
  return valor.trim();
}

const normaliza = (nome) => nome.normalize("NFD").replace(/\p{M}/gu, "").replace(/\s+/g, " ").trim().toLowerCase();

function valida(pagina) {
  if (!pagina || !TIPOS.includes(pagina.tipo) || !VISIBILIDADES.includes(pagina.visibilidade)) {
    throw new Recusa(400, "Tipo ou visibilidade inválida.");
  }
  const nome = texto(pagina.nome, 120, "Nome");
  if (!normaliza(nome)) throw new Recusa(400, "Informe o nome.");
  const tags = pagina.tags ?? [];
  const imagens = pagina.imagens ?? [];
  if (!Array.isArray(tags) || tags.length > 16 || !Array.isArray(imagens) || imagens.length > 4) {
    throw new Recusa(400, "Use até 16 tags e 4 imagens por página.");
  }
  for (const imagem of imagens) {
    const dados = typeof imagem === "string" && imagem.length <= 334_000 && imagem.match(IMAGEM)?.[1];
    if (!dados || dados.length % 4 || Buffer.byteLength(dados, "base64") > 250_000) {
      throw new Recusa(400, "Use imagens PNG, JPEG, WebP ou GIF de até 250 KB.");
    }
  }
  return {
    nome, tipo: pagina.tipo, visibilidade: pagina.visibilidade,
    texto: texto(pagina.texto ?? "", 60_000, "Texto"),
    segredo: texto(pagina.segredo ?? "", 40_000, "Segredo"),
    regiao: texto(pagina.regiao ?? "", 120, "Região"),
    data: texto(pagina.data ?? "", 30, "Data"),
    tags: [...new Set(tags.map((t) => texto(t, 40, "Tag")).filter(Boolean))],
    imagens,
  };
}

const tamanho = (dados) => Buffer.byteLength(JSON.stringify(dados));
const abreColecao = (d) => Array.isArray(d) ? { paginas: d, historico: {} } : (d || { paginas: [], historico: {} });

function gravaPagina(dados, id, anterior, operacao) {
  const em = new Date().toISOString();
  const mudouVis = dados.visibilidade === "revelado" && anterior?.visibilidade !== "revelado";
  return { ...dados, id, em, versao: (anterior?.versao || 0) + 1,
    ...(operacao ? { operacao } : {}),
    ...(dados.visibilidade === "revelado" ? { reveladoEm: mudouVis ? em : anterior.reveladoEm || em } : {}),
  };
}

function reduzHistorico(colecao) {
  const entradas = Object.entries(colecao.historico)
    .flatMap(([id, versoes]) => versoes.map((v) => ({ id, v })))
    .sort((a, b) => String(a.v.em || "").localeCompare(String(b.v.em || "")));
  let bytes = tamanho(colecao);
  for (const { id, v } of entradas) {
    if (bytes <= 4_000_000) break;
    colecao.historico[id] = colecao.historico[id].filter((x) => x.versao !== v.versao);
    if (!colecao.historico[id].length) delete colecao.historico[id];
    bytes -= tamanho(v);
  }
}

export function criar(
  abreLore = () => getStore({ name: "konfusao-lore", consistency: "strong" }),
  abreMesa = () => getStore({ name: "konfusao", consistency: "strong" }),
) {
  return async (req) => {
    try {
      const caminho = new URL(req.url).pathname.replace(/\/$/, "");
      const raiz = caminho === "/api/lore";
      const importar = caminho === "/api/lore/importar" && req.method === "POST";
      const url = new URL(req.url);
      const id = caminho.match(/^\/api\/lore\/([0-9a-f-]{36})$/)?.[1];
      if (!raiz && !id && !importar) return json({ erro: "Página inexistente." }, 404);
      const listar = raiz && req.method === "GET";
      const nova = raiz && req.method === "POST";
      const atualiza = !!id && req.method === "PUT";
      const apaga = !!id && req.method === "DELETE";
      if (!listar && !nova && !atualiza && !apaga && !importar) return json({ erro: "Método não permitido." }, 405);

      const chave = req.headers.get("authorization")?.match(/^Bearer (\S+)$/i)?.[1];
      const mestre = !!(chave && await aparelhoDoMestre(abreMesa(), chave));
      if (listar) {
        const { paginas, historico } = abreColecao(await abreLore().get(CHAVE, { type: "json" }));
        const pedido = url.searchParams.get("historico");
        if (pedido) {
          if (!mestre) return json({ erro: "Histórico reservado ao mestre." }, 403);
          if (!paginas.some((p) => p.id === pedido)) return json({ erro: "Página inexistente." }, 404);
          return json({ versoes: historico[pedido] || [] });
        }
        const visiveis = mestre ? paginas : paginas.filter((p) => p.visibilidade !== "mestre")
          .map(({ id, nome, tipo, visibilidade, texto, tags, imagens, regiao, data, reveladoEm }) =>
            ({ id, nome, tipo, visibilidade, texto, tags, imagens, regiao, data, reveladoEm }));
        return json({ mestre, paginas: visiveis });
      }
      if (!mestre) return json({ erro: "Entre pela porta do mestre para editar o Lore." }, 403);

      const bruto = await req.text();
      if (Buffer.byteLength(bruto) > (importar ? 4_000_000 : 1_650_000)) return json({ erro: "Página grande demais." }, 413);
      let b;
      try { b = JSON.parse(bruto); } catch { return json({ erro: "JSON inválido." }, 400); }
      if (!nova && !importar && (!Number.isSafeInteger(b?.versao) || b.versao < 1)) {
        return json({ erro: "Versão da página inválida." }, 400);
      }
      if (importar && (!Array.isArray(b?.paginas) || b.paginas.length > 500)) {
        return json({ erro: "Selecione até 500 páginas por importação." }, 400);
      }
      const novas = importar ? b.paginas.map(valida) : [];
      const limpa = apaga || importar ? null : valida(b?.pagina);
      const operacao = typeof b?.operacao === "string" && /^[0-9a-f-]{36}$/.test(b.operacao) ? b.operacao : null;
      const store = abreLore();
      const paginaId = id ?? randomUUID();
      for (let tentativa = 0; tentativa < 5; tentativa++) {
        const registro = await store.getWithMetadata(CHAVE, { type: "json" });
        const colecao = abreColecao(registro?.data);
        const { paginas, historico } = colecao;
        if (registro && !registro.etag) throw new Recusa(503, "O Lore está indisponível.");
        let resposta;
        if (importar) {
          const nomes = new Set(paginas.map((p) => normaliza(p.nome)));
          let importadas = 0;
          for (const nova of novas) {
            const nome = normaliza(nova.nome);
            if (nomes.has(nome)) continue;
            nomes.add(nome);
            paginas.push(gravaPagina(nova, randomUUID(), null));
            importadas++;
          }
          resposta = { importadas, ignoradas: novas.length - importadas };
        } else {
          if (operacao && !apaga) {
            const repetida = paginas.find((p) => p.operacao === operacao && (nova || p.id === id));
            if (repetida) return json({ pagina: repetida });
          }
          const i = paginas.findIndex((p) => p.id === paginaId);
          if (!nova && i < 0) return json({ erro: "Página inexistente." }, 404);
          const anterior = paginas[i];
          if (!nova && anterior.versao !== b.versao) {
            return json({ erro: "Esta página mudou. Reabra a versão atual antes de editar." }, 409);
          }
          if (!apaga && paginas.some((p) => p.id !== paginaId && normaliza(p.nome) === normaliza(limpa.nome))) {
            return json({ erro: "Já existe uma página com esse nome." }, 409);
          }
          const pagina = apaga ? null : gravaPagina(limpa, paginaId, anterior, operacao);
          if (apaga) {
            paginas.splice(i, 1);
            delete historico[paginaId];
          } else if (nova) paginas.push(pagina);
          else {
            historico[paginaId] = [anterior, ...(historico[paginaId] || [])].slice(0, 8);
            paginas[i] = pagina;
          }
          resposta = { pagina };
        }
        if (paginas.length > 500 || tamanho(paginas) > 3_700_000) {
          return json({ erro: "O Lore atingiu o limite. Reduza o tamanho das imagens." }, 413);
        }
        reduzHistorico(colecao);
        const condicao = registro ? { onlyIfMatch: registro.etag } : { onlyIfNew: true };
        const gravou = await store.setJSON(CHAVE, colecao, condicao);
        if (gravou.modified) return json(resposta, nova ? 201 : 200);
      }
      return json({ erro: "Houve outras gravações no Lore. Tente novamente." }, 409);
    } catch (e) {
      if (e instanceof Recusa) return json({ erro: e.message }, e.status);
      return json({ erro: "O Lore está indisponível. Tente novamente." }, 503);
    }
  };
}

export default criar();
export const config = { path: ["/api/lore", "/api/lore/*"] };
