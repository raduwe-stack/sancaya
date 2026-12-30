// Sancaya v1.0.0 - layar dan alur aplikasi
import * as H from './hitung.js';
import * as P from './simpan.js';
import { IKON, KATEGORI, WARNA, MOTIF, AKUN_AWAL, gelap } from './bawaan.js';

export const VERSI = '1.0.0', UJI = 2; // samakan dengan sw.js
const $ = (s, r = document) => r.querySelector(s);
const e = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const id = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const f = n => Math.abs(n).toLocaleString('id-ID');
const rp = n => (n < 0 ? '−' : '') + 'Rp' + f(n);
const BLN = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'], HR = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'], HRP = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu'];
const tg = (t, th) => { const [y, m, d] = t.split('-').map(Number); return `${d} ${BLN[m - 1]}${th || y !== +KINI.slice(0, 4) ? ' ' + y : ''}`; };
const ikon = (d, k = 'i') => `<svg class="${k}" viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
const I = { plus: 'M12 4v16M4 12h16', atur: 'M4 7h9M19 7h1M4 17h1M11 17h9M16 7m-2.500 0a2.500 2.500 0 1 0 5 0a2.500 2.500 0 1 0-5 0M8 17m-2.500 0a2.500 2.500 0 1 0 5 0a2.500 2.500 0 1 0-5 0', mata: 'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z', tutup: 'M6 6l12 12M18 6L6 18', kiri: 'M15 5l-7 7 7 7', kanan: 'M9 5l7 7-7 7' };

let KINI = H.hariIni(), D, GB = {}, AWAN = null;
const S = { tab: 'akun', mode: 'kartu', buka: null, hari: null, per: null, saring: 'semua', akun: '', cari: '', tx: null, kat: null, lapis: [] };
const akun = i => D.akun.find(a => a.id === i), kat = i => D.kategori.find(k => k.id === i) || { nama: 'Tanpa kategori', warna: '#A79FBA', ikon: 'lain' };
const hidup = () => D.akun.filter(a => !a.arsip);
const per = () => H.periode(D, S.per || KINI, KINI);

/* ---------- Menyimpan ---------- */
let antre = Promise.resolve();
function tulis() {
  const salin = structuredClone(D);
  antre = antre.then(() => P.simpan('data', salin)).catch(() => tanya('Data tidak tersimpan', 'Memori HP mungkin penuh. Kosongkan sedikit ruang, lalu coba lagi. Jangan tutup aplikasi dulu.', [['Mengerti', 1, 'g']]));
  return antre;
}
function ubah(kerja, pesan) {
  const dulu = structuredClone(D); kerja(); D.set.berubah = (D.set.berubah || 0) + 1; tulis(); gambar();
  if (pesan) kabar(pesan, 'Urungkan', () => { D = dulu; tulis(); gambar(); kabar('Diurungkan'); });
}
let wk;
function kabar(t, tombol, aksi) {
  const k = $('#kabar'); clearTimeout(wk); k.innerHTML = `<span>${e(t)}</span>${tombol ? `<button>${e(tombol)}</button>` : ''}`;
  if (tombol) $('button', k).onclick = () => { k.classList.remove('on'); aksi(); };
  k.classList.add('on'); wk = setTimeout(() => k.classList.remove('on'), tombol ? 7000 : 3200);
}
// Dialog: mengembalikan nilai tombol yang ditekan (atau undefined kalau ditutup). `isi` berupa HTML yang sudah aman.
function tanya(judul, teks, tombol, isi = '') {
  const d = $('#dlg'); if (d.open) d.close();
  d.innerHTML = `<h2>${e(judul)}</h2>${teks ? `<p>${e(teks)}</p>` : ''}<div class="isian">${isi}</div>${tombol.map((b, i) => `<button class="tb ${b[2] || ''}" data-i="${i}">${e(b[0])}</button>`).join('')}`;
  return new Promise(ok => {
    let hasil; d.onclick = v => { const b = v.target.closest('[data-i]'); if (b) { hasil = tombol[b.dataset.i][1]; d.close(); } else if (v.target === d) d.close(); };
    d.onclose = () => ok(hasil); d.showModal();
  });
}

/* ---------- Layar utama ---------- */
function gambar() {
  if (!D) return;
  const y = scrollY;
  $('#app').innerHTML = { akun: S.mode === 'kartu' ? lKartu : lKalender, transaksi: lTransaksi, laporan: lLaporan, berulang: lBerulang }[S.tab]();
  $('#nav').hidden = false;
  $('#nav').innerHTML = [['akun', 'Akun'], ['transaksi', 'Transaksi'], 0, ['laporan', 'Laporan'], ['berulang', 'Berulang']].map(n => n ? `<button data-a="tab" data-v="${n[0]}"${S.tab === n[0] ? ' aria-current="page"' : ''}>${n[1]}</button>` : `<button class="plus" data-a="tambah" aria-label="Catat transaksi">${ikon(I.plus)}</button>`).join('');
  scrollTo(0, y);
}
const tutupi = n => D.set.sembunyi ? '••••••' : f(n);
function kepala() {
  const p = H.periode(D, KINI, KINI), n = H.selisih(KINI, p.kira);
  const g = n > 0 ? `gajian lagi sekitar ${n} hari` : n === 0 ? 'hari ini perkiraan gajian' : `gajian lewat ${-n} hari`, t = H.saldoTotal(D);
  return `<header class="atas"><div class="baris"><div class="seg">${[['kartu', 'Kartu'], ['kalender', 'Kalender']].map(m => `<button data-a="mode" data-v="${m[0]}" aria-pressed="${S.mode === m[0]}">${m[1]}</button>`).join('')}</div>
<span class="baris"><button class="bulat" data-a="akunBaru" aria-label="Tambah akun">${ikon(I.plus)}</button><button class="bulat" data-a="atur" aria-label="Pengaturan">${ikon(I.atur)}</button></span></div>
<div class="r k">${hidup().length} akun, ${g}</div><div class="baris"><h1 class="besar">${D.set.sembunyi ? 'Rp ••••••' : rp(t)}</h1><button class="bulat polos" data-a="mata" aria-label="${D.set.sembunyi ? 'Tampilkan' : 'Sembunyikan'} saldo">${ikon(I.mata + (D.set.sembunyi ? 'M4 3l16 18' : ''))}</button></div></header>`;
}
const urutTx = l => l.map((x, i) => [x, i]).sort((a, b) => b[0].tgl.localeCompare(a[0].tgl) || b[1] - a[1]).map(x => x[0]);
const judulTx = x => x.jenis === 'transfer' ? `${akun(x.akun)?.nama} ke ${akun(x.ke)?.nama}` : x.jenis === 'koreksi' ? 'Koreksi saldo' : x.cat || kat(x.kat).nama;
const metaTx = x => x.jenis === 'transfer' ? 'Transfer' + (x.cat ? ', ' + x.cat : '') : x.jenis === 'koreksi' ? akun(x.akun)?.nama : [x.rinci?.length ? new Set(x.rinci.map(r => r.kat)).size + ' kategori' : x.cat ? kat(x.kat).nama : '', akun(x.akun)?.nama, x.mulai ? 'memulai periode' : '', x.ulang ? 'berulang' : ''].filter(Boolean).join(', ');
const tanda = n => n < 0 ? '−' : n > 0 ? '+' : '';

const LANGKAH = 72, BUKA = 228;
const posisi = (i, b) => i * LANGKAH + (b >= 0 && i > b ? BUKA - LANGKAH : 0);
const tinggiTumpuk = (n, b) => (n - 1) * LANGKAH + (b >= 0 ? BUKA + (b === n - 1 ? 34 : 0) : 100);
function lKartu() {
  const l = hidup(); if (!l.length) return kepala() + `<div class="kosong">Belum ada akun.<button class="tb u" style="margin-top:14px" data-a="akunBaru">Tambah akun</button></div>`;
  let b = l.findIndex(a => a.id === S.buka); if (S.buka === null) { b = 0; S.buka = l[0].id; }
  const semua = urutTx(D.tx);
  return kepala() + `<div id="tumpuk" style="height:${tinggiTumpuk(l.length, b)}px">` + l.map((a, i) => {
    const foto = GB[a.id], g = foto ? true : gelap(a.warna), tx = semua.filter(x => x.akun === a.id || x.ke === a.id).slice(0, 2), w = foto ? '#1C1233' : a.warna, t = g ? '#fff' : '#1C1233';
    return `<section class="kartu${g ? ' gelap' : ''}${foto ? ' foto' : ''}${i === b ? ' buka' : ''}" style="top:${posisi(i, b)}px;background-color:${w};color:${t};${foto ? `background-image:url(${foto})` : ''}">${foto ? '' : `<svg viewBox="0 0 366 262" preserveAspectRatio="xMaxYMin slice" aria-hidden="true"><path d="${MOTIF[a.motif]?.[1] || ''}"/></svg>`}
