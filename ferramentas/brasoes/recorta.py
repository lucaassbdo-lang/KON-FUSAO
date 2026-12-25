"""Recorta os brasões de clã e os símbolos de vila das folhas originais e vetoriza.
Uso: python3 -I recorta.py PASTA_RAR PASTA_UPLOADS ../../fonte/brasoes-dados.js [conferencia.png]
Cada símbolo vira camadas [cor, máscara] num quadro de 1600 px (caixa de 100 unidades) e passa pelo potrace.
As folhas ficam fora do repositório; aqui só entra o traçado."""
import sys, json, glob, os
import numpy as np, cv2, potrace
from PIL import Image
RAR, UP, OUT = sys.argv[1:4]
PROVA = sys.argv[4] if len(sys.argv) > 4 else ''
S = 1600                      # lado do quadro de trabalho
PRETO, PAPEL = 't', 'p'       # tinta e papel: o CSS decide a cor
def abre(pad):
    return np.array(Image.open(glob.glob(pad)[0]).convert('RGB'))
FOLHA = abre(UP + '/ea44321a*'); FOLHA2 = abre(UP + '/9bbcb558*')
I = {k: abre(f'{RAR}/{v}*') for k, v in dict(I003='0787af25', I027='518a1b09', I032='65b9f313', I059='9c75e943', I070='aeffd733', I115='image-1798036070628').items()}

class Q:
    """quadro: recorte x0,y0,x1,y1 da folha levado pro quadro S x S, centrado e na mesma proporção"""
    def __init__(s, img, cx, margem=.05, suave=.35):
        x0, y0, x1, y1 = cx; s.x0, s.y0 = x0, y0
        L = max(x1 - x0, y1 - y0); s.k = S * (1 - 2 * margem) / L
        s.ox = (S - (x1 - x0) * s.k) / 2; s.oy = (S - (y1 - y0) * s.k) / 2
        M = np.float32([[s.k, 0, s.ox - (x0 - .5) * s.k - .5], [0, s.k, s.oy - (y0 - .5) * s.k - .5]])
        s.im = cv2.warpAffine(img, M, (S, S), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_CONSTANT, borderValue=(255, 255, 255))
        s.im = cv2.GaussianBlur(s.im, (0, 0), max(.5, suave * s.k)).astype(np.int32)
        s.caixa = s.ret(x0, y0, x1, y1)
    def p(s, x, y): return ((x - s.x0) * s.k + s.ox, (y - s.y0) * s.k + s.oy)
    def ret(s, x0, y0, x1, y1):
        m = np.zeros((S, S), bool); a = s.p(x0, y0); b = s.p(x1, y1)
        m[max(0, round(a[1])):round(b[1]), max(0, round(a[0])):round(b[0])] = 1; return m
    def disco(s, x, y, r):
        yy, xx = np.mgrid[:S, :S]; a, b = s.p(x, y); return (xx - a) ** 2 + (yy - b) ** 2 <= (r * s.k) ** 2
    def poli(s, P):
        m = np.zeros((S, S), np.uint8); cv2.fillPoly(m, [np.int32([s.p(*q) for q in P])], 1); return m > 0
    def traco(s, P, w, fecha=False, ponta='bico'):
        """linha de largura w (px da folha). ponta: 'bico' reta, 'bola' redonda"""
        P = np.float64([s.p(*q) for q in P]); w = w * s.k; m = np.zeros((S, S), np.uint8)
        n = len(P)
        for i in range(n if fecha else n - 1):
            a, b = P[i], P[(i + 1) % n]; d = (b - a) / max(1e-6, np.hypot(*(b - a))); nn = np.array([-d[1], d[0]]) * w / 2
            cv2.fillPoly(m, [np.int32(np.round([a + nn, b + nn, b - nn, a - nn]))], 1)
        for i in range(n):
            if ponta == 'bola' or fecha or 0 < i < n - 1: cv2.circle(m, tuple(int(round(v)) for v in P[i]), int(round(w / 2)), 1, -1)
        return m > 0
    def preto(s, t=110): return (s.im.max(2) < t) & s.caixa

def curva(P, n=24):
    """Catmull-Rom pelos pontos"""
    P = np.float64(P); E = np.vstack([2 * P[0] - P[1], P, 2 * P[-1] - P[-2]]); o = []
    for i in range(1, len(E) - 2):
        a, b, c, d = E[i - 1:i + 3]
        for t in np.linspace(0, 1, n, endpoint=False): o.append(.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))
    return o + [P[-1]]
def cheia(m):
    """tapa os furos"""
    c, _ = cv2.findContours(m.astype(np.uint8), cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE); o = np.zeros((S, S), np.uint8); cv2.drawContours(o, c, -1, 1, -1); return o > 0
