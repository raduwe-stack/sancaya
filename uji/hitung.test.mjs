// Sancaya. Hak cipta (c) 2026 VRATA. Dilarang menyalin, mengubah, menyebarkan, atau menjual tanpa izin tertulis. Lihat LICENSE.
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
test('sen dijumlahkan tanpa sisa pembulatan', () => {
  const d = dasar({ akun: [{ id: 'd', awal: 0 }] }); d.tx = [.1, .2, 15.5].map(jml => ({ jenis: 'masuk', akun: 'd', tgl: '2026-12-30', jml }));
  assert.equal(H.saldo(d, d.akun[0]), 15.8);
});
// Contoh dari pembahasan: gaji 4 juta, B 1,5 juta, C 500 ribu, A 2 juta
const tiga = () => { const d = dasar({ akun: [{ id: 'a', nama: 'A', awal: 0, peran: 'bekal' }, { id: 'b', nama: 'B', awal: 0, peran: 'cadangan' }, { id: 'c', nama: 'C', awal: 0, peran: 'sarang' }] }); const t = (tgl, jenis, akun, jml, x = {}) => d.tx.push({ id: id(), tgl, jenis, akun, jml, kat: 'makan', ...x });
  t('2026-12-25', 'masuk', 'a', 4000000); t('2026-12-25', 'transfer', 'a', 1500000, { ke: 'b' }); t('2026-12-25', 'transfer', 'a', 500000, { ke: 'c' }); return { d, t }; };
