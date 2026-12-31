// Sancaya. Hak cipta (c) 2026 VRATA. Dilarang menyalin, mengubah, menyebarkan, atau menjual tanpa izin tertulis. Lihat LICENSE.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as U from '../uang.js';
test('rupiah tanpa sen', () => { U.pakaiUang('IDR'); assert.equal(U.rp(15000), 'Rp15.000'); assert.equal(U.rp(-5), '−Rp5'); assert.deepEqual(U.susun('1.250.0007'), { n: 12500007, teks: '12.500.007' }); assert.deepEqual(U.susun('-300'), { n: -300, teks: '-300' }); assert.equal(U.susun('').teks, ''); });
test('dolar dengan sen, koma dari papan ketik Indonesia diterima', () => { U.pakaiUang('USD'); assert.equal(U.rp(15), '$15'); assert.equal(U.rp(1234.5), '$1,234.50'); assert.deepEqual(U.susun('1234,'), { n: 1234, teks: '1,234.' }); assert.deepEqual(U.susun('1,234.567'), { n: 1234.56, teks: '1,234.56' }); });
test('12 mata uang, kode tidak dikenal kembali ke rupiah', () => { assert.equal(new Set(U.MATA.map(m => m.id)).size, 12); U.pakaiUang('XXX'); assert.equal(U.uang.id, 'IDR'); assert.ok(U.MATA.every(m => m.koin.length < 4)); });
