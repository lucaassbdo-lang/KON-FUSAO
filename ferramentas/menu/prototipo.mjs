/* Monta prototipo/menu.html: o #titulo DE VERDADE (copiado do site aberto), só com as regras de estilo que ele usa, mais o módulo da cena.
   uso: node ferramentas/menu/prototipo.mjs   (na raiz do worktree; precisa de fonte/ e do index.html montado) */
import {chromium} from 'playwright-core';import fs from 'fs';
const raiz=new URL('../../',import.meta.url).pathname,rd=f=>fs.readFileSync(raiz+f,'utf8');
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',args:['--no-sandbox','--allow-file-access-from-files']});
const p=await b.newPage({viewport:{width:1366,height:768}});
await p.addInitScript(()=>{localStorage.setItem('konfusao.fichas',JSON.stringify([{id:'fA',nome:'Shiro',vila:'Konoha',cla:'semcla',cls:'ken',nivel:14,patente:'Genin',afin:'Suiton',iniOk:1,livres:{},clsp:{},perks:{},ryo:0,dono:'u1',jutsus:[],itens:[]}]))});
await p.addInitScript(()=>localStorage.setItem('konfusao.cfg',JSON.stringify({som:false,semIntro:1,tutorial:1,loginAdiado:1,donoVisto:1,perfil:{id:'u1',apelido:'visitante'}})));
await p.goto('file://'+raiz+'index.html');await p.waitForTimeout(900);await p.evaluate(()=>document.querySelector('#portao')?.click());await p.waitForTimeout(3800);
const R=await p.evaluate(()=>{
  const T=document.querySelector('#titulo'),limpa=s=>s.replace(/::?(before|after|-webkit-[\w-]+|-moz-[\w-]+|hover|focus-visible|focus-within|focus|active|placeholder|marker|selection|details-content)/g,'').replace(/\[open\]|\[hidden\]/g,'').replace(/:not\(\)|:is\(\s*,*\s*\)|:where\(\s*,*\s*\)/g,'');
  const usa=s=>{if(/#titulo|:root|^html|^body|^\*/.test(s))return !/^html\S*\s+(?!.*(#titulo|\.t5|\.sino|\.menu|\.mItem))/.test(s)&&(!/#titulo/.test(s)||1);try{const l=limpa(s);return !!T.querySelector(l)||T.matches(l)}catch(e){return /t5|t6|sino|tArte|nzLogo/.test(s)}};
  const vai=L=>[...L].map(r=>{if(r instanceof CSSStyleRule){const S=r.selectorText;return usa(S)||S.split(/,(?![^(]*\))/).some(x=>usa(x.trim()))?r.cssText:''}if(r instanceof CSSMediaRule||r instanceof CSSSupportsRule){const d=vai(r.cssRules);return d?`${r instanceof CSSMediaRule?'@media':'@supports'} ${r.conditionText}{${d}}`:''}if(r instanceof CSSFontFaceRule)return r.cssText;if(r instanceof CSSKeyframesRule)return '\u0001'+r.name+'\u0002'+r.cssText+'\u0003';return ''}).filter(Boolean).join('\n');
  let c='';for(const s of document.styleSheets){try{c+=vai(s.cssRules)+'\n'}catch(e){}}
  /* só os keyframes que alguém chama */
  const sem=c.replace(/\u0001[\s\S]*?\u0003/g,'');c=c.replace(/\u0001(.*?)\u0002([\s\S]*?)\u0003/g,(m,n,t)=>new RegExp('\\b'+n.replace(/[^\w-]/g,'')+'\\b').test(sem)?t:'');
  T.hidden=false;T.querySelectorAll('video').forEach(v=>v.removeAttribute('src'));T.classList.remove('entra');
  T.querySelectorAll('[style*=arte]').forEach(x=>x.setAttribute('style',x.getAttribute('style').replace(/file:\/\/\/[^&"]*?assets/,'assets')));
  return {css:c,html:T.outerHTML,root:document.documentElement.className,attr:[...document.documentElement.attributes].filter(a=>a.name.startsWith('data-')).map(a=>`${a.name}="${a.value}"`).join(' ')}});
await b.close();
const css=R.css.replace(/url\("?(?:file:\/\/[^)"]*?\/)?(?:\.\.\/)*(assets\/)?([^)"]*)"?\)/g,(m,a,x)=>/^data:|^#/.test(x)?m:/^https?:/.test(x)?m:`url("${a||''}${x}")`).replace(/url\("fonts\//g,'url("assets/fonts/');
fs.writeFileSync(raiz+'prototipo/menu.html',`<!doctype html>
<html lang="pt-BR" ${R.attr}><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><title>Protótipo · menu do bondinho</title><base href="../">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Anton&family=Inter:wght@400;500;600;700&family=Shippori+Mincho:wght@500;700&family=Space+Mono:wght@400;700&family=Yuji+Syuku&display=swap">
<style>${css}</style><style>${rd('fonte/menu-cena.css')}</style><style>${rd('ferramentas/menu/prototipo.css')}</style></head><body>
${R.html}
<script>${rd('ferramentas/menu/prototipo-base.js')}</script><script src="fonte/menu-cena.js"></script><script>pronto()</script></body></html>`);
console.log('prototipo/menu.html',(fs.statSync(raiz+'prototipo/menu.html').size/1024).toFixed(0)+' KB');
