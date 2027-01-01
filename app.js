// Sancaya. Hak cipta (c) 2026 VRATA. Dilarang menyalin, mengubah, menyebarkan, atau menjual tanpa izin tertulis. Lihat LICENSE.
// Sancaya v1.2.0 - layar dan alur aplikasi
import * as H from './hitung.js';
import * as P from './simpan.js';
import { T, nm, bahasa, pakaiBahasa, bahasaAwal } from './bahasa.js';
import { MATA, uang, pakaiUang, bulatkan, f, rp, susun, adaHitungan, hitungan, tekanHitung, tulisHitung } from './uang.js';
import { Jejak, Logo, gambarKoin, aturTenang } from './sanca.js';
import { pasangTabung } from './tabung.js';
import { IKON, KATEGORI, WARNA, MOTIF, AKUN_AWAL, gelap } from './bawaan.js';

export const VERSI = '1.2.0', UJI = 0; // samakan dengan sw.js
const $ = (s, r = document) => r.querySelector(s);
const e = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const id = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const tg = (t, th) => { const [y, m, d] = t.split('-').map(Number); return `${d} ${nm('bln')[m - 1]}${th || y !== +KINI.slice(0, 4) ? ' ' + y : ''}`; };
const ikon = (d, k = 'i') => `<svg class="${k}" viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
const I = { plus: 'M12 4v16M4 12h16', atur: 'M10.2 5.1L10.4 2.4L13.6 2.4L13.8 5.1L15.6 5.9L17.6 4.1L19.9 6.4L18.1 8.5L18.9 10.2L21.6 10.4L21.6 13.6L18.9 13.8L18.1 15.5L19.9 17.6L17.6 19.9L15.6 18.1L13.8 18.9L13.6 21.6L10.4 21.6L10.2 18.9L8.5 18.1L6.4 19.9L4.1 17.6L5.9 15.5L5.1 13.8L2.4 13.6L2.4 10.4L5.1 10.2L5.9 8.4L4.1 6.4L6.4 4.1L8.4 5.9zM12 15.2a3.2 3.2 0 1 0 0-6.4a3.2 3.2 0 0 0 0 6.4z', mata: 'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z', tutup: 'M6 6l12 12M18 6L6 18', kiri: 'M15 5l-7 7 7 7', kanan: 'M9 5l7 7-7 7' };

let KINI = H.hariIni(), D, GB = {}, AWAN = null;
const ingat = (k, v) => { try { if (v === undefined) return localStorage.getItem('sancaya-' + k); localStorage.setItem('sancaya-' + k, v); } catch { /* tetap berjalan */ } };
const S = { tab: 'akun', mode: ['jejak', 'kartu', 'kalender'].find(m => m === ingat('mode')) || 'jejak', hj: null, pesta: null, buka: null, hari: null, per: null, saring: 'semua', akun: '', cari: '', fk: '', rentang: '', batas: 400, bulan: null, tx: null, kat: null, lapis: [] };
const akun = i => D.akun.find(a => a.id === i), kat = i => D.kategori.find(k => k.id === i) || { nama: T('Tanpa kategori'), warna: '#A79FBA', ikon: 'lain' }, nk = i => T(kat(i).nama);
const hidup = () => D.akun.filter(a => !a.arsip);
const per = () => H.periode(D, S.per || KINI, KINI);

/* ---------- Menyimpan ---------- */
let antre = Promise.resolve();
function tulis() {
  const salin = structuredClone(D);
  antre = antre.then(() => P.simpan('data', salin)).catch(() => tanya(T('Data tidak tersimpan'), T('Memori HP mungkin penuh. Kosongkan sedikit ruang, lalu coba lagi. Jangan tutup aplikasi dulu.'), [[T('Mengerti'), 1, 'g']]));
  return antre;
}
function ubah(kerja, pesan) {
  const dulu = structuredClone(D); kerja(); D.set.berubah = (D.set.berubah || 0) + 1; tulis(); gambar();
  if (pesan) kabar(pesan, T('Urungkan'), () => { batalPesta(); D = dulu; tulis(); gambar(); if (S.lapis.length) lapis(); kabar(T('Diurungkan')); });
}
let wk;
function kabar(t, tombol, aksi) {
  const k = $('#kabar'); clearTimeout(wk); k.innerHTML = `<span>${e(T(t))}</span>${tombol ? `<button>${e(T(tombol))}</button>` : ''}`;
  if (tombol) $('button', k).onclick = () => { k.classList.remove('on'); aksi(); };
  k.classList.add('on'); wk = setTimeout(() => k.classList.remove('on'), tombol ? 7000 : 3200);
}
// Dialog: mengembalikan nilai tombol yang ditekan (atau undefined kalau ditutup). `isi` berupa HTML yang sudah aman.
function tanya(judul, teks, tombol, isi = '') {
  const d = $('#dlg'); if (d.open) d.close();
  d.innerHTML = `<h2>${e(T(judul))}</h2>${teks ? `<p>${e(T(teks))}</p>` : ''}<div class="isian">${isi}</div>${tombol.map((b, i) => `<button class="tb ${b[2] || ''}" data-i="${i}">${e(T(b[0]))}</button>`).join('')}`;
  return new Promise(ok => {
    let hasil; d.onclick = v => { const b = v.target.closest('[data-i]'); if (b) { hasil = tombol[b.dataset.i][1]; d.close(); } else if (v.target === d) d.close(); };
    d.onclose = () => { if (!d.open) ok(hasil); }; d.showModal(); // kabar tutup dari dialog sebelumnya bisa datang terlambat
  });
}

/* ---------- Layar utama ---------- */
function gambar() {
  if (!D) return;
  const y = scrollY; pakaiUang(D.set.uang); aturTenang(!!D.set.tenang);
  $('#app').innerHTML = { akun: { jejak: lJejak, kartu: lKartu, kalender: lKalender }[S.mode], transaksi: lTransaksi, laporan: lLaporan, berulang: lBerulang }[S.tab]();
  $('#nav').hidden = false;
  $('#nav').innerHTML = [['akun', T('Akun')], ['transaksi', T('Transaksi')], 0, ['laporan', T('Laporan')], ['berulang', T('Berulang')]].map(n => n ? `<button data-a="tab" data-v="${n[0]}"${S.tab === n[0] ? ' aria-current="page"' : ''}>${n[1]}</button>` : `<button class="plus" data-a="tambah" aria-label="${T('Catat transaksi')}">${ikon(I.plus)}</button>`).join('');
  pasangSanca(); scrollTo(0, y); if (S.tab !== 'akun' && !S.lapis.length && history.state?.d === 1) history.pushState({ n: 0, d: 2 }, '');
}
const tutupi = n => D.set.sembunyi ? '••••••' : f(n);
function kepala() {
  const p = H.periode(D, KINI, KINI), n = H.selisih(KINI, p.kira);
  const kl = D.set.kalender, g = kl ? T('bulan baru {0} hari lagi', n) : n > 0 ? T('gajian lagi sekitar {0} hari', n) : n === 0 ? T('hari ini perkiraan gajian') : T('gajian lewat {0} hari', -n), t = H.saldoTotal(D);
  const jj = S.mode === 'jejak', mata = `<button class="bulat${jj ? '' : ' polos'}" data-a="mata" aria-label="${D.set.sembunyi ? T('Tampilkan saldo') : T('Sembunyikan saldo')}">${ikon(I.mata + (D.set.sembunyi ? 'M4 3l16 18' : ''))}</button>`, bk = jj ? H.saldoPeran(D, 'bekal') : 0;
  return `<header class="atas"><div class="baris"><div class="seg">${[['jejak', T('Jejak')], ['kartu', T('Kartu')], ['kalender', T('Kalender')]].map(m => `<button data-a="mode" data-v="${m[0]}" aria-pressed="${S.mode === m[0]}">${m[1]}</button>`).join('')}</div>
<span class="baris">${S.mode === 'kartu' ? `<button class="bulat" data-a="akunBaru" aria-label="${T('Tambah akun')}">${ikon(I.plus)}</button>` : jj ? mata : ''}<button class="bulat" data-a="atur" aria-label="${T('Pengaturan')}">${ikon(I.atur)}</button></span></div>
${jj ? `<div class="baris bekal"><div><div class="r k">${T('Bekal tersisa')}</div><h1 class="besar${rp(bk).length > 11 ? ' pj' : ''}">${D.set.sembunyi ? uang.simbol + ' ••••••' : rp(bk)}</h1></div><div class="kegaji"><b>${n > 0 ? T('{0} hari', n) : n === 0 ? T('Hari ini') : T('Lewat {0}', -n)}</b>${kl ? T('ke bulan baru') : n > 0 ? T('ke gajian') : n === 0 ? T('perkiraan gajian') : T('hari dari gajian')}</div></div>` : `<div class="r k">${T('{0} akun, {1}', hidup().length, g)}</div><div class="baris"><h1 class="besar${rp(t).length > 11 ? ' pj' : ''}">${D.set.sembunyi ? uang.simbol + ' ••••••' : rp(t)}</h1>${mata}</div>`}</header>`;
}
const urutTx = l => l.map((x, i) => [x, i]).sort((a, b) => b[0].tgl.localeCompare(a[0].tgl) || b[1] - a[1]).map(x => x[0]);
const judulTx = x => x.jenis === 'transfer' ? T('{0} ke {1}', akun(x.akun)?.nama, akun(x.ke)?.nama) : x.jenis === 'koreksi' ? T('Koreksi saldo') : x.cat || (x.jenis === 'pinjam' ? T('Pinjaman') : x.jenis === 'bayar' ? T('Bayar pinjaman') : nk(x.kat));
const ini = x => ['keluar', 'bayar'].includes(x.jenis) ? -x.jml : x.jenis === 'transfer' ? null : x.jml; // null = tidak memakai tanda
const metaTx = x => x.jenis === 'transfer' ? T('Transfer') + (x.cat ? ', ' + x.cat : '') : x.jenis === 'koreksi' ? akun(x.akun)?.nama : x.jenis === 'pinjam' || x.jenis === 'bayar' ? T('Pinjaman') + ', ' + akun(x.akun)?.nama : [x.rinci?.length ? T('{0} kategori', new Set(x.rinci.map(r => r.kat)).size) : x.cat ? nk(x.kat) : '', akun(x.akun)?.nama, x.mulai ? T('memulai periode') : '', x.ulang ? T('berulang') : ''].filter(Boolean).join(', ');
const tanda = n => n < 0 ? '−' : n > 0 ? '+' : '';

// Bentuk kartu mengikuti kartu bank asli (85,6 x 54 mm)
const RASIO = 1.586, LANGKAH = 72, tinggiKartu = () => Math.max(206, (Math.min(520, document.documentElement.clientWidth) - 24) / RASIO);
const posisi = (i, b) => i * LANGKAH + (b >= 0 && i > b ? tinggiKartu() + 8 - LANGKAH : 0);
const tinggiTumpuk = (n, b) => posisi(n - 1, b) + tinggiKartu();
function lKartu() {
  const l = hidup(); if (!l.length) return kepala() + `<div class="kosong">${T('Belum ada akun.')}<button class="tb u" style="margin-top:14px" data-a="akunBaru">${T('Tambah akun')}</button></div>`;
  const b = l.findIndex(a => a.id === S.buka);
  const semua = urutTx(D.tx);
  return kepala() + `<div id="tumpuk" style="--tk:${tinggiKartu()}px;height:${tinggiTumpuk(l.length, b)}px">` + l.map((a, i) => {
    const foto = GB[a.id], g = foto ? true : gelap(a.warna), tx = semua.filter(x => x.akun === a.id || x.ke === a.id).slice(0, 2), w = foto ? '#1C1233' : a.warna, t = g ? '#fff' : '#1C1233';
    return `<section class="kartu${g ? ' gelap' : ''}${foto ? ' foto' : ''}${i === b ? ' buka' : ''}" style="top:${posisi(i, b)}px;background-color:${w};color:${t};${foto ? `background-image:url(${foto})` : ''}">${foto ? '' : `<svg viewBox="0 0 366 231" preserveAspectRatio="xMaxYMin slice" aria-hidden="true"><path d="${MOTIF[a.motif]?.[1] || ''}"/></svg>`}
