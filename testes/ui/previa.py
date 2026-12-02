from pathlib import Path
import shutil
import subprocess, tempfile, functools, os
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
raiz=Path(__file__).resolve().parents[2]
temporario=tempfile.TemporaryDirectory()
destino=Path(temporario.name)
p=destino/'fonte'
s=raiz/'fonte'
p.mkdir()
(p/'node_modules').symlink_to(s/'node_modules',target_is_directory=True)
(destino/'netlify/lib').mkdir(parents=True)
(destino/'assets').symlink_to(raiz/'assets',target_is_directory=True)
demo=Path(__file__).with_name('treino.js').read_text()
css = '''{display:flex;align-items:center;flex-wrap:wrap;gap:.45rem;margin-block:.45rem .3rem;padding:.4rem .65rem;border:1px solid var(--line);border-radius:.6rem;background:var(--ink2);color:var(--mut)}
.demoArena span{margin-right:auto;font-size:.92rem}
.demoArena .bt{min-height:37px;padding:.2rem .65rem}
@media(max-width:600px){.demoArena span{flex-basis:100%}.demoArena .bt{min-height:44px}}
'''
for src in s.iterdir():
    if src.is_file() and src.name != '_dev.html' and src.suffix in ('.js','.mjs','.py','.html','.css'):
        shutil.copyfile(src,p/src.name)

dest=p/'app.js'
a=dest.read_text()
dest.write_text(a.replace('{\n','{\nwindow.__loreDemo=true;\n',1))
dest=p/'extra3.js'
a=dest.read_text()
ini=a.index('async function nuvemLiga(){')
fim=a.index('\nnuvemLiga();',ini)
dest.write_text(a[:ini]+'async function nuvemLiga(){}\n'+a[fim:])
dest=p/'shell.html'
a=dest.read_text().replace('<title>KON//FUSÃO</title>', '<title>KON//FUSÃO · Treino na Ponte</title>')
chave='  <div class="arenaArea" id="arenaPrincipal"'
assert a.count(chave)==1
a=a.replace(chave,'''
  <div class="wrap wide demoArena" aria-label="Controles da demonstração">
    <span>Luta de demonstração · Ryuu Hyūga · nível 36</span>
    <button class="bt" id="demoFicha" type="button">Ficha de teste</button>
    <details class="grupoAcoes"><summary class="bt">Opções da prévia</summary><div class="grupoAcoesLista">
      <button class="bt" id="demoPapel" type="button">Testar como jogador</button>
      <button class="bt" id="demoReinicia" type="button">Recomeçar demonstração</button>
      <button class="bt" id="demoAbreLore" type="button">Testar Lore</button>
      <a class="bt" href="/kon-fusao-completo.zip" download>Baixar Kon Fusão completo</a>
      <a class="bt" href="/relatorio-de-testes.md">Relatório de testes</a>
    </div></details>
  </div>
'''+chave)
a=a.replace('<div class="acoes" id="fAcoes"><button', '<div class="acoes" id="fAcoes"><button class="bt" type="button" data-ir="arena">Voltar ao treino</button><button',1)
dest.write_text(a)
dest=p/'style.css'
dest.write_text(dest.read_text()+'\n.demoArena'+css)

demo=demo.replace("texto: 'Uma ponte estreita entre o rio e a mata. A equipe veio testar sua formação.', tags: ['treino'], imagens: []",
"texto: '## A travessia\\nUma ponte estreita entre o rio e a mata. A equipe encontrou o [[Batedor da ponte]] do outro lado.', regiao:'Konoha', tags: ['treino'], imagens: []")
demo=demo.replace("texto: 'A Sentinela deixou marcas para atrair a equipe ao ponto mais estreito da ponte.', tags: ['segredo'], imagens: []",
"texto: 'Um rumor sobre marcas apareceu em [[Ponte na Névoa]].', segredo: 'A Sentinela marcou a terceira pilastra para atrair a equipe.', tags: ['segredo'], imagens: []")
demo=demo.replace("texto: 'A equipe viu o batedor ao cruzar a ponte pela primeira vez.', tags: ['inimigo'], imagens: []",
"texto: 'A equipe viu o batedor ao cruzar a [[Ponte na Névoa]].', regiao:'Konoha', data:'2026-11-29', reveladoEm:'2026-11-29T20:00:00.000Z', tags: ['inimigo'], imagens: []")
a=demo.index("  pedeLore = async (caminho")
z=demo.index("    const indice = paginas.findIndex",a)
demo=demo[:a]+'''  const historicoDemo = new Map();
  pedeLore = async (caminho, metodo = 'GET', corpo) => {
    const mestre = ehMestre();
    if (metodo === 'GET') {
      if (caminho.startsWith('?historico=')) {
        if (!mestre) throw new Error('Histórico reservado ao mestre.');
        return { versoes: structuredClone(historicoDemo.get(caminho.slice(11)) || []) };
      }
      const lista = mestre ? paginas : paginas.filter((p) => p.visibilidade !== 'mestre')
        .map(({ versao, segredo, operacao, ...p }) => p);
      return { mestre, paginas: structuredClone(lista) };
    }
    if (!mestre) throw new Error('Somente o mestre pode editar o Lore.');
    if (caminho === '/importar') {
      let importadas=0;
      for(const p of corpo.paginas){
        if(paginas.some((x)=>nomeLore(x.nome)===nomeLore(p.nome)))continue;
        paginas.push({...p,id:uuidLore(),versao:1,em:new Date().toISOString()});
        importadas++;
      }
      return {importadas,ignoradas:corpo.paginas.length-importadas};
    }
'''+demo[z:]
demo=demo.replace("      paginas.splice(indice, 1);", "      historicoDemo.delete(paginas[indice].id);\n      paginas.splice(indice, 1);")
demo=demo.replace("versao: (paginas[indice]?.versao ?? 0) + 1 };", """versao: (paginas[indice]?.versao ?? 0) + 1, em: new Date().toISOString() };
    if(pagina.visibilidade==='revelado') pagina.reveladoEm=paginas[indice]?.reveladoEm||pagina.em;""")
