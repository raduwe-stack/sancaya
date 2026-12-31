// Sancaya. Hak cipta (c) 2026 VRATA. Dilarang menyalin, mengubah, menyebarkan, atau menjual tanpa izin tertulis. Lihat LICENSE.
// Sancaya v1.0.0 - kategori, ikon, warna, dan motif bawaan
export const IKON = {
  makan: 'M7 3v7a2 2 0 0 0 4 0V3M9 12v9M17 3c-2 1-3 4-3 7h3v11', jajan: 'M6 8h12l-1.5 13h-9zM5 8h14M12 8l2-5h3', sembako: 'M4 10h16l-2 10H6zM8 10l3-6M16 10l-3-6',
  bensin: 'M5 21V5a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v16M3 21h14M5 10h10M15 13h2a2 2 0 0 1 2 2v2a1.5 1.5 0 0 0 3 0V9l-3-3',
  kunci: 'M14.5 6.500a4 4 0 0 1 5-1l-3 3 1.500 1.500 3-3a4 4 0 0 1-5.500 5L7 20.500a2.100 2.100 0 0 1-3-3L12.500 9a4 4 0 0 1 2-2.500z',
  anabul: 'M12 12c-3 0-5 3-5 5.500a2.500 2.500 0 0 0 3.500 2.200c1-.4 2-.4 3 0a2.500 2.500 0 0 0 3.500-2.200c0-2.500-2-5.500-5-5.500zM5 10.500v.5M9 6v.5M15 6v.5M19 10.500v.5',
  keluarga: 'M9 11a3.500 3.500 0 1 0 0-7 3.500 3.500 0 0 0 0 7zM3 20c0-4 2.500-6 6-6s6 2 6 6M16 4.500a3.500 3.500 0 0 1 0 6.500M18 14.500c2 .8 3 2.700 3 5.500',
  rumah: 'M4 11l8-7 8 7v9H4zM10 20v-6h4v6', sehat: 'M12 20s-8-5-8-11a4.500 4.500 0 0 1 8-2.500A4.500 4.500 0 0 1 20 9c0 6-8 11-8 11z',
  rokok: 'M3 15h13v4H3zM19 15v4M8 15v4M16 11c0-3 4-2 4-6', rawat: 'M9 9h6v12H9zM10.500 9V5l3-2v6', bersih: 'M8 10h8v11H8zM10 10V7h5M10 4h5l2 2',
  petir: 'M13 3L5 14h6l-1 7 8-11h-6z', baju: 'M8 4l4 2 4-2 5 4-3 3v9H6v-9L3 8z', hp: 'M7 3h10v18H7zM11 18h2', buku: 'M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3zM5 17a3 3 0 0 1 3-3h11',
  hiburan: 'M4 7h16v11H4zM10 10l5 2.500-5 2.500z', gaji: 'M4 7h14a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2zM4 7l11-4v4M16 13.500h.1',
  hadiah: 'M5 11h14v9H5zM3 7h18v4H3zM12 7v13M12 7C10 3 6 3 7 6c.5 1 3 1 5 1zM12 7c2-4 6-4 5-1-.5 1-3 1-5 1z', jual: 'M4 4h8l8 8-8 8-8-8zM8 8h.1', lain: 'M5 12h.1M12 12h.1M19 12h.1'
};
const K = (id, nama, ikon, warna, jenis = 'keluar') => ({ id, nama, ikon, warna, jenis });
export const KATEGORI = [
  K('makan', 'Makan & minum', 'makan', '#C4116B'), K('jajan', 'Jajanan', 'jajan', '#FF8CC6'), K('transport', 'Transportasi', 'bensin', '#1E88B8'), K('sembako', 'Sembako', 'sembako', '#5427D6'),
  K('anabul', 'Anabul', 'anabul', '#6CCBF2'), K('keluarga', 'Keluarga', 'keluarga', '#F0772B'), K('rumah', 'Rumah', 'rumah', '#0A7D74'), K('sehat', 'Kesehatan', 'sehat', '#D93A3A'),
  K('tagihan', 'Tagihan', 'petir', '#D9A300'), K('kendaraan', 'Kendaraan', 'kunci', '#5B6475'), K('rokok', 'Rokok', 'rokok', '#1C1233'), K('rawat', 'Perawatan diri', 'rawat', '#A78DF0'),
  K('bersih', 'Kebersihan', 'bersih', '#33B38A'), K('bank', 'Biaya bank', 'gaji', '#5B6475'), K('lupa', 'Lupa dicatat', 'lain', '#8B81A6'), K('lain', 'Lainnya', 'lain', '#A79FBA'),
  { ...K('gaji', 'Gaji', 'gaji', '#5427D6', 'masuk'), gaji: true }, K('bonus', 'Bonus / THR', 'hadiah', '#C4116B', 'masuk'), K('masuk', 'Lainnya', 'lain', '#A79FBA', 'masuk')
];
export const WARNA = [['#5427D6', 'Ungu'], ['#C4116B', 'Magenta'], ['#2A1259', 'Ungu tua'], ['#0B57C2', 'Biru'], ['#0A7D74', 'Toska'], ['#1F2328', 'Hitam'], ['#FFB5DA', 'Pink'], ['#A5E1FA', 'Biru langit'], ['#CDBEFB', 'Lila'], ['#FFD84A', 'Kuning'], ['#FF8A4C', 'Oranye'], ['#D8DCE3', 'Perak']];
export const gelap = w => WARNA.findIndex(x => x[0] === w) < 6;
export const MOTIF = [['Lengkung', 'M150 -20C230 40 230 130 390 120M170 -60C260 10 270 90 400 80'], ['Garis miring', 'M120 260L280 -20M180 260L340 -20M240 260L400 -20'], ['Lingkaran', 'M266 35a34 34 0 1 0 68 0a34 34 0 1 0-68 0M222 35a78 78 0 1 0 156 0a78 78 0 1 0-156 0M178 35a122 122 0 1 0 244 0a122 122 0 1 0-244 0'], ['Ombak', 'M110 20Q150 -30 190 20T270 20T350 20T430 20M110 80Q150 30 190 80T270 80T350 80T430 80M110 140Q150 90 190 140T270 140T350 140T430 140'], ['Panah', 'M130 0L210 70L130 140M210 0L290 70L210 140M290 0L370 70L290 140'], ['Polos', '']];
export const AKUN_AWAL = [['Mandiri', 0, 0], ['SeaBank', 6, 1], ['Dompet', 7, 2], ['ShopeePay', 1, 3]];
