/* SVG -> PNG com transparência, pelo Chrome. uso: node rasteriza.mjs largura entrada.svg saida.png [...] */
import {chromium} from 'playwright-core';import fs from 'fs';
const [,,w,...a]=process.argv;const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',args:['--no-sandbox']});
for(let i=0;i<a.length;i+=2){const s=fs.readFileSync(a[i],'utf8'),[, ,vw,vh]=s.match(/viewBox="([^"]+)"/)[1].split(/\s+/).map(Number),W=+w,H=Math.round(W*vh/vw);
 const p=await b.newPage({viewport:{width:W,height:H}});await p.setContent(`<style>*{margin:0}svg{display:block;width:${W}px;height:${H}px;overflow:visible}</style>${s}`);await p.screenshot({path:a[i+1],omitBackground:true});await p.close()}
await b.close();
