// Sancaya. Hak cipta (c) 2026 VRATA. Dilarang menyalin, mengubah, menyebarkan, atau menjual tanpa izin tertulis. Lihat LICENSE.
// Sancaya v1.2.0 - layar menabung: peran akun, patokan, bagi gaji, ganti kulit, cadangan, pinjaman, dan naga
// Memakai `X` dari app.js: data (X.D), hari ini (X.KINI), dan alat bersama seperti lapis() dan ubah().
import * as H from './hitung.js';
import { T, nm, bahasa } from './bahasa.js';
import { uang, f, rp, susun } from './uang.js';
import { SANCA, SANCA_SEDIH, KULIT, TARIK, MUKA, BEKAL, KANTONG, sarang, BATU, svg } from './gambar.js';

export function pasangTabung(X) {
  const { S, A, LAPIS, id, e, tg, akun, ikon, I, masukLayar, lapis, kembali, keluarSemua, ubah, tanya, kabar, kepalaL, ketikAngka, gambar } = X;
  const atas = () => S.lapis.at(-1), benda = (i, z = 50) => svg(i, '0 0 80 80', z), gb = { bekal: () => BEKAL, cadangan: () => KANTONG, sarang: () => sarang(uang.koin) };
  const nama = { bekal: () => T('Bekal'), cadangan: () => T('Cadangan'), sarang: () => T('Sarang') };
  const ada = k => H.akunPeran(X.D, k), berperan = () => X.D.akun.some(a => !a.arsip && a.peran), sensor = n => X.D.set.sembunyi ? '••••••' : f(n);
  const per = () => H.periode(X.D, X.KINI, X.KINI);
  // Langkah tombol tambah dan geseran: 1, 2, atau 5 kali puluhan
  const langkah = n => { const k = 10 ** Math.floor(Math.log10(Math.max(1, n / 100))); return [1, 2, 5, 10].map(x => x * k).find(x => x >= n / 100) || 1; };
  const terkaya = k => [...ada(k)].sort((a, b) => H.saldo(X.D, b) - H.saldo(X.D, a))[0];
  const bekalUtama = () => ada('bekal').find(a => a.id === X.D.set.akunAkhir) || ada('bekal')[0];
  const cip = (aksi, v, teks, on) => `<button class="cip" data-a="${aksi}" data-v="${e(v)}" aria-pressed="${!!on}">${e(teks)}</button>`;
  const cipAkun = (aksi, l, pilih) => l.length > 1 ? `<div class="lipat">${l.map(a => cip(aksi, a.id, a.nama, a.id === pilih)).join('')}</div>` : '';
  const pinjamNama = x => x.jenis === 'diri' ? T('Ganti kantong cadangan') : x.nama;
  async function tanyaAkun(judul, teks, l) { return tanya(judul, teks, [...l.map(a => [T('{0}, saldo {1}', a.nama, rp(H.saldo(X.D, a))), a.id]), [T('Batal'), 0, 'p']]); }
  async function tanyaAngka(judul, teks, isi) {
    let n = isi; const j = tanya(judul, teks, [[T('Simpan'), 1, 'u'], [T('Batal'), 0, 'p']], `<label class="f">${T('Jumlah')}<input id="tn" inputmode="${ketikAngka()}" value="${isi ? f(isi) : ''}" placeholder="0"></label>`);
    const i = document.getElementById('tn'); i.oninput = () => { const r = susun(i.value); i.value = r.teks; n = r.n; }; return await j ? n || 0 : null;
  }

  /* ---------- Bagian layar Jejak ---------- */
  const ajakan = () => berperan() ? '' : `<div class="sela putih" style="margin:0 0 14px"><b>${T('Tentukan peran akunmu')}</b><p>${T('Pilih akun untuk belanja, tagihan, dan tabungan. Sanca tumbuh dari tabunganmu, bukan dari belanja.')}</p><button data-a="peran">${T('Atur peran akun')}</button></div>`;
  function tengah(j) {
    const D = X.D, h = j.hari[j.n - 1], aman = H.sen(h.patokan - h.belanja), t = X.KINI, o = [], pinjam = H.belumLunas(D);
    const pesan = j.bekal <= 0 ? T('Tidak ada bekal tersisa.') : h.jenis === 'lebih' ? T('Hari ini lewat {0} dari patokan {1}.', rp(h.lebih), rp(h.patokan)) : h.jenis === 'perak' ? T('Kejadian tak terduga hari ini sudah diatur.') : T('Hari ini aman memakai {0} lagi.', D.set.sembunyi ? '••••' : rp(Math.max(0, aman)));
    o.push(`<button class="aman" data-a="patokan"><b>${pesan}</b><span>${j.emas ? T('Patokan {0} per hari. {1} sisik emas dari hari hemat.', D.set.sembunyi ? '••••' : rp(h.patokan), j.emas) : T('Patokan {0} per hari.', D.set.sembunyi ? '••••' : rp(h.patokan))}</span></button>`);
    if (j.bekal <= 0 && ada('cadangan').length && H.saldoPeran(D, 'cadangan') > 0) o.push(`<div class="sela kuning"><b>${T('Bekalmu habis')}</b><p>${T(D.set.kalender ? 'Kantong cadangan bisa membantu sampai bulan baru.' : 'Kantong cadangan bisa membantu sampai gajian.')}</p><button data-a="cadangan">${T('Buka kantong cadangan')}</button></div>`);
    else if (h.jenis === 'lebih' && !D.duga?.[t]) o.push(`<div class="sela kuning"><b>${T('Ada kejadian tak terduga?')}</b><p>${T('Misalnya ban bocor. Kelebihannya bisa diatur supaya jejakmu tetap aman.')}</p><div class="dua2"><button data-a="duga" data-v="${t}">${T('Ya, atur')}</button><button class="s" data-a="biasa" data-v="${t}">${T('Belanja biasa')}</button></div></div>`);
    if (D.set.bagiTunda && !S.pesta && D.tx.some(x => x.id === D.set.bagiTunda)) o.push(`<div class="sela putih"><b>${T('Gajimu belum dibagi')}</b><p>${T('Simpan sisa bulan lalu, lalu bagi gaji ke cadangan dan sarang.')}</p><button data-a="lanjutBagi">${T('Lanjutkan')}</button></div>`);
    if (berperan()) o.push(`<div class="tigakotak">${H.PERAN.map(k => `<button data-a="${{ bekal: 'patokan', cadangan: 'cadangan', sarang: 'naga' }[k]}">${benda(gb[k](), 46)}<span>${nama[k]()}</span><b>${ada(k).length ? sensor(H.saldoPeran(D, k)) : T('Belum ada')}</b></button>`).join('')}</div>`);
    if (pinjam.length) {
      const x = pinjam[0], n = H.selisih(t, x.tempo), c = H.cadangan(D, t), kurang = x.jenis === 'cicilan' && ada('cadangan').length ? H.sen(x.jml - c.isi) : 0, ingat = n <= 0 || (x.ingat?.hari || []).some(z => z >= n);
      o.push(`<button class="barisbatu${ingat && x.jenis !== 'diri' ? ' ingat' : ''}" data-a="batu">${svg(BATU, '0 0 116 98', 50, 42)}<span><b>${T('Belum lunas {0}', rp(H.sen(pinjam.reduce((s, y) => s + y.sisa, 0))))}</b>${e(pinjamNama(x))}, ${jatuh(n)}${kurang > 0 && ingat ? '. ' + T('Kantong cadangan kurang {0}', rp(kurang)) : ''}</span>${ikon(I.kanan)}</button>`);
    }
    const g = nagaKini(); // telur selalu terlihat, naga yang sudah menetas ada di Laporan
    if (g && berperan()) { const n = H.selisih(t, `${g.tahun}-12-31`), siap = g.siap || g.telat; o.push(`<button class="telurkartu${siap ? '' : ' belum'}" data-a="naga" data-v="${g.tahun}"><b>${g.siap ? T('Telur naga {0} siap menetas', g.tahun) : g.telat ? T('Telur naga {0} menunggu gaji Desember', g.tahun) : n === 1 ? T('Telur naga {0} menetas besok', g.tahun) : T('Telur naga {0}', g.tahun)}</b><span>${g.siap ? T('{0} ruas dari tabunganmu setahun ini.', g.ruas.length) : g.telat ? T('Naga menetas setelah gajimu dicatat.') : T('{0} dari 12 ruas sudah tumbuh. Ketuk untuk melihat.', g.ruas.length)}</span></button>`); }
    return o.join('');
  }
  const nagaKini = () => { const l = H.daftarNaga(X.D, X.KINI).filter(x => !(X.D.set.naga || []).includes(x.tahun)); return l.filter(x => x.ruas.length).pop() || l[0]; };
  const jatuh = n => n < 0 ? T('lewat {0} hari', -n) : n === 0 ? T('jatuh tempo hari ini') : n === 1 ? T('jatuh tempo besok') : T('jatuh tempo {0} hari lagi', n);
  // Status satu hari di struk, dengan tombol untuk menandai kejadian tak terduga
  function status(j, i) {
    const h = j.hari[i]; if (!h || i >= j.n || h.jenis === 'kosong') return '';
    const cara = { rata: T('kelebihan dibagi rata'), besok: T('memakai jatah besok'), cadangan: T('dibantu cadangan') }[X.D.duga?.[h.tgl]];
    const s = h.jenis === 'emas' ? [i === j.n - 1 ? T('Sejauh ini hemat') : T('Dapat sisik emas'), T('Patokan {0}', rp(h.patokan))] : h.jenis === 'perak' ? [T('Sisik perak'), T('Tak terduga, {0}', cara)] : [T('Lewat {0} dari patokan', rp(h.lebih)), T('Patokan {0}', rp(h.patokan))];
    return `<div class="status ${h.jenis}"><i></i><span><b>${s[0]}</b>${s[1]}</span>${h.lebih || h.jenis === 'perak' ? `<button class="cip" data-a="duga" data-v="${h.tgl}">${h.jenis === 'perak' ? T('Ubah') : T('Tak terduga')}</button>` : ''}</div>`;
  }
  // Kejadian tak terduga
  function setDuga(t, v) { const D = X.D; D.duga ||= {}; D.tx.forEach(x => { if (x.duga && x.tgl === t) delete x.duga; }); if (v) D.duga[t] = v; else delete D.duga[t]; }
  A.biasa = v => ubah(() => setDuga(v, 'biasa'), T('Dicatat sebagai belanja biasa'));
  A.duga = async v => {
    const D = X.D, j = H.jejak(D, X.KINI), i = H.selisih(j.p.awal, v), h = j.hari[i], n = j.N - 1 - i, kini = D.duga?.[v], c = ada('cadangan').length ? H.cadangan(D, X.KINI) : null; if (!h) return;
    const lebih = h.lebih || H.sen(Math.max(0, h.belanja - h.patokan)), sering = j.perak - (kini && kini !== 'biasa' ? 1 : 0) >= 3;
    const r = await tanya(T('Kejadian tak terduga'), (lebih ? T('Lewat {0} dari patokan. Mau diatur bagaimana?', rp(lebih)) : T('Mau diatur bagaimana?')) + (sering ? ' ' + T('Sudah lebih dari 3 kali di periode ini. Mungkin patokannya terlalu kecil.') : ''), [
      ...(n > 0 ? [[T('Bagi rata ke {0} hari sisanya', n), 'rata', !kini || kini === 'biasa' || kini === 'rata' ? 'g' : ''], [T('Pakai jatah besok'), 'besok', kini === 'besok' ? 'g' : '']] : []),
      ...(c && c.isi > 0 && lebih ? [[T('Ambil dari cadangan, aman {0}', rp(c.aman)), 'cadangan', kini === 'cadangan' ? 'g' : '']] : []), [T('Belanja biasa'), 'biasa', kini === 'biasa' ? 'g' : ''], ...(sering ? [[T('Ubah patokan'), 'patokan', 'l']] : []), [T('Batal'), 0, 'p']]);
    if (!r) return; if (r === 'patokan') return A.patokan(); if (r === 'cadangan') return A.cadangan('', null, { v: lebih, untuk: v });
    ubah(() => setDuga(v, r), r === 'biasa' ? T('Dicatat sebagai belanja biasa') : T('Hari itu mendapat sisik perak'));
  };

  /* ---------- Peran akun ---------- */
  LAPIS.peran = l => `${kepalaL(T('Peran akun'))}<div class="gulir"><div class="kotak">${[['bekal', T('Belanja sehari-hari: makan, jajan, transportasi.')], ['cadangan', T('Tagihan rutin seperti kost dan pulsa, sekaligus penolong saat bekal habis.')], ['sarang', T('Tabungan murni. Hanya bertambah, dan membuat Sanca besar.')]].map(x => `<div class="jenisperan">${benda(gb[x[0]](), 50)}<span><b>${nama[x[0]]()}</b>${x[1]}</span></div>`).join('')}</div>
${X.hidup().map(a => `<div class="f">${e(a.nama)}<span class="r k" style="font-weight:400">, ${rp(H.saldo(X.D, a))}</span></div><div class="seg" style="margin-top:8px">${H.PERAN.map(k => `<button data-a="prPilih" data-v="${a.id}:${k}" aria-pressed="${l.p[a.id] === k}">${nama[k]()}</button>`).join('')}</div>`).join('')}<p class="r k" style="margin-top:16px">${T('Satu peran boleh dipakai beberapa akun, misalnya dompet dan rekening gaji sama-sama Bekal.')}</p></div><div class="kaki"><button class="tb u" data-a="prSimpan">${T('Simpan')}</button></div>`;
  A.peran = () => masukLayar('peran', { p: Object.fromEntries(X.hidup().map(a => [a.id, H.peran(a)])) });
  A.prPilih = v => { const [a, k] = v.split(':'); atas().p[a] = k; lapis(); };
  A.prSimpan = async () => { const p = atas().p; if (!Object.values(p).includes('bekal')) return kabar(T('Pilih minimal satu akun sebagai Bekal.')); await kembali(); ubah(() => Object.entries(p).forEach(([a, k]) => { akun(a).peran = k; }), T('Peran akun disimpan')); if (S.lapis.length) lapis(); };

  /* ---------- Patokan harian ---------- */
  LAPIS.patokan = l => { const j = H.jejak(X.D, X.KINI), h = j.hari[j.n - 1]; return `${kepalaL(T('Patokan harian'))}<div class="gulir"><section class="panel" style="margin-inline:-8px"><div>${T('Patokan hari ini')}</div><div class="besar" style="font-size:42px">${rp(h.patokan)}</div><p>${T('Bekal tersisa {0} untuk {1} hari.', rp(j.bekal), Math.max(1, H.selisih(X.KINI, j.p.kira)))}</p></section>
<div class="seg" style="margin-top:16px">${[[1, T('Otomatis')], [0, T('Tulis sendiri')]].map(m => `<button data-a="ptCara" data-v="${m[0]}" aria-pressed="${!!l.auto === !!m[0]}">${m[1]}</button>`).join('')}</div>
${l.auto ? `<p class="r" style="margin-top:14px">${T(X.D.set.kalender ? 'Bekal awal dibagi jumlah hari sampai bulan baru. Patokan turun sendiri kalau ada hari yang kelebihan.' : 'Bekal awal dibagi jumlah hari sampai gajian. Patokan turun sendiri kalau ada hari yang kelebihan.')}</p>` : `<label class="f">${T('Patokan per hari')}<input data-i="ptHari" inputmode="${ketikAngka()}" value="${l.hari ? f(l.hari) : ''}" placeholder="0"></label>`}
<label class="cek"><input type="checkbox" data-c="ptPekan"${l.beda ? ' checked' : ''}>${T('Patokan akhir pekan berbeda')}</label>${l.beda ? `<label class="f" style="margin-top:4px">${T('Sabtu dan Minggu')}<input data-i="ptPekan" inputmode="${ketikAngka()}" value="${l.pekan ? f(l.pekan) : ''}" placeholder="0"></label>` : ''}
<p class="r k" style="margin-top:14px">${T('Berlaku mulai hari ini. Sisik emas yang sudah didapat tidak berubah.')}</p>${berperan() ? `<div class="f">${T('Pembagian uang')}</div><button class="tb" style="margin-top:8px" data-a="ptPindah">${T('Pindahkan uang antar akun')}</button><button class="tb" style="margin-top:8px" data-a="peran">${T('Ubah peran akun')}</button>` : ''}</div><div class="kaki"><button class="tb u" data-a="ptSimpan">${T('Simpan')}</button></div>`; };
  A.patokan = () => { const a = H.aturanPatokan(X.D, X.KINI); masukLayar('patokan', { auto: a.hari == null, hari: a.hari || 0, beda: a.pekan != null, pekan: a.pekan || 0 }); };
  A.ptCara = v => { atas().auto = !!+v; lapis(); };
  A.ptPindah = async () => { await kembali(); X.catat({ jenis: 'transfer', akun: bekalUtama()?.id || X.hidup()[0].id }); };
  A.ptSimpan = async () => {
    const l = atas(), b = { tgl: X.KINI, hari: l.auto ? null : l.hari, pekan: l.beda ? l.pekan : null }; if ((!l.auto && !l.hari) || (l.beda && !l.pekan)) return kabar(T('Isi patokannya dulu.'));
    await kembali(); ubah(() => { X.D.set.patokan = [...(X.D.set.patokan || []).filter(x => x.tgl !== X.KINI), b]; }, T('Patokan disimpan'));
  };

  /* ---------- Kantong cadangan ---------- */
  LAPIS.cadangan = l => {
    const D = X.D, c = H.cadangan(D, X.KINI), j = H.jejak(D, X.KINI), n = Math.max(1, H.selisih(X.KINI, j.p.kira)), habis = j.bekal < j.hari[j.n - 1].patokan; l.maks = H.saldo(D, akun(l.dari)); l.aman = c.aman; l.n = n; l.v = Math.min(l.v, Math.max(0, l.maks));
    return `${kepalaL(l.untuk ? T('Ambil dari cadangan') : T('Kantong cadangan'))}<div class="gulir"><div class="kepalasanca"><div><h2>${habis ? T('Bekalmu habis') : T('Bekalmu masih ada')}</h2><p>${T(X.D.set.kalender ? 'Bulan baru {0} hari lagi.' : 'Gajian sekitar {0} hari lagi.', n)}</p></div>${svg(habis ? SANCA_SEDIH : SANCA, '0 0 512 512', 130)}</div>
<section class="kotakputih"><div class="jenisperan" style="padding:0">${benda(KANTONG, 54)}<span>${T('Isi kantong')}<b class="gede">${rp(c.isi)}</b></span></div><div class="pita">${c.aman > 0 || !c.kunci ? `<i style="flex:${Math.max(1, c.aman)} 1 0;background:#FF9CCF">${T('Aman {0}', f(c.aman))}</i>` : ''}${c.kunci ? `<i style="flex:${Math.max(1, c.kunci)} 1 0;background:#E5DFF3">${T('Dikunci {0}', f(c.kunci))}</i>` : ''}</div>
<p>${c.tagihan.length ? T('Dikunci untuk {0}, karena belum dibayar.', e([...new Set(c.tagihan.map(x => x.nama))].join(', '))) : T('Tidak ada tagihan yang menunggu dibayar.')}</p></section>
${l.maks > 0 ? `${cipAkun('cdDari', ada('cadangan'), l.dari)}<div class="f" style="margin-top:18px">${T('Ambil')}</div><button class="besar" id="cdv" data-a="cdKetik">${rp(l.v)}</button><input type="range" class="geseran" data-i="cd" min="0" max="${l.maks}" step="${langkah(l.maks)}" value="${l.v}" aria-label="${T('Jumlah yang diambil')}"><div id="cdk" class="ketcad">${ketCad(l)}</div>${cipAkun('cdKe', ada('bekal'), l.ke)}` : `<p style="margin-top:16px">${T('Kantongnya kosong.')}</p>`}
<div class="aman2">${benda(sarang(uang.koin), 40)}<span>${T('Sarang tidak disentuh.')}</span></div></div>${l.maks > 0 ? `<div class="kaki"><button class="tb g" data-a="cdAmbil"${l.v > 0 ? '' : ' disabled'}>${T('Ambil dari cadangan')}</button></div>` : ''}`;
  };
  const ketCad = l => l.v > l.aman ? `<div class="gelapkotak">${svg(BATU, '0 0 116 98', 52, 44)}<span>${T(X.D.set.kalender ? 'Lebih {0} dari yang aman. Sanca membawa batu sampai diganti bulan depan.' : 'Lebih {0} dari yang aman. Sanca membawa batu sampai diganti saat gajian.', rp(H.sen(l.v - l.aman)))}</span></div>` : `<div class="kotakputih">${l.v ? T(X.D.set.kalender ? 'Cukup untuk {0} per hari sampai bulan baru.' : 'Cukup untuk {0} per hari sampai gajian.', rp(H.bulatTurun(l.v / l.n))) : T('Geser untuk memilih jumlahnya.')}</div>`;
  A.cadangan = (v, b, isi) => { if (!ada('cadangan').length) return A.peran(); masukLayar('cadangan', { v: 0, dari: terkaya('cadangan').id, ke: bekalUtama()?.id, ...isi }); };
  const segarCad = () => { const l = atas(); document.getElementById('cdv').textContent = rp(l.v); document.getElementById('cdk').innerHTML = ketCad(l); document.querySelector('[data-a=cdAmbil]').disabled = !l.v; };
  A.cdDari = v => { atas().dari = v; lapis(); }; A.cdKe = v => { atas().ke = v; lapis(); };
  A.cdKetik = async () => { const l = atas(), n = await tanyaAngka(T('Ambil berapa?'), T('Isi kantong {0}.', rp(l.maks)), l.v); if (n !== null) { l.v = Math.min(l.maks, n); lapis(); } };
  A.cdAmbil = async () => {
    const l = atas(), D = X.D, lebih = H.sen(l.v - l.aman), t = { id: id(), tgl: l.untuk || X.KINI, jenis: 'transfer', akun: l.dari, ke: l.ke, jml: l.v, cat: l.untuk ? T('Kejadian tak terduga') : T('Bantuan cadangan'), ambil: true, ...(l.untuk ? { duga: true } : {}) };
    if (!l.ke || !l.v) return; await kembali();
    ubah(() => { if (l.untuk) setDuga(l.untuk, 'cadangan'); X.D.tx.push(t); if (lebih > 0) (X.D.pinjam ||= []).push({ id: id(), jenis: 'diri', nama: 'Cadangan', jml: lebih, kali: 1, tgl: X.KINI, tempo: per().kira, denda: 0, ingat: { cara: 'app', hari: [0] } }); }, T('{0} masuk ke bekal. Pindahkan juga di aplikasi bank.', rp(l.v)));
  };

  /* ---------- Pinjaman ---------- */
  const rincianP = x => x.jenis === 'cicilan' ? T('Tiap tanggal {0}, sisa {1} kali', +x.tempo.slice(8), x.kali) + (x.denda ? ', ' + T('denda telat {0}', rp(x.denda)) : '') : x.jenis === 'diri' ? T(X.D.set.kalender ? 'Diganti bulan depan, sekitar {0}' : 'Diganti saat gajian, sekitar {0}', tg(x.tempo)) : T('Pinjam sebentar, kembali {0}', tg(x.tempo));
  LAPIS.batu = l => {
    const p = H.belumLunas(X.D), semua = H.pinjaman(X.D), sisa = H.sen(p.reduce((s, x) => s + x.sisa, 0)), awal = p.reduce((s, x) => s + x.total, 0), u = awal ? sisa / awal : 0, m = !sisa ? 'senang' : u < 1 || l.bayar ? 'biasa' : 'sedih';
    return `${kepalaL(T('Batu pinjaman'))}<div class="gulir"><div>${T('Belum lunas')}</div><div class="besar">${rp(sisa)}</div><p style="font-weight:600">${!sisa ? semua.length ? T('Hore, lunas! Badanku ringan.') : T('Tidak ada pinjaman. Jalanku ringan!') : m === 'biasa' ? T('Batunya retak! Jalanku lebih ringan.') : T('Berat juga. Kita lunasi pelan-pelan, ya.')}</p>
<svg class="tarik${sisa ? '' : ' lega'}" viewBox="0 0 390 236" aria-hidden="true"><path d="M0 214H390" stroke="#4A3A7A" stroke-width="4"/>${sisa ? '<path d="M118 176Q190 150 226 172" fill="none" stroke="#C98A4B" stroke-width="7" stroke-linecap="round"/>' : ''}${TARIK}<g class="mukat"><g transform="translate(322 86) scale(.86)">${MUKA[m]}</g></g>${sisa ? `<g transform="translate(96 212) scale(${(.35 + .65 * u).toFixed(2)}) translate(-62 -94)">${BATU}${u < 1 ? '<path d="M62 44L50 62L66 72L54 92" fill="none" stroke="#1C1233" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>' : ''}</g>` : bintang([[60, 150, 1], [104, 100, 1], [150, 58, 1], [206, 92, 1], [34, 86, 1], [232, 40, 1]])}</svg>
${p.map(x => `<section class="hutang"><div class="baris"><b>${e(pinjamNama(x))}</b><b>${rp(x.jenis === 'cicilan' ? x.jml : x.sisa)}</b></div><p>${rincianP(x)}. ${jatuh(H.selisih(X.KINI, x.tempo)).replace(/^./, c => c.toUpperCase())}.</p><div class="baris"><button class="tb l" data-a="btBayar" data-v="${x.id}">${x.jenis === 'cicilan' ? T('Bayar cicilan bulan ini') : x.jenis === 'diri' ? T('Ganti sekarang') : T('Sudah dikembalikan')}</button><button class="bulat" data-a="btLain" data-v="${x.id}" aria-label="${T('Pilihan lain untuk {0}', e(pinjamNama(x)))}">${ikon('M5 12h.1M12 12h.1M19 12h.1')}</button></div></section>`).join('')}</div><div class="kaki"><button class="tb u" data-a="pinjam">${T('Catat pinjaman')}</button></div>`;
  };
  A.batu = () => masukLayar('batu');
  A.btBayar = async v => {
    const x = H.pinjaman(X.D).find(y => y.id === v), l = X.hidup().filter(a => H.peran(a) !== 'sarang' && !(x.jenis === 'diri' && H.peran(a) === 'cadangan')); if (!x?.tagih) return;
    const a = await tanyaAkun(x.jenis === 'diri' ? T('Ambil dari akun mana?') : T('Dibayar dari akun mana?'), T('{0}, {1}', pinjamNama(x), rp(x.tagih)), l); if (!a) return;
    const t = { id: id(), tgl: X.KINI, akun: a, jml: x.tagih, pinjam: x.id };
    if (x.jenis === 'cicilan') Object.assign(t, { jenis: 'keluar', cat: x.nama, kat: (X.D.kategori.find(k => k.id === 'tagihan') || X.D.kategori.find(k => k.jenis === 'keluar')).id }); else if (x.jenis === 'diri' && ada('cadangan').length) Object.assign(t, { jenis: 'transfer', ke: terkaya('cadangan').id, cat: T('Ganti kantong cadangan') }); else Object.assign(t, { jenis: 'bayar', cat: T('Kembali ke {0}', x.nama) });
    ubah(() => { X.D.tx.push(t); }, T('{0} dibayar', rp(t.jml))); if (atas()) { atas().bayar = true; lapis(); }
  };
  A.btLain = async v => {
    const x = H.pinjaman(X.D).find(y => y.id === v), r = await tanya(pinjamNama(x), rincianP(x), [...(x.jenis === 'diri' ? [] : [[T('Pasang di kalender HP'), 'kalender', 'l']]), [T('Hapus catatan pinjaman'), 'hapus', 'h'], [T('Tutup'), 0, 'p']]);
    if (r === 'kalender') return kalender(x);
    if (r === 'hapus') { ubah(() => { X.D.pinjam = X.D.pinjam.filter(y => y.id !== v); X.D.tx = X.D.tx.filter(y => !(y.pinjam === v && y.jenis === 'pinjam')); X.D.tx.forEach(y => { if (y.pinjam === v) delete y.pinjam; }); }, T('Pinjaman dihapus')); lapis(); }
  };
  const WAKTU = [7, 3, 1, 0], nh = n => n ? T('H-{0}', n) : T('Hari H');
  LAPIS.pinjam = ({ x }) => { const c = x.jenis === 'cicilan', lain = x.hari.filter(n => !WAKTU.includes(n)); return `${kepalaL(T('Catat pinjaman'))}<div class="gulir"><div class="seg">${[['sebentar', T('Pinjam sebentar')], ['cicilan', T('Cicilan')]].map(j => `<button data-a="pjJenis" data-v="${j[0]}" aria-pressed="${x.jenis === j[0]}">${j[1]}</button>`).join('')}</div>
<label class="f">${c ? T('Nama cicilan') : T('Pinjam ke siapa')}<input data-i="pjNama" value="${e(x.nama)}" maxlength="30" autocomplete="off" placeholder="${c ? T('misalnya paylater') : T('misalnya nama teman')}"></label>
<div class="dua2"><label class="f">${c ? T('Per bulan') : T('Jumlah')}<input data-i="pjJml" inputmode="${ketikAngka()}" value="${x.jml ? f(x.jml) : ''}" placeholder="0"></label><label class="f">${c ? T('Jatuh tempo berikutnya') : T('Dikembalikan')}<input type="date" data-c="pjTempo" value="${x.tempo}" min="${X.KINI}"></label>${c ? `<label class="f">${T('Sisa berapa kali')}<input data-i="pjKali" inputmode="numeric" value="${x.kali || ''}" placeholder="1"></label><label class="f">${T('Denda telat')}<input data-i="pjDenda" inputmode="${ketikAngka()}" value="${x.denda ? f(x.denda) : ''}" placeholder="0"></label>` : ''}</div>
${c ? `<p class="r k" style="margin-top:10px">${T('Cicilan tidak menambah saldo. Setiap pembayaran dicatat sebagai pengeluaran.')}</p>` : `<div class="f" style="margin-bottom:8px">${T('Uangnya masuk ke')}</div><div class="lipat">${X.hidup().map(a => cip('pjAkun', a.id, a.nama, a.id === x.akun)).join('')}</div><p class="r k" style="margin-top:10px">${T('Tidak dihitung sebagai pemasukan, dan pengembaliannya bukan pengeluaran.')}</p>`}
<h2 style="margin:22px 0 8px">${T('Ingatkan lewat')}</h2>${[['app', T('Pesan Sanca saja'), T('Terlihat saat aplikasi dibuka')], ['kalender', T('Pesan Sanca dan kalender HP'), T('Tetap muncul walau aplikasi tertutup')]].map(k => `<button class="caraingat" data-a="pjCara" data-v="${k[0]}" aria-pressed="${x.cara === k[0]}"><b>${k[1]}</b>${k[2]}</button>`).join('')}
<h2 style="margin:18px 0 8px">${T('Kapan diingatkan')}</h2><div class="lipat">${[...WAKTU, ...lain].map(n => cip('pjHari', n, nh(n), x.hari.includes(n))).join('')}<button class="cip" data-a="pjSendiri">${T('Atur sendiri')}</button></div><p class="r k" style="margin-top:10px">${!x.hari.length ? T('Pilih minimal satu waktu.') : x.cara === 'kalender' ? T('Setelah disimpan, setujui pengingatnya di kalender.') : T('{0} pengingat akan tampil di Jejak.', x.hari.length)}</p></div><div class="kaki"><button class="tb u" data-a="pjSimpan">${T('Simpan pinjaman')}</button></div>`; };
  A.pinjam = async () => { const d = document.getElementById('dlg'); if (d.open) d.close(); masukLayar('pinjam', { x: { jenis: 'sebentar', nama: '', jml: 0, kali: 1, denda: 0, tempo: H.tambahHari(X.KINI, 1), akun: bekalUtama()?.id || X.hidup()[0]?.id, cara: X.D.set.ingatCara || 'app', hari: [0] } }); };
  A.pjJenis = v => { const x = atas().x; if (x.jenis === v) return; x.jenis = v; x.hari = v === 'cicilan' ? [7, 3, 0] : [0]; x.tempo = v === 'cicilan' ? H.tambahHari(X.KINI, 30) : H.tambahHari(X.KINI, 1); lapis(); };
  A.pjAkun = v => { atas().x.akun = v; lapis(); }; A.pjCara = v => { atas().x.cara = v; lapis(); };
  A.pjHari = v => { const x = atas().x, n = +v; x.hari = x.hari.includes(n) ? x.hari.filter(z => z !== n) : [...x.hari, n].sort((a, b) => b - a); lapis(); };
  A.pjSendiri = async () => { let n = 5; const j = tanya(T('Ingatkan berapa hari sebelumnya?'), '', [[T('Tambahkan'), 1, 'u'], [T('Batal'), 0, 'p']], `<label class="f">${T('Hari')}<input id="ph" type="number" min="0" max="60" value="5"></label>`); document.getElementById('ph').oninput = v => { n = Math.min(60, Math.max(0, Math.round(+v.target.value) || 0)); }; if (await j) { const x = atas().x; if (!x.hari.includes(n)) A.pjHari(n); } };
  A.pjSimpan = async () => {
    const x = atas().x, D = X.D; x.nama = x.nama.trim(); if (!x.nama) return kabar(T('Isi namanya dulu.')); if (!x.jml) return kabar(T('Isi jumlahnya dulu.')); if (!x.tempo) return kabar(T('Isi tanggalnya dulu.')); if (!x.hari.length) return kabar(T('Pilih minimal satu waktu.'));
    const lama = H.belumLunas(D).filter(y => y.jenis !== 'diri'); let gali = false;
    if (lama.length) {
      const c = ada('cadangan').length ? H.cadangan(D, X.KINI).aman : 0, r = await tanya(T('Masih ada yang belum lunas'), T('{0}, {1}. Pinjaman baru untuk menutup yang lama membuat batunya makin berat.', lama[0].nama, rp(lama[0].sisa)), [[T('Lihat yang belum lunas'), 'lihat', 'g'], ...(c >= x.jml ? [[T('Pakai cadangan saja, aman {0}', rp(c)), 'cadangan', 'l']] : []), [T('Bukan untuk menutup yang lama'), 'ya'], [T('Tetap catat'), 'gali'], [T('Batal'), 0, 'p']]);
      if (!r) return; if (r === 'lihat') { await keluarSemua(); return A.batu(); } if (r === 'cadangan') { await keluarSemua(); return A.cadangan('', null, { v: x.jml }); } gali = r === 'gali';
    }
    const p = { id: id(), jenis: x.jenis, nama: x.nama, jml: x.jml, kali: x.jenis === 'cicilan' ? Math.max(1, x.kali || 1) : 1, tgl: X.KINI, tempo: x.tempo, denda: x.jenis === 'cicilan' ? x.denda || 0 : 0, ingat: { cara: x.cara, hari: x.hari }, ...(gali ? { gali } : {}) };
    await keluarSemua(); ubah(() => { (X.D.pinjam ||= []).push(p); X.D.set.ingatCara = x.cara; if (p.jenis === 'sebentar') X.D.tx.push({ id: id(), tgl: X.KINI, jenis: 'pinjam', akun: x.akun, jml: p.jml, cat: T('Pinjam ke {0}', p.nama), pinjam: p.id }); }, T('Pinjaman dicatat'));
    if (x.cara === 'kalender') kalender({ ...p, kali: p.kali });
  };
  // Kalender HP: satu tautan Google Kalender untuk tiap pengingat, atau satu file .ics. Jumlah uang tidak ditulis.
  async function kalender(x) {
    const l = (x.ingat?.hari || [0]).map(n => ({ n, t: H.tambahHari(x.tempo, -n) })).filter(k => k.t >= X.KINI), ulang = x.jenis === 'cicilan' && x.kali > 1 ? `FREQ=MONTHLY;COUNT=${x.kali}` : '', angka = t => t.replace(/-/g, ''), judul = n => n ? T('Sancaya: {0} jatuh tempo {1} hari lagi', x.nama, n) : T('Sancaya: {0} jatuh tempo hari ini', x.nama);
    if (!l.length) return kabar(T('Semua waktu pengingatnya sudah lewat.'));
    const r = await tanya(T('Pasang di kalender'), T('Ketuk satu per satu, lalu tekan Simpan di kalender. Jumlah uangnya tidak ikut ditulis.'), [[T('Unduh file kalender (.ics)'), 'ics'], [T('Selesai'), 0, 'g']], l.map(k => `<a class="tb l" target="_blank" rel="noopener" href="https://calendar.google.com/calendar/render?action=TEMPLATE&amp;text=${encodeURIComponent(judul(k.n))}&amp;dates=${angka(k.t)}T090000/${angka(k.t)}T091500${ulang ? '&amp;recur=RRULE:' + encodeURIComponent(ulang) : ''}">${nh(k.n)}, ${tg(k.t)}</a>`).join(''));
    if (r !== 'ics') return; const aman = s => s.replace(/[\\;,]/g, c => '\\' + c).replace(/\s+/g, ' ');
    unduh(new Blob([['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Sancaya//ID', ...l.flatMap(k => ['BEGIN:VEVENT', `UID:${x.id}-${k.n}@sancaya`, `DTSTAMP:${angka(X.KINI)}T000000Z`, `DTSTART:${angka(k.t)}T090000`, 'DURATION:PT15M', `SUMMARY:${aman(judul(k.n))}`, ...(ulang ? ['RRULE:' + ulang] : []), 'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:Sancaya', 'TRIGGER:PT0M', 'END:VALARM', 'END:VEVENT']), 'END:VCALENDAR', ''].join('\r\n')], { type: 'text/calendar' }), 'sancaya-pengingat.ics');
  }
  const unduh = (b, n) => { const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(b), download: n }); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 30000); };

  /* ---------- Gajian: ganti kulit lalu bagi gaji ---------- */
  function sisaan(x) {
    const D = X.D, o = ada('bekal').map(a => ({ a, k: 'bekal', jml: H.sen(H.saldo(D, a) - (a.id === x.akun ? x.jml : 0)), on: a.id === x.akun })), lalu = H.periode(D, H.tambahHari(x.tgl, -1), X.KINI), c = H.cadangan(D, X.KINI, lalu); let s = c.sisa;
    [...ada('cadangan')].sort((a, b) => H.saldo(D, b) - H.saldo(D, a)).forEach(a => { const n = Math.min(s, Math.max(0, H.saldo(D, a))); s = H.sen(s - n); o.push({ a, k: 'cadangan', jml: n, on: c.jatah > 0 && !H.belumLunas(D).some(y => y.jenis === 'diri') }); });
    return o.filter(r => r.jml > 0);
  }
  const tutupan = x => H.tabungan(X.D, X.KINI).filter(p => p.tutup && p.akhir < x.tgl).pop();
  LAPIS.kulit = l => {
    const x = X.D.tx.find(t => t.id === l.tx), p = tutupan(x), n = H.sen(l.r.reduce((s, r) => s + (r.on ? r.jml : 0), 0)), tot = H.sen((p?.tabung || 0) + (l.jadi ? 0 : n)), s0 = .82 + .18 * Math.min(1, l.besar / 12);
    return `${kepalaL(T('Ganti kulit'))}<div class="gulir"><div class="kulitan${l.jadi && l.tumbuh ? ' jadi' : ''}" style="--s:${s0}"><div>${svg(KULIT, '0 0 512 512', 170)}</div><div>${svg(SANCA, '0 0 512 512', 190)}</div></div>
<h2 class="judulbesar">${l.jadi ? l.tumbuh ? T('Kulit baru, Sanca lebih besar') : T('Belum ada tabungan periode ini') : l.r.length ? T('Gajian! Sisa uangmu masuk sarang') : T('Gajian! Kali ini tidak ada sisa')}</h2>${l.jadi && !l.tumbuh ? `<p>${T('Tidak apa-apa. Sanca tidak mengecil, dan bulan ini kita coba lagi.')}</p>` : ''}
<section class="kotakputih"><div class="jenisperan" style="padding:0 0 6px">${benda(sarang(uang.koin), 56)}<span>${T('Sarang')}<b class="gede">${rp(H.saldoPeran(X.D, 'sarang'))}</b></span></div>${l.awal ? `<div class="baris"><span>${T('Disisihkan sebelumnya')}</span><span>${rp(l.awal)}</span></div>` : ''}${l.r.map((r, i) => `<label class="cek"><input type="checkbox" data-c="klPilih" data-v="${i}"${r.on ? ' checked' : ''}${l.jadi ? ' disabled' : ''}><span>${r.k === 'bekal' ? T('Sisa bekal di {0}', e(r.a.nama)) : T('Sisa cadangan di {0}', e(r.a.nama))}</span><b>${rp(r.jml)}</b></label>`).join('')}<div class="baris jumlah"><b>${T('Menabung periode lalu')}</b><b>${rp(tot)}</b></div></section>${l.jadi ? '' : cipAkun('klKe', ada('sarang'), l.ke)}<p class="k" style="margin-top:10px">${T('Pindahkan juga uangnya di aplikasi bank.')}</p></div><div class="kaki">${l.jadi ? `<button class="tb g" data-a="klLanjut">${T('Lanjut bagi gaji')}</button>` : `<button class="tb g" data-a="klSimpan">${n > 0 ? T('Simpan sisa dan ganti kulit') : T('Lanjut')}</button>`}</div>`;
  };
  function mulaiGajian(x) {
    if (!ada('sarang').length) return bagi(x);
    const p = tutupan(x), sudah = X.D.tx.some(t => t.sisa && t.tgl === x.tgl); if (!p || sudah) return bagi(x);
    masukLayar('kulit', { tx: x.id, r: sisaan(x), ke: ada('sarang')[0].id, awal: p.tabung > 0 ? p.tabung : 0, besar: H.tumbuh(X.D, X.KINI) - (p.tabung > 0 ? 1 : 0) });
  }
  A.klKe = v => { atas().ke = v; lapis(); };
  A.klSimpan = () => {
    const l = atas(), x = X.D.tx.find(t => t.id === l.tx), r = l.r.filter(y => y.on);
    if (r.length) ubah(() => r.forEach(y => X.D.tx.push({ id: id(), tgl: x.tgl, jenis: 'transfer', akun: y.a.id, ke: l.ke, jml: y.jml, cat: T('Sisa masuk sarang'), sisa: true })));
    l.jadi = true; l.tumbuh = tutupan(x).tabung > 0; lapis();
  };
  A.klLanjut = async () => { const x = X.D.tx.find(t => t.id === atas().tx); await kembali(); bagi(x); };
  function bagi(x) {
    if (!ada('cadangan').length && !ada('sarang').length) return selesaiGajian();
    const b = X.D.set.bagi || {}, d = H.belumLunas(X.D).filter(y => y.jenis === 'diri'), diri = H.sen(d.reduce((s, y) => s + y.sisa, 0)), c = ada('cadangan').length ? Math.min(x.jml, H.sen((b.cadangan || 0) + diri)) : 0;
    masukLayar('bagi', { tx: x.id, gaji: x.jml, diri: Math.min(diri, c), c, s: ada('sarang').length ? Math.min(H.sen(x.jml - c), b.sarang || 0) : 0, kc: ada('cadangan')[0]?.id, ks: ada('sarang')[0]?.id, dulu: !!X.D.set.bagi, langkah: langkah(x.jml) });
  }
  LAPIS.bagi = l => {
    const a = H.sen(l.gaji - l.c - l.s), p = per(), cic = H.belumLunas(X.D).filter(y => y.jenis === 'cicilan' && y.tempo < p.kira), tag = H.tagihanDatang(X.D, p, X.KINI).filter(y => H.peran(akun(y.u.akun)) === 'cadangan'), perlu = H.sen(cic.reduce((s, y) => s + y.jml, 0) + tag.reduce((s, y) => s + y.jml, 0));
    const brs = (k, v, ket, t) => `<div class="bagibaris">${benda(gb[k](), 54)}<div><b>${nama[k]()}</b><small>${ket}</small>${t ? `<button class="nilai" data-a="bgKetik" data-v="${t}">${rp(v)}</button>` : `<span class="nilai">${rp(v)}</span>`}</div>${t ? `<span class="pm"><button class="bulat" data-a="bgUbah" data-v="${t}-" aria-label="${T('Kurangi')}">${ikon('M4 12h16')}</button><button class="bulat" data-a="bgUbah" data-v="${t}+" aria-label="${T('Tambah')}">${ikon(I.plus)}</button></span>` : ''}</div>`;
    return `${kepalaL(T('Bagi gaji'))}<div class="gulir"><div class="kepalasanca"><div>${T('Gaji masuk')}<div class="besar">${rp(l.gaji)}</div><p style="font-weight:600">${T('Bantu aku membaginya, ya.')}</p></div>${svg(SANCA, '0 0 512 512', 116)}</div>
${brs('bekal', a, T('Makan, jajan, jalan-jalan'))}${ada('cadangan').length ? brs('cadangan', l.c, T('Tagihan dan penolong'), 'c') : ''}${cipAkun('bgKc', ada('cadangan'), l.kc)}${ada('sarang').length ? brs('sarang', l.s, T('Tabungan, hanya bertambah'), 's') : ''}${cipAkun('bgKs', ada('sarang'), l.ks)}
<div class="campur" style="height:18px;border-radius:9px"><i style="flex:${Math.max(0, a)} 1 0;background:#A5E1FA"></i><i style="flex:${l.c} 1 0;background:#FF9CCF"></i><i style="flex:${l.s} 1 0;background:#FFD84A"></i></div>
${l.diri ? `<div class="peringatan">${T('Cadangan sudah termasuk {0} untuk mengganti yang terpakai.', rp(l.diri))}</div>` : ''}${perlu && ada('cadangan').length && perlu > H.saldoPeran(X.D, 'cadangan') + l.c ? `<div class="peringatan">${T('Tagihan dan cicilan sampai gajian {0}. Cadangannya masih kurang.', rp(perlu))}</div>` : ''}
<p class="r" style="margin-top:12px">${T('Bekal per hari sekitar {0}.', rp(H.bulatTurun((H.saldoPeran(X.D, 'bekal') - l.c - l.s) / Math.max(1, H.selisih(X.KINI, p.kira)))))} ${l.dulu ? T('Pembagian terakhir dipakai lagi.') : T('Pembagian ini diingat untuk gajian berikutnya.')} ${T('Pindahkan juga uangnya di aplikasi bank.')}</p></div><div class="kaki dua"><button class="tb p" data-a="bgLewat">${T('Lewati')}</button><button class="tb k2" data-a="bgSimpan">${T('Bagi sekarang')}</button></div>`;
  };
  A.bgUbah = v => { const l = atas(), k = v[0], n = H.sen(l[k] + (v[1] === '+' ? l.langkah : -l.langkah)); l[k] = Math.max(0, Math.min(n, H.sen(l.gaji - l[k === 'c' ? 's' : 'c']))); lapis(); };
  A.bgKetik = async v => { const l = atas(), n = await tanyaAngka(v === 'c' ? T('Untuk cadangan') : T('Untuk sarang'), '', l[v]); if (n !== null) { l[v] = Math.max(0, Math.min(n, H.sen(l.gaji - l[v === 'c' ? 's' : 'c']))); lapis(); } };
  A.bgKc = v => { atas().kc = v; lapis(); }; A.bgKs = v => { atas().ks = v; lapis(); };
  A.bgSimpan = async () => {
    const l = atas(), x = X.D.tx.find(t => t.id === l.tx), baru = []; let sisa = l.c;
    const pindah = (ke, jml, cat, isi) => { if (jml > 0 && ke !== x.akun) baru.push({ id: id(), tgl: x.tgl, jenis: 'transfer', akun: x.akun, ke, jml: H.sen(jml), cat, ...isi }); };
    if (l.kc) { H.belumLunas(X.D).filter(y => y.jenis === 'diri').forEach(y => { const n = Math.min(sisa, y.sisa); pindah(l.kc, n, T('Ganti kantong cadangan'), { pinjam: y.id }); sisa = H.sen(sisa - n); }); pindah(l.kc, sisa, T('Bagi gaji')); } if (l.ks) pindah(l.ks, l.s, T('Bagi gaji'));
    await kembali(); ubah(() => { X.D.tx.push(...baru); X.D.set.bagi = { cadangan: Math.max(0, sisa), sarang: l.s }; delete X.D.set.bagiTunda; }, T('Gaji sudah dibagi')); selesaiGajian();
  };
  A.bgLewat = async () => { await kembali(); selesaiGajian(); };
  function selesaiGajian() { if (X.D.set.bagiTunda) ubah(() => { delete X.D.set.bagiTunda; }); X.jejakBaru(); }
  A.lanjutBagi = () => { const x = X.D.tx.find(t => t.id === X.D.set.bagiTunda); if (x) mulaiGajian(x); };

  /* ---------- Naga akhir tahun ---------- */
  let G = null; // naga.js besar, jadi baru dimuat saat dibuka
  const bintang = l => l.map(([x, y, z], i) => `<path class="kon" style="animation-delay:${(i % 5) * .12}s" transform="translate(${x} ${y}) scale(${z})" d="M0 -9L3 -3L9 0L3 3L0 9L-3 3L-9 0L-3 -3Z" fill="${['#FFD84A', '#FF9CCF', '#A5E1FA'][i % 3]}"/>`).join('');
  const letak = g => { const r = Array(12).fill(null); g.ruas.forEach((x, i) => { r[12 - g.ruas.length + i] = x; }); return r; };
  const bln = x => T('Gajian {0}', nm('blnp')[x.bulan - 1]);
  LAPIS.naga = l => {
    const semua = H.daftarNaga(X.D, X.KINI), g = semua.find(x => x.tahun === l.tahun) || semua[0], menetas = g && (X.D.set.naga || []).includes(g.tahun), r = g ? letak(g) : [];
    const pilih = `<div class="lipat" style="justify-content:center;margin-bottom:6px">${semua.length > 1 ? semua.map(x => cip('ngTahun', x.tahun, x.tahun, x === g)).join('') : ''}</div>`;
    if (!g) return `${kepalaL(T('Naga tabungan'))}<div class="gulir"><p>${T('Naga mulai tumbuh setelah satu periode gaji selesai.')}</p></div>`;
    if (!menetas) return `${kepalaL(T('Naga {0}', g.tahun))}<div class="gulir">${pilih}<svg class="telur${l.goyang ? ' goyang' : ''}" viewBox="80 110 230 280" aria-hidden="true">${G ? G.TELUR : ''}</svg><h2 class="judulbesar" style="text-align:center">${g.siap ? T('Siap menetas') : T('Masih di dalam telur')}</h2><p style="text-align:center">${g.siap ? T('{0} periode sudah selesai. Ada yang ingin keluar!', g.ruas.length) : g.telat ? T('Menunggu gaji Desember dicatat dulu.') : T('{0} dari 12 ruas sudah tumbuh. Naga menetas 31 Desember {1}.', g.ruas.length, g.tahun)}</p><section class="kotakputih" style="margin-top:16px"><div class="jenisperan" style="padding:0">${benda(sarang(uang.koin), 54)}<span>${T('Isi sarang sekarang')}<b class="gede">${rp(H.saldoPeran(X.D, 'sarang'))}</b></span></div>${ada('sarang').length ? '' : `<p>${T('Belum ada akun Sarang. Pilih dulu akun tabunganmu.')}</p>`}${g.ruas.length ? `<div class="baris jumlah"><b>${T('Masuk sarang tahun ini')}</b><b>${rp(g.total)}</b></div>` : ''}</section></div><div class="kaki">${g.siap ? `<button class="tb k2" data-a="ngTetas">${T('Tetaskan')}</button>` : `<button class="tb k2" data-a="peran">${T('Atur peran akun')}</button>`}</div>`;
    const i = l.i ?? 11, x = r[i], w = H.warnaRuas(x), n = G ? G.AREA.map((d, k) => `<path d="${d}" fill="transparent" stroke="${k === i ? '#fff' : 'none'}" stroke-width="7" stroke-linejoin="round"${r[k] ? ` data-a="ngRuas" data-v="${k}" role="button" aria-label="${bln(r[k])}" style="cursor:pointer"` : ''}/>`).join('') : '';
    const rin = x ? rincian(x) : [];
    return `${kepalaL(T('Naga {0}', g.tahun))}<div class="gulir">${pilih}<svg class="naga${l.lahir ? ' lahir' : ''}" viewBox="${G?.KOTAK || '0 0 10 10'}" role="group" aria-label="${T('Naga dengan {0} ruas, {1} di antaranya emas', g.ruas.length, g.emas)}">${bintang([[30, 54, 1.3], [112, 6, .9], [420, 210, 1.1], [0, 280, 1], [404, 420, 1.2], [20, 480, .9]])}<g class="layang">${G ? G.naga(r.map(H.warnaRuas), uang.koin, n) : ''}</g></svg>
<section class="kotakputih rinciruas"><div class="baris"><button class="bulat" data-a="ngGeser" data-v="-1" aria-label="${T('Periode sebelumnya')}">${ikon(I.kiri)}</button><div>${x ? `<span>${bln(x)}</span><b class="gede">${rp(x.tabung)}</b><span class="warna ${w}">${w === 'e' ? T('Ruas emas, tanpa batu') : x.batu ? T('Ruas biru, ada batu') : x.tabung < 0 ? T('Ruas biru, simpanan terpakai') : T('Belum menabung')}</span>` : ''}</div><button class="bulat" data-a="ngGeser" data-v="1" aria-label="${T('Periode berikutnya')}">${ikon(I.kanan)}</button></div>${x ? `<p class="r k" style="text-align:center">${tg(x.awal, 1)} – ${tg(x.akhir, 1)}</p>${rin.map(y => `<div class="baris"><span>${y[0]}</span><span>${y[1]}</span></div>`).join('')}` : ''}<div class="baris jumlah"><b>${T('Setahun masuk sarang')}</b><b>${rp(g.total)}</b></div></section></div><div class="kaki"><button class="tb k2" data-a="ngBagikan">${T('Bagikan nagaku')}</button></div>`;
  };
  // Dari mana tabungan satu ruas berasal
  function rincian(x) {
    const l = H.dalam(X.D, x), o = [];
    if (x.lama) o.push([T('Uang masuk'), rp(H.masuk(l))], [T('Uang keluar'), rp(H.keluar(l))], [T('Asal data'), T('Catatan lama')]);
    else { if (x.sisih) o.push([T('Disisihkan'), rp(x.sisih)]); if (x.sisa) o.push([T('Sisa saat gajian'), rp(x.sisa)]); if (x.ambil) o.push([T('Diambil dari sarang'), '−' + rp(x.ambil)]); }
    if (x.batu) H.pinjaman(X.D, x.akhir).filter(y => y.sisa > 0).forEach(y => o.push([T('Batu: {0}', e(pinjamNama(y))), rp(y.sisa)]));
    return o;
  }
  A.naga = async v => { const l = H.daftarNaga(X.D, X.KINI); masukLayar('naga', { tahun: +v || (nagaKini() || l[0])?.tahun }); if (!G) { G = await import('./naga.js').catch(() => null); if (atas()?.nama === 'naga') lapis(); } };
  A.ngTahun = v => { const l = atas(); l.tahun = +v; l.i = null; l.lahir = false; lapis(); };
  A.ngRuas = v => { atas().i = +v; atas().lahir = false; lapis(); };
  A.ngGeser = v => { const l = atas(), r = letak(H.daftarNaga(X.D, X.KINI).find(x => x.tahun === l.tahun)); let i = l.i ?? 11; do { i = (i + +v + 12) % 12; } while (!r[i]); l.i = i; l.lahir = false; lapis(); };
  A.ngTetas = () => { const l = atas(); if (l.goyang) return; l.goyang = true; lapis(); setTimeout(() => { if (atas() !== l) return; ubah(() => { X.D.set.naga = [...new Set([...(X.D.set.naga || []), l.tahun])]; }); l.goyang = false; l.lahir = true; lapis(); }, 1100); };
  // Gambar untuk dibagikan, tanpa jumlah uang
  A.ngBagikan = async (v, b) => {
    b.disabled = true; const g = H.daftarNaga(X.D, X.KINI).find(x => x.tahun === atas().tahun), c = document.createElement('canvas'), k = c.getContext('2d'); c.width = 1080; c.height = 1350;
    const muat = (isi, kotak, w, h) => new Promise((ok, gagal) => { const i = new Image(); i.onload = () => ok(i); i.onerror = gagal; i.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${kotak}" width="${w}" height="${h}" font-family="sans-serif">${isi}</svg>`); });
    try {
      const [n, s] = await Promise.all([muat(bintang([[30, 54, 1.3], [112, 6, .9], [420, 210, 1.1], [0, 280, 1], [404, 420, 1.2], [20, 480, .9]]) + G.naga(letak(g).map(H.warnaRuas), uang.koin), G.KOTAK, 790, 1000), muat(SANCA, '0 0 512 512', 200, 200)]);
      k.fillStyle = '#5427D6'; k.fillRect(0, 0, 1080, 1350); k.drawImage(n, 145, 150, 790, 1000); k.fillStyle = '#fff'; k.textBaseline = 'alphabetic'; k.font = '800 120px Bricolage, sans-serif'; k.fillText(T('Naga {0}', g.tahun), 70, 150);
      k.font = '700 50px Bricolage, sans-serif'; k.fillText(T('{0} periode bersama Sanca,', g.ruas.length), 70, 1222); k.fillStyle = '#FFD84A'; k.fillText(T('{0} ruas emas', g.emas), 70, 1284); k.fillStyle = '#fff'; k.font = '800 54px Bricolage, sans-serif'; k.textAlign = 'right'; k.fillText('Sancaya', 1010, 1278); const w = k.measureText('Sancaya').width; k.drawImage(s, 1010 - w - 118, 1206, 104, 104);
      const p = await new Promise(ok => c.toBlob(ok, 'image/png')), fl = new File([p], `naga-${g.tahun}.png`, { type: 'image/png' });
      if (navigator.canShare?.({ files: [fl] })) await navigator.share({ files: [fl] }).catch(x => { if (x.name !== 'AbortError') unduh(p, fl.name); }); else { unduh(p, fl.name); kabar(T('Gambar naga diunduh')); }
    } catch { kabar(T('Gambar belum bisa dibuat. Coba lagi.')); } finally { b.disabled = false; }
  };
  const galeri = () => { const l = H.daftarNaga(X.D, X.KINI).filter(x => x.ruas.length || x.siap); return l.length ? `<section class="isi" style="margin-top:22px"><h2>${T('Galeri naga')}</h2>${l.map(g => { const m = (X.D.set.naga || []).includes(g.tahun); return `<button class="kartunaga" data-a="naga" data-v="${g.tahun}"><span class="ruas12" aria-hidden="true">${letak(g).map(x => `<i class="${H.warnaRuas(x)}"></i>`).join('')}</span><span class="baris"><b>${m ? T('Naga {0}', g.tahun) : T('Telur {0}', g.tahun)}</b><span>${T('{0} ruas, {1} emas', g.ruas.length, g.emas)}</span></span></button>`; }).join('')}</section>` : ''; };

  /* ---------- Isian ---------- */
  function masukan(t, l) {
    const i = t.dataset.i, n = () => { const r = susun(t.value); t.value = r.teks; return r.n; };
    if (i === 'ptHari') l.hari = n(); if (i === 'ptPekan') l.pekan = n(); if (i === 'cd') { const m = langkah(l.maks); l.v = l.maks - +t.value < m ? l.maks : +t.value; segarCad(); }
    if (i === 'pjNama') l.x.nama = t.value; if (i === 'pjJml') l.x.jml = n(); if (i === 'pjDenda') l.x.denda = n(); if (i === 'pjKali') { t.value = t.value.replace(/\D/g, '').slice(0, 3); l.x.kali = +t.value; }
  }
  function berubah(t, l) { const c = t.dataset.c; if (c === 'ptPekan') { l.beda = t.checked; lapis(); } if (c === 'pjTempo') l.x.tempo = t.value; if (c === 'klPilih') { l.r[t.dataset.v].on = t.checked; lapis(); } }
  return { ajakan, tengah, status, galeri, mulaiGajian, masukan, berubah, berperan };
}
