// Sancaya v1.0.0 - semua hitungan (tanpa tampilan), supaya bisa diuji terpisah: node --test "uji/*.test.mjs"
// Tanggal selalu berupa teks 'YYYY-MM-DD'. Uang berupa angka dalam satuan mata uangnya, paling banyak dua angka di belakang koma.

const HARI = 864e5;
export const keHari = t => { const [y, m, d] = t.split('-').map(Number); return Math.round(Date.UTC(y, m - 1, d) / HARI); };
export const dariHari = n => new Date(n * HARI).toISOString().slice(0, 10);
export const tambahHari = (t, n) => dariHari(keHari(t) + n);
export const selisih = (a, b) => keHari(b) - keHari(a);
export const hariMinggu = t => (new Date(keHari(t) * HARI).getUTCDay() + 6) % 7; // 0 = Senin
export const hariIni = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

// Tanggal ke-`hari` pada bulan tertentu; kalau tidak ada (31 Februari), dipakai hari terakhir bulan itu
export function tanggalBulan(tahun, bulan0, hari) {
  const y = tahun + Math.floor(bulan0 / 12), m = ((bulan0 % 12) + 12) % 12;
  const akhir = new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
  return `${y}-${String(m + 1).padStart(2, '0')}-${String(Math.min(hari, akhir)).padStart(2, '0')}`;
}

/* ---------- Saldo ---------- */
// Penjumlahan sen dirapikan supaya 0,1 + 0,2 tetap 0,3
export const sen = n => Math.round(n * 100) / 100;
// Pengaruh satu transaksi pada satu akun
export function pengaruh(x, akun) {
  if (x.jenis === 'transfer') return (x.ke === akun ? x.jml : 0) - (x.akun === akun ? x.jml : 0);
  if (x.akun !== akun) return 0;
  return x.jenis === 'keluar' ? -x.jml : x.jml; // masuk selalu positif, koreksi boleh minus
}
export const saldo = (data, akun) => sen(data.tx.reduce((a, x) => a + pengaruh(x, akun.id), akun.awal || 0));
export const saldoTotal = data => sen(data.akun.filter(a => !a.arsip).reduce((s, a) => s + saldo(data, a), 0));

/* ---------- Periode gaji ---------- */
// Awal periode berasal dari gaji yang ditandai `mulai`, ditambah satu tanggal dari pengaturan awal.
export function awalPeriode(data) {
  const s = new Set(data.tx.filter(x => x.mulai).map(x => x.tgl));
  if (data.set.periodeAwal) s.add(data.set.periodeAwal);
  return [...s].sort();
}
// Perkiraan gajian berikutnya: tanggal gaji pertama yang jaraknya minimal 15 hari dari awal periode
export function perkiraanGaji(awal, tglGaji) {
  const [y, m] = awal.split('-').map(Number);
  for (let i = 0; i < 4; i++) { const t = tanggalBulan(y, m - 1 + i, tglGaji); if (selisih(awal, t) >= 15) return t; }
}
// Periode yang memuat tanggal t: { awal, akhir, kira, buka }
export function periode(data, t, kini) {
  const g = data.set.tglGaji, s = awalPeriode(data);
  let i = -1; s.forEach((x, j) => { if (x <= t) i = j; });
  if (i >= 0) {
    const awal = s[i], kira = perkiraanGaji(awal, g);
    if (i < s.length - 1) return { awal, akhir: tambahHari(s[i + 1], -1), kira: s[i + 1], buka: false };
    // Periode terakhir terus berjalan sampai gaji berikutnya dicatat
    const batas = [tambahHari(kira, -1), kini, t].sort().pop();
    return { awal, akhir: batas, kira, buka: true };
  }
  // Sebelum periode pertama: mengikuti tanggal gaji di kalender
  const [y, m] = t.split('-').map(Number);
  let awal = tanggalBulan(y, m - 1, g); if (awal > t) awal = tanggalBulan(y, m - 2, g);
  const [ay, am] = awal.split('-').map(Number);
  let lanjut = tanggalBulan(ay, am, g); if (s[0] && s[0] < lanjut) lanjut = s[0];
  return { awal, akhir: tambahHari(lanjut, -1), kira: lanjut, buka: false };
}
export const panjang = p => selisih(p.awal, p.akhir) + 1;
export const dalam = (data, p) => data.tx.filter(x => x.tgl >= p.awal && x.tgl <= p.akhir);

