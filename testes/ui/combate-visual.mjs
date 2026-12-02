import assert from 'node:assert/strict';
import {mkdir} from 'node:fs/promises';
import {join} from 'node:path';
import {chromium} from 'playwright-core';

const base=process.env.KON_PREVIA, pasta=process.env.KON_FOTOS;
assert(base,'Defina KON_PREVIA para o cenário Treino na Ponte.');
if(pasta)await mkdir(pasta,{recursive:true});
const b=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',args:['--no-sandbox']});
try{
  const p=await b.newPage({viewport:{width:1440,height:900},reducedMotion:'reduce'});
  const foto=nome=>pasta?p.screenshot({path:join(pasta,nome+'.png')}):Promise.resolve();
  const turno=p.locator('.arIdentidade span'), bandeja=p.locator('#guiaTurno');
  const reset=async()=>{
    if(p.url().endsWith('#arena'))await p.reload({waitUntil:'domcontentloaded'});
    else await p.goto(base+'/#arena',{waitUntil:'domcontentloaded'});
    await p.locator('.msTk.vez').waitFor();
  };
  async function prepara(tipo,seletor,dado){
    await p.locator('[data-turno='+tipo+']').click();
    await p.locator(seletor+' circle.anel').first().click({force:true});
    await bandeja.locator('[name=d]').fill(dado);
    await bandeja.locator('output').waitFor();
  }
  await reset();
  const vez=await turno.innerText();
  await prepara('soco','.msTk:not(.vez)','20');
  await foto('01-d20');
  await bandeja.getByRole('button',{name:'Aplicar'}).click();
  const impacto=p.locator('.msImpacto text').first();
  await impacto.waitFor();
  assert.match(await impacto.textContent(),/−[\d.]+/);
  await foto('02-dano');
  const nomeVez=vez.split(' · ')[0];
  if((await turno.innerText()).startsWith(nomeVez)){
    await p.locator('#arFerramentas summary').click();
    await p.locator('#aProx').click();
  }
  await p.waitForFunction(nome=>!document.querySelector('.arIdentidade span').textContent.startsWith(nome),nomeVez);
  await foto('03-vez');
  await reset();
  await prepara('cura','.msTk.vez','13');
  await bandeja.getByRole('button',{name:'Aplicar'}).click();
  const cura=p.locator('.msImpacto text').filter({hasText:/^\+[\d.]+$/}).first();
  await cura.waitFor();
  await foto('04-cura');
  console.log('D20 natural, dano, cura e troca de turno verificados.');
}finally{await b.close()}
