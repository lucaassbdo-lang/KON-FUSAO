/* Gera os desenhos da loja 2D (rodado por gera.mjs num navegador sem janela). Não vai pro site: só as imagens vão. */
import { T, Peca, COR, MAT } from './base.mjs';
import { modelo, abreCapas } from './itens.mjs';
import { sala, vendedor, segredos, S } from './sala.mjs';
const R = new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); R.shadowMap.enabled = true; R.shadowMap.type = T.PCFShadowMap; R.setPixelRatio(1); document.body.append(R.domElement);
const foto = (C, cam, w, h) => { R.setSize(w, h, false); R.setClearColor(0, 0); R.clear(); R.render(C, cam); return R.domElement.toDataURL('image/png'); };
abreCapas();
export const nitidez = k => { abreCapas(k); }; /* letra de capa e selo em k vezes a resolução, pra imagem grande */
/* ---- item: três quartos, luz de estúdio, arma na diagonal ---- */
export function item(it, N = 420) {
  const C = new T.Scene(), g = modelo(it), c = new T.Group(); g.children.forEach(m => m.position.sub(g.userData.centro)); c.add(g);
  c.rotation.set(...(it.cat === 'arma' ? [.1, -.22, .72] : it.cat === 'livro' ? [.08, -.42, 0] : it.cat === 'pergaminho' ? [.12, -.25, -.16] : it.cat === 'armadura' ? [.06, -.38, 0] : [.3, -.4, 0])); C.add(c); C.updateMatrixWorld(true);
  C.add(new T.HemisphereLight(0xfff1d8, 0x6f86a8, 2.3)); const l = new T.DirectionalLight(0xffe0b0, 2.2); l.position.set(-2, 3, 3); C.add(l); const r = new T.DirectionalLight(0x86c8ff, 1.1); r.position.set(3, .5, -1.5); C.add(r);
  const b = new T.Box3(), v = new T.Vector3(); c.traverse(m => { if (m.isMesh) { const p = m.geometry.attributes.position; for (let i = 0; i < p.count; i += 2) b.expandByPoint(v.fromBufferAttribute(p, i).applyMatrix4(m.matrixWorld)); } });
  const t = b.getSize(new T.Vector3()), o = b.getCenter(new T.Vector3()), L = Math.max(t.x, t.y) * .54, cam = new T.PerspectiveCamera(16, 1, .1, 60), d = L / Math.tan(8 * Math.PI / 180); cam.position.set(o.x, o.y, o.z + d + t.z / 2); return foto(C, cam, N, N);
}
/* ---- cenário e vendedor na mesma câmera, então encaixam sozinhos ---- */
let P = null;
export function monta(W = 1920, H = 1080) {
  const C = new T.Scene(); C.add(new T.HemisphereLight(0xffe3bd, 0x5f7f9a, 2)); const sol = new T.DirectionalLight(0xffd9a0, 2.1); sol.position.set(-2.4, 3.6, 4.4); sol.target.position.set(.2, .8, -1.8); sol.castShadow = true; sol.shadow.mapSize.set(2048, 2048); Object.assign(sol.shadow.camera, { left: -5, right: 5, top: 4, bottom: -4, near: .5, far: 12 }); sol.shadow.bias = -.0012; sol.shadow.normalBias = .02; C.add(sol, sol.target);
  for (const p of [[-1.75, 2.2, -.8], [1.75, 2.2, -.8]]) { const l = new T.PointLight(0xffb066, 4, 6, 1.6); l.position.set(...p); C.add(l); }
  const { g } = sala(C), V = vendedor(), seg = segredos(); C.add(V.o); C.traverse(m => { if (m.isMesh && m.geometry.type === 'BoxGeometry') m.castShadow = true; });
  /* os segredos que aparecem nesse quadro */
  V.o.scale.setScalar(1.38); V.o.position.y = -.4; V.o.position.z = S.balcao - .8;
  const onde = { gato: [[.86, 1.04, S.balcao + .04], [0, -.35, 0], 1.12], tigela: [[-.56, 1.04, S.balcao + .24], [0, 0, 0], 1.15], tanuki: [[-1, 1.04, S.balcao - .02], [0, .5, 0], .82], mascara: [[-1.13, 2.3, -S.z + .5], [0, .1, .06], 1.05], carta: [[.98, 2, -S.z + .4], [0, 0, .1], 1.15], retrato: [[.76, 1.85, -S.z + .3], [-.1, -.1, 0], 1.1], bandana: [[.74, 1.5, -S.z + .44], [0, 0, -.06], 1.05], caixote: [[-.8, 2.325, -S.z + .24], [0, .25, 0], .62] };
  for (const [k, [p, r, e]] of Object.entries(onde)) { const o = seg[k]; o.position.set(...p); o.rotation.set(...r); o.scale.setScalar(e); C.add(o); }
  const cam = new T.PerspectiveCamera(21, W / H, .1, 30); cam.position.set(0, 1.66, 4.1); cam.rotation.x = -.012; cam.setViewOffset(W, H, W * .185, 0, W, H); C.background = new T.Color(0x150e10);
  P = { C, cam, V, seg, g, W, H, sol, onde }; return true;
}
const mostra = f => P.C.traverse(m => { if (m.isMesh) { if (m.userData.v0 === undefined) m.userData.v0 = m.visible; m.visible = f(m); } });
const dentro = (m, g) => { while (m) { if (m === g) return true; m = m.parent; } return false; };
const NADA = new T.MeshBasicMaterial({ colorWrite: false });
/* tira só um grupo, com o resto da cena servindo de máscara (o balcão corta o vendedor no lugar certo) */
function recorta(g, resto) { P.C.background = null; const troca = []; P.C.traverse(m => { if (m.isMesh && !dentro(m, g)) { troca.push([m, m.material, m.renderOrder, m.visible]); m.renderOrder = -1; if (resto(m) && !m.material.transparent) m.material = NADA; else m.visible = false; } }); const u = foto(P.C, P.cam, P.W, P.H); troca.forEach(([m, a, r, v]) => { m.material = a; m.renderOrder = r; m.visible = v; }); P.C.background = new T.Color(0x150e10); return u; }
export const fundo = () => { mostra(m => !dentro(m, P.V.o) && !Object.values(P.seg).some(s => dentro(m, s))); const u = foto(P.C, P.cam, P.W, P.H); mostra(m => true); return u; };
export function pose(n) {
  const V = P.V, [cab] = V.o.children.filter(x => x.type === 'Group' && Math.abs(x.position.y - 1.56) < .1), bd = V.o.children.at(-1), be = V.o.children.at(-2); const p = { normal: ['normal', 0, .02, -1.12, -.26], pisca: ['pisca', 0, .02, -1.12, -.26], fala: ['normal', .16, -.05, -1.5, -.42], feliz: ['feliz', -.1, -.09, -1.72, -.55], seco: ['pisca', -.22, .13, -1.05, -.22] }[n];
  V.humor(p[0] === 'pisca' ? 'normal' : p[0], 9e9); V.passo(p[0] === 'pisca' ? 3.5 : 0.0001, 0); cab.rotation.set(p[2], p[1], n === 'seco' ? .06 : 0); bd.rotation.set(p[3], 0, p[4]); be.rotation.set(-1.02, 0, .22); P.C.updateMatrixWorld(true);
  const u = recorta(V.o, m => !Object.values(P.seg).some(s => dentro(m, s))); return u;
}
export const segredo = k => recorta(P.seg[k], m => !dentro(m, P.V.o) && !Object.values(P.seg).some(s => dentro(m, s)));
/* ---- estante vazia: três andares, moldura e fundo ---- */
export function estante(W = 1400, H = 900) {
  const C = new T.Scene(), Q = new Peca(), q = 2.8, a = 1.8; Q.caixa(q, a, .04, 0x5b3521, [0, 0, -.2]); for (let i = 0; i < 9; i++) Q.caixa(q / 9 - .008, a, .02, [0x63391f, 0x5a3420, 0x6b4026][i % 3], [-q / 2 + (i + .5) * q / 9, 0, -.17]);
  for (const s of [-1, 1]) { Q.caixa(.1, a + .1, .5, COR.escura, [s * (q / 2 - .02), 0, 0]); Q.caixa(q + .14, .1, .54, COR.escura, [0, s * (a / 2 + .0), 0]); Q.caixa(q + .02, .05, .44, COR.madeira, [0, -a / 2 + .05 + (s + 1) * 0, .02]); } for (const y of [a / 2 - a / 3, a / 2 - 2 * a / 3]) { Q.caixa(q - .1, .055, .44, COR.madeira, [0, y, 0]); }
  Q.veio(); const { tex } = estante; C.add(Q.monta({ mat: P.mad })); C.add(new T.HemisphereLight(0xffe3bd, 0x5f7f9a, 1.9)); const l = new T.DirectionalLight(0xffd9a0, 2.2); l.position.set(-1.6, 2.6, 4); l.castShadow = true; l.shadow.mapSize.set(2048, 2048); l.shadow.bias = -.001; l.shadow.normalBias = .02; Object.assign(l.shadow.camera, { left: -2, right: 2, top: 2, bottom: -2 }); C.add(l);
  const cam = new T.PerspectiveCamera(14, W / H, .1, 40); cam.position.set(0, .0, 7.75); return foto(C, cam, W, H);
}
export const madeira = () => { P.g.traverse(m => { if (m.isMesh && m.material.map?.wrapS === T.RepeatWrapping && !P.mad) P.mad = m.material; }); return !!P.mad; };

