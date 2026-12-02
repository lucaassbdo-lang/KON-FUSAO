import assert from 'node:assert/strict';
import {chromium} from 'playwright-core';
const base=process.env.KON_PREVIA;
if(!base)throw Error('Defina KON_PREVIA para a demonstração Treino na Ponte.');
const browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',args:['--no-sandbox']});
try{
 for(const [width,height] of [[390,844],[768,1024],[1440,900]]){
  const p=await browser.newPage({viewport:{width,height}});
  await p.goto(base+'/#arena',{waitUntil:'domcontentloaded'});
  await p.locator('.arMesa [data-tk]').first().waitFor();
  for(const jogador of [false,true]){
    if(jogador){await p.locator('.demoArena summary').click();await p.locator('#demoPapel').click();await p.locator('.arTopoInfo[data-perfil=jogador]').waitFor()}
    await p.locator('#arena').evaluate(el=>el.scrollTop=0);
    const board=await p.locator('.arMesa').boundingBox(),bar=await p.locator('.turnoRapido').boundingBox();
    assert(board.y<=100&&board.height>=height*(width===1440?.65:.55),JSON.stringify(board));
    assert(bar.y>=0&&bar.y+bar.height<=height,JSON.stringify(bar));
    if(!jogador)continue;
    for(const sel of ['#dadoR','#mesaChatLateral','#acoesTurno','#arAvancado','.arAcoesLuta','.arCampo','[data-f=caneta]'])assert.equal(await p.locator(sel).first().isVisible(),false,sel);
    const own=p.locator('.msTk.vez'),box=await own.boundingBox(),xy=[box.x+box.width/2,box.y+box.height/2],before=await own.getAttribute('transform');
    await p.mouse.move(...xy);await p.mouse.down();await p.mouse.move(xy[0]+46,xy[1]+18,{steps:12});await p.mouse.up();
    assert.notEqual(await own.getAttribute('transform'),before);
    await p.evaluate(()=>{window.toques=[];document.addEventListener('pointerdown',e=>window.toques.push(e.target.tagName),true)});
    await p.locator('[data-turno=soco]').click();
    await p.locator('.msTk:not(.vez) circle.anel').first().click({force:true});
    const dado=p.locator('#guiaTurno input[name=d]');
    await dado.waitFor();
    assert(await dado.evaluate(el=>el===document.activeElement));
    assert.equal(await p.locator('#guiaTurno input[name=def]').count(),0);
    if(width===390){
      await p.setViewportSize({width,height:430});
      const campo=await dado.boundingBox();
      assert(campo.y>=0&&campo.y+campo.height<=430,'campo do dado permanece na área visível reduzida');
      await p.setViewportSize({width,height});
    }
    await p.keyboard.type('13');await p.locator('#guiaTurno button.bt.pri').click();
    await p.locator('#guiaTurno').waitFor({state:'hidden'});assert.equal(await p.evaluate(()=>window.toques.length),3);
    assert(await p.evaluate(()=>Object.values(localStorage).some(s=>s.includes('d20 13')&&s.includes('Aguardando resolução'))));
    console.log(width,'px: movimento, alvo e envio do d20 em três toques.');
  }
  await p.close();
 }
}finally{await browser.close()}