<button class="kepala" data-a="kartu" data-v="${a.id}" aria-expanded="${i === b}"><b>${e(a.nama)}</b><span class="pil">${D.set.sembunyi ? '••••••' : (H.saldo(D, a) < 0 ? '−' : '') + f(H.saldo(D, a))}</span></button>
<div class="dalam"${i === b ? '' : ' inert'}><div class="rc">${tx.map(x => { const n = H.pengaruh(x, a.id); return `<div class="baris"><span>${e(judulTx(x))}, ${tg(x.tgl)}</span><span class="t">${tanda(n)}${tutupi(n)}</span></div>`; }).join('') || '<div class="baris"><span>Belum ada transaksi</span></div>'}</div>
<div class="tiga"><button data-a="lihat" data-v="${a.id}" style="background:${t};color:${w}">Lihat semua</button><button class="pil" data-a="pindah" data-v="${a.id}">Pindah dana</button><button class="pil" data-a="desain" data-v="${a.id}">Atur</button></div></div></section>`;
  }).join('') + '</div>';
}
function bukaKartu(v) {
  const l = hidup(), b = l.findIndex(a => a.id === v); S.buka = v;
  document.querySelectorAll('.kartu').forEach((k, i) => { k.style.top = posisi(i, b) + 'px'; k.classList.toggle('buka', i === b); $('.kepala', k).setAttribute('aria-expanded', i === b); $('.dalam', k).inert = i !== b; });
  $('#tumpuk').style.height = tinggiTumpuk(l.length, b) + 'px';
}

function navPer(p) {
  return `<div class="nper"><button class="bulat" data-a="perMundur" aria-label="Periode sebelumnya">${ikon(I.kiri)}</button><div>${tg(p.awal)} sampai ${p.buka ? 'sekitar ' : ''}${tg(p.akhir)}</div><button class="bulat" data-a="perMaju" aria-label="Periode berikutnya"${p.buka ? ' disabled style="opacity:.35"' : ''}>${ikon(I.kanan)}</button></div>`;
}
const ribu = n => n >= 999500 ? (n / 1e6).toLocaleString('id-ID', { maximumFractionDigits: 1 }) + 'jt' : Math.round(n / 1000) + 'rb';
function lKalender() {
  const p = per(), l = H.dalam(D, p), h = H.perHari(l, p), maks = Math.max(...h), tag = new Map();
  if (p.buka) H.tagihanDatang(D, p, KINI).forEach(x => tag.set(x.tgl, [...(tag.get(x.tgl) || []), x.u]));
  const kini = KINI >= p.awal && KINI <= p.akhir; let s = S.hari; if (!s || s < p.awal || s > p.akhir) s = kini ? KINI : p.akhir;
  const top = h.map((n, i) => [n, i]).filter(x => x[0]).sort((a, b) => b[0] - a[0]).slice(0, 3), ke = H.selisih(p.awal, s), isi = urutTx(l.filter(x => x.tgl === s));
  return kepala() + `${navPer(p)}<section class="kal" aria-label="Kalender periode gaji"><div class="baris" style="padding:0 4px 10px;font-size:15px"><b>${kini ? 'Hari ke-' + (H.selisih(p.awal, KINI) + 1) : H.panjang(p) + ' hari'}</b><span class="r">Keluar ${f(H.keluar(l))}</span></div><div class="grid7">${HR.map(x => `<div>${x}</div>`).join('')}${'<div></div>'.repeat(H.hariMinggu(p.awal))}${h.map((n, i) => {
    const t = H.tambahHari(p.awal, i), g = tag.get(t), k = n ? (n > maks * .66 ? 'c' : n > maks * .33 ? 'b' : 'a') : g ? 'tg' : '';
    return `<button class="tgl ${k}${t === KINI ? ' kini' : ''}" data-a="hari" data-v="${t}" aria-pressed="${t === s}" aria-label="Hari ke-${i + 1}, ${tg(t)}${n ? ', keluar ' + rp(n) : ''}${g ? ', ada tagihan' : ''}">${+t.slice(8)}<small>${n ? (n < 1000 ? n : ribu(n)) : g ? 'tagihan' : ''}</small></button>`;
  }).join('')}</div></section>
${top.length ? `<h2 class="isi" style="margin-top:18px">Hari paling boros</h2><div class="top3">${top.map(([n, i]) => `<button data-a="hari" data-v="${H.tambahHari(p.awal, i)}"><b>Hari ke-${i + 1}</b>${rp(n)}</button>`).join('')}</div>` : '<div style="height:18px"></div>'}${pola()}
<div class="isi"><div class="baris"><h2>Hari ke-${ke + 1}, ${tg(s)}</h2><span class="r k">${h[ke] ? 'Keluar ' + f(h[ke]) : ''}</span></div>${isi.map(x => barisKecil(judulTx(x), x.jenis === 'keluar' ? -x.jml : x.jenis === 'transfer' ? null : x.jml, x.jml)).join('')}${(tag.get(s) || []).map(u => barisKecil(u.nama + ', akan jatuh tempo', -u.jml, u.jml)).join('')}${!isi.length && !tag.get(s) ? '<p class="r k" style="padding:8px 0">Belum ada catatan di hari ini.</p>' : ''}</div>`;
}
const barisKecil = (n, a, j) => `<div class="baris" style="padding:6px 0;font-size:15px"><span>${e(n)}</span><span class="t">${a === null ? '' : tanda(a)}${f(j)}</span></div>`;
// Pola baru ditampilkan setelah ada minimal tiga periode selesai yang berisi catatan
function pola() {
  const n = [], a = []; let t = H.tambahHari(H.periode(D, KINI, KINI).awal, -1), k = 0;
  for (let i = 0; i < 12; i++) { const p = H.periode(D, t, KINI), l = H.dalam(D, p); if (!H.keluar(l)) break; H.perHari(l, p).forEach((v, j) => { a[j] = (a[j] || 0) + v; n[j] = (n[j] || 0) + 1; }); k++; t = H.tambahHari(p.awal, -1); }
  if (k < 3) return '';
  const r = a.map((v, i) => [v / n[i], i, n[i]]).filter(x => x[2] >= 3).sort((x, y) => y[0] - x[0])[0];
  return `<p class="isi k r" style="margin:-6px 0 16px">Dari ${k} periode terakhir, biasanya paling boros di hari ke-${r[1] + 1}, rata-rata ${rp(Math.round(r[0]))}.</p>`;
}

function lTransaksi() {
  const q = S.cari.trim().toLowerCase(), p = per(); let l = q ? D.tx : H.dalam(D, p);
  if (S.saring !== 'semua') l = l.filter(x => x.jenis === S.saring);
  if (S.akun) l = l.filter(x => x.akun === S.akun || x.ke === S.akun);
  if (q) l = l.filter(x => [judulTx(x), metaTx(x), kat(x.kat).nama, x.jml, ...(x.rinci || []).flatMap(r => [r.nama, kat(r.kat).nama])].join(' ').toLowerCase().includes(q));
  const h = new Map(); urutTx(l).slice(0, 400).forEach(x => h.set(x.tgl, [...(h.get(x.tgl) || []), x]));
  const nm = t => t === KINI ? 'Hari ini' : t === H.tambahHari(KINI, -1) ? 'Kemarin' : HRP[H.hariMinggu(t)];
  return `<div class="isi"><h1 style="font-size:26px;font-weight:800;padding-top:8px">Transaksi</h1></div>${q ? '<p class="isi r k" style="margin:10px 0">Mencari di semua periode</p>' : navPer(p)}
<input class="c" type="search" id="cari" data-i="cari" value="${e(S.cari)}" placeholder="Cari catatan, barang, atau akun" aria-label="Cari transaksi" autocomplete="off">
<div class="geser" style="margin-block:10px">${S.akun ? `<button class="cip" data-a="lepasAkun" aria-pressed="true">${e(akun(S.akun)?.nama)} ✕</button>` : ''}${[['semua', 'Semua'], ['keluar', 'Keluar'], ['masuk', 'Masuk'], ['transfer', 'Transfer']].map(s => `<button class="cip" data-a="saring" data-v="${s[0]}" aria-pressed="${S.saring === s[0]}">${s[1]}</button>`).join('')}</div>
<div id="daftar">${[...h].map(([t, l]) => `<section class="hari"><div class="baris"><h2 style="font-size:15px">${nm(t)}, ${tg(t)}</h2><span class="r k">${H.keluar(l) ? 'Keluar ' + rp(H.keluar(l)) : ''}</span></div><div class="kotak">${l.map(barisTx).join('')}</div></section>`).join('') || `<p class="kosong">${D.tx.length ? 'Tidak ada transaksi yang cocok.' : 'Belum ada transaksi. Tekan tombol tambah untuk mulai mencatat.'}</p>`}</div>`;
}
function barisTx(x) {
  const n = S.akun ? H.pengaruh(x, S.akun) : x.jenis === 'keluar' ? -x.jml : x.jenis === 'transfer' ? 0 : x.jml, b = S.tx === x.id;
  return `<div><button class="tx" data-a="tx" data-v="${x.id}" aria-expanded="${b}"><span><b>${e(judulTx(x))}</b><small>${e(metaTx(x))}</small></span><span class="n${n > 0 ? ' msk' : ''}">${tanda(n)}${rp(x.jml).replace('−', '')}</span></button>${b ? `${x.rinci?.length ? `<div class="rincian">${x.rinci.map(r => `<div class="baris"><span>${e(r.nama)}<span class="r">, ${e(kat(r.kat).nama)}</span></span><span>${f(r.jml)}</span></div>`).join('')}</div>` : ''}<div class="aksi">${x.jenis === 'koreksi' ? '' : `<button data-a="edit" data-v="${x.id}">Edit</button><button data-a="lagi" data-v="${x.id}">Catat lagi</button>`}<button class="h" data-a="hapus" data-v="${x.id}">Hapus</button></div>` : ''}</div>`;
}

function lLaporan() {
  const p = per(), l = H.dalam(D, p), k = H.perKategori(l), tot = H.keluar(l), b = [];
  let t = p.awal; for (let i = 0; i < 3; i++) { const q = H.periode(D, t, KINI), n = H.keluar(H.dalam(D, q)); if (i && !n) break; b.push([q, Math.round(n / H.hariJalan(q, KINI))]); t = H.tambahHari(q.awal, -1); }
  const m = Math.max(1, ...b.map(x => x[1])), mk = k[0]?.jml || 1;
  return `<div class="isi"><h1 style="font-size:26px;font-weight:800;padding-top:8px">Laporan</h1></div>${navPer(p)}<section class="panel"><div>Rata-rata keluar per hari</div><div class="besar" style="font-size:40px">${rp(b[0][1])}</div>${b.length > 1 ? `<div class="batang">${b.map(([q, n], i) => `<span>${i ? tg(q.awal) + '–' + tg(q.akhir) : 'Periode ini'}</span><i class="${i ? '' : 's'}" style="width:${Math.max(3, n / m * 100)}%"></i><span class="kn${i ? '' : ' t'}">${f(n)}</span>`).join('')}</div>` : ''}<div class="baris" style="margin-top:14px;padding-top:12px;border-top:1px solid #7650E8"><span>Masuk<br><b>${f(H.masuk(l))}</b></span><span>Keluar<br><b>${f(tot)}</b></span><span class="kn">Selisih<br><b>${H.masuk(l) < tot ? '−' : ''}${f(H.masuk(l) - tot)}</b></span></div></section>
<section class="isi" style="margin-top:18px"><div class="baris"><h2>Uang keluar ke mana</h2><span class="r">${rp(tot)}</span></div>${k.map(x => { const o = S.kat === x.kat; return `<button class="kat" data-a="katLap" data-v="${x.kat}" aria-expanded="${o}"><span class="baris"><b style="font-weight:600">${e(kat(x.kat).nama)}</b><span>${f(x.jml)} <span class="r k">${Math.round(x.jml / tot * 100)}%</span></span></span><i style="width:${Math.max(1, x.jml / mk * 100)}%;background:${kat(x.kat).warna}"></i></button>${o ? `<div class="rincian">${urutTx(l).filter(y => y.jenis === 'keluar').flatMap(y => H.pecah(y).filter(r => r.kat === x.kat).map(r => `<div class="baris"><span>${e(r.nama || kat(r.kat).nama)}<span class="r">, ${tg(y.tgl)}</span></span><span>${f(r.jml)}</span></div>`)).join('')}</div>` : ''}`; }).join('') || '<p class="kosong">Belum ada pengeluaran di periode ini.</p>'}</section>`;
}

function lBerulang() {
  const t = H.tagihanDatang(D, H.periode(D, KINI, KINI), KINI), n = t.reduce((a, x) => a + x.jml, 0);
  return `<div class="isi"><h1 style="font-size:26px;font-weight:800;padding-top:8px">Berulang</h1><p class="r" style="margin:4px 0 16px">${t.length ? `${t.length} tagihan, ${rp(n)}, jatuh sebelum gajian berikutnya.` : 'Tidak ada tagihan sebelum gajian berikutnya.'}</p></div>