<button class="kepala" data-a="kartu" data-v="${a.id}" aria-expanded="${i === b}"><b>${e(a.nama)}</b><span class="pil">${D.set.sembunyi ? '••••••' : (H.saldo(D, a) < 0 ? '−' : '') + f(H.saldo(D, a))}</span></button>
<div class="dalam"${i === b ? '' : ' inert'}><div class="rc">${tx.map(x => { const n = H.pengaruh(x, a.id); return `<div class="baris"><span>${e(judulTx(x))}, ${tg(x.tgl)}</span><span class="t">${tanda(n)}${tutupi(n)}</span></div>`; }).join('') || `<div class="baris"><span>${T('Belum ada transaksi')}</span></div>`}</div>
<div class="tiga"><button class="pil" data-a="lihat" data-v="${a.id}">${T('Lihat semua')}</button><button class="pil" data-a="pindah" data-v="${a.id}">${T('Pindah dana')}</button><button class="pil" data-a="desain" data-v="${a.id}">${T('Atur')}</button></div></div></section>`;
  }).join('') + '</div>';
}
function bukaKartu(v) {
  const l = hidup(), b = l.findIndex(a => a.id === v); S.buka = v;
  document.querySelectorAll('.kartu').forEach((k, i) => { k.style.top = posisi(i, b) + 'px'; k.classList.toggle('buka', i === b); $('.kepala', k).setAttribute('aria-expanded', i === b); $('.dalam', k).inert = i !== b; });
  $('#tumpuk').style.height = tinggiTumpuk(l.length, b) + 'px';
}

// Semua kartu tertutup lagi setelah 8 detik tanpa sentuhan
let wd; function aturDiam() { clearTimeout(wd); wd = setTimeout(() => { if (!$('#tumpuk')) return; if (S.lapis.length || $('#dlg').open || sr || document.hidden) return aturDiam(); if (S.buka) bukaKartu(null); }, 8000); }
// Tahan lalu geser untuk mengubah urutan kartu
let sr = null, telan = false;
function angkat() {
  const l = [...document.querySelectorAll('.kartu')]; Object.assign(sr, { aktif: true, l, asal: l.indexOf(sr.k), genggam: sr.y0 - sr.k.getBoundingClientRect().top });
  // Tumpukan dirapatkan ke arah kartu yang dipegang, jadi kartunya tetap di bawah jari
  const w = $('#tumpuk'), d = parseFloat(sr.k.style.top) - posisi(sr.asal, -1); w.style.transform = `translateY(${d}px)`;
  l.forEach(k => { k.classList.remove('buka'); k.style.transition = 'none'; k.style.top = parseFloat(k.style.top) - d + 'px'; }); w.offsetHeight; l.forEach(k => { k.style.transition = ''; }); sr.k.classList.add('angkat'); letakkan();
  const gulir = () => { if (!sr?.aktif) return; const v = sr.y < 96 ? -7 : sr.y > innerHeight - 130 ? 7 : 0; if (v) { scrollBy(0, v); letakkan(); } requestAnimationFrame(gulir); }; requestAnimationFrame(gulir);
}
function letakkan() {
  const y = sr.y - sr.genggam - $('#tumpuk').getBoundingClientRect().top; sr.k.style.top = y + 'px'; sr.ke = Math.max(0, Math.min(sr.l.length - 1, Math.round(y / LANGKAH)));
  sr.l.filter(k => k !== sr.k).forEach((k, i) => { const s = i < sr.ke ? i : i + 1; k.style.top = posisi(s, -1) + 'px'; k.style.zIndex = s; });
}
function lepaskan(simpan) {
  const s = sr; clearTimeout(s?.w); sr = null; if (!s?.aktif) return; telan = true; setTimeout(() => { telan = false; }, 80); aturDiam();
  s.k.classList.remove('angkat'); if (!simpan || s.ke === s.asal) return gambar();
  $('#tumpuk').style.transform = ''; s.k.style.zIndex = s.ke; s.k.style.top = posisi(s.ke, -1) + 'px';
  setTimeout(() => { const l = hidup(), a = l.splice(s.asal, 1)[0]; l.splice(s.ke, 0, a); ubah(() => { S.buka = null; D.akun = D.akun.map(x => x.arsip ? x : l.shift()); }, T('Urutan kartu disimpan')); }, 220);
}
document.addEventListener('pointerdown', v => { aturDiam(); const k = v.target.closest?.('.kartu .kepala'); if (!k || sr || v.button || S.lapis.length || hidup().length < 2) return; sr = { k: k.parentNode, y0: v.clientY, y: v.clientY, x0: v.clientX, id: v.pointerId, w: setTimeout(angkat, 420) }; });
document.addEventListener('pointermove', v => { if (!sr || v.pointerId !== sr.id) return; if (sr.aktif) { sr.y = v.clientY; letakkan(); } else if (Math.hypot(v.clientY - sr.y0, v.clientX - sr.x0) > 10) lepaskan(); });
document.addEventListener('pointerup', v => { if (sr?.id === v.pointerId) lepaskan(true); }); document.addEventListener('pointercancel', v => { if (sr?.id === v.pointerId) lepaskan(); });
document.addEventListener('touchmove', v => { if (sr?.aktif) v.preventDefault(); }, { passive: false });
document.addEventListener('contextmenu', v => { if (v.target.closest?.('.kartu')) v.preventDefault(); });
document.addEventListener('click', v => { if (telan) { v.stopPropagation(); v.preventDefault(); telan = false; } else jaga(); }, true);
addEventListener('scroll', aturDiam, { passive: true });

/* ---------- Jejak: Sanca berjalan menuju hari gajian ---------- */
let sanca = null, bukaan = true;
function dataSanca(j = H.jejak(D, KINI)) {
  const n = H.selisih(KINI, j.p.kira), hari = j.hari[j.n - 1].belanja, tagih = new Set(H.tagihanDatang(D, j.p, KINI).map(x => H.selisih(j.p.awal, x.tgl)));
  return { ...j, jenis: j.hari.map(h => h.jenis), besar: Math.min(1, H.tumbuh(D, KINI) / 12), tagih, koin: uang.koin, nama: i => T('Hari ke-{0}, {1}', i + 1, tg(H.tambahHari(j.p.awal, i))) + (j.hari[i].belanja ? T(', keluar {0}', rp(j.hari[i].belanja)) : '') + ({ emas: T(', sisik emas'), perak: T(', sisik perak'), lebih: T(', lewat patokan') }[j.hari[i].jenis] || ''),
    kata: [D.set.sembunyi ? T('Hai! Senang kamu datang.') : T('Hai! Bekal kita masih {0}.', rp(j.bekal)), D.set.kalender ? T('{0} hari lagi ke bulan baru.', n) : n > 0 ? T('{0} hari lagi ke gajian.', n) : n === 0 ? T('Hari ini perkiraan gajian!') : T('Gajiannya lewat {0} hari. Aku tunggu, ya.', -n), hari ? T('Hari ini sudah keluar {0}.', rp(hari)) : T('Hari ini belum ada belanja.')] };
}
function pasangSanca() {
  const t = $('#jejak'); document.body.classList.toggle('malam', !!t); $('meta[name=theme-color]').content = t ? '#5427D6' : '#ffffff';
  if (!t) { sanca?.henti(); return; }
  sanca ||= new Jejak(); const k = t.clientWidth / 390; t.style.height = 396 * k + 'px'; sanca.r.style.transform = `scale(${k})`; t.append(sanca.r);
  const d = S.pesta?.lama || dataSanca(), [kunci, n] = (ingat('jejak') || '').split(':');
  sanca.isi(d, kunci === d.kunci ? +n : 0); if (!S.pesta) ingat('jejak', d.kunci + ':' + d.n);
  if (!bukaan && !S.lapis.length) sanca.mulai();
  if (S.pesta && !sanca.pesta) sanca.gaji();
}
const suapi = x => { if (x.jenis === 'keluar' && x.tgl === KINI && $('#jejak') && !S.pesta) sanca.makan(judulTx(x).slice(0, 24), D.set.sembunyi ? '' : rp(x.jml)); };
// Gaji masuk: Sanca merayakan dengan data periode lama, lalu periode baru dimulai lewat tombol
function siapPesta(x) {
  const j = H.jejak(D, KINI), l = H.dalam(D, j.p).filter(t => t.tgl < x.tgl), h = H.perHari(l, j.p), m = Math.max(...h), k = H.perKategori(l)[0];
  S.pesta = { x, lama: dataSanca(j), masuk: x.jml, isi: m > 0 ? [[T('Keluar periode lalu'), rp(H.keluar(l))], [T('Hari paling boros'), T('Hari ke-{0}', h.indexOf(m) + 1)], [T('Kategori terbesar'), nk(k.kat)]] : [] };
  S.tab = 'akun'; S.mode = 'jejak'; S.tx = null; S.per = null; scrollTo(0, 0);
}
function jejakBaru() { if (!S.pesta) return gambar(); S.pesta = null; S.hj = null; gambar(); sanca.mulaiBaru(dataSanca()); }
function batalPesta() { S.pesta = null; if (sanca) { sanca.ulang(); sanca.d = null; } }
function lJejak() {
  if (S.pesta) return kepala() + `<div id="jejak"></div><section class="struk"><div class="baris"><h2>${T('Gajian!')}</h2><button class="cip" aria-pressed="true" data-a="periodeBaru">${TB.berperan() ? T('Simpan dan bagi') : T('Mulai periode baru')}</button></div>${[[T('Gaji masuk'), rp(S.pesta.masuk)], ...S.pesta.isi].map(x => `<div class="baris"><span>${x[0]}</span><b>${e(x[1])}</b></div>`).join('')}</section>`;
  const j = H.jejak(D, KINI), i = Math.min(S.hj ?? j.n - 1, j.N - 1), t = H.tambahHari(j.p.awal, i), isi = urutTx(D.tx.filter(x => x.tgl === t)), tag = H.tagihanDatang(D, j.p, KINI).filter(x => x.tgl === t);
  const struk = `<section class="struk"><div class="baris"><h2>${T('Hari ke-{0}, {1}', i + 1, tg(t))}</h2><span>${i === j.n - 1 ? T('Hari ini') : ''}</span></div>${isi.map(x => barisKecil(judulTx(x), ini(x), x.jml)).join('')}${tag.map(x => barisKecil(T('{0}, akan jatuh tempo', x.u.nama), -x.jml, x.jml)).join('')}${!isi.length && !tag.length ? `<p class="r">${i > j.n - 1 ? T('Belum sampai di hari ini.') : T('Belum ada catatan di hari ini.')}</p>` : ''}${j.hari[i].belanja ? `<div class="baris jumlah"><b>${T('Keluar')}</b><b>${rp(j.hari[i].belanja)}</b></div>` : ''}${TB.status(j, i)}</section>`;
  // Hari yang diketuk ditampilkan dekat jejaknya
  return kepala() + TB.ajakan() + `<div id="jejak"></div>` + (S.hj === null ? TB.tengah(j) + struk : struk + TB.tengah(j));
}

function navPer(p) {
  return `<div class="nper"><button class="bulat" data-a="perMundur" aria-label="${T('Periode sebelumnya')}">${ikon(I.kiri)}</button><div>${T(p.buka && !D.set.kalender ? '{0} sampai sekitar {1}' : '{0} sampai {1}', tg(p.awal), tg(p.akhir))}</div><button class="bulat" data-a="perMaju" aria-label="${T('Periode berikutnya')}"${p.buka ? ' disabled style="opacity:.35"' : ''}>${ikon(I.kanan)}</button></div>`;
}
const ribu = n => n >= 999500 ? (n / 1e6).toLocaleString(uang.cara, { maximumFractionDigits: 1 }) + (bahasa === 'en' ? 'M' : 'jt') : Math.round(n / 1000) + (bahasa === 'en' ? 'k' : 'rb');
// Kalender memakai bulan biasa. Hitungan hari sejak gajian ada di Jejak.
function lKalender() {
  const p = H.bulanIni(S.bulan || KINI), l = H.dalam(D, p), h = H.perHari(l, p), maks = Math.max(...h), tag = new Map(), gaji = new Set(), s = S.hari, b = nm('blnp')[+p.awal.slice(5, 7) - 1];
  if (p.akhir >= KINI) H.tagihanDatang(D, p, KINI).filter(x => x.tgl >= p.awal).forEach(x => tag.set(x.tgl, [...(tag.get(x.tgl) || []), x.u]));
  l.forEach(x => { if (x.jenis === 'masuk' && (x.mulai || x.kat === 'gaji')) gaji.add(x.tgl); }); const kira = D.set.kalender ? '' : H.periode(D, KINI, KINI).kira; if (kira > KINI) gaji.add(kira);
  const top = h.map((n, i) => [n, i]).filter(x => x[0]).sort((a, b) => b[0] - a[0]).slice(0, 3), maju = p.awal <= KINI;
  return kepala() + `<div class="nper"><button class="bulat" data-a="blnMundur" aria-label="${T('Bulan sebelumnya')}">${ikon(I.kiri)}</button><div aria-live="polite">${b} ${p.awal.slice(0, 4)}</div><button class="bulat" data-a="blnMaju" aria-label="${T('Bulan berikutnya')}"${maju ? '' : ' disabled style="opacity:.35"'}>${ikon(I.kanan)}</button></div><section class="kal" aria-label="${T('Kalender {0}', b)}"><div class="baris" style="padding:0 4px 10px;font-size:15px"><b>${T('Keluar bulan {0}', b)}</b><span>${f(H.keluar(l))}</span></div><div class="grid7">${nm('hr').map(x => `<div>${x}</div>`).join('')}${'<div></div>'.repeat(H.hariMinggu(p.awal))}${h.map((n, i) => {
    const t = H.tambahHari(p.awal, i), g = tag.get(t), k = n ? (n > maks * .66 ? 'c' : n > maks * .33 ? 'b' : 'a') : g ? 'tg' : '', gj = gaji.has(t);
    return `<button class="tgl ${k}${t === KINI ? ' kini' : ''}${gj ? ' gj' : ''}" data-a="hari" data-v="${t}" aria-pressed="${t === s}" aria-label="${tgp(t)}${n ? T(', keluar {0}', rp(n)) : ''}${g ? T(', ada tagihan') : ''}${gj ? T(t > KINI ? ', perkiraan gajian' : ', gajian') : ''}">${i + 1}<small>${n ? (n < 1000 ? f(n) : ribu(n)) : g ? T('tagihan') : ''}</small></button>`;
  }).join('')}</div></section>
${top.length ? `<h2 class="isi" style="margin-top:18px">${T('Hari paling boros')}</h2><div class="top3">${top.map(([n, i]) => { const t = H.tambahHari(p.awal, i); return `<button data-a="hari" data-v="${t}"><b>${nm('hr')[H.hariMinggu(t)]}, ${i + 1} ${nm('bln')[+t.slice(5, 7) - 1]}</b>${rp(n)}</button>`; }).join('')}</div>` : '<div style="height:18px"></div>'}${pola()}`;
}
const tgp = t => T('{0}, {1}', nm('hrp')[H.hariMinggu(t)], `${+t.slice(8)} ${nm('blnp')[+t.slice(5, 7) - 1]}${t.slice(0, 4) !== KINI.slice(0, 4) ? ' ' + t.slice(0, 4) : ''}`);
const barisKecil = (n, a, j) => `<div class="baris" style="padding:6px 0;font-size:15px"><span>${e(n)}</span><span class="t">${a === null ? '' : tanda(a)}${f(j)}</span></div>`;
// Pola baru ditampilkan setelah ada minimal tiga periode selesai yang berisi catatan
function pola() {
  const r = H.polaTanggal(D, KINI);
  return r ? `<p class="isi k r" style="margin:-6px 0 16px">${T('Dari {0} bulan terakhir, biasanya paling boros tanggal {1}, rata-rata {2}.', r.bulan, r.tgl, rp(r.rata))}</p>` : '';
}

const bersihSaring = () => { S.akun = ''; S.fk = ''; S.rentang = ''; S.saring = 'semua'; S.batas = 400; S.tx = null; };
function lTransaksi() {
  const q = S.cari.trim().toLowerCase(), p = per(), luas = S.rentang ? S.rentang === 'semua' : !!q, z = { jenis: S.saring === 'semua' ? '' : S.saring, akun: S.akun, kat: S.fk };
  let l = H.saringTx(luas ? D.tx : H.dalam(D, p), z);
  if (q) l = l.filter(x => [judulTx(x), metaTx(x), nk(x.kat), x.jml, ...(x.rinci || []).flatMap(r => [r.nama, nk(r.kat)])].join(' ').toLowerCase().includes(q));
  const h = new Map(), r = H.ringkasTx(l, z); urutTx(l).slice(0, S.batas).forEach(x => h.set(x.tgl, [...(h.get(x.tgl) || []), x]));
  const nh = t => t === KINI ? T('Hari ini') : t === H.tambahHari(KINI, -1) ? T('Kemarin') : nm('hrp')[H.hariMinggu(t)], hr = l => H.ringkasTx(l, z).keluar;
  const cip = (a, n, on) => `<button class="cip" data-a="${a}" aria-pressed="${on}"><span>${e(n)}</span>${a === 'sRentang' ? '' : '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>'}</button>`, ada = S.akun || S.fk || S.rentang || S.saring !== 'semua';
  return `<div class="isi"><h1 style="font-size:26px;font-weight:800;padding-top:8px">${T('Transaksi')}</h1></div>${luas ? `<p class="isi r k" style="margin:10px 0">${T('Semua periode')}</p>` : navPer(p)}
<input class="c" type="search" id="cari" data-i="cari" value="${e(S.cari)}" placeholder="${T('Cari catatan, barang, atau akun')}" aria-label="${T('Cari transaksi')}" autocomplete="off">
<div class="geser saringan">${cip('sAkun', S.akun ? akun(S.akun)?.nama : T('Akun'), !!S.akun)}${cip('sKat', S.fk ? nk(S.fk) : T('Kategori'), !!S.fk)}${cip('sRentang', T('Semua periode'), luas)}</div>
<div class="geser" style="margin-block:8px 10px">${[['semua', T('Semua')], ['keluar', T('Keluar')], ['masuk', T('Masuk')], ['transfer', T('Transfer')]].map(s => `<button class="cip" data-a="saring" data-v="${s[0]}" aria-pressed="${S.saring === s[0]}">${s[1]}</button>`).join('')}</div>
${l.length ? `<div class="ringkas" role="status"><b>${T('{0} transaksi', r.n)}</b>${[['Keluar {0}', r.keluar], ['Masuk {0}', r.masuk], ['Transfer keluar {0}', r.tKeluar], ['Transfer masuk {0}', r.tMasuk]].filter(x => x[1]).map(x => `<span>${T(x[0], rp(x[1]))}</span>`).join('')}${ada ? `<button class="tau" data-a="sBersih">${T('Hapus saringan')}</button>` : ''}</div>` : ''}
<div id="daftar">${[...h].map(([t, l]) => `<section class="hari"><div class="baris"><h2 style="font-size:15px">${nh(t)}, ${tg(t)}</h2><span class="r k">${hr(l) ? T('Keluar {0}', rp(hr(l))) : ''}</span></div><div class="kotak">${l.map(barisTx).join('')}</div></section>`).join('') || `<p class="kosong">${D.tx.length ? T('Tidak ada transaksi yang cocok.') : T('Belum ada transaksi. Tekan tombol tambah untuk mulai mencatat.')}</p>${ada ? `<button class="tb" data-a="sBersih">${T('Hapus saringan')}</button>` : ''}`}${l.length > S.batas ? `<button class="tb" data-a="sLagi">${T('Tampilkan lebih banyak')}</button>` : ''}</div>`;
}
function barisTx(x) {
  const j = H.porsi(x, S.fk), n = S.akun ? H.pengaruh(x, S.akun) : ini(x) || 0, b = S.tx === x.id;
  return `<div><button class="tx" data-a="tx" data-v="${x.id}" aria-expanded="${b}"><span><b>${e(judulTx(x))}</b><small>${e(metaTx(x))}</small></span><span class="n${n > 0 ? ' msk' : ''}">${tanda(n)}${rp(j).replace('−', '')}</span></button>${b ? `${x.rinci?.length ? `<div class="rincian">${x.rinci.map(r => `<div class="baris"><span>${e(r.nama)}<span class="r">, ${e(nk(r.kat))}</span></span><span>${f(r.jml)}</span></div>`).join('')}</div>` : ''}<div class="aksi">${['koreksi', 'pinjam', 'bayar'].includes(x.jenis) || x.pinjam ? '' : `<button data-a="edit" data-v="${x.id}">${T('Edit')}</button><button data-a="lagi" data-v="${x.id}">${T('Catat lagi')}</button>`}<button class="h" data-a="hapus" data-v="${x.id}">${T('Hapus')}</button></div>` : ''}</div>`;
}

function lLaporan() {
  const p = per(), l = H.dalam(D, p), k = H.perKategori(l), tot = H.keluar(l), b = [];
  let t = p.awal; for (let i = 0; i < 3; i++) { const q = H.periode(D, t, KINI), n = H.keluar(H.dalam(D, q)); if (i && !n) break; b.push([q, bulatkan(n / H.hariJalan(q, KINI))]); t = H.tambahHari(q.awal, -1); }
  const m = Math.max(1, ...b.map(x => x[1])), mk = k[0]?.jml || 1;
  return `<div class="isi"><h1 style="font-size:26px;font-weight:800;padding-top:8px">${T('Laporan')}</h1></div>${navPer(p)}<section class="panel"><div>${T('Rata-rata keluar per hari')}</div><div class="besar" style="font-size:40px">${rp(b[0][1])}</div>${b.length > 1 ? `<div class="batang">${b.map(([q, n], i) => `<span>${i ? tg(q.awal) + '–' + tg(q.akhir) : T('Periode ini')}</span><i class="${i ? '' : 's'}" style="width:${Math.max(3, n / m * 100)}%"></i><span class="kn${i ? '' : ' t'}">${f(n)}</span>`).join('')}</div>` : ''}<div class="baris" style="margin-top:14px;padding-top:12px;border-top:1px solid #7650E8"><span>${T('Masuk')}<br><b>${f(H.masuk(l))}</b></span><span>${T('Keluar')}<br><b>${f(tot)}</b></span><span class="kn">${T('Selisih')}<br><b>${H.masuk(l) < tot ? '−' : ''}${f(H.masuk(l) - tot)}</b></span></div></section>
