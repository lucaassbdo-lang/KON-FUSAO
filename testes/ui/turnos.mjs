import assert from 'node:assert/strict';
import {mkdir} from 'node:fs/promises';
import {join} from 'node:path';
import {chromium} from 'playwright-core';

const base=process.env.KON_PREVIA, pasta=process.env.KON_FOTOS;
assert(base,'Defina KON_PREVIA e rode previa.py com KON_TESTE_TURNOS=1.');
if(pasta)await mkdir(pasta,{recursive:true});
const browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',args:['--no-sandbox']});
const rgb=h=>h.match(/../g).map(v=>{const x=parseInt(v,16)/255;return x<=.04045?x/12.92:((x+.055)/1.055)**2.4});
const l=h=>rgb(h).reduce((v,c,i)=>v+c*[.2126,.7152,.0722][i],0);
for(const [a,b] of [['fff0d4','151114'],['fff0d4','a71e35'],['ffda75','151114'],['d2bdba','231a1c']]){
  const [claro,escuro]=[l(a),l(b)].sort((x,y)=>y-x),razao=(claro+.05)/(escuro+.05);
  assert(razao>=4.5);console.log('#'+a+' / #'+b,razao.toFixed(2)+':1');
}
try{
  for(const [width,height] of [[390,844],[768,1024],[1440,900]]){
    const p=await browser.newPage({viewport:{width,height}});
    await p.goto(base+'/#arena',{waitUntil:'domcontentloaded'});
    const tira=p.locator('.arMesa .ordemAtaque'),controle=tira.locator('ol button');
    await controle.first().waitFor();
    const foto=nome=>pasta?p.screenshot({path:join(pasta,nome+width+'.png')}):null;
    const verifica=async()=>{
      const {ids,vez}=await p.evaluate(()=>testeTurnos.ordem());
      assert.deepEqual(await tira.locator('li').evaluateAll(li=>li.map(n=>n.dataset.turnoId)),[...ids.slice(vez),...ids.slice(0,vez)]);
      assert.equal(await tira.locator('[aria-current=step]').count(),1);
      assert.equal(await tira.locator('li.atual').getAttribute('data-turno-id'),ids[vez]);
    };
    await verifica();
    const mesa=await p.locator('.arMesa').boundingBox(),mapa=await p.locator('.arMesa .msVista').boundingBox(),acoes=await p.locator('.turnoRapido').boundingBox();
    assert(mesa.y<=100&&mesa.height>=height*(width===1440?.65:.55));
    console.log(width,{mesa,mapa,acoes});
    assert(mapa.height>=height*(width===1440?.65:.55)&&acoes.y+acoes.height<=height);
    const view=p.locator('.arMesa svg.msSvg'),anterior=await view.getAttribute('viewBox');
    await controle.nth(1).focus();
    await p.keyboard.press('Enter');
    assert.notEqual(await view.getAttribute('viewBox'),anterior);
    const caido=await p.evaluate(()=>testeTurnos.derruba());
    assert.match(await tira.locator(`li[data-turno-id="${caido}"] button`).getAttribute('aria-label'),/Vida 0%.*Caído/);
    await foto('01-turno');
    await p.evaluate(()=>{window.animacoesTurno=[];const faz=Element.prototype.animate;Element.prototype.animate=function(f,o){if(this.matches('.turnoFicha'))window.animacoesTurno.push(o.duration);return faz.call(this,f,o)}});
    const proximo=async()=>{
      const menu=p.locator('#arFerramentas');
      if(await menu.getAttribute('open')===null)await menu.locator('summary').click();
      await p.locator('#aProx').click();
      if(await menu.getAttribute('open')!==null)await menu.locator('summary').click();
    };
    if(width===390){
      const cdp=await p.context().newCDPSession(p);
      await cdp.send('Emulation.setCPUThrottlingRate',{rate:4});
      await p.evaluate(()=>{window.quadros=[];let antes=performance.now();const fim=antes+600;function mede(agora){quadros.push(agora-antes);antes=agora;if(agora<fim)requestAnimationFrame(mede)}requestAnimationFrame(mede)});
      await proximo();await verifica();
      await p.waitForTimeout(620);
      const quadros=await p.evaluate(()=>window.quadros.slice(1).sort((a,b)=>a-b));
      console.log('Chromium 4×, p95',quadros[Math.floor(quadros.length*.95)].toFixed(1),'ms em',quadros.length,'quadros');
      await cdp.send('Emulation.setCPUThrottlingRate',{rate:1});
    }else{await proximo();await verifica()}
    assert((await p.evaluate(()=>window.animacoesTurno)).every(x=>x===280));
    assert(await p.evaluate(()=>window.animacoesTurno.length)>0);
    await p.waitForTimeout(290);
    await foto('02-turno');
    await p.emulateMedia({reducedMotion:'reduce'});
    await p.evaluate(()=>{window.animacoesTurno.length=0});
    await proximo();await verifica();
    assert.equal(await p.evaluate(()=>window.animacoesTurno.length),0);
    await p.emulateMedia({reducedMotion:'no-preference'});
    await p.evaluate(()=>testeTurnos.calmo());
    await proximo();
    assert.equal(await p.evaluate(()=>window.animacoesTurno.length),0);
    await foto('03-turno');
    await p.goto(base+'/#config',{waitUntil:'domcontentloaded'});
    await p.locator('#zineGuia').click();
    await p.getByRole('dialog').getByRole('heading',{name:'Zine Shinobi'}).waitFor();
    if(pasta)await p.screenshot({path:join(pasta,'guia'+width+'.png')});
    console.log(width, 'ordem, visão da peça, foco, caído, rotação e movimento verificados');
    await p.close();
  }
}finally{await browser.close()}