test('patokan: bekal dibagi jumlah hari, hari hemat mendapat emas', () => {
  const { d, t } = tiga(); t('2026-12-25', 'keluar', 'a', 60000); t('2026-12-26', 'keluar', 'a', 110000); t('2026-12-27', 'keluar', 'b', 800000);
  const j = H.jejak(d, '2026-12-28'); assert.equal(j.N, 31); assert.equal(j.n, 4); assert.equal(j.hari[0].patokan, 64000); assert.equal(j.bekal, 1830000);
  assert.deepEqual(j.hari.slice(0, 4).map(h => h.jenis), ['emas', 'lebih', 'emas', 'emas']); // kost dibayar dari cadangan, jadi hari ke-3 tetap hemat
  assert.equal(j.hari[1].lebih, 46000); assert.equal(j.hari[2].patokan, H.sen(64000 - 46000 / 29)); assert.equal(j.emas, 2); assert.equal(j.hari[10].jenis, 'nanti');
});
test('kejadian tak terduga: jatah besok, bagi rata, atau cadangan', () => {
  const a = tiga(); a.t('2026-12-26', 'keluar', 'a', 110000); a.d.duga = { '2026-12-26': 'besok' }; let j = H.jejak(a.d, '2026-12-28');
  assert.deepEqual(j.hari.slice(1, 4).map(h => h.patokan), [64000, 18000, 64000]); assert.equal(j.hari[1].jenis, 'perak');
  const b = tiga(); b.t('2026-12-26', 'keluar', 'a', 110000); b.t('2026-12-26', 'transfer', 'b', 46000, { ke: 'a', duga: true }); b.d.duga = { '2026-12-26': 'cadangan' }; j = H.jejak(b.d, '2026-12-28');
  assert.deepEqual(j.hari.slice(1, 4).map(h => h.patokan), [64000, 64000, 64000]); assert.equal(j.hari[1].lebih, 0);
});
test('patokan sendiri dan akhir pekan berlaku mulai tanggal disimpan', () => {
  const { d } = tiga(); d.set.patokan = [{ tgl: '2026-12-27', hari: 50000, pekan: 100000 }]; const j = H.jejak(d, '2026-12-28'); // 27 Des 2026 hari Minggu
  assert.deepEqual(j.hari.slice(1, 4).map(h => h.patokan), [64000, 100000, 50000]);
});
test('bekal menipis: patokan tidak boleh melebihi uang yang tersisa', () => { const { d, t } = tiga(); t('2026-12-26', 'keluar', 'a', 1970000); const j = H.jejak(d, '2026-12-28'); assert.equal(j.hari[3].patokan, 0); const k = tiga(); k.t('2027-01-16', 'keluar', 'a', 2000000); k.t('2027-01-17', 'transfer', 'b', 400000, { ke: 'a' }); assert.ok(H.jejak(k.d, '2027-01-17').hari[23].patokan <= 50000); });
test('cadangan: tagihan dan cicilan dikunci, sisanya aman diambil', () => {
  const { d, t } = tiga(); t('2026-12-27', 'keluar', 'b', 800000); d.ulang = [{ id: 'u', nama: 'Pulsa', jml: 100000, jenis: 'keluar', akun: 'b', pola: 'bulan', mulai: '2026-12-10', terakhir: '2026-12-10', aktif: true }];
  let c = H.cadangan(d, '2026-12-28'); assert.deepEqual([c.isi, c.kunci, c.aman], [700000, 100000, 600000]);
  d.pinjam = [{ id: 'p', jenis: 'cicilan', nama: 'Paylater', jml: 300000, kali: 3, tgl: '2026-12-20', tempo: '2027-01-06' }]; c = H.cadangan(d, '2026-12-28'); assert.equal(c.aman, 300000);
});
test('pinjaman: sisa, jatuh tempo berikutnya, dan lunas dihitung dari pembayaran', () => {
  const { d, t } = tiga(); d.pinjam = [{ id: 'p', jenis: 'cicilan', nama: 'P', jml: 300000, kali: 3, tgl: '2026-12-20', tempo: '2027-01-31' }, { id: 's', jenis: 'sebentar', nama: 'Andi', jml: 50000, tgl: '2026-12-28', tempo: '2026-12-29' }];
  t('2026-12-28', 'pinjam', 'a', 50000, { pinjam: 's' }); assert.equal(H.saldoPeran(d, 'bekal'), 2050000); assert.equal(H.keluar(d.tx), 0); assert.equal(H.masuk(d.tx), 4000000);
  assert.equal(H.belumLunas(d).reduce((a, x) => a + x.sisa, 0), 950000); t('2026-12-29', 'bayar', 'a', 50000, { pinjam: 's' }); t('2027-01-31', 'keluar', 'b', 300000, { pinjam: 'p' });
  const l = H.belumLunas(d); assert.equal(l.length, 1); assert.equal(l[0].kali, 2); assert.equal(l[0].tempo, '2027-02-28'); assert.equal(H.keluar(d.tx), 300000);
});
test('tabungan: sisa saat gajian milik periode lama, Sanca tumbuh, tidak pernah mengecil', () => {
  const { d, t } = tiga(); t('2027-01-25', 'masuk', 'a', 4000000, { mulai: true }); t('2027-01-25', 'transfer', 'a', 200000, { ke: 'c', sisa: true }); t('2027-01-25', 'transfer', 'b', 600000, { ke: 'c', sisa: true }); t('2027-01-25', 'transfer', 'a', 500000, { ke: 'c' });
  const l = H.tabungan(d, '2027-01-30'); assert.deepEqual(l.map(x => [x.tabung, x.tutup]), [[1300000, true], [500000, false]]); assert.equal(H.tumbuh(d, '2027-01-30'), 1);
});
test('naga: 12 periode menurut bulan gajian, menetas 31 Desember, menunggu kalau gaji Desember terlambat', () => {
  const { d, t } = tiga(); for (let i = 1; i <= 11; i++) t(H.tanggalBulan(2026, 11 + i, 25), 'masuk', 'a', 1, { mulai: true });
  let n = H.daftarNaga(d, '2027-12-31')[0]; assert.equal(n.tahun, 2027); assert.equal(n.ruas.length, 11); assert.equal(n.siap, false); assert.equal(n.telat, true);
  t('2027-12-23', 'masuk', 'a', 1, { mulai: true }); assert.equal(H.daftarNaga(d, '2027-12-30').find(x => x.tahun === 2027).siap, false); n = H.daftarNaga(d, '2027-12-31').find(x => x.tahun === 2027);
  assert.equal(n.siap, true); assert.deepEqual(n.ruas.map(x => x.bulan), [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]); assert.equal(n.total, 500000);
});
test('riwayat lama digabung tanpa mengubah saldo, tidak dobel, akun baru ditambahkan', () => {
  const { d } = tiga(), r = { jenis: 'riwayat', akun: [{ id: 'mandiri', nama: 'a', awal: 100, warna: '#5427D6', peran: 'bekal' }, { id: 'krom', nama: 'Krom', awal: 0, warna: '#5427D6', peran: 'sarang' }], kategori: [{ id: 'makan', nama: 'Makan & minum', jenis: 'keluar', warna: '#5427D6' }, { id: 'hiburan', nama: 'Hiburan', jenis: 'keluar', warna: '#5427D6' }], tabungLama: { '2026-11-25': 2000 },
    tx: [{ id: 'r1', tgl: '2026-11-25', jenis: 'masuk', akun: 'mandiri', jml: 9000, mulai: true, kat: 'makan' }, { id: 'r2', tgl: '2026-11-26', jenis: 'transfer', akun: 'mandiri', ke: 'krom', jml: 2000 }, { id: 'r3', tgl: '2026-12-26', jenis: 'keluar', akun: 'mandiri', jml: 5, kat: 'hiburan' }] };
  assert.ok(H.riwayatSah(r)); const s = H.saldo(d, d.akun[0]); assert.deepEqual(H.gabungRiwayat(d, r), { jumlah: 2, akun: 1 }); assert.equal(H.saldo(d, d.akun[0]), s); assert.equal(H.saldo(d, d.akun.find(a => a.nama === 'Krom')), 2000);
  assert.equal(H.gabungRiwayat(d, r).jumlah, 0); assert.ok(d.tx.every(x => d.akun.some(a => a.id === x.akun))); assert.equal(H.tabungan(d, '2026-12-28')[0].tabung, 2000);
});
test('nama dasar, saran nama, dan perapian tidak mengubah jumlah', () => {
  const { d } = tiga(); d.kategori = [['sehat', 'Kesehatan'], ['jajan', 'Jajanan'], ['darurat', 'Darurat']].map(([id, nama]) => ({ id, nama, jenis: 'keluar', warna: '#5427D6' })); const a = d.akun[0].id, t = (id, cat, kat, jml) => ({ id, tgl: '2026-12-27', jenis: 'keluar', akun: a, jml, cat, kat });
  d.tx.push(t('n1', 'Hydro coco ', 'sehat', 8000), t('n2', 'Hydro Coco, sakit', 'sehat', 9000), t('n3', 'You c1000', 'jajan', 7000), t('n4', 'hutang', 'darurat', 10));
  const l = H.daftarNama(d, 'keluar', '2026-12-28'); assert.equal(H.cariNama(l, 'hyd')[0].kat, 'sehat'); assert.equal(l.find(x => x.kunci === 'hydro coco').n, 6);
  const f = { v: 1, jenis: 'rapikan', kategori: [{ id: 'bank', nama: 'Biaya bank', jenis: 'keluar', warna: '#5427D6' }], ganti: [['Kesehatan', 'Kesehatan & stamina']], hapus: ['Darurat'], nama: { sehat: 'Kesehatan', jajan: 'Jajanan' }, aturan: [{ dari: 'hydro coco', kat: 'sehat', cat: 'Hydro Coco', ke: 'sehat' }, { dari: 'you c1000', kat: 'jajan', cat: 'You C1000', ke: 'sehat' }] };
  assert.ok(H.rapikanSah(f)); const s = H.saldoTotal(d), r = H.rencanaRapi(d, f); assert.equal(r.length, 2); H.rapikan(d, f, r); assert.equal(H.saldoTotal(d), s);
  assert.deepEqual(d.tx.filter(x => /^n[123]/.test(x.id)).map(x => [x.cat, x.kat]), [['Hydro Coco', 'sehat'], ['Hydro Coco, sakit', 'sehat'], ['You C1000', 'sehat']]); assert.equal(H.rencanaRapi(d, f).length, 0);
  assert.equal(d.kategori.find(k => k.id === 'sehat').nama, 'Kesehatan & stamina'); assert.ok(d.kategori.find(k => k.id === 'darurat').arsip); assert.ok(d.kategori.some(k => k.id === 'bank'));
});

