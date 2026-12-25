import { test } from "node:test";
import assert from "node:assert/strict";
import { mascaraArena } from "../netlify/lib/arena-mascara.mjs";
import { jornalPublico } from "../netlify/functions/dados.mjs";

test("arena: o player não recebe nome nem números de quem está escondido", () => {
  const luta = { id: "a1", comb: [{ id: "x", nome: "Zabuza", lado: "b", vida: 9000, vidaMax: 9000, escondido: true, ret: "img" }, { id: "y", nome: "Shiro", lado: "a", vida: 3000, vidaMax: 3000 }],
    log: ["＋ Zabuza entrou na luta", "Shiro se prepara"], ordem: ["y", "x"], mesa: { pos: { x: { x: 1, y: 1 }, y: { x: 2, y: 2 } } } };
  const s = mascaraArena(JSON.stringify(luta));
  assert.ok(!s.includes("Zabuza"));
  const v = JSON.parse(s);
  assert.equal(v.comb[0].nome, "???");
  assert.equal(v.comb[0].vida, 1);
  assert.equal(v.comb[1].vida, 3000);
  assert.deepEqual(v.ordem, ["y", "x"]);
  assert.equal(v.log.length, 1);
  assert.ok(!v.mesa.pos.x && v.mesa.pos.y);
});
test("arena sem escondido volta igual", () => {
  const s = JSON.stringify({ id: "a", comb: [{ id: "y", nome: "Shiro" }] });
  assert.equal(mascaraArena(s), s);
});
test("jornal: player só vê edição publicada e que já saiu", () => {
  const agora = Date.parse("2026-12-03T12:00:00Z");
  const v = { edicoes: [{ num: 1, pub: true }, { num: 2, pub: false }, { num: 3, pub: true, sai: agora + 3600e3 }, { num: 4, pub: true, sai: agora - 1 }] };
  assert.deepEqual(jornalPublico(v, agora).edicoes.map((e) => e.num), [1, 4]);
});
const mesaDe = (extra) => ({ id: "a1", log: [], ordem: ["y", "z"], comb: [{ id: "y", nome: "Ayame", lado: "a", dono: "u1", itens: [{ n: "Kunai" }] }, { id: "z", nome: "Rival", lado: "i", itens: [{ n: "Frasco escondido" }], basePerks: "{}", habs: [{ n: "Golpe guardado" }], bancoId: "sem-x", notas: "foge cedo" }], ...extra });
test("arena: do NPC à vista o player não recebe bolsa, técnicas, perks de origem nem modelo; a do player vai inteira", () => {
  const v = JSON.parse(mascaraArena(JSON.stringify(mesaDe())));
  assert.deepEqual(Object.keys(v.comb[1]).sort(), ["id", "lado", "nome"]);
  assert.equal(v.comb[0].itens[0].n, "Kunai");
});
test("arena: nota do mestre, anotação e defesa guardada de inimigo ficam no servidor", () => {
  const log = [{ t: "✎ Só mestre: anotação de teste", mestre: true }, { t: "✎ Mestre ajustou Rival: 10 vida." }, { t: "Rival preparou Kawarimi." }, { t: "Ayame preparou Esquiva." }, { t: "▶ Vez de Ayame." }];
  assert.deepEqual(JSON.parse(mascaraArena(JSON.stringify(mesaDe({ log })))).log.map((l) => l.t), ["Ayame preparou Esquiva.", "▶ Vez de Ayame."]);
});
test("arena: dado com lado a mais só aparece se o mestre mostrou a marca", () => {
  const marca = (on) => ({ id: "m", nome: "Selo", passiva: { em: "ambos", dado: 2, bonus: 2 }, vis: { on, nome: "Tremor", txt: "" } });
  const log = [{ t: "   賽 Ataque: d22=21 +5 = 26 (+3 classe (Mestre), +2 efeito desconhecido) · CRÍTICO" }, { t: "   盾 Ayame — Esquiva: d20=11 +2 = 13 (+2 Agilidade)" }], rolagem = { atk: { d: 21, b: 5, tot: 26 }, def: null };
  const roda = (m) => { const l = mesaDe({ log, rolagem }); if (m) l.comb[1].estigma = m; return JSON.parse(mascaraArena(JSON.stringify(l))); };
  for (const m of [marca(false), null]) { /* sem a marca: ela já foi tirada, mas a linha ficou no registro */
    const v = roda(m); assert.equal(v.log[0].t, "   賽 Ataque: conta fechada = 26 · CRÍTICO"); assert.equal(v.log[1].t, log[1].t); assert.equal(v.rolagem, undefined);
  }
  const v = roda(marca(true)); assert.ok(v.log[0].t.includes("d22=21")); assert.equal(v.rolagem.atk.d, 21);
});
test("Cofre: do item sai só a lista pública, e o mural não cita arquivo escondido", async () => {
  const { cofrePublico, muralPublico } = await import("../netlify/lib/catalogo-inicial.mjs");
  const x = { id: "m1", pasta: "mis", nome: "Entrega", texto: "Levar a caixa.", ver: "tudo", segredo: "x", solo: [{ ok: "final" }], noticia: { tit: "Amanhã" }, ficha: { segredo: "y", ret: "assets/a.webp" }, nv: 30, campoNovo: 1, apar: { modos: { s: { n: "Forma", img: "assets/s.webp" } }, menu: "assets/m.webp" }, st: "aberta", ryo: 100 };
  assert.deepEqual(cofrePublico(x), { id: "m1", pasta: "mis", nome: "Entrega", texto: "Levar a caixa.", st: "aberta", ryo: 100, img: "assets/a.webp", apar: { menu: "assets/m.webp" }, ver: "tudo" });
  assert.deepEqual(cofrePublico({ ...x, ver: "nome", tags: "etiqueta" }), { id: "m1", pasta: "mis", nome: "Entrega", img: "assets/a.webp", texto: "", ver: "nome" });
  for (const v of ["oculto", "outro"]) assert.equal(cofrePublico({ ...x, ver: v }), null);
  assert.equal(cofrePublico({ ...x, apar: { ...x.apar, usa: "s" } }).img, "assets/s.webp");
  assert.deepEqual(muralPublico({ times: {}, locItens: { a: ["m1", "arco-p-vilao"], b: ["arco-p-vilao"] } }, [{ id: "m1" }]), { times: {}, locItens: { a: ["m1"] } });
});
test("arco: a luta do guia espera a arena conectar, guarda a nota e esconde quem o arco marca", async () => {
  const { readFileSync } = await import("node:fs"), t = readFileSync(new URL("../fonte/arco-guia.js", import.meta.url), "utf8"), f = t.slice(t.indexOf("function montaLutaArco"), t.indexOf("function escolheQuemVai"));
  assert.match(f, /await arenaLiga\(\)/); assert.match(f, /L\.nota,em:Date\.now\(\),r:AR\.rodada,mestre:true/); assert.match(f, /escondido:!!spec\.oculto/); assert.ok(!/MOTOR\.log\([^\n]*L\.nota/.test(f));
});
