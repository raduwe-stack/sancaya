// Jalankan: node --test "uji/*.test.mjs"
import test from 'node:test';
import assert from 'node:assert/strict';
import * as H from '../hitung.js';

const dasar = (x = {}) => ({
  akun: [{ id: 'd', nama: 'Dompet', awal: 100000, warna: '#A5E1FA' }, { id: 'm', nama: 'Mandiri', awal: 0, warna: '#5427D6' }],
  kategori: [['makan', 'Makan & minum'], ['jajan', 'Jajanan'], ['sembako', 'Sembako'], ['rokok', 'Rokok'], ['rawat', 'Perawatan diri'], ['lain', 'Lainnya']].map(([id, nama]) => ({ id, nama, jenis: 'keluar', warna: '#5427D6' })),
  tx: [], ulang: [], ingat: {}, set: { tglGaji: 25, periodeAwal: '2026-12-25' }, ...x
});
let n = 0; const id = () => 'x' + ++n;

test('saldo: transfer memindahkan, tidak mengubah total', () => {
  const d = dasar(); d.tx = [{ jenis: 'masuk', akun: 'm', jml: 4000000, tgl: '2026-12-25' }, { jenis: 'transfer', akun: 'm', ke: 'd', jml: 200000, tgl: '2026-12-28' }, { jenis: 'keluar', akun: 'd', jml: 5000, tgl: '2026-12-30' }, { jenis: 'koreksi', akun: 'd', jml: -1000, tgl: '2026-12-30' }];
  assert.equal(H.saldo(d, d.akun[0]), 294000); assert.equal(H.saldo(d, d.akun[1]), 3800000); assert.equal(H.saldoTotal(d), 4094000);
  assert.equal(H.keluar(d.tx), 5000);
});
test('periode: gaji maju dan mundur', () => {
  const d = dasar(); d.tx = [{ mulai: true, tgl: '2027-01-22', jenis: 'masuk', akun: 'm', jml: 1 }, { mulai: true, tgl: '2027-02-26', jenis: 'masuk', akun: 'm', jml: 1 }];
  const k = '2027-03-01';
  assert.deepEqual([H.periode(d, '2026-12-30', k).awal, H.periode(d, '2026-12-30', k).akhir], ['2026-12-25', '2027-01-21']);
  assert.deepEqual([H.periode(d, '2027-02-25', k).awal, H.periode(d, '2027-02-25', k).akhir], ['2027-01-22', '2027-02-25']);
  const p = H.periode(d, k, k); assert.equal(p.awal, '2027-02-26'); assert.equal(p.kira, '2027-03-25'); assert.equal(p.buka, true);
});
test('periode: gaji terlambat, periode lama terus berjalan', () => {
  const p = H.periode(dasar(), '2027-01-28', '2027-01-28');
  assert.equal(p.awal, '2026-12-25'); assert.equal(p.akhir, '2027-01-28'); assert.equal(p.kira, '2027-01-25');
  const q = H.periode(dasar(), '2026-12-30', '2026-12-30'); assert.equal(q.akhir, '2027-01-24'); assert.equal(H.panjang(q), 31);
});
test('periode sebelum aplikasi dipakai mengikuti kalender, tanpa celah', () => {
  const d = dasar({ set: { tglGaji: 25, periodeAwal: '2026-12-23' } });
  const p = H.periode(d, '2026-12-22', '2026-12-30'); assert.deepEqual([p.awal, p.akhir], ['2026-11-25', '2026-12-22']);
  const q = H.periode(d, '2026-11-24', '2026-12-30'); assert.deepEqual([q.awal, q.akhir], ['2026-10-25', '2026-11-24']);
  let t = '2027-01-10'; for (let i = 0; i < 12; i++) { const r = H.periode(d, t, '2027-01-10'), s = H.periode(d, H.tambahHari(r.awal, -1), '2027-01-10'); assert.equal(H.tambahHari(s.akhir, 1), r.awal); t = s.awal; }
});
test('berulang tanggal 31: Februari ke 28, Maret kembali ke 31', () => {
  const u = { mulai: '2026-12-31', pola: 'bulan' };
  assert.deepEqual(H.jadwal(u, '2026-12-31', '2027-04-30'), ['2027-01-31', '2027-02-28', '2027-03-31', '2027-04-30']);
  assert.deepEqual(H.jadwal({ mulai: '2028-01-30', pola: 'bulan' }, '2028-01-30', '2028-03-01'), ['2028-02-29']);
});
test('berulang mingguan', () => assert.deepEqual(H.jadwal({ mulai: '2026-12-30', pola: 'minggu' }, '2026-12-30', '2027-01-14'), ['2027-01-06', '2027-01-13']));
test('berulang tidak dobel, bisa dilewati, dan jeda tidak menumpuk', () => {
  const u = { id: 'u', nama: 'Listrik', jml: 150000, jenis: 'keluar', akun: 'm', kat: 'lain', pola: 'bulan', mulai: '2026-12-05', terakhir: '2026-12-05', aktif: true };
  const d = dasar({ ulang: [u] });
  assert.equal(H.jalankanBerulang(d, '2027-01-05', id).length, 1); assert.equal(H.jalankanBerulang(d, '2027-01-05', id).length, 0);
  assert.equal(H.berikutnya(u), '2027-02-05'); u.lewati = ['2027-02-05']; assert.equal(H.berikutnya(u), '2027-03-05');
  assert.equal(H.jalankanBerulang(d, '2027-02-10', id).length, 0); assert.equal(H.jalankanBerulang(d, '2027-03-06', id).length, 1);
  u.aktif = false; assert.equal(H.jalankanBerulang(d, '2027-08-01', id).length, 0);
  assert.equal(d.tx.length, 2);
});
test('jam HP mundur tidak menghasilkan transaksi dobel', () => {
  const d = dasar({ ulang: [{ id: 'u', nama: 'A', jml: 1, jenis: 'keluar', akun: 'm', pola: 'bulan', mulai: '2026-12-05', terakhir: '2026-12-05', aktif: true }] });
  H.jalankanBerulang(d, '2027-01-06', id); H.jalankanBerulang(d, '2027-01-02', id); H.jalankanBerulang(d, '2027-01-06', id);
  assert.equal(d.tx.length, 1);
});
test('tagihan sebelum gajian berikutnya', () => {
  const b = (nama, mulai, aktif = true) => ({ id: nama, nama, jml: 1000, jenis: 'keluar', pola: 'bulan', mulai, terakhir: '2026-12-30', aktif });
  const d = dasar({ ulang: [b('a', '2026-12-05'), b('b', '2026-12-10'), b('c', '2026-12-31'), b('d', '2026-12-15', false), b('e', '2026-12-26')] });
  assert.deepEqual(H.tagihanDatang(d, H.periode(d, '2026-12-30', '2026-12-30'), '2026-12-30').map(x => x.tgl).sort(), ['2026-12-31', '2027-01-05', '2027-01-10']);
});
const ALFA = { toko: 'Alfamart', tanggal: '2026-12-29', total: 159200, bayar: 'DEBIT MANDIRI-MANDIRI', barang: [['Quaker vanila', 1, 28200, 9500, 'Sembako'], ['Sampoerna 16', 1, 38900, 0, 'Rokok'], ['Sedaap goreng', 3, 12900, 800, 'Sembako'], ['Sedaap soto', 2, 6400, 0, 'Sembako'], ['Biskuit lemon', 2, 22000, 3000, 'Jajanan'], ['Sensodyne', 1, 22000, 7100, 'Perawatan diri'], ['Sarden ABC', 2, 27800, 0, 'Sembako'], ['Oral-B', 1, 14700, -3800, 'Perawatan diri'], ['Kantong', 1, 500, 0, 'tidak ada'], ['Hydrococo', 1, 16200, 6200, 'Jajanan']].map(([nama, jumlah, total, diskon, kategori]) => ({ nama, jumlah, total, diskon, kategori })) };
test('nota Alfamart: diskon dipotong, jumlah cocok, akun terbaca', () => {
  const d = dasar(), r = H.rapikanNota(ALFA, d, '2026-12-30');
  assert.equal(H.jumlahNota(r), 159200); assert.equal(r.akun, 'm'); assert.equal(r.tglRagu, false);
  const k = Object.fromEntries(H.perKategori([{ jenis: 'keluar', jml: 159200, rinci: r.item }]).map(x => [x.kat, x.jml]));
  assert.deepEqual(k, { sembako: 65000, rokok: 38900, jajan: 29000, rawat: 25800, lain: 500 });
});
test('nota: QRIS tidak menebak akun, koreksi lama diingat, tanggal aneh ditandai', () => {
  const d = dasar(); d.ingat[H.kunciBarang('Nutrisari WDANK')] = 'makan';
  const r = H.rapikanNota({ toko: 'Surya', tanggal: '2027-12-30', total: 20400, bayar: 'QR Mandiri', barang: [{ nama: 'NUTRISARI wdank', jumlah: 2, total: 20400, diskon: 0, kategori: 'Jajanan' }] }, d, '2026-12-30');
  assert.equal(r.akun, ''); assert.equal(r.item[0].kat, 'makan'); assert.equal(r.tglRagu, true); assert.equal(r.tgl, '2026-12-30');
  d.tx.push({ id: 'a', jenis: 'keluar', akun: 'd', tgl: '2026-12-30', jml: 20400 }); assert.ok(H.notaGanda(d, r)); assert.ok(!H.notaGanda(d, { ...r, id: 'a' }));
});
test('urutan kategori: sering dipakai lalu abjad', () => {
  const d = dasar(); d.tx = [{ jenis: 'keluar', akun: 'd', jml: 1, kat: 'rokok', tgl: '2026-12-30' }];
  assert.equal(H.urutKategori(d, 'keluar', 'sering', '2026-12-30')[0].id, 'rokok');
  assert.deepEqual(H.urutKategori(d, 'keluar', 'abjad', '2026-12-30').map(k => k.nama), ['Jajanan', 'Lainnya', 'Makan & minum', 'Perawatan diri', 'Rokok', 'Sembako']);
});
test('cadangan rusak ditolak', () => {
  assert.ok(H.dataSah(dasar())); assert.ok(!H.dataSah({})); assert.ok(!H.dataSah(null)); const j = dasar(); j.akun[0].warna = 'red"><b>'; assert.ok(!H.dataSah(j));
  assert.ok(!H.dataSah(dasar({ tx: [{ id: 'a', tgl: '2026-12-30', jml: 5, akun: 'hilang', jenis: 'keluar' }] })));
});
test('jejak: jumlah hari, hari ini, dan hari boros', () => {
  const d = dasar(); d.tx = [['2026-12-25', 50000], ['2026-12-27', 50000], ['2026-12-28', 400000]].map(([tgl, jml]) => ({ jenis: 'keluar', akun: 'd', tgl, jml, kat: 'makan' }));
  const j = H.jejak(d, '2026-12-30'); assert.equal(j.n, 6); assert.equal(j.N, 31); assert.equal(j.hari[3], 400000); assert.ok(j.kuat[3] >= .68 && j.kuat[0] < .24 && j.kuat[1] === 0);
  const t = H.jejak(d, '2027-01-28'); assert.equal(t.n, 35); assert.equal(t.N, 35); // gaji terlambat: jalurnya memanjang
});
test('sen dijumlahkan tanpa sisa pembulatan', () => {
  const d = dasar({ akun: [{ id: 'd', awal: 0 }] }); d.tx = [.1, .2, 15.5].map(jml => ({ jenis: 'masuk', akun: 'd', tgl: '2026-12-30', jml }));
  assert.equal(H.saldo(d, d.akun[0]), 15.8);
});