/* ---------- Rekap ---------- */
export const keluar = l => sen(l.reduce((a, x) => a + (x.jenis === 'keluar' ? x.jml : 0), 0));
export const masuk = l => sen(l.reduce((a, x) => a + (x.jenis === 'masuk' ? x.jml : 0), 0));
// Belanja dari nota dibagi ke kategori tiap barangnya
export const pecah = x => x.rinci && x.rinci.length ? x.rinci.map(r => ({ kat: r.kat, jml: r.jml, nama: r.nama })) : [{ kat: x.kat, jml: x.jml, nama: x.cat }];
export function perKategori(l) {
  const m = new Map();
  l.filter(x => x.jenis === 'keluar').forEach(x => pecah(x).forEach(r => m.set(r.kat, (m.get(r.kat) || 0) + r.jml)));
  return [...m].map(([kat, jml]) => ({ kat, jml: sen(jml) })).filter(r => r.jml).sort((a, b) => b.jml - a.jml);
}
export function perHari(l, p) {
  const h = Array(panjang(p)).fill(0);
  l.forEach(x => { if (x.jenis === 'keluar') h[selisih(p.awal, x.tgl)] += x.jml; });
  return h.map(sen);
}
// Hari yang sudah berjalan, untuk rata-rata per hari
export const hariJalan = (p, kini) => Math.max(1, selisih(p.awal, p.buka && kini < p.akhir ? kini : p.akhir) + 1);
export function pakaiKategori(data, id) {
  return data.tx.filter(x => pecah(x).some(r => r.kat === id)).length + data.ulang.filter(u => u.kat === id).length;
}
// Paling sering dipakai 90 hari terakhir di depan; sisanya menurut abjad
export function urutKategori(data, jenis, cara, kini, T = x => x, bhs = 'id') {
  const sejak = tambahHari(kini, -90), n = {};
  if (cara !== 'abjad') data.tx.forEach(x => { if (x.tgl >= sejak && x.jenis === jenis) new Set(pecah(x).map(r => r.kat)).forEach(k => { n[k] = (n[k] || 0) + 1; }); });
  return data.kategori.filter(k => k.jenis === jenis && !k.arsip).sort((a, b) => (n[b.id] || 0) - (n[a.id] || 0) || T(a.nama).localeCompare(T(b.nama), bhs));
}

/* ---------- Transaksi berulang ---------- */
// Semua jadwal sesudah `dari` sampai dengan `sampai`
export function jadwal(u, dari, sampai) {
  const h = [];
  if (u.pola === 'minggu') {
    let n = keHari(u.mulai); const d = keHari(dari); if (d >= n) n += (Math.floor((d - n) / 7) + 1) * 7;
    for (; n <= keHari(sampai); n += 7) h.push(dariHari(n));
    return h;
  }
  const [y, m, d] = u.mulai.split('-').map(Number), [dy, dm] = dari.split('-').map(Number);
  let i = Math.max(0, (dy - y) * 12 + (dm - m));
  for (; ; i++) { const t = tanggalBulan(y, m - 1 + i, d); if (t > sampai) break; if (t > dari && t >= u.mulai) h.push(t); }
  return h;
}
export function berikutnya(u) {
  for (const t of jadwal(u, u.terakhir, tambahHari(u.terakhir, 800))) if (!(u.lewati || []).includes(t)) return t;
}
// Mencatat yang sudah jatuh tempo. Mengubah `data`, mengembalikan transaksi yang dibuat.
export function jalankanBerulang(data, kini, id) {
  const baru = [];
  data.ulang.filter(u => u.aktif).forEach(u => {
    jadwal(u, u.terakhir, kini).forEach(t => {
      if (!(u.lewati || []).includes(t)) baru.push({ id: id(), tgl: t, jenis: u.jenis, akun: u.akun, ke: u.ke, jml: u.jml, kat: u.kat, cat: u.nama, ulang: u.id });
    });
    if (kini > u.terakhir) u.terakhir = kini;
    u.lewati = (u.lewati || []).filter(t => t > kini);
  });
  data.tx.push(...baru);
  return baru;
}
// Tagihan yang masih akan datang sampai sehari sebelum gajian berikutnya
export function tagihanDatang(data, p, kini) {
  return data.ulang.filter(u => u.aktif && u.jenis === 'keluar').flatMap(u => jadwal(u, u.terakhir > kini ? u.terakhir : kini, p.akhir).filter(t => !(u.lewati || []).includes(t)).map(t => ({ u, tgl: t, jml: u.jml })));
}

