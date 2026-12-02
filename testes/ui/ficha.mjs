import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {chromium} from 'playwright-core';

const base=process.env.KON_PREVIA;
assert(base,'Defina KON_PREVIA para o cenário Treino na Ponte.');
const medidas=JSON.parse(await readFile(new URL('./base/medidas.json',import.meta.url)));
const navegador=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',args:['--no-sandbox']});
const proporcao=(novo,original,rotulo)=>assert(novo>=original*.9,rotulo+': '+novo+' px. Referência: '+original+' px.');
try{
  for(const [width,height] of [[390,844],[768,1024],[1440,900]]){
    const p=await navegador.newPage({viewport:{width,height},reducedMotion:'reduce'});
    await p.goto(base+'/#arena',{waitUntil:'domcontentloaded'});
    await p.locator('#demoFicha').click();
    await p.locator('#fichaAbas .aba').first().waitFor();
    await p.evaluate(()=>document.fonts.ready);
    const original=medidas[width];
    const areas={retrato:'#fichaCab .ret',placa:'#fichaCab .placa',barra:'#fichaCab .barra .tr',numero:'#vAt',aba:'#fichaAbas .aba',topo:'#fCalc'};
    for(const [nome,seletor] of Object.entries(areas)){
      const alvo=p.locator(seletor).first(),ret=await alvo.boundingBox();
      assert(ret,nome+' está visível');
      proporcao(ret.height,nome==='topo'&&width===390?44:original[nome].altura,width+' '+nome+' altura');
      // A placa original extravasava os 262 px no celular. A nova toma toda a coluna disponível.
      if(nome==='placa'&&width===390){
        const coluna=await p.locator('#fichaCab .fInfo').boundingBox();
        proporcao(ret.width,coluna.width,'placa no celular');
      }else if(nome!=='topo'){
        proporcao(ret.width,original[nome].largura,width+' '+nome+' largura');
      }
      if(nome==='aba')assert(await alvo.evaluate(el=>parseFloat(getComputedStyle(el).fontSize))>=(width<=700?14:16));
    }
    const abas=await p.locator('[data-fa]').evaluateAll(all=>all.map(n=>n.dataset.fa));
    assert.deepEqual(abas,['status','pontos','jutsus','perks','parc','alem','inv','diario','estilo']);
    if(width===1440)assert(await p.locator('#fichaAbas').evaluate(el=>el.scrollWidth<=el.clientWidth));
    await p.locator('[data-fa=estilo]').click();
    const ativa=await p.locator('[data-fa=estilo]').boundingBox(),faixa=await p.locator('#fichaAbas').boundingBox();
    assert(ativa.x>=faixa.x-1&&ativa.x+ativa.width<=faixa.x+faixa.width+1,'aba ativa na faixa');
    const arquivo=p.waitForEvent('download');
    await p.locator('#cdBaixa').click();
    const cartao=await arquivo;
    assert.match(cartao.suggestedFilename(),/^cartao-.*[.]png$/);
    const png=await readFile(await cartao.path());
    assert.equal(png.subarray(1,4).toString(),'PNG');
    assert.equal(png.readUInt32BE(16),1080);
    assert.equal(png.readUInt32BE(20),1350);
    await p.locator('#fAcoes summary').click();
    const a=await p.locator('#fMais').boundingBox(),b=await p.locator('#fichaCab').boundingBox();
    assert(a.y+a.height<=b.y,'menu da ficha aberto sem sobreposição');
    console.log(width+' px · proporções e navegação da ficha verificadas');
    await p.close();
  }
}finally{await navegador.close()}
