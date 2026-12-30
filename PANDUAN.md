# Panduan memasang Sancaya

## 1. Buka aplikasinya di HP

1. Di GitHub, buka repo `sancaya`, lalu **Settings > Pages**.
2. Di **Branch**, pilih `main` dan `/ (root)`, lalu **Save**. Tunggu sekitar satu menit.
3. Di HP, buka `https://raduwe-stack.github.io/sancaya/` dengan Chrome.
4. Buka menu titik tiga, lalu **Tambahkan ke layar utama** atau **Instal aplikasi**.

Mencatat sudah bisa dipakai sampai di sini. Langkah berikutnya untuk cadangan dan foto nota.

## 2. Siapkan spreadsheet di akun pribadi

Lebih mudah lewat laptop. Tujuan data ditentukan oleh akun yang memasang skrip, bukan akun yang login di Chrome HP.

1. Buka **jendela penyamaran**, lalu login hanya dengan akun Google pribadimu.
2. Buka `sheets.new` dan beri nama, misalnya **Sancaya**.
3. Buka **Ekstensi > Apps Script**. Hapus isi yang ada, tempel seluruh isi `apps-script/Code.gs`, lalu simpan.
4. Kembali ke spreadsheet dan muat ulang. Setelah menu **Sancaya** muncul, pilih **1. Siapkan dan tampilkan token**.
5. Google meminta izin. Pilih akun pribadimu. Kalau muncul "Google belum memverifikasi aplikasi ini", itu wajar untuk skrip buatan sendiri: pilih **Lanjutan**, lalu **Buka**.
6. Kalau tokennya belum tampil, jalankan menu itu sekali lagi. Salin tokennya.

## 3. Terbitkan skripnya

1. Di Apps Script, pilih **Deploy > Deployment baru**, jenis **Aplikasi web**.
2. **Jalankan sebagai: Saya**, dan **Yang memiliki akses: Siapa saja**.
3. Klik **Deploy**, lalu salin alamat yang berakhiran `/exec`.

"Siapa saja" diperlukan supaya HP bisa mengirim tanpa login ke akun itu. Yang menjaga datamu adalah token, jadi jangan dibagikan atau disimpan di GitHub.

## 4. Sambungkan di HP

1. Di Sancaya, buka **Pengaturan > Cadangan spreadsheet**.
2. Tempel alamat dan token, lalu **Sambungkan**.
3. Tekan **Cadangkan sekarang**. Lembar Transaksi, Akun, dan Berulang akan terisi. Lembar itu ditulis ulang setiap mencadangkan, jadi jangan diedit di sana.

Sepuluh cadangan terakhir disimpan di lembar tersembunyi `_cadangan`. Jangan mengubah isinya.

## 5. Aktifkan foto nota (Gemini)

1. Masih dengan akun pribadi, buka `aistudio.google.com/apikey` dan buat kunci API.
2. Di spreadsheet, pilih **Sancaya > 2. Isi kunci Gemini**, lalu tempel kuncinya.
3. Di aplikasi, tekan tombol tambah, lalu **Foto nota**.

Di paket gratis, Google boleh memakai foto yang dikirim untuk mengembangkan produknya. Tutup nomor kartu dengan mengusap foto sebelum menekan **Baca nota**.

## Kalau ada masalah

| Pesan | Yang diperiksa |
|---|---|
| Token tidak cocok | Salin ulang token dari menu Sancaya |
| Jawaban spreadsheet tidak dikenali | Akses deployment harus "Siapa saja", bukan "Siapa saja yang memiliki akun Google" |
| Tidak bisa menghubungi spreadsheet | Alamatnya harus berakhiran `/exec` |
| Batas gratis Gemini habis | Coba lagi nanti, atau ketik sendiri |

Setelah mengganti isi `Code.gs`, pilih **Deploy > Kelola deployment > Edit > Versi baru**, supaya alamatnya tetap sama.

## Memakai mata uang selain Rupiah

Mata uang dipilih di **Pengaturan > Mata uang**. Yang berganti hanya simbol, cara menulis angka, dan koin Sanca; nilainya tidak dikonversi.

Pencatatan dan cadangan langsung bisa dipakai. Khusus **foto nota**, skrip di spreadsheet perlu diperbarui sekali:

1. Buka spreadsheet Sancaya di akun Google pribadi, lalu **Ekstensi > Apps Script**.
2. Ganti seluruh isi `Code.gs` dengan isi terbaru dari `apps-script/Code.gs` di repo ini, lalu simpan.
3. Pilih **Deploy > Kelola deployment**, tekan ikon pensil, pilih **Versi baru**, lalu **Deploy**. Alamat dan token tidak berubah.

## Memakai Sanca untuk menabung

1. Buka **Jejak**, ketuk **Atur peran akun**, lalu pilih peran tiap akun: **Bekal** (belanja sehari-hari), **Cadangan** (tagihan dan penolong), atau **Sarang** (tabungan).
2. Saat gaji dicatat, simpan sisa bulan lalu ke Sarang, lalu bagi gajinya. Pembagian terakhir diingat.
3. Hari yang tidak melewati patokan mendapat sisik emas. Kalau ada kejadian tak terduga, ketuk **Ya, atur** atau ketuk harinya di Jejak.
4. Sanca membesar setiap kali satu periode gaji selesai dengan tabungan. Naga menetas mulai 31 Desember, satu ruas untuk satu periode gaji.

Aplikasi hanya mencatat. Uangnya tetap perlu dipindahkan di aplikasi bank.

## Menulis catatan yang rapi

Tulis **nama barang, keterangan**, misalnya `Hydro Coco, sakit`. Bagian sebelum koma diingat bersama kategorinya, jadi lain kali cukup mengetik beberapa huruf. Kategori menjawab "ini barang apa", alasannya ditulis setelah koma. Uang yang tidak ketahuan ke mana dicatat lewat **Atur > Samakan saldo dengan aslinya > Lupa dicatat**.
