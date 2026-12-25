"""Monta o site a partir dos arquivos desta pasta.
Uso (dentro de fonte/):  npm install  &&  python3 build.py
Gera ../index.html (leve) e ../assets/app/ (código e estilo), ../mesa-livre.html e ../palco.html."""
import os, re, subprocess
d = os.path.dirname(os.path.abspath(__file__)) + '/'
raiz = os.path.dirname(os.path.dirname(d + 'x')) + '/'
raiz = os.path.abspath(d + '..') + '/'
rd = lambda f: open(d + f, encoding='utf-8').read()
wr = lambda p, t: open(p, 'w', encoding='utf-8').write(t)

# cada lote de jutsu novo (jutsus-novos-a.js, -b.js...) entra sozinho, em ordem
LOTES = sorted(f for f in os.listdir(d) if re.fullmatch(r'jutsus-novos-\w+\.js', f))
app = rd('app.js').rstrip()
assert app.endswith('}')
CSS_V6 = ''.join('\n' + rd(f) for f in ['visual-v6.css','arvore-v6.css','ficha-v6.css','menus-v6.css','revisao-v6.css','arena-v7.css','cronica-v7.css','mundo-v7.css','ficha-v8.css','kit-v8.css','quadro-v8.css','conta-v8.css','loja-v9.css', 'loja-dia.css','arena-v9.css', 'saga-v1.css', 'npcs.css', 'brasoes.css', 'marcas.css','menu-cena.css', 'npc-rapida.css', 'jornal-v2.css', 'aparencia.css', 'maestria.css', 'layouts.css', 'equip-escolha.css'])
js = (rd('data.js') + '\n' + rd('elementos-dados.js') + '\n' + ''.join(rd(f) + '\n' for f in ['jutsus-novos.js'] + LOTES) + rd('bijuu-dados.js') + '\n' + rd('clas-regras.js') + '\n' + rd('criacao-regras.js') + '\n' + rd('loja-regras.js') + '\n' + rd('loja-catalogo.js') + '\n' + rd('loja-estoque.js') + '\n' + rd('loja-artes.js') + '\n' + rd('equip-modelos.js') + '\n' + rd('linhagem-regras.js') + '\n' + rd('conta-combate.js') + '\n' + rd('queda.js') + '\n' + rd('movimento.js') + '\n' + rd('balanco-dados.js') + '\n' + rd('balanco-classes-dados.js') + '\n' + rd('controle-ck.js') + '\n' + rd('maestria.js') + '\n' + rd('taticas.js') + '\n' + rd('arena-limpa.js') + '\n' + rd('marcas.js') + '\n' + rd('retratos-dados.js') + '\n' + rd('aparencia-regras.js') + '\n' + rd('motor.js') + '\n' + rd('sino-regras.js') + '\n' + rd('jornal-regras.js') + '\n' + rd('saga-chaves.js') + '\n' + rd('saga-regras.js') + '\n' + rd('mesa.js') + '\n' + app[:-1] + '\n'
      + ''.join(rd(f) + '\n' for f in ['arena-merge.js','extra.js', 'extra2.js', 'extra3.js', 'extra4.js', 'extra5.js', 'extra6.js', 'lore-texto.js', 'lore-offline.js', 'lore.js', 'lore-cofre.js', 'lore-campanha.js', 'lore-arquivos.js', 'painel-mestre.js', 'calc.js', 'praticidade.js', 'mesa-feed.js', 'painel-combate.js', 'requisitos.js', 'bijuu-ui.js', 'linhagem-ui.js', 'ficha-pessoal.js', 'treino.js', 'mestre-plus.js', 'arena-fx.js', 'cenarios.js', 'missoes-arco.js', 'vila-rep.js', 'design.js', 'telas.js', 'arena-fim.js', 'ficha-mais.js', 'acabamento.js', 'imagens.js', 'menu-v5.js', 'sons-elem.js', 'mesa-extra.js', 'dados-mesa.js', 'camadas.js', 'arco-guia.js', 'anima.js', 'balanco-gancho.js', 'zine.js', 'queda-ui.js', 'mapa-regioes.js', 'vilas-dados.js', 'mapa-v2.js', 'jornal.js', 'loja.js', 'loja-boneco.js', 'loja-cena.js', 'loja-fundos.js', 'loja-balcao.js', 'menu-v4.js', 'conta.js', 'banco-npcs.js', 'banco-npcs2.js', 'banco-canon2.js', 'banco-originais.js', 'npc-historias.js', 'banco.js', 'npc-criador.js', 'npcs-fichas.js', 'batalha.js', 'rede-logica.js', 'rede.js', 'rede-sites.js', 'visual-v6.js', 'arvore-v6.js', 'ficha-v6.js', 'menus-v6.js', 'revisao-v6.js', 'elementos.js', 'menu-cena.js', 'layouts.js', 'arena-v7.js', 'npcs-tela.js', 'cronica-v7.js', 'mundo-v7.js', 'classes-v7.js', 'imagens-nuvem.js', 'kit-ficha.js', 'conta-ficha.js', 'relacoes.js', 'arena-hub.js', 'sino.js', 'saga.js', 'brasoes-dados.js', 'brasoes.js', 'marcas-ui.js', 'npc-rapida.js', 'aparencia.js', 'maestria-ui.js', 'equip-escolha.js']) + '\n}')
wr(d + '_dev.html', rd('shell.html').replace('/*CSS*/', rd('style.css') + CSS_V6).replace('/*CARGA*/', rd('carga.js')).replace('/*JS*/', js))
escala=rd('style.css').split('/* Escala compartilhada')[1].split('*/',1)[1].split('/* Fim da escala compartilhada')[0]
wr(raiz + 'mesa-livre.html', rd('mesa-livre.src.html').replace('</style>', escala+'</style>',1).replace('/*MESA*/', rd('arena-limpa.js') + '\n' + rd('mesa.js')))
wr(raiz + 'palco.html', rd('palco.src.html').replace('</style>', escala+'</style>',1).replace('/*MESA*/', rd('arena-limpa.js') + '\n' + rd('mesa.js')))
wr(raiz + 'netlify/lib/movimento.mjs', '/* gerado pelo build a partir de fonte/movimento.js */\n' + rd('movimento.js') + '\nexport { movLivre, movCusto, movCobra };\n')
wr(raiz + 'netlify/lib/arena-limpa.mjs', '/* gerado pelo build a partir de fonte/arena-limpa.js */\n' + rd('arena-limpa.js') + '\nexport { limpaArena, limpaMesa, estigmaPublico };\n')
wr(raiz + 'netlify/lib/queda.mjs', rd('queda.js') + '\nexport { rolaQueda };\n')
wr(raiz + 'netlify/lib/rede-logica.mjs', '/* gerado pelo build a partir de fonte/rede-logica.js */\n' + rd('rede-logica.js') + '\nexport { aplicaRede, redePublica, redeVazia };\n')
subprocess.run(['node', d + 'catalogo-inicial.mjs'], check=True)
subprocess.run(['node', d + 'minificar.mjs'], check=True)
