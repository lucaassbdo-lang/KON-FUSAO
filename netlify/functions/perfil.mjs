import {createHash,createHmac,randomBytes} from 'node:crypto';
import {mestreDaMesa} from '../lib/mesa-permissoes.mjs';
import {getStore} from '@netlify/blobs';

const json=(data,status=200)=>Response.json(data,{status,headers:{'cache-control':'no-store'}});
export function criar(abrir=()=>getStore({name:'konfusao',consistency:'strong'})){
  return async(req,context)=>{
    if(req.method!=='POST')return json({erro:'Use POST.'},405);
    let b;try{b=await req.json()}catch{return json({erro:'Login inválido.'},400)}
    if(b?.acao==='liberar'){
      const store=abrir();
      if(!await mestreDaMesa(store,req))return json({erro:'Somente o mestre libera vínculos.'},403);
      if(!/^u[a-f0-9]{16}$/.test(b.perfil||''))return json({erro:'Perfil inválido.'},400);
      const key='credencial:'+b.perfil,reg=await store.getWithMetadata(key,{type:'json'});
      const codigo=randomBytes(16).toString('hex');
      const w=await store.setJSON(key,{...reg?.data,codigo:createHash('sha256').update(codigo).digest('hex'),expira:Date.now()+86400000},reg?{onlyIfMatch:reg.etag}:{onlyIfNew:true});
      return w.modified?json({codigo}):json({erro:'O perfil mudou. Tente de novo.'},409);
    }
    const nome=typeof b?.apelido==='string'?b.apelido.trim().toLowerCase():'';
    /* senha: 4 a 32 caracteres (os PINs antigos de 4 números continuam valendo) */
    if(!nome||nome.length>20||typeof b.pin!=='string'||b.pin.length<4||b.pin.length>32)return json({erro:'Confira o apelido e a senha (4 a 32 caracteres).'},400);
    const cadastra=b?.acao==='cadastra';
    const store=abrir(),ler=k=>store.get(k,{type:'json'});
    const ip=context?.ip||'local', chave='login:limite:'+createHash('sha256').update(ip).digest('hex');
    let aceito=false;
    for(let i=0;i<8;i++){
      const r=await store.getWithMetadata(chave,{type:'json'}),agora=Date.now();
      const janela=r?.data?.ate>agora?r.data:{n:0,ate:agora+60000};
      if(janela.n>=10)break;
      const w=await store.setJSON(chave,{...janela,n:janela.n+1},r?{onlyIfMatch:r.etag}:{onlyIfNew:true});
      if(w.modified){aceito=true;break}
    }
    if(!aceito)return json({erro:'Muitas tentativas. Aguarde um minuto.'},429);
    const segredoKey='login:segredo';
    let segredo=await ler(segredoKey);
    if(!segredo){await store.setJSON(segredoKey,randomBytes(32).toString('hex'),{onlyIfNew:true});segredo=await ler(segredoKey)}
    const entrada=nome+':'+b.pin, antiga=createHash('sha256').update(entrada).digest('hex'),idAntigo='u'+antiga.slice(0,16);
    const token=createHmac('sha256',segredo).update('prova:'+entrada).digest('hex');
    const antigo=await ler('credencial:'+idAntigo);
    const fichas=await ler('dados:fichas');
    const legado=antigo||(fichas?.v||[]).some(f=>f.dono===idAntigo)||b.perfilAnterior===idAntigo;
    const perfil=legado?idAntigo:'u'+createHmac('sha256',segredo).update('id:'+entrada).digest('hex').slice(0,16);
    const key='credencial:'+perfil,hash=createHash('sha256').update(token).digest('hex');
    const reg=await store.getWithMetadata(key,{type:'json'});
    /* apelido é único: o primeiro a cadastrar fica com ele */
    const kApelido='apelido:'+createHash('sha256').update(nome).digest('hex');
    const dono=await ler(kApelido);
    if(cadastra&&dono)return json({erro:'Esse apelido já tem conta. Use Entrar.'},409);
    if(dono&&dono.perfil!==perfil)return json({erro:'Senha errada pra esse apelido.'},403);
    if(!dono&&!cadastra&&!reg?.data&&!legado)return json({novo:true,erro:'Não achei conta com esse apelido. Crie em Cadastro.'},404);
    if(reg?.data?.hash!==hash){
      const hashAntigo=createHash('sha256').update(antiga).digest('hex');
      if(legado&&(!reg?.data?.codigo||reg.data.expira<=Date.now()||reg.data.codigo!==createHash('sha256').update(String(b.codigo||'')).digest('hex')))return json({vinculo:true,erro:'Sua conta é do sistema antigo. Só nesta primeira entrada, peça ao mestre o código de vínculo e cole abaixo.'},403);
      if(reg?.data?.hash&&reg.data.hash!==hashAntigo)return json({erro:'Perfil não confirmado.'},403);
      await store.setJSON(key,{hash},reg?{onlyIfMatch:reg.etag}:{onlyIfNew:true});
      if((await ler(key))?.hash!==hash)return json({erro:'Tente entrar novamente.'},409);
    }
    if(!dono){await store.setJSON(kApelido,{perfil,apelido:b.apelido.trim(),em:Date.now()},{onlyIfNew:true});const ag=await ler(kApelido);if(ag?.perfil!==perfil)return json({erro:'Esse apelido acabou de ser cadastrado por outra pessoa.'},409)}
    return json({perfil,prova:token,apelido:(dono?.apelido)||b.apelido.trim()});
  };
}
export default criar();
export const config={path:'/api/perfil'};
