import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { Script, runInNewContext } from 'node:vm';

const ler = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8');
const js = (...nomes) => nomes.map(n => ler('fonte/' + n + '.js')).join('\n');
const { MOTOR, JT, jtLiberado, INI, JT_RETIRADOS, nomeJutsu, CLAS, TECNICAS_COM_MARCO } = runInNewContext(
  js('data', 'criacao-regras', 'motor') + '\n;({MOTOR, JT, jtLiberado, INI, JT_RETIRADOS, nomeJutsu, CLAS, TECNICAS_COM_MARCO})'
);
const { trilhasLinhagem, nosLinhagem } = runInNewContext(js('linhagem-regras') + '\n;({trilhasLinhagem, nosLinhagem})', { afinidadesEscritas: () => [], chaveElemento: x => x, nomeJutsu: x => x });
let total = 0;
function caso(nome, testar) {
  testar();
  total++;
  console.log('OK ' + nome);
}
const st = (op = {}) => ({ vidaMax: 2000, ckMax: 2000, acoes: 8,
  soco: 1000, arma: 1000, jut: 1000, gen: 500, cura: 250, res: 0, cha: 0, nin: 100, ...op });
function luta() {
  const A = MOTOR.novaArena('Teste');
  const ninja = (id, lado) => MOTOR.lutador({ id, nome: id, lado, st: st() });
  const autor = ninja('Ryuu', 'a'), aliado = ninja('Escolta', 'a'), inimigo = ninja('Sentinela', 'i');
  A.comb = [autor, aliado, inimigo];
  MOTOR.iniciar(A);
  const usar = (nomeTec, alvo = aliado, rank = 'C') =>
    MOTOR.agir(A, { tipo: 'apoio', nomeTec, rank, autor: autor.id, alvos: [alvo.id] });
  return { A, autor, aliado, inimigo, usar };
}
const transferencia = 'Transferência de Chakra';
const manto = 'Suijinheki';
const guarda = 'Doryūheki';
const cura = 'Saikan Chūshutsu';
const golpe = (autor, alvo) => ({ autor: autor.id, alvos: [alvo.id], tipo: 'soco', dAtk: 10 });
const resumo = o => JSON.parse(JSON.stringify(o));

caso('Catálogo do anime tem 177 nomes únicos e todos os iniciais existem', () => {
  const nomes = new Set(JT.map(j => j[1]));
  assert.equal(nomes.size, 177);
  assert.equal(JT.length, nomes.size);
  for (const n of Object.values(INI).flat()) assert(nomes.has(n), n);
  for (const n of ['Raijū Tsuiga','Reppūshō','Mizurappa','Jūho Sōshiken','Hakke Kūshō']) assert(nomes.has(n), n);
  for (const n of JT_RETIRADOS) assert(!nomes.has(n), n);
  assert.equal(nomeJutsu('Hyōhari'), 'Sensatsu Suishō');
  assert.equal(nomeJutsu('Kikaichū Kyūshū'), 'Hijutsu: Mushidama');
  for (const [nome, afin] of [['Raijū Tsuiga', 'Raiton'], [manto, 'Suiton'], [guarda, 'Doton']]) {
    const j = JT.find(j => j[1] === nome);
    assert(jtLiberado(j, { afin }));
    assert(!jtLiberado(j, { afin: 'Katon' }));
  }
});

caso('Apoio recusa inimigo e falta de chakra sem alterar o estado', () => {
  const { A, autor, inimigo, usar } = luta();
  const antes = resumo(A);
  assert(!usar(manto, inimigo).ok);
  assert.deepEqual(resumo(A), antes);
  autor.ck = 0;
  const vazio = resumo(A);
  assert(!usar(manto).ok);
  assert.deepEqual(resumo(A), vazio);
});

caso('Transferência repõe chakra de outro aliado até o custo pago', () => {
  const { A, autor, aliado, usar } = luta();
  const antes = resumo(A);
  assert(!usar(transferencia, autor).ok);
  assert(!usar(transferencia).ok);
  assert.deepEqual(resumo(A), antes);
  aliado.ck = 1900;
  assert(usar(transferencia).ok);
  assert.equal(autor.ck, 1850);
  assert.equal(aliado.ck, 2000);
});