<section class="isi" style="margin-top:18px"><div class="baris"><h2>${T('Uang keluar ke mana')}</h2><span class="r">${rp(tot)}</span></div>${k.map(x => { const o = S.kat === x.kat; return `<button class="kat" data-a="katLap" data-v="${x.kat}" aria-expanded="${o}"><span class="baris"><b style="font-weight:600">${e(nk(x.kat))}</b><span>${f(x.jml)} <span class="r k">${Math.round(x.jml / tot * 100)}%</span></span></span><i style="width:${Math.max(1, x.jml / mk * 100)}%;background:${kat(x.kat).warna}"></i></button>${o ? `<div class="rincian">${urutTx(l).filter(y => y.jenis === 'keluar').flatMap(y => H.pecah(y).filter(r => r.kat === x.kat).map(r => `<div class="baris"><span>${e(r.nama || nk(r.kat))}<span class="r">, ${tg(y.tgl)}</span></span><span>${f(r.jml)}</span></div>`)).join('')}</div>` : ''}`; }).join('') || `<p class="kosong">${T('Belum ada pengeluaran di periode ini.')}</p>`}</section>${TB.galeri()}`;
}

function lBerulang() {
  const t = H.tagihanDatang(D, H.periode(D, KINI, KINI), KINI), n = t.reduce((a, x) => a + x.jml, 0);
  return `<div class="isi"><h1 style="font-size:26px;font-weight:800;padding-top:8px">${T('Berulang')}</h1><p class="r" style="margin:4px 0 16px">${t.length ? T(D.set.kalender ? '{0} tagihan, {1}, jatuh sebelum bulan baru.' : '{0} tagihan, {1}, jatuh sebelum gajian berikutnya.', t.length, rp(n)) : T(D.set.kalender ? 'Tidak ada tagihan sebelum bulan baru.' : 'Tidak ada tagihan sebelum gajian berikutnya.')}</p></div>
${D.ulang.map(u => `<article style="padding:14px 16px;border-radius:22px;margin-bottom:10px;background:var(${u.aktif ? '--kabut' : '--lila'})"><div class="baris t"><span>${e(u.nama)}</span><span>${rp(u.jml)}</span></div><p class="r k" style="margin:2px 0 10px">${u.pola === 'bulan' ? T('Tiap tanggal {0}', +u.mulai.slice(8)) : T('Tiap hari {0}', nm('hrp')[H.hariMinggu(u.mulai)])}, ${u.aktif ? T('berikutnya {0}', tg(H.berikutnya(u) || u.mulai)) : T('sedang dijeda')}, ${e(akun(u.akun)?.nama)}</p><div class="aksi" style="padding:0"><button data-a="jeda" data-v="${u.id}"${u.aktif ? '' : ' style="background:var(--ungu);color:#fff"'}>${u.aktif ? T('Jeda') : T('Lanjutkan')}</button><button data-a="ubahUlang" data-v="${u.id}">${T('Ubah jumlah')}</button><button data-a="henti" data-v="${u.id}">${T('Hentikan')}</button></div></article>`).join('') || `<p class="kosong">${T('Belum ada transaksi berulang. Saat mencatat, ketuk "Sekali saja" sampai menjadi "Tiap bulan".')}</p>`}
<p class="isi r k">${T('Dicatat otomatis pada tanggalnya, saat aplikasi dibuka. Tanggal 31 dicatat di hari terakhir bulan yang lebih pendek.')}</p>`;
}

/* ---------- Layar di atas layar (Catat, Nota, Atur, ...) ---------- */
const LAPIS = {};
function masukLayar(nama, isi = {}) { S.lapis.push({ nama, ...isi }); history.pushState({ n: S.lapis.length, d: (history.state?.d || 0) + 1 }, ''); $('#kabar').classList.remove('on'); lapis(); }
function lapis() {
  const w = $('#lapis'), l = S.lapis.at(-1); document.body.style.overflow = l ? 'hidden' : '';
  $('#app').inert = $('#nav').inert = !!l;
  if (sanca) l ? sanca.henti() : $('#jejak') && sanca.mulai();
  if (!l) { w.innerHTML = ''; return; }
  const y = $('.gulir', w)?.dataset.n === l.nama ? $('.gulir', w).scrollTop : 0;
  w.innerHTML = `<div class="layar l-${l.nama}">${LAPIS[l.nama](l)}</div>`; const g = $('.gulir', w); if (g) { g.dataset.n = l.nama; g.scrollTop = y; }
  l.sesudah?.();
}
const kembali = (n = 1) => new Promise(ok => { const c = () => { removeEventListener('popstate', c); setTimeout(ok); }; addEventListener('popstate', c); history.go(-n); });
const keluarSemua = () => S.lapis.length ? kembali(S.lapis.length) : Promise.resolve();
// Tombol kembali: menutup layar teratas, lalu menuju Akun, lalu meminta ditekan sekali lagi sebelum keluar.
// `d` = kedalaman riwayat. Riwayat hanya ditambah saat layar diketuk, karena Chrome melewati riwayat yang dibuat tanpa sentuhan.
let senyap = false;
addEventListener('popstate', v => {
  const ada = S.lapis.length, d = v.state?.d || 0; S.lapis.length = Math.min(ada, v.state?.n || 0);
  if (ada) return lapis(); if (senyap) { senyap = false; return; } if (!D) return;
  if (S.tab !== 'akun') return A.tab('akun');
  kabar(T('Tekan sekali lagi untuk keluar')); if (d) { senyap = true; history.go(-d); }
});
const jaga = () => { if (D && !S.lapis.length && !history.state?.d) history.pushState({ n: 0, d: 1 }, ''); };
const kepalaL = (t, x = '') => `<header><h1>${e(T(t))}</h1>${x}<button class="bulat polos" data-a="tutup" aria-label="${T('Tutup')}">${ikon(I.tutup)}</button></header>`;
const pilihAkun = (aksi, dipilih, kecuali) => `<div class="geser">${hidup().filter(a => a.id !== kecuali).map(a => `<button class="cip" data-a="${aksi}" data-v="${a.id}" aria-pressed="${a.id === dipilih}">${e(a.nama)}</button>`).join('')}</div>`;

// Panel pilihan akun atau kategori untuk menyaring Transaksi
LAPIS.pilih = ({ apa }) => {
  const kt = apa === 'kat', kini = kt ? S.fk : S.akun, ada = new Set(kt ? D.tx.flatMap(x => ['keluar', 'masuk'].includes(x.jenis) ? H.pecah(x).map(r => r.kat) : []) : D.tx.flatMap(x => [x.akun, x.ke]));
  const b = (v, n, i, w) => `<button class="tx hb" data-a="sPilih" data-v="${v}" aria-pressed="${kini === v}">${i ? `<i style="color:${w}">${ikon(i)}</i>` : ''}<span><b>${e(n)}</b></span>${kini === v ? `<span class="n">${ikon('M5 12l5 5L19 7')}</span>` : ''}</button>`;
  const isi = kt ? ['keluar', 'masuk'].map(j => { const l = D.kategori.filter(k => k.jenis === j && ada.has(k.id)).sort((a, c) => T(a.nama).localeCompare(T(c.nama), uang.cara)); return l.length ? `<h2 class="f" style="padding-inline:6px">${j === 'keluar' ? T('Keluar') : T('Masuk')}</h2>${l.map(k => b(k.id, T(k.nama), IKON[k.ikon] || IKON.lain, k.warna || '#5B6475')).join('')}` : ''; }).join('') : D.akun.filter(a => !a.arsip || ada.has(a.id)).map(a => b(a.id, a.arsip ? T('{0} (dihapus)', a.nama) : a.nama)).join('');
  const jd = kt ? T('Pilih kategori') : T('Pilih akun');
  return `<button class="tutupan" data-a="tutup" aria-label="${T('Tutup')}"></button><section class="lembar" role="dialog" aria-label="${jd}"><header><h1>${jd}</h1><button class="bulat" data-a="tutup" aria-label="${T('Tutup')}">${ikon(I.tutup)}</button></header><div class="gulir">${b('', kt ? T('Semua kategori') : T('Semua akun'))}${isi}</div></section>`;
};
// Rincian satu hari dari kalender, muncul sebagai panel dari bawah
LAPIS.hari = ({ t }) => {
  const isi = urutTx(D.tx.filter(x => x.tgl === t)), tag = t >= KINI ? H.tagihanDatang(D, { akhir: t }, KINI).filter(x => x.tgl === t) : [], k = H.keluar(isi);
  const baris = (i, w, n, m, a, j, v) => `<${v ? `button data-a="edit" data-v="${v}"` : 'div'} class="tx hb"><i style="color:${w}">${ikon(i)}</i><span><b>${e(n)}</b><small>${e(m)}</small></span><span class="n${a > 0 ? ' msk' : ''}">${a === null ? '' : tanda(a)}${f(j)}</span></${v ? 'button' : 'div'}>`;
  return `<button class="tutupan" data-a="tutup" aria-label="${T('Tutup')}"></button><section class="lembar" role="dialog" aria-label="${tgp(t)}"><header><div><h1>${tgp(t)}</h1><span class="r k">${k ? T('Keluar {0}', rp(k)) : T('Tidak ada pengeluaran')}</span></div><button class="bulat" data-a="tutup" aria-label="${T('Tutup')}">${ikon(I.tutup)}</button></header>
<div class="gulir">${isi.map(x => { const q = kat(x.kat) || {}; return baris(x.jenis === 'transfer' ? 'M4 8h15l-4-4M20 16H5l4 4' : IKON[q.ikon] || IKON.lain, ['keluar', 'masuk'].includes(x.jenis) && q.warna || '#5B6475', judulTx(x), metaTx(x), ini(x), x.jml, ['koreksi', 'pinjam', 'bayar'].includes(x.jenis) || x.pinjam ? '' : x.id); }).join('')}${tag.map(x => baris(IKON.petir, '#C4116B', x.u.nama, T('Akan jatuh tempo'), -1, x.jml)).join('')}${!isi.length && !tag.length ? `<p class="kosong">${T('Belum ada catatan di hari ini.')}</p>` : ''}</div>
${t <= KINI ? `<div class="kaki"><button class="tb u" data-a="catatHari" data-v="${t}">${T('Catat di tanggal ini')}</button></div>` : '<div class="kaki"></div>'}</section>`;
};

// Catat
function catat(isi = {}) {
  const l = hidup(); if (!l.length) return akunBaru();
  masukLayar('catat', { x: { jenis: 'keluar', jml: '', kat: '', akun: D.set.akunAkhir && l.some(a => a.id === D.set.akunAkhir) ? D.set.akunAkhir : l[0].id, ke: '', tgl: KINI, cat: '', pola: '', ...isi } });
}
// Kategori yang ditampilkan: yang sering dipakai, ditambah yang sedang terpilih
function gridKat(x) {
  const semua = H.urutKategori(D, x.jenis, D.set.urut, KINI, T, bahasa); let ks = x.semua || semua.length <= 8 ? semua : semua.slice(0, 8);
  if (x.kat && !ks.some(k => k.id === x.kat) && semua.some(k => k.id === x.kat)) ks = [...ks.slice(0, 7), semua.find(k => k.id === x.kat)];
  return `<div class="gkat">${ks.map(k => `<button data-a="cKat" data-v="${k.id}" aria-pressed="${k.id === x.kat}">${ikon(IKON[k.ikon] || IKON.lain)}${e(T(k.nama))}</button>`).join('')}</div>${ks.length < semua.length ? `<button class="tau" data-a="cSemua">${T('Semua kategori')}</button>` : ''}`;
}
// Nama yang pernah dicatat. Kategorinya ikut terisi selama belum dipilih sendiri.
const namaNama = x => x.nm?.[x.jenis] || ((x.nm ||= {})[x.jenis] = H.daftarNama(D, x.jenis, KINI));
const saran = x => H.cariNama(namaNama(x), x.cat).map(n => `<button class="cip" data-a="cSaran" data-v="${e(n.kunci)}">${e(n.nama)}</button>`).join('');
function tebakKat(x) {
  if (x.katSendiri || x.id || x.jenis === 'transfer') return;
  const r = H.bacaKategori(namaNama(x), D.kategori, x.jenis, x.cat, T); x.ragu = !!r.kat && !r.yakin;
  if (r.kat) { x.kat = r.kat; x.tebakan = true; } else if (x.tebakan) { x.kat = ''; x.tebakan = false; }
}
const teksJml = x => adaHitungan(x.hit || '') ? (Number.isNaN(hitungan(x.hit)) ? '…' : rp(hitungan(x.hit))) : uang.simbol + (susun(x.hit ?? x.jml).teks || 0), kelasJml = (t, h) => 'besar' + (h ? ' hit' : '') + (t.length > 10 ? ' pj2' : t.length > 7 ? ' pj' : '');
// Hitungan yang sedang diketik ditulis kecil di atas hasilnya
const isiJml = x => { const h = adaHitungan(x.hit || '') ? tulisHitung(x.hit) : ''; return (h ? `<small>${h.length > 26 ? '… ' + h.slice(-25).replace(/^\S*\s/, '') : h}</small>` : '') + teksJml(x); };
LAPIS.catat = l => {
  const { x } = l, tj = teksJml(x);
  const isian = `<input class="c" data-i="cat" value="${e(x.cat)}" maxlength="80" placeholder="${T('Nama barang, keterangan')}" aria-label="${T('Catatan')}" autocomplete="off" enterkeyhint="done" style="margin-top:6px">`;
  return `${kepalaL(x.id ? T('Edit transaksi') : T('Catat'), x.id ? '' : `<button class="cip" style="background:var(--langit);color:#06283A" data-a="foto">${T('Foto nota')}</button>`)}
