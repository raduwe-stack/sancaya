// Sancaya. Hak cipta (c) 2026 VRATA. Dilarang menyalin, mengubah, menyebarkan, atau menjual tanpa izin tertulis. Lihat LICENSE.
// Sancaya v1.2.0 - semua hitungan (tanpa tampilan), supaya bisa diuji terpisah: node --test "uji/*.test.mjs"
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
  // 'pinjam' menambah saldo dan 'bayar' menguranginya, tetapi keduanya bukan pemasukan atau pengeluaran
  return x.jenis === 'keluar' || x.jenis === 'bayar' ? -x.jml : x.jml; // koreksi boleh minus
}
export const saldo = (data, akun) => sen(data.tx.reduce((a, x) => a + pengaruh(x, akun.id), akun.awal || 0));
export const saldoTotal = data => sen(data.akun.filter(a => !a.arsip).reduce((s, a) => s + saldo(data, a), 0));

/* ---------- Periode gaji ---------- */
// Awal periode berasal dari gaji yang ditandai `mulai`, ditambah satu tanggal dari pengaturan awal.
export function awalPeriode(data) {
  const s = new Set(data.tx.filter(x => x.mulai).map(x => x.tgl));
  if (data.set.periodeAwal) s.add(data.set.periodeAwal);
  (data.set.bulan || []).forEach(t => s.add(t));
  return [...s].sort();
}
// Mode kalender (`set.kalender`): periode berganti sendiri tiap tanggal 1. Tanggalnya disimpan di `set.bulan`, jadi periode lama tidak berubah kalau modenya diganti.
export const bulanDepan = t => { const [y, m] = t.split('-').map(Number); return tanggalBulan(y, m, 1); };
export function isiBulan(data, kini) {
  if (!data.set.kalender) return 0; const akhir = awalPeriode(data).pop() || kini, baru = [];
  for (let t = bulanDepan(akhir); t <= kini; t = bulanDepan(t)) baru.push(t);
  if (baru.length) data.set.bulan = [...(data.set.bulan || []), ...baru]; return baru.length;
}
// Beralih ke bulan kalender. Selama belum ada gaji yang memulai periode, periode pertama ikut dimundurkan ke tanggal 1.
export function pakaiKalender(data, kini) {
  if (!data.tx.some(x => x.mulai) && !data.set.bulan?.length) data.set.periodeAwal = (data.set.periodeAwal || kini).slice(0, 8) + '01';
  data.set.kalender = true; data.set.tglGaji = 1; isiBulan(data, kini);
}
// Mengganti tanggal mulai periode yang sedang berjalan. Awal yang berasal dari transaksi gaji hanya bisa diubah lewat transaksinya.
export const awalDariGaji = data => { const t = awalPeriode(data).pop(); return data.tx.some(x => x.mulai && x.tgl === t); };
export function ubahAwal(data, t, kini) {
  const s = awalPeriode(data), dulu = s.at(-1); if (t === dulu) return true;
  if (!/^\d{4}-\d\d-\d\d$/.test(t) || t > kini || (s.length > 1 && t <= s.at(-2)) || awalDariGaji(data)) return false;
  if (data.set.periodeAwal === dulu || !dulu) data.set.periodeAwal = t; else data.set.bulan = data.set.bulan.map(x => x === dulu ? t : x); return true;
}
const akhirKira = (data, awal) => data.set.kalender ? bulanDepan(awal) : perkiraanGaji(awal, data.set.tglGaji);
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
    const awal = s[i], kira = akhirKira(data, awal);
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

/* ---------- Peran akun ---------- */
// bekal = belanja sehari-hari, cadangan = tagihan dan penolong, sarang = tabungan murni. Tanpa peran dianggap bekal.
export const PERAN = ['bekal', 'cadangan', 'sarang'];
export const peran = a => PERAN.includes(a?.peran) ? a.peran : 'bekal';
export const akunPeran = (data, k) => data.akun.filter(a => !a.arsip && peran(a) === k);
export const saldoPeran = (data, k) => sen(akunPeran(data, k).reduce((s, a) => s + saldo(data, a), 0));
const idPeran = (data, k) => data.akun.filter(a => peran(a) === k).map(a => a.id);
const efek = (x, id) => id.reduce((s, a) => s + pengaruh(x, a), 0);