test('kategori dibaca dari keterangan, nama yang sama, lalu kata kunci', () => {
  const K = (id, nama) => ({ id, nama, jenis: 'keluar' }), kat = [K('makan', 'Makan & minum'), K('jajan', 'Jajanan'), K('transport', 'Transportasi'), K('keluarga', 'Keluarga'), K('hiburan', 'Hiburan'), K('sembako', 'Sembako')];
  const T = (cat, k) => ({ id: cat + k, tgl: '2026-12-01', jenis: 'keluar', akun: 'a', jml: 1, cat, kat: k });
  const d = { kategori: kat, tx: [T('Sate ayam', 'makan'), T('Sate ayam, keluarga', 'keluarga'), T('Sate ayam, keluarga', 'keluarga'), T('Kopi zeta', 'jajan'), T('Roti zeta', 'jajan')] }, l = H.daftarNama(d, 'keluar', '2026-12-28');
  const b = s => { const r = H.bacaKategori(l, kat, 'keluar', s); return r.kat + (r.yakin ? '' : '?'); };
  assert.equal(b('Sate ayam'), 'makan'); assert.equal(b('Sate ayam, keluarga'), 'keluarga'); assert.equal(b('Bakso , Keluarga'), 'keluarga'); assert.equal(b('Sate ayam, Madiun'), 'makan');
  assert.equal(b('Tiket konser'), 'hiburan?'); assert.equal(b('Karcis bus Solo'), 'transport?'); assert.equal(b('Kereta api'), 'transport?'); assert.equal(b('Tiket'), '?'); assert.equal(b('Es zeta'), 'jajan?'); assert.equal(b('Nasi telur'), 'makan?'); assert.equal(b('Telur ayam'), 'sembako?'); assert.equal(b('Zeta'), 'jajan?'); assert.equal(b('Qwerty'), '?');
  assert.equal(H.tebakKunci('Baju', kat), ''); // kategori yang tidak dimiliki tidak ditebak
});

