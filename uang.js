// Sancaya. Hak cipta (c) 2026 VRATA. Dilarang menyalin, mengubah, menyebarkan, atau menjual tanpa izin tertulis. Lihat LICENSE.
// Sancaya v1.2.0 - 12 mata uang. Mengganti mata uang hanya mengganti simbol dan cara menulis angka, nilainya tidak dikonversi.
// Menambah mata uang: cukup tambah satu baris. `des` = angka di belakang koma, `koin` = tulisan di koin Sanca.
const U = (id, nama, simbol, des = 2, koin = simbol, cara = 'en-US') => ({ id, nama, simbol, des, koin, cara });
export const MATA = [
  U('IDR', 'Rupiah Indonesia', 'Rp', 0, 'Rp', 'id-ID'), U('USD', 'Dolar AS', '$'), U('EUR', 'Euro', '€'), U('JPY', 'Yen Jepang', '¥', 0),
  U('GBP', 'Pound Inggris', '£'), U('CNY', 'Yuan Tiongkok', '元'), U('AUD', 'Dolar Australia', 'A$'), U('SGD', 'Dolar Singapura', 'S$'),
  U('MYR', 'Ringgit Malaysia', 'RM'), U('SAR', 'Riyal Saudi', 'SR'), U('KRW', 'Won Korea', '₩', 0), U('THB', 'Baht Thailand', '฿')
];
export let uang = MATA[0];
export const pakaiUang = id => { uang = MATA.find(m => m.id === id) || MATA[0]; };
export const bulatkan = n => { const k = 10 ** uang.des; return Math.round(n * k) / k; };
// Sen hanya ditulis kalau ada: $15 dan $15.50
export const f = n => { const a = Math.abs(bulatkan(n)), d = Number.isInteger(a) ? 0 : uang.des; return a.toLocaleString(uang.cara, { minimumFractionDigits: d, maximumFractionDigits: d }); };
export const rp = n => (bulatkan(n) < 0 ? '−' : '') + uang.simbol + f(n);
// Isian yang sedang diketik: mengembalikan nilainya dan tulisan yang sudah rapi
export function susun(t) {
  t = String(t); const min = /^\s*[-−]/.test(t);
  if (uang.des && /,$/.test(t)) t = t.slice(0, -1) + '.'; // papan ketik Indonesia memakai koma
  const [a, ...b] = t.replace(uang.des ? /[^\d.]/g : /\D/g, '').split('.'), u = a.slice(0, 12), s = b.length ? b.join('').slice(0, uang.des) : null;
  const n = +(u || 0) + (s ? +('0.' + s) : 0), teks = u || s !== null ? (min ? '-' : '') + (+u).toLocaleString(uang.cara) + (s !== null ? '.' + s : '') : min ? '-' : '';
  return { n: bulatkan(min ? -n : n), teks };
}
// Kalkulator di halaman Catat. Tulisannya memakai tanda + - * / %, angka desimal memakai titik.
// Kali dan bagi didahulukan. Persen sesudah tambah atau kurang dihitung dari jumlah di depannya: 50000-20% = 40000.
export const adaHitungan = t => /[-+*/%]/.test(t) || (!uang.des && t.includes('.'));
export function hitungan(t) {
  const m = String(t).replace(/[-+*/.]+$/, '').match(/[\d.]+%?|[-+*/]/g); if (!m) return 0;
  const nilai = a => parseFloat(a) / (a.endsWith('%') ? 100 : 1); let jml = 0;
  for (let i = 0; i < m.length;) {
    const op = i ? m[i++] : '+', awal = m[i++]; let n = nilai(awal), tunggal = true;
    while (m[i] === '*' || m[i] === '/') { const b = nilai(m[i + 1]); n = m[i] === '*' ? n * b : n / b; tunggal = false; i += 2; }
    if (tunggal && awal.endsWith('%') && jml) n *= jml;
    jml += op === '-' ? -n : n;
  }
  return Number.isFinite(jml) ? bulatkan(+jml.toPrecision(14)) : NaN;
}
// Menekan satu tombol: mengembalikan tulisan baru. Tombol yang tidak masuk akal diabaikan.
export function tekanHitung(t, k) {
  if (k === 'C') return ''; if (k === '⌫') return t.slice(0, -1);
  const akhir = t.match(/[\d.]*$/)[0];
  if (/^[-+*/]$/.test(k)) return !t ? '' : t.replace(/[-+*/.]+$/, '') + k;
  if (k === '%') return akhir ? t.replace(/\.$/, '') + '%' : t;
  if (t.endsWith('%')) return t; const depan = t.slice(0, t.length - akhir.length);
  if (k === '.') return akhir.includes('.') ? t : depan + (akhir || '0') + '.';
  const i = akhir.indexOf('.'); if (i >= 0) return akhir.length - i > (adaHitungan(depan) || !uang.des ? 3 : uang.des) ? t : t + k.slice(0, 1);
  return depan + ((akhir + k).replace(/^0+(?=\d)/, '').slice(0, 11));
}
export const tulisHitung = t => t.replace(/[\d.]+/g, a => { const [b, c] = a.split('.'); return (+b).toLocaleString(uang.cara) + (c === undefined ? '' : (uang.cara === 'id-ID' ? ',' : '.') + c); }).replace(/[-+*/]/g, c => ({ '-': ' − ', '+': ' + ', '*': ' × ', '/': ' ÷ ' })[c]).trim();