${D.ulang.map(u => `<article style="padding:14px 16px;border-radius:22px;margin-bottom:10px;background:var(${u.aktif ? '--kabut' : '--lila'})"><div class="baris t"><span>${e(u.nama)}</span><span>${rp(u.jml)}</span></div><p class="r k" style="margin:2px 0 10px">${u.pola === 'bulan' ? 'Tiap tanggal ' + +u.mulai.slice(8) : 'Tiap hari ' + HRP[H.hariMinggu(u.mulai)]}, ${u.aktif ? 'berikutnya ' + tg(H.berikutnya(u) || u.mulai) : 'sedang dijeda'}, ${e(akun(u.akun)?.nama)}</p><div class="aksi" style="padding:0"><button data-a="jeda" data-v="${u.id}"${u.aktif ? '' : ' style="background:var(--ungu);color:#fff"'}>${u.aktif ? 'Jeda' : 'Lanjutkan'}</button><button data-a="ubahUlang" data-v="${u.id}">Ubah jumlah</button><button data-a="henti" data-v="${u.id}">Hentikan</button></div></article>`).join('') || '<p class="kosong">Belum ada transaksi berulang. Saat mencatat, ketuk "Sekali saja" sampai menjadi "Tiap bulan".</p>'}
<p class="isi r k">Dicatat otomatis pada tanggalnya, saat aplikasi dibuka. Tanggal 31 dicatat di hari terakhir bulan yang lebih pendek.</p>`;
}

/* ---------- Layar di atas layar (Catat, Nota, Atur, ...) ---------- */
const LAPIS = {};
function masukLayar(nama, isi = {}) { S.lapis.push({ nama, ...isi }); history.pushState({ n: S.lapis.length }, ''); $('#kabar').classList.remove('on'); lapis(); }
function lapis() {
  const w = $('#lapis'), l = S.lapis.at(-1); document.body.style.overflow = l ? 'hidden' : '';
  $('#app').inert = $('#nav').inert = !!l;
  if (!l) { w.innerHTML = ''; return; }
  const y = $('.gulir', w)?.dataset.n === l.nama ? $('.gulir', w).scrollTop : 0;
  w.innerHTML = `<div class="layar">${LAPIS[l.nama](l)}</div>`; const g = $('.gulir', w); if (g) { g.dataset.n = l.nama; g.scrollTop = y; }
  l.sesudah?.();
}
const kembali = (n = 1) => new Promise(ok => { const c = () => { removeEventListener('popstate', c); setTimeout(ok); }; addEventListener('popstate', c); history.go(-n); });
const keluarSemua = () => S.lapis.length ? kembali(S.lapis.length) : Promise.resolve();
addEventListener('popstate', v => { S.lapis.length = Math.min(S.lapis.length, v.state?.n || 0); lapis(); });
const kepalaL = (t, x = '') => `<header><h1>${e(t)}</h1>${x}<button class="bulat polos" data-a="tutup" aria-label="Tutup">${ikon(I.tutup)}</button></header>`;
const pilihAkun = (aksi, dipilih, kecuali) => `<div class="geser">${hidup().filter(a => a.id !== kecuali).map(a => `<button class="cip" data-a="${aksi}" data-v="${a.id}" aria-pressed="${a.id === dipilih}">${e(a.nama)}</button>`).join('')}</div>`;

// Catat
function catat(isi = {}) {
  const l = hidup(); if (!l.length) return akunBaru();
  masukLayar('catat', { x: { jenis: 'keluar', jml: '', kat: '', akun: D.set.akunAkhir && l.some(a => a.id === D.set.akunAkhir) ? D.set.akunAkhir : l[0].id, ke: '', tgl: KINI, cat: '', pola: '', ...isi } });
}
LAPIS.catat = ({ x }) => {
  const semua = H.urutKategori(D, x.jenis, D.set.urut, KINI); let ks = x.semua || semua.length <= 8 ? semua : semua.slice(0, 8);
  if (x.kat && !ks.some(k => k.id === x.kat) && semua.some(k => k.id === x.kat)) ks = [...ks.slice(0, 7), semua.find(k => k.id === x.kat)];
  return `${kepalaL(x.id ? 'Edit transaksi' : 'Catat', x.id ? '' : '<button class="cip" style="background:var(--langit);color:#06283A" data-a="foto">Foto nota</button>')}
<div class="gulir"><div class="seg">${[['keluar', 'Keluar'], ['masuk', 'Masuk'], ['transfer', 'Transfer']].map(j => `<button data-a="cJenis" data-v="${j[0]}" aria-pressed="${x.jenis === j[0]}">${j[1]}</button>`).join('')}</div>
<div class="jml"><div class="besar" id="jml" aria-live="polite">${rp(+x.jml || 0)}</div></div>
<div class="sub"><h2 style="font-size:15px">${x.jenis === 'masuk' ? 'Masuk ke' : 'Dari akun'}</h2></div>${pilihAkun('cAkun', x.akun)}
${x.jenis === 'transfer' ? `<div class="sub" style="margin-top:8px"><h2 style="font-size:15px">Pindah ke akun</h2></div>${pilihAkun('cKe', x.ke, x.akun)}<p class="r k" style="margin-top:10px">Transfer tidak dihitung sebagai uang keluar.</p>` : `<div class="sub" style="margin-top:4px"><h2 style="font-size:15px">Kategori</h2><button class="tau" data-a="cUrut">${D.set.urut === 'abjad' ? 'Urut A–Z' : 'Sering dipakai'}</button></div><div class="gkat">${ks.map(k => `<button data-a="cKat" data-v="${k.id}" aria-pressed="${k.id === x.kat}">${ikon(IKON[k.ikon] || IKON.lain)}${e(k.nama)}</button>`).join('')}</div>${ks.length < semua.length ? '<button class="tau" data-a="cSemua">Semua kategori</button>' : ''}`}
${kat(x.kat).gaji && x.jenis === 'masuk' && x.id ? `<label class="cek"><input type="checkbox" data-c="mulai"${x.mulai ? ' checked' : ''}>Gaji ini memulai periode baru</label>` : ''}
<input class="c" data-i="cat" value="${e(x.cat)}" maxlength="80" placeholder="Catatan, misalnya es degan" aria-label="Catatan" autocomplete="off" enterkeyhint="done" style="margin-top:12px">
<div class="dua2" style="margin-top:8px"><input class="c" type="date" data-c="tgl" value="${x.tgl}" max="${KINI}" aria-label="Tanggal" style="margin:0"><button class="cip" style="min-height:50px${x.pola ? ';background:var(--ungu);color:#fff' : ''}" data-a="cPola"${x.id ? ' disabled hidden' : ''}>${{ '': 'Sekali saja', bulan: 'Tiap bulan', minggu: 'Tiap minggu' }[x.pola]}</button></div></div>
<div class="pad">${['1', '2', '3', '4', '5', '6', '7', '8', '9', '000', '0', '⌫'].map(k => `<button data-a="cAngka" data-v="${k}"${k === '⌫' ? ' aria-label="Hapus angka"' : ''}>${k}</button>`).join('')}</div>
<div class="kaki"><button class="tb u" data-a="cSimpan">Simpan ${x.jenis === 'transfer' ? 'transfer' : 'uang ' + x.jenis}</button></div>`;
};
async function simpanCatat(x) {
  const j = +x.jml;
  if (!j) return kabar('Isi jumlahnya dulu.');
  if (x.jenis !== 'transfer' && !x.kat) return kabar('Pilih kategorinya dulu.');
  if (x.jenis === 'transfer' && (!x.ke || x.ke === x.akun)) return kabar('Pilih akun tujuannya dulu.');
  if (!x.tgl || x.tgl > KINI) return kabar(x.tgl ? 'Tanggalnya belum terjadi. Pakai hari ini atau sebelumnya.' : 'Isi tanggalnya dulu.');
  let mulai = !!x.mulai && x.jenis === 'masuk' && !!kat(x.kat).gaji;
  if (!x.id && x.jenis === 'masuk' && kat(x.kat).gaji && !H.awalPeriode(D).includes(x.tgl)) {
    const r = await tanya('Gaji masuk. Mulai periode baru?', `Periode sebelumnya ditutup ${tg(H.tambahHari(x.tgl, -1))}. Kalau salah, bisa diubah lewat Edit di transaksi gaji ini.`, [['Ya, mulai ' + tg(x.tgl), 'ya', 'g'], ['Tidak, tetap di periode ini', 'tidak']]);
    if (!r) return; mulai = r === 'ya';
  }
  const t = { id: x.id || id(), tgl: x.tgl, jenis: x.jenis, akun: x.akun, jml: j, cat: x.cat.trim() };
  if (x.jenis === 'transfer') t.ke = x.ke; else t.kat = x.kat; if (mulai) t.mulai = true; if (x.ulang) t.ulang = x.ulang;
  await keluarSemua();
  ubah(() => {
    if (x.id) D.tx[D.tx.findIndex(y => y.id === x.id)] = t;
    else {
      if (x.pola) { const u = { id: id(), nama: t.cat || (t.jenis === 'transfer' ? judulTx(t) : kat(t.kat).nama), jml: j, jenis: t.jenis, akun: t.akun, ke: t.ke, kat: t.kat, pola: x.pola, mulai: t.tgl, terakhir: t.tgl, aktif: true, lewati: [] }; D.ulang.push(u); t.ulang = u.id; }
      D.tx.push(t); H.jalankanBerulang(D, KINI, id); D.set.akunAkhir = t.akun;
    }
  }, `Tersimpan: ${judulTx(t)}, ${rp(j)}`);
}

// Nota
async function pilihFoto(berkas) {
  if (!berkas) return;
  try {
    const b = await createImageBitmap(berkas), s = Math.min(1, 1700 / Math.max(b.width, b.height)), c = document.createElement('canvas');
    c.width = Math.round(b.width * s); c.height = Math.round(b.height * s); c.getContext('2d').drawImage(b, 0, 0, c.width, c.height); b.close();
    const g = { asli: c, tutup: [] };
    if (S.lapis.at(-1)?.nama === 'foto') Object.assign(S.lapis.at(-1), g), lapis(); else masukLayar('foto', { ...g, sesudah: siapKanvas });
  } catch { kabar('Foto ini tidak bisa dibuka. Coba foto lain.'); }
}
LAPIS.foto = l => l.baca ? `${kepalaL('Membaca nota')}<div class="gulir" style="display:grid;place-content:center;text-align:center"><div class="putar"></div><h2>Sedang membaca nota</h2><p class="r">Biasanya kurang dari satu menit.</p></div>` : `${kepalaL('Foto nota')}<div class="gulir"><p class="r k" style="margin-bottom:10px">Usap di atas foto untuk menutup nomor kartu atau hal lain yang tidak perlu dikirim. Foto dikirim ke Gemini lewat spreadsheet-mu.</p><canvas id="kanvas"></canvas></div><div class="kaki dua"><button class="tb" data-a="fUlang">Ulangi</button><button class="tb u" data-a="fBaca">Baca nota</button></div>`;
function siapKanvas() {
  const l = S.lapis.at(-1), k = $('#kanvas'); if (!k) return; k.width = l.asli.width; k.height = l.asli.height;
  const x = k.getContext('2d'), lukis = r => { x.drawImage(l.asli, 0, 0); x.fillStyle = '#1C1233'; [...l.tutup, r].filter(Boolean).forEach(t => x.fillRect(...t)); }; lukis();
  let m; const at = v => { const b = k.getBoundingClientRect(); return [(v.clientX - b.left) / b.width * k.width, (v.clientY - b.top) / b.height * k.height]; };
  const kotak = v => { const p = at(v), t = k.width * .035; const a = Math.min(m[0], p[0]), c = Math.min(m[1], p[1]); return [a - t / 2, c - t / 2, Math.abs(p[0] - m[0]) + t, Math.abs(p[1] - m[1]) + t]; };
  k.onpointerdown = v => { m = at(v); k.setPointerCapture(v.pointerId); }; k.onpointermove = v => m && lukis(kotak(v));
  k.onpointerup = v => { if (!m) return; const r = kotak(v); m = null; if (r[2] + r[3] > k.width * .1) l.tutup.push(r); lukis(); }; k.onpointercancel = () => { m = null; lukis(); };
}
async function bacaNota(l) {
  const foto = $('#kanvas').toDataURL('image/jpeg', .85).split(',')[1]; l.baca = true; lapis();
  try {
    const r = await P.kirim(AWAN, { aksi: 'nota', foto, kategori: D.kategori.filter(k => k.jenis === 'keluar' && !k.arsip).map(k => k.nama) }, 100);
    if (S.lapis.at(-1) !== l) return;
    const n = H.rapikanNota(r.nota, D, KINI); if (!n.item.length) throw new P.Gagal('Tidak ada barang yang terbaca. Coba foto yang lebih terang dan lurus.');
    S.lapis.pop(); S.lapis.push({ nama: 'nota', n }); lapis();
  } catch (x) {
    if (S.lapis.at(-1) !== l) return; l.baca = false; lapis();
    const a = await tanya('Nota belum terbaca', x.message, x.kode === 'sambung' || x.kode === 'token' ? [['Buka pengaturan cadangan', 'atur', 'g'], ['Tutup', 0, 'p']] : [['Ketik sendiri', 'ketik', 'g'], ['Coba lagi', 0]]);
    if (a === 'atur') { await keluarSemua(); masukLayar('awan'); } if (a === 'ketik') { await keluarSemua(); catat(); }
  }
}
LAPIS.nota = ({ n, buka }) => {
  const j = H.jumlahNota(n), beda = n.total ? n.total - j : 0, g = H.perKategori([{ jenis: 'keluar', rinci: n.item }]), ganda = H.notaGanda(D, n);
  return `${kepalaL(n.id ? 'Edit nota' : 'Hasil baca nota')}<div class="gulir"><section class="panel" style="margin-inline:-8px"><div>${n.item.length} barang${n.total && !beda ? ', cocok dengan total nota' : ''}</div><div class="besar" style="font-size:42px">${rp(j)}</div><div class="campur" aria-hidden="true">${g.map(x => `<i style="flex:${Math.max(0, x.jml)} 1 0;background:${kat(x.kat).warna === '#5427D6' ? '#CDBEFB' : kat(x.kat).warna}"></i>`).join('')}</div></section>
