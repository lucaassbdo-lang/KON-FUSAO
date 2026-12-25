/* Loja 3D: o modelo de cada item, escolhido pelo nome e pela categoria. Tudo olha pra +z e fica centrado em 0. */
import { T, Peca, COR, MAT, toon, Folha, hash, PINCEL } from './base.mjs';
const sem = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
export const RANK = { D: 0x9aa08f, C: 0x5fb87a, B: 0x3f9bd8, A: 0xf08a2a, S: 0xd7263d };
const ELEM = [[/katon|fogo|gokakyu|chama/, '火', '#d2261d'], [/suiton|agua|mizu/, '水', '#1f7fd0'], [/futon|fuuton|vento|daitoppa/, '風', '#159a62'], [/raiton|raio|raikyu/, '雷', '#d9b310'], [/doton|terra|doryu/, '土', '#8a5a22'],
  [/miragen|gen|kokuan|narakumi/, '幻', '#5b3b8f'], [/punho|goken|portao|omote|dancante|kage bu[yn]o/, '体', '#2f6b3b'], [/medic|shosen|cura/, '医', '#3b8f86'], [/bunshin|proibido/, '禁', '#7a1420'], [/selo|fuunyu|funyu|fuuka|fuka|selamento/, '封', '#34406f'], [/barreira/, '壁', '#40607a'], [/invoca/, '契', '#7a1420'], [/explosiv/, '爆', '#c8321f']];
export const elemento = it => { const s = sem(it.n + ' ' + (it.jt || '')); return ELEM.find(e => e[0].test(s)) || [0, it.cat === 'livro' ? '術' : '巻', '#4a4152']; };

/* selo de oito lados com o ideograma dentro */
export function octogono(x, cx, cy, r, cor, kj) {
  const oct = k => { x.beginPath(); for (let i = 0; i < 8; i++) { const a = Math.PI / 8 + i * Math.PI / 4; x.lineTo(cx + Math.cos(a) * r * k, cy + Math.sin(a) * r * k); } x.closePath(); };
  oct(1); x.fillStyle = '#141014'; x.fill(); oct(.86); x.fillStyle = cor; x.fill(); oct(.74); x.strokeStyle = '#ffffff55'; x.lineWidth = r * .04; x.stroke();
  x.fillStyle = '#140f12'; x.font = `${r * 1.05}px ${PINCEL}`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(kj, cx, cy + r * .04);
}
let capas, matCapa;
export const abreCapas = (k = 1) => { capas = new Folha(8, 8, 128, 176, k); matCapa = new T.MeshToonMaterial({ map: capas.t, gradientMap: MAT.gradientMap }); return () => { capas.t.dispose(); matCapa.dispose(); }; };

