/* Loja 3D: ferramentas comuns (cor, textura desenhada em canvas, peça com cor por vértice, contorno de nanquim). */
import * as T from 'three';
import { mergeGeometries, mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
export { T };

export const COR = {
  madeira: 0x7a4a2c, escura: 0x3a2318, clara: 0xb07a45, parede: 0x6d9a98, parede2: 0x4f7f86, papel: 0xeddcb6, sumi: 0x1b1820,
  selo: 0xc8321f, laranja: 0xf07a1e, ouro: 0xe0a83a, latao: 0xb9822f, aco: 0xb9c6cc, aco2: 0xeef5f4, ferro: 0x4b525c, indigo: 0x3f5596,
  musgo: 0x5c7143, pele: 0xd9a273, palha: 0xd8b45c, branco: 0xf4efe2, corda: 0xb99a63
};
export const sorte = s => () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
export const hash = t => { let h = 7; for (const c of String(t)) h = h * 31 + c.charCodeAt(0) | 0; return h; };
export const tela = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t; };
export const PINCEL = '"Yuji Syuku","Shippori Mincho",serif', TITULO = '"Anton",Impact,sans-serif';

/* luz em degraus, como sombra de anime */
const passos = (() => { const t = new T.DataTexture(new Uint8Array([92, 150, 214, 255]), 4, 1, T.RedFormat); t.minFilter = t.magFilter = T.NearestFilter; t.needsUpdate = true; return t; })();
export const toon = (o = {}) => new T.MeshToonMaterial({ gradientMap: passos, vertexColors: true, ...o });
export const MAT = toon();

/* contorno: a mesma peça, virada do avesso e inflada um tiquinho (mais grossa de perto, sem engolir o que tá longe) */
export const nanquim = (cor = 0x140f14, e = .0032) => new T.ShaderMaterial({
  side: T.BackSide, uniforms: { cor: { value: new T.Color(cor) }, e: { value: e } },
  vertexShader: 'uniform float e;void main(){vec4 m=modelViewMatrix*vec4(position,1.);vec3 n=normalize(normalMatrix*normal);m.xyz+=n*e*clamp(-m.z,.6,4.);gl_Position=projectionMatrix*m;}',
  fragmentShader: 'uniform vec3 cor;void main(){gl_FragColor=vec4(cor,1.);\n#include <colorspace_fragment>\n}'
});
export const TINTA = nanquim(), TINTA_ON = nanquim(0xff8a2a, .0075);

