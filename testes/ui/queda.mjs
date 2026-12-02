import assert from 'node:assert/strict';
import {chromium} from 'playwright-core';

const base=process.env.KON_PREVIA;
assert(base,'Defina KON_PREVIA.');
const browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',args:['--no-sandbox']});
try{
  const p=await browser.newPage({viewport:{width:390,height:844}});
  await p.goto(base+'/#arena',{waitUntil:'domcontentloaded'});
  await p.locator('#arFerramentas summary').click();
  await p.locator('#abreElenco').click();
  const alvo=p.locator('.arCampo .ini .luta').first();
  await alvo.locator('summary').click();
  await alvo.getByRole('button',{name:'Vida e chakra'}).click();
  await p.locator('#mV').fill('0');
  await p.getByRole('dialog').getByRole('button',{name:'Salvar'}).click();
  const quedas=p.locator('#quedasMesa');
  await quedas.getByText('Aguardando a DT do mestre').waitFor();
  await quedas.getByRole('button',{name:'Definir DT'}).click();
  await p.getByRole('dialog').locator('[name=dt]').fill('1');
  await p.getByRole('button',{name:'Confirmar DT'}).click();
  await quedas.getByRole('button',{name:'Rolar d20'}).click();
  await p.locator('.quedaRolagem').getByText('Estável · incapacitado').waitFor();
  assert.match(await p.locator('.quedaDado').textContent(),/^(20|1[0-9]|[1-9])$/);
  assert.equal(await quedas.getByRole('button',{name:'Rolar d20'}).count(),0);
  await p.locator('.quedaRolagem').waitFor({state:'hidden'});
  await quedas.getByText('Estável · incapacitado').waitFor();
  console.log('Queda, DT do mestre, animação e estado estável verificados no celular.');
}finally{await browser.close()}