def engorda(m, u):
    r = int(round(abs(u) * S / 100)); e = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * r + 1, 2 * r + 1)); f = cv2.dilate if u > 0 else cv2.erode
    return f(m.astype(np.uint8), e) > 0
def limpa(m, area=.0004):
    n, l, st, _ = cv2.connectedComponentsWithStats(m.astype(np.uint8)); o = np.zeros_like(m)
    for i in range(1, n):
        if st[i, 4] > area * S * S: o |= l == i
    return o
def furos(m, area=.0004): return ~limpa(~m, area)
def espelha(m, ex, lado='e'):
    """copia o lado bom (e=esquerdo, d=direito) pro outro em volta do eixo x=ex (px do quadro)"""
    o = m.copy(); xs = np.arange(S); r = np.round(2 * ex - xs).astype(int); troca = xs > ex if lado == 'e' else xs < ex
    ok = troca & (r >= 0) & (r < S); o[:, ok] = m[:, r[ok]]; return o
def eixo(m):
    x = np.where(m.any(0))[0]; return (x[0] + x[-1]) / 2

SAI, FONTE, CONF = {}, {}, {}   # CONF: os montados por medida, pra conferir por cima da folha
def poe(id, camadas, fonte, **_):
    """camadas: [(cor, máscara)...], de baixo pra cima. O contorno claro é traçado no navegador em volta da silhueta"""
    SAI[id] = list(camadas); FONTE[id] = fonte

exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'desenhos.py'), encoding='utf-8').read())

SINAL = 1
TR = 640   # lado em que o potrace trabalha: menor que o quadro, pra sair curva limpa e pouco nó
def d_de(m):
    m = cv2.resize(cv2.GaussianBlur(m.astype(np.float32), (0, 0), 6), (TR, TR), interpolation=cv2.INTER_AREA) > .5
    # caixa de 1000, passos relativos e inteiros: metade do peso
    f = 600 / TR; fora, furo = '', ''; X = lambda p: (round(p.x * f), round(p.y * f))
    def anda(a, *P): return ''.join(('' if i == 0 or v < 0 else ' ') + str(v) for i, v in enumerate(v for p in P for v in (p[0] - a[0], p[1] - a[1])))
    for c in potrace.Bitmap(~m).trace(turdsize=6, alphamax=1.2, opttolerance=1.3):
        a = X(c.start_point); o = f'M{a[0]} {a[1]}'; ult = ''; V = [a]
        for s in c.segments:
            z = X(s.end_point)
            if s.is_corner: e = X(s.c); t = 'l'; n = anda(a, e) + (lambda r: r if r[0] == '-' else ' ' + r)(anda(e, z))
            else: t = 'c'; n = anda(a, X(s.c1), X(s.c2), z)
            o += (t if t != ult else '' if n[0] == '-' else ' ') + n; ult = t; a = z; V.append(z)
        A = sum(p[0] * r[1] - r[0] * p[1] for p, r in zip(V, V[1:] + V[:1]))
        if A * SINAL > 0: fora += o + 'z'
        else: furo += o + 'z'
    return fora + ('|' + furo if furo else '')   # depois da barra vêm os furos: a silhueta usa só o que vem antes
R = {k: [[c, d_de(m)] for c, m in v] for k, v in SAI.items()}
if PROVA:   # contorno do desenho por cima da folha ampliada
    T = []
    for k, (im, m) in CONF.items():
        im = np.clip(im, 0, 255).astype(np.uint8).copy(); c, _ = cv2.findContours(m.astype(np.uint8), cv2.RETR_LIST, cv2.CHAIN_APPROX_NONE)
        cv2.drawContours(im, c, -1, (255, 0, 200), 9); cv2.putText(im, k, (20, 1580), 0, 3, (0, 0, 0), 8); T.append(cv2.resize(im, (400, 400), interpolation=cv2.INTER_AREA))
    while len(T) % 5: T.append(np.full((400, 400, 3), 255, np.uint8))
    Image.fromarray(np.vstack([np.hstack(T[i:i + 5]) for i in range(0, len(T), 5)])).save(PROVA)
js = lambda v: json.dumps(v, ensure_ascii=False, separators=(',', ':'))
open(OUT, 'w', encoding='utf-8').write('/* gerado por ferramentas/brasoes/recorta.py a partir das folhas do Lucas: não mexer na mão.\n   Cada símbolo é uma pilha de [cor, traço]; t = tinta, p = papel; depois da barra vêm os furos. Caixa de 600. */\nconst BRASOES={\n'
    + ',\n'.join(f'"{k}":{js(v)}' for k, v in R.items()) + '\n};\n')
print(len(R), 'símbolos', sum(len(d) for v in R.values() for _, d in v), 'bytes')
