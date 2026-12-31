# Sancaya

Catatan keuangan pribadi yang mengikuti periode gajian. Aplikasi web (PWA) untuk HP, bisa dibuka tanpa internet. *Sañcaya* dalam bahasa Sanskerta berarti kumpulan atau simpanan yang dihimpun.

Cara memasang ada di [PANDUAN.md](PANDUAN.md).

## Data

Semua catatan disimpan di memori HP (IndexedDB). Data hanya keluar dari HP kalau tombol **Cadangkan** atau **Baca nota** ditekan, dan tujuannya spreadsheet milik pengguna sendiri. Repo ini tidak berisi data keuangan, token, atau kunci. Jangan pernah menambahkannya.

## Isi repo

| File | Isi |
|---|---|
| `index.html`, `app.css`, `app.js` | Kerangka, tampilan, dan alur aplikasi |
| `hitung.js` | Hitungan saldo, periode gaji, transaksi berulang, dan nota |
| `uang.js` | 12 mata uang dan cara menulis angkanya. Menambah mata uang cukup satu baris |
| `sanca.js` | Sanca: gambar, gerak, layar Jejak, dan layar pembuka |
| `tabung.js` | Layar menabung: peran akun, patokan harian, bagi gaji, ganti kulit, cadangan, pinjaman, dan naga akhir tahun |
| `gambar.js`, `naga.js` | Gambar Sanca, benda, dan naga. `naga.js` baru dimuat saat layar naga dibuka |
| `simpan.js` | Memori HP dan sambungan ke spreadsheet |
| `bawaan.js` | Kategori, ikon, warna, dan motif kartu |
| `bahasa.js` | Kamus Indonesia dan Inggris. Teks baru ditulis dengan `T('teks Indonesia')`, lalu terjemahannya ditambahkan di sini |
| `sw.js` | Mode tanpa internet |
| `apps-script/Code.gs` | Penerima cadangan dan pembaca nota (Gemini) |
| `uji/` | Uji otomatis: `node --test uji/*.test.mjs` |
| `font/` | Huruf Bricolage Grotesque (lisensi OFL) |

## Nomor versi

Format `X.Y.Z`: X perbaikan besar, Y perbaikan di tanggal baru, Z perbaikan kecil di tanggal yang sama. Versi terbit pertama: `1.0.0` (30 Desember 2026). Setiap perubahan harus menaikkan `VERSI` di `app.js` dan `sw.js`, supaya HP menerima pembaruannya. `UJI` diisi angka hanya saat masa uji coba, dan `0` untuk versi terbit. `RILIS` di `sw.js` dinaikkan kalau isinya berubah tapi nomor versinya tetap.

## Lisensi

Hak cipta (c) 2026 VRATA. Hak cipta dilindungi. Aplikasinya bebas dipakai lewat alamat resminya, tetapi kodenya tidak boleh disalin, diubah, disebarkan ulang, atau dijual tanpa izin tertulis. Selengkapnya di [LICENSE](LICENSE).