${beda ? `<div class="peringatan">Total di nota ${rp(n.total)}, selisih ${rp(beda)}. Periksa barangnya, atau<br><button class="tau" style="color:inherit" data-a="nSelisih">catat selisihnya di Lainnya</button></div>` : ''}${ganda ? `<div class="peringatan">Mungkin sudah pernah dicatat: ${e(judulTx(ganda))}, ${tg(ganda.tgl)}, ${rp(ganda.jml)}.</div>` : ''}${n.tglRagu ? '<div class="peringatan">Tanggalnya kurang jelas di nota. Tolong periksa.</div>' : ''}
<div class="dua2"><label class="f">Toko<input data-i="nToko" value="${e(n.toko)}" maxlength="40"></label><label class="f">Tanggal<input type="date" data-c="nTgl" value="${n.tgl}" max="${KINI}"></label></div>
<div class="f" style="margin-bottom:7px">${n.akun ? 'Dibayar dari' : 'Dibayar pakai akun mana?'}${n.bayar ? `<span class="r k" style="font-weight:400"> di nota: ${e(n.bayar)}</span>` : ''}</div>${pilihAkun('nAkun', n.akun)}
${g.map(x => `<section style="padding-top:14px"><div class="baris t" style="font-size:17px"><span><i class="titik" style="background:${kat(x.kat).warna}"></i>${e(kat(x.kat).nama)}</span><span>${f(x.jml)}</span></div>${n.item.map((b, i) => b.kat !== x.kat ? '' : `<button class="brg" data-a="nBuka" data-v="${i}" aria-expanded="${buka === i}"><span>${e(b.nama)}${b.qty > 1 ? `<span class="r"> ×${b.qty}</span>` : ''}</span><span>${b.jml < 0 ? '−' : ''}${f(b.jml)}</span></button>${buka === i ? `<div class="sunting"><div class="dua2"><label class="f">Nama<input data-i="nNama" value="${e(b.nama)}" maxlength="60"></label><label class="f">Harga<input data-c="nJml" value="${b.jml}" inputmode="numeric"></label></div><label class="f">Kategori<select data-c="nKat">${H.urutKategori(D, 'keluar', 'abjad', KINI).map(k => `<option value="${k.id}"${k.id === b.kat ? ' selected' : ''}>${e(k.nama)}</option>`).join('')}</select></label><button class="tau" style="color:#8A1F14" data-a="nHapus">Hapus barang</button></div>` : ''}`).join('')}</section>`).join('')}
<button class="tau" data-a="nTambah">+ Tambah barang</button></div><div class="kaki"><button class="tb u" data-a="nSimpan"${n.akun && j > 0 ? '' : ' disabled'}>${n.akun ? `Simpan ke ${g.length} kategori` : 'Pilih akun dulu'}</button></div>`;
};
async function simpanNota(n) {
  const t = { id: n.id || id(), tgl: n.tgl, jenis: 'keluar', akun: n.akun, jml: H.jumlahNota(n), cat: n.toko.trim() || 'Belanja', kat: H.perKategori([{ jenis: 'keluar', rinci: n.item }])[0].kat, rinci: n.item.map(({ nama, qty, jml, kat }) => ({ nama, qty, jml, kat })) };
  await keluarSemua();
  ubah(() => { if (n.id) D.tx[D.tx.findIndex(y => y.id === n.id)] = t; else D.tx.push(t); t.rinci.forEach(r => { D.ingat[H.kunciBarang(r.nama)] = r.kat; }); }, `Tersimpan: ${t.cat}, ${rp(t.jml)}`);
}

// Akun
const akunBaru = () => masukLayar('desain', { a: { id: '', nama: '', awal: '', warna: WARNA[hidup().length % WARNA.length][0], motif: hidup().length % 5 }, foto: null });
LAPIS.desain = ({ a, foto }) => {
  const g = foto ? true : gelap(a.warna);
  return `${kepalaL(a.id ? 'Atur kartu' : 'Akun baru')}<div class="gulir"><div class="contoh${g ? ' gelap' : ''}${foto ? ' foto' : ''}" style="background-color:${foto ? '#1C1233' : a.warna};color:${g ? '#fff' : '#1C1233'};${foto ? `background-image:url(${foto})` : ''}">${foto ? '' : `<svg viewBox="0 0 366 262" preserveAspectRatio="xMaxYMin slice" aria-hidden="true"><path d="${MOTIF[a.motif][1]}"/></svg>`}<div class="kepala"><b id="cn">${e(a.nama || 'Nama akun')}</b></div></div>