/* ---------- Jejak: bekal dan patokan harian ---------- */
// Dua angka penting saja supaya mudah diingat: 66.666 menjadi 66.000
export function bulatTurun(n) { if (!(n > 0)) return 0; const k = 10 ** (Math.floor(Math.log10(n)) - 1); return sen(Math.floor(n / k + 1e-9) * k); }
// Patokan yang ditulis sendiri berlaku mulai tanggal disimpan: [{ tgl, hari, pekan }], null berarti otomatis
export const aturanPatokan = (data, t) => (data.set.patokan || []).filter(x => x.tgl <= t).sort((a, b) => a.tgl.localeCompare(b.tgl)).pop() || { hari: null, pekan: null };
// Hasil: n = hari ini ke berapa, N = jumlah hari sampai gajian. Tiap hari: belanja, patokan, lebih, dan jenis
// ('emas' hemat, 'perak' kejadian tak terduga, 'lebih' melewati patokan, 'kosong' sebelum aplikasi dipakai).
export function jejak(data, kini, p = periode(data, kini, kini)) {
  const n = Math.max(1, selisih(p.awal, kini) + 1), N = Math.max(n, selisih(p.awal, p.kira)), id = idPeran(data, 'bekal'), duga = Object.fromEntries(Object.entries(data.duga || {}).filter(x => x[1] !== 'biasa'));
  let uang = id.reduce((s, a) => s + (data.akun.find(x => x.id === a).awal || 0), 0); const per = new Map();
  data.tx.forEach(x => { if (x.tgl < p.awal) uang += efek(x, id); else if (x.tgl <= kini) per.set(x.tgl, [...(per.get(x.tgl) || []), x]); });
  let jatah = uang, turun = 0, besok = 0; const hari = [];
  for (let i = 0; i < N; i++) {
    const t = tambahHari(p.awal, i), l = i < n ? per.get(t) || [] : []; let masuk_ = 0, belanja = 0, tolong = 0;
    l.forEach(x => { const v = efek(x, id); if (x.jenis === 'keluar') belanja -= v; else if (x.duga) tolong += v; else masuk_ += v; });
    jatah += masuk_; const a = aturanPatokan(data, t), pekan = hariMinggu(t) > 4 && a.pekan != null, tulis = pekan ? a.pekan : a.hari;
    const dasar = (tulis ?? bulatTurun(jatah / N)) - turun, batas = tulis != null ? Infinity : bulatTurun((uang + masuk_) / (N - i));
    const patokan = sen(Math.max(0, Math.min(dasar - besok, batas))); besok = Math.max(0, besok - Math.max(0, dasar));
    if (i < n) uang += masuk_ + tolong - belanja;
    const lebih = i < n ? sen(Math.max(0, belanja - tolong - patokan)) : 0;
    if (lebih && duga[t] === 'besok') besok += lebih; else if (lebih && i < N - 1) turun += lebih / (N - 1 - i);
    hari.push({ tgl: t, belanja: sen(belanja), patokan, lebih, jenis: i >= n ? 'nanti' : data.set.sejak && t < data.set.sejak && !l.length ? 'kosong' : duga[t] ? 'perak' : lebih ? 'lebih' : 'emas' });
  }
  const lewat = hari.slice(0, n - 1);
  // Kembung hanya sementara: paling terasa di hari itu, hilang setelah tiga hari
  const kuat = hari.map((h, i) => i < n && i > n - 4 && h.belanja > h.patokan && h.belanja ? Math.min(1, .25 + (h.belanja / Math.max(h.patokan, h.belanja / 6) - 1) / 3) * (1 - (n - 1 - i) / 3) : 0);
  return { kunci: p.awal, p, n, N, hari, kuat, bekal: saldoPeran(data, 'bekal'), emas: lewat.filter(h => h.jenis === 'emas').length, perak: hari.filter(h => h.jenis === 'perak').length };
}

