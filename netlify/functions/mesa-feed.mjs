import { randomInt, randomUUID } from 'node:crypto';
import { getStore } from '@netlify/blobs';
import { mestreDaMesa, perfilDaMesa, podeJogarMesa } from '../lib/mesa-permissoes.mjs';

const CHAVE = 'mesa:feed';
const VAZIO = { rev:0, eventos:[] };
const json = (o,status=200) => Response.json(o,{status,headers:{'cache-control':'no-store'}});
const cortar = (v,n) => typeof v==='string'?v.trim().slice(0,n):'';
export function criar(abrir=()=>getStore({name:'konfusao',consistency:'strong'}),dado=randomInt) {
  return async req=>{
    const store=abrir(), mestre=await mestreDaMesa(store,req);
    if(req.method==='GET'){
      const feed=(await store.get(CHAVE,{type:'json'}))||VAZIO;
      const perfil=req.headers.get('x-mesa-perfil');
      const eu=await perfilDaMesa(store,{perfil,prova:req.headers.get('x-mesa-prova')});
      if(!mestre&&!eu)return json({erro:'Entre com seu apelido e PIN para ler a mesa.'},401);
      const eventos=feed.eventos.filter(e=>e.tipo!=='dado'||mestre||eu?.id===e.perfil)
        .map(({grupo,operacao,...e})=>e);
      return json({rev:feed.rev,eventos});
    }
    if(req.method!=='POST')return json({erro:'Método não aceito.'},405);
    let b;
    try{const t=await req.text();if(t.length>9000)throw new Error();b=JSON.parse(t);if(!b||typeof b!=='object')throw new Error()}catch{return json({erro:'Evento inválido.'},400)}
    const eu=await perfilDaMesa(store,b);
    if(!mestre&&!eu)return json({erro:'Entre com seu apelido e PIN para participar.'},401);
    const evento={id:randomUUID(),em:Date.now(),autor:mestre?'Mestre':eu.nome,tipo:b?.tipo};
    if(b.tipo==='chat'){
      evento.canal=b.canal??'geral';
      if(!['geral','cena','avisos'].includes(evento.canal))return json({erro:'Canal inválido.'},400);
      if(evento.canal==='avisos'&&!mestre)return json({erro:'Somente o mestre publica avisos.'},403);
      evento.texto=cortar(b.texto,800);
      if(!evento.texto)return json({erro:'Escreva uma mensagem.'},400);
    }else if(b.tipo==='nota'){
      if(!mestre)return json({erro:'Só o mestre compartilha notas.'},403);
      evento.canal='avisos';
      evento.nome=cortar(b.nome,120);
      evento.texto=cortar(b.texto,3000);
      if(!evento.nome||!evento.texto)return json({erro:'Informe o conteúdo da nota.'},400);
    }else if(b.tipo==='dado'){
      const registro=await store.get('arena',{type:'json'});
      const luta=JSON.parse(registro?.s||'null');
      const c=luta?.comb?.find(p=>p.id===b.combatente);
      if(!mestre&&luta?.pausa&&luta.id===b.luta)return json({erro:'O mestre pausou a luta.'},403);
      if(!c||luta.id!==b.luta||c.caido||(!mestre&&!podeJogarMesa(luta,c,eu)))
        return json({erro:'Escolha seu combatente liberado e aguarde a sua vez.'},403);
      const lados=Number(b.lados);
      if(![4,6,8,10,12,20,100].includes(lados))return json({erro:'Tipo de dado inválido.'},400);
      const qtd=lados===20?1:Math.max(1,Math.min(20,Math.trunc(Number(b.qtd)||1)));
      const bonus=lados===20?0:Math.max(-100,Math.min(100,Math.trunc(Number(b.bonus)||0)));
      evento.luta=luta.id;
      evento.combatente=c.id;
      evento.autor=c.nome;
      evento.perfil=eu?.id||null;
      evento.turno=[luta.id,luta.rodada,luta.vez,c.id,c.seq||0].join('|');
      evento.lados=lados;
      evento.bonus=bonus;
      if(b.manual!=null&&(lados!==20||!Number.isInteger(b.manual)||b.manual<1||b.manual>20))return json({erro:'Informe um d20 de 1 a 20.'},400);
      evento.manual=b.manual!=null;
      evento.valores=evento.manual?[b.manual]:Array.from({length:qtd},()=>dado(1,lados+1));
      evento.total=evento.valores.reduce((n,v)=>n+v,bonus);
    }else return json({erro:'Tipo de evento inválido.'},400);
    evento.operacao=cortar(b.operacao,80)||evento.id;
    const grupo=mestre?'mestre':eu.id;
    for(let t=0;t<7;t++){
      const reg=await store.getWithMetadata(CHAVE,{type:'json'});
      const feed=reg?.data||VAZIO;
      const repetido=feed.eventos.find(e=>e.grupo===grupo&&e.operacao===evento.operacao||
        (e.tipo==='dado'&&e.lados===20&&evento.lados===20&&e.turno===evento.turno));
      if(repetido)return json({evento:repetido,rev:feed.rev});
      const anterior=feed.eventos.findLast(e=>e.grupo===grupo&&e.tipo===evento.tipo);
      if(anterior&&evento.em-anterior.em<500)return json({erro:'Espere um instante antes de enviar novamente.'},429);
      const novo={rev:feed.rev+1,eventos:[...feed.eventos,{...evento,grupo}].slice(-180)};
      const condicao=reg?{onlyIfMatch:reg.etag}:{onlyIfNew:true};
      const res=await store.setJSON(CHAVE,novo,condicao);
      if(res.modified)return json({evento,rev:novo.rev},201);
    }
    return json({erro:'A mesa recebeu outras mensagens. Tente novamente.'},409);
  };
}
export default criar();
export const config={path:'/api/mesa-feed'};