<label class="f">Nama akun<input data-i="dNama" value="${e(a.nama)}" maxlength="24" autocomplete="off" placeholder="misalnya BCA"></label>${a.id ? '' : `<label class="f">Saldo awal<input data-i="dAwal" value="${e(a.awal)}" inputmode="numeric" placeholder="0"></label>`}
<div class="f">Warna</div><div class="g6" role="radiogroup" aria-label="Warna">${WARNA.map(w => `<button role="radio" data-a="dWarna" data-v="${w[0]}" aria-checked="${!foto && a.warna === w[0]}" aria-label="${w[1]}" style="background:${w[0]}"></button>`).join('')}</div>
<div class="f">Motif</div><div class="g6" role="radiogroup" aria-label="Motif">${MOTIF.map((m, i) => `<button role="radio" data-a="dMotif" data-v="${i}" aria-checked="${!foto && a.motif === i}" aria-label="${m[0]}"><svg viewBox="120 0 230 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><path d="${m[1]}"/></svg></button>`).join('')}</div>
<div class="f" style="margin-bottom:8px">Atau pakai gambar kartumu</div><label class="tb l berkas">${foto ? 'Ganti gambar' : 'Pilih dari galeri'}<input type="file" accept="image/*" data-c="dFoto" aria-label="Pilih gambar kartu dari galeri"></label><p class="r k" style="margin-top:8px">Gambar hanya disimpan di HP ini. Nomor, nama, dan masa berlaku bisa dihapus setelah gambar dipilih.</p>${foto ? '<div class="dua2" style="margin-top:8px"><button class="tb" data-a="dGambar">Atur gambar</button><button class="tb" data-a="dLepas">Lepas gambar</button></div>' : ''}
${a.id ? `<div class="f">Lainnya</div><div class="dua2" style="margin-top:8px"><button class="tb" data-a="dNaik">Geser ke atas</button><button class="tb" data-a="dTurun">Geser ke bawah</button></div><button class="tb" style="margin-top:8px" data-a="dKoreksi">Samakan saldo dengan aslinya</button><button class="tb h" style="margin-top:8px" data-a="dHapus">Hapus akun</button>` : ''}</div><div class="kaki"><button class="tb u" data-a="dSimpan">Simpan</button></div>`;
};
// Atur gambar: geser, perbesar, hapus tulisan, samarkan
const LG = 900, TG = 644;
async function aturGambar(sumber) {
  try {
    const b = typeof sumber === 'string' ? await createImageBitmap(await (await fetchGambar(sumber))) : await createImageBitmap(sumber), l = { b, asli: b, z: 1, x: .5, y: .5, samar: 0, mode: 'geser', kecil: typeof sumber !== 'string' && b.width < 700 ? b.width : 0, sesudah: siapPotong };
    masukLayar('potong', l);
  } catch { kabar('Gambar ini tidak bisa dibuka.'); }
}
const fetchGambar = async u => { const t = atob(u.split(',')[1]), a = new Uint8Array(t.length); for (let i = 0; i < t.length; i++) a[i] = t.charCodeAt(i); return new Blob([a], { type: 'image/jpeg' }); };
LAPIS.potong = l => `${kepalaL('Atur gambar')}<div class="gulir"><canvas id="kp" width="${LG}" height="${TG}"></canvas><div class="seg" style="margin-top:12px">${[['geser', 'Geser'], ['hapus', 'Hapus tulisan']].map(m => `<button data-a="pMode" data-v="${m[0]}" aria-pressed="${l.mode === m[0]}">${m[1]}</button>`).join('')}</div>
<p class="r k" style="margin-top:10px">${l.mode === 'geser' ? 'Geser gambar dengan jari, lalu perbesar bagian yang ingin dipakai.' : 'Usap di atas nomor, nama, atau logo. Bagian itu diisi dengan warna di sekitarnya.'}</p>
${l.mode === 'geser' ? `<label class="f">Perbesar<input type="range" class="geseran" data-i="pZ" min="1" max="4" step=".02" value="${l.z}"></label>` : `<label class="f">Lebar usapan<input type="range" class="geseran" data-i="pL" min="20" max="120" value="${l.lebar || 56}"></label>`}
<label class="f">Samarkan<input type="range" class="geseran" data-i="pS" min="0" max="40" value="${l.samar}"></label>
${l.kecil ? `<div class="peringatan">Gambar ini hanya selebar ${l.kecil} piksel, jadi tampak buram. Pakai gambar minimal 900 piksel, atau naikkan Samarkan supaya menjadi latar yang halus.</div>` : ''}<div class="dua2" style="margin-top:12px"><button class="tb" id="pu" data-a="pUrung"${l.dulu?.length ? '' : ' disabled'}${l.mode === 'hapus' ? '' : ' hidden'}>Urungkan</button><button class="tb" data-a="pUlang">Dari awal</button></div></div><div class="kaki"><button class="tb u" data-a="pPakai">Pakai gambar ini</button></div>`;
function lukisPotong(l, x, samar = l.samar) {
  const s = Math.max(LG / l.b.width, TG / l.b.height) * l.z, w = l.b.width * s, h = l.b.height * s, a = [(LG - w) * l.x, (TG - h) * l.y, w, h];
  x.imageSmoothingQuality = 'high'; x.filter = 'none'; x.drawImage(l.b, ...a);
  if (samar) { x.filter = `blur(${samar}px)`; x.drawImage(l.b, ...a); x.filter = 'none'; }
}
const bakar = l => { const c = document.createElement('canvas'); c.width = LG; c.height = TG; lukisPotong(l, c.getContext('2d', { willReadFrequently: true }), 0); l.b = c; l.z = 1; l.x = l.y = .5; };
// Mengisi bagian yang diusap dari tepi ke tengah memakai warna sekitarnya
function isiSekitar(c, topeng) {
  const x = c.getContext('2d', { willReadFrequently: true }), g = x.getImageData(0, 0, LG, TG), p = g.data, m = topeng.getContext('2d').getImageData(0, 0, LG, TG).data, k = new Uint8Array(LG * TG); let sisa = [];
  for (let i = 0; i < k.length; i++) if (m[i * 4 + 3] > 20) { k[i] = 1; sisa.push(i); }
  const semua = sisa, tetangga = (i, f) => { const X = i % LG, Y = (i / LG) | 0; for (let b = -2; b <= 2; b++) for (let a = -2; a <= 2; a++) { const u = X + a, v = Y + b; if (u >= 0 && v >= 0 && u < LG && v < TG && (a || b)) f(v * LG + u); } };
  while (sisa.length) {
    const lagi = [], isi = [];
    for (const i of sisa) { let n = 0, r = 0, h = 0, b = 0; tetangga(i, j => { if (!k[j]) { n++; r += p[j * 4]; h += p[j * 4 + 1]; b += p[j * 4 + 2]; } }); if (n > 3) isi.push([i, r / n, h / n, b / n]); else lagi.push(i); }
    if (!isi.length) break;
    for (const [i, r, h, b] of isi) { p[i * 4] = r; p[i * 4 + 1] = h; p[i * 4 + 2] = b; k[i] = 0; } sisa = lagi;
  }
  for (let u = 0; u < 6; u++) for (const i of semua) { let n = 0, r = 0, h = 0, b = 0; tetangga(i, j => { n++; r += p[j * 4]; h += p[j * 4 + 1]; b += p[j * 4 + 2]; }); p[i * 4] = r / n; p[i * 4 + 1] = h / n; p[i * 4 + 2] = b / n; }
  x.putImageData(g, 0, 0);
}
function siapPotong() {
  const l = S.lapis.at(-1), k = $('#kp'); if (!k) return; const x = k.getContext('2d'), lukis = () => lukisPotong(l, x); lukis(); l.lukis = lukis;
  let m, t; const at = v => { const b = k.getBoundingClientRect(); return [(v.clientX - b.left) / b.width * LG, (v.clientY - b.top) / b.height * TG]; };
  k.onpointerdown = v => { if (!v.isPrimary) return; m = at(v); k.setPointerCapture(v.pointerId); if (l.mode === 'hapus') { t = document.createElement('canvas'); t.width = LG; t.height = TG; usap(m); } };
  const usap = p => { const y = t.getContext('2d'); y.lineCap = 'round'; y.lineWidth = l.lebar || 56; y.strokeStyle = '#FF9CCF'; y.beginPath(); y.moveTo(...m); y.lineTo(p[0] + .1, p[1]); y.stroke(); lukis(); x.globalAlpha = .65; x.drawImage(t, 0, 0); x.globalAlpha = 1; };
  k.onpointermove = v => {
    if (!m || !v.isPrimary) return; const p = at(v);
    if (l.mode === 'hapus') usap(p); else { const s = Math.max(LG / l.b.width, TG / l.b.height) * l.z, w = LG - l.b.width * s, h = TG - l.b.height * s, j = n => Math.min(1, Math.max(0, n)); if (w < -1) l.x = j(l.x + (p[0] - m[0]) / w); if (h < -1) l.y = j(l.y + (p[1] - m[1]) / h); lukis(); }
    m = p;
  };
  k.onpointerup = k.onpointercancel = () => { if (m && t) { const d = document.createElement('canvas'); d.width = LG; d.height = TG; d.getContext('2d').drawImage(l.b, 0, 0); l.dulu = [...(l.dulu || []), d].slice(-6); isiSekitar(l.b, t); lukis(); $('#pu').disabled = false; } m = t = null; };
}

// Pengaturan
LAPIS.atur = () => `${kepalaL('Pengaturan')}<div class="gulir"><div class="kotak">${[['awan', 'Cadangan spreadsheet', AWAN ? (D.set.cadang ? 'Terakhir ' + waktu(D.set.cadang) : 'Tersambung, belum pernah mencadangkan') : 'Belum disambungkan'], ['kategori', 'Kategori', D.kategori.filter(k => !k.arsip).length + ' kategori aktif'], ['tglGaji', 'Tanggal gajian', 'Sekitar tanggal ' + D.set.tglGaji], ['berkas', 'Cadangan berupa file', 'Simpan atau buka file cadangan'], ['arsip', 'Akun yang dihapus', D.akun.filter(a => a.arsip).length + ' akun']].map(x => `<button class="tx" data-a="${x[0]}"><span><b>${x[1]}</b><small>${e(x[2])}</small></span>${ikon(I.kanan)}</button>`).join('')}</div><p class="r k" style="margin-top:16px">Sancaya versi ${VERSI}${UJI ? ' uji ' + UJI : ''}. Data disimpan di HP ini dan ikut hilang kalau data Chrome dihapus, jadi cadangkan secara berkala.</p></div>`;
const waktu = t => new Date(t).toLocaleString('id-ID', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
LAPIS.awan = l => `${kepalaL('Cadangan spreadsheet')}<div class="gulir">${AWAN && !l.ubah ? `<section class="panel" style="margin-inline:-8px"><div>Tersambung ke</div><div style="font-size:24px;font-weight:800">${e(AWAN.buku)}</div><div style="margin-top:6px">${D.set.cadang ? 'Cadangan terakhir ' + waktu(D.set.cadang) : 'Belum pernah mencadangkan'}</div><div>${belumCadang()} perubahan belum dicadangkan</div></section><button class="tb u" style="margin-top:14px" data-a="cadangkan">Cadangkan sekarang</button><button class="tb" style="margin-top:8px" data-a="pulihkan">Pulihkan dari cadangan</button><button class="tb p" style="margin-top:8px" data-a="awanUbah">Ganti sambungan</button><p class="r k" style="margin-top:8px">Foto nota: ${AWAN.gemini ? 'siap dipakai' : 'kunci Gemini belum diisi di spreadsheet'}. Gambar kartu tidak ikut dicadangkan.</p>` : `<p class="r">Isi alamat dan token dari spreadsheet di akun Google pribadimu. Langkahnya ada di PANDUAN.md di repo.</p><label class="f">Alamat aplikasi web (berakhiran /exec)<input data-i="wUrl" value="${e(l.url || '')}" inputmode="url" autocomplete="off" autocapitalize="off" placeholder="https://script.google.com/macros/s/.../exec"></label><label class="f">Token<input data-i="wToken" type="password" value="${e(l.token || '')}" autocomplete="off" autocapitalize="off"></label><button class="tb u" style="margin-top:18px" data-a="sambung">Sambungkan</button>`}</div>`;
const belumCadang = () => (D.set.berubah || 0) - (D.set.tercadang || 0);
function tabel() {
  const nk = i => i ? kat(i).nama : '', na = i => akun(i)?.nama || '';
  return {
    Transaksi: [['Tanggal', 'Jenis', 'Akun', 'Ke akun', 'Kategori', 'Catatan', 'Barang', 'Jumlah']].concat(urutTx(D.tx).flatMap(x => x.rinci?.length ? x.rinci.map(r => [x.tgl, x.jenis, na(x.akun), '', nk(r.kat), x.cat || '', r.nama, r.jml]) : [[x.tgl, x.jenis, na(x.akun), na(x.ke), nk(x.kat), x.cat || '', '', x.jml]])),
    Akun: [['Akun', 'Saldo awal', 'Saldo', 'Status']].concat(D.akun.map(a => [a.nama, a.awal, H.saldo(D, a), a.arsip ? 'dihapus' : 'aktif'])),
    Berulang: [['Nama', 'Jumlah', 'Akun', 'Pola', 'Mulai', 'Status']].concat(D.ulang.map(u => [u.nama, u.jml, na(u.akun), u.pola, u.mulai, u.aktif ? 'aktif' : 'dijeda']))
  };
}
async function sibuk(b, teks, kerja) { const t = b.textContent; b.disabled = true; b.textContent = teks; try { await kerja(); } catch (x) { await tanya('Belum berhasil', x.message, [['Tutup', 0, 'g']]); } finally { b.disabled = false; b.textContent = t; } }
async function cadangkan() {
  const n = D.set.berubah || 0;
  if (!D.tx.length) { const l = (await P.kirim(AWAN, { aksi: 'daftar' })).daftar; if (l[0]?.jumlah && !await tanya('Data di HP ini masih kosong', `Cadangan terakhir berisi ${l[0].jumlah} transaksi. Mungkin kamu ingin memulihkannya, bukan mencadangkan.`, [['Tetap cadangkan', 1], ['Batal', 0, 'g']])) return; }
  const r = await P.kirim(AWAN, { aksi: 'cadangkan', data: D, saldo: H.saldoTotal(D), tabel: tabel() }, 120);
  D.set.cadang = r.waktu; D.set.tercadang = n; tulis(); lapis(); gambar(); kabar(`${r.jumlah} transaksi tersimpan di ${r.buku}`);
}
async function pakaiData(d, asal) {
  if (!H.dataSah(d)) throw new Error('Isi cadangan ini rusak atau bukan milik Sancaya. Data di HP tidak diubah.');
  if (D?.tx.length && !await tanya('Ganti data di HP ini?', `${D.tx.length} transaksi di HP akan diganti dengan ${d.tx.length} transaksi dari ${asal}.`, [['Ya, ganti', 1, 'h'], ['Batal', 0]])) return false;
  d.ingat ||= {}; await keluarSemua(); if (D) ubah(() => { D = d; }, 'Data dipulihkan'); else { D = d; await tulis(); gambar(); kabar('Data dipulihkan'); } S.buka = null; scrollTo(0, 0); mulaiHari(); return true;
}
async function pulihkan() {
  const l = (await P.kirim(AWAN, { aksi: 'daftar' })).daftar; if (!l.length) throw new Error('Belum ada cadangan di spreadsheet ini.');
  const p = await tanya('Pilih cadangan', '', [...l.slice(0, 6).map(x => [`${waktu(x.waktu)}, ${x.jumlah} transaksi`, x.id]), ['Batal', 0, 'p']]); if (!p) return;
  await pakaiData((await P.kirim(AWAN, { aksi: 'pulihkan', id: p })).data, 'cadangan');
}
LAPIS.kategori = l => { const n = Object.fromEntries(D.kategori.map(k => [k.id, H.pakaiKategori(D, k.id)])); return `${kepalaL('Kategori')}<div class="gulir"><div class="seg">${[['keluar', 'Keluar'], ['masuk', 'Masuk']].map(j => `<button data-a="kJenis" data-v="${j[0]}" aria-pressed="${l.jenis === j[0]}">${j[1]}</button>`).join('')}</div><div class="kotak" style="margin-top:12px">${D.kategori.filter(k => k.jenis === l.jenis).sort((a, b) => !!a.arsip - !!b.arsip || a.nama.localeCompare(b.nama, 'id')).map(k => `<button class="tx" data-a="kEdit" data-v="${k.id}"><span><b><i class="titik" style="background:${k.warna}"></i>${e(k.nama)}</b><small>${k.arsip ? 'Diarsipkan, ' : ''}${n[k.id] ? 'dipakai di ' + n[k.id] + ' transaksi' : 'belum dipakai'}</small></span>${ikon(IKON[k.ikon] || IKON.lain)}</button>`).join('')}</div></div><div class="kaki"><button class="tb u" data-a="kEdit" data-v="">Tambah kategori</button></div>`; };
LAPIS.katEdit = ({ k }) => { const n = k.id ? H.pakaiKategori(D, k.id) : 0; return `${kepalaL(k.id ? 'Atur kategori' : 'Kategori baru')}<div class="gulir"><label class="f">Nama<input data-i="kNama" value="${e(k.nama)}" maxlength="24" autocomplete="off"></label><div class="f">Ikon</div><div class="g6" role="radiogroup" aria-label="Ikon">${Object.keys(IKON).map(i => `<button role="radio" data-a="kIkon" data-v="${i}" aria-checked="${k.ikon === i}" aria-label="${i}">${ikon(IKON[i])}</button>`).join('')}</div>${k.id && !k.gaji ? `<p class="r" style="margin-top:20px">${n ? `Dipakai di ${n} transaksi, jadi tidak bisa langsung dihapus. Arsipkan supaya tidak muncul saat mencatat, atau gabungkan ke kategori lain.` : 'Belum dipakai di transaksi mana pun.'}</p>${n ? `<button class="tb" style="margin-top:10px" data-a="kLihat">Lihat transaksinya</button><button class="tb" style="margin-top:8px" data-a="kGabung">Gabungkan ke kategori lain</button>` : ''}<button class="tb" style="margin-top:8px" data-a="kArsip">${k.arsip ? 'Aktifkan lagi' : 'Arsipkan'}</button>${n ? '' : '<button class="tb h" style="margin-top:8px" data-a="kHapus">Hapus</button>'}` : ''}</div><div class="kaki"><button class="tb u" data-a="kSimpan">Simpan</button></div>`; };

/* ---------- Pembukaan pertama ---------- */
let M;
function lMulai() {
  $('#nav').hidden = true;
  $('#app').innerHTML = `<div class="isi" style="padding-bottom:20px"><h1 class="besar" style="font-size:44px;padding-top:16px">Sancaya</h1><p class="r">Catatan keuangan yang mengikuti hari gajianmu.</p>