caso('Bônus de uma luta antiga somam na jogada e expiram no turno certo', () => {
  const { A, aliado, inimigo } = luta();
  const acao = golpe(aliado, inimigo);
  const base = MOTOR.previa(A, aliado, acao, inimigo);
  aliado.efeitos.push({ n:'Bônus anterior', t:2, dado:2, dano:20 });
  const p = MOTOR.previa(A, aliado, acao, inimigo);
  assert.equal(p.atk.b, base.atk.b + 2);
  assert.equal(p.dano.acerto, 1200);
  MOTOR.fimTurno(A, inimigo);
  assert.equal(aliado.efeitos[0].t, 2);
  assert(MOTOR.agir(A, acao).ok);
  MOTOR.fimTurno(A, aliado);
  MOTOR.fimTurno(A, aliado);
  assert.equal(aliado.efeitos.length, 0);
});

caso('Recarga bloqueia duas voltas do usuário sem consumir ação e sobrevive ao JSON', () => {
  const { A, autor, aliado, usar } = luta();
  assert(usar(guarda).ok);
  const tentativa = () => usar(guarda);
  const salvo = resumo(A);
  assert(!tentativa().ok);
  assert.deepEqual(resumo(A), salvo);
  assert(MOTOR.recargaDe(salvo.comb[0], {nomeTec: guarda}));
  MOTOR.comecaTurno(A, aliado);
  for (let i = 0; i < 2; i++) {
    MOTOR.comecaTurno(A, autor);
    assert(!tentativa().ok);
  }
  MOTOR.comecaTurno(A, autor);
  assert(tentativa().ok);
  assert.equal(aliado.efeitos.length, 1);
});

caso('Guarda reduz o golpe e o escudo temporal absorve antes da vida', () => {
  const { A, aliado, inimigo, usar } = luta();
  assert(usar(guarda, aliado, 'B').ok);
  assert(usar(manto).ok);
  assert.equal(aliado.escudo.v, 300);
  const acao = golpe(inimigo, aliado);
  assert.equal(MOTOR.previa(A, inimigo, acao, aliado).dano.acerto, 800);
  assert(MOTOR.agir(A, acao).ok);
  assert.equal(aliado.vida, 1500);
  assert.equal(aliado.escudo.v, 0);
});

caso('Saikan Chūshutsu extrai veneno e preserva as outras condições', () => {
  const { aliado, usar } = luta();
  for (const n of ['Sangrando','Envenenado','Queimado (Katon)','Cego']) MOTOR.poeCond(aliado,n,2);
  assert(usar(cura, aliado, 'B').ok);
  assert.deepEqual(resumo(aliado.cond).map(c => c.n), ['Sangrando','Queimado (Katon)','Cego']);
  assert.equal(aliado.vida, 2000);
});

caso('Hakke Kūshō usa resistência parcial, derruba e tem recarga', () => {
  const { A, autor, inimigo } = luta();
  inimigo.st.res = 400;
  const acao = { ...golpe(autor, inimigo), tipo: 'tecnica', rank: 'B', nomeTec: 'Hakke Kūshō', ignora:.25, conds:['Derrubado'] };
  assert.equal(MOTOR.previa(A, autor, acao, inimigo).dano.acerto, 900);
  assert(MOTOR.agir(A, acao).ok);
  assert.equal(inimigo.vida, 1100);
  assert(MOTOR.temC(inimigo,'Derrubado'));
  assert(!MOTOR.agir(A, acao).ok);
});

caso('Plano aparece na prévia e é gasto uma vez na resolução', () => {
  const { A, autor, inimigo } = luta();
  autor.buffs.push({ v: 2, de: 'Chisei' });
  const acao = golpe(autor, inimigo);
  const p = MOTOR.previa(A, autor, acao, inimigo);
  assert.equal(p.atk.b, 3);
  assert.equal(autor.buffs.length, 1);
  assert(MOTOR.agir(A, acao).ok);
  assert.equal(autor.buffs.length, 0);
});

caso('Dado vazio volta ao automático e Kawarimi exige chakra na prévia', () => {
  const { A, autor, inimigo } = luta();
  inimigo.ck = 10;
  const acao = { ...golpe(autor, inimigo), dAtk: '', def: { [inimigo.id]: { tipo: 'kawarimi', d: 20 } } };
  const p = MOTOR.previa(A, autor, acao, inimigo);
  assert.equal(p.dt, 'nenhuma');
  assert.equal(p.pr.erro, 5);
  assert.equal(MOTOR.previa(A, autor, {...acao,dAtk:99}, inimigo).pr.acerto,100);
});

caso('Uma luta antiga sem recargas e efeitos continua funcionando', () => {
  const { A, autor, aliado, usar } = luta();
  delete autor.recargas;
  delete aliado.efeitos;
  assert(usar(guarda).ok);
  MOTOR.proximo(A);
  assert.equal(aliado.efeitos.length, 1);
});