/* ---------- Jejak ---------- */
// Isi layar Jejak: jumlah hari sampai gajian, hari ini ke berapa, dan seberapa boros tiap harinya (0 sampai 1).
// Boros diukur terhadap rata-rata hari belanja di periode ini dan sebelumnya, jadi berlaku untuk mata uang apa pun.
export function jejak(data, kini, p = periode(data, kini, kini)) {
  const n = Math.max(1, selisih(p.awal, kini) + 1), N = Math.max(n, selisih(p.awal, p.kira)), h = perHari(dalam(data, p), p);
  const lalu = periode(data, tambahHari(p.awal, -1), kini), isi = [...h, ...perHari(dalam(data, lalu), lalu)].filter(v => v > 0), rata = isi.length ? isi.reduce((a, b) => a + b, 0) / isi.length : 1;
  const hari = Array.from({ length: N }, (_, i) => h[i] || 0);
  return { kunci: p.awal, n, N, hari, kuat: hari.map(v => Math.min(1, Math.max(0, (v / rata - .5) / 2.5))), p };
}

/* ---------- Nota ---------- */
export const kunciBarang = s => String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
export const bulat = (v, des = 0) => { const k = 10 ** des, n = Math.round(Number(v) * k) / k; return Number.isFinite(n) ? n : 0; };
// Hasil mentah dari AI dirapikan: diskon dipotong dari barangnya, kategori dicocokkan, koreksi lama dipakai
export function rapikanNota(r, data, kini, des = 0) {
  const kats = data.kategori.filter(k => k.jenis === 'keluar' && !k.arsip);
  const lain = (kats.find(k => k.id === 'lain') || kats[0]).id;
  const item = (Array.isArray(r.barang) ? r.barang : []).map(b => {
    const nama = String(b.nama || 'Barang').slice(0, 60), ingat = data.ingat[kunciBarang(nama)];
    const k = kats.find(x => x.id === ingat) || kats.find(x => x.nama.toLowerCase() === String(b.kategori || '').toLowerCase());
    return { nama, qty: Math.max(1, Number(b.jumlah) || 1), jml: sen(bulat(b.total, des) - Math.abs(bulat(b.diskon, des))), kat: k ? k.id : lain };
  }).filter(b => b.jml !== 0);
  const bayar = String(r.bayar || '').toLowerCase();
  const cocok = data.akun.filter(a => !a.arsip && a.nama.length > 2 && bayar.includes(a.nama.toLowerCase()));
  // QRIS hanya menunjukkan bank milik toko, jadi akunnya tidak ditebak
  const akun = /\bqr(is)?\b/.test(bayar) ? '' : cocok.length === 1 ? cocok[0].id : '';
  let tgl = /^\d{4}-\d\d-\d\d$/.test(r.tanggal || '') && !isNaN(Date.parse(r.tanggal)) ? r.tanggal : kini;
  const ragu = tgl !== r.tanggal || tgl > kini || selisih(tgl, kini) > 60;
  if (tgl > kini) tgl = kini;
  return { toko: String(r.toko || 'Belanja').slice(0, 40), tgl, tglRagu: ragu, total: bulat(r.total, des), akun, bayar: String(r.bayar || '').slice(0, 40), item };
}
export const jumlahNota = n => sen(n.item.reduce((a, b) => a + b.jml, 0));
export const notaGanda = (data, n) => data.tx.find(x => x.id !== n.id && x.jenis === 'keluar' && x.tgl === n.tgl && x.jml === jumlahNota(n));

/* ---------- Pemeriksaan data cadangan ---------- */
export function dataSah(d) {
  const tgl = t => /^\d{4}-\d\d-\d\d$/.test(t);
  if (!d || typeof d !== 'object' || !['akun', 'kategori', 'tx', 'ulang'].every(k => Array.isArray(d[k])) || !d.set) return false;
  const a = new Set(d.akun.map(x => x.id)), aman = x => /^[\w-]+$/.test(x.id), warna = x => /^#[0-9a-f]{6}$/i.test(x.warna);
  if (![d.akun, d.kategori, d.tx, d.ulang].every(l => l.every(aman)) || !d.akun.every(warna) || !d.kategori.every(warna)) return false;
  return d.akun.every(x => typeof x.id === 'string' && Number.isFinite(x.awal)) &&
    d.tx.every(x => tgl(x.tgl) && Number.isFinite(x.jml) && a.has(x.akun) && ['keluar', 'masuk', 'transfer', 'koreksi'].includes(x.jenis)) &&
    d.ulang.every(u => tgl(u.mulai) && tgl(u.terakhir));
}