const M = new T.Matrix4(), Q = new T.Quaternion(), E = new T.Euler();
/* junta formas numa malha só. p(geo,cor,[x,y,z],[rx,ry,rz],escala) */
export class Peca {
  constructor() { this.g = []; }
  p(geo, cor, pos = [0, 0, 0], rot = [0, 0, 0], esc = 1) {
    let g = geo.index ? geo.toNonIndexed() : geo.clone();
    const s = Array.isArray(esc) ? new T.Vector3(...esc) : new T.Vector3(esc, esc, esc);
    g.applyMatrix4(M.compose(new T.Vector3(...pos), Q.setFromEuler(E.set(...rot)), s));
    for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(k)) g.deleteAttribute(k);
    const n = g.attributes.position.count, c = new T.Color(cor), a = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { a[i * 3] = c.r; a[i * 3 + 1] = c.g; a[i * 3 + 2] = c.b; }
    g.setAttribute('color', new T.BufferAttribute(a, 3)); this.g.push(g); return this;
  }
  caixa(w, h, d, cor, pos, rot) { return this.p(new T.BoxGeometry(w, h, d), cor, pos, rot); }
  cil(r0, r1, h, cor, pos, rot, n = 14) { return this.p(new T.CylinderGeometry(r1, r0, h, n), cor, pos, rot); }
  bola(r, cor, pos, esc = 1, n = 14) { return this.p(new T.SphereGeometry(r, n, Math.round(n * .7)), cor, pos, [0, 0, 0], esc); }
  aro(r, t, cor, pos, rot, arco = Math.PI * 2) { return this.p(new T.TorusGeometry(r, t, 6, 20, arco), cor, pos, rot); }
  torno(pts, cor, pos, rot, n = 18) { return this.p(new T.LatheGeometry(pts.map(q => new T.Vector2(...q)), n), cor, pos, rot); }
  placa(pts, d, cor, pos, rot, bev = 0) { const s = new T.Shape(pts.map(q => new T.Vector2(...q))); const g = new T.ExtrudeGeometry(s, { depth: d, bevelEnabled: bev > 0, bevelSize: bev, bevelThickness: bev, bevelSegments: 1, curveSegments: 6 }); g.translate(0, 0, -d / 2); return this.p(g, cor, pos, rot); }
  tubo(pts, r, cor, n = 24) { return this.p(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(q => new T.Vector3(...q))), n, r, 6), cor); }
  /* textura contínua no mundo: o veio acompanha o lado mais comprido de cada tábua */
  veio(esc = .5) {
    for (const g of this.g) {
      g.computeBoundingBox(); const b = g.boundingBox, d = [b.max.x - b.min.x, b.max.y - b.min.y, b.max.z - b.min.z], L = d.indexOf(Math.max(...d));
      const p = g.attributes.position, n = g.attributes.normal, u = g.attributes.uv, off = (hash(d.join() + b.min.x + b.min.z) % 97) / 97;
      for (let i = 0; i < p.count; i++) {
        const v = [p.getX(i), p.getY(i), p.getZ(i)], m = [Math.abs(n.getX(i)), Math.abs(n.getY(i)), Math.abs(n.getZ(i))], e = m.indexOf(Math.max(...m));
        const outros = [0, 1, 2].filter(k => k !== e), a = outros.includes(L) ? L : outros[0], o = outros.find(k => k !== a);
        u.setXY(i, v[a] * esc * .5 + off, v[o] * esc * 2 + off);
      }
    } return this;
  }
  geo() { return mergeGeometries(this.g); }
  monta({ mat = MAT, tinta = TINTA, sombra = true } = {}) {
    const g = this.geo(), o = new T.Group(), m = new T.Mesh(g, mat); m.castShadow = sombra; m.receiveShadow = true; o.add(m);
    if (tinta) { const h = g.clone(); h.deleteAttribute('uv'); h.deleteAttribute('color'); h.deleteAttribute('normal'); const w = mergeVertices(h, 1e-4); w.computeVertexNormals(); const c = new T.Mesh(w, tinta); c.userData.tinta = 1; o.add(c); }
    this.g = null; return o;
  }
}
/* folha com vários desenhos: uma textura só pra todas as capas e etiquetas */
export class Folha {
  constructor(cols, rows, w, h, k = 1) { Object.assign(this, { cols, rows, w, h, k, n: 0 }); this.c = document.createElement('canvas'); this.c.width = cols * w * k; this.c.height = rows * h * k; this.x = this.c.getContext('2d'); this.t = new T.CanvasTexture(this.c); this.t.colorSpace = T.SRGBColorSpace; this.t.anisotropy = 4; }
  plano(larg, alt, f) {
    const i = this.n++ % (this.cols * this.rows), a = i % this.cols, b = i / this.cols | 0; this.x.save(); this.x.scale(this.k, this.k); this.x.beginPath(); this.x.rect(a * this.w, b * this.h, this.w, this.h); this.x.clip(); this.x.translate(a * this.w, b * this.h); f(this.x, this.w, this.h); this.x.restore(); this.t.needsUpdate = true;
    const g = new T.PlaneGeometry(larg, alt), u = g.attributes.uv, W = this.cols * this.w, H = this.rows * this.h;
    for (let k = 0; k < 4; k++) u.setXY(k, (a * this.w + 1 + u.getX(k) * (this.w - 2)) / W, 1 - ((b + 1) * this.h - 1 - u.getY(k) * (this.h - 2)) / H);
    return g;
  }
}