<div class="gulir"><div class="seg">${[['keluar', T('Keluar')], ['masuk', T('Masuk')], ['transfer', T('Transfer')]].map(j => `<button data-a="cJenis" data-v="${j[0]}" aria-pressed="${x.jenis === j[0]}">${j[1]}</button>`).join('')}</div>
<div class="jml"><button class="${kelasJml(tj, adaHitungan(x.hit || ''))}" id="jml" data-a="cBuka" aria-live="polite" aria-label="${T('Jumlah {0}, ketuk untuk mengubah', tj)}">${isiJml(x)}</button><button class="cip tglc${x.tgl === KINI ? '' : ' lama'}" data-a="cTgl" aria-label="${T('Tanggal')}: ${tg(x.tgl)}">${ikon('M4 7h16v13H4zM4 11h16M8 4v4M16 4v4')}${x.tgl === KINI ? T('Hari ini') : x.tgl.slice(0, 4) === KINI.slice(0, 4) || H.selisih(x.tgl, KINI) > 200 ? tg(x.tgl) : `${+x.tgl.slice(8)} ${nm('bln')[+x.tgl.slice(5, 7) - 1]}`}</button></div>
${x.jenis === 'transfer' ? '' : isian + `<div class="geser" id="saran">${saran(x)}</div>`}
<div class="sub dr"><h2 style="font-size:15px">${x.jenis === 'masuk' ? T('Masuk ke') : T('Dari akun')}</h2></div>${pilihAkun('cAkun', x.akun)}
${x.jenis === 'transfer' ? `<div class="sub" style="margin-top:8px"><h2 style="font-size:15px">${T('Pindah ke akun')}</h2></div>${pilihAkun('cKe', x.ke, x.akun)}<p class="r k" style="margin-top:10px">${T('Transfer tidak dihitung sebagai uang keluar.')}</p>` : `<div class="sub" style="margin-top:4px"><h2 style="font-size:15px">${T('Kategori')}<small class="ragu" id="ragu"${x.ragu ? '' : ' hidden'}>${T('tebakan')}</small></h2><button class="tau" data-a="cUrut">${D.set.urut === 'abjad' ? T('Urut A–Z') : T('Sering dipakai')}</button></div><div id="gk">${gridKat(x)}</div>`}
${kat(x.kat).gaji && x.jenis === 'masuk' && x.id ? `<label class="cek"><input type="checkbox" data-c="mulai"${x.mulai ? ' checked' : ''}>${T('Gaji ini memulai periode baru')}</label>` : ''}
${x.jenis === 'transfer' ? isian : ''}${x.id ? '' : `<button class="cip" style="width:100%;min-height:48px;margin-top:10px${x.pola ? ';background:var(--ungu);color:#fff' : ''}" data-a="cPola">${{ '': T('Sekali saja'), bulan: T('Tiap bulan'), minggu: T('Tiap minggu') }[x.pola]}</button>`}</div>
<div class="pad${l.lipat ? ' lipat' : ''}">${['1', '2', '3', '/', 'C', '4', '5', '6', '*', '%', '7', '8', '9', '-', '.', '000', '0', '⌫', '+', '='].map(k => { const n = { '⌫': T('Hapus angka'), C: T('Kosongkan'), '/': T('Bagi'), '*': T('Kali'), '-': T('Kurang'), '+': T('Tambah'), '%': T('Persen'), '=': T('Sama dengan'), '.': T('Koma') }[k]; return `<button data-a="cAngka" data-v="${k}"${n ? ` aria-label="${n}"` : ''}${'+-*/%=C.'.includes(k) ? ` class="${k === '=' ? 'op sm' : 'op'}"` : ''}>${{ '/': '÷', '*': '×', '-': '−', '.': uang.cara === 'id-ID' ? ',' : '.' }[k] || k}</button>`; }).join('')}</div>
<div class="kaki"><button class="tb u" data-a="cSimpan">${T('Simpan ' + (x.jenis === 'transfer' ? 'transfer' : 'uang ' + x.jenis))}</button></div>`;
};
// Tombol angka terlipat saat kategori digulir, dan muncul lagi saat jumlahnya diketuk
function bukaPad() { const l = S.lapis.at(-1), g = $('.gulir'); if (!l.lipat) return; if (g) g.scrollTop = 0; l.lipat = false; $('.pad')?.classList.remove('lipat'); }
document.addEventListener('scroll', v => { const l = S.lapis.at(-1), g = v.target; if (l?.nama !== 'catat' || l.lipat || !g.matches?.('.gulir') || g.scrollTop < 24 || $('.layar.ngetik')) return; l.lipat = true; $('.pad').classList.add('lipat'); }, true);
async function simpanCatat(x) {
  if (adaHitungan(x.hit || '') && !(+x.jml > 0)) { bukaPad(); return kabar(Number.isNaN(hitungan(x.hit)) ? T('Tidak bisa dibagi 0.') : T('Hasil hitungannya harus lebih dari 0.')); }
  const j = +x.jml;
  if (!j) { bukaPad(); return kabar(T('Isi jumlahnya dulu.')); }
  if (x.jenis !== 'transfer' && !x.kat) return kabar(T('Pilih kategorinya dulu.'));
  if (x.jenis === 'transfer' && (!x.ke || x.ke === x.akun)) return kabar(T('Pilih akun tujuannya dulu.'));
  if (!x.tgl || x.tgl > KINI) return kabar(x.tgl ? T('Tanggalnya belum terjadi. Pakai hari ini atau sebelumnya.') : T('Isi tanggalnya dulu.'));
  let mulai = !!x.mulai && x.jenis === 'masuk' && !!kat(x.kat).gaji;
  if (!x.id && x.jenis === 'masuk' && kat(x.kat).gaji && !H.awalPeriode(D).includes(x.tgl)) {
    const r = await tanya(T('Gaji masuk. Mulai periode baru?'), T(D.set.kalender ? 'Periode sebelumnya ditutup {0}. Setelah ini periode mengikuti hari gajianmu. Pilih tidak kalau mau tetap per bulan kalender.' : 'Periode sebelumnya ditutup {0}. Kalau salah, bisa diubah lewat Edit di transaksi gaji ini.', tg(H.tambahHari(x.tgl, -1))), D.set.kalender ? [[T('Tidak, tetap per bulan kalender'), 'tidak', 'g'], [T('Ya, mulai {0}', tg(x.tgl)), 'ya']] : [[T('Ya, mulai {0}', tg(x.tgl)), 'ya', 'g'], [T('Tidak, tetap di periode ini'), 'tidak']]);
    if (!r) return; mulai = r === 'ya';
  }
  const t = { id: x.id || id(), tgl: x.tgl, jenis: x.jenis, akun: x.akun, jml: j, cat: x.cat.trim() };
  if (x.jenis === 'transfer') t.ke = x.ke; else t.kat = x.kat; if (mulai) t.mulai = true; if (x.ulang) t.ulang = x.ulang;
  if (x.jenis === 'transfer') ['sisa', 'duga', 'ambil'].forEach(k => { if (x[k]) t[k] = true; });
  await keluarSemua(); if (mulai && !x.id) siapPesta(t);
  ubah(() => {
    if (mulai && D.set.kalender) { delete D.set.kalender; D.set.tglGaji = +t.tgl.slice(8); }
    if (x.id) D.tx[D.tx.findIndex(y => y.id === x.id)] = t;
    else {
      if (x.pola) { const u = { id: id(), nama: t.cat || (t.jenis === 'transfer' ? judulTx(t) : nk(t.kat)), jml: j, jenis: t.jenis, akun: t.akun, ke: t.ke, kat: t.kat, pola: x.pola, mulai: t.tgl, terakhir: t.tgl, aktif: true, lewati: [] }; D.ulang.push(u); t.ulang = u.id; }
      D.tx.push(t); H.jalankanBerulang(D, KINI, id); D.set.akunAkhir = t.akun; if (mulai && TB.berperan()) D.set.bagiTunda = t.id;
    }
  }, T('Tersimpan: {0}, {1}', judulTx(t), rp(j)));
  if (!x.id) suapi(t);
}

// Nota
async function pilihFoto(berkas) {
  if (!berkas) return;
  try {
    const b = await createImageBitmap(berkas), s = Math.min(1, 1700 / Math.max(b.width, b.height)), c = document.createElement('canvas');
    c.width = Math.round(b.width * s); c.height = Math.round(b.height * s); c.getContext('2d').drawImage(b, 0, 0, c.width, c.height); b.close();
    const g = { asli: c, tutup: [] };
    if (S.lapis.at(-1)?.nama === 'foto') Object.assign(S.lapis.at(-1), g), lapis(); else masukLayar('foto', { ...g, sesudah: siapKanvas });
  } catch { kabar(T('Foto ini tidak bisa dibuka. Coba foto lain.')); }
}
LAPIS.foto = l => l.baca ? `${kepalaL(T('Membaca nota'))}<div class="gulir" style="display:grid;place-content:center;text-align:center"><div class="putar"></div><h2>${T('Sedang membaca nota')}</h2><p class="r">${T('Biasanya kurang dari satu menit.')}</p></div>` : `${kepalaL(T('Foto nota'))}<div class="gulir"><p class="r k" style="margin-bottom:10px">${T('Usap di atas foto untuk menutup nomor kartu atau hal lain yang tidak perlu dikirim. Foto dikirim ke Gemini lewat spreadsheet-mu.')}</p><canvas id="kanvas"></canvas></div><div class="kaki dua"><button class="tb" data-a="fUlang">${T('Ulangi')}</button><button class="tb u" data-a="fBaca">${T('Baca nota')}</button></div>`;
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
    const r = await P.kirim(AWAN, { aksi: 'nota', foto, kategori: D.kategori.filter(k => k.jenis === 'keluar' && !k.arsip).map(k => k.nama), mata: uang.id, des: uang.des }, 100);
    if (S.lapis.at(-1) !== l) return;
    if (uang.id !== 'IDR' && r.mata !== uang.id) throw new P.Gagal(T('Skrip di spreadsheet belum mengenal mata uang ini. Ganti isi Code.gs dengan yang terbaru dulu, langkahnya ada di PANDUAN.md.'));
    const n = H.rapikanNota(r.nota, D, KINI, uang.des); if (!n.item.length) throw new P.Gagal(T('Tidak ada barang yang terbaca. Coba foto yang lebih terang dan lurus.'));
    S.lapis.pop(); S.lapis.push({ nama: 'nota', n }); lapis();
  } catch (x) {
    if (S.lapis.at(-1) !== l) return; l.baca = false; lapis();
    const a = await tanya(T('Nota belum terbaca'), x.message, x.kode === 'sambung' || x.kode === 'token' ? [[T('Buka pengaturan cadangan'), 'atur', 'g'], [T('Tutup'), 0, 'p']] : [[T('Ketik sendiri'), 'ketik', 'g'], [T('Coba lagi'), 0]]);
    if (a === 'atur') { await keluarSemua(); masukLayar('awan'); } if (a === 'ketik') { await keluarSemua(); catat(); }
  }
}
LAPIS.nota = ({ n, buka }) => {
  const j = H.jumlahNota(n), beda = n.total ? H.sen(n.total - j) : 0, g = H.perKategori([{ jenis: 'keluar', rinci: n.item }]), ganda = H.notaGanda(D, n);
  return `${kepalaL(n.id ? T('Edit nota') : T('Hasil baca nota'))}<div class="gulir"><section class="panel" style="margin-inline:-8px"><div>${T(n.total && !beda ? '{0} barang, cocok dengan total nota' : '{0} barang', n.item.length)}</div><div class="besar" style="font-size:42px">${rp(j)}</div><div class="campur" aria-hidden="true">${g.map(x => `<i style="flex:${Math.max(0, x.jml)} 1 0;background:${kat(x.kat).warna === '#5427D6' ? '#CDBEFB' : kat(x.kat).warna}"></i>`).join('')}</div></section>
${beda ? `<div class="peringatan">${T('Total di nota {0}, selisih {1}. Periksa barangnya, atau', rp(n.total), rp(beda))}<br><button class="tau" style="color:inherit" data-a="nSelisih">${T('catat selisihnya di Lainnya')}</button></div>` : ''}${ganda ? `<div class="peringatan">${T('Mungkin sudah pernah dicatat: {0}, {1}, {2}.', e(judulTx(ganda)), tg(ganda.tgl), rp(ganda.jml))}</div>` : ''}${n.tglRagu ? `<div class="peringatan">${T('Tanggalnya kurang jelas di nota. Tolong periksa.')}</div>` : ''}
<div class="dua2"><label class="f">${T('Toko')}<input data-i="nToko" value="${e(n.toko)}" maxlength="40"></label><label class="f">${T('Tanggal')}<input type="date" data-c="nTgl" value="${n.tgl}" max="${KINI}"></label></div>
<div class="f" style="margin-bottom:7px">${n.akun ? T('Dibayar dari') : T('Dibayar pakai akun mana?')}${n.bayar ? `<span class="r k" style="font-weight:400">${T(' di nota: {0}', e(n.bayar))}</span>` : ''}</div>${pilihAkun('nAkun', n.akun)}
${g.map(x => `<section style="padding-top:14px"><div class="baris t" style="font-size:17px"><span><i class="titik" style="background:${kat(x.kat).warna}"></i>${e(nk(x.kat))}</span><span>${f(x.jml)}</span></div>${n.item.map((b, i) => b.kat !== x.kat ? '' : `<button class="brg" data-a="nBuka" data-v="${i}" aria-expanded="${buka === i}"><span>${e(b.nama)}${b.qty > 1 ? `<span class="r"> ×${b.qty}</span>` : ''}</span><span>${b.jml < 0 ? '−' : ''}${f(b.jml)}</span></button>${buka === i ? `<div class="sunting"><div class="dua2"><label class="f">${T('Nama')}<input data-i="nNama" value="${e(b.nama)}" maxlength="60"></label><label class="f">${T('Harga')}<input data-c="nJml" value="${b.jml}" inputmode="${ketikAngka()}"></label></div><label class="f">${T('Kategori')}<select data-c="nKat">${H.urutKategori(D, 'keluar', 'abjad', KINI, T, bahasa).map(k => `<option value="${k.id}"${k.id === b.kat ? ' selected' : ''}>${e(T(k.nama))}</option>`).join('')}</select></label><button class="tau" style="color:#8A1F14" data-a="nHapus">${T('Hapus barang')}</button></div>` : ''}`).join('')}</section>`).join('')}
<button class="tau" data-a="nTambah">${T('+ Tambah barang')}</button></div><div class="kaki"><button class="tb u" data-a="nSimpan"${n.akun && j > 0 ? '' : ' disabled'}>${n.akun ? T('Simpan ke {0} kategori', g.length) : T('Pilih akun dulu')}</button></div>`;
};
async function simpanNota(n) {
  const t = { id: n.id || id(), tgl: n.tgl, jenis: 'keluar', akun: n.akun, jml: H.jumlahNota(n), cat: n.toko.trim() || T('Belanja'), kat: H.perKategori([{ jenis: 'keluar', rinci: n.item }])[0].kat, rinci: n.item.map(({ nama, qty, jml, kat }) => ({ nama, qty, jml, kat })) };
  await keluarSemua();
  ubah(() => { if (n.id) D.tx[D.tx.findIndex(y => y.id === n.id)] = t; else D.tx.push(t); t.rinci.forEach(r => { D.ingat[H.kunciBarang(r.nama)] = r.kat; }); }, T('Tersimpan: {0}, {1}', t.cat, rp(t.jml)));
  if (!n.id) suapi(t);
}

// Akun
const akunBaru = () => masukLayar('desain', { a: { id: '', nama: '', awal: '', warna: WARNA[hidup().length % WARNA.length][0], motif: hidup().length % 5 }, foto: null });
LAPIS.desain = ({ a, foto }) => {
  const g = foto ? true : gelap(a.warna);
  return `${kepalaL(a.id ? T('Atur kartu') : T('Akun baru'))}<div class="gulir"><div class="contoh${g ? ' gelap' : ''}${foto ? ' foto' : ''}" style="background-color:${foto ? '#1C1233' : a.warna};color:${g ? '#fff' : '#1C1233'};${foto ? `background-image:url(${foto})` : ''}">${foto ? '' : `<svg viewBox="0 0 366 231" preserveAspectRatio="xMaxYMin slice" aria-hidden="true"><path d="${MOTIF[a.motif][1]}"/></svg>`}<div class="kepala"><b id="cn">${e(a.nama || T('Nama akun'))}</b></div></div>
