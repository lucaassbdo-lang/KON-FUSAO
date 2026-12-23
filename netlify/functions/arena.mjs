import { randomInt } from "node:crypto";
import { rolaQueda } from "../lib/queda.mjs";
import { getStore } from "@netlify/blobs";

import { mestreDaMesa, perfilDaMesa, podeJogarMesa } from "../lib/mesa-permissoes.mjs";
import { mascaraArena } from "../lib/arena-mascara.mjs";
import { movCobra } from "../lib/movimento.mjs";
import { limpaArena } from "../lib/arena-limpa.mjs";

const CHAVE = "arena", GUARDADAS = "arenas:guardadas", GUARDADA = "arena:guardada:";
const idOk = (v) => typeof v === "string" && /^[\w.-]{1,60}$/.test(v);
const LIMITE = 3_000_000; /* 20 lutadores com foto mais um fundo enviado cabem com folga */
const VAZIA = { s: "null", rev: 0 };
const json = (o, status = 200) => Response.json(o, { status, headers: { "cache-control": "no-store" } });

export function criar(abrir = () => getStore({ name: "konfusao", consistency: "strong" })) {
  return async (req) => {
    const store = abrir();
    if (req.method === "GET") {
      const par = new URL(req.url).searchParams;
      /* arenas guardadas: só o mestre vê e abre */
      if (par.has("guardadas") || par.has("guardada")) {
        if (!(await mestreDaMesa(store, req))) return json({ erro: "Só o mestre vê as arenas guardadas." }, 403);
        if (par.has("guardadas")) return json({ lista: (await store.get(GUARDADAS, { type: "json" })) ?? [] });
        const g = idOk(par.get("guardada")) && (await store.get(GUARDADA + par.get("guardada"), { type: "json" }));
        return g ? json({ s: g.s }) : json({ erro: "Essa arena não está mais guardada." }, 404);
      }
      const tem = par.get("rev");
      if (tem !== null) {
        const meta = await store.getMetadata(CHAVE);
        const rev = meta?.metadata?.rev;
        if (rev !== undefined && Number(tem) === rev) return json({ rev, igual: true });
        if (!meta && Number(tem) === 0) return json({ rev: 0, igual: true });
      }
      const atual = (await store.get(CHAVE, { type: "json" })) ?? VAZIA;
      if (tem !== null && Number(tem) === atual.rev) return json({ rev: atual.rev, igual: true });
      if (await mestreDaMesa(store, req)) return json(atual);
      const s = mascaraArena(atual.s);
      return json({ ...atual, s, ...(s !== atual.s ? { mascarada: true } : {}) });
    }
    if (req.method !== "POST") return json({ erro: "Método não aceito" }, 405);
    let corpo;
    try { corpo=await req.json(); } catch { return json({erro:"Arena inválida"},400); }
    const mestre=await mestreDaMesa(store,req);
    const perfil=await perfilDaMesa(store,corpo);
    const mover=corpo?.acao==="mover";
    const queda=corpo?.acao==="queda";
    if (!mestre && (!(mover||queda)||!perfil)) return json({erro:"Só o mestre resolve e grava alterações da luta."},403);
    if (corpo?.acao==="guarda"||corpo?.acao==="tiraGuardada") {
      if(!mestre)return json({erro:"Só o mestre guarda arena."},403);
      const id=corpo.acao==="guarda"?corpo.luta:corpo.id;if(!idOk(id))return json({erro:"Arena inválida"},400);
      const lista=((await store.get(GUARDADAS,{type:"json"}))??[]).filter(x=>x.id!==id);
      if(corpo.acao==="tiraGuardada"){await store.setJSON(GUARDADAS,lista);await store.delete(GUARDADA+id);return json({ok:true})}
      const agora=(await store.get(CHAVE,{type:"json"}))??VAZIA;let luta;try{luta=limpaArena(JSON.parse(agora.s))}catch{luta=null}
      if(!luta||luta.id!==id||corpo.base!==agora.rev)return json({erro:"A luta mudou no servidor. Tenta de novo."},409);
      if(lista.length>=12)return json({erro:"Já tem 12 arenas guardadas. Apague alguma antes."},409);
      await store.setJSON(GUARDADA+id,{s:JSON.stringify(luta)});
      await store.setJSON(GUARDADAS,[{id,nome:luta.nome,n:luta.comb.filter(c=>!c.mestreDe).length,rodada:luta.ordem.length?luta.rodada:0,sino:!!luta.sino,em:Date.now()},...lista]);
      return json({ok:true});
    }
    if (!Number.isSafeInteger(corpo?.base)||corpo.base<0) return json({erro:"Arena inválida"},400);
    for(let tentativa=0;tentativa<10;tentativa++){
    const registro = await store.getWithMetadata(CHAVE, { type: "json" });
    const atual = registro?.data ?? VAZIA;
    if (!mover && !queda && corpo.base !== atual.rev) return json({ conflito: true, atual }, 409);
    let serializada=corpo.s;
    if (mover) {
      const luta=JSON.parse(atual.s);
      const itens=Object.entries(corpo.posicoes||{});
      if(!luta?.mesa?.pos || corpo.luta!==luta.id || itens.length<1 || itens.length>8)
        return json({erro:"Movimento inválido"},400);
      if(!mestre&&luta.pausa)return json({erro:"O mestre pausou a luta."},403);
      /* a luta pode estar dividida em camadas (fonte/camadas.js): cada peça anda na mesa do lugar dela */
      const mesaDe=c=>{const dono=c&&!c.camada&&c.mestreDe?luta.comb.find(x=>x.id===c.mestreDe):null,cid=c&&(c.camada||dono?.camada);
        const L=cid&&Array.isArray(luta.camadas)?luta.camadas.find(l=>l&&l.id===cid):null;return L?.mesa?.pos?L.mesa:luta.mesa};
      for (const [id,pos] of itens) {
        const c=luta.comb.find(x=>x.id===id);
        const M=mesaDe(c),{w,h,cel}=M;
        if(!mestre&&c?.cond?.some(k=>k.n==="Preso"))return json({erro:"Combatente preso."},403);
        if(!c||!mestre&&!podeJogarMesa(luta,c,perfil))return json({erro:"Aguarde a vez do combatente."},403);
        if(!Number.isFinite(pos?.x)||!Number.isFinite(pos?.y)||pos.x<0||pos.y<0||pos.x>w*cel||pos.y>h*cel)
          return json({erro:"Posição fora da mesa."},400);
        const antes=M.pos[id];
        if(antes&&!mestre){ /* andar além da Agilidade gasta ação (fonte/movimento.js) */
          const metros=Math.hypot(pos.x-antes.x,pos.y-antes.y)/cel*(M.m||1.5);
          const r=movCobra(luta,c,metros);
          if(!r.ok)return json({erro:r.erro},409);
          if(r.acoes){(luta.log||(luta.log=[])).push({t:`🏃 ${c.nome} andou além do limite e gastou ${r.acoes} ação(ões) no deslocamento.`,em:Date.now(),r:luta.rodada});if(luta.log.length>400)luta.log.splice(0,luta.log.length-400)}
        }
        M.pos[id]={x:pos.x,y:pos.y};
      }
      serializada=JSON.stringify(luta);
    } else if (queda) {
      const luta=JSON.parse(atual.s);
      const c=luta?.comb?.find(c=>c.id===corpo.combatente);
      if(!luta||corpo.luta!==luta.id||!c||corpo.quedas!==c.quedas)
        return json({erro:"O teste de queda mudou."},409);
      if(!mestre&&c.dono!==perfil.id)
        return json({erro:"Só o dono da peça ou o mestre pode rolar este teste."},403);
      if(!rolaQueda(luta,c,randomInt(1,21)))
        return json({erro:"Este teste de queda não está disponível."},409);
      serializada=JSON.stringify(luta);
    } else {
      try {
        if(typeof serializada!=="string")throw new Error();
        if(serializada.length>LIMITE)return json({erro:"A luta ficou grande demais pra salvar online. Tire fotos pesadas dos lutadores ou o fundo enviado."},413);
        const luta=JSON.parse(serializada);
        if(corpo.apaga?luta!==null:!luta||typeof luta.id!=="string"||!Array.isArray(luta.comb))throw new Error();
        if(luta)serializada=JSON.stringify(limpaArena(luta));
      } catch { return json({erro:"Arena inválida"},400); }
    }
    if (registro && !registro.etag) return json({ erro: "Não foi possível ler a versão da arena." }, 503);
    const novo = { s: serializada, rev: atual.rev + 1, em: Date.now() };
    const condicao = registro ? { onlyIfMatch: registro.etag } : { onlyIfNew: true };
    const { modified } = await store.setJSON(CHAVE, novo, { ...condicao, metadata: { rev: novo.rev } });
    if (!modified && (mover||queda))continue;
    if (!modified) return json({ conflito: true, atual: (await store.get(CHAVE, { type: "json" })) ?? VAZIA }, 409);
    return json({ ok:true,rev:novo.rev,...mover||queda?{s:mestre?novo.s:mascaraArena(novo.s)}:{} });
    }
    return json({erro:"Servidor ocupado."},503);
  };
}

export default criar();
export const config = { path: "/api/arena" };
