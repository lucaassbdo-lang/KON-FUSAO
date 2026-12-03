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