/* ---------- Pinjaman ---------- */
// jenis: 'sebentar' (uang teman), 'cicilan' (jml per bulan, `kali` kali), 'diri' (cadangan terpakai melebihi jatah)
export function pinjaman(data, batas = '9999-12-31') {
  return (data.pinjam || []).filter(x => x.tgl <= batas).map(x => {
    const b = data.tx.filter(t => t.pinjam === x.id && t.jenis !== 'pinjam' && t.tgl <= batas), dibayar = sen(b.reduce((s, t) => s + t.jml, 0)), total = x.jenis === 'cicilan' ? sen(x.jml * x.kali) : x.jml;
    const kali = x.jenis === 'cicilan' ? Math.max(0, x.kali - b.length) : 0, sisa = x.jenis === 'cicilan' ? sen(kali * x.jml) : sen(Math.max(0, total - dibayar));
    const [y, m, d] = x.tempo.split('-').map(Number), tempo = x.jenis === 'cicilan' ? tanggalBulan(y, m - 1 + b.length, d) : x.tempo;
    return { ...x, total, sisa, kali, tempo, tagih: sisa ? (x.jenis === 'cicilan' ? x.jml : sisa) : 0 };
  });
}
export const belumLunas = data => pinjaman(data).filter(x => x.sisa > 0).sort((a, b) => a.tempo.localeCompare(b.tempo));

/* ---------- Kantong cadangan ---------- */
// jatah = yang masuk ke cadangan periode ini; aman = boleh diambil tanpa mengganggu tagihan yang belum dibayar
export function cadangan(data, kini, p = periode(data, kini, kini)) {
  const id = idPeran(data, 'cadangan'), isi = saldoPeran(data, 'cadangan'), l = dalam(data, p); let jatah = 0, pakai = 0;
  l.forEach(x => { if (x.sisa) return; const v = efek(x, id); if (v > 0) jatah += v; else pakai -= v; });
  const tagihan = tagihanDatang(data, p, kini).filter(x => id.includes(x.u.akun)).map(x => ({ nama: x.u.nama, jml: x.jml }));
  belumLunas(data).filter(x => x.jenis === 'cicilan' && x.tempo < p.kira).forEach(x => tagihan.push({ nama: x.nama, jml: x.jml }));
  const kunci = sen(tagihan.reduce((s, x) => s + x.jml, 0)), sisa = sen(jatah > 0 ? Math.max(0, Math.min(isi, jatah - pakai)) : Math.max(0, isi));
  return { isi, jatah: sen(jatah), sisa, tagihan, kunci, aman: sen(Math.max(0, sisa - kunci)) };
}

