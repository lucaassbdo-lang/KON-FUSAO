/* Gera ../index.html leve + ../assets/app/ (estilo e código em arquivos com o conteúdo no nome: o navegador guarda e só baixa de novo o que mudou). */
import * as esbuild from 'esbuild';
import fs from 'fs';
import { createHash } from 'crypto';
const dir = new URL('.', import.meta.url).pathname, sai = dir + '../assets/app/';
const PARTES = 4; /* menos pedaços comprimem melhor; quatro ainda deixam tentar de novo sem baixar tudo */
let h = fs.readFileSync(dir + '_dev.html', 'utf8');
const css = h.match(/<style>([\s\S]*?)<\/style>/);
const js = h.match(/<script>((?:(?!<script>)[\s\S])*?)<\/script>\s*<\/body>/); /* o último <script> (o do <head> fica como está) */
const c = await esbuild.transform(css[1], { loader: 'css', minify: true });
/* brasões de clã: o desenho pesa e só aparece depois do título. Vai num arquivo à parte, que brasoes.js pede sozinho */
const mapa = js[1].match(/const BRASOES=(\{[\s\S]*?\n\});/);
if (!mapa) throw new Error('minificar: não achei BRASOES em brasoes-dados.js');
const BR = JSON.parse(mapa[1].replace(/,\s*\}$/, '}')), clas = Object.fromEntries(Object.entries(BR).filter(([k]) => !k.startsWith('v-')));
const j = await esbuild.transform(js[1].replace(mapa[0], () => 'const BRASOES=' + JSON.stringify({ ...BR, ...Object.fromEntries(Object.keys(clas).map((k) => [k, 1])), _url: '@BRASOES@' }) + ';'), { loader: 'js', minify: true, target: 'es2020', charset: 'utf8', legalComments: 'none' });
const nome = (base, t, ext) => `${base}-${createHash('sha256').update(t).digest('hex').slice(0, 10)}.${ext}`;
const feitos = new Map(), poe = (base, t, ext) => { const n = nome(base, t, ext); feitos.set(n, t); return 'assets/app/' + n; };
/* dentro de assets/app/, "assets/x" vira "../x" */
const estilo = poe('estilo', '#preCarga{display:none!important}' + c.code.replace(/url\((["']?)assets\//g, 'url($1../'), 'css');
/* aspas simples: o código usa muito mais aspas duplas, e cada uma escapada pesa */
const texto = (s) => "'" + s.replace(/[\\'\n\r\u2028\u2029]/g, (c) => ({ '\n': '\\n', '\r': '\\r', '\u2028': '\\u2028', '\u2029': '\\u2029' })[c] || '\\' + c) + "'";
const partes = [], cod = j.code.replace('@BRASOES@', () => poe('brasoes', 'window.__bsCla&&__bsCla(' + JSON.stringify(clas) + ')', 'js')); let i = 0;
for (let k = 0; k < PARTES; k++) {
  let f = k === PARTES - 1 ? cod.length : Math.round(cod.length * (k + 1) / PARTES);
  if (f < cod.length && cod.charCodeAt(f) >= 0xdc00 && cod.charCodeAt(f) <= 0xdfff) f++; /* não parte um emoji no meio */
  partes.push(poe('c' + k, `window.__kfp&&(__kfp[${k}]=${texto(cod.slice(i, f))})`, 'js')); i = f;
}
const carga = (await esbuild.transform(h.match(/<script>(\/\* Entrada do site[\s\S]*?)<\/script>/)[1].replace('/*PARTES*/[]', JSON.stringify(partes)), { loader: 'js', minify: true, target: 'es2018', charset: 'utf8' })).code;
h = h.replace(js[0], () => '</body>')
  .replace(css[0], () => `<link rel="preload" as="style" href="${estilo}"><style>html,body{margin:0;background:#07060a}</style>`)
  /* o aviso aparece antes do estilo chegar; o próprio estilo esconde ele */
  .replace('</head><body>', () => `</head><body><div id="preCarga" style="position:fixed;inset:0;display:grid;place-content:center;text-align:center;background:#07060a;color:#efe5cf;font:700 22px/1.6 sans-serif;letter-spacing:.08em;z-index:9999">KON//FUSÃO<small style="font-size:13px;opacity:.7">abrindo a mesa…</small></div><link rel="stylesheet" href="${estilo}" onerror="if(!this.dataset.t){this.dataset.t=1;this.href+='?t=2'}">`)
  .replace(/<script>\/\* Entrada do site[\s\S]*?<\/script>/, () => `<script>${carga}</script>`);
fs.rmSync(sai, { recursive: true, force: true }); fs.mkdirSync(sai, { recursive: true });
for (const [n, t] of feitos) fs.writeFileSync(sai + n, t);
fs.writeFileSync(dir + '../index.html', h);
console.log('index.html gerado:', Buffer.byteLength(h), 'bytes;', feitos.size, 'arquivos em assets/app:', [...feitos.values()].reduce((a, t) => a + Buffer.byteLength(t), 0), 'bytes');
