// Sancaya. Hak cipta (c) 2026 VRATA. Dilarang menyalin, mengubah, menyebarkan, atau menjual tanpa izin tertulis. Lihat LICENSE.
// Sancaya v1.1.0 - penyimpanan di memori HP (IndexedDB) dan sambungan ke spreadsheet pribadi
let db;
const buka = () => db ||= new Promise((ok, no) => {
  const r = indexedDB.open('sancaya', 1);
  r.onupgradeneeded = () => { r.result.createObjectStore('isi'); r.result.createObjectStore('gambar'); };
  r.onsuccess = () => { r.result.onversionchange = () => { r.result.close(); db = null; }; ok(r.result); };
  r.onerror = () => { db = null; no(r.error); };
});
async function kerja(toko, mode, f) {
  const d = await buka();
  return new Promise((ok, no) => { const t = d.transaction(toko, mode), q = f(t.objectStore(toko)); t.oncomplete = () => ok(q && q.result); t.onerror = t.onabort = () => no(t.error); });
}
export const muat = k => kerja('isi', 'readonly', s => s.get(k));
export const simpan = (k, v) => kerja('isi', 'readwrite', s => s.put(v, k));
export const simpanGambar = (id, v) => kerja('gambar', 'readwrite', s => v ? s.put(v, id) : s.delete(id));
export async function muatGambar() {
  const d = await buka();
  return new Promise((ok, no) => { const h = {}, q = d.transaction('gambar').objectStore('gambar').openCursor(); q.onsuccess = () => { const c = q.result; if (!c) return ok(h); h[c.key] = c.value; c.continue(); }; q.onerror = () => no(q.error); });
}

export class Gagal extends Error { constructor(p, kode) { super(p); this.kode = kode; } }
export const urlSah = u => /^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(u);
// text/plain dipakai supaya browser tidak mengirim pemeriksaan CORS yang ditolak Apps Script
export async function kirim(awan, isi, detik = 60) {
  if (!awan || !awan.url) throw new Gagal('Spreadsheet belum disambungkan.', 'sambung');
  const c = new AbortController(), w = setTimeout(() => c.abort(), detik * 1000);
  let r;
  try { r = await fetch(awan.url, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ ...isi, token: awan.token }), redirect: 'follow', credentials: 'omit', signal: c.signal }); }
  catch (e) { throw new Gagal(e.name === 'AbortError' ? 'Terlalu lama menunggu. Coba lagi.' : navigator.onLine ? 'Tidak bisa menghubungi spreadsheet. Periksa alamat dan izin aksesnya.' : 'Sedang tidak ada internet.', 'jaringan'); }
  finally { clearTimeout(w); }
  let j; try { j = JSON.parse(await r.text()); } catch { throw new Gagal('Jawaban spreadsheet tidak dikenali. Pastikan aksesnya "Siapa saja".', 'izin'); }
  if (!j.ok) throw new Gagal(j.pesan || 'Gagal.', j.kode);
  return j;
}