demo=demo.replace("    else paginas[indice] = pagina;", """    else {
      const antes=paginas[indice];
      historicoDemo.set(antes.id, [antes,...(historicoDemo.get(antes.id)||[])].slice(0,8));
      paginas[indice] = pagina;
    }""")
demo=demo.replace("    AR.comb = [aliado, inimigo, apoio];", """    const escolta = npc('Escolta de Konoha', 24, 'shi', 'a', false);
    escolta.vida = Math.round(escolta.st.vidaMax * .64);
    escolta.ck = Math.round(escolta.st.ckMax * .55);
    AR.comb = [aliado, inimigo, apoio, escolta];""")
demo=demo.replace("    AR.mesa.pos[apoio.id] = { x: 20*c, y: 12*c };", "    AR.mesa.pos[apoio.id] = { x: 20*c, y: 12*c };\n    AR.mesa.pos[escolta.id] = { x: 10*c, y: 14*c };")
demo=demo.replace("function semeiaArena() {", "function semeiaArena(recomecar=false) {")
demo=demo.replace("    const ficha = { ...fichaTeste()", "    const existente = recomecar ? null : fichas.find(f => f.id === fichaId);\n    const ficha = existente || { ...fichaTeste()")
demo=demo.replace("    semeiaArena();\n    rArena();\n    toast", "    semeiaArena(true);\n    rArena();\n    toast")
demo=demo.replace("  $('#demoAbreLore').onclick", "  $('#demoFicha').onclick = abreFichaTeste;\n  $('#demoAbreLore').onclick")
demo=demo.replace("    semeiaArena(true);\n    rArena();\n    toast", "    semeiaArena(true);\n    estadoCombate.alvo = arAcao.alvos[0];\n    estadoCombate.receptor = arAcao.autor;\n    estadoCombate.autor = arAcao.autor;\n    estadoCombate.acao = 'soco';\n    estadoCombate.dados = {};\n    estadoCombate.ultimo = '';\n    $('#arAvancado').open = false;\n    rArena();\n    toast")
demo=demo.replace("  ir('arena', true);", "  ir(['#arena','#mesa','#mapa','#novo'].includes(location.hash) ? location.hash.slice(1) : 'titulo', true);")
if os.environ.get('KON_TESTE_TURNOS'):
    demo += '''
window.testeTurnos = {
      ordem:()=>({ids:[...AR.ordem],vez:AR.vez,rodada:AR.rodada}),
      derruba:()=>{const c=AR.comb.find(c=>c.id!==MOTOR.daVez(AR)?.id&&AR.ordem.includes(c.id));c.caido=true;c.vida=0;rArena();return c.id},
      calmo:()=>{cfg.zineCalmo=true;aplicaMovimento()},
    };
'''
dest=p/'calc.js'
dest.write_text(dest.read_text()+'\n'+demo.replace('crypto.randomUUID()', 'uuidLore()'))

subprocess.run(['python3',str(p/'build.py')],check=True)
porta=int(os.environ.get('PORTA_PREVIA',4319))
servidor=ThreadingHTTPServer(('127.0.0.1',porta),functools.partial(SimpleHTTPRequestHandler,directory=str(destino)))
print(f'Treino na Ponte em http://127.0.0.1:{porta}',flush=True)
try:
    servidor.serve_forever()
finally:
    servidor.server_close()
    temporario.cleanup()
