/* Carrega dados, regras, motor e bancos de NPC do site sem navegador, na mesma ordem do build.
   As funções da tela que fazem conta (calc, lutadorDeFicha, presetJutsu, npc) saem do próprio arquivo: nada é copiado à mão.
   Uso: import { S } from './base.mjs' */
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

/* FONTE=/outra/copia/fonte mede uma versão antiga com o mesmo script */
const PASTA = process.env.FONTE ? new URL('file://' + process.env.FONTE.replace(/\/?$/, '/')) : new URL('../../fonte/', import.meta.url);
const tem = (n) => existsSync(new URL(n + '.js', PASTA)), le = (n) => readFileSync(new URL(n + '.js', PASTA), 'utf8');
const corta = (txt, de, ate, nome) => {
  const i = txt.indexOf(de), f = txt.indexOf(ate, i + de.length);
  if (i < 0 || f < 0) throw new Error('auditoria: não achei o trecho ' + nome);
  return txt.slice(i, f) + '\n';
};
const cortaSe = (txt, de, ate, nome) => txt.includes(de) ? corta(txt, de, ate, nome) : '';
/* lotes de jutsu novo entram na mesma ordem do build */
const LOTES = ['jutsus-novos', ...readdirSync(PASTA).filter((n) => /^jutsus-novos-\w+\.js$/.test(n)).sort().map((n) => n.slice(0, -3))];
const app = le('app'), extra = le('extra'), banco = le('banco'), criador = le('npc-criador'), arco = le('missoes-arco'), cen = le('cenarios');
const contas = corta(app, 'const tierDe=', '/* ---------- títulos e fichas', 'calc')
  + corta(extra, 'function numerosDeFicha', 'function atualizaNumerosFicha', 'numerosDeFicha')
  + corta(extra, 'function lutadorDeFicha', '/* entra na luta descansado', 'lutadorDeFicha')
  + corta(extra, 'const NPC_TIPO=', 'function podeMexer', 'npc')
  + corta(extra, 'function parcStats', 'EXTRA_ABA.parc', 'parcStats') + corta(le('ficha-pessoal'), 'function parceirosDaFicha', '\n}', 'parceirosDaFicha') + '}\n'
  + /const ELEM_K=.*?;\n/.exec(extra)[0] + corta(extra, 'function presetJutsu', '/* o que o texto promete além', 'presetJutsu');
const bancos = le('banco-npcs') + '\n' + le('banco-npcs2') + '\n' + le('banco-canon2') + '\n' + (tem('banco-originais') ? le('banco-originais') : '') + '\n' + (tem('npc-historias') ? le('npc-historias') : '') + '\n' + (tem('retratos-dados') ? le('retratos-dados') : '') + '\n'
  + corta(banco, 'const jtB=', 'function bancoOpcoes', 'banco')
  + corta(banco, 'function sementeCofre', banco.includes('const cofreMigrado') ? 'const cofreMigrado' : 'function semeiaCofre', 'sementeCofre')
  + cortaSe(banco, '/* ficha completa de um item do Cofre', '/* marionete e ninken do NPC', 'fichaDoItem') + cortaSe(banco, 'function chefiaLutador', '\nsetInterval', 'lutadorNpc')
  + corta(arco, 'const MISSOES_ARCO=', 'function sementeArco', 'MISSOES_ARCO')
  + corta(cen, 'const CENARIOS=', 'function cenarioOpcoes', 'CENARIOS')
  + corta(criador, 'const CR_RANK', 'function crResumo', 'npc-criador')
  + (tem('npcs-fichas') ? le('npcs-fichas') : '');
const nomes = 'JT,JT_ALIASES,JT_TATICOS,JT_FX,JT_EFEITOS,JT_TEXTO,PK,PKCAT,PK_GER,ATR,CLAS,CLS,ELEMENTOS,EL,ELEM_JT,NATUREZAS_HIDEN,NATUREZAS_KG,BIJUU_EL,INI,LOJA_BASE,CHEFE_NIVEIS,trilhasLinhagem,'
  + 'nomeJutsu,infoJutsu,naturezaJutsu,elsDe,jtLiberado,afinidadesEscritas,chaveElemento,validaEquipamento,classeEquipamento,CK_AFINADO,CK_SOBE,CONTROLE_CK,arvoreReq,ckAfinado,ckEfeito,CK_HIBRIDO,maeCfg,MAE_CAMPOS,maeEstado,maeSoma,maeSobe,maeAjusta,maeTreino,maeTrilhas,maeAntes,maeMapa,maeAnota,maeLinha,maeFecha,maeUne,maeComLuta,'
  + 'calc,attrs,livresTot,clsTot,soma,lutadorDeFicha,npc,NPC_TIPO,presetJutsu,BANCO_FICHAS,BANCO_NPC,BANCO_CANON,BANCO_CANON2,MOLDES_INVOCACAO,sementeCofre,MISSOES_ARCO,CENARIOS,FALAS_NPC,gerarFichaNpc,CR_VILAS,CR_EL_NOME,parcPts,'
  + 'fichaDoModelo,fichaDoItem,lutadorNpc,taticaNpc,resumoNpc,NPC_KIT,NPC_NOME,NPC_CIVIL,NPC_CRU,GOLPES_NPC,migraItensCofre,sementeCivis,parcStats,parceirosDaFicha,NPC_HISTORIA,npcHistoria,RETRATOS,LOJA_GOLPES';
export const S = runInNewContext(
  ['data', 'elementos-dados', ...LOTES, 'bijuu-dados', 'clas-regras', 'criacao-regras', 'loja-regras', 'loja-catalogo', 'loja-estoque', 'loja-artes', 'equip-modelos', 'linhagem-regras', 'conta-combate', 'queda', 'movimento', 'balanco-dados', 'balanco-classes-dados', 'controle-ck', 'maestria', 'taticas', 'arena-limpa', 'marcas', 'motor'].filter(tem).map(le).join('\n')
  /* o que a tela traz e a conta só consulta */
  + '\nconst cfg={},est=f=>f.est||{},bancoFoto=()=>"",salvaCfg=()=>{},ehMestre=()=>true;\n'
  + 'const esc=v=>String(v),CLA=id=>CLAS.find(c=>c.id===id),CLSF=id=>CLS.find(c=>c.id===id),ramoDe=f=>CLA(f.cla)?.ramos?.find(r=>r.id===f.ramo)||null;\n'
  + contas + bancos + '\n;({M:MOTOR,' + nomes.split(',').map((n) => `${n}:typeof ${n}==='undefined'?undefined:${n}`).join(',') + '})', { console, module: undefined });
export const PERKS = new Set(S.PK.map((p) => p[1]));
export const media = (L) => (L.length ? Math.round(L.reduce((t, v) => t + v, 0) / L.length * 10) / 10 : null);
