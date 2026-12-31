// Sancaya. Hak cipta (c) 2026 VRATA. Dilarang menyalin, mengubah, menyebarkan, atau menjual tanpa izin tertulis. Lihat LICENSE.
// Sancaya v1.0.0 - 12 mata uang. Mengganti mata uang hanya mengganti simbol dan cara menulis angka, nilainya tidak dikonversi.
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