test('bulan kalender berganti sendiri tiap tanggal 1 tanpa mengubah periode gajian', () => {
  const d = dasar({ set: { tglGaji: 1, periodeAwal: '2026-12-01', kalender: true } });
  assert.deepEqual(H.periode(d, '2026-12-31', '2026-12-31'), { awal: '2026-12-01', akhir: '2026-12-31', kira: '2027-01-01', buka: true });
  assert.equal(H.isiBulan(d, '2026-12-31'), 0); assert.equal(H.isiBulan(d, '2027-03-05'), 3); assert.equal(H.isiBulan(d, '2027-03-31'), 0);
  assert.deepEqual(H.awalPeriode(d), ['2026-12-01', '2027-01-01', '2027-02-01', '2027-03-01']);
  assert.equal(H.periode(d, '2027-02-10', '2027-03-05').akhir, '2027-02-28'); assert.equal(H.periode(d, '2027-03-05', '2027-03-05').kira, '2027-04-01');
  // beralih ke gajian: bulan yang sudah lewat tetap
  delete d.set.kalender; d.set.tglGaji = 28; d.tx.push({ id: 'g', tgl: '2027-03-28', jenis: 'masuk', akun: d.akun[0].id, jml: 1, kat: 'gaji', mulai: true });
  assert.equal(H.isiBulan(d, '2027-06-01'), 0); assert.equal(H.periode(d, '2027-03-05', '2027-03-28').akhir, '2027-03-27'); assert.equal(H.periode(d, '2027-03-28', '2027-03-28').kira, '2027-04-28');
  // pengguna yang telanjur memakai tanggal 25 dan belum mencatat gaji
  const e = dasar(); H.pakaiKalender(e, '2026-12-31'); assert.deepEqual(H.awalPeriode(e), ['2026-12-01']); assert.equal(H.periode(e, '2026-12-31', '2026-12-31').kira, '2027-01-01');
  // sudah punya periode gaji: yang lama tetap, tanggal 1 berikutnya memulai periode baru
  const f = dasar({ tx: [{ id: 'g', tgl: '2026-12-25', jenis: 'masuk', akun: 'a', jml: 1, kat: 'gaji', mulai: true }] }); H.pakaiKalender(f, '2027-01-03'); assert.deepEqual(H.awalPeriode(f), ['2026-12-25', '2027-01-01']);
});

