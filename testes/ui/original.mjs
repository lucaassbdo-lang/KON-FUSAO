import {chromium} from 'playwright-core';
import {mkdir,writeFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
const base=process.env.KON_FOTOS||fileURLToPath(new URL('./base',import.meta.url));
const host=process.env.KON_ORIGINAL||'http://127.0.0.1:4330';
const b=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',args:['--no-sandbox']});
const saida={};await mkdir(base,{recursive:true});
try{for(const [width,height] of [[390,844],[768,1024],[1440,900]]){
 const p=await b.newPage({viewport:{width,height},reducedMotion:'reduce'});
 await p.goto(host+'/auditoria.html',{waitUntil:'domcontentloaded'});
 await p.waitForFunction(()=>typeof window.refIr==='function');
 const foto=nome=>p.screenshot({animations:'disabled',quality:85,path:base+'/'+nome+width+'.jpg'});
 for(const rota of ['titulo','fichas','ficha','novo','arena','mapa','cronica','compendio','config']){
  await p.evaluate(r=>window.refIr(r),rota);await p.locator('#'+rota).waitFor({state:'visible'});
  await p.evaluate(()=>document.fonts.ready);await foto(rota);
  if(rota==='ficha'){
   saida[width]=await p.evaluate(()=>Object.fromEntries(Object.entries({retrato:'#fichaCab .ret',placa:'#fichaCab .placa',barra:'#fichaCab .barra .tr',numero:'#vAt',aba:'#fichaAbas .aba',topo:'#fCalc'}).map(([k,s])=>{const n=document.querySelector(s);if(!n)return [k,null];const r=n.getBoundingClientRect();return [k,{largura:r.width,altura:r.height,fonte:parseFloat(getComputedStyle(n).fontSize)}]})));
   for(const id of await p.locator('#fichaAbas [data-fa]').evaluateAll(all=>all.map(e=>e.dataset.fa))){
    await p.locator('[data-fa="'+id+'"]').click();await p.waitForTimeout(170);await foto('ficha-'+id);
   }
  }
  if(rota==='arena'){
    await p.locator('#arCalc').click();await foto('bandeja-mestre');await p.locator('.modal [data-fecha]').last().click();
    await p.evaluate(()=>window.refJogador());await p.locator('#arena').evaluate(el=>el.scrollTop=0);await foto('jogador');
    await p.locator('#arCalc').click();await foto('bandeja-jogador');await p.locator('.modal [data-fecha]').last().click();
    await p.evaluate(()=>{window.__porta=true});
  }
  if(rota==='cronica'){await p.locator('[data-cra=arq]').click();await foto('cofre')}
 }
 for(const [rota,nome] of [['mesa-livre.html','mesa-livre'],['palco.html','palco']]){
  await p.goto(host+'/'+rota,{waitUntil:'domcontentloaded'});await p.evaluate(()=>document.fonts.ready);await foto(nome);
 }
 await p.close();
}}finally{await b.close()}
await writeFile(base+'/medidas.json',JSON.stringify(saida,null,2)+'\n');console.log(saida);
