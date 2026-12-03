#!/usr/bin/env python3
"""Gera o mapa pintado do mundo ninja (assets/mapa-mundo2.webp) e as regiões clicáveis
(fonte/mapa-regioes.js). O mesmo desenho de países vale pros dois, então a área clicável
casa com a pintura. Rodar: python3 ferramentas/mapa_mundo.py"""
import json, math, os
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from scipy import ndimage

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
W, H = 2400, 1600
rng = np.random.default_rng(7)

# ---------------- países (pontos compartilhados nas fronteiras) ----------------
P = {
 'a': (120, 300), 'b': (330, 170), 'c': (640, 150), 'd': (760, 300), 'e': (720, 470), 'f': (610, 600), 'g': (430, 640), 'h': (230, 600),
 'i': (870, 220), 'j': (1000, 260), 'k': (980, 420), 'l': (860, 480),
 'm': (1050, 180), 'n': (1230, 230), 'o': (1250, 400), 'p': (1120, 470),
 'q': (1320, 330), 'r': (1420, 420), 's': (1360, 520),
 't': (780, 640), 'u': (900, 560), 'v': (1180, 540), 'w': (1420, 640), 'x': (1520, 820), 'y': (1480, 1020), 'z': (1340, 1180),
 'A': (1120, 1250), 'B': (930, 1200), 'C': (840, 1050), 'D': (800, 880), 'E': (700, 800),
 'F': (680, 960), 'G': (760, 1130), 'H': (800, 1320), 'I': (580, 1440), 'J': (300, 1420), 'K': (130, 1200), 'L': (110, 860), 'M': (420, 760),
 'N': (1480, 300), 'O': (1650, 180), 'P': (1880, 230), 'Q': (1960, 420), 'R': (1820, 560), 'S': (1600, 520),
}
def pol(s): return [P[c] for c in s]
PAISES = [
 # id, nome, vila, polígono, bioma, cor da pintura, kage
 ('terra', 'País da Terra', 'Iwagakure', pol('abcdefgh'), 'rocha', '#8c7a63'),
 ('cachoeira', 'País da Cachoeira', 'Takigakure', pol('dijkle'), 'mata', '#5f7f5a'),
 ('som', 'País do Som', 'Otogakure', pol('jmnopk'), 'arroz', '#8f9a5a'),
 ('fontes', 'País das Fontes Termais', 'Yugakure', pol('noqrsvp'), 'termas', '#7d8f74'),
 ('grama', 'País da Grama', 'Kusagakure', pol('lkpvut'), 'campo', '#7ea05a'),
 ('chuva', 'País da Chuva', 'Amegakure', pol('feltuDEMg'), 'chuva', '#5b6b6a'),
 ('fogo', 'País do Fogo', 'Konohagakure', pol('uvswxyzABCD'), 'floresta', '#4f7d3a'),
 ('rios', 'País dos Rios', 'Tanigakure', pol('EDCGF'), 'rio', '#6f8d64'),
 ('vento', 'País do Vento', 'Sunagakure', pol('hgMEFGHIJKL'), 'deserto', '#d2b07a'),
 ('raio', 'País do Raio', 'Kumogakure', pol('rNOPQRSws'), 'pico', '#6c6f78'),
]
# ilhas (País da Água e das Ondas): centro, raio, alongamento, ângulo
ILHAS_AGUA = [(2090, 740, 105, 1.3, .5), (1940, 1010, 70, 1.3, -.3), (2255, 1050, 62, 1.5, .9), (2175, 510, 48, 1.2, 0), (1880, 700, 34, 1, 0), (2300, 790, 40, 1.4, .3), (2070, 1200, 30, 1.2, 0)]
ILHA_ONDAS = (1560, 1300, 70, 1.8, .4)

