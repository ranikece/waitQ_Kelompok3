const test = require('node:test');
const assert = require('node:assert');
const { V, RB, mu, run } = require('../js/fuzzy.js');

test('basis aturan berisi 27 aturan dengan output 0-2', () => {
  assert.strictEqual(RB.length, 27);
  assert.ok([...RB].every(c => '012'.includes(c)));
});

test('fungsi keanggotaan trapesium dan bahu', () => {
  assert.strictEqual(mu(0, ['x', 0, 0, 5, 10]), 1);
  assert.strictEqual(mu(7.5, ['x', 0, 0, 5, 10]), 0.5);
  assert.strictEqual(mu(30, ['x', 15, 20, 30, 30]), 1);
  assert.strictEqual(mu(12, ['x', 0, 0, 5, 10]), 0);
});

test('validasi manual 1: antrean 12, kasir 3, pelayanan 5 -> 25 menit (Sedang)', () => {
  const r = run({ q: 12, k: 3, p: 5 });
  assert.ok(Math.abs(r.z - 25) < 0.01);
  assert.strictEqual(V.w.s[r.cat][0], 'Sedang');
});

test('validasi manual 2: antrean 22, kasir 2, pelayanan 8 -> sekitar 47,336 menit (Lama)', () => {
  const r = run({ q: 22, k: 2, p: 8 });
  assert.ok(Math.abs(r.z - 47.336) < 0.005);
  assert.strictEqual(V.w.s[r.cat][0], 'Lama');
});

test('seluruh kombinasi input menghasilkan estimasi 0-60 dan minimal satu aturan menyala', () => {
  for (let q = 0; q <= 30; q++) for (let k = 1; k <= 5; k++) for (let p = 1; p <= 10; p += 0.5) {
    const r = run({ q, k, p });
    assert.ok(r.z >= 0 && r.z <= 60, `z di luar domain pada ${q},${k},${p}`);
    assert.ok(r.rules.some(x => x.al > 0), `tidak ada aturan menyala pada ${q},${k},${p}`);
  }
});

test('peringatan model muncul untuk antrean nol dan beban kasar >60 menit', () => {
  assert.strictEqual(run({ q: 0, k: 3, p: 3 }).warn.length, 1);
  assert.strictEqual(run({ q: 30, k: 1, p: 10 }).warn.length, 1);
});

