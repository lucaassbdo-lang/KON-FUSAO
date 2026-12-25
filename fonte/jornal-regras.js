/* ===== Jornal: regra pura (seções, o que o player recebe, galeria da campanha) =====
   Nada aqui fala de roteiro. Texto de edição mora no Cofre do mestre. */
const JOR_ED_PUB=['id','num','data','pub','preco','sai','em'],JOR_MAT_PUB=['id','sec','tit','sub','txt','img','leg','autor','dest'];
const jorSo=(o,C)=>{const r={};for(const k of C)if(o?.[k]!==undefined)r[k]=o[k];return r};
/* a mesma peneira do servidor (dados.mjs): a prévia do mestre passa por aqui, então mostra o que o player vai receber */
function jorProPlayer(ed){return {...jorSo(ed,JOR_ED_PUB),materias:(ed?.materias||[]).filter(Boolean).map(m=>jorSo(m,JOR_MAT_PUB))}}
/* nome que ainda não foi preenchido: {quem}, {campeao:finais}... segura a publicação */
const JOR_VAGA=/\{(?:quem|fora|desistiu|promovidos|time|campeao|vivos)(?::[^{}]*)?\}/g;
function jorVagas(ed){const L=[];for(const m of ed?.materias||[]){const v=[m.tit,m.sub,m.txt,m.leg].join(' ').match(JOR_VAGA);if(v)L.push({id:m.id,tit:m.tit,v:[...new Set(v)]})}return L}
/* uma edição por evento: outra com a mesma marca já está na rua */
const jorRepetida=(L,ed)=>!!ed?.u&&(L||[]).some(e=>e!==ed&&e.id!==ed.id&&e.u===ed.u&&e.pub);
const JOR_CROQUI=(a,n)=>['assets/bm-'+a+'.webp',n];
const JOR_FOTOS=[
  ['Vila e cenas',[['assets/vila.webp','A vila no fim da tarde'],['assets/academia.webp','Sala da Academia'],['assets/cenas/rua-de-konoha.webp','Rua do comércio'],['assets/cenas/hokage-sentado.webp','O Terceiro Hokage'],['assets/cenas/estadio-do-exame.webp','Estádio visto de cima'],['assets/cenas/time-7.webp','Time 7'],['assets/cenas/suna-temari.webp','Temari, da Areia'],['assets/cenas/suna-kankuro.webp','Kankurō, da Areia'],['assets/cenas/espadachins-da-nevoa.webp','Espadas da Névoa']]],
  ['Mapas',[['assets/vila-konoha.webp','Konoha'],['assets/vila-suna.webp','Suna'],['assets/vila-kiri.webp','Kiri'],['assets/vila-iwa.webp','Iwa'],['assets/vila-kumo.webp','Kumo']]],
  ['Croquis',[JOR_CROQUI('exame','Círculo de luta'),JOR_CROQUI('floresta','Clareira'),JOR_CROQUI('hospedaria','Hospedaria'),JOR_CROQUI('hospital','Hospital'),JOR_CROQUI('ponte','Ponte'),JOR_CROQUI('santuario','Santuário'),JOR_CROQUI('treino','Campo de treino'),JOR_CROQUI('desfiladeiro','Desfiladeiro'),JOR_CROQUI('cemiterio','Cemitério')]]];
/* retratos: só o rosto comum. Pose de forma (modos) nunca entra na galeria */
function jorFotos(ret={},nomes={}){const J=new Set(),G=[];for(const [id,r] of Object.entries(ret))if(r?.base&&!J.has(r.base)){J.add(r.base);G.push([r.base,nomes[id]||r.base.replace(/^.*\/|\.webp$/g,'').replace(/-/g,' ').replace(/^./,c=>c.toUpperCase())])}
  return [...JOR_FOTOS,...(G.length?[['Retratos',G.sort((a,b)=>a[1].localeCompare(b[1],'pt'))]]:[])]}
