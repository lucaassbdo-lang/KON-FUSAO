/* gerado pelo build a partir de fonte/rede-logica.js */
/* ===== Rede ninja: regras puras (o site usa no modo local, o servidor usa na nuvem) =====
   R = {rev, cfg:{insta,zap}, contas:{id:{id,nome,h,av,bio,npc}}, posts:[], grupos:[], msgs:{grupo:[...]}}
   quem = {id, mestre, nome}  (o mestre sem conta usa o id 'mestre') */
const REDE_LIM={posts:150,msgs:220,coms:60,txt:600,msg:800,bio:160,img:260000,av:60000,grupos:30,contas:200};
function redeVazia(){return {rev:0,cfg:{insta:'Shinogram',zap:'Konohazap'},contas:{},posts:[],grupos:[],msgs:{}}}
function redeId(){return Date.now().toString(36)+Math.random().toString(36).slice(2,7)}
const redeTxt=(v,n)=>typeof v==='string'?v.replace(/\r/g,'').trim().slice(0,n):'';
const redeImg=(v,n)=>typeof v==='string'&&/^data:image\/(webp|png|jpeg|gif);base64,[a-z0-9+/=]+$/i.test(v)&&v.length<=n?v:'';
const redeHandle=v=>String(v||'').toLowerCase().replace(/^@/,'').replace(/[^a-z0-9._]/g,'').slice(0,20);
/* quem pode falar como quem: o player só como ele mesmo; o mestre como ele ou como qualquer conta npc */
function redeAutor(R,quem,como){
  if(!como||como===quem.id)return R.contas[quem.id]||quem.mestre?quem.id:null;
  if(quem.mestre&&(como==='mestre'||R.contas[como]?.npc))return como;
  return null;
}
const membroDe=(g,id)=>!!g&&(g.membros||[]).includes(id);
function aplicaRede(R,a,quem){
  if(!R||typeof R!=='object')R=redeVazia();
  R.cfg=R.cfg||{insta:'Shinogram',zap:'Konohazap'};R.contas=R.contas||{};R.posts=R.posts||[];R.grupos=R.grupos||[];R.msgs=R.msgs||{};
  const agora=Date.now(),erro=e=>({ok:false,erro:e,R});
  if(!quem||(!quem.id&&!quem.mestre))return erro('Entre na sua conta pra usar a rede.');
  const op=a?.acao;
  if(op==='conta'||op==='npc'){
    if(op==='npc'&&!quem.mestre)return erro('Só o mestre cria perfis de NPC.');
    const id=op==='npc'?(a.id&&R.contas[a.id]?.npc?a.id:'n'+redeId()):quem.id;
    if(op==='conta'&&!quem.id)return erro('Entre na sua conta pra ter perfil.');
    const h=redeHandle(a.h);if(h.length<3)return erro('O @ precisa de pelo menos 3 letras ou números.');
    if(Object.values(R.contas).some(c=>c.h===h&&c.id!==id))return erro('Esse @ já tem dono.');
    if(!R.contas[id]&&Object.keys(R.contas).length>=REDE_LIM.contas)return erro('A rede está cheia de perfis.');
    const antes=R.contas[id]||{};
    R.contas[id]={id,nome:redeTxt(a.nome,40)||antes.nome||'Ninja',h,bio:redeTxt(a.bio,REDE_LIM.bio),av:a.av===''?'':redeImg(a.av,REDE_LIM.av)||antes.av||'',
      ...(op==='npc'?{npc:1,...(/^[a-z0-9-]{1,12}$/.test(a.mesa||'')?{mesa:a.mesa}:{}),...(['Konoha','Suna','Kiri','Kumo','Iwa','Sem vila'].includes(a.vila)?{vila:a.vila}:{})}:{}),...(a.ficha&&typeof a.ficha==='string'?{ficha:a.ficha.slice(0,40)}:antes.ficha?{ficha:antes.ficha}:{}),em:antes.em||agora};
    return fim(R,{id});
  }
  if(op==='apagaNpc'){if(!quem.mestre)return erro('Só o mestre.');if(!R.contas[a.id]?.npc)return erro('Perfil não encontrado.');delete R.contas[a.id];return fim(R)}
  if(op==='cfg'){if(!quem.mestre)return erro('Só o mestre muda os nomes.');R.cfg.insta=redeTxt(a.insta,24)||R.cfg.insta;R.cfg.zap=redeTxt(a.zap,24)||R.cfg.zap;return fim(R)}
  if(op==='post'){
    /* site: insta (foto), corvo (texto curto) ou boato (mural anônimo: o servidor guarda quem foi, só o mestre vê) */
    const site=['corvo','boato'].includes(a.site)?a.site:'insta';
    const de=site==='boato'?(quem.id||'mestre'):redeAutor(R,quem,a.como);if(!de)return erro('Crie seu perfil antes de postar.');
    const txt=redeTxt(a.txt,site==='insta'?REDE_LIM.txt:280),img=site==='insta'?redeImg(a.img,REDE_LIM.img):'';if(!txt&&!img)return erro(site==='insta'?'Escreva algo ou mande uma foto.':'Escreva alguma coisa.');
    if(site==='boato'&&R.posts.filter(p=>p.site==='boato'&&p.de===de&&agora-p.em<6e4).length>=3)return erro('Calma: espera um minuto pra espalhar outro boato.');
    R.posts.unshift({id:'p'+redeId(),de,em:agora,txt,img,lk:[],coms:[],...(site!=='insta'?{site}:{}),...(quem.mestre&&/^[a-z0-9-]{1,12}$/.test(a.mesa||'')?{mesa:a.mesa}:{})});R.posts=R.posts.slice(0,REDE_LIM.posts);return fim(R);
  }
  const post=a?.id&&R.posts.find(p=>p.id===a.id);
  if(op==='curte'){if(!post)return erro('Post não encontrado.');const me=quem.id||'mestre';post.lk=post.lk||[];const i=post.lk.indexOf(me);if(i<0)post.lk.push(me);else post.lk.splice(i,1);return fim(R)}
  if(op==='comenta'){if(!post)return erro('Post não encontrado.');const de=post.site==='boato'?(quem.id||'mestre'):redeAutor(R,quem,a.como);if(!de)return erro('Crie seu perfil antes de comentar.');const txt=redeTxt(a.txt,300);if(!txt)return erro('Escreva o comentário.');
    post.coms=(post.coms||[]).concat({id:'c'+redeId(),de,txt,em:agora}).slice(-REDE_LIM.coms);return fim(R)}
  if(op==='apagaPost'){if(!post)return erro('Post não encontrado.');if(!quem.mestre&&post.de!==quem.id)return erro('Só quem postou apaga.');R.posts=R.posts.filter(p=>p!==post);return fim(R)}
  if(op==='grupo'){
    if(!quem.mestre)return erro('Só o mestre monta os times.');
    const nome=redeTxt(a.nome,40);if(!nome)return erro('Dê um nome pro time.');
    const membros=[...new Set((Array.isArray(a.membros)?a.membros:[]).filter(m=>typeof m==='string'&&(R.contas[m]||m==='mestre')))].slice(0,12);
    let g=a.id&&R.grupos.find(x=>x.id===a.id);
    if(!g){if(R.grupos.length>=REDE_LIM.grupos)return erro('Times demais.');g={id:'g'+redeId(),em:agora};R.grupos.push(g)}
    Object.assign(g,{nome,membros,cor:/^#[0-9a-f]{6}$/i.test(a.cor||'')?a.cor:g.cor||'#ff7a1a',av:a.av===''?'':redeImg(a.av,REDE_LIM.av)||g.av||''});
    return fim(R,{id:g.id});
  }
  const g=a?.g&&R.grupos.find(x=>x.id===a.g);
  if(op==='apagaGrupo'){if(!quem.mestre)return erro('Só o mestre.');if(!g)return erro('Time não encontrado.');R.grupos=R.grupos.filter(x=>x!==g);delete R.msgs[g.id];return fim(R)}
  if(op==='msg'||op==='missao'){
    if(!g)return erro('Time não encontrado.');
    if(!quem.mestre&&!membroDe(g,quem.id))return erro('Você não está nesse time.');
    const de=op==='missao'?(a.como&&redeAutor(R,quem,a.como))||'mestre':redeAutor(R,quem,a.como);if(!de)return erro('Crie seu perfil antes de mandar mensagem.');
    const m={id:'m'+redeId(),de,em:agora};
    if(op==='missao'){
      if(!quem.mestre)return erro('Só o mestre manda missão.');
      const x=a.m||{};const nome=redeTxt(x.nome,80);if(!nome)return erro('Missão sem nome.');
      m.missao={nome,rank:redeTxt(x.rank,3)||'D',texto:redeTxt(x.texto,1500),ryo:Math.max(0,Math.min(1e7,Math.round(+x.ryo||0))),cofre:redeTxt(x.cofre,40),aceitos:[]};
      m.txt=redeTxt(a.txt,REDE_LIM.msg);
    }else{
      m.txt=redeTxt(a.txt,REDE_LIM.msg);m.img=redeImg(a.img,REDE_LIM.img);if(!m.txt&&!m.img)return erro('Mensagem vazia.');
    }
    R.msgs[g.id]=(R.msgs[g.id]||[]).concat(m).slice(-REDE_LIM.msgs);return fim(R,{id:m.id});
  }
  if(op==='aceita'){
    if(!g)return erro('Time não encontrado.');if(!membroDe(g,quem.id))return erro('Você não está nesse time.');
    const m=(R.msgs[g.id]||[]).find(x=>x.id===a.id&&x.missao);if(!m)return erro('Missão não encontrada.');
    if(!m.missao.aceitos.includes(quem.id))m.missao.aceitos.push(quem.id);return fim(R);
  }
  if(op==='apagaMsg'){
    if(!g)return erro('Time não encontrado.');const L=R.msgs[g.id]||[],m=L.find(x=>x.id===a.id);if(!m)return erro('Mensagem não encontrada.');
    if(!quem.mestre&&m.de!==quem.id)return erro('Só quem mandou apaga.');R.msgs[g.id]=L.filter(x=>x!==m);return fim(R);
  }
  return erro('Ação desconhecida.');
}
function fim(R,extra){R.rev=(R.rev||0)+1;return {ok:true,R,...extra}}
/* o que cada um recebe: o player só vê as conversas dos times em que está */
const semAutor=p=>p.site==='boato'?{...p,de:'anon',coms:(p.coms||[]).map(c=>({...c,de:'anon'}))}:p;
function redePublica(R,quem){
  if(!R)R=redeVazia();
  if(quem?.mestre)return R;
  R={...R,posts:(R.posts||[]).map(semAutor)};
  const meus=(R.grupos||[]).filter(g=>quem?.id&&membroDe(g,quem.id));
  const msgs={};for(const g of meus)msgs[g.id]=(R.msgs||{})[g.id]||[];
  return {...R,grupos:meus,msgs};
}

export { aplicaRede, redePublica, redeVazia };
