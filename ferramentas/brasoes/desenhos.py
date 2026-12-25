# Os desenhos, um a um. Coordenadas em px da folha de origem.
rgb = lambda q: (q.im[..., 0], q.im[..., 1], q.im[..., 2])
F = 'folha de clãs (fundo branco)'
# ---- Ino-Shika-Chō: o selinho cobre o canto de baixo à direita
q = Q(FOLHA, (1, 4, 112, 116)); m = limpa(q.preto()); topo = m.copy(); topo[S // 2:] = 0
poe('akimichi', [('t', espelha(m, eixo(topo)))], F)
q = Q(FOLHA, (249, 5, 358, 115)); m = limpa(q.preto()); topo = m.copy(); topo[S // 2:] = 0
poe('yamanaka', [('t', espelha(m, eixo(topo)))], F)
q = Q(FOLHA, (126, 3, 238, 116)); m = limpa(q.preto())
z = lambda x, y: (122 + x / 5.03, y / 5.03)
cx, cy = z(300, 298); selo = q.disco(*z(451, 590), 152 / 5.03)
anel = q.disco(cx, cy, 276 / 5.03) & ~q.disco(cx, cy, 221 / 5.03); esq = q.ret(0, 0, z(328, 0)[0], 200)
m = np.where(selo, anel | (q.disco(cx, cy, 276 / 5.03) & esq), m)
poe('nara', [('t', furos(limpa(m)))], F); CONF['nara'] = (q.im, m)
# ---- Aburame: a marca d'água cobre a pata da frente à direita, então vale o lado esquerdo
q = Q(FOLHA, (376, 4, 474, 134), suave=.3); L = q.im.mean(2)
corpo = limpa((L < 60) & q.ret(400, 60, 447, 111), .002); ex = eixo(corpo)
todo = espelha(limpa((L < 205) & q.caixa, .0008), ex)
poe('aburame', [('#8f8a80', furos(todo, .0009)), ('t', espelha(limpa((L < 95) & q.caixa, .0006), ex))], F)
# ---- Uchiha
q = Q(FOLHA, (10, 187, 95, 300)); r, g, b = rgb(q); pr = limpa(q.preto(120)); ex = eixo(pr)
verm = cheia(limpa((r > 140) & (g < 110) & (b < 110) & q.caixa)); pr = espelha(pr, ex)
poe('uchiha', [('p', cheia(pr)), ('#d3121b', espelha(engorda(verm, .8), ex)), ('t', pr)], F)
# ---- Senju: traço de 1 px, engrossado de leve pra ler pequeno
q = Q(FOLHA, (111, 214, 230, 264)); m = limpa((q.im.mean(2) < 165) & q.caixa)
ex = eixo(m); m = espelha(m, ex)
poe('senju', [('t', engorda(m, .35))], F)
# ---- Uzumaki, do quadro I059 (maior e mais limpo)
q = Q(I['I059'], (284, 58, 466, 238)); r, g, b = rgb(q); m = limpa((r > 120) & q.caixa)
poe('uzumaki', [('t', engorda(engorda(m, 5), -2.8) | m), ('#cf4152', m)], 'I059')
# ---- Hyūga: montado por medida; a folha mostra 7 trigramas inteiros e meio do oitavo
k = 5.02; q = Q(FOLHA, (347, 176, 461, 285)); z = lambda x, y: (345 + x / k, 175 + y / k); C = (294, 290)
fora = q.disco(*z(*C), 204 / k); dentro = q.disco(*z(*C), 198 / k); dir_ = q.ret(z(294, 0)[0], 0, 999, 999)
br = dentro & ((dir_ | q.disco(*z(293, 191), 99 / k)) & ~q.disco(*z(294, 389), 104 / k))
br = (br & ~q.disco(*z(292, 192), 27 / k)) | q.disco(*z(295, 391), 24 / k)
tri = np.zeros((S, S), bool)
for i, t in enumerate(['101', '001', '110', '111', '010', '000', '100', '011']):   # de cima, sentido horário; de fora pra dentro
    a = np.deg2rad(45 * i - 90); n = np.array([np.cos(a), np.sin(a)]); v = np.array([-n[1], n[0]])
    for c, d in zip(t, (272, 250, 228)):
        for s0, s1 in ([(-76, 76)] if c == '1' else [(-76, -20), (20, 76)]):
            tri |= q.traco([z(*(np.array(C) + n * d + v * s0)), z(*(np.array(C) + n * d + v * s1))], 10 / k)
poe('hyuuga', [('t', fora | tri), ('p', br)], F); CONF['hyuuga'] = (q.im, (fora | tri) & ~br)
# ---- Inuzuka
q = Q(FOLHA, (6, 363, 110, 436)); r, g, b = rgb(q); m = limpa((g < 120) & q.caixa); m = espelha(m, eixo(m))
poe('inuzuka', [('t', engorda(m, .5)), ('#c4141a', engorda(m, -1.1))], F)
# ---- Sarutobi: cheio como na folha verde, com as linhas da folha branca
q = Q(FOLHA, (132, 345, 235, 451)); L = q.im.mean(2).astype(np.float32)
ln = limpa((L < cv2.GaussianBlur(L, (0, 0), 3 * q.k) - 38) & (L < 170) & q.caixa, .001); _, reg = cv2.connectedComponents((~ln).astype(np.uint8), connectivity=4)
vao = np.zeros((S, S), bool)
for xy in ((181.5, 376), (161, 409), (198.7, 409)): a, b = q.p(*xy); vao |= reg == reg[int(b), int(a)]
poe('sarutobi', [('t', cheia(ln)), ('p', (engorda(ln, .3) & engorda(cheia(ln), -1.8)) | vao)], F + ' e folha verde')
# ---- Kaguya: dois pontos
q = Q(FOLHA, (180, 498, 260, 578)); pts = [(191.3, 538), (248.3, 538)]
poe('kaguya', [('t', q.disco(*pts[0], 9.9) | q.disco(*pts[1], 9.9)), ('#d2473d', q.disco(*pts[0], 8.1) | q.disco(*pts[1], 8.1))], F)
# ---- Yuki: o rótulo encosta embaixo à esquerda; vale o lado direito
q = Q(FOLHA, (368, 497, 460, 590)); m = limpa(q.preto(120), .002); topo = m.copy(); topo[S // 2:] = 0
poe('yuki', [('t', espelha(m, eixo(topo), 'd'))], F)
# ---- Chinoike: vermelho sobre o preto do original
q = Q(I['I027'], (36, 42, 692, 700), suave=.5); m = limpa((q.im[..., 0] > 52) & q.caixa, .00008)
CONF['chinoike'] = (q.im, m)
poe('chinoike', [('t', cheia(m)), ('#a3171c', m)], 'I027')
# ---- Hoshigaki
q = Q(I['I032'], (246, 136, 698, 590), suave=.8); m = limpa((q.im.max(2) < 110) & q.caixa, .002)
poe('hoshigaki', [('t', m)], 'I032')
# ---- Namikaze
q = Q(I['I059'], (26, 14, 212, 330), suave=.5); q.caixa &= ~q.ret(140, 0, 300, 60); r, g, b = rgb(q)
vm = limpa((r > 170) & (g < 110) & (b < 110) & q.caixa); pr = limpa(q.preto(70), .0002)
vd = q.disco(117.3, 171, 78.5)
CONF['namikaze'] = (q.im, vd | pr | vm)
poe('namikaze', [('#0a7d38', vd), ('t', engorda(pr, .5)), ('#e8201c', vm)], 'I059')
# ---- Haruno: só o círculo, sobre o pano vinho do original
q = Q(I['I070'], (106, 300, 484, 688)); cx, cy = 295, 492
r, g, b = rgb(q); m = limpa((g > 145) & q.ret(100, 300, 490, 670)); ys, xs = np.where(m)
cc = ((xs.min() + xs.max()) / 2, (ys.min() + ys.max()) / 2); R1 = (xs.max() - xs.min()) / 2; lin = m[int(cc[1])]; R0 = R1 - np.where(~lin[xs.min():])[0][0]
yy, xx = np.mgrid[:S, :S]; d = np.hypot(xx - S / 2, yy - S / 2); f = S * .39 / R1
poe('haruno', [('#6a2033', d <= S * .46), ('#ffffff', (d <= R1 * f) & (d >= R0 * f))], 'I070')
# ---- Kazekage
q = Q(I['I003'], (30, 29, 444, 443)); r, g, b = rgb(q); cl = cheia(limpa((r > 200) & (g > 180) & q.caixa) )
yy, xx = np.mgrid[:S, :S]; c0 = q.p(237, 236); d = np.hypot(xx - c0[0], yy - c0[1]) / q.k
poe('kazekage', [('t', d <= 210), ('#ffffff', d <= 204), ('#ecd39b', (d <= 171) & (xx < c0[0])), ('#6b2139', (d <= 171) & (xx >= c0[0]))], 'I003')

# ==== VILAS, do quadro I115 (3x nas medidas z3). Só tinta: a cor vem do lugar onde aparece
V3 = lambda x, y: (x / 3, 310 + y / 3)
def vila(id, cx, m=None, corte=.45, simetrico=False):
    """sem m, traça a tinta pelo contraste com o fundo da casinha; com m, monta por medida"""
    q = Q(I['I115'], (*V3(*cx[:2]), *V3(*cx[2:])), margem=.06, suave=.3)
    if m: mk = m(q); CONF['v-' + id] = (q.im, mk)
    else:
        bg = np.median(q.im[q.caixa], 0); t = q.im[q.caixa]; pr = t[t.sum(1) <= np.percentile(t.sum(1), 3)].mean(0); eixo_ = pr - bg
        mk = limpa(((q.im - bg) @ eixo_ / (eixo_ @ eixo_) > corte) & q.caixa, .001)
    if simetrico: mk = espelha(mk, eixo(mk))
    poe('v-' + id, [('t', mk)], 'I115')
T = lambda *L: lambda q: np.logical_or.reduce([q.traco([V3(*p) for p in P], w / 3, *r) for P, w, *r in L])
losango = lambda q: np.logical_or.reduce([q.poli([V3(x, y - 16), V3(x + 16, y), V3(x, y + 16), V3(x - 16, y)]) for x, y in ((1360, 328), (1309, 377), (1258, 424), (1360, 424))])
def folha(q):
    """Konoha: a linha do meio lida no traçado da folha, repassada com espessura constante"""
    U = lambda P: [((x - 484) / 480 * S / q.k - q.ox / q.k + q.x0, (y - 480) / 480 * S / q.k - q.oy / q.k + q.y0) for x, y in P]; w = 27 / 480 * S / q.k
    esp = curva(U([(663, 783), (653, 745), (668, 702), (720, 684), (770, 705), (795, 760), (770, 835), (710, 866), (640, 860), (597, 825), (573, 745), (592, 668), (645, 621), (705, 611), (757, 622), (815, 655)]))
    return q.traco(esp, w, ponta='bola') | q.traco(U([(815, 655), (902, 575)]), w, ponta='bola') | q.traco(U([(576, 700), (527, 868), (690, 868)]), w * .92, ponta='bola')
vila('konoha', (38, 32, 202, 164), folha); vila('suna', (360, 22, 464, 168), simetrico=True); vila('oto', (658, 22, 760, 168)); vila('kumo', (900, 38, 1132, 146)); vila('kemuri', (1262, 10, 1366, 154))
vila('taki', (58, 316, 170, 450), T(([(98, 320), (98, 396), (69, 385), (98, 446)], 6), ([(130, 320), (130, 396), (159, 385), (130, 446)], 6)))
vila('yu', (338, 312, 482, 446)); vila('ame', (658, 310, 764, 450), T(*[([(x, 316), (x, 445)], 8.5) for x in (670, 697, 724, 751)]))
vila('kiri', (942, 314, 1070, 460)); vila('yuki', (1240, 310, 1378, 442), losango)
vila('takumi', (34, 620, 192, 750), T(([(44, 630), (182, 630), (182, 738), (44, 738)], 11, True), ([(44, 686), (182, 686)], 10), ([(112, 686), (112, 738)], 10), ([(46, 682), (180, 638)], 9)))
vila('iwa', (306, 608, 522, 742)); vila('kusa', (614, 608, 780, 750)); vila('getsu', (950, 606, 1060, 748))
vila('hoshi', (1224, 606, 1378, 752), T(([(1300, 615), (1318, 659), (1373, 661), (1331, 692), (1345, 747), (1300, 716), (1255, 747), (1269, 692), (1227, 661), (1282, 659)], 6, True)))