/* lâmina: comprimento, altura, curva (quanto levanta na ponta) */
function lamina(P, x0, L, h, curva, cor = COR.aco, d = .012) {
  const n = 12, cima = [], baixo = [], fio = [];
  for (let i = 0; i <= n; i++) { const t = i / n, y = curva * t * t, k = t > .86 ? 1 - (t - .86) / .14 : 1; cima.push([x0 + L * t, y + h / 2 * (t > .86 ? k * .9 + .1 : 1)]); baixo.push([x0 + L * t * (t > .86 ? 1 : 1), y - h / 2 + (1 - k) * h * .62]); fio.push([x0 + L * t, y - h * .12 + (1 - k) * h * .4]); }
  P.placa([...cima, ...baixo.slice().reverse()], d, cor); P.placa([...fio, ...baixo.slice().reverse()], d * 1.25, COR.aco2);
}
function cabo(P, x1, L, r, cor, laco = COR.papel) {
  P.cil(r, r, L, cor, [x1 - L / 2, 0, 0], [0, 0, Math.PI / 2], 10); const n = Math.max(3, Math.round(L / .045));
  for (let i = 0; i < n; i++) P.p(new T.OctahedronGeometry(r * .62), laco, [x1 - L * (i + .5) / n, 0, r * .78], [0, 0, 0], [1.1, .8, .5]); P.cil(r * 1.1, r * 1.1, .02, COR.latao, [x1 - L, 0, 0], [0, 0, Math.PI / 2], 10);
}
const guarda = (P, x, r, cor = COR.latao) => P.cil(r, r, .016, cor, [x, 0, 0], [0, 0, Math.PI / 2], 12);
const ARMAS = [
  [/kunai/, P => { P.placa([[-.02, .026], [.05, .055], [.26, 0], [.05, -.055], [-.02, -.026]], .018, COR.ferro, [0, 0, 0], [0, 0, 0], .006); P.placa([[.03, .006], [.24, 0], [.03, -.006]], .034, COR.aco2); P.cil(.017, .017, .15, COR.papel, [-.09, 0, 0], [0, 0, Math.PI / 2], 8); for (let i = 0; i < 4; i++) P.aro(.018, .004, COR.selo, [-.04 - i * .034, 0, 0], [0, Math.PI / 2, .3]); P.aro(.032, .009, COR.ferro, [-.198, 0, 0]); }, .62],
  [/kusarigama|foice/, P => { P.cil(.02, .02, .46, COR.madeira, [-.05, -.03, 0], [0, 0, Math.PI / 2], 10); P.placa([[.17, .02], [.19, .12], [.13, .22], [.02, .27], [-.1, .25], [.02, .22], [.09, .16], [.12, .08], [.12, .0]], .014, COR.aco2, [.01, -.03, 0], [0, 0, 0], .003); for (let i = 0; i < 15; i++) { const t = i / 14; P.aro(.02, .0055, COR.ferro, [-.27 + t * .4, -.05 - Math.sin(t * Math.PI) * .15, .03], [i % 2 ? Math.PI / 2 : 0, 0, t * 2 - 1]); } P.cil(.03, .03, .09, COR.ferro, [.16, -.1, .03], [0, 0, 0], 8); }, .8],
  [/lamina.? de chakra|soqueira/, P => { for (const s of [-1, 1]) { const y = s * .085; for (let i = 0; i < 4; i++) P.aro(.024, .009, COR.ferro, [-.14 + i * .045, y, 0], [0, 0, 0]); P.caixa(.2, .02, .03, COR.sumi, [-.07, y - .035, 0]); P.placa([[.03, y - .03], [.06, y + .034], [.34, y + .012], [.3, y - .022]], .014, COR.aco, [0, 0, 0], [0, 0, 0], .003); P.placa([[.06, y - .016], [.32, y - .004], [.3, y - .02], [.05, y - .028]], .022, 0x7fe3ff); } }, .72],
  [/bastao|\bbo\b/, P => { P.cil(.02, .02, 1.5, COR.ferro, [0, 0, 0], [0, 0, Math.PI / 2], 10); for (const s of [-1, 1]) { P.cil(.027, .027, .14, COR.latao, [s * .68, 0, 0], [0, 0, Math.PI / 2], 10); P.cil(.024, .024, .03, COR.latao, [s * .5, 0, 0], [0, 0, Math.PI / 2], 10); } P.cil(.023, .023, .34, COR.selo, [0, 0, 0], [0, 0, Math.PI / 2], 10); }],
  [/espadao|larga|decapit/, P => { P.placa([[-.3, .1], [.62, .1], [.78, .02], [.74, -.12], [-.3, -.12], [-.34, -.04]], .03, COR.ferro, [0, 0, 0], [0, 0, 0], .006); P.placa([[-.3, -.07], [.73, -.07], [.74, -.125], [-.3, -.125]], .046, COR.aco2); P.cil(.045, .045, .05, COR.sumi, [.5, .02, 0], [Math.PI / 2, 0, 0], 14); cabo(P, -.33, .42, .026, COR.indigo); }],
  [/nodachi/, P => { lamina(P, -.28, 1.02, .056, .1); guarda(P, -.29, .06, COR.latao); cabo(P, -.3, .44, .021, COR.selo); }],
  [/wakizashi/, P => { lamina(P, -.1, .52, .046, .035); guarda(P, -.11, .048); cabo(P, -.12, .22, .02, COR.musgo); }, .9],
  [/tanto|adaga|faca/, P => { lamina(P, -.03, .34, .042, .012); guarda(P, -.04, .035); cabo(P, -.05, .17, .02, COR.sumi, COR.selo); }, .75],
  [/lendari/, P => { lamina(P, -.24, .92, .07, .08, 0x2a2530); guarda(P, -.25, .075, COR.ouro); for (let i = 0; i < 5; i++) P.p(new T.OctahedronGeometry(.016), 0xff5a2a, [-.1 + i * .15, .012 + .03 * i * i / 16, .012]); cabo(P, -.27, .34, .023, COR.sumi, COR.ouro); P.tubo([[-.6, 0, 0], [-.66, -.08, .02], [-.62, -.2, .02]], .008, COR.selo); }],
  [/./, P => { lamina(P, -.2, .8, .05, .07); guarda(P, -.21, .055); cabo(P, -.22, .3, .021, COR.indigo); }]
];
/* armadura: busto num suporte */
function busto(P, it) {
  const s = sem(it.n), tronco = (cor, k = 1) => P.torno([[.0, -.3], [.15 * k, -.3], [.165 * k, -.14], [.2 * k, .06], [.21 * k, .16], [.13 * k, .25], [.055, .28]], cor, [0, 0, 0], [0, 0, 0], 16);
  P.cil(.024, .024, .3, COR.escura, [0, -.4, 0]); P.cil(.15, .13, .03, COR.escura, [0, -.545, 0]); P.bola(.055, COR.clara, [0, .33, 0], [1, 1.2, 1]);
  const ombro = (cor, w = .13, n = 3) => { for (const d of [-1, 1]) for (let i = 0; i < n; i++) P.caixa(w, .055, .19, i % 2 ? COR.latao : cor, [d * (.225 + i * .018), .17 - i * .052, 0], [0, 0, d * -.32]); };
  const saia = (cor, n = 7) => { for (let i = 0; i < n; i++) { const a = (i / (n - 1) - .5) * 2.7; P.caixa(.075, .17, .018, cor, [Math.sin(a) * .185, -.36, Math.cos(a) * .185], [-.16, a, 0]); } };
  const z = .82;
  if (/manto|capa/.test(s)) { P.torno([[.0, -.44], [.27, -.44], [.23, -.2], [.215, .08], [.16, .22], [.07, .29]], COR.sumi, [0, 0, 0], [0, 0, 0], 18); P.torno([[.272, -.44], [.275, -.4], [.262, -.38]], COR.selo); for (let i = 0; i < 5; i++) { const a = (i - 2) * .5; P.caixa(.045, .12, .006, COR.papel, [Math.sin(a) * .235, -.08 + (i % 2) * .06, Math.cos(a) * .235], [-.1, a, 0]); } P.aro(.1, .035, COR.selo, [0, .25, 0], [Math.PI / 2, 0, 0]); }
  else if (/samurai/.test(s)) { tronco(COR.selo); for (let i = 0; i < 5; i++) P.aro(.175 + (i > 2 ? .02 : i * .012), .009, COR.sumi, [0, -.22 + i * .085, 0], [Math.PI / 2, 0, 0]); ombro(COR.selo, .15, 4); saia(COR.selo); P.placa([[-.09, 0], [0, .05], [.09, 0], [.02, .15], [-.02, .15]], .012, COR.ouro, [0, .39, .06]); P.torno([[.105, -.04], [.09, .04], [0, .085]], COR.sumi, [0, .36, 0]); }
  else if (/cla|guerr/.test(s)) { tronco(COR.indigo, 1.06); ombro(COR.indigo, .17, 4); saia(COR.sumi, 8); P.caixa(.24, .26, .03, COR.ferro, [0, .03, .19], [-.12, 0, 0]); P.aro(.06, .012, COR.ouro, [0, .04, .212], [-.12, 0, 0]); }
  else if (/iwa|placa/.test(s)) { tronco(0x7d5a43); for (const [x, y, w] of [[-.075, .09, .14], [.08, .07, .13], [0, -.06, .2], [-.05, -.19, .13], [.085, -.18, .11]]) P.p(new T.DodecahedronGeometry(.075), 0xa07d5c, [x, y, .15], [y * 9, x * 9, 0], [w * 9, .9, .5]); ombro(0xa07d5c, .15, 2); }
  else if (/malha/.test(s)) { tronco(COR.ferro, .94); for (let i = 0; i < 9; i++) P.aro(.142 + Math.sin(i / 8 * 2.4) * .048, .0045, COR.aco, [0, -.27 + i * .055, 0], [Math.PI / 2, 0, 0]); for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; P.tubo([[Math.sin(a) * .15, -.28, Math.cos(a) * .15], [Math.sin(a) * .2, .08, Math.cos(a) * .2], [Math.sin(a) * .13, .24, Math.cos(a) * .13]], .0045, COR.aco, 8); } }
  else if (/lendari/.test(s)) { tronco(COR.sumi, 1.06); ombro(COR.ouro, .18, 4); saia(COR.sumi, 8); for (let i = 0; i < 4; i++) P.aro(.18 + i * .008, .008, COR.ouro, [0, -.2 + i * .1, 0], [Math.PI / 2, 0, 0]); P.p(new T.OctahedronGeometry(.045), 0xff4a2a, [0, .06, .215]); for (const d of [-1, 1]) P.placa([[0, 0], [d * .05, .02], [d * .13, .2], [d * .07, .1]], .014, COR.ouro, [d * .05, .38, 0]); P.torno([[.11, -.04], [.09, .05], [0, .09]], COR.sumi, [0, .36, 0]); }
  else { const c = /jounin|jonin/.test(s) ? 0x3b5a45 : 0x6b7f4a; tronco(c); P.aro(.095, .04, c, [0, .245, 0], [Math.PI / 2, 0, 0]); for (const d of [-1, 1]) { for (let i = 0; i < (c === 0x3b5a45 ? 2 : 3); i++) P.cil(.026, .026, .12, i % 2 ? COR.papel : 0xc9a467, [d * (.05 + i * .042), .08, .185 - i * .015], [0, 0, 0], 8); P.caixa(.085, .1, .045, c, [d * .08, -.14, .15]); P.caixa(.09, .02, .05, COR.sumi, [d * .08, -.09, .152]); P.caixa(.12, .04, .2, c, [d * .19, .2, 0], [0, 0, d * -.3]); } P.caixa(.012, .5, .01, COR.sumi, [0, -.03, .2]); }
}
const caixinha = (P, w, h, d, cor) => { P.caixa(w, h, d, cor); P.caixa(w * 1.05, h * .16, d * 1.05, COR.escura, [0, h * .47, 0]); };
const FERR = [
  [/fumaca/, P => { for (const [x, y, z] of [[-.05, -.03, 0], [.05, -.03, .01], [0, .045, .02]]) { P.bola(.052, 0x5a5a6e, [x, y, z]); P.aro(.052, .005, COR.selo, [x, y, z], [1.2, 0, .3]); P.cil(.006, .006, .03, COR.corda, [x, y + .06, z], [0, 0, .3], 6); } }],
  [/luz|clarao/, P => { P.bola(.07, 0xffe9a0); P.aro(.071, .008, COR.latao, [0, 0, 0], [Math.PI / 2, 0, 0]); P.aro(.071, .008, COR.latao); P.cil(.022, .018, .03, COR.latao, [0, .08, 0]); P.tubo([[0, .09, 0], [.02, .12, 0], [.05, .115, .01]], .004, COR.corda, 8); }],
  [/makibishi|espinho/, P => { P.bola(.085, 0x9c6c3c, [-.03, -.01, -.03], [1, .95, .9]); P.torno([[.03, 0], [.022, .03], [.055, .065]], 0x9c6c3c, [-.03, .065, -.03]); P.aro(.026, .006, COR.selo, [-.03, .09, -.03], [Math.PI / 2, 0, 0]); for (const [x, y, z, r] of [[.08, -.07, .04, 0], [.045, -.075, .085, 1], [.12, -.075, -.01, 2]]) for (const d of [[0, 1, 0], [.94, -.33, 0], [-.47, -.33, .8], [-.47, -.33, -.8]]) { const v = new T.Vector3(...d), q = new T.Euler().setFromQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), v)); P.p(new T.ConeGeometry(.009, .04, 5), COR.ferro, [x + d[0] * .017, y + d[1] * .017, z + d[2] * .017], [q.x, q.y + 0 * r, q.z]); } }],
  [/fio|arame|corda/, P => { for (const s of [-1, 1]) P.cil(.075, .075, .014, COR.madeira, [0, s * .055, 0], [0, 0, 0], 18); for (let i = 0; i < 8; i++) P.aro(.05, .0085, COR.aco, [0, -.042 + i * .012, 0], [Math.PI / 2, 0, 0]); P.tubo([[.05, .03, .02], [.12, 0, .06], [.13, -.06, .03]], .004, COR.aco2, 12); }],
  [/senbon|agulha/, P => { P.caixa(.24, .02, .13, COR.escura, [0, -.05, 0]); P.caixa(.24, .13, .018, COR.escura, [0, .005, -.07], [-.35, 0, 0]); for (let i = 0; i < 8; i++) { P.cil(.0035, .0035, .19, COR.aco2, [-.085 + i * .024, -.032, 0], [Math.PI / 2, 0, 0], 5); P.cil(.006, .006, .03, COR.selo, [-.085 + i * .024, -.032, .05], [Math.PI / 2, 0, 0], 5); } }],
  [/./, P => { caixinha(P, .16, .13, .12, COR.clara); P.caixa(.17, .02, .125, COR.selo); }]
];
const REM = [
  [/antidoto|veneno/, P => { P.torno([[0, -.085], [.05, -.085], [.055, -.02], [.05, .02], [.018, .045], [.018, .075], [.026, .08]], 0x5fb58a); P.cil(.017, .02, .035, COR.clara, [0, .092, 0], [0, 0, 0], 8); P.caixa(.06, .05, .004, COR.papel, [0, -.03, .053]); }],
  [/kit|socorro/, P => { P.caixa(.21, .13, .1, COR.branco); P.caixa(.215, .02, .105, COR.clara, [0, .03, 0]); P.caixa(.066, .02, .006, COR.selo, [0, -.02, .052]); P.caixa(.02, .066, .006, COR.selo, [0, -.02, .052]); P.aro(.035, .007, COR.madeira, [0, .066, 0], [0, 0, 0], Math.PI); }],
  [/soldado/, P => { P.torno([[0, -.07], [.06, -.07], [.062, .02], [.055, .03]], 0x51463f); P.cil(.05, .045, .016, COR.madeira, [.075, -.062, .05]); for (const [x, y, z] of [[0, .035, 0], [.026, .032, .016], [-.025, .032, .012], [0, .034, -.026], [0, .05, .006], [.07, -.04, .06], [.095, -.04, .035]]) P.bola(.017, 0x7a3f22, [x, y, z], 1, 8); }],
  [/sangue/, P => { P.torno([[0, -.07], [.06, -.07], [.062, .02], [.055, .03]], 0xe5dcc8); P.aro(.062, .006, COR.selo, [0, -.01, 0], [Math.PI / 2, 0, 0]); for (const [x, y, z] of [[0, .035, 0], [.026, .032, .016], [-.025, .032, .012], [0, .034, -.026], [0, .05, .006]]) P.bola(.017, 0xb01c22, [x, y, z], 1, 8); }],
  [/./, P => { P.torno([[0, -.08], [.055, -.08], [.06, .02], [.03, .05], [.03, .07]], 0x7c9fb0); P.cil(.03, .03, .025, COR.selo, [0, .08, 0]); }]
];
const acha = (L, it) => L.find(x => x[0].test(sem(it.n)));
export function modelo(it) {
  const P = new Peca(), s = sem(it.n); let extra = null, larg = 0;
  if (it.cat === 'arma') acha(ARMAS, it)[1](P);
  else if (it.cat === 'armadura') busto(P, it);
  else if (it.cat === 'livro') {
    const [, kj, cor] = elemento(it), v = Math.abs(hash(it.n)) % 3, w = .25, h = .34, d = .055, c = new T.Color(cor).multiplyScalar(.62).getHex();
    P.caixa(w, h, .008, c, [0, 0, d / 2]); P.caixa(w, h, .008, c, [0, 0, -d / 2]); P.caixa(.01, h, d, c, [-w / 2, 0, 0]); P.caixa(w - .012, h - .014, d - .008, COR.papel); if (v) P.tubo([[.05, -h / 2, .02], [.055, -h / 2 - .04, .025], [.045, -h / 2 - .07, .02]], .005, COR.selo, 6);
    extra = capas.plano(w * .97, h * .97, (x, W, H) => {
      x.fillStyle = cor; x.globalAlpha = 1; x.fillRect(0, 0, W, H); x.fillStyle = '#0006'; x.fillRect(0, 0, W, H); x.fillStyle = '#0005'; x.fillRect(0, 0, 14, H); x.strokeStyle = '#e9c987'; x.lineWidth = 3; x.strokeRect(20, 8, W - 28, H - 16); x.lineWidth = 1; x.strokeRect(25, 13, W - 38, H - 26);
      octogono(x, W / 2 + 6, 64, 40, cor, kj); x.fillStyle = '#eddcb6'; x.fillRect(W / 2 - 18, 114, 48, 48); x.fillStyle = '#1b1820'; x.font = `700 15px ${PINCEL}`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('術之', W / 2 + 6, 129); x.fillText('書', W / 2 + 6, 148);
      for (let i = 0; i < 60; i++) { x.fillStyle = i % 2 ? '#ffffff12' : '#00000022'; const q = Math.sin(hash(it.n) + i * 12.9) * 9999, r = q - Math.floor(q), z = Math.sin(i * 78.2) * 9999; x.fillRect(r * W, (z - Math.floor(z)) * H, 2 + r * 9, 1.5); }
    }); extra.translate(0, 0, d / 2 + .0055);
  }
  else if (it.cat === 'pergaminho') {
    const [, kj, cor] = elemento(it), c = new T.Color(cor).getHex();
    if (/explosiv/.test(s) && !/mestre/.test(s)) { for (let i = 0; i < 3; i++) P.caixa(.1, .26, .004, COR.papel, [(i - 1) * .075, -(i % 2) * .015, i * .012], [0, 0, (1 - i) * .16]); larg = .1; }
    else { P.cil(.055, .055, .3, COR.papel, [0, 0, 0], [0, 0, 0], 18); P.cil(.057, .057, .11, c, [0, 0, 0], [0, 0, 0], 18); for (const q of [-1, 1]) { P.cil(.02, .02, .07, COR.escura, [0, q * .185, 0], [0, 0, 0], 10); P.bola(.03, /mestre|invoca/.test(s) ? COR.ouro : COR.selo, [0, q * .225, 0], [1, .7, 1], 10); } P.aro(.059, .006, COR.selo, [0, .03, 0], [Math.PI / 2, 0, 0]); P.tubo([[.03, .03, .052], [.05, -.03, .06], [.04, -.09, .062]], .005, COR.selo, 8); }
    extra = capas.plano(.085, larg ? .117 : .092, (x, W, H) => { if (larg) { x.fillStyle = '#eddcb6'; x.fillRect(0, 0, W, H); x.strokeStyle = '#1b1820'; x.lineWidth = 5; x.strokeRect(8, 8, W - 16, H - 16); x.fillStyle = '#1b1820'; x.font = `96px ${PINCEL}`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(kj, W / 2, H / 2 + 4); } else { x.fillStyle = cor; x.fillRect(0, 0, W, H); octogono(x, W / 2, H / 2, 60, cor, kj); } });
    extra.translate(0, 0, larg ? .0265 : .0605);
  }
  else acha(it.cat === 'remedio' ? REM : FERR, it)[1](P);
  const g = P.monta(); if (extra) { const m = new T.Mesh(extra, matCapa); g.add(m); }
  /* rank alto brilha: um aro de chama atrás */
  const b = new T.Box3().setFromObject(g), t = b.getSize(new T.Vector3()); g.userData = { tam: t, centro: b.getCenter(new T.Vector3()) }; if (it.cat === 'livro') { t.set(.26, .34, .07); g.userData.centro.set(0, 0, 0); } return g;
}
