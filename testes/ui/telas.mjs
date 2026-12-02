import assert from 'node:assert/strict';
import {mkdir} from 'node:fs/promises';
import {join} from 'node:path';
import {chromium} from 'playwright-core';
import {medeEscala} from './escala.mjs';

const base=process.env.KON_PREVIA;
if(!base)throw Error('Defina KON_PREVIA para a demonstração Treino na Ponte.');
const fotos=process.env.KON_FOTOS, falhas=[];
if(fotos)await mkdir(fotos,{recursive:true});
const navegador=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',args:['--no-sandbox']});
const t=(p,s)=>p.locator(s),vis=(p,s)=>t(p,s).waitFor({state:'visible'});
const mede=(p,s)=>t(p,s).boundingBox();
async function abre(ctx,rota){
  const p=await ctx.newPage();p.erros=[];p.on('pageerror',e=>p.erros.push(e.message));
  await p.goto(base+'/'+rota,{waitUntil:'domcontentloaded'});return p;
}
async function registrar(p,tela,width){
  await p.evaluate(()=>Promise.all(document.getAnimations().filter(a=>a.effect?.getTiming().iterations!==Infinity && a.playState==='running').map(a=>a.finished.catch(()=>{}))));
  const problemas=await p.evaluate(medeEscala);
  if(problemas.length){console.error(width,tela,problemas);falhas.push({width,tela,problemas})}
  if(fotos)await p.screenshot({animations:'disabled',path:join(fotos,tela+width+'.png')});
}
try{for(const width of (process.env.KON_LARGURAS||'390,768,1440').split(',').map(Number)){
 const ctx=await navegador.newContext({reducedMotion:'reduce',viewport:{width,height:({390:844,768:1024,844:390,1440:900})[width]||(width<=640?844:900)}});
 for(const route of ['','mesa-livre.html','palco.html','#novo','#config','#cronica','#compendio','#mapa','#arena','#fichas','#cofre','#ficha']){
 const p=await abre(ctx,route==='#ficha'?'#arena':route);
 if(route==='#ficha'){
  await t(p,'#demoFicha').click();await vis(p,'#fichaAbas [data-fa=status]');
  await t(p,'#fichaCab .placa + button').click();
  const bio=p.locator('.modal form');
  for(const [key,value] of Object.entries({idade:'29',genero:'Feminino',pronomes:'ela/dela',altura:'168',peso:'61'}))await bio.locator('[name='+key+']').fill(value);
  await registrar(p,'modal-bio',width);await bio.locator('button').click();
  assert.match(await t(p,'#fichaCab .placa + button').innerText(),/29 anos\s*Feminino\s*ela.dela\s*168 cm\s*61 kg/);
  const abas=await t(p,'#fichaAbas [data-fa]').evaluateAll(bs=>bs.map(b=>b.dataset.fa));
  for(const id of abas){await t(p,'[data-fa="'+id+'"]').click();await registrar(p,'ficha-'+id,width)}
  await t(p,'#fAcoes summary').click();await registrar(p,'ficha-mais',width);
  await t(p,'#fAcoes summary').click();
 }else if(route==='#cofre'){
  await t(p,'#titulo .menuExtra summary').click();await t(p,'#titulo [data-cofre]').click();
 }else if(route.startsWith('#')&&await p.locator('#titulo').isVisible()){
  if(['#cronica','#compendio','#mapa'].includes(route))await t(p,'#titulo .menuExtra summary').click();
  await t(p,'#titulo [data-ir='+route.slice(1)+']').click();
  await vis(p,route);
 }
 await p.waitForTimeout(500);
 if(route==='palco.html')await p.locator('#btSplit').click();
 if(route==='mesa-livre.html'){if(width<=820)await p.locator('#abre').click();await p.locator('#nova').click();await registrar(p,'modal-mesa',width);await p.keyboard.press('Escape')}
 await registrar(p,route.replace('#',''),width);
 if(route==='#arena'){
 const medidas=async(papel)=>console.log(width,papel,await mede(p,'.arMesa'),await mede(p,'.turnoRapido'));
 await medidas('mestre');
 await t(p,'#toast').evaluate(el=>{el.textContent='Ação confirmada';el.classList.add('on')});
 await registrar(p,'arena-toast',width);
 await t(p,'#toast').evaluate(el=>el.classList.remove('on'));
 async function bandeja(papel){
  await t(p,'[data-turno=soco]').click();
  if(width===844)await p.getByRole('button',{name:/^Selecionar /}).click();
  else await p.locator('.msTk:not(.vez) circle.anel').first().click({force:true});
  await p.locator('#guiaTurno [name=d]').fill('13');await registrar(p,'bandeja-'+papel,width);await t(p,'#guiaTurno .sairGuia').click()
 }
 await bandeja('mestre');
 if(!await t(p,'#demoPapel').isVisible())await t(p,'.demoArena summary').click();
 await t(p,'#demoPapel').click();await p.waitForTimeout(300);
 await p.locator('#arena').evaluate(el=>el.scrollTop=0);await registrar(p,'jogador',width);await medidas('jogador');await bandeja('jogador');
 }
 
 
 assert.deepEqual(p.erros,[]);await p.close()
 }await ctx.close()
}}finally{await navegador.close()}

assert.deepEqual(falhas,[]);
