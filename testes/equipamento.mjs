/* Equipamento que acompanha o personagem: modelos, montagem, identidade, evolução, ficha antiga, servidor e luta. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { saveAntigo, lojaMemoria, como, CONTAS } from './apoio/save-antigo.mjs';
import { criar as criaDados } from '../netlify/functions/dados.mjs';
import { limpaArena } from '../netlify/lib/arena-limpa.mjs';

const ler = (n) => readFileSync(new URL('../fonte/' + n + '.js', import.meta.url), 'utf8');
const corta = (s, a, b) => { const i = s.indexOf(a), j = s.indexOf(b, i); assert.ok(i >= 0 && j > i, 'trecho sumiu: ' + a); return s.slice(i, j) + '\n'; };
const app = ler('app'), ext = ler('extra'), pes = ler('ficha-pessoal');
const src = ['data', 'elementos-dados', 'jutsus-novos', 'bijuu-dados', 'clas-regras', 'criacao-regras', 'loja-regras', 'loja-artes', 'equip-modelos', 'linhagem-regras', 'conta-combate', 'queda', 'movimento', 'balanco-dados', 'controle-ck', 'taticas', 'motor'].map(ler).join('\n')
  + "\nvar AR=null,fichas=[];const est=f=>f.est||{},CLA=id=>CLAS.find(c=>c.id===id),CLSF=id=>CLS.find(c=>c.id===id),ramoDe=f=>CLA(f.cla)?.ramos?.find(r=>r.id===f.ramo)||null;\n"
  + corta(app, 'const tierDe=', '/* ---------- títulos e fichas') + corta(ext, 'function numerosDeFicha', '/* entra na luta descansado') + corta(ext, 'function parcStats', 'const parcPts=')
  + corta(ext, 'function lutadorDeParceiro', '\n}\n') + '}\n' + corta(pes, 'function parceirosDaFicha', '\n}\n') + '}\n';
const nomes = 'MOTOR,CLS,CLAS,JT,LOJA_BASE,LOJA_ARTES,LOJA_PESO_ARMA,EQ_ORIGENS,EQ_FIXOS,EQ_MODELOS,EQ_NINKEN,EQ_ARMAS,EQ_MATS,EQ_PECAS,eqProps,eqBarra,eqTroca,eqMontagem,eqCapacidade,eqUsado,eqArtes,eqArteSrc,eqReparte,usaModelo,concedeEquip,trocaEquip,alinhaEquip,vinculaEquip,kitPendente,entregaItem,entregaNinken,conflitosEquip,golpesDoEquip,opcoesEvolucao,evoluiEquip,trocaPecas,equipNaLuta,alcanceEquip,lutadorDeFicha,lutadorDeParceiro,parceirosDaFicha,atualizaMarionete,atualizaNumerosFicha,validaEquipamento,calc';
const S = runInNewContext(src + '\n;({' + nomes + ',poe:(a,f)=>{AR=a;fichas=f}})', { console });
const M = S.MOTOR, copia = (o) => JSON.parse(JSON.stringify(o)), T0 = 1766500000000;
const ficha = (cls, o = {}) => ({ id: 'f' + cls, nome: 'Teste', cla: 'semcla', cls, nivel: 14, vila: 'Konoha', afin: 'Raiton', livres: { agi: 20, men: 20, con: 20 }, clsp: { cha: 20 }, perks: {}, jutsus: [], assin: 0, vidaAt: null, ckAt: null, ryo: 0, ...o });
const alvo = (id = 'i') => M.lutador({ id, nome: 'Rival', lado: 'i', st: { vidaMax: 1e6, ckMax: 0, acoes: 9, soco: 1, arma: 1, jut: 1, gen: 1, cura: 0, res: 60, cha: 1, agi: 1, con: 1, tai: 1, nin: 1, men: 1, perks: {} } });
const dar = (f, mid, em = T0) => { f.equipamento = S.usaModelo(f, mid, f.equipamento); assert.ok(f.equipamento, mid); S.concedeEquip(f, em); return f; };
const luta = (f, ...mais) => { const p = S.lutadorDeFicha(f, 'a'), A = M.novaArena('T'); p.ck = p.st.ckMax = 1e5; p.st.acoes = 9; A.comb = [p, ...mais.map((x) => x(p)), alvo()]; M.iniciar(A); return { A, p }; };
const golpe = (A, quem, g, d = 12) => { const i = M.achar(A, 'i'), antes = i.vida, r = M.agir(A, { ...g, autor: quem.id, alvos: ['i'], dAtk: d, def: {} }); return { r, tirou: antes - i.vida }; };

test('todas as classes e clãs têm linha, com regra; escolha só onde há alternativa', () => {
  for (const [p, L] of [['classe:', S.CLS], ['cla:', S.CLAS]]) for (const x of L) { const o = S.EQ_ORIGENS[p + x.id]; assert.ok(o?.regra, p + x.id); if (o.t !== 'nada') assert.ok(o.item && o.q > 0 && o.quando && o.req && typeof o.obr === 'boolean', p + x.id); }
  assert.equal(Object.keys(S.EQ_ORIGENS).length, S.CLS.length + S.CLAS.length);
  assert.equal(Object.values(S.EQ_ORIGENS).filter((o) => o.t === 'escolha').map((o) => o.item).join(), 'Arma de assinatura,Marionete de assinatura,Ninken');
  for (const [k, o] of Object.entries(S.EQ_ORIGENS)) if (o.t === 'fixo') { const x = S.EQ_FIXOS[k.slice(4)]; assert.equal(x.n, o.item); assert.equal(x.q, o.q); if (o.so) assert.ok(S.JT.some((j) => j[1] === o.so)); }
});
test('modelos: válidos, com arte de verdade e sem relíquia do Mercado Negro', () => {
  const proib = /kiba|kabutowari|kubikiri|nuibari|samehada|shibuki|hiramekarei|kusanagi|lendaria/;
  for (const a of [...S.EQ_MODELOS.map((m) => m.art), ...S.EQ_NINKEN.map((m) => m.art), ...Object.values(S.EQ_ARMAS).flatMap((x) => [...x.arts]), ...Object.values(S.EQ_FIXOS).map((x) => x.art)]) { assert.ok(!proib.test(a), a); for (const g of [0, 1]) assert.ok(existsSync(new URL('../' + S.eqArteSrc(a, g), import.meta.url)), a + g); }
  for (const m of S.EQ_MODELOS) { const f = ficha(m.tipo === 'arma' ? 'ken' : 'kug'), e = S.usaModelo(f, m.id); assert.deepEqual(copia(S.validaEquipamento(f, e)), copia(e), m.id); if (m.pecas) assert.deepEqual([...e.pecas].sort(), [...m.pecas].sort()); }
  for (const [k, a] of Object.entries(S.EQ_ARMAS)) for (const x of a.mats) assert.ok(S.eqProps(k, x).length, k + x);
  assert.ok(!S.JT.some((j) => Object.values(S.EQ_PECAS).some((p) => p.n === j[1])), 'nome de peça igual a jutsu daria efeito errado');
});
test('tantō, katana e nodachi: diferença pequena, pelas regras que já existem', () => {
  const g = (id) => { const f = dar(ficha('ken'), id), L = S.lutadorDeFicha(f, 'a'), c = S.golpesDoEquip(f.equipamento); return c.map((x) => { const r = M.golpeSolto(L, x, { res: 60 }); return [x.alc, r.atk.b, r.total]; }); };
  const t = g('ken-tanto'), k = g('ken-katana'), n = g('ken-nodachi');
  assert.deepEqual([t.length, k.length, n.length], [2, 1, 1]); assert.deepEqual([t[0][0], k[0][0], n[0][0], t[1][0]], [2, 3, 4, 10]);
  assert.equal(t[0][1], n[0][1] + 1); assert.equal(k[0][1], t[0][1]); assert.equal(n[0][2] - k[0][2], 6, 'Perfurante: 10% dos 60 de resistência');
});
test('Kenjutsu: escolhe, renomeia, ataca, evolui, reabre: é a mesma peça e o efeito vale uma vez, só nela', () => {
  let f = dar(ficha('ken', { ryo: 5000 }), 'ken-katana'); const id = f.equipamento.eq; assert.match(id, /^eq-[a-z0-9]+$/); assert.equal(f.equipamento.origem, 'classe:ken');
  const h = f.equipamento.hist.length; assert.equal(S.concedeEquip(f, T0 + 5), false); assert.equal(f.equipamento.hist.length, h);
  S.trocaEquip(f, { ...f.equipamento, nome: 'Lua Quieta', detalhes: 'Da avó.' }, T0 + 9);
  assert.equal(f.equipamento.eq, id); assert.match(f.equipamento.hist.at(-1).t, /Katana do Vigia → Lua Quieta/);
  const { A, p } = luta(f), [as] = S.golpesDoEquip(p.st.equipamento); assert.equal(as.n, 'Lua Quieta');
  const bon = (x) => M.bonusAtaque(A, p, 'arma', 0, M.achar(A, 'i'), { ...x, previa: true });
  assert.equal(bon({ assinatura: true }).nota.filter((x) => /assinatura/.test(x)).length, 1); assert.equal(bon({ assinatura: true }).b, bon({}).b + 1);
  assert.ok(!bon({}).nota.join().includes('assinatura')); assert.ok(golpe(A, p, as).r.ok);
  assert.match(S.evoluiEquip(ficha('ken', { equipamento: f.equipamento, ryo: 10 }), 'rank', 'C').erro, /ryō/);
  assert.ok(S.evoluiEquip(f, 'rank', 'C', { agora: T0 + 20 }).ok); assert.equal(f.ryo, 2500); assert.equal(f.ganhos.at(-1).tipo, 'equipamento', 'não conta como compra da loja');
  f = copia(f); S.vinculaEquip(f); const e = S.validaEquipamento(f, f.equipamento);
  assert.deepEqual([e.eq, e.nome, e.detalhes, e.evo.rank, e.propriedade, e.hist.length], [id, 'Lua Quieta', 'Da avó.', 'C', 'precisa', 3]);
  const L = S.lutadorDeFicha(f, 'a'), base = S.calc(f).arma; assert.equal(M.danoBase(L, 'arma', 'C', { assinatura: true }), Math.round(base * 1.1)); assert.equal(M.danoBase(L, 'arma', 'C', {}), base); assert.equal(M.danoBase(L, 'soco', 'C', { assinatura: true }), S.calc(f).soco);
  assert.equal(S.evoluiEquip(f, 'rank', 'B').erro, 'Falta: Nível 15.'); assert.ok(S.evoluiEquip(ficha('ken', { equipamento: f.equipamento }), 'prop', 'perfurante', { cobra: false }).ok);
});
test('arma da loja na mão e peça melhorada: vale a maior, não soma', () => {
  const kat = S.LOJA_BASE.find((x) => x.id === 'arm-katana'), f = dar(ficha('ken', { nivel: 20, equipArma: 'Katana', itens: [{ n: 'Katana', q: 1, loja: { id: kat.id, cat: 'arma', rank: 'B', at: 'agi', peso: 1.2, prop: 'precisa' } }] }), 'ken-tanto');
  f.equipamento.evo = { rank: 'C' }; const L = S.lutadorDeFicha(f, 'a'); assert.equal(M.danoBase(L, 'arma', 'C', { assinatura: true }), 240);
  assert.equal(M.golpeSolto(L, S.golpesDoEquip(L.st.equipamento)[0]).atk.nota.filter((x) => /precisa|assinatura/i.test(x)).length, 1);
});
const mar = (f) => (d) => { const p = S.parceirosDaFicha(f).find((x) => x.id === 'assinatura'); return S.lutadorDeParceiro(f, p, d); };
test('marionete pronta entra na luta com os comandos dela, sem cadastro; compartimento gasta 1 uso', () => {
  for (const m of S.EQ_MODELOS.filter((x) => x.tipo === 'marionete')) {
    const f = dar(ficha('kug'), m.id), { A } = luta(f, mar(f)), b = A.comb[1]; b.st.acoes = 9; assert.equal(b.st.vidaMax, 1200 + 60 * 20 + ({ 'kug-ataque': 0, 'kug-defesa': 300, 'kug-controle': -300 })[m.id]); assert.equal(b.st.res, m.id === 'kug-defesa' ? 20 : 10);
    for (const g of S.golpesDoEquip(b.st.equipamento)) { const x = golpe(A, b, g, 15); assert.ok(x.r.ok, m.id + ' ' + g.n + ': ' + x.r.erro); assert.ok(x.tirou > 0); }
    if (m.id === 'kug-controle') { assert.ok(M.temC(M.achar(A, 'i'), 'Preso')); assert.match(golpe(A, b, S.golpesDoEquip(b.st.equipamento).find((g) => g.item)).r.erro, /sem usos/); }
  }
});
test('marionete por etapas: espaço livre, incompatibilidade e montagem impossível', () => {
  assert.match(S.eqBarra(['leve', 'mola', 'punho'], 'painel'), /cipreste/); assert.match(S.eqBarra(['leve', 'mola', 'punho', 'rede'], 'veneno'), /mesma caixa/); assert.match(S.eqBarra(['medio', 'mola', 'laminas'], 'gancho'), /antebraço/);
  assert.match(S.eqBarra(['medio', 'mola', 'laminas', 'senbon'], 'punho'), /só sobra 0/); assert.match(S.eqBarra(['medio', 'mola', 'punho'], 'veneno'), /Lâminas/); assert.match(S.eqBarra([], 'mola'), /casco primeiro/);
  assert.equal(S.eqMontagem(['medio', 'mola']), null); assert.deepEqual([...S.eqTroca(['medio', 'mola', 'laminas', 'veneno'], 'laminas')], ['medio', 'mola'], 'tirar a lâmina tira o veneno que dependia dela');
  const tudo = S.eqMontagem(Object.keys(S.EQ_PECAS)); assert.ok(S.eqUsado(tudo) <= S.eqCapacidade(tudo));
  const f = ficha('kug'); f.equipamento = S.validaEquipamento(f, { tipo: 'marionete', nome: 'Vovó', propriedade: 'precisa', pecas: ['pesado', 'torcao', 'laminas', 'veneno'] }); S.concedeEquip(f, T0); assert.equal(f.equipamento.propriedade, 'perfurante', 'a propriedade vem do mecanismo');
  const { A } = luta(f, mar(f)), b = A.comb[1]; b.st.acoes = 9; assert.ok(golpe(A, b, S.golpesDoEquip(b.st.equipamento)[1], 15).r.ok); assert.ok(M.temC(M.achar(A, 'i'), 'Envenenado'));
  f.ryo = 600; assert.match(S.trocaPecas(f, ['pesado', 'mola', 'punho', 'painel'], { agora: 1 }).erro, /Faltam/); f.ryo = 1500; const id = f.equipamento.eq; assert.ok(S.trocaPecas(f, ['pesado', 'mola', 'punho', 'painel'], { agora: 1 }).ok); assert.equal(f.ryo, 0); assert.equal(f.equipamento.eq, id);
  /* a mesma peça no meio da luta */
  S.poe(A, [f]); b.st = S.lutadorDeParceiro(f, S.parceirosDaFicha(f)[0], A.comb[0]).st; S.atualizaMarionete(b); f.equipamento.pecas = ['pesado', 'mola', 'punho']; S.atualizaMarionete(b); assert.equal(b.st.res, 10, 'tirou o painel no meio da luta'); f.equipamento.pecas = ['pesado', 'mola', 'punho', 'painel']; b.nome = 'Vovó'; b.st.equipamento.nome = 'Vovó'; f.equipamento.nome = 'Bisa'; S.atualizaMarionete(b); assert.equal(b.nome, 'Bisa'); assert.equal(b.st.res, 20);
  const limpa = limpaArena(copia(A)); assert.deepEqual(limpa.comb[1].st.equipamento.pecas, copia(b.st.equipamento.pecas)); S.poe(null, []);
});
test('classe e clã juntos: cada um entrega o seu, uma vez; quem não precisa não vê nada', () => {
  const f = dar(ficha('ken', { cla: 'inuzuka' }), 'ken-machado'); assert.equal(S.kitPendente(f).length, 1); assert.ok(S.entregaNinken(f, 'nin-guarda', 'Taro')); assert.ok(!S.entregaNinken(f, 'nin-corredor', 'Outro')); assert.equal(f.parceiros.length, 1); assert.equal(f.parceiros[0].at.con + f.parceiros[0].at.tai + f.parceiros[0].at.agi, 14);
  const k = dar(ficha('kug', { cla: 'kazekage' }), 'kug-ataque'); assert.ok(S.entregaItem(k, T0)); assert.ok(!S.entregaItem(k, T0)); assert.equal(k.itens.length, 1); assert.equal(k.itens[0].loja, undefined); assert.equal(S.lutadorDeFicha(k, 'a').itens.length, 0, 'a cabaça não vira item gastável');
  const u = ficha('nin', { cla: 'uzumaki', itens: [{ n: 'Kunai', q: 3 }] }); S.entregaItem(u, T0); u.itens[1].q = 0; S.vinculaEquip(u); assert.equal(S.kitPendente(u).length, 0, 'gastar não dá direito a outro');
  const n = ficha('ken', { cla: 'namikaze' }); assert.equal(S.kitPendente(n).length, 0); n.jutsus = [{ n: 'Hiraishin no Jutsu' }]; assert.equal(S.kitPendente(n)[0].n, 'Kunai marcada');
  const t = ficha('tai'); assert.equal(S.usaModelo(t, 'ken-katana'), null); assert.equal(S.kitPendente(t).length, 0); assert.equal(S.vinculaEquip(t), false);
});
test('mudar de classe guarda a peça e devolve a mesma', () => {
  const f = dar(ficha('ken'), 'ken-nodachi'), id = f.equipamento.eq; f.cls = 'tai'; S.vinculaEquip(f); S.vinculaEquip(f); assert.equal(f.equipamento, undefined); assert.equal(f.equipGuard.length, 1);
  f.cls = 'kug'; S.vinculaEquip(f); assert.equal(f.equipamento, undefined); dar(f, 'kug-defesa'); f.cls = 'ken'; S.vinculaEquip(f); assert.equal(f.equipamento.eq, id); assert.equal(f.equipGuard.length, 1); assert.equal(f.equipGuard[0].tipo, 'marionete');
});
test('save antigo: liga o que já existe, sem perder nada, e repetir não muda', () => {
  for (const a of saveAntigo().local['konfusao.fichas']) {
    const f = copia(a); S.vinculaEquip(f); const uma = copia(f); assert.equal(S.vinculaEquip(f), false, f.nome); assert.deepEqual(copia(f), uma); assert.equal((f.itens || []).length, (a.itens || []).length); assert.equal((f.parceiros || []).length, (a.parceiros || []).length);
    if (a.equipamento) { for (const k of Object.keys(a.equipamento)) assert.equal(f.equipamento[k], a.equipamento[k], k); assert.ok(f.equipamento.eq); assert.equal(f.equipamento.hist.length, 1); const L = S.lutadorDeFicha(f, 'a'), g = S.golpesDoEquip(f.equipamento); assert.equal(g.length, 1); if (f.cls === 'ken') assert.equal(M.danoBase(L, 'arma', 'C', { assinatura: true }), L.st.arma); }
  }
  const i = ficha('tai', { cla: 'inuzuka', parceiros: [{ id: 'a', nome: 'Maru', tipo: 'ninken', nv: 3 }, { id: 'b', nome: 'Kuro', tipo: 'ninken', nv: 2 }] }); S.vinculaEquip(i); assert.ok(i.parceiros[0].eq && !i.parceiros[1].eq); assert.equal(S.kitPendente(i).length, 0); assert.equal(S.conflitosEquip(i).length, 1);
  const n = S.usaModelo({ ...ficha('ken'), id: 'x' }, 'ken-katana', { tipo: 'arma', nome: 'Geada Fina', detalhes: 'Da avó', propriedade: 'precisa', eq: 'eq-abc' }); assert.deepEqual([n.nome, n.detalhes, n.eq], ['Geada Fina', 'Da avó', 'eq-abc']);
});
test('servidor: guarda os campos novos, player muda o que é dele e a regra é do mestre', async () => {
  const st = lojaMemoria(), api = criaDados(() => st), le = (id) => st.le('dados:fichas').v.find((x) => x.id === id);
  const manda = async (q, f) => { const c = como(q), r = await api(new Request('http://m/api/dados', { method: 'POST', headers: c.headers, body: JSON.stringify({ k: 'fichas', fichas: [{ ...f, _base: le(f.id)?.em }], ...c.corpo }) })); assert.equal(r.status, 200); return le(f.id); };
  const id = 'fsv-kyoko'; let f = copia(le(id)); S.vinculaEquip(f); f.equipamento = copia(S.usaModelo(f, 'ken-katana', f.equipamento)); f.equipamento.evo = { rank: 'S' }; let r = await manda('kyoko', f);
  assert.equal(r.equipamento.ta, 'katana'); assert.equal(r.equipamento.nome, 'Geada Fina'); assert.equal(r.equipamento.evo, undefined, 'melhoria não vem do player'); const eq = r.equipamento.eq; assert.ok(eq);
  r = await manda('kyoko', { ...r, equipamento: { ...r.equipamento, nome: 'Neve', propriedade: 'perfurante', ta: 'nodachi', eq: 'eq-outra', hist: [] } }); assert.deepEqual([r.equipamento.nome, r.equipamento.propriedade, r.equipamento.ta, r.equipamento.eq, r.equipamento.hist.length], ['Neve', 'precisa', 'katana', eq, 1]);
  const { equipamento, ...sem } = r; r = await manda('kyoko', sem); assert.equal(r.equipamento.eq, eq, 'não some por engano');
  f = copia(r); S.evoluiEquip(f, 'rank', 'C', { agora: 5 }); r = await manda('mestre', f); assert.equal(r.equipamento.evo.rank, 'C');
  r = await manda('kyoko', { ...r, equipamento: { ...r.equipamento, nome: 'Neve Velha' } }); assert.equal(r.equipamento.evo.rank, 'C');
  r = await manda('mestre', { ...r, cls: 'tai' }); assert.equal(r.equipamento, undefined); assert.equal(r.equipGuard[0].eq, eq); r = await manda('mestre', { ...r, cls: 'ken' }); assert.equal(r.equipamento.eq, eq); assert.equal(r.equipGuard, undefined);
  /* ficha nova criada pelo player */
  const nova = dar(ficha('kug', { id: 'fnova', cla: 'uzumaki', dono: CONTAS.shiro.id }), 'kug-controle'); S.entregaItem(nova, T0); r = await manda('shiro', copia(nova)); assert.deepEqual(r.equipamento, copia(nova.equipamento)); assert.equal(r.itens[0].eq, nova.itens[0].eq); r = await manda('shiro', r); assert.equal(r.itens.length, 1); assert.equal(r.equipamento.hist.length, 1);
});
