/* Refaz as imagens da loja: node ferramentas/loja-arte/gera.mjs PASTA  (precisa de three, esbuild, playwright-core, chrome) → PNGs crus; pinta.py dá o acabamento e salva em assets/loja */
import fs from 'fs'; import vm from 'vm'; import { launch } from '/tmp/nav.mjs'; import * as esbuild from '/home/claude/konfusao-repo/fonte/node_modules/esbuild/lib/main.js';
const out = process.argv[2], so = process.argv[3] || '', aqui = new URL('.', import.meta.url).pathname; fs.mkdirSync(out, { recursive: true });
await esbuild.build({ entryPoints: [aqui + 'cena.mjs'], bundle: true, format: 'iife', globalName: 'A', outfile: out + '/a.js', nodePaths: ['/home/claude/konfusao-repo/fonte/node_modules', '/tmp/l3/node_modules'], logLevel: 'error' });
fs.writeFileSync(out + '/a.html', '<!doctype html><meta charset=utf8><body><script src="a.js"></script>');
const x = {}; vm.runInNewContext(fs.readFileSync(aqui + '../../fonte/loja-regras.js', 'utf8') + ';this.L=LOJA_BASE', x); const L = JSON.parse(JSON.stringify(x.L));
const b = await launch(), p = await b.newPage(); p.on('pageerror', e => console.log('ERRO', e.stack)); await p.goto('file://' + out + '/a.html'); const poe = (n, u) => fs.writeFileSync(`${out}/${n}.png`, Buffer.from(u.split(',')[1], 'base64'));
if (!so || so === 'cena') { await p.evaluate(() => { A.monta(); A.madeira(); }); poe('fundo', await p.evaluate(() => A.fundo())); for (const n of ['normal', 'pisca', 'fala', 'feliz', 'seco']) poe('dono-' + n, await p.evaluate(n => A.pose(n), n)); for (const n of ['gato', 'tigela', 'tanuki', 'mascara', 'carta', 'retrato', 'bandana', 'caixote']) poe('seg-' + n, await p.evaluate(n => A.segredo(n), n)); poe('estante', await p.evaluate(() => A.estante())); }
if (!so || so === 'itens') for (const it of L) poe('it-' + it.id, await p.evaluate(it => A.item(it), it));
await b.close();