/* ---------- Tabungan tiap periode, ganti kulit, dan naga ---------- */
// `set.tabungLama` berisi kenaikan simpanan dari riwayat aplikasi sebelumnya, sebelum peran akun dipakai.
// Pindahan sisa saat gajian (`sisa: true`) dihitung untuk periode yang baru ditutup, bukan periode yang baru mulai
export function tabungan(data, kini) {
  const s = awalPeriode(data).filter(x => x <= kini), id = idPeran(data, 'sarang');
  return s.map((awal, i) => {
    const lanjut = s[i + 1], tutup = !!lanjut, kira = akhirKira(data, awal), lama = data.set.tabungLama?.[awal]; let t = 0, sisih = 0, sisa = 0, ambil = 0;
    data.tx.forEach(x => { if (x.jenis === 'koreksi') return; const j = s.findLastIndex(a => a <= x.tgl); if (j - (x.sisa ? 1 : 0) !== i) return; const v = efek(x, id); t += v; if (x.sisa) sisa += v; else if (v > 0) sisih += v; else ambil -= v; });
    const akhir = tutup ? tambahHari(lanjut, -1) : kini;
    return { awal, akhir, kira, tutup, tabung: sen(lama ?? t), lama: lama !== undefined, sisih: sen(sisih), sisa: sen(sisa), ambil: sen(ambil), batu: pinjaman(data, akhir).some(x => x.sisa > 0) };
  });
}
// Berapa kali Sanca berganti kulit dengan tabungan. Tidak pernah berkurang karena belanja, jadi Sanca tidak mengecil.
export const tumbuh = (data, kini) => tabungan(data, kini).filter(x => x.tutup && x.tabung > 0).length;
// Ruas naga: 'e' menabung tanpa batu, 'b' ada batu atau simpanan terpakai, 'k' tidak ada tabungan
export const warnaRuas = x => !x ? 'k' : x.batu || x.tabung < 0 ? 'b' : x.tabung > 0 ? 'e' : 'k';
// Naga satu tahun: periode yang gajiannya jatuh di tahun itu. Siap menetas 31 Desember, atau saat gaji Desember masuk kalau terlambat.
export function daftarNaga(data, kini) {
  const l = tabungan(data, kini), th = new Map();
  l.filter(x => x.tutup).forEach(x => { const y = +x.kira.slice(0, 4); th.set(y, [...(th.get(y) || []), { ...x, bulan: +x.kira.slice(5, 7) }]); });
  const buka = l.find(x => !x.tutup), yb = buka ? +buka.kira.slice(0, 4) : 0; if (yb && !th.has(yb)) th.set(yb, []);
  return [...th].sort((a, b) => b[0] - a[0]).map(([tahun, r]) => ({ tahun, ruas: r.slice(-12), total: sen(r.reduce((s, x) => s + x.tabung, 0)), emas: r.filter(x => warnaRuas(x) === 'e').length, siap: r.length > 0 && kini >= `${tahun}-12-31` && yb !== tahun, telat: kini >= `${tahun}-12-31` && yb === tahun }));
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
    d.tx.every(x => tgl(x.tgl) && Number.isFinite(x.jml) && a.has(x.akun) && ['keluar', 'masuk', 'transfer', 'koreksi', 'pinjam', 'bayar'].includes(x.jenis)) &&
    d.ulang.every(u => tgl(u.mulai) && tgl(u.terakhir)) &&
    (!d.pinjam || (Array.isArray(d.pinjam) && d.pinjam.every(x => aman(x) && tgl(x.tgl) && tgl(x.tempo) && Number.isFinite(x.jml)))) && Object.keys(d.duga || {}).every(tgl);
}

/* ---------- Menggabungkan riwayat lama ---------- */
// Menambah transaksi sebelum catatan pertama di aplikasi. Saldo akun yang sudah ada tidak berubah; akun yang belum ada ditambahkan.
export const riwayatSah = d => !!d && d.jenis === 'riwayat' && dataSah({ ...d, ulang: [], set: {} });
export function gabungRiwayat(data, r) {
  const awal = [data.set.periodeAwal, ...data.tx.map(x => x.tgl)].filter(Boolean).sort()[0], rapi = t => t.toLowerCase().replace(/\s/g, ''), ada = new Set(data.tx.map(x => x.id)), a = {}, k = {}, lamaAda = [];
  const pilih = r.tx.filter(x => (!awal || x.tgl < awal) && !ada.has(x.id)); let baru = 0;
  r.akun.forEach(x => {
    const y = data.akun.find(z => rapi(z.nama) === rapi(x.nama)); a[x.id] = y ? y.id : x.id;
    if (y) { lamaAda.push(y); if (x.peran && !y.peran) y.peran = x.peran; } else { data.akun.push({ ...x }); baru++; }
  });
  r.kategori.forEach(x => { const y = data.kategori.find(z => z.jenis === x.jenis && (z.id === x.id || rapi(z.nama) === rapi(x.nama))); k[x.id] = y ? y.id : x.id; if (!y) data.kategori.push({ ...x }); });
  const tx = pilih.map(x => ({ ...x, akun: a[x.akun], ...(x.ke ? { ke: a[x.ke] } : {}), ...(x.kat ? { kat: k[x.kat] } : {}) }));
  lamaAda.forEach(y => { y.awal = sen(y.awal - tx.reduce((s, x) => s + pengaruh(x, y.id), 0)); }); // saldo sekarang tetap sama
  data.tx = [...tx, ...data.tx]; if (tx.length) data.set.tabungLama = { ...r.tabungLama, ...data.set.tabungLama };
  return { jumlah: tx.length, akun: baru };
}