<label class="f">${T('Nama akun')}<input data-i="dNama" value="${e(a.nama)}" maxlength="24" autocomplete="off" placeholder="${T('misalnya BCA')}"></label>${a.id ? '' : `<label class="f">${T('Saldo awal')}<input data-i="dAwal" value="${e(a.awal)}" inputmode="${ketikAngka()}" placeholder="0"></label>`}
<div class="f">${T('Warna')}</div><div class="g6" role="radiogroup" aria-label="${T('Warna')}">${WARNA.map(w => `<button role="radio" data-a="dWarna" data-v="${w[0]}" aria-checked="${!foto && a.warna === w[0]}" aria-label="${T(w[1])}" style="background:${w[0]}"></button>`).join('')}</div>
<div class="f">${T('Motif')}</div><div class="g6" role="radiogroup" aria-label="${T('Motif')}">${MOTIF.map((m, i) => `<button role="radio" data-a="dMotif" data-v="${i}" aria-checked="${!foto && a.motif === i}" aria-label="${T(m[0])}"><svg viewBox="120 0 230 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><path d="${m[1]}"/></svg></button>`).join('')}</div>
<div class="f" style="margin-bottom:8px">${T('Atau pakai gambar kartumu')}</div><label class="tb l berkas">${T(foto ? T('Ganti gambar') : T('Pilih dari galeri'))}<input type="file" accept="image/*" data-c="dFoto" aria-label="${T('Pilih gambar kartu dari galeri')}"></label><p class="r k" style="margin-top:8px">${T('Gambar hanya disimpan di HP ini. Nomor, nama, dan masa berlaku bisa dihapus setelah gambar dipilih.')}</p>${foto ? `<div class="dua2" style="margin-top:8px"><button class="tb" data-a="dGambar">${T('Atur gambar')}</button><button class="tb" data-a="dLepas">${T('Lepas gambar')}</button></div>` : ''}
<div class="f">${T('Peran')}</div><div class="seg" style="margin-top:8px">${[['bekal', T('Bekal')], ['cadangan', T('Cadangan')], ['sarang', T('Sarang')]].map(p => `<button data-a="dPeran" data-v="${p[0]}" aria-pressed="${H.peran(a) === p[0]}">${p[1]}</button>`).join('')}</div>
${a.id ? `<div class="f">${T('Lainnya')}</div><div class="dua2" style="margin-top:8px"><button class="tb" data-a="dNaik">${T('Geser ke atas')}</button><button class="tb" data-a="dTurun">${T('Geser ke bawah')}</button></div><button class="tb" style="margin-top:8px" data-a="dKoreksi">${T('Samakan saldo dengan aslinya')}</button><button class="tb h" style="margin-top:8px" data-a="dHapus">${T('Hapus akun')}</button>` : ''}</div><div class="kaki"><button class="tb u" data-a="dSimpan">${T('Simpan')}</button></div>`;
};
// Atur gambar: geser, perbesar, hapus tulisan, samarkan
const LG = 960, TG = Math.round(LG / RASIO);
async function aturGambar(sumber) {
  try {
    const m = await createImageBitmap(typeof sumber === 'string' ? await fetchGambar(sumber) : sumber), b = paskan(m), l = { b, asli: b, pas: b !== m, z: 1, x: .5, y: .5, samar: 0, mode: 'geser', kecil: typeof sumber !== 'string' && m.width < 700 ? m.width : 0, sesudah: siapPotong };
    masukLayar('potong', l);
  } catch { kabar(T('Gambar ini tidak bisa dibuka.')); }
}
// Membuang tepi putih atau transparan, lalu mengepaskan gambar kartu utuh ke bentuk kartu.
// Gambar yang bentuknya bukan kartu dikembalikan apa adanya.
function paskan(m) {
  const w = m.width, h = m.height, k = Math.min(1, 400 / w), c = document.createElement('canvas'), W = c.width = Math.max(1, Math.round(w * k)), H2 = c.height = Math.max(1, Math.round(h * k)), x = c.getContext('2d', { willReadFrequently: true });
  x.drawImage(m, 0, 0, W, H2); const p = x.getImageData(0, 0, W, H2).data, kartu = q => q > 1.45 && q < 1.73;
  const kosong = i => p[i + 3] < 30 || (p[i] > 240 && p[i + 1] > 240 && p[i + 2] > 240);
  const garis = (n, f) => { let z = 0; for (let i = 0; i < n; i++) if (kosong(f(i) * 4)) z++; return z / n > .97; };
  let a = 0, b = H2 - 1, l = 0, r = W - 1;
  while (a < b && garis(W, i => a * W + i)) a++; while (b > a && garis(W, i => b * W + i)) b--;
  while (l < r && garis(H2, i => i * W + l)) l++; while (r > l && garis(H2, i => i * W + r)) r--;
  let kotak = [l / k, a / k, (r - l + 1) / k, (b - a + 1) / k];
  if (!kartu(kotak[2] / kotak[3]) || kotak[2] < w * .4) { if (!kartu(w / h)) return m; kotak = [0, 0, w, h]; }
  // Dilebihkan sedikit supaya garis tepi hasil potongan tidak terlihat
  const t = l || a || r < W - 1 || b < H2 - 1 ? .006 : .002, o = document.createElement('canvas'), sw = kotak[2] * (1 - 2 * t), sh = kotak[3] * (1 - 2 * t);
  o.width = Math.round(Math.max(LG, Math.min(1920, sw))); o.height = Math.round(o.width / RASIO); const y = o.getContext('2d'); y.imageSmoothingQuality = 'high';
  y.drawImage(m, kotak[0] + kotak[2] * t, kotak[1] + kotak[3] * t, sw, sh, 0, 0, o.width, o.height); return o;
}
const fetchGambar = async u => { const t = atob(u.split(',')[1]), a = new Uint8Array(t.length); for (let i = 0; i < t.length; i++) a[i] = t.charCodeAt(i); return new Blob([a], { type: 'image/jpeg' }); };
LAPIS.potong = l => `${kepalaL(T('Atur gambar'))}<div class="gulir"><canvas id="kp" width="${LG}" height="${TG}"></canvas><div class="seg" style="margin-top:12px">${[['geser', T('Geser')], ['hapus', T('Hapus tulisan')]].map(m => `<button data-a="pMode" data-v="${m[0]}" aria-pressed="${l.mode === m[0]}">${m[1]}</button>`).join('')}</div>
<p class="r k" style="margin-top:10px">${l.mode === 'geser' ? T(l.pas ? 'Gambar sudah dipaskan otomatis. Kalau perlu, geser, perbesar, atau perkecil.' : 'Geser gambar dengan jari, lalu perbesar atau perkecil.') : T('Usap di atas nomor, nama, atau logo. Bagian itu diisi dengan warna di sekitarnya.')}</p>
${l.mode === 'geser' ? `<div class="f">${T('Ukuran gambar')}</div><div class="ukur"><button class="bulat" data-a="pUkur" data-v="-1" aria-label="${T('Perkecil')}">${ikon('M4 12h16')}</button><input type="range" class="geseran" data-i="pZ" min="-1" max="2" step=".01" value="${Math.log2(l.z)}" aria-label="${T('Ukuran gambar')}"><button class="bulat" data-a="pUkur" data-v="1" aria-label="${T('Perbesar')}">${ikon(I.plus)}</button></div>` : `<label class="f">${T('Lebar usapan')}<input type="range" class="geseran" data-i="pL" min="20" max="120" value="${l.lebar || 56}"></label>`}
<label class="f">${T('Samarkan')}<input type="range" class="geseran" data-i="pS" min="0" max="40" value="${l.samar}"></label>
${l.kecil ? `<div class="peringatan">${T('Gambar ini hanya selebar {0} piksel, jadi tampak buram. Pakai gambar minimal 900 piksel, atau naikkan Samarkan supaya menjadi latar yang halus.', l.kecil)}</div>` : ''}<div class="dua2" style="margin-top:12px"><button class="tb" id="pu" data-a="pUrung"${l.dulu?.length ? '' : ' disabled'}${l.mode === 'hapus' ? '' : ' hidden'}>${T('Urungkan')}</button><button class="tb" data-a="pUlang">${T(l.pas ? 'Paskan lagi' : 'Dari awal')}</button></div></div><div class="kaki"><button class="tb u" data-a="pPakai">${T('Pakai gambar ini')}</button></div>`;
function lukisPotong(l, x, samar = l.samar) {
  const s = Math.max(LG / l.b.width, TG / l.b.height) * l.z, w = l.b.width * s, h = l.b.height * s, a = [(LG - w) * l.x, (TG - h) * l.y, w, h];
  x.imageSmoothingQuality = 'high'; x.filter = 'none';
  x.drawImage(l.b, l.b.width * .3, l.b.height * .3, l.b.width * .4, l.b.height * .4, 0, 0, LG, TG); // dasar supaya sudut transparan tidak menjadi hitam
  // Diperkecil: sisa ruang diisi gambar yang sama, diperbesar dan disamarkan
  if (w < LG - 1 || h < TG - 1 || l.pas) { const c = Math.max(LG / l.b.width, TG / l.b.height) * 1.35, u = l.b.width * c, v = l.b.height * c; x.drawImage(l.b, (LG - u) / 2, (TG - v) / 2, u, v); x.filter = 'blur(45px)'; x.drawImage(l.b, (LG - u) / 2, (TG - v) / 2, u, v); x.filter = 'none'; }
  x.drawImage(l.b, ...a);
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
    if (l.mode === 'hapus') usap(p); else { const s = Math.max(LG / l.b.width, TG / l.b.height) * l.z, w = LG - l.b.width * s, h = TG - l.b.height * s, j = n => Math.min(1, Math.max(0, n)); if (Math.abs(w) > 1) l.x = j(l.x + (p[0] - m[0]) / w); if (Math.abs(h) > 1) l.y = j(l.y + (p[1] - m[1]) / h); lukis(); }
    m = p;
  };
  k.onpointerup = k.onpointercancel = () => { if (m && t) { const d = document.createElement('canvas'); d.width = LG; d.height = TG; d.getContext('2d').drawImage(l.b, 0, 0); l.dulu = [...(l.dulu || []), d].slice(-6); isiSekitar(l.b, t); lukis(); $('#pu').disabled = false; } m = t = null; };
}

// Pengaturan
LAPIS.atur = () => `${kepalaL(T('Pengaturan'))}<div class="gulir"><div class="kotak">${[['bahasa', T('Bahasa'), bahasa === 'en' ? 'English' : 'Indonesia'], ['uang', T('Mata uang'), `${T(uang.nama)}, ${uang.simbol}`], ['gerak', T('Gerakan Sanca'), D.set.tenang ? T('Dikurangi') : T('Hidup')], ['awan', T('Cadangan spreadsheet'), AWAN ? (D.set.cadang ? T('Terakhir {0}', waktu(D.set.cadang)) : T('Tersambung, belum pernah mencadangkan')) : T('Belum disambungkan')], ['peran', T('Peran akun'), T('Bekal, cadangan, dan sarang')], ['patokan', T('Patokan harian'), H.aturanPatokan(D, KINI).hari == null ? T('Otomatis dari bekal') : rp(H.aturanPatokan(D, KINI).hari)], ['kategori', T('Kategori'), T('{0} kategori aktif', D.kategori.filter(k => !k.arsip).length)], ['tglGaji', T('Periode catatan'), D.set.kalender ? T('Per bulan kalender') : T('Ikut gajian, sekitar tanggal {0}', D.set.tglGaji)], ['berkas', T('Cadangan berupa file'), T('Simpan atau buka file cadangan')], ['arsip', T('Akun yang dihapus'), T('{0} akun', D.akun.filter(a => a.arsip).length)]].map(x => `<button class="tx" data-a="${x[0]}"><span><b>${T(x[1])}</b><small>${e(T(x[2]))}</small></span>${ikon(I.kanan)}</button>`).join('')}</div><p class="r k" style="margin-top:16px">${T('Sancaya versi {0}. Data disimpan di HP ini dan ikut hilang kalau data Chrome dihapus, jadi cadangkan secara berkala.', VERSI + (UJI ? (bahasa === 'en' ? ' test ' : ' uji ') + UJI : ''))}</p><p class="r k" style="margin-top:10px">${T('© 2026 VRATA. Hak cipta dilindungi.')}</p></div>`;
LAPIS.uang = () => `${kepalaL(T('Mata uang'))}<div class="gulir"><p class="r k" style="margin-bottom:10px">${T('Mengganti simbol, cara menulis angka, dan koin yang dijaga Sanca. Nilainya tidak dikonversi.')}</p><div class="guang" role="radiogroup" aria-label="${T('Mata uang')}">${MATA.map(m => `<button role="radio" data-a="uPilih" data-v="${m.id}" aria-checked="${uang.id === m.id}">${gambarKoin(m.koin, 48)}<span><b>${e(T(m.nama))}</b><small>${m.id}</small></span></button>`).join('')}</div></div>`;
const waktu = t => new Date(t).toLocaleString(bahasa === 'en' ? 'en-GB' : 'id-ID', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
LAPIS.awan = l => `${kepalaL(T('Cadangan spreadsheet'))}<div class="gulir">${AWAN && !l.ubah ? `<section class="panel" style="margin-inline:-8px"><div>${T('Tersambung ke')}</div><div style="font-size:24px;font-weight:800">${e(AWAN.buku)}</div><div style="margin-top:6px">${D.set.cadang ? T('Cadangan terakhir {0}', waktu(D.set.cadang)) : T('Belum pernah mencadangkan')}</div><div>${T('{0} perubahan belum dicadangkan', belumCadang())}</div></section><button class="tb u" style="margin-top:14px" data-a="cadangkan">${T('Cadangkan sekarang')}</button><button class="tb" style="margin-top:8px" data-a="pulihkan">${T('Pulihkan dari cadangan')}</button><button class="tb p" style="margin-top:8px" data-a="awanUbah">${T('Ganti sambungan')}</button><p class="r k" style="margin-top:8px">${T(AWAN.gemini ? T('Foto nota: siap dipakai. Gambar kartu tidak ikut dicadangkan.') : T('Foto nota: kunci Gemini belum diisi di spreadsheet. Gambar kartu tidak ikut dicadangkan.'))}</p>` : `<p class="r">${T('Isi alamat dan token dari spreadsheet di akun Google pribadimu. Langkahnya ada di PANDUAN.md di repo.')}</p><label class="f">${T('Alamat aplikasi web (berakhiran /exec)')}<input data-i="wUrl" value="${e(l.url || '')}" inputmode="url" autocomplete="off" autocapitalize="off" placeholder="https://script.google.com/macros/s/.../exec"></label><label class="f">Token<input data-i="wToken" type="password" value="${e(l.token || '')}" autocomplete="off" autocapitalize="off"></label><button class="tb u" style="margin-top:18px" data-a="sambung">${T('Sambungkan')}</button>`}</div>`;
const belumCadang = () => (D.set.berubah || 0) - (D.set.tercadang || 0);
function tabel() {
  const nk = i => i ? kat(i).nama : '', na = i => akun(i)?.nama || '';
  return {
    Transaksi: [['Tanggal', 'Jenis', 'Akun', 'Ke akun', 'Kategori', 'Catatan', 'Barang', 'Jumlah']].concat(urutTx(D.tx).flatMap(x => x.rinci?.length ? x.rinci.map(r => [x.tgl, x.jenis, na(x.akun), '', nk(r.kat), x.cat || '', r.nama, r.jml]) : [[x.tgl, x.jenis, na(x.akun), na(x.ke), nk(x.kat), x.cat || '', '', x.jml]])),
    Akun: [['Akun', 'Saldo awal', 'Saldo', 'Status']].concat(D.akun.map(a => [a.nama, a.awal, H.saldo(D, a), a.arsip ? 'dihapus' : 'aktif'])),
    Berulang: [['Nama', 'Jumlah', 'Akun', 'Pola', 'Mulai', 'Status']].concat(D.ulang.map(u => [u.nama, u.jml, na(u.akun), u.pola, u.mulai, u.aktif ? 'aktif' : 'dijeda']))
  };
}
async function sibuk(b, teks, kerja) { const t = b.textContent; b.disabled = true; b.textContent = T(teks); try { await kerja(); } catch (x) { await tanya(T('Belum berhasil'), x.message, [[T('Tutup'), 0, 'g']]); } finally { b.disabled = false; b.textContent = t; } }
async function cadangkan() {
  const n = D.set.berubah || 0;
  if (!D.tx.length) { const l = (await P.kirim(AWAN, { aksi: 'daftar' })).daftar; if (l[0]?.jumlah && !await tanya(T('Data di HP ini masih kosong'), T('Cadangan terakhir berisi {0} transaksi. Mungkin kamu ingin memulihkannya, bukan mencadangkan.', l[0].jumlah), [[T('Tetap cadangkan'), 1], [T('Batal'), 0, 'g']])) return; }
  const r = await P.kirim(AWAN, { aksi: 'cadangkan', data: D, saldo: H.saldoTotal(D), tabel: tabel() }, 120);
  D.set.cadang = r.waktu; D.set.tercadang = n; tulis(); lapis(); gambar(); kabar(T('{0} transaksi tersimpan di {1}', r.jumlah, r.buku));
}
async function pakaiData(d) {
  if (!H.dataSah(d)) throw new Error(T('Isi cadangan ini rusak atau bukan milik Sancaya. Data di HP tidak diubah.'));
  if (D?.tx.length && !await tanya(T('Ganti data di HP ini?'), T('{0} transaksi di HP akan diganti dengan {1} transaksi dari cadangan ini.', D.tx.length, d.tx.length), [[T('Ya, ganti'), 1, 'h'], [T('Batal'), 0]])) return false;
  d.ingat ||= {}; await keluarSemua(); batalPesta(); if (D) ubah(() => { D = d; }, T('Data dipulihkan')); else { D = d; await tulis(); gambar(); kabar(T('Data dipulihkan')); } S.buka = null; scrollTo(0, 0); mulaiHari(); return true;
}
// File riwayat: transaksi dari aplikasi lama. HP yang masih kosong langsung memakai semuanya, yang sudah berisi hanya ditambah masa sebelumnya.
async function pakaiRiwayat(r) {
  if (!H.riwayatSah(r)) throw new Error(T('Isi file ini rusak. Data di HP tidak diubah.'));
  if (!D) { const { jenis, tabungLama, ...d } = r; return pakaiData({ ...d, set: { ...d.set, uang: uang.id, tabungLama } }); }
  const coba = H.gabungRiwayat(structuredClone(D), r); await keluarSemua();
  if (!coba.jumlah) return kabar(T('Riwayat ini sudah pernah ditambahkan.'));
  if (!await tanya(T('Tambahkan riwayat lama?'), T('{0} transaksi lama ditambahkan sebelum catatanmu sekarang. Saldo akun yang sudah ada tidak berubah.', coba.jumlah) + (coba.akun ? ' ' + T('{0} akun yang belum ada ikut ditambahkan.', coba.akun) : ''), [[T('Tambahkan'), 1, 'u'], [T('Batal'), 0, 'p']])) return;
  ubah(() => { H.gabungRiwayat(D, r); }, T('{0} transaksi lama ditambahkan', coba.jumlah));
}
// File perapian: daftar perubahan ditampilkan dulu dan bisa dipilih satu per satu
async function pakaiRapikan(d) {
  if (!H.rapikanSah(d)) throw new Error(T('Isi file ini rusak. Data di HP tidak diubah.')); if (!D) throw new Error(T('Belum ada catatan yang bisa dirapikan.'));
  const r = H.rencanaRapi(D, d); await keluarSemua(); if (!r.length) return kabar(T('Semua catatan sudah rapi.'));
  masukLayar('rapi', { d, r, lepas: new Set(), bagian: r[0].pindah });
}
LAPIS.rapi = l => { const pil = l.r.filter(x => !l.lepas.has(x.i)), n = q => q.reduce((s, x) => s + x.id.length, 0), nm = i => T(l.d.ganti.find(g => g[0] === l.d.nama[i])?.[1] || l.d.nama[i] || l.d.kategori.find(k => k.id === i)?.nama || i); return `${kepalaL(T('Rapikan catatan'))}<div class="gulir"><p>${T('Hanya tulisan dan kategori yang berubah. Jumlah, tanggal, dan akun tetap. Lepas centang yang tidak kamu setujui.')}</p><div class="seg" style="margin:14px 0 10px">${[[1, T('Pindah kategori')], [0, T('Tulisan saja')]].map(b => `<button data-a="rpBagian" data-v="${b[0]}" aria-pressed="${!!b[0] === l.bagian}">${b[1]}</button>`).join('')}</div><div class="kotak">${l.r.filter(x => x.pindah === l.bagian).map(x => `<label class="cek rapi"><input type="checkbox" data-c="rpPilih" data-v="${x.i}"${l.lepas.has(x.i) ? '' : ' checked'}><span><b>${e(x.baru)}</b>${x.lama !== x.baru ? `<small>${T('sebelumnya {0}', e(x.lama))}</small>` : ''}${x.pindah ? `<small>${e(nm(x.dari))} → ${e(nm(x.ke))}</small>` : ''}</span><span class="r k">${x.id.length}×</span></label>`).join('') || `<p class="kosong">${T('Tidak ada.')}</p>`}</div></div><div class="kaki"><button class="tb u" id="rpT" data-a="rpSimpan"${pil.length ? '' : ' disabled'}>${T('Rapikan {0} catatan', n(pil))}</button></div>`; };
async function pulihkan() {
  const l = (await P.kirim(AWAN, { aksi: 'daftar' })).daftar; if (!l.length) throw new Error(T('Belum ada cadangan di spreadsheet ini.'));
  const p = await tanya(T('Pilih cadangan'), '', [...l.slice(0, 6).map(x => [T('{0}, {1} transaksi', waktu(x.waktu), x.jumlah), x.id]), [T('Batal'), 0, 'p']]); if (!p) return;
  await pakaiData((await P.kirim(AWAN, { aksi: 'pulihkan', id: p })).data);
}
LAPIS.kategori = l => { const n = Object.fromEntries(D.kategori.map(k => [k.id, H.pakaiKategori(D, k.id)])); return `${kepalaL(T('Kategori'))}<div class="gulir"><div class="seg">${[['keluar', T('Keluar')], ['masuk', T('Masuk')]].map(j => `<button data-a="kJenis" data-v="${j[0]}" aria-pressed="${l.jenis === j[0]}">${j[1]}</button>`).join('')}</div><div class="kotak" style="margin-top:12px">${D.kategori.filter(k => k.jenis === l.jenis).sort((a, b) => !!a.arsip - !!b.arsip || T(a.nama).localeCompare(T(b.nama), bahasa)).map(k => `<button class="tx" data-a="kEdit" data-v="${k.id}"><span><b><i class="titik" style="background:${k.warna}"></i>${e(T(k.nama))}</b><small>${(t => k.arsip ? T('Diarsipkan, {0}', t) : t)(n[k.id] ? T('dipakai di {0} transaksi', n[k.id]) : T('belum dipakai'))}</small></span>${ikon(IKON[k.ikon] || IKON.lain)}</button>`).join('')}</div></div><div class="kaki"><button class="tb u" data-a="kEdit" data-v="">${T('Tambah kategori')}</button></div>`; };
LAPIS.katEdit = ({ k }) => { const n = k.id ? H.pakaiKategori(D, k.id) : 0; return `${kepalaL(k.id ? T('Atur kategori') : T('Kategori baru'))}<div class="gulir"><label class="f">${T('Nama')}<input data-i="kNama" value="${e(k.nama)}" maxlength="24" autocomplete="off"></label><div class="f">${T('Ikon')}</div><div class="g6" role="radiogroup" aria-label="${T('Ikon')}">${Object.keys(IKON).map((i, n) => `<button role="radio" data-a="kIkon" data-v="${i}" aria-checked="${k.ikon === i}" aria-label="${T('Ikon')} ${n + 1}">${ikon(IKON[i])}</button>`).join('')}</div>${k.id && !k.gaji ? `<p class="r" style="margin-top:20px">${n ? T('Dipakai di {0} transaksi, jadi tidak bisa langsung dihapus. Arsipkan supaya tidak muncul saat mencatat, atau gabungkan ke kategori lain.', n) : T('Belum dipakai di transaksi mana pun.')}</p>${n ? `<button class="tb" style="margin-top:10px" data-a="kLihat">${T('Lihat transaksinya')}</button><button class="tb" style="margin-top:8px" data-a="kGabung">${T('Gabungkan ke kategori lain')}</button>` : ''}<button class="tb" style="margin-top:8px" data-a="kArsip">${k.arsip ? T('Aktifkan lagi') : T('Arsipkan')}</button>${n ? '' : `<button class="tb h" style="margin-top:8px" data-a="kHapus">${T('Hapus')}</button>`}` : ''}</div><div class="kaki"><button class="tb u" data-a="kSimpan">${T('Simpan')}</button></div>`; };

/* ---------- Pembukaan pertama ---------- */
let M;
function lMulai() {
  $('#nav').hidden = true;
  $('#app').innerHTML = `<div class="isi" style="padding-bottom:20px"><div class="seg">${[['id', 'Indonesia'], ['en', 'English']].map(b => `<button data-a="mBahasa" data-v="${b[0]}" aria-pressed="${bahasa === b[0]}">${b[1]}</button>`).join('')}</div><div class="baris" style="padding-top:18px;justify-content:flex-start;gap:14px"><img src="ikon/ikon-192.png" width="72" height="72" alt=""><h1 class="besar" style="font-size:44px">Sancaya</h1></div><p class="r">${T('Catatan keuangan per bulan atau mengikuti hari gajianmu.')}</p>
