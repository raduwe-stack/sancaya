// Sancaya. Hak cipta (c) 2026 VRATA. Dilarang menyalin, mengubah, menyebarkan, atau menjual tanpa izin tertulis. Lihat LICENSE.
// Menguji apps-script/Code.gs dengan layanan Google tiruan
import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { readFileSync } from 'node:fs';

function siap(gemini) {
  const prop = { TOKEN: 'rahasia', GEMINI: 'kunci' }, lembar = {};
  const Lembar = () => { let g = []; const s = {
    getLastRow: () => g.length, hideSheet() {}, setFrozenRows() {}, clearContents() { g = []; }, deleteRows(a, n) { g.splice(a - 1, n); }, isi: () => g,
    getRange: (r, c, n = 1, m = 1) => ({ setNumberFormats() { return this; }, setFontWeight() {}, setValues(v) { assert.equal(v.length, n); v.forEach((b, i) => { assert.equal(b.length, m); b.forEach(x => assert.ok(String(x).length <= 50000)); g[r - 1 + i] = b.map(x => typeof x === 'string' && x[0] === "'" ? x.slice(1) : x); }); }, getValues: () => g.slice(r - 1, r - 1 + n).map(b => b.slice(c - 1, c - 1 + m)) }) }; return s; };
  const buku = { getName: () => 'Sancaya', getSheetByName: n => lembar[n] || null, insertSheet: n => (lembar[n] = Lembar()) };
  let jam = 1e12; const kirim = [];
  const ctx = vm.createContext({ console: { log() {} }, SpreadsheetApp: { getActive: () => buku, flush() {} }, PropertiesService: { getScriptProperties: () => ({ getProperty: k => prop[k] || null, setProperty: (k, v) => { prop[k] = v; } }) }, LockService: { getScriptLock: () => ({ waitLock() {}, releaseLock() {} }) }, ContentService: { MimeType: {}, createTextOutput: t => ({ setMimeType: () => t }) },
    UrlFetchApp: { fetch: (u, o) => { kirim.push([u, o]); const [k, t] = gemini(u); return { getResponseCode: () => k, getContentText: () => t }; } }, Date: class extends Date { static now() { return ++jam; } } });
  vm.runInContext(readFileSync(new URL('../apps-script/Code.gs', import.meta.url), 'utf8'), ctx);
  return { lembar, prop, kirim, post: m => JSON.parse(ctx.doPost({ postData: { contents: JSON.stringify({ token: 'rahasia', ...m }) } })) };
}
test('token salah atau belum dibuat ditolak', () => { const s = siap(); assert.equal(s.post({ token: 'x', aksi: 'daftar' }).kode, 'token'); assert.equal(s.post({ token: '', aksi: 'daftar' }).ok, false); s.prop.TOKEN = ''; assert.equal(s.post({ token: '', aksi: 'daftar' }).ok, false); });
test('cadangan besar utuh setelah dipulihkan, dan hanya 10 terakhir disimpan', () => {
  const s = siap(), data = { tx: Array.from({ length: 3000 }, (_, i) => ({ id: 'x' + i, cat: 'Belanja "ke-' + i + '" \\ é', jml: i })) }; let r;
  for (let i = 0; i < 13; i++) { data.n = i; r = s.post({ aksi: 'cadangkan', data, saldo: 5, tabel: { Transaksi: [['a', 'b'], ['=1+1', -5]], Jahat: [['x']] } }); assert.equal(r.ok, true, r.pesan); }
  const d = s.post({ aksi: 'daftar' }).daftar; assert.equal(d.length, 10); assert.equal(d[0].id, r.id); assert.equal(d[0].jumlah, 3000);
  assert.deepEqual(s.post({ aksi: 'pulihkan', id: r.id }).data, data); assert.equal(s.post({ aksi: 'pulihkan', id: d[9].id }).data.n, 3);
  assert.equal(s.lembar.Jahat, undefined); assert.equal(JSON.stringify(s.lembar.Transaksi.isi()[1]), '["=1+1",-5]');
});
const jawab = o => JSON.stringify({ candidates: [{ content: { parts: [{ text: 'mikir', thought: true }, { text: JSON.stringify(o) }] } }] });
test('nota: model cadangan dipakai saat batas habis, kunci tidak bocor di alamat', () => {
  const s = siap(u => u.includes('3.8') ? [429, '{}'] : [200, jawab({ toko: 'A', barang: [] })]), r = s.post({ aksi: 'nota', foto: 'abc', kategori: ['Sembako'] });
  assert.equal(r.nota.toko, 'A'); assert.equal(s.kirim.length, 2); assert.ok(!s.kirim[0][0].includes('kunci'));
  assert.equal(siap(() => [429, '{}']).post({ aksi: 'nota', foto: '', kategori: [] }).kode, 'batas'); assert.equal(siap(() => [403, '{}']).post({ aksi: 'nota', foto: '', kategori: [] }).kode, 'kunci');
  const t = siap(); t.prop.GEMINI = ''; assert.equal(t.post({ aksi: 'nota' }).kode, 'kunci');
});
test('nota mata uang lain: perintah dan jenis angka ikut menyesuaikan', () => {
  const s = siap(() => [200, jawab({ toko: 'A', barang: [] })]), a = s.post({ aksi: 'nota', foto: 'x', kategori: [], mata: 'USD', des: 2 }); assert.equal(a.mata, 'USD');
  const k = JSON.parse(s.kirim[0][1].payload); assert.match(k.contents[0].parts[1].text, /mata uang USD/); assert.equal(k.generationConfig.responseSchema.properties.total.type, 'NUMBER');
  s.post({ aksi: 'nota', foto: 'x', kategori: [] }); const r = JSON.parse(s.kirim[1][1].payload); assert.match(r.contents[0].parts[1].text, /bulat rupiah/); assert.equal(r.generationConfig.responseSchema.properties.total.type, 'INTEGER');
});