test('awal periode bisa diganti selama bukan dari transaksi gaji', () => {
  const k = '2026-12-31', d = dasar(); d.set.tglGaji = 28;
  assert.equal(H.ubahAwal(d, '2026-12-28', k), true); assert.deepEqual(H.awalPeriode(d), ['2026-12-28']); assert.equal(H.periode(d, k, k).kira, '2027-01-28');
  assert.equal(H.ubahAwal(d, '2027-01-02', k), false); assert.equal(H.ubahAwal(d, '', k), false);
  const b = dasar({ set: { tglGaji: 1, periodeAwal: '2026-11-01', bulan: ['2026-12-01'] } });
  assert.equal(H.ubahAwal(b, '2026-11-01', k), false); assert.equal(H.ubahAwal(b, '2026-12-20', k), true); assert.deepEqual(H.awalPeriode(b), ['2026-11-01', '2026-12-20']);
  const g = dasar({ tx: [{ id: 'g', tgl: '2026-12-25', jenis: 'masuk', akun: 'a', jml: 1, kat: 'gaji', mulai: true }] });
  assert.equal(H.awalDariGaji(g), true); assert.equal(H.ubahAwal(g, '2026-12-20', k), false); assert.deepEqual(H.awalPeriode(g), ['2026-12-25']);
});

test('kalender bulan dan saringan transaksi', () => {
  assert.deepEqual(H.bulanIni('2027-02-14'), { awal: '2027-02-01', akhir: '2027-02-28' }); assert.deepEqual(H.bulanIni('2026-12-31'), { awal: '2026-12-01', akhir: '2026-12-31' });
  const X = (id, jenis, akun, jml, kat, l = {}) => ({ id, tgl: '2026-12-05', jenis, akun, jml, kat, cat: '', ...l });
  const l = [X('1', 'keluar', 'a', 100, 'jajan'), X('2', 'keluar', 'b', 50, 'jajan'), X('3', 'keluar', 'a', 90, 'sembako', { rinci: [{ nama: 'x', kat: 'jajan', jml: 30 }, { nama: 'y', kat: 'sembako', jml: 60 }] }), X('4', 'masuk', 'a', 500, 'gaji'), X('5', 'transfer', 'a', 200, undefined, { ke: 'b' })];
  const s = z => { const r = H.saringTx(l, z); return [r.map(x => x.id).join(''), H.ringkasTx(r, z)]; };
  assert.deepEqual(s({ kat: 'jajan' }), ['123', { n: 3, keluar: 180, masuk: 0, tMasuk: 0, tKeluar: 0 }]);
  assert.deepEqual(s({ kat: 'jajan', akun: 'a' }), ['13', { n: 2, keluar: 130, masuk: 0, tMasuk: 0, tKeluar: 0 }]);
  assert.deepEqual(s({ akun: 'b' }), ['25', { n: 2, keluar: 50, masuk: 0, tMasuk: 200, tKeluar: 0 }]);
  assert.deepEqual(s({ akun: 'a' })[1], { n: 4, keluar: 190, masuk: 500, tMasuk: 0, tKeluar: 200 });
  assert.equal(H.polaTanggal({ tx: l }, '2027-01-01'), null);
  assert.deepEqual(H.polaTanggal({ tx: ['2026-10-07', '2026-11-07', '2026-12-07'].map((tgl, i) => ({ tgl, jenis: 'keluar', jml: 30 * (i + 1) })) }, '2027-01-01'), { bulan: 3, tgl: 7, rata: 60 });
});