def ruido(esc, oitavas=5, semente=0):
    r = np.random.default_rng(semente)
    out = np.zeros((H, W)); amp = 1; tot = 0
    for o in range(oitavas):
        gx, gy = max(2, int(W / esc * 2 ** o)), max(2, int(H / esc * 2 ** o))
        g = r.random((gy + 1, gx + 1))
        z = ndimage.zoom(g, ((H + 2) / (gy + 1), (W + 2) / (gx + 1)), order=3)[:H, :W]
        out += z * amp; tot += amp; amp *= .5
    out /= tot
    return (out - out.min()) / (out.max() - out.min())

def mascara_pol(pts, borrar=0):
    im = Image.new('L', (W, H), 0); ImageDraw.Draw(im).polygon(pts, fill=255)
    if borrar: im = im.filter(ImageFilter.GaussianBlur(borrar))
    return np.asarray(im, dtype=np.float32) / 255

def elipse(cx, cy, r, al, ang):
    yy, xx = np.mgrid[0:H, 0:W]
    dx, dy = xx - cx, yy - cy
    c, s = math.cos(ang), math.sin(ang)
    u, v = (dx * c + dy * s) / (r * al), (-dx * s + dy * c) / r
    return np.clip(1.2 - np.sqrt(u * u + v * v), 0, 1)

print('ruídos…')
n1, n2, n3 = ruido(260, 6, 1), ruido(90, 5, 2), ruido(40, 4, 3)
# ---------------- terra ----------------
terraBruta = np.zeros((H, W), bool)
masc = {}
for pid, nome, vila, pts, bio, cor in PAISES:
    m = mascara_pol(pts); masc[pid] = m; terraBruta |= m > .5
terraBruta = ndimage.binary_dilation(terraBruta, iterations=3)
ilhas = np.zeros((H, W), np.float32)
for il in ILHAS_AGUA: ilhas = np.maximum(ilhas, elipse(*il))
ondas = elipse(*ILHA_ONDAS)
base_terra = terraBruta | (ilhas > .2) | (ondas > .2)
sd = ndimage.distance_transform_edt(base_terra) - ndimage.distance_transform_edt(~base_terra)
n4 = ruido(160, 5, 4)
amp = np.where(terraBruta | (ndimage.distance_transform_edt(~terraBruta) < 60), 1.0, .12)
campo = sd + ((n4 - .5) * 150 + (n2 - .5) * 70) * amp + (n3 - .5) * 26
terra = campo > 0
terra = ndimage.binary_opening(terra, iterations=2)
lab, nl = ndimage.label(terra)
tam = ndimage.sum(terra, lab, range(1, nl + 1))
terra = np.isin(lab, [i + 1 for i, t in enumerate(tam) if t > 900])
masc['agua'] = (ilhas > .2).astype(np.float32)
masc['ondas'] = (ondas > .2).astype(np.float32)

# país de cada pixel de terra (o polígono mais forte; ilhas vão pra Água/Ondas)
ids = [p[0] for p in PAISES] + ['agua', 'ondas']
pilha = np.stack([ndimage.gaussian_filter(masc[i], 6) + (ndimage.distance_transform_edt(masc[i] < .5) * -0.002 if i not in ('agua','ondas') else 0) for i in ids])
dono = np.argmax(pilha, 0)
dono[~terra] = -1

# ---------------- relevo ----------------
dist_mar = ndimage.distance_transform_edt(terra)
alt = np.clip(dist_mar / 120, 0, 1) * .35 + n1 * .4 + n2 * .25
bio_por_id = {p[0]: p[4] for p in PAISES}; bio_por_id['agua'] = 'ilha'; bio_por_id['ondas'] = 'ilha'
montanha = np.zeros((H, W), np.float32)
for k, i in enumerate(ids):
    b = bio_por_id[i]
    peso = {'rocha': 1, 'pico': 1.2, 'cachoeira': .5, 'mata': .45, 'termas': .55, 'chuva': .4}.get(b, .15)
    montanha += (dono == k) * peso
