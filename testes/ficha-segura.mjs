import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { numeraFicha } from '../netlify/lib/catalogo-inicial.mjs';

test('campo de número da ficha nunca guarda texto', () => {
  const mal = '"><img src=x onerror=alert(1)>';
  const f = numeraFicha({ nivel: mal, vidaAt: mal, ckAt: null, ryo: '250', livres: { agi: mal, tai: 8 }, perks: { [mal]: 1, 'Gume de Aço': 2 }, itens: [{ n: 'Kunai', q: mal }], jutsus: [{ n: 'Chidori', a: mal, ma: 30 }] });
  assert.deepEqual([f.nivel, f.vidaAt, f.ckAt, f.ryo], [0, 0, null, 250]);
  assert.deepEqual(f.livres, { agi: 0, tai: 8 });
  assert.deepEqual(f.perks, { 'Gume de Aço': 2 });
  assert.equal(f.itens[0].q, 0); assert.equal(f.jutsus[0].a, 0); assert.equal(f.jutsus[0].ma, 30);
});

test('o código público não cita personagem do arco', () => {
  const s = readFileSync(new URL('../fonte/arco-guia.js', import.meta.url), 'utf8');
  assert.ok(!/e\.estado\.[A-Z]|[A-Z]\w+ acordou/.test(s));
});
