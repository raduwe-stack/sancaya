// Sancaya. Hak cipta (c) 2026 VRATA. Dilarang menyalin, mengubah, menyebarkan, atau menjual tanpa izin tertulis. Lihat LICENSE.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as U from '../uang.js';
test('rupiah tanpa sen', () => { U.pakaiUang('IDR'); assert.equal(U.rp(15000), 'Rp15.000'); assert.equal(U.rp(-5), '−Rp5'); assert.deepEqual(U.susun('1.250.0007'), { n: 12500007, teks: '12.500.007' }); assert.deepEqual(U.susun('-300'), { n: -300, teks: '-300' }); assert.equal(U.susun('').teks, ''); });
test('dolar dengan sen, koma dari papan ketik Indonesia diterima', () => { U.pakaiUang('USD'); assert.equal(U.rp(15), '$15'); assert.equal(U.rp(1234.5), '$1,234.50'); assert.deepEqual(U.susun('1234,'), { n: 1234, teks: '1,234.' }); assert.deepEqual(U.susun('1,234.567'), { n: 1234.56, teks: '1,234.56' }); });
test('12 mata uang, kode tidak dikenal kembali ke rupiah', () => { assert.equal(new Set(U.MATA.map(m => m.id)).size, 12); U.pakaiUang('XXX'); assert.equal(U.uang.id, 'IDR'); assert.ok(U.MATA.every(m => m.koin.length < 4)); });

test('kalkulator', async () => {
  const U = await import('../uang.js'); U.pakaiUang('IDR'); const K = s => s.split(' ').reduce((t, k) => U.tekanHitung(t, k), ''), H = s => U.hitungan(K(s));
  assert.equal(H('5 0 000 - 2 0 %'), 40000); assert.equal(H('5 0 000 + 1 1 %'), 55500); assert.equal(H('2 * 1 5 000 + 5 000'), 35000); assert.equal(H('5 000 + 2 * 1 5 000'), 35000);
  assert.equal(H('1 0 0 000 - 2 0 % - 1 0 %'), 72000); assert.equal(H('5 0 000 * 2 0 %'), 10000); assert.equal(H('1 0 000 / 3'), 3333); assert.equal(H('1 . 5 * 1 2 000'), 18000); assert.ok(Number.isNaN(H('5 / 0'))); assert.equal(H('5 000 - 8 000'), -3000);
  assert.equal(H('1 0 000 - 2 000 * 3'), 4000); assert.equal(H('1 0 000 + 5 000 - 1 0 %'), 13500);
  assert.equal(K('5 + - * 3'), '5*3'); assert.equal(K('+ 5'), '5'); assert.equal(K('5 % 3'), '5%'); assert.equal(K('5 % %'), '5%'); assert.equal(K('0 0 5'), '5'); assert.equal(K('5 + 000 7'), '5+7'); assert.equal(K('5 + ⌫'), '5'); assert.equal(K('5 + 3 C'), ''); assert.equal(H('5 000 +'), 5000); assert.equal(K('1 . . 5'), '1.5');
  assert.equal(U.tulisHitung('50000-20%*1.5'), '50.000 − 20% × 1,5'); assert.equal(U.adaHitungan('5000'), false);
  U.pakaiUang('USD'); assert.equal(H('1 9 . 9 9 - 1 5 %'), 16.99); assert.equal(K('1 . 2 3 4'), '1.23'); assert.equal(U.adaHitungan('1.23'), false); U.pakaiUang('IDR');
});