caso('Cada chefe entra na iniciativa mesmo com um único aliado', () => {
  const { A, aliado, inimigo } = luta();
  const outro = MOTOR.lutador({ id:'segundo', lado:'i', chefe:true, st:st() });
  inimigo.chefe = true;
  A.comb = [aliado, inimigo, outro];
  A.ini = 'i';
  const ordem = MOTOR.ordem(A);
  assert(ordem.includes(inimigo.id) && ordem.includes(outro.id));
});

const lore = runInNewContext(`
const LORE_TIPOS = { nota:'Nota', local:'Local' };
const LORE_IMAGEM = /^data:image/;
const esc = v => String(v??'').replace(/[&<>"']/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
${js('lore-texto', 'lore-cofre', 'lore-arquivos')}
;({ htmlLore, termosLore, filtroCofre, paginasMarkdownLore });
`);
const ponte = { id: 'ponte', nome: 'Ponte na Névoa', tipo: 'local', tags: ['Treino em grupo'],
  texto: 'A formação ouviu um [[Batedor|ruído]]', segredo: 'Pilastra falsa [[Plano]]' };
const batedor = { id: 'batedor', nome: 'Batedor', tipo: 'nota' };

caso('Cofre busca por acento, tipo, tags e respeita segredo no índice', () => {
  assert(lore.filtroCofre(ponte, 'nevoa tag:"treino em grupo"', 'local', false));
  assert(!lore.filtroCofre(ponte, 'nevoa', 'nota', false));
  assert(!lore.filtroCofre(ponte, 'pilastra', '', false));
  assert(lore.filtroCofre(ponte, 'pilastra', '', true));
});

caso('Wikilinks com alias resolvem o destino e texto é escapado', () => {
  assert.deepEqual(Array.from(lore.termosLore(ponte, false)), ['Batedor']);
  assert.deepEqual(Array.from(lore.termosLore(ponte, true)), ['Batedor','Plano']);
  const html = lore.htmlLore(ponte.texto + ' <b>literal</b>', [batedor], true);
  assert.match(html, /data-lore-ref="batedor">ruído/);
  assert.match(html, /&lt;b&gt;literal&lt;\/b&gt;/);
});

caso('Markdown importado preserva links, tags e bloco do mestre', () => {
  const dados = lore.paginasMarkdownLore([
    { nome: 'Ponte antiga.md', texto: '\uFEFF---\ntipo: "local"\ntags: ["rio"]\n---\n# Ponte\n[[pasta/Batedor.md|vigia]][[Batedor]]\n\n## Só o mestre\n\nArmadilha' },
    { nome: 'Batedor.md', texto: '# Observador\nAo pé da ponte.' }
  ]);
  assert.equal(dados[0].nome, 'Ponte');
  assert.equal(dados[0].texto, '[[Observador|vigia]][[Observador|Batedor]]');
  assert.equal(dados[0].visibilidade, 'mestre');
  assert.equal(dados[0].segredo, 'Armadilha');
  assert.deepEqual(Array.from(dados[0].tags), ['rio']);
});

caso('Páginas do pacote compilam e seus assets diretos existem', () => {
  for (const nome of ['index.html','mesa-livre.html','palco.html']) {
    const html = ler(nome);
    if (nome === 'index.html') assert(!/data-noticias-lore|arMesaView|menuDestinos/.test(html));
    for (const [,script] of html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/g)) new Script(script);
    const assets = new Set([...html.matchAll(/(?:src|href)="(assets\/[^"<>]+)"/g)].map(m => m[1]));
    for (const caminho of assets) assert(existsSync(new URL('../'+caminho,import.meta.url)), caminho);
  }
});

console.log(total + ' casos passaram.');

caso('Pente fino 19/12: toda trilha de clã aponta pra jutsu de verdade e todo clã com herança tem trilha', () => {
  const nomes = new Set(JT.map(j => j[1]));
  const narrativos = new Set(['Despertar do Mokuton']);
  for (const t of trilhasLinhagem) if (t.cla || t.natureza) for (const n of t.nos)
    if (!['sharingan', 'byakugan', 'rinnegan', 'ketsuryugan'].includes(t.id) || !/·|Mangekyō|Susanoo|Visão|Rinnegan|Caminho|Chibaku/.test(n[1]))
      assert(nomes.has(n[1]) || narrativos.has(n[1]), t.id + ': ' + n[1]);
  for (const c of CLAS) if (c.id !== 'semcla') assert(trilhasLinhagem.some(t => t.cla === c.id), 'clã sem trilha: ' + c.id);
  for (const n of Object.keys(TECNICAS_COM_MARCO)) assert(nosLinhagem.has(TECNICAS_COM_MARCO[n]), 'marco sem nó: ' + n);
});
