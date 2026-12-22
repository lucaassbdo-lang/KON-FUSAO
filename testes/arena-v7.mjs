import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync} from 'node:fs';
const ler=n=>readFileSync(new URL('../fonte/'+n,import.meta.url),'utf8');
const js=ler('arena-v7.js'),extra=ler('extra.js');
/* chaves de primeiro nível de um objeto literal que começa em `ini` */
function chaves(t,ini){
  let p=0,q='',k='',out=new Set(),esperaChave=true;
  for(let i=ini;i<t.length;i++){const c=t[i];
    if(q){if(c===q&&t[i-1]!=='\\')q='';continue}
    if(c==="'"||c==='`'||c==='"'){q=c;continue}
    if('{(['.includes(c)){p++;if(p===1)esperaChave=true;continue}
    if('})]'.includes(c)){p--;if(!p){if(esperaChave&&k.trim())out.add(k.trim());break}continue}
    if(p!==1)continue;
    if(c===','){if(esperaChave&&k.trim())out.add(k.trim());k='';esperaChave=true;continue}
    if(c===':'&&esperaChave){out.add(k.trim());k='';esperaChave=false;continue}
    if(esperaChave)k+=c}
  return out}
test('a ação guiada manda ao motor tudo que os comandos avançados mandam',()=>{
  const a=extra.indexOf('MOTOR.agir(AR,{autor:A.autor'),g=js.indexOf('return {autor:a.id,tipo:p.tipo');assert(a>0&&g>0);
  const pede=chaves(extra,extra.indexOf('{',a)),manda=chaves(js,js.indexOf('{',g));
  /* forca só entra depois que o mestre confirma (terminaCombate) */
  assert.deepEqual([...pede].filter(k=>k!=='forca'&&!manda.has(k)),[]);
});
test('o pedido do player volta inteiro na leitura do mestre',()=>{
  const m=/a7Eventos\(v,(\/.+\/)\);/.exec(js),re=new Function('return '+m[1])();
  const le=t=>re.exec(t)?.slice(1);
  assert.deepEqual(le('Katon: Gōkakyū → Zabuza, Ninja da Névoa · d20 14, bônus −2. Aguardando resolução do mestre.'),['Katon: Gōkakyū','Zabuza, Ninja da Névoa','14','−2']);
  assert.deepEqual(le('Cura → Kyomi · sem dado. Aguardando resolução do mestre.').slice(0,3),['Cura','Kyomi',undefined]);
  assert.deepEqual(le('Cura → Kyomi. Aguardando resolução do mestre.').slice(0,3),['Cura','Kyomi',undefined]);
});