<div class="f">${T('Periode catatan')}</div><div class="seg">${[[1, T('Bulan kalender')], [0, T('Ikut gajian')]].map(b => `<button data-a="mPeriode" data-v="${b[0]}" aria-pressed="${M.kalender === !!b[0]}">${b[1]}</button>`).join('')}</div>
${M.kalender ? `<p class="r k" style="margin-top:8px">${T('Dimulai {0} dan berganti sendiri tiap tanggal 1. Bisa diubah nanti di Pengaturan.', tg(KINI.slice(0, 8) + '01'))}</p>` : `<label class="f">${T('Terakhir gajian tanggal berapa?')}<input type="date" data-m="tgl" value="${M.tgl}" max="${KINI}"></label>`}
<label class="f">${T('Mata uang')}<select data-m="uang">${MATA.map(m => `<option value="${m.id}"${m.id === uang.id ? ' selected' : ''}>${e(T(m.nama))} (${m.simbol})</option>`).join('')}</select></label>
<div class="f">${T('Akun dan saldonya')}</div><p class="r k">${M.kalender ? T('Mau mencatat ulang sejak tanggal 1? Isi saldo di awal bulan. Mau mulai dari hari ini? Isi saldo sekarang. Hapus nama akun yang tidak dipakai.') : T('Mau mencatat ulang sejak gajian? Isi saldo sebelum gaji masuk. Mau mulai dari hari ini? Isi saldo sekarang. Hapus nama akun yang tidak dipakai.')}</p>
${M.akun.map((a, i) => `<div class="dua2" style="margin-top:8px"><input class="c" style="margin:0" data-m="nama${i}" value="${e(a.nama)}" maxlength="24" placeholder="${T('Nama akun')}" aria-label="${T('Nama akun {0}', i + 1)}" autocomplete="off"><input class="c kn" style="margin:0" data-m="awal${i}" value="${a.awal === '' ? '' : f(a.awal)}" inputmode="${ketikAngka()}" placeholder="${rp(0)}" aria-label="${T('Saldo akun {0}', i + 1)}" autocomplete="off"></div>`).join('')}
<button class="tau" data-a="mTambah">${T('+ Tambah akun')}</button><button class="tb u" style="margin-top:12px" data-a="mMulai">${T('Mulai')}</button>
<label class="tb p berkas" style="margin-top:8px">${T('Punya file cadangan? Buka di sini')}<input type="file" accept=".json,application/json" data-c="bukaBerkas" aria-label="${T('Buka file cadangan')}"></label><button class="tb p" data-a="mAwan">${T('Pulihkan dari spreadsheet')}</button></div>`;
}
function mulaiBaru() {
  const a = M.akun.filter(x => x.nama.trim()); if (!a.length) return kabar(T('Isi minimal satu akun.')); if (!M.kalender && (!M.tgl || M.tgl > KINI)) return kabar(T('Periksa tanggal gajiannya.'));
  const mulai = M.kalender ? KINI.slice(0, 8) + '01' : M.tgl, hr = +mulai.slice(8);
  D = { v: 1, akun: a.map((x, i) => ({ id: id() + i, nama: x.nama.trim(), awal: +x.awal || 0, warna: WARNA[x.w ?? i % WARNA.length][0], motif: x.m ?? i % 5 })), kategori: structuredClone(KATEGORI), tx: [], ulang: [], ingat: {}, set: { ...(M.kalender ? { kalender: true } : {}), tglGaji: hr, periodeAwal: mulai, sejak: KINI, urut: 'sering', uang: uang.id, berubah: 1, tercadang: 0 } };
  tulis(); navigator.storage?.persist?.(); scrollTo(0, 0); gambar(); kabar(T('Siap dipakai. Tekan tombol tambah untuk mencatat.'));
}

/* ---------- Semua tombol ---------- */
const A = {
  tab: v => { S.tab = v; S.tx = null; if (v !== 'transaksi') { bersihSaring(); S.cari = ''; } scrollTo(0, 0); gambar(); scrollTo(0, 0); }, mode: v => { S.mode = v; S.hj = null; S.bulan = null; S.hari = null; ingat('mode', v); gambar(); }, kartu: v => bukaKartu(S.buka === v ? null : v), mata: () => { D.set.sembunyi = !D.set.sembunyi; tulis(); gambar(); },
  blnMundur: () => { S.bulan = H.tambahHari(H.bulanIni(S.bulan || KINI).awal, -1); S.hari = null; gambar(); }, blnMaju: () => { S.bulan = H.bulanDepan(H.bulanIni(S.bulan || KINI).awal); S.hari = null; gambar(); }, hari: v => { S.hari = v; gambar(); masukLayar('hari', { t: v }); }, catatHari: v => catat({ tgl: v }), perMundur: () => { S.per = H.tambahHari(per().awal, -1); S.hari = null; gambar(); }, perMaju: () => { const t = H.tambahHari(per().akhir, 1); S.per = t > KINI ? null : t; S.hari = null; gambar(); },
  saring: v => { S.saring = v; gambar(); }, sAkun: () => masukLayar('pilih', { apa: 'akun' }), sKat: () => masukLayar('pilih', { apa: 'kat' }), sRentang: () => { S.rentang = (S.rentang ? S.rentang === 'semua' : !!S.cari.trim()) ? 'periode' : 'semua'; S.batas = 400; if (!S.cari.trim() && S.rentang === 'periode') S.rentang = ''; gambar(); }, sBersih: () => { bersihSaring(); gambar(); }, sLagi: () => { S.batas += 400; gambar(); },
  sPilih: async v => { const kt = S.lapis.at(-1).apa === 'kat'; if (kt) S.fk = v; else S.akun = v; S.batas = 400; S.tx = null; await keluarSemua(); gambar(); }, lihat: v => { bersihSaring(); S.akun = v; S.tab = 'transaksi'; gambar(); scrollTo(0, 0); }, tx: v => { S.tx = S.tx === v ? null : v; gambar(); }, katLap: v => { S.kat = S.kat === v ? null : v; gambar(); },
  tambah: async () => {
    const d = tanya(T('Catat dari mana?'), '', [[T('Batal'), 0, 'p']], `<label class="pilih berkas" style="background:var(--ungu);color:#fff;place-items:start"><b>${T('Foto nota')}</b>${T('Isi dan kategorinya terbaca otomatis')}<input type="file" accept="image/*" data-c="foto" aria-label="${T('Pilih foto nota')}"></label><button class="pilih" style="background:#FFB5DA;color:#3D0A28" data-a="ketik"><b>${T('Ketik sendiri')}</b>${T('Untuk jajan, parkir, dan belanja tanpa nota')}</button><button class="pilih" style="background:var(--tinta);color:#fff" data-a="pinjam"><b>${T('Pinjam uang')}</b>${T('Pinjam teman sebentar, paylater, atau cicilan')}</button>`); await d;
  },
  ketik: () => { $('#dlg').close(); catat(); }, foto: () => { const i = Object.assign(document.createElement('input'), { type: 'file', accept: 'image/*' }); i.onchange = async () => { if (i.files[0]) { await keluarSemua(); mintaFoto(i.files[0]); } }; i.click(); },
  tutup: () => history.back(), pindah: v => catat({ jenis: 'transfer', akun: v }),
  edit: v => { const x = D.tx.find(t => t.id === v); if (x.rinci?.length) masukLayar('nota', { n: { ...structuredClone(x), toko: x.cat, item: structuredClone(x.rinci), total: 0, bayar: '' } }); else catat({ ...x, jml: String(x.jml), cat: x.cat || '' }); },
  lagi: v => { const x = D.tx.find(t => t.id === v); if (x.rinci?.length) masukLayar('nota', { n: { toko: x.cat, tgl: KINI, akun: x.akun, item: structuredClone(x.rinci), total: 0, bayar: '' } }); else catat({ jenis: x.jenis, jml: String(x.jml), kat: x.kat, akun: x.akun, ke: x.ke, cat: x.cat || '' }); },
  hapus: v => { const x = D.tx.find(t => t.id === v); ubah(() => { D.tx = D.tx.filter(t => t.id !== v); if (x.jenis === 'pinjam' && x.pinjam) D.pinjam = (D.pinjam || []).filter(p => p.id !== x.pinjam); }, T('{0} dihapus', judulTx(x))); },
  // berulang
  jeda: v => { const u = D.ulang.find(x => x.id === v); ubah(() => { u.aktif = !u.aktif; if (u.aktif) { const k = H.tambahHari(KINI, -1); if (u.terakhir < k) u.terakhir = k; H.jalankanBerulang(D, KINI, id); } }, T(u.aktif ? '{0} dijeda' : '{0} aktif lagi', u.nama)); },
  henti: async v => { const u = D.ulang.find(x => x.id === v), n = H.berikutnya(u), r = await tanya(T('Hentikan {0}?', u.nama), T('Yang sudah tercatat tetap aman.'), [...(u.aktif && n ? [[T('Lewati {0} saja', tg(n)), 'lewat']] : []), [T('Hentikan seterusnya'), 'henti', 'h'], [T('Batal'), 0, 'p']]); if (r === 'lewat') ubah(() => { u.lewati = [...(u.lewati || []), n]; }, T('{0} dilewati sekali', u.nama)); if (r === 'henti') ubah(() => { D.ulang = D.ulang.filter(x => x.id !== v); }, T('{0} dihentikan', u.nama)); },
  ubahUlang: async v => { const u = D.ulang.find(x => x.id === v); let n = u.jml; const j = tanya(u.nama, T('Berlaku untuk catatan berikutnya. Yang sudah lewat tidak berubah.'), [[T('Simpan'), 1, 'u'], [T('Batal'), 0, 'p']], `<label class="f">${T('Jumlah')}<input id="uj" inputmode="${ketikAngka()}" value="${f(u.jml)}"></label>`); $('#uj').oninput = x => { n = angka(x.target); }; if (await j && n) ubah(() => { u.jml = n; }, T('{0} menjadi {1}', u.nama, rp(n))); },
  // catat
  cJenis: v => { const x = S.lapis.at(-1).x; x.jenis = v; x.semua = false; if (!D.kategori.some(k => k.id === x.kat && k.jenis === v)) { x.kat = ''; x.ragu = false; } tebakKat(x); lapis(); }, cAkun: v => { const x = S.lapis.at(-1).x; x.akun = v; if (x.ke === v) x.ke = ''; lapis(); }, cKe: v => { S.lapis.at(-1).x.ke = v; lapis(); }, cKat: v => { const x = S.lapis.at(-1).x; x.kat = v; x.katSendiri = true; x.ragu = false; lapis(); }, cSaran: v => { const x = S.lapis.at(-1).x, n = namaNama(x).find(y => y.kunci === v); x.cat = n.nama; x.kat = n.kat; x.katSendiri = false; x.tebakan = true; x.ragu = false; lapis(); }, cSemua: () => { S.lapis.at(-1).x.semua = true; lapis(); },
  cUrut: () => { D.set.urut = D.set.urut === 'abjad' ? 'sering' : 'abjad'; tulis(); lapis(); }, cPola: () => { const x = S.lapis.at(-1).x; x.pola = { '': 'bulan', bulan: 'minggu', minggu: '' }[x.pola]; lapis(); },
  cAngka: v => {
    const x = S.lapis.at(-1).x, lama = x.hit ?? x.jml, hitung = adaHitungan(lama); let t;
    if (v === '=') { if (!hitung) return; const n = hitungan(lama); if (Number.isNaN(n)) return kabar(T('Tidak bisa dibagi 0.')); if (n <= 0) return kabar(T('Hasil hitungannya harus lebih dari 0.')); t = String(n); x.selesai = true; }
    else { t = tekanHitung(x.selesai && /^[\d.]/.test(v) ? '' : lama, v); x.selesai = false; }
    const n = hitungan(t); if (n > 99999999999) return kabar(T('Angkanya terlalu besar.'));
    x.hit = t; x.jml = adaHitungan(t) ? String(Number.isNaN(n) ? 0 : n) : t;
    const a = teksJml(x), j = $('#jml'); j.innerHTML = isiJml(x); j.className = kelasJml(a, adaHitungan(t)); j.setAttribute('aria-label', T('Jumlah {0}, ketuk untuk mengubah', a));
  }, cBuka: () => bukaPad(), cTgl: async () => { const x = S.lapis.at(-1).x, k = H.tambahHari(KINI, -1), j = tanya(T('Tanggal'), '', [[T('Hari ini'), KINI, x.tgl === KINI ? 'g' : ''], [T('Kemarin, {0}', tg(k)), k, x.tgl === k ? 'g' : ''], [T('Batal'), 0, 'p']], `<label class="f" style="margin-top:0">${T('Pilih tanggal')}<input type="date" id="td" value="${x.tgl}" max="${KINI}"></label>`); $('#td').onchange = v => { const t = v.target.value; if (!t || t > KINI) return kabar(T('Tanggalnya belum terjadi. Pakai hari ini atau sebelumnya.')); x.tgl = t; $('#dlg').close(); lapis(); }; const t = await j; if (t) { x.tgl = t; lapis(); } }, cSimpan: () => simpanCatat(S.lapis.at(-1).x),
  // nota
  fUlang: () => { S.lapis.at(-1).tutup = []; siapKanvas(); }, fBaca: () => bacaNota(S.lapis.at(-1)), nAkun: v => { S.lapis.at(-1).n.akun = v; lapis(); }, nBuka: v => { const l = S.lapis.at(-1); l.buka = l.buka === +v ? null : +v; lapis(); }, nHapus: () => { const l = S.lapis.at(-1); l.n.item.splice(l.buka, 1); l.buka = null; lapis(); },
  nTambah: () => { const l = S.lapis.at(-1); l.n.item.push({ nama: T('Barang baru'), qty: 1, jml: uang.des ? 1 : 1000, kat: 'lain' }); l.buka = l.n.item.length - 1; lapis(); $('[data-i=nNama]')?.select(); }, nSelisih: () => { const n = S.lapis.at(-1).n; n.item.push({ nama: T('Selisih nota'), qty: 1, jml: H.sen(n.total - H.jumlahNota(n)), kat: 'lain' }); lapis(); }, nSimpan: () => simpanNota(S.lapis.at(-1).n),
  // akun
  akunBaru, desain: v => masukLayar('desain', { a: structuredClone(akun(v)), foto: GB[v] || null }), dWarna: v => { const l = S.lapis.at(-1); l.a.warna = v; l.foto = null; lapis(); }, dMotif: v => { const l = S.lapis.at(-1); l.a.motif = +v; l.foto = null; lapis(); },
  dGambar: () => aturGambar(S.lapis.at(-1).foto), dLepas: () => { S.lapis.at(-1).foto = null; lapis(); },
  pUkur: v => { const l = S.lapis.at(-1); l.z = Math.min(4, Math.max(.5, l.z * 2 ** (v * .15))); $('[data-i=pZ]').value = Math.log2(l.z); l.lukis(); },
  pMode: v => { const l = S.lapis.at(-1); if (v === 'hapus' && l.mode !== 'hapus') { bakar(l); l.dulu = []; } l.mode = v; lapis(); }, pUlang: () => { const l = S.lapis.at(-1); Object.assign(l, { b: l.asli, z: 1, x: .5, y: .5, samar: 0, mode: 'geser', dulu: [] }); lapis(); }, pUrung: () => { const l = S.lapis.at(-1); if (l.dulu?.length) l.b = l.dulu.pop(); l.lukis(); $('#pu').disabled = !l.dulu?.length; },
  pPakai: async () => { S.lapis.at(-1).lukis(); const g = $('#kp').toDataURL('image/jpeg', .88); await kembali(); S.lapis.at(-1).foto = g; lapis(); },
  dSimpan: async () => { const { a, foto } = S.lapis.at(-1); a.nama = a.nama.trim(); if (!a.nama) return kabar(T('Isi nama akunnya.')); const baru = !a.id; if (baru) { a.id = id(); a.awal = +a.awal || 0; } if ((GB[a.id] || null) !== foto) { await P.simpanGambar(a.id, foto).catch(() => kabar(T('Gambar tidak tersimpan, memori HP mungkin penuh.'))); if (foto) GB[a.id] = foto; else delete GB[a.id]; } await keluarSemua(); S.buka = a.id; ubah(() => { if (baru) D.akun.push(a); else D.akun[D.akun.findIndex(x => x.id === a.id)] = a; }); },
  dPeran: v => { S.lapis.at(-1).a.peran = v; lapis(); }, dNaik: () => geser(-1), dTurun: () => geser(1),
  dKoreksi: async () => { const a = akun(S.lapis.at(-1).a.id), s = H.saldo(D, a); let n = s; const j = tanya(T('Saldo sebenarnya berapa?'), T('Di aplikasi tercatat {0}. Selisihnya dicatat sebagai koreksi, bukan pengeluaran.', rp(s)), [[T('Samakan'), 1, 'u'], [T('Batal'), 0, 'p']], `<label class="f">${T('Saldo {0}', e(a.nama))}<input id="kj" inputmode="${ketikAngka()}" value="${f(s)}"></label>`); $('#kj').oninput = x => { n = angka(x.target); }; if (!await j || n === s) return; const kurang = H.sen(s - n), kl = D.kategori.find(k => k.id === 'lupa' && !k.arsip); let lupa = false;
    if (kurang > 0 && kl) { const r = await tanya(T('Uangnya kurang {0}', rp(kurang)), T('Kalau karena ada belanja yang lupa dicatat, catat sebagai pengeluaran supaya laporanmu lengkap.'), [[T('Lupa dicatat'), 'lupa', 'g'], [T('Koreksi saja'), 'koreksi'], [T('Batal'), 0, 'p']]); if (!r) return; lupa = r === 'lupa'; }
    await keluarSemua(); ubah(() => { D.tx.push({ id: id(), tgl: KINI, akun: a.id, ...(lupa ? { jenis: 'keluar', jml: kurang, kat: 'lupa', cat: T('Lupa dicatat') } : { jenis: 'koreksi', jml: H.sen(n - s) }) }); }, T('Saldo {0} menjadi {1}', a.nama, rp(n))); },
  dHapus: async () => { const a = akun(S.lapis.at(-1).a.id), dipakai = D.tx.some(x => x.akun === a.id || x.ke === a.id), s = H.saldo(D, a); if (D.ulang.some(u => u.aktif && (u.akun === a.id || u.ke === a.id))) return tanya(T('Masih dipakai transaksi berulang'), T('Hentikan atau jeda dulu transaksi berulang yang memakai akun ini.'), [[T('Mengerti'), 0, 'g']]); if (!await tanya(T('Hapus {0}?', a.nama), (s ? T('Saldo {0} tidak lagi dihitung di total. ', rp(s)) : '') + T(dipakai ? T('Riwayat transaksinya tetap ada, dan akun bisa dikembalikan lewat Pengaturan.') : T('Akun ini belum punya transaksi.')), [[T('Hapus'), 1, 'h'], [T('Batal'), 0]])) return; await keluarSemua(); S.buka = null; ubah(() => { if (dipakai) akun(a.id).arsip = true; else D.akun = D.akun.filter(x => x.id !== a.id); }, T('{0} dihapus', a.nama)); },
  // pengaturan
  bahasa: async () => { const b = await tanya(T('Bahasa'), '', [['Indonesia', 'id', bahasa === 'id' ? 'g' : ''], ['English', 'en', bahasa === 'en' ? 'g' : ''], [T('Batal'), 0, 'p']]); if (b) { pakaiBahasa(b); gambar(); lapis(); } }, mBahasa: v => { const k = AKUN_AWAL.map(a => M.akun.filter(x => x.nama === T(a[0]))); pakaiBahasa(v); k.forEach((l, i) => l.forEach(x => { x.nama = T(AKUN_AWAL[i][0]); })); lMulai(); }, mPeriode: v => { M.kalender = !!+v; lMulai(); },
  uang: () => masukLayar('uang'), uPilih: async v => {
    const m = MATA.find(x => x.id === v); if (v === uang.id) return history.back();
    if ((D.tx.length || D.akun.some(a => a.awal)) && !await tanya(T('Ganti ke {0}?', T(m.nama)), T('Angka yang sudah tercatat tidak dikonversi, hanya simbolnya yang berganti. Saldo {0} akan tertulis {1}.', rp(H.saldoTotal(D)), m.simbol + H.saldoTotal(D).toLocaleString(m.cara)), [[T('Ganti'), 1, 'g'], [T('Batal'), 0, 'p']])) return;
    await kembali(); ubah(() => { D.set.uang = v; }, T('Mata uang menjadi {0}', T(m.nama))); lapis();
  },
  gerak: () => { D.set.tenang = !D.set.tenang; ingat('tenang', D.set.tenang ? 1 : ''); tulis(); gambar(); lapis(); },
  // rapikan
  rpBagian: v => { S.lapis.at(-1).bagian = !!+v; lapis(); }, rpSimpan: async () => { const l = S.lapis.at(-1), r = l.r.filter(x => !l.lepas.has(x.i)), n = r.reduce((s, x) => s + x.id.length, 0); await keluarSemua(); ubah(() => H.rapikan(D, l.d, r), T('{0} catatan dirapikan', n)); },
  // jejak
  jHari: v => { S.hj = S.hj === +v ? null : +v; gambar(); sanca.lirik(+v); }, sapa: () => sanca.salam(),
  periodeBaru: () => TB.berperan() ? TB.mulaiGajian(S.pesta.x) : jejakBaru(),
  atur: () => masukLayar('atur'), awan: () => masukLayar('awan'), awanUbah: () => { const l = S.lapis.at(-1); l.ubah = true; l.url = AWAN.url; l.token = ''; lapis(); }, cadangkan: (v, b) => sibuk(b, T('Mencadangkan...'), cadangkan), pulihkan: (v, b) => sibuk(b, T('Memuat...'), pulihkan),
  sambung: (v, b) => sibuk(b, T('Menyambungkan...'), async () => { const l = S.lapis.at(-1), a = { url: (l.url || '').trim(), token: (l.token || '').trim() }; if (!P.urlSah(a.url)) throw new Error(T('Alamatnya harus seperti https://script.google.com/macros/s/.../exec')); const r = await P.kirim(a, { aksi: 'cek' }); AWAN = { ...a, buku: r.buku, gemini: r.gemini }; await P.simpan('awan', AWAN); if (!D) { await pulihkan(); return; } l.ubah = false; lapis(); kabar(T('Tersambung ke {0}', r.buku)); }),
  tglGaji: async () => {
    const kl = D.set.kalender, st = H.awalPeriode(D), awal = st.at(-1) || KINI, kunci = H.awalDariGaji(D); let t = awal, n = kl ? +awal.slice(8) : D.set.tglGaji;
    const coba = () => { const c = { ...D, set: structuredClone(D.set) }; delete c.set.kalender; c.set.tglGaji = n; return H.ubahAwal(c, t, KINI) ? c : null; };
    const lihat = () => { const c = coba(), p = c && H.periode(c, KINI, KINI); $('#tp').textContent = p ? T('Periode ini: {0} sampai sekitar {1}', tg(p.awal), tg(p.akhir)) : t > KINI || !t ? T('Tanggalnya belum terjadi. Pakai hari ini atau sebelumnya.') : T('Tanggalnya harus sesudah {0}, awal periode sebelumnya.', tg(st.at(-2))); $('#dlg [data-i="0"]').disabled = !p; };
    const j = tanya(T('Periode catatan'), kl ? T('Sekarang berganti tiap tanggal 1. Isi dua tanggal ini kalau mau mengikuti gajian.') : '', [[kl ? T('Ikuti gajian') : T('Simpan'), 'gaji', 'u'], ...(kl ? [] : [[T('Ganti ke bulan kalender'), 'bulan']]), [T('Batal'), 0, 'p']], `${kunci ? `<p class="r">${T('Periode ini dimulai {0} oleh gaji yang kamu catat. Untuk mengubahnya, edit tanggal transaksi gaji itu.', tg(awal))}</p>` : `<label class="f">${T('Periode ini dimulai tanggal')}<input id="ta" type="date" value="${awal}" max="${KINI}"></label>`}<label class="f">${T('Biasanya gajian tanggal')}<input id="tj" type="number" inputmode="numeric" min="1" max="31" value="${n}"></label><p class="r" id="tp" role="status" style="margin-top:12px;font-weight:700"></p>`);
    $('#tj').oninput = x => { n = Math.min(31, Math.max(1, +x.target.value || 1)); lihat(); }; if (!kunci) $('#ta').onchange = x => { t = x.target.value; if (t) { n = +t.slice(8); $('#tj').value = n; } lihat(); }; lihat();
    const r = await j; if (!r) return;
    if (r === 'bulan') { if (!await tanya(T('Ganti ke bulan kalender?'), T('Periode berganti sendiri tiap tanggal 1. Catatan dan saldo tidak berubah.'), [[T('Ya, ganti'), 1, 'u'], [T('Batal'), 0, 'p']])) return; ubah(() => H.pakaiKalender(D, KINI), T('Periode mengikuti bulan kalender')); }
    else { const c = coba(); if (!c || (t === awal && !kl && n === D.set.tglGaji)) return; ubah(() => { D.set = c.set; }, T('Periode catatan diperbarui')); }
    S.per = null; S.hj = null; lapis();
  },
  berkas: async () => { const r = tanya(T('Cadangan berupa file'), T('File ini berisi semua catatan keuanganmu. Simpan di tempat yang aman.'), [[T('Simpan file cadangan'), 'simpan', 'u'], [T('Batal'), 0, 'p']], `<label class="tb l berkas">${T('Buka file cadangan')}<input type="file" accept=".json,application/json" data-c="bukaBerkas" aria-label="${T('Buka file cadangan')}"></label>`); if (await r === 'simpan') { const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(new Blob([JSON.stringify(D)], { type: 'application/json' })), download: `sancaya-${KINI}.json` }); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 30000); } },
  arsip: async () => { const l = D.akun.filter(a => a.arsip); if (!l.length) return kabar(T('Tidak ada akun yang dihapus.')); const r = await tanya(T('Kembalikan akun'), '', [...l.map(a => [a.nama, a.id]), [T('Batal'), 0, 'p']]); if (r) { await keluarSemua(); ubah(() => { delete akun(r).arsip; }, T('{0} dikembalikan', akun(r).nama)); } },
  kategori: () => masukLayar('kategori', { jenis: 'keluar' }), kJenis: v => { S.lapis.at(-1).jenis = v; lapis(); }, kEdit: v => masukLayar('katEdit', { k: v ? { ...structuredClone(kat(v)), nama: nk(v) } : { id: '', nama: '', ikon: 'lain', warna: '#A79FBA', jenis: S.lapis.at(-1).jenis } }), kIkon: v => { S.lapis.at(-1).k.ikon = v; lapis(); },
  kSimpan: async () => { const k = S.lapis.at(-1).k; k.nama = k.nama.trim(); if (!k.nama) return kabar(T('Isi nama kategorinya.')); if (k.id && k.nama === nk(k.id)) k.nama = kat(k.id).nama; if (D.kategori.some(x => x.id !== k.id && x.jenis === k.jenis && [x.nama, T(x.nama)].some(n => n.toLowerCase() === k.nama.toLowerCase()))) return kabar(T('Nama itu sudah dipakai.')); const baru = !k.id; if (baru) { k.id = id(); const pal = KATEGORI.map(x => x.warna); k.warna = pal[D.kategori.length % 13]; } await kembali(); ubah(() => { if (baru) D.kategori.push(k); else D.kategori[D.kategori.findIndex(x => x.id === k.id)] = k; }); lapis(); },
  kArsip: async () => { const k = kat(S.lapis.at(-1).k.id); await kembali(); ubah(() => { k.arsip = !k.arsip; }); lapis(); }, kHapus: async () => { const k = S.lapis.at(-1).k; await kembali(); ubah(() => { D.kategori = D.kategori.filter(x => x.id !== k.id); }, T('{0} dihapus', T(k.nama))); lapis(); },
  kLihat: async () => { const k = S.lapis.at(-1).k; await keluarSemua(); bersihSaring(); S.cari = ''; S.fk = k.id; S.rentang = 'semua'; S.tab = 'transaksi'; gambar(); scrollTo(0, 0); },
  kGabung: async () => { const k = S.lapis.at(-1).k, r = await tanya(T('Gabungkan {0} ke', T(k.nama)), T('Semua transaksinya pindah, lalu kategori ini dihapus.'), [...H.urutKategori(D, k.jenis, 'abjad', KINI, T, bahasa).filter(x => x.id !== k.id).map(x => [T(x.nama), x.id]), [T('Batal'), 0, 'p']]); if (!r) return; await kembali(); ubah(() => { const g = x => { if (x.kat === k.id) x.kat = r; }; D.tx.forEach(x => { g(x); x.rinci?.forEach(g); }); D.ulang.forEach(g); Object.keys(D.ingat).forEach(b => { if (D.ingat[b] === k.id) D.ingat[b] = r; }); D.kategori = D.kategori.filter(x => x.id !== k.id); }, T('{0} digabung ke {1}', T(k.nama), nk(r))); lapis(); },
  mTambah: () => { M.akun.push({ nama: '', awal: '' }); lMulai(); }, mMulai: mulaiBaru, mAwan: () => masukLayar('awan', { ubah: true })
};
function geser(n) { const i = S.lapis.at(-1).a.id, l = hidup(), a = l.findIndex(x => x.id === i), b = l[a + n]; if (!b) return kabar(n < 0 ? T('Sudah paling atas.') : T('Sudah paling bawah.')); ubah(() => { const p = D.akun.findIndex(x => x.id === i), q = D.akun.indexOf(b); [D.akun[p], D.akun[q]] = [D.akun[q], D.akun[p]]; }); kabar(n < 0 ? T('Digeser ke atas') : T('Digeser ke bawah')); }
function angka(i) { const { n, teks } = susun(i.value); i.value = teks; return n; }
const ketikAngka = () => uang.des ? 'decimal' : 'numeric';
async function mintaFoto(b) { if (!AWAN) { if (await tanya(T('Sambungkan spreadsheet dulu'), T('Foto nota dibaca lewat spreadsheet pribadimu. Cukup disambungkan sekali.'), [[T('Sambungkan'), 1, 'g'], [T('Nanti'), 0, 'p']])) masukLayar('awan'); return; } pilihFoto(b); }

const TB = pasangTabung({ get D() { return D; }, get KINI() { return KINI; }, S, A, LAPIS, id, e, tg, akun, ikon, I, masukLayar, lapis, kembali, keluarSemua, ubah, tanya, kabar, kepalaL, ketikAngka, gambar, hidup, catat, jejakBaru });

document.addEventListener('click', v => { const b = v.target.closest('[data-a]'); if (b && !b.disabled) A[b.dataset.a](b.dataset.v, b); });
// Mengetik: nilai langsung disimpan tanpa menggambar ulang supaya kursor tidak lompat
document.addEventListener('input', v => {
  const t = v.target, l = S.lapis.at(-1), i = t.dataset.i, m = t.dataset.m;
  if (m) { if (m === 'uang') { M.uang = t.value; pakaiUang(M.uang); lMulai(); } else if (m === 'tgl') M.tgl = t.value; else if (m.startsWith('nama')) M.akun[m.slice(4)].nama = t.value; else { const n = angka(t); M.akun[m.slice(4)].awal = t.value ? n : ''; } }
  if (i === 'cari') { S.cari = t.value; const p = t.selectionStart; gambar(); const c = $('#cari'); c.focus(); c.setSelectionRange(p, p); }
  if (i === 'pZ') { l.z = 2 ** +t.value; l.lukis(); } if (i === 'pS') { l.samar = +t.value; l.lukis(); } if (i === 'pL') l.lebar = +t.value;
  if (i && l) TB.masukan(t, l);
  if (i === 'cat') { l.x.cat = t.value; if (l.x.jenis !== 'transfer') { const k = l.x.kat; tebakKat(l.x); $('#saran').innerHTML = saran(l.x); $('#ragu').hidden = !l.x.ragu; if (k !== l.x.kat) $('#gk').innerHTML = gridKat(l.x); } } if (i === 'nToko') l.n.toko = t.value; if (i === 'nNama') l.n.item[l.buka].nama = t.value;
  if (i === 'dNama') { l.a.nama = t.value; $('#cn').textContent = t.value || T('Nama akun'); } if (i === 'dAwal') l.a.awal = angka(t); if (i === 'kNama') l.k.nama = t.value; if (i === 'wUrl') l.url = t.value; if (i === 'wToken') l.token = t.value;
});
document.addEventListener('change', async v => {
  const t = v.target, l = S.lapis.at(-1), c = t.dataset.c, b = t.files?.[0];
  if (c && l) TB.berubah(t, l);
  if (c === 'rpPilih') { l.lepas[t.checked ? 'delete' : 'add'](+t.dataset.v); lapis(); }
  if (c === 'tgl') l.x.tgl = t.value; if (c === 'mulai') l.x.mulai = t.checked;
  if (c === 'nTgl') { l.n.tgl = t.value && t.value <= KINI ? t.value : KINI; l.n.tglRagu = false; lapis(); } if (c === 'nJml') { l.n.item[l.buka].jml = susun(t.value).n; lapis(); } if (c === 'nKat') { l.n.item[l.buka].kat = t.value; lapis(); }
  if (c === 'foto' && b) { $('#dlg').close(); mintaFoto(b); }
  if (c === 'dFoto' && b) { t.value = ''; aturGambar(b); }
  if (c === 'bukaBerkas' && b) { $('#dlg').close(); try { const d = JSON.parse(await b.text()); await (d?.jenis === 'riwayat' ? pakaiRiwayat(d) : d?.jenis === 'rapikan' ? pakaiRapikan(d) : pakaiData(d)); } catch (x) { tanya(T('File tidak bisa dibuka'), x instanceof SyntaxError ? T('Ini bukan file cadangan Sancaya. Data di HP tidak diubah.') : x.message, [[T('Tutup'), 0, 'g']]); } }
});
const ketik = t => t.matches?.('.layar input:not([type=date]):not([type=file]):not([type=checkbox]):not([type=range])');
// Menekan saran nama tidak menutup papan ketik sebelum pilihannya terbaca
document.addEventListener('mousedown', v => { if (v.target.closest?.('#saran')) v.preventDefault(); });
document.addEventListener('focusin', v => { if (ketik(v.target)) $('.layar')?.classList.add('ngetik'); });
document.addEventListener('focusout', v => { if (ketik(v.target)) setTimeout(() => { if (!ketik(document.activeElement)) $('.layar')?.classList.remove('ngetik'); }, 120); });
document.addEventListener('keydown', v => { if (v.key === 'Enter' && v.target.matches('input')) v.target.blur(); });

/* ---------- Mulai ---------- */
function mulaiHari() {
  KINI = H.hariIni(); if (!D) return;
  if (H.isiBulan(D, KINI)) { S.per = null; D.set.berubah = (D.set.berubah || 0) + 1; }
  const b = H.jalankanBerulang(D, KINI, id); if (b.length) { D.set.berubah = (D.set.berubah || 0) + b.length; } tulis(); gambar();
  if (b.length) kabar(b.length === 1 ? T('{0} dicatat otomatis, {1}', b[0].cat, rp(b[0].jml)) : T('{0} transaksi berulang dicatat otomatis', b.length));
  else if (AWAN && belumCadang() >= 20) kabar(T('{0} perubahan belum dicadangkan', belumCadang()), T('Cadangkan'), () => masukLayar('awan'));
}
let lebarDulu = innerWidth; addEventListener('resize', () => { if (innerWidth !== lebarDulu) { lebarDulu = innerWidth; if (D && S.tab === 'akun' && !S.lapis.length) gambar(); } });
document.addEventListener('visibilitychange', () => { if (!document.hidden && D && H.hariIni() !== KINI && !S.lapis.length) mulaiHari(); });
// Dua jendela terbuka bersamaan bisa saling menimpa, jadi jendela lama dibekukan
const saluran = 'BroadcastChannel' in window ? new BroadcastChannel('sancaya') : null;
if (saluran) { saluran.postMessage('buka'); saluran.onmessage = () => { document.body.innerHTML = `<div class="kosong" style="padding-top:30vh"><h2>${T('Sancaya dibuka di jendela lain')}</h2><p>${T('Tutup jendela ini, atau muat ulang untuk memakainya di sini.')}</p><button class="tb u" style="margin-top:16px" id="mu">${T('Muat ulang')}</button></div>`; $('#mu').onclick = () => location.reload(); }; }
// Layar pembuka: Sanca menari sebentar, ketuk untuk melewati
function pembuka() {
  const b = $('#buka'); const tutup = () => { if (!bukaan) return; bukaan = false; b.classList.add('pergi'); setTimeout(() => { i?.henti(); b.remove(); }, 350); if (D && $('#jejak') && !S.lapis.length) sanca.mulai(); };
  let i;
  if (ingat('tenang') || matchMedia('(prefers-reduced-motion: reduce)').matches) return tutup();
  i = new Logo($('div', b), uang.koin); b.onclick = tutup; setTimeout(tutup, 2500);
}
(async () => {
  bahasaAwal(); pembuka(); history.replaceState({ n: 0, d: 0 }, '');
  try { [D, AWAN, GB] = await Promise.all([P.muat('data'), P.muat('awan'), P.muatGambar()]); }
  catch { $('#app').innerHTML = `<div class="kosong"><h2>${T('Memori HP tidak bisa dibuka')}</h2><p>${T('Jangan pakai mode penyamaran, lalu muat ulang aplikasi ini.')}</p></div>`; return; }
  if (!D) { M = { kalender: true, tgl: '', akun: AKUN_AWAL.map(([nama, w, m]) => ({ nama: T(nama), awal: '', w, m })) }; lMulai(); } else mulaiHari();
  if ('serviceWorker' in navigator) {
    const r = await navigator.serviceWorker.register('sw.js').catch(() => null); if (!r) return;
    const siap = w => w && w.addEventListener('statechange', () => { if (w.state === 'installed' && navigator.serviceWorker.controller) tawar(w); }), tawar = w => kabar(T('Versi baru siap'), T('Perbarui'), () => { w.postMessage('perbarui'); navigator.serviceWorker.addEventListener('controllerchange', () => location.reload(), { once: true }); });
    if (r.waiting && navigator.serviceWorker.controller) tawar(r.waiting); siap(r.installing); r.addEventListener('updatefound', () => siap(r.installing));
  }
})();