montanha = ndimage.gaussian_filter(montanha, 30)
cordilheira = np.abs(ruido(180, 5, 9) - .5) * 2
cordilheira = (1 - cordilheira) ** 3
alt = alt + montanha * cordilheira * .9
alt = ndimage.gaussian_filter(alt, 1.2)
# sombreamento (luz do noroeste)
gy, gx = np.gradient(alt * 220)
gx, gy = ndimage.gaussian_filter(gx, 2), ndimage.gaussian_filter(gy, 2)
sombra = np.clip(.86 + (-gx * .7 - gy * .7) / np.sqrt(1 + gx ** 2 + gy ** 2) * .42, .58, 1.12)

# ---------------- cores ----------------
def hx(c): return np.array([int(c[i:i + 2], 16) for i in (1, 3, 5)], np.float32)
img = np.zeros((H, W, 3), np.float32)
# mar: fundo com profundidade
prof = np.clip(ndimage.distance_transform_edt(~terra) / 260, 0, 1)
raso, fundo = hx('#8fb0a8'), hx('#2b4a58')
mar = raso[None, None] * (1 - prof[..., None]) + fundo[None, None] * prof[..., None]
mar *= (.92 + n2[..., None] * .16)
img[:] = mar
cores = {p[0]: hx(p[5]) for p in PAISES}; cores['agua'] = hx('#6b8a6a'); cores['ondas'] = hx('#86996b')
base = np.zeros((H, W, 3), np.float32)
for k, i in enumerate(ids): base[dono == k] = cores[i]
# mistura nas fronteiras (aquarela)
base = np.stack([ndimage.gaussian_filter(base[..., c], 18) for c in range(3)], -1)
var = (n2[..., None] - .5) * 40 + (n3[..., None] - .5) * 22
base = base + var
# altitude clareia/esfria picos, neve no Raio e na Terra
neve = np.clip((alt - .95) * 4, 0, 1) * terra
base = base * (1 - neve[..., None] * .7) + hx('#e9e6dd')[None, None] * neve[..., None] * .7
base *= sombra[..., None]
img[terra] = base[terra]
# praia
praia = terra & (dist_mar < 7)
img[praia] = img[praia] * .55 + hx('#d9c79c') * .45

# ---------------- rios ----------------
riosIm = Image.new('L', (W, H), 0); dr = ImageDraw.Draw(riosIm)
def rio(pts, larg):
    for k in range(len(pts) - 1):
        dr.line([pts[k], pts[k + 1]], fill=255, width=larg)
RIOS = [
 [(1140, 520), (1110, 640), (1050, 760), (1010, 900), (1060, 1040), (1020, 1190), (1060, 1290)],
 [(830, 760), (790, 900), (780, 1000), (820, 1120), (800, 1260), (840, 1380)],
 [(1400, 700), (1300, 820), (1230, 930), (1260, 1080), (1300, 1220)],
 [(560, 300), (600, 420), (690, 520), (760, 640)],
]
for r in RIOS: rio(r, 7)
riosIm = riosIm.filter(ImageFilter.GaussianBlur(1.4))
rios = (np.asarray(riosIm, np.float32) / 255 * (1 + (n3 - .5) * .6)) * terra
img = img * (1 - rios[..., None] * .8) + hx('#5b8fa0')[None, None] * rios[..., None] * .8

# ---------------- simbolos: árvores, montanhas, dunas ----------------
pil = Image.fromarray(np.clip(img, 0, 255).astype(np.uint8))
d = ImageDraw.Draw(pil, 'RGBA')
def pode(x, y, raio=0):
    return 0 <= x < W and 0 <= y < H and terra[int(y), int(x)] and dist_mar[int(y), int(x)] > 10 + raio and rios[int(y), int(x)] < .2
def bio_em(x, y):
    k = dono[int(y), int(x)]
    return bio_por_id[ids[k]] if k >= 0 else None