/* ---- o vendedor em partes, pra animar: corpo (com o braço de cá), cabeça em 11 giros × 4 caras, braço do cachimbo em 12 passos ---- */
export const GIROS = 11, BRACO = 12;
const soh = (...L) => { const V = P.V, guarda = []; V.o.traverse(m => { if (m.isMesh) { guarda.push([m, m.visible]); m.visible = L.some(g => g === 'corpo' ? !dentro(m, V.cab) && !dentro(m, V.bd) : dentro(m, g)) && m.visible; } }); return () => guarda.forEach(([m, v]) => { m.visible = v; }); };
function tira(...L) { const volta = soh(...L); P.C.updateMatrixWorld(true); const u = recorta(P.V.o, m => !Object.values(P.seg).some(s => dentro(m, s)) && L[0] === 'corpo'); volta(); return u; }
export function parte(q, i = 0, cara = 'normal') {
  const V = P.V; V.cab.position.y = 1.56; V.be.rotation.set(-1.02, 0, .22); V.o.children[0].scale.y = 1;
  if (q === 'corpo') return tira('corpo');
  const b = V.barba(), gira = () => { V.cab.rotation.set(.02, (i / (GIROS - 1) - .5) * .84, 0); V.rosto.material.map = V.olhos[cara]; };
  if (q === 'cab') { gira(); b.visible = false; b.traverse(m => { m.visible = false; }); const u = tira(V.cab); b.visible = true; b.traverse(m => { m.visible = true; }); return u; }
  if (q === 'barba') { gira(); P.C.updateMatrixWorld(true); return recorta(b, m => dentro(m, V.cab)); }
  const e = i / (BRACO - 1); V.bd.rotation.set(-1.12 - e * .62, 0, -.26 - e * .32); const u = tira(V.bd); return u;
}
/* boca do cachimbo em cada passo do braço, pra fumaça sair do lugar certo */
export const cachimbo = i => { const e = i / (BRACO - 1); P.V.bd.rotation.set(-1.12 - e * .62, 0, -.26 - e * .32); P.C.updateMatrixWorld(true); const v = new T.Vector3(-.02, -.52, .3).applyMatrix4(P.V.bd.matrixWorld).project(P.cam); return [(v.x + 1) / 2, (1 - v.y) / 2]; };
export const eixos = () => { P.C.updateMatrixWorld(true); const f = g => { const v = new T.Vector3().setFromMatrixPosition(g.matrixWorld).project(P.cam); return [(v.x + 1) / 2, (1 - v.y) / 2]; }; return { cab: f(P.V.cab), bd: f(P.V.bd) }; };