<label class="f">Terakhir gajian tanggal berapa?<input type="date" data-m="tgl" value="${M.tgl}" max="${KINI}"></label>
<div class="f">Akun dan saldonya</div><p class="r k">Mau mencatat ulang sejak gajian? Isi saldo sebelum gaji masuk. Mau mulai dari hari ini? Isi saldo sekarang. Hapus nama akun yang tidak dipakai.</p>
${M.akun.map((a, i) => `<div class="dua2" style="margin-top:8px"><input class="c" style="margin:0" data-m="nama${i}" value="${e(a.nama)}" maxlength="24" placeholder="Nama akun" aria-label="Nama akun ${i + 1}" autocomplete="off"><input class="c kn" style="margin:0" data-m="awal${i}" value="${a.awal === '' ? '' : f(a.awal)}" inputmode="numeric" placeholder="Rp0" aria-label="Saldo akun ${i + 1}" autocomplete="off"></div>`).join('')}
<button class="tau" data-a="mTambah">+ Tambah akun</button><button class="tb u" style="margin-top:12px" data-a="mMulai">Mulai</button>
<label class="tb p berkas" style="margin-top:8px">Punya file cadangan? Buka di sini<input type="file" accept=".json,application/json" data-c="bukaBerkas" aria-label="Buka file cadangan"></label><button class="tb p" data-a="mAwan">Pulihkan dari spreadsheet</button></div>`;
}
function mulaiBaru() {
  const a = M.akun.filter(x => x.nama.trim()); if (!a.length) return kabar('Isi minimal satu akun.'); if (!M.tgl || M.tgl > KINI) return kabar('Periksa tanggal gajiannya.');
  const hr = +M.tgl.slice(8);
  D = { v: 1, akun: a.map((x, i) => ({ id: id() + i, nama: x.nama.trim(), awal: +x.awal || 0, warna: WARNA[x.w ?? i % WARNA.length][0], motif: x.m ?? i % 5 })), kategori: structuredClone(KATEGORI), tx: [], ulang: [], ingat: {}, set: { tglGaji: Math.abs(hr - 25) <= 5 ? 25 : hr, periodeAwal: M.tgl, urut: 'sering', berubah: 1, tercadang: 0 } };
  tulis(); navigator.storage?.persist?.(); scrollTo(0, 0); gambar(); kabar('Siap dipakai. Tekan tombol tambah untuk mencatat.');
}

/* ---------- Semua tombol ---------- */
const A = {
  tab: v => { S.tab = v; S.tx = null; if (v !== 'transaksi') { S.akun = ''; S.cari = ''; } scrollTo(0, 0); gambar(); scrollTo(0, 0); }, mode: v => { S.mode = v; gambar(); }, kartu: v => bukaKartu(v), mata: () => { D.set.sembunyi = !D.set.sembunyi; tulis(); gambar(); },
  hari: v => { S.hari = v; gambar(); }, perMundur: () => { S.per = H.tambahHari(per().awal, -1); S.hari = null; gambar(); }, perMaju: () => { const t = H.tambahHari(per().akhir, 1); S.per = t > KINI ? null : t; S.hari = null; gambar(); },
  saring: v => { S.saring = v; gambar(); }, lepasAkun: () => { S.akun = ''; gambar(); }, lihat: v => { S.akun = v; S.saring = 'semua'; S.tab = 'transaksi'; gambar(); scrollTo(0, 0); }, tx: v => { S.tx = S.tx === v ? null : v; gambar(); }, katLap: v => { S.kat = S.kat === v ? null : v; gambar(); },
  tambah: async () => {
    const d = tanya('Catat dari mana?', '', [['Batal', 0, 'p']], `<label class="pilih berkas" style="background:var(--ungu);color:#fff;place-items:start"><b>Foto nota</b>Isi dan kategorinya terbaca otomatis<input type="file" accept="image/*" data-c="foto" aria-label="Pilih foto nota"></label><button class="pilih" style="background:#FFB5DA;color:#3D0A28" data-a="ketik"><b>Ketik sendiri</b>Untuk jajan, parkir, dan belanja tanpa nota</button>`); await d;
  },
  ketik: () => { $('#dlg').close(); catat(); }, foto: () => { const i = Object.assign(document.createElement('input'), { type: 'file', accept: 'image/*' }); i.onchange = async () => { if (i.files[0]) { await keluarSemua(); mintaFoto(i.files[0]); } }; i.click(); },
  tutup: () => history.back(), pindah: v => catat({ jenis: 'transfer', akun: v }),
  edit: v => { const x = D.tx.find(t => t.id === v); if (x.rinci?.length) masukLayar('nota', { n: { ...structuredClone(x), toko: x.cat, item: structuredClone(x.rinci), total: 0, bayar: '' } }); else catat({ ...x, jml: String(x.jml), cat: x.cat || '' }); },
  lagi: v => { const x = D.tx.find(t => t.id === v); if (x.rinci?.length) masukLayar('nota', { n: { toko: x.cat, tgl: KINI, akun: x.akun, item: structuredClone(x.rinci), total: 0, bayar: '' } }); else catat({ jenis: x.jenis, jml: String(x.jml), kat: x.kat, akun: x.akun, ke: x.ke, cat: x.cat || '' }); },
  hapus: v => { const x = D.tx.find(t => t.id === v); ubah(() => { D.tx = D.tx.filter(t => t.id !== v); }, `${judulTx(x)} dihapus`); },
  // berulang
  jeda: v => { const u = D.ulang.find(x => x.id === v); ubah(() => { u.aktif = !u.aktif; if (u.aktif) { const k = H.tambahHari(KINI, -1); if (u.terakhir < k) u.terakhir = k; H.jalankanBerulang(D, KINI, id); } }, `${u.nama} ${u.aktif ? 'dijeda' : 'aktif lagi'}`); },
  henti: async v => { const u = D.ulang.find(x => x.id === v), n = H.berikutnya(u), r = await tanya(`Hentikan ${u.nama}?`, 'Yang sudah tercatat tetap aman.', [...(u.aktif && n ? [[`Lewati ${tg(n)} saja`, 'lewat']] : []), ['Hentikan seterusnya', 'henti', 'h'], ['Batal', 0, 'p']]); if (r === 'lewat') ubah(() => { u.lewati = [...(u.lewati || []), n]; }, `${u.nama} dilewati sekali`); if (r === 'henti') ubah(() => { D.ulang = D.ulang.filter(x => x.id !== v); }, `${u.nama} dihentikan`); },
  ubahUlang: async v => { const u = D.ulang.find(x => x.id === v); let n = u.jml; const j = tanya(u.nama, 'Berlaku untuk catatan berikutnya. Yang sudah lewat tidak berubah.', [['Simpan', 1, 'u'], ['Batal', 0, 'p']], `<label class="f">Jumlah<input id="uj" inputmode="numeric" value="${f(u.jml)}"></label>`); $('#uj').oninput = x => { n = angka(x.target); }; if (await j && n) ubah(() => { u.jml = n; }, `${u.nama} menjadi ${rp(n)}`); },
  // catat
  cJenis: v => { const x = S.lapis.at(-1).x; x.jenis = v; x.semua = false; if (!D.kategori.some(k => k.id === x.kat && k.jenis === v)) x.kat = ''; lapis(); }, cAkun: v => { const x = S.lapis.at(-1).x; x.akun = v; if (x.ke === v) x.ke = ''; lapis(); }, cKe: v => { S.lapis.at(-1).x.ke = v; lapis(); }, cKat: v => { S.lapis.at(-1).x.kat = v; lapis(); }, cSemua: () => { S.lapis.at(-1).x.semua = true; lapis(); },
  cUrut: () => { D.set.urut = D.set.urut === 'abjad' ? 'sering' : 'abjad'; tulis(); lapis(); }, cPola: () => { const x = S.lapis.at(-1).x; x.pola = { '': 'bulan', bulan: 'minggu', minggu: '' }[x.pola]; lapis(); },
  cAngka: v => { const x = S.lapis.at(-1).x; x.jml = v === '⌫' ? x.jml.slice(0, -1) : (x.jml + v).replace(/^0+/, '').slice(0, 11); $('#jml').textContent = rp(+x.jml || 0); }, cSimpan: () => simpanCatat(S.lapis.at(-1).x),
  // nota
  fUlang: () => { S.lapis.at(-1).tutup = []; siapKanvas(); }, fBaca: () => bacaNota(S.lapis.at(-1)), nAkun: v => { S.lapis.at(-1).n.akun = v; lapis(); }, nBuka: v => { const l = S.lapis.at(-1); l.buka = l.buka === +v ? null : +v; lapis(); }, nHapus: () => { const l = S.lapis.at(-1); l.n.item.splice(l.buka, 1); l.buka = null; lapis(); },
  nTambah: () => { const l = S.lapis.at(-1); l.n.item.push({ nama: 'Barang baru', qty: 1, jml: 1000, kat: 'lain' }); l.buka = l.n.item.length - 1; lapis(); $('[data-i=nNama]')?.select(); }, nSelisih: () => { const n = S.lapis.at(-1).n; n.item.push({ nama: 'Selisih nota', qty: 1, jml: n.total - H.jumlahNota(n), kat: 'lain' }); lapis(); }, nSimpan: () => simpanNota(S.lapis.at(-1).n),
  // akun
  akunBaru, desain: v => masukLayar('desain', { a: structuredClone(akun(v)), foto: GB[v] || null }), dWarna: v => { const l = S.lapis.at(-1); l.a.warna = v; l.foto = null; lapis(); }, dMotif: v => { const l = S.lapis.at(-1); l.a.motif = +v; l.foto = null; lapis(); },
  dGambar: () => aturGambar(S.lapis.at(-1).foto), dLepas: () => { S.lapis.at(-1).foto = null; lapis(); },
  pMode: v => { const l = S.lapis.at(-1); if (v === 'hapus' && l.mode !== 'hapus') { bakar(l); l.dulu = []; } l.mode = v; lapis(); }, pUlang: () => { const l = S.lapis.at(-1); Object.assign(l, { b: l.asli, z: 1, x: .5, y: .5, samar: 0, mode: 'geser', dulu: [] }); lapis(); }, pUrung: () => { const l = S.lapis.at(-1); if (l.dulu?.length) l.b = l.dulu.pop(); l.lukis(); $('#pu').disabled = !l.dulu?.length; },
  pPakai: async () => { S.lapis.at(-1).lukis(); const g = $('#kp').toDataURL('image/jpeg', .88); await kembali(); S.lapis.at(-1).foto = g; lapis(); },
  dSimpan: async () => { const { a, foto } = S.lapis.at(-1); a.nama = a.nama.trim(); if (!a.nama) return kabar('Isi nama akunnya.'); const baru = !a.id; if (baru) { a.id = id(); a.awal = +a.awal || 0; } if ((GB[a.id] || null) !== foto) { await P.simpanGambar(a.id, foto).catch(() => kabar('Gambar tidak tersimpan, memori HP mungkin penuh.')); if (foto) GB[a.id] = foto; else delete GB[a.id]; } await keluarSemua(); S.buka = a.id; ubah(() => { if (baru) D.akun.push(a); else D.akun[D.akun.findIndex(x => x.id === a.id)] = a; }); },
  dNaik: () => geser(-1), dTurun: () => geser(1),
  dKoreksi: async () => { const a = akun(S.lapis.at(-1).a.id), s = H.saldo(D, a); let n = s; const j = tanya('Saldo sebenarnya berapa?', `Di aplikasi tercatat ${rp(s)}. Selisihnya dicatat sebagai koreksi, bukan pengeluaran.`, [['Samakan', 1, 'u'], ['Batal', 0, 'p']], `<label class="f">Saldo ${e(a.nama)}<input id="kj" inputmode="numeric" value="${f(s)}"></label>`); $('#kj').oninput = x => { n = angka(x.target); }; if (!await j || n === s) return; await keluarSemua(); ubah(() => { D.tx.push({ id: id(), tgl: KINI, jenis: 'koreksi', akun: a.id, jml: n - s }); }, `Saldo ${a.nama} menjadi ${rp(n)}`); },
  dHapus: async () => { const a = akun(S.lapis.at(-1).a.id), dipakai = D.tx.some(x => x.akun === a.id || x.ke === a.id), s = H.saldo(D, a); if (D.ulang.some(u => u.aktif && (u.akun === a.id || u.ke === a.id))) return tanya('Masih dipakai transaksi berulang', 'Hentikan atau jeda dulu transaksi berulang yang memakai akun ini.', [['Mengerti', 0, 'g']]); if (!await tanya(`Hapus ${a.nama}?`, `${s ? `Saldo ${rp(s)} tidak lagi dihitung di total. ` : ''}${dipakai ? 'Riwayat transaksinya tetap ada, dan akun bisa dikembalikan lewat Pengaturan.' : 'Akun ini belum punya transaksi.'}`, [['Hapus', 1, 'h'], ['Batal', 0]])) return; await keluarSemua(); S.buka = null; ubah(() => { if (dipakai) akun(a.id).arsip = true; else D.akun = D.akun.filter(x => x.id !== a.id); }, `${a.nama} dihapus`); },
  // pengaturan
  atur: () => masukLayar('atur'), awan: () => masukLayar('awan'), awanUbah: () => { const l = S.lapis.at(-1); l.ubah = true; l.url = AWAN.url; l.token = ''; lapis(); }, cadangkan: (v, b) => sibuk(b, 'Mencadangkan...', cadangkan), pulihkan: (v, b) => sibuk(b, 'Memuat...', pulihkan),
  sambung: (v, b) => sibuk(b, 'Menyambungkan...', async () => { const l = S.lapis.at(-1), a = { url: (l.url || '').trim(), token: (l.token || '').trim() }; if (!P.urlSah(a.url)) throw new Error('Alamatnya harus seperti https://script.google.com/macros/s/.../exec'); const r = await P.kirim(a, { aksi: 'cek' }); AWAN = { ...a, buku: r.buku, gemini: r.gemini }; await P.simpan('awan', AWAN); if (!D) { await pulihkan(); return; } l.ubah = false; lapis(); kabar('Tersambung ke ' + r.buku); }),
  tglGaji: async () => { let n = D.set.tglGaji; const j = tanya('Biasanya gajian tanggal berapa?', 'Hanya untuk perkiraan. Periode baru tetap dimulai saat gaji dicatat.', [['Simpan', 1, 'u'], ['Batal', 0, 'p']], '<label class="f">Tanggal<input id="tj" type="number" min="1" max="31" value="' + n + '"></label>'); $('#tj').oninput = x => { n = Math.min(31, Math.max(1, +x.target.value || 0)); }; if (await j) { ubah(() => { D.set.tglGaji = n; }); lapis(); } },
  berkas: async () => { const r = tanya('Cadangan berupa file', 'File ini berisi semua catatan keuanganmu. Simpan di tempat yang aman.', [['Simpan file cadangan', 'simpan', 'u'], ['Batal', 0, 'p']], '<label class="tb l berkas">Buka file cadangan<input type="file" accept=".json,application/json" data-c="bukaBerkas" aria-label="Buka file cadangan"></label>'); if (await r === 'simpan') { const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(new Blob([JSON.stringify(D)], { type: 'application/json' })), download: `sancaya-${KINI}.json` }); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 30000); } },
  arsip: async () => { const l = D.akun.filter(a => a.arsip); if (!l.length) return kabar('Tidak ada akun yang dihapus.'); const r = await tanya('Kembalikan akun', '', [...l.map(a => [a.nama, a.id]), ['Batal', 0, 'p']]); if (r) { await keluarSemua(); ubah(() => { delete akun(r).arsip; }, `${akun(r).nama} dikembalikan`); } },
  kategori: () => masukLayar('kategori', { jenis: 'keluar' }), kJenis: v => { S.lapis.at(-1).jenis = v; lapis(); }, kEdit: v => masukLayar('katEdit', { k: v ? structuredClone(kat(v)) : { id: '', nama: '', ikon: 'lain', warna: '#A79FBA', jenis: S.lapis.at(-1).jenis } }), kIkon: v => { S.lapis.at(-1).k.ikon = v; lapis(); },
  kSimpan: async () => { const k = S.lapis.at(-1).k; k.nama = k.nama.trim(); if (!k.nama) return kabar('Isi nama kategorinya.'); if (D.kategori.some(x => x.id !== k.id && x.jenis === k.jenis && x.nama.toLowerCase() === k.nama.toLowerCase())) return kabar('Nama itu sudah dipakai.'); const baru = !k.id; if (baru) { k.id = id(); const pal = KATEGORI.map(x => x.warna); k.warna = pal[D.kategori.length % 13]; } await kembali(); ubah(() => { if (baru) D.kategori.push(k); else D.kategori[D.kategori.findIndex(x => x.id === k.id)] = k; }); lapis(); },
  kArsip: async () => { const k = kat(S.lapis.at(-1).k.id); await kembali(); ubah(() => { k.arsip = !k.arsip; }); lapis(); }, kHapus: async () => { const k = S.lapis.at(-1).k; await kembali(); ubah(() => { D.kategori = D.kategori.filter(x => x.id !== k.id); }, `${k.nama} dihapus`); lapis(); },
  kLihat: async () => { const k = S.lapis.at(-1).k; await keluarSemua(); S.akun = ''; S.saring = 'semua'; S.cari = k.nama; S.tab = 'transaksi'; gambar(); scrollTo(0, 0); },
  kGabung: async () => { const k = S.lapis.at(-1).k, r = await tanya(`Gabungkan ${k.nama} ke`, 'Semua transaksinya pindah, lalu kategori ini dihapus.', [...H.urutKategori(D, k.jenis, 'abjad', KINI).filter(x => x.id !== k.id).map(x => [x.nama, x.id]), ['Batal', 0, 'p']]); if (!r) return; await kembali(); ubah(() => { const g = x => { if (x.kat === k.id) x.kat = r; }; D.tx.forEach(x => { g(x); x.rinci?.forEach(g); }); D.ulang.forEach(g); Object.keys(D.ingat).forEach(b => { if (D.ingat[b] === k.id) D.ingat[b] = r; }); D.kategori = D.kategori.filter(x => x.id !== k.id); }, `${k.nama} digabung ke ${kat(r).nama}`); lapis(); },
  mTambah: () => { M.akun.push({ nama: '', awal: '' }); lMulai(); }, mMulai: mulaiBaru, mAwan: () => masukLayar('awan', { ubah: true })
};
function geser(n) { const i = S.lapis.at(-1).a.id, l = hidup(), a = l.findIndex(x => x.id === i), b = l[a + n]; if (!b) return kabar(n < 0 ? 'Sudah paling atas.' : 'Sudah paling bawah.'); ubah(() => { const p = D.akun.findIndex(x => x.id === i), q = D.akun.indexOf(b); [D.akun[p], D.akun[q]] = [D.akun[q], D.akun[p]]; }); kabar(n < 0 ? 'Digeser ke atas' : 'Digeser ke bawah'); }
function angka(i) { const m = /^\s*[-−]/.test(i.value), n = +i.value.replace(/\D/g, '').slice(0, 12); i.value = i.value.replace(/\D/g, '') ? (m ? '-' : '') + f(n) : m ? '-' : ''; return m ? -n : n; }
async function mintaFoto(b) { if (!AWAN) { if (await tanya('Sambungkan spreadsheet dulu', 'Foto nota dibaca lewat spreadsheet pribadimu. Cukup disambungkan sekali.', [['Sambungkan', 1, 'g'], ['Nanti', 0, 'p']])) masukLayar('awan'); return; } pilihFoto(b); }

document.addEventListener('click', v => { const b = v.target.closest('[data-a]'); if (b && !b.disabled) A[b.dataset.a](b.dataset.v, b); });
// Mengetik: nilai langsung disimpan tanpa menggambar ulang supaya kursor tidak lompat
document.addEventListener('input', v => {
  const t = v.target, l = S.lapis.at(-1), i = t.dataset.i, m = t.dataset.m;
  if (m) { if (m === 'tgl') M.tgl = t.value; else if (m.startsWith('nama')) M.akun[m.slice(4)].nama = t.value; else { const n = angka(t); M.akun[m.slice(4)].awal = t.value ? n : ''; } }
  if (i === 'cari') { S.cari = t.value; const p = t.selectionStart; gambar(); const c = $('#cari'); c.focus(); c.setSelectionRange(p, p); }
  if (i === 'pZ') { l.z = +t.value; l.lukis(); } if (i === 'pS') { l.samar = +t.value; l.lukis(); } if (i === 'pL') l.lebar = +t.value;
  if (i === 'cat') l.x.cat = t.value; if (i === 'nToko') l.n.toko = t.value; if (i === 'nNama') l.n.item[l.buka].nama = t.value;
  if (i === 'dNama') { l.a.nama = t.value; $('#cn').textContent = t.value || 'Nama akun'; } if (i === 'dAwal') l.a.awal = angka(t); if (i === 'kNama') l.k.nama = t.value; if (i === 'wUrl') l.url = t.value; if (i === 'wToken') l.token = t.value;
});
document.addEventListener('change', async v => {
  const t = v.target, l = S.lapis.at(-1), c = t.dataset.c, b = t.files?.[0];
  if (c === 'tgl') l.x.tgl = t.value; if (c === 'mulai') l.x.mulai = t.checked;
  if (c === 'nTgl') { l.n.tgl = t.value && t.value <= KINI ? t.value : KINI; l.n.tglRagu = false; lapis(); } if (c === 'nJml') { l.n.item[l.buka].jml = H.bulat(t.value.replace(/[^\d-]/g, '')); lapis(); } if (c === 'nKat') { l.n.item[l.buka].kat = t.value; lapis(); }
  if (c === 'foto' && b) { $('#dlg').close(); mintaFoto(b); }
  if (c === 'dFoto' && b) { t.value = ''; aturGambar(b); }
  if (c === 'bukaBerkas' && b) { $('#dlg').close(); try { await pakaiData(JSON.parse(await b.text()), 'file ini'); } catch (x) { tanya('File tidak bisa dibuka', x instanceof SyntaxError ? 'Ini bukan file cadangan Sancaya. Data di HP tidak diubah.' : x.message, [['Tutup', 0, 'g']]); } }
});
const ketik = t => t.matches?.('.layar input:not([type=date]):not([type=file]):not([type=checkbox]):not([type=range])');
document.addEventListener('focusin', v => { if (ketik(v.target)) $('.layar')?.classList.add('ngetik'); });
document.addEventListener('focusout', v => { if (ketik(v.target)) setTimeout(() => { if (!ketik(document.activeElement)) $('.layar')?.classList.remove('ngetik'); }, 120); });
document.addEventListener('keydown', v => { if (v.key === 'Enter' && v.target.matches('input')) v.target.blur(); });

/* ---------- Mulai ---------- */
function mulaiHari() {
  KINI = H.hariIni(); if (!D) return;
  const b = H.jalankanBerulang(D, KINI, id); if (b.length) { D.set.berubah = (D.set.berubah || 0) + b.length; } tulis(); gambar();
  if (b.length) kabar(b.length === 1 ? `${b[0].cat} dicatat otomatis, ${rp(b[0].jml)}` : `${b.length} transaksi berulang dicatat otomatis`);
  else if (AWAN && belumCadang() >= 20) kabar(`${belumCadang()} perubahan belum dicadangkan`, 'Cadangkan', () => masukLayar('awan'));
}
document.addEventListener('visibilitychange', () => { if (!document.hidden && D && H.hariIni() !== KINI && !S.lapis.length) mulaiHari(); });
// Dua jendela terbuka bersamaan bisa saling menimpa, jadi jendela lama dibekukan
const saluran = 'BroadcastChannel' in window ? new BroadcastChannel('sancaya') : null;
if (saluran) { saluran.postMessage('buka'); saluran.onmessage = () => { document.body.innerHTML = '<div class="kosong" style="padding-top:30vh"><h2>Sancaya dibuka di jendela lain</h2><p>Tutup jendela ini, atau muat ulang untuk memakainya di sini.</p><button class="tb u" style="margin-top:16px" id="mu">Muat ulang</button></div>'; $('#mu').onclick = () => location.reload(); }; }
(async () => {
  history.replaceState({ n: 0 }, '');
  try { [D, AWAN, GB] = await Promise.all([P.muat('data'), P.muat('awan'), P.muatGambar()]); }
  catch { $('#app').innerHTML = '<div class="kosong"><h2>Memori HP tidak bisa dibuka</h2><p>Jangan pakai mode penyamaran, lalu muat ulang aplikasi ini.</p></div>'; return; }
  if (!D) { M = { tgl: H.periode({ tx: [], set: { tglGaji: 25 } }, KINI, KINI).awal, akun: AKUN_AWAL.map(([nama, w, m]) => ({ nama, awal: '', w, m })) }; lMulai(); } else mulaiHari();
  if ('serviceWorker' in navigator) {
    const r = await navigator.serviceWorker.register('sw.js').catch(() => null); if (!r) return;
    const siap = w => w && w.addEventListener('statechange', () => { if (w.state === 'installed' && navigator.serviceWorker.controller) tawar(w); }), tawar = w => kabar('Versi baru siap', 'Perbarui', () => { w.postMessage('perbarui'); navigator.serviceWorker.addEventListener('controllerchange', () => location.reload(), { once: true }); });
    if (r.waiting && navigator.serviceWorker.controller) tawar(r.waiting); siap(r.installing); r.addEventListener('updatefound', () => siap(r.installing));
  }
})();