# árvores
dens = {'floresta': .9, 'mata': .7, 'chuva': .45, 'termas': .35, 'ilha': .45, 'campo': .18, 'arroz': .15, 'rio': .5, 'rocha': .06, 'deserto': 0, 'pico': .05}
pts_arv = rng.random((36000, 2)) * [W, H]
for x, y in pts_arv:
    if not pode(x, y): continue
    b = bio_em(x, y)
    if rng.random() > dens.get(b, 0) * (.35 + n1[int(y), int(x)] * .9): continue
    if alt[int(y), int(x)] > .9: continue
    r = 4 + rng.random() * 4
    tom = {'chuva': (52, 76, 70), 'ilha': (54, 92, 66)}.get(b, (46, 84, 40))
    sh = sombra[int(y), int(x)]
    c1 = tuple(int(v * min(1.2, .8 + sh * .35)) for v in tom)
    d.ellipse([x - r, y - r * 1.1, x + r, y + r * .7], fill=c1 + (235,))
    d.ellipse([x - r * .55, y - r * .95, x + r * .2, y - r * .2], fill=tuple(min(255, int(v * 1.55)) for v in tom) + (150,))
    d.line([x, y + r * .6, x, y + r * 1.3], fill=(40, 30, 22, 200), width=1)
# montanhas (desenho de tinta), espaçadas
pts_mt = rng.random((16000, 2)) * [W, H]
pts_mt = sorted(pts_mt, key=lambda p: p[1])
postos = []
for x, y in pts_mt:
    if not pode(x, y, 6): continue
    a = alt[int(y), int(x)]
    if a < .9: continue
    s = 9 + (a - .9) * 40 + rng.random() * 6
    if any((x - px) ** 2 + (y - py) ** 2 < (s * 1.5) ** 2 for px, py in postos[-60:]): continue
    postos.append((x, y))
    topo = (x + rng.uniform(-s * .25, s * .25), y - s * (1 + rng.random() * .4))
    neveT = a > 1.05
    esq, dir_ = (x - s * (1 + rng.random() * .3), y), (x + s * (.9 + rng.random() * .3), y)
    d.polygon([esq, topo, dir_], fill=(150, 136, 116, 225))
    d.polygon([topo, dir_, (topo[0] + s * .1, y)], fill=(96, 84, 74, 230))
    if neveT: d.polygon([topo, (topo[0] - s * .3, topo[1] + s * .36), (topo[0] - s * .05, topo[1] + s * .28), (topo[0] + s * .28, topo[1] + s * .34)], fill=(242, 240, 232, 240))
    d.line([esq, topo, dir_], fill=(48, 38, 32, 190), width=2)
    for k in range(2):
        t = .35 + k * .25
        d.line([(topo[0] + (esq[0] - topo[0]) * t, topo[1] + (y - topo[1]) * t), (topo[0] + (esq[0] - topo[0]) * t + s * .15, topo[1] + (y - topo[1]) * t + s * .25)], fill=(60, 48, 40, 110), width=1)
# dunas
for _ in range(2600):
    x, y = rng.random() * W, rng.random() * H
    if not pode(x, y) or bio_em(x, y) != 'deserto': continue
    w = 14 + rng.random() * 18
    d.arc([x - w, y - w * .35, x + w, y + w * .35], 200, 340, fill=(150, 112, 62, 170), width=2)
# campos de arroz (Som) e capim (Grama)
for _ in range(2200):
    x, y = rng.random() * W, rng.random() * H
    if not pode(x, y): continue
    b = bio_em(x, y)
    if b == 'arroz': d.rectangle([x, y, x + 9, y + 5], outline=(110, 120, 60, 150))
    elif b == 'campo' and rng.random() < .6: d.line([x, y, x + 2, y - 6], fill=(70, 100, 40, 170), width=1)

