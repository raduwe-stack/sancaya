// Sancaya. Hak cipta (c) 2026 VRATA. Dilarang menyalin, mengubah, menyebarkan, atau menjual tanpa izin tertulis. Lihat LICENSE.
// Sancaya v1.0.0 - membuat aplikasi bisa dibuka tanpa internet
// HP hanya menerima pembaruan kalau VERSI, UJI, atau RILIS di sini berubah (VERSI dan UJI samakan dengan app.js). RILIS naik kalau isinya berubah tapi nomor versinya tetap. File baru harus ditambahkan ke BERKAS.
const VERSI = '1.0.0', UJI = 0, RILIS = 3, AWALAN = 'sancaya-', NAMA = AWALAN + VERSI + (UJI ? '-uji' + UJI : '') + '-r' + RILIS;
const BERKAS = ['./', 'app.css', 'app.js', 'hitung.js', 'simpan.js', 'bawaan.js', 'bahasa.js', 'uang.js', 'sanca.js', 'gambar.js', 'tabung.js', 'naga.js', 'manifest.webmanifest', 'font/bricolage.woff2', 'ikon/ikon-192.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(NAMA).then(c => c.addAll(BERKAS.map(u => new Request(u, { cache: 'reload' }))))));
// Hanya cache milik aplikasi ini yang dihapus, karena alamatnya berbagi domain dengan aplikasi lain
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith(AWALAN) && n !== NAMA).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('message', e => { if (e.data === 'perbarui') self.skipWaiting(); });
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.open(NAMA).then(async c => (await c.match(e.request.mode === 'navigate' ? './' : e.request, { ignoreSearch: true })) || fetch(e.request)));
});