/* ---------- Penulisan catatan ---------- */
// Catatan ditulis 'nama barang, keterangan'. Bagian sebelum koma menjadi pengenal barang untuk mengingat kategorinya.
export const namaDasar = s => String(s || '').split(',')[0].replace(/\s+/g, ' ').trim();
// Nama yang pernah dipakai beserta kategori yang paling sering, yang sering dan baru dipakai di depan
export function daftarNama(data, jenis, kini) {
  const m = new Map(), aktif = new Set(data.kategori.filter(k => k.jenis === jenis && !k.arsip).map(k => k.id)), baru = tambahHari(kini, -60);
  data.tx.forEach(x => {
    if (x.jenis !== jenis || x.rinci?.length || !aktif.has(x.kat) || katKeterangan(x.cat, data.kategori, jenis)) return; const nama = namaDasar(x.cat), k = nama.toLowerCase(); if (!k) return;
    const o = m.get(k) || { nama, n: 0, kat: {} }; o.nama = nama; o.n += x.tgl >= baru ? 3 : 1; o.kat[x.kat] = (o.kat[x.kat] || 0) + 1; m.set(k, o);
  });
  return [...m].map(([kunci, o]) => ({ kunci, nama: o.nama, n: o.n, kat: Object.entries(o.kat).sort((a, b) => b[1] - a[1])[0][0] })).sort((a, b) => b.n - a.n);
}
export function cariNama(daftar, teks, n = 6) {
  const q = namaDasar(teks).toLowerCase(); if (!q) return daftar.slice(0, n);
  return [...daftar.filter(x => x.kunci.startsWith(q)), ...daftar.filter(x => !x.kunci.startsWith(q) && x.kunci.includes(q))].filter(x => x.nama !== teks.trim()).slice(0, n);
}
const katAktif = (kategori, jenis) => kategori.filter(k => k.jenis === jenis && !k.arsip);
// 'Sate ayam, keluarga': keterangan yang sama dengan nama kategori langsung memilih kategori itu
export function katKeterangan(teks, kategori, jenis, T = x => x) {
  const s = String(teks || ''), i = s.indexOf(','); if (i < 0) return ''; const bagian = s.slice(i + 1).toLowerCase().split(',').map(x => x.trim()).filter(Boolean);
  return katAktif(kategori, jenis).find(k => bagian.includes(k.nama.toLowerCase()) || bagian.includes(T(k.nama).toLowerCase()))?.id || '';
}
// Kata kunci umum untuk nama yang belum pernah dicatat. Baris yang lebih atas menang. 'Tiket' dan 'karcis' tidak dipakai karena kata sesudahnya yang menentukan.
const KUNCI = [
  ['anabul', 'kucing|anjing|grooming|whiskas|felibite|me-?o|pasir gumpal|catnip|dry food|wet food|makanan (kering|basah)|cat food|dog food|vet|steril\\w*|petshop|pet shop'],
  ['keluarga', 'thr|uang saku|mainan|ibu|ayah|bapak|anak|adik|kakak|keponakan'],
  ['rokok', 'rokok|vape|liquid|cigarettes?'],
  ['bank', 'biaya admin|admin bank|biaya transfer|biaya kartu'],
  ['transport', 'bus|bis|kereta|ka|krl|mrt|lrt|pesawat|kapal|travel|ojek|ojol|gojek|goride|gocar|grab\\w*|maxim|taksi|taxi|becak|angkot|parkir|tol|terminal|stasiun|delman|bensin|pertalite|pertamax|solar|damri|ferry|train|parking|fuel'],
  ['tagihan', 'pulsa|paket data|kuota|kost?|kontrakan|sewa|listrik|pln|pdam|wifi|internet|indihome|pascabayar|bpjs|cicilan|rent|electricity'],
  ['kendaraan', 'ban|busi|oli|aki|bengkel|servis|service|cuci (sepeda )?(motor|mobil)|stnk|sparepart|kampas'],
  ['hiburan', 'bioskop|konser|wisata|museum|pantai|kebun binatang|taman bermain|waterpark|hotel|penginapan|vila|villa|karaoke|game|netflix|spotify|nonton|film|oleh[- ]oleh|cinema|concert|movie'],
  ['sehat', 'obat\\w*|vitamin|dokter|klinik|apotek|apotik|puskesmas|periksa|pijat|madu|salep|antangin|minyak kayu putih|tolak angin|masker|hansaplast|yakult|medicine|doctor'],
  ['pendidikan', 'buku|book|kursus|les|seminar|spp|kuliah|fotokopi|alat tulis|pulpen'],
  ['rawat', 'sampo|shampoo|sabun (mandi|muka|cair|batang)|sikat gigi|pasta gigi|odol|parfum|deodoran\\w*|potong rambut|cukur|pomade|sisir|skincare|sunscreen|facial|micellar|kapas|cotton bud|lotion|body|lipstik|bedak'],
  ['bersih', 'detergen|deterjen|pewangi|pelicin|pengharum|pembersih|sunlight|wipol|vixal|sabun|spons|sabut|tisu|tissue|laundry|kapur barus|sikat|kispray|molto|rinso'],
  ['belanja', 'baju|kaos|kemeja|celana|jaket|sepatu|sandal|tas|topi|daster|jilbab|kerudung|dompet|gantungan kunci|charger|casing|headset|shirt|shoes'],
  ['rumah', 'ember|handuk|panci|spatula|cantolan|wajan|teko|gelas|piring|sendok|pisau|seprai|sprei|bantal|guling|selang|lampu|baterai|gembok|kunci|rak|box|kontainer|baskom|toples|kantong plastik|paper bag|korek|lem|double tape|kabel|hanger|jam|tempat \\w+'],
  ['sembako', 'beras|telur|telor|gula|garam|minyak goreng|tepung|kecap|saus|sambal \\w+|bumbu\\w*|mie? (instan|sedaap|goreng)|mie|indomie|sarimi|susu|dancow|milo|energen|sereal|keju|margarin|mentega|selai|meses|sosis|nugget|tempe|kentang|sayuran|wortel|brokoli|bawang|cabai|cabe|galon|elpiji|lpg|gas|teh celup|sarden|kornet|santan|merica|saos \\w+|oat\\w*|tomat|lemon|alpukat|muesli|kurma|rice|eggs?'],
  ['jajan', 'es|kopi|coffee|coklat|chocolate|jus|boba|teh|gorengan|(pisang|roti|tahu) (goreng|krispi|bakar)|camilan|cemilan|snack|keripik|kripik|biskuit|wafer|permen|kue|cake|donat|martabak|terang bulan|siomay|cilok|cireng|batagor|pancake|bolu|roti sobek|smoothies|cenil|pentol|seblak|bakpia|dimsum|lumpia|jajan\\w*|dawet|wedang|jahe|cafe|starbucks|matcha|nutrisari|molen|jenang|apem|kacang'],
  ['makan', 'nasi|sate|soto|bakso|ayam|bebek|ikan|sapi|kambing|iga|mie ayam|rawon|gudeg|pecel|penyetan|rujak|ketoprak|gado gado|lodeh|lalapan|warteg|padang|geprek|ramen|sushi|burger|pizza|kebab|bubur|sayur|lauk|roti|tahu|makan\\w*|sarapan|air mineral|aqua|lunch|dinner|breakfast']
].map(([k, r]) => [k, new RegExp(`(^|[^a-z0-9])(${r})(?![a-z0-9])`, 'g')]);
const RUPA = { hiburan: /hibur/i, belanja: /belanja|pakaian/i, pendidikan: /didik|buku/i };
// Makanan siap santap ditentukan kata paling depan, misalnya 'Nasi telur' bukan sembako
const SIAP = /^(nasi|sate|soto|bakso|mie ayam|ayam|tahu|lauk|makan|sarapan|bubur ayam)(?![a-z0-9])/, MINUM = /^(es|kopi|teh (?!celup)|jus|wedang|bubur)(?![a-z0-9])/;
export function tebakKunci(teks, kategori, jenis = 'keluar') {
  if (jenis !== 'keluar') return ''; const s = namaDasar(teks).toLowerCase().replace(/^(tiket|karcis|beli|bayar)\s+/, ''), l = katAktif(kategori, jenis), cari = k => (l.find(x => x.id === k) || l.find(x => RUPA[k]?.test(x.nama)))?.id || '';
  if (!s) return ''; const atas = KUNCI.slice(0, 3).find(([, r]) => (r.lastIndex = 0, r.test(s)));
  if (!atas) { if (/^es(?![a-z0-9])/.test(s) || MINUM.test(s)) return cari('jajan'); if (SIAP.test(s) && !/krispi$|^tahu bakso/.test(s)) return cari('makan'); }
  const y = atas || KUNCI.find(([, r]) => (r.lastIndex = 0, r.test(s))); return y ? cari(y[0]) : '';
}
// Kata yang selalu masuk satu kategori di catatan sendiri, dipakai kalau kata kunci umum tidak mengenalinya
export function tebakKata(daftar, teks) {
  const pecah = s => s.toLowerCase().match(/[a-z0-9]{3,}/g) || [], kata = pecah(namaDasar(teks)).filter(w => !['tiket', 'karcis', 'dan', 'beli', 'bayar'].includes(w));
  for (const w of kata) { const l = daftar.filter(x => pecah(x.kunci).includes(w)); if (l.length > 1 && l.every(x => x.kat === l[0].kat)) return l[0].kat; }
  return '';
}
// Urutan: keterangan, nama yang sama, kata kunci, lalu kata dari catatan sendiri. `yakin` = bukan tebakan.
export function bacaKategori(daftar, kategori, jenis, teks, T) {
  const k = katKeterangan(teks, kategori, jenis, T); if (k) return { kat: k, yakin: true };
  const n = daftar.find(x => x.kunci === namaDasar(teks).toLowerCase()); if (n) return { kat: n.kat, yakin: true };
  return { kat: namaDasar(teks).length < 2 ? '' : tebakKunci(teks, kategori, jenis) || tebakKata(daftar, teks), yakin: false };
}
// File perapian: aturan mengganti tulisan dan kategori. Jumlah uang, tanggal, dan akun tidak pernah berubah.
export const rapikanSah = d => !!d && d.jenis === 'rapikan' && ['kategori', 'ganti', 'hapus', 'aturan'].every(k => Array.isArray(d[k])) && !!d.nama && d.kategori.every(k => /^[\w-]+$/.test(k.id) && /^#[0-9a-f]{6}$/i.test(k.warna)) && d.aturan.every(a => ['dari', 'kat', 'cat', 'ke'].every(k => typeof a[k] === 'string'));
const samaNama = (a, b) => a.trim().toLowerCase() === b.trim().toLowerCase(), rapiCat = s => String(s || '').replace(/\s+/g, ' ').trim();
const cariKat = (data, d, id) => { const l = data.kategori.filter(k => k.jenis === 'keluar'), nama = d.nama[id] || d.kategori.find(k => k.id === id)?.nama || ''; return l.find(k => k.id === id) || l.find(k => samaNama(k.nama, nama)); };
export function rencanaRapi(data, d) {
  return d.aturan.map((a, i) => {
    const k = cariKat(data, d, a.kat), t = cariKat(data, d, a.ke), tx = k ? data.tx.filter(x => x.jenis === 'keluar' && !x.rinci?.length && x.kat === k.id && rapiCat(x.cat).toLowerCase() === a.dari && (x.cat !== a.cat || !t || x.kat !== t.id)) : [];
    return { i, lama: rapiCat(tx[0]?.cat), baru: a.cat, dari: a.kat, ke: a.ke, pindah: a.kat !== a.ke, id: tx.map(x => x.id) };
  }).filter(x => x.id.length).sort((a, b) => b.pindah - a.pindah || b.id.length - a.id.length);
}
export function rapikan(data, d, rencana) {
  d.kategori.forEach(k => { const y = cariKat(data, d, k.id); if (!y) data.kategori.push({ ...k }); else delete y.arsip; });
  const per = new Map(data.tx.map(x => [x.id, x]));
  rencana.forEach(p => { const t = cariKat(data, d, p.ke); p.id.forEach(i => { const x = per.get(i); x.cat = p.baru; if (t) x.kat = t.id; }); });
  d.ganti.forEach(([a, b]) => { const k = data.kategori.find(x => x.jenis === 'keluar' && samaNama(x.nama, a)); if (k && !data.kategori.some(x => x.jenis === 'keluar' && samaNama(x.nama, b))) k.nama = b; });
  d.hapus.forEach(n => { const k = data.kategori.find(x => x.jenis === 'keluar' && samaNama(x.nama, n)); if (!k) return; if (pakaiKategori(data, k.id)) k.arsip = true; else data.kategori = data.kategori.filter(x => x !== k); });
}

// Satu bulan kalender, dipakai layar Kalender. Tidak bergantung pada periode gajian.
export function bulanIni(t) { const awal = t.slice(0, 8) + '01'; return { awal, akhir: tambahHari(bulanDepan(awal), -1) }; }
// Tanggal yang rata-rata paling banyak keluar dari paling banyak 12 bulan penuh terakhir
export function polaTanggal(data, kini) {
  const n = Array(31).fill(0), a = Array(31).fill(0); let p = bulanIni(tambahHari(bulanIni(kini).awal, -1)), bulan = 0;
  for (; bulan < 12; bulan++) { const l = dalam(data, p); if (!keluar(l)) break; perHari(l, p).forEach((v, i) => { a[i] += v; n[i]++; }); p = bulanIni(tambahHari(p.awal, -1)); }
  if (bulan < 3) return null; const r = a.map((v, i) => [v / (n[i] || 1), i, n[i]]).filter(x => x[2] >= 3).sort((x, y) => y[0] - x[0])[0]; return { bulan, tgl: r[1] + 1, rata: sen(r[0]) };
}
// Bagian transaksi yang masuk satu kategori. Nota dengan beberapa kategori hanya dihitung sebagian.
export const porsi = (x, k) => !k ? x.jml : ['keluar', 'masuk'].includes(x.jenis) ? sen(pecah(x).reduce((s, r) => s + (r.kat === k ? r.jml : 0), 0)) : 0;
export const saringTx = (l, { jenis, akun, kat }) => l.filter(x => (!jenis || x.jenis === jenis) && (!akun || x.akun === akun || x.ke === akun) && (!kat || (['keluar', 'masuk'].includes(x.jenis) && pecah(x).some(r => r.kat === kat))));
export function ringkasTx(l, { akun, kat } = {}) {
  const r = { n: l.length, keluar: 0, masuk: 0, tMasuk: 0, tKeluar: 0 };
  l.forEach(x => { if (x.jenis === 'keluar' || x.jenis === 'masuk') r[x.jenis] += porsi(x, kat); else if (x.jenis === 'transfer' && akun) r[x.ke === akun ? 'tMasuk' : 'tKeluar'] += x.jml; });
  for (const k in r) if (k !== 'n') r[k] = sen(r[k]); return r;
}