img = np.asarray(pil).astype(np.float32)
# ---------------- costa em tinta, ondas e papel ----------------
borda = terra ^ ndimage.binary_erosion(terra, iterations=2)
contorno2 = ndimage.binary_dilation(terra, iterations=9) ^ ndimage.binary_dilation(terra, iterations=7)
img[contorno2] = img[contorno2] * .82 + hx('#c9d6cf') * .18
img[borda] = hx('#2a211c')
# ondinhas no mar
pil = Image.fromarray(np.clip(img, 0, 255).astype(np.uint8)); d = ImageDraw.Draw(pil, 'RGBA')
for _ in range(1500):
    x, y = rng.random() * W, rng.random() * H
    xi, yi = int(x), int(y)
    if terra[yi, xi]: continue
    w = 10 + rng.random() * 10
    d.arc([x - w, y - 5, x, y + 5], 200, 340, fill=(220, 232, 228, 70), width=2)
    d.arc([x, y - 5, x + w, y + 5], 200, 340, fill=(220, 232, 228, 70), width=2)
img = np.asarray(pil).astype(np.float32)
# papel: grão + vinheta
grao = (ruido(6, 2, 11) - .5) * 18 + (rng.random((H, W)) - .5) * 10
img += grao[..., None]
yy, xx = np.mgrid[0:H, 0:W]
vin = 1 - .28 * (((xx - W / 2) / (W / 2)) ** 2 + ((yy - H / 2) / (H / 2)) ** 2) ** 1.4
img *= np.clip(vin, .45, 1)[..., None]
# tom quente de pergaminho
img = img * .9 + hx('#d8c39b')[None, None] * .1
out = Image.fromarray(np.clip(img, 0, 255).astype(np.uint8))
out.save(os.path.join(RAIZ, 'assets/mapa-mundo2.webp'), 'WEBP', quality=82, method=6)
out.resize((W // 4, H // 4)).save('/tmp/mapa-prev.png')

# ---------------- regiões pro site ----------------
def contorno_de(mask):
    from skimage import measure
    m = ndimage.binary_closing(mask, iterations=4)
    m = ndimage.binary_fill_holes(m)
    out = []
    for c in measure.find_contours(np.pad(m, 1).astype(float), .5):
        if len(c) < 60: continue
        c = measure.approximate_polygon(c, 3.5)
        out.append([[round((x - 1) / W * 100, 2), round((y - 1) / H * 100, 2)] for y, x in c])
    return out

regioes = []
for k, i in enumerate(ids):
    mask = dono == k
    regioes.append({'id': i, 'p': contorno_de(mask)})
json.dump(regioes, open('/tmp/regioes.json', 'w'))
print('ok', [ (r['id'], len(r['p']), sum(len(x) for x in r['p'])) for r in regioes])

# ---------------- dados do site ----------------
VILAS = {'fogo': (1150, 860), 'vento': (420, 1080), 'terra': (380, 360), 'raio': (1760, 330), 'agua': (2090, 740), 'chuva': (690, 700),
         'som': (1130, 330), 'cachoeira': (880, 360), 'grama': (940, 500), 'fontes': (1300, 430), 'rios': (760, 1000), 'ondas': (1560, 1300)}
for k, (x, y) in VILAS.items():
    q = dono[y, x]
    print('vila', k, 'cai em', ids[q] if q >= 0 else 'MAR')
porId = {r['id']: r['p'] for r in regioes}
js = 'const MUNDO_REG=' + json.dumps([{'id': i, 'v': [round(VILAS[i][0] / W * 100, 2), round(VILAS[i][1] / H * 100, 2)], 'p': porId[i]} for i in ids], separators=(',', ':')) + ';\n'
open(os.path.join(RAIZ, 'fonte/mapa-regioes.js'), 'w').write('/* gerado por ferramentas/mapa_mundo.py: não editar à mão */\n' + js)
print('regiões', len(js), 'bytes')
