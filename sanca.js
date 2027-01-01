// Sancaya. Hak cipta (c) 2026 VRATA. Dilarang menyalin, mengubah, menyebarkan, atau menjual tanpa izin tertulis. Lihat LICENSE.
// Sancaya v1.2.0 - Sanca: ular bermahkota di layar Jejak dan layar pembuka.
// Semua gerak digambar langsung ke SVG tiap bingkai (bukan lewat gambar() di app.js) supaya halus.
import { T } from './bahasa.js';

let tenang = false;
export const aturTenang = v => { tenang = v; };
// Koin mengikuti mata uang. Huruf dikecilkan kalau simbolnya panjang.
export const koin = t => `<g><circle r="82" fill="#FFD84A"/><circle r="66" fill="none" stroke="#F0B400" stroke-width="8"/><text text-anchor="middle" y="${[0, 28, 23, 18][t.length]}" font-size="${[0, 82, 66, 50][t.length]}" font-weight="800" fill="#7A5600" style="letter-spacing:-.04em">${t}</text></g>`;
export const gambarKoin = (t, k = 40) => `<svg width="${k}" height="${k}" viewBox="-84 -84 168 168" aria-hidden="true">${koin(t)}</svg>`;
const WAJAH = `<g data-p="lidah" style="opacity: 0"><path d="M0 0V34M0 34l-9 10M0 34l9 10" fill="none" stroke="#FF6FB1" stroke-width="6" stroke-linecap="round"></path></g><g transform="translate(0 -44)"><path d="M-33 0C-39 -13 -42 -26 -40 -37C-31 -33 -24 -28 -19 -20C-16 -33 -9 -45 0 -55C9 -45 16 -33 19 -20C24 -28 31 -33 40 -37C42 -26 39 -13 33 0Q0 9 -33 0Z" fill="#FFD84A"></path><circle cx="0" cy="-19" r="6.500" fill="#C4116B"></circle></g><path d="M0 -52C42 -52 74 -34 74 -1C74 31 42 50 0 50C-42 50 -74 31 -74 -1C-74 -34 -42 -52 0 -52Z" fill="#A5E1FA"></path><path d="M0 -52C12 -46 16 -36 0 -20C-16 -36 -12 -46 0 -52Z" fill="#2A7FD0"></path><g data-p="mata1" transform="translate(-35 -5)"><ellipse rx="20" ry="22" fill="#fff"></ellipse><g data-p="bola1"><ellipse rx="13" ry="15" fill="#1C1233"></ellipse><circle cx="5" cy="-6" r="5" fill="#fff"></circle><circle cx="-4" cy="7" r="2.500" fill="#fff"></circle></g></g><path data-p="garis1" style="opacity: 0" d="M-52 -1q17 -19 34 0" fill="none" stroke="#1C1233" stroke-width="8" stroke-linecap="round"></path><g data-p="mata2" transform="translate(35 -5)"><ellipse rx="20" ry="22" fill="#fff"></ellipse><g data-p="bola2"><ellipse rx="13" ry="15" fill="#1C1233"></ellipse><circle cx="5" cy="-6" r="5" fill="#fff"></circle><circle cx="-4" cy="7" r="2.500" fill="#fff"></circle></g></g><path data-p="garis2" style="opacity: 0" d="M18 -1q17 -19 34 0" fill="none" stroke="#1C1233" stroke-width="8" stroke-linecap="round"></path><g data-p="pipi1" transform="translate(-53 23)"><ellipse rx="10" ry="8" fill="#FF9CCF"></ellipse></g><g data-p="pipi2" transform="translate(53 23)"><ellipse rx="10" ry="8" fill="#FF9CCF"></ellipse></g><g data-p="mulut" transform="translate(0 20)"><path d="M-18 -2Q0 5 18 -2Q17 22 0 22Q-17 22 -18 -2Z" fill="#7A0F45" stroke="#7A0F45" stroke-width="3" stroke-linejoin="round"></path><path d="M-10 16Q0 7 10 16Q6 22 0 22Q-6 22 -10 16Z" fill="#FF6FB1"></path></g>`;
const OVAL = 'M0 -52C42 -52 74 -34 74 -1C74 31 42 50 0 50C-42 50 -74 31 -74 -1C-74 -34 -42 -52 0 -52Z';
const Q = (r, n) => r.querySelector('[data-p="' + n + '"]');
const LR = (a, b, t) => a + (b - a) * t;
const jepit = (v, a, b) => Math.max(a, Math.min(b, v));
const mulus = (t) => t * t * t * (t * (t * 6 - 15) + 10);
const dekat = (a, b, dt, s) => a + (b - a) * (1 - Math.exp(-dt / s));
const sistemTenang = matchMedia('(prefers-reduced-motion: reduce)'), redam = () => tenang || sistemTenang.matches;
const kurva = (p) => {
  let d = 'M' + p[0][0].toFixed(1) + ' ' + p[0][1].toFixed(1);
  for (let i = 1; i < p.length - 1; i++) d += 'Q' + p[i][0].toFixed(1) + ' ' + p[i][1].toFixed(1) + ' ' + ((p[i][0] + p[i + 1][0]) / 2).toFixed(1) + ' ' + ((p[i][1] + p[i + 1][1]) / 2).toFixed(1);
  const z = p[p.length - 1];
  return d + 'L' + z[0].toFixed(1) + ' ' + z[1].toFixed(1);
};
// titik: [x, y, arah]; w: lebar; ujung ekor dibulatkan
const tubuh = (A, w) => {
  const a = [], b = [];
  A.forEach((q, i) => { const h = w[i] / 2, nx = -Math.sin(q[2]), ny = Math.cos(q[2]); a.push([q[0] + nx * h, q[1] + ny * h]); b.push([q[0] - nx * h, q[1] - ny * h]); });
  const n = A.length - 1, r = Math.max(0.5, w[n] / 2).toFixed(1), e = b.reverse();
  return kurva(a) + 'A' + r + ' ' + r + ' 0 0 1 ' + e[0][0].toFixed(1) + ' ' + e[0][1].toFixed(1) + kurva(e).slice(1).replace(/^[^Q]*/, '') + 'Z';
};
const belah = (q, w, p, r) => {
  const c = Math.cos(q[2]), s = Math.sin(q[2]), P = (e, f) => (q[0] + c * e - s * f).toFixed(1) + ' ' + (q[1] + s * e + c * f).toFixed(1);
  p *= w; r *= w;
  return 'M' + P(0, -p) + 'Q' + P(r, -p * 0.3) + ' ' + P(r, 0) + 'Q' + P(r, p * 0.3) + ' ' + P(0, p) + 'Q' + P(-r, p * 0.3) + ' ' + P(-r, 0) + 'Q' + P(-r, -p * 0.3) + ' ' + P(0, -p) + 'Z';
};
// Wajah: kedip, lirik, mulut, dan pegas badan
class Wajah {
  constructor(r) {
    this.r = r; this.buka = 1; this.keBuka = 1; this.lx = 0; this.ly = 0; this.klx = 2; this.kly = 0; this.mul = 0.35; this.kmul = 0.35; this.kaget = 0; this.kkaget = 0;
    this.sq = 0; this.sv = 0; this.kedip = 2.2; this.kd = 0; this.lidah = 0; this.satu = false;
    ['mata1', 'mata2', 'bola1', 'bola2', 'garis1', 'garis2', 'mulut', 'lidah', 'pipi1', 'pipi2'].forEach(n => { this[n + '_'] = Q(r, n); });
  }
  dorong(v) { if (!redam()) this.sv += v; }
  maju(dt) {
    this.sv += (-190 * this.sq - 11 * this.sv) * dt; this.sq += this.sv * dt;
    this.kedip -= dt; if (this.kedip < 0) { this.kd = 1; this.kedip = 2.4 + Math.random() * 3.2; }
    this.kd = Math.max(0, this.kd - dt / 0.24);
    this.buka = dekat(this.buka, this.keBuka, dt, 0.07); this.lx = dekat(this.lx, this.klx, dt, 0.13); this.ly = dekat(this.ly, this.kly, dt, 0.13);
    this.mul = dekat(this.mul, this.kmul, dt, 0.06); this.kaget = dekat(this.kaget, this.kkaget, dt, 0.09); this.lidah = Math.max(0, this.lidah - dt / 0.55);
  }
  gambar() {
    const kd = 1 - Math.sin(Math.PI * this.kd) * 0.94, b1 = this.satu ? 1 : this.buka;
    [[b1, 1, -35], [this.buka, 2, 35]].forEach(([b, n, x]) => {
      const y = Math.max(0.03, b * kd) * (1 + this.kaget * 0.14);
      this['mata' + n + '_'].setAttribute('transform', `translate(${x} -5) scale(${(1 + this.kaget * 0.1).toFixed(3)} ${y.toFixed(3)})`);
      this['mata' + n + '_'].style.opacity = jepit(b * 5, 0, 1).toFixed(2);
      this['garis' + n + '_'].style.opacity = jepit(1 - b * 3.5, 0, 1).toFixed(2);
      this['bola' + n + '_'].setAttribute('transform', `translate(${this.lx.toFixed(1)} ${this.ly.toFixed(1)}) scale(${(1 - this.kaget * 0.28).toFixed(3)})`);
    });
    this.mulut_.setAttribute('transform', `translate(0 20) scale(${(0.72 + this.mul * 0.42).toFixed(3)} ${(0.3 + this.mul * 1.1).toFixed(3)})`);
    const l = Math.sin(Math.PI * this.lidah);
    this.lidah_.setAttribute('transform', `translate(0 24) scale(1 ${l.toFixed(3)})`); this.lidah_.style.opacity = l > 0.02 ? 1 : 0;
    const p = (1 + this.kaget * 0.2 + (1 - this.buka) * 0.12).toFixed(3);
    this.pipi1_.setAttribute('transform', `translate(-53 23) scale(${p})`); this.pipi2_.setAttribute('transform', `translate(53 23) scale(${p})`);
  }
}
// Penggerak: satu putaran per bingkai layar. Saat Sanca diam, cukup digambar 30 kali per detik supaya hemat baterai.
class Mesin {
  constructor(r) { this.r = r; this.tw = []; this.t = 0; this.jalan = false; this.putaran = n => { if (!this.jalan) return; requestAnimationFrame(this.putaran); const j = (n - this.lalu) / 1000; if (j < 0.002 || (!this.tw.length && !this.ramai && j < (redam() ? 0.2 : 0.028))) return; this.lalu = n; this.putar(Math.min(0.045, j)); }; }
  mulai() { if (this.jalan) return; this.jalan = true; this.lalu = performance.now(); this.putar(0.001); requestAnimationFrame(this.putaran); }
  henti() { this.jalan = false; }
  main(ms, fn, tunda) { return new Promise(ok => this.tw.push({ a: -(redam() ? 0 : tunda || 0) / 1000, d: (redam() ? 1 : ms) / 1000, fn, ok })); }
  putar(dt) {
    this.t += dt; const l = this.tw; this.tw = [];
    const sisa = l.filter(w => { w.a += dt; if (w.a < 0) return true; const u = Math.min(1, w.a / w.d); w.fn(u); if (u >= 1) w.ok(); return u < 1; });
    this.tw = sisa.concat(this.tw); this.hitung(dt); this.lukis();
  }
}
// Pelukan: koin berjari-jari KOIN, badan melingkar tepat di luarnya
const KOIN = 62, SELA = 5, TEBAL = 44, CINCIN = KOIN + SELA + TEBAL / 2, PX = 195, PY = 228, PANJANG = 498;
const lebarPeluk = (f) => TEBAL * (f < 0.5 ? 1 : Math.max(0.2, 1 - Math.pow((f - 0.5) / 0.5, 1.6) * 0.8));
const JALUR = (() => {
  let p = [[-140, 62]];
  const x0 = 46, x1 = 344, g = 75, r = g / 2;
  for (let i = 0; i < 5; i++) {
    const y = 62 + i * g, k = i % 2 === 0, a = k ? (i ? x0 + r : 42) : x1 - r, b = i === 4 ? 338 : k ? x1 - r : x0 + r;
    for (let t = 0; t <= 60; t++) p.push([a + (b - a) * t / 60, y]);
    if (i < 4) for (let t = 1; t < 40; t++) p.push([b + (k ? 1 : -1) * r * Math.sin(Math.PI * t / 40), y + r - r * Math.cos(Math.PI * t / 40)]);
  }
  // setelah hari ke-30: berputar mendekat, mengelilingi koin satu lingkaran penuh, lalu keluar ke kiri
  for (let d = 4; d <= 493; d += 2) { const u = Math.min(1, d / 146), e = 1 - Math.pow(1 - u, 2.2), t = (43 - d) * Math.PI / 180, q = LR(194, CINCIN, e); p.push([PX + q * Math.cos(t), PY + q * Math.sin(t)]); }
  p.push([-260, PY - CINCIN]);
  const rata = (q, d) => { const o = [q[0]]; let s = 0; for (let i = 1; i < q.length; i++) { let a = q[i - 1]; const b = q[i]; let l = Math.hypot(b[0] - a[0], b[1] - a[1]); while (s + l >= d) { const t = (d - s) / l; a = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; o.push(a); l = Math.hypot(b[0] - a[0], b[1] - a[1]); s = 0; } s += l; } return o; };
  p = rata(p, 3);
  for (let z = 0; z < 26; z++) p = p.map((q, i) => i && i < p.length - 1 ? [(p[i - 1][0] + 2 * q[0] + p[i + 1][0]) / 4, (p[i - 1][1] + 2 * q[1] + p[i + 1][1]) / 4] : q);
  return rata(p, 3);
})();
const ARAH = JALUR.map((q, i) => { const a = JALUR[Math.max(0, i - 1)], b = JALUR[Math.min(JALUR.length - 1, i + 1)]; return Math.atan2(b[1] - a[1], b[0] - a[0]); });
for (let i = 1; i < ARAH.length; i++) { while (ARAH[i] - ARAH[i - 1] > Math.PI) ARAH[i] -= 2 * Math.PI; while (ARAH[i] - ARAH[i - 1] < -Math.PI) ARAH[i] += 2 * Math.PI; }
const UJUNG = (JALUR.length - 1) * 3 - 1;
const di = (s) => { s = jepit(s, 0, UJUNG) / 3; const i = Math.floor(s), t = s - i, a = JALUR[i], b = JALUR[i + 1] || a; return [LR(a[0], b[0], t), LR(a[1], b[1], t), LR(ARAH[i], ARAH[i + 1] == null ? ARAH[i] : ARAH[i + 1], t)]; };
const cari = (x, y) => { let b = 0, m = 1e9; JALUR.forEach((q, i) => { const d = Math.hypot(q[0] - x, q[1] - y); if (d < m) { m = d; b = i; } }); return b * 3; };
const AWAL = cari(42, 62), AKHIR = cari(338, 362), JARAK = AKHIR - AWAL;
const PUNCAK = (() => { let b = 0, m = 1e9; JALUR.forEach((q, i) => { const d = Math.hypot(q[0] - PX, q[1] - PY + CINCIN); if (d < m + 1.5) { m = Math.min(m, d); b = i; } }); return b * 3; })();
export class Jejak extends Mesin {
  constructor() {
    const r = document.createElement('div'); r.className = 'sanca';
    r.innerHTML = `<div class="hujan" hidden></div><svg viewBox="0 0 390 396" aria-hidden="true"><g data-p="dunia"><g data-p="koin"></g><path data-p="badan" fill="#A5E1FA"/><path data-p="belang" fill="#2A7FD0"/></g></svg><div data-p="hari" class="jhari"></div><svg viewBox="0 0 390 396" aria-hidden="true" class="muka"><g data-p="kepala">${WAJAH}</g></svg><button data-p="sapa" class="sapa" data-a="sapa"></button><div data-p="nota" class="jnota"></div><div data-p="kata" class="jkata" data-on="0" role="status"></div>`;
    super(r); this.w = new Wajah(Q(r, 'kepala'));
    ['badan', 'belang', 'kepala', 'koin', 'dunia', 'hari', 'nota', 'kata', 'sapa'].forEach(n => { this[n + '_'] = Q(r, n); });
    Object.assign(this, { v: 0, fase: 0, k: 0, kc: 0, loncat: 0, ho: 1, telan: null, lompat: 0, besar: 0.44, peluk: 0, pv: 0, miring: 0, nt: null, giliran: 0, g: 0, ukuran: 1, kuat: [], tampil: [], N: 30, n: 1, L: JARAK / 30, h: 0, h0: 0, ekor: 0 });
  }
  di(n) { return AWAL + (n - 1) * this.L; }
  // Data dari app.js: { kunci, n, N, hari, kuat, tagih, koin, kata, nama(i) }. `dari` = hari terakhir kali dilihat.
  isi(d, dari) {
    if (this.d && (this.pesta || this.keluar) && d !== this.lama) { this.tunggu = d; return; }
    const baru = !this.d || this.d.kunci !== d.kunci || this.d.N !== d.N, n0 = this.n;
    if (!this.d && !this.g) this.g = d.besar;
    this.d = d; this.N = d.N; this.kuat = d.kuat;
    if (this.kn !== d.koin) { this.kn = d.koin; this.koin_.innerHTML = koin(d.koin); this.r.firstChild.innerHTML = [[14, 24, 0], [48, 16, .9], [330, 22, .4], [358, 18, 1.3]].map(([x, z, t]) => `<span style="left:${x}px;animation-delay:${t}s">${gambarKoin(d.koin, z)}</span>`).join(''); }
    if (baru) {
      this.ulang(); this.L = JARAK / d.N; this.ukuran = Math.min(1, this.L / 47); this.tampil = [...d.kuat];
      this.hari_.innerHTML = d.kuat.map((_, i) => { const p = di(this.di(i + 1)); return `<button data-a="jHari" data-v="${i}" style="left:${(p[0] - 22).toFixed(1)}px;top:${(p[1] - 22).toFixed(1)}px"><span style="--u:${this.ukuran.toFixed(2)}">${i + 1}</span></button>`; }).join('');
      this.tb = [...this.hari_.querySelectorAll('span')]; const m = dari && dari < d.n ? dari : d.n; this.taruh(m); this.papan(); if (m < d.n) this.pindah(d.n, 900);
    } else { if (d.n !== n0 && !this.sibuk) this.pindah(d.n); this.papan(); }
    [...this.hari_.children].forEach((b, i) => b.setAttribute('aria-label', d.nama(i)));
    this.sapa_.setAttribute('aria-label', T('Sapa Sanca'));
  }
  ulang() { this.tw = []; this.sibuk = this.pesta = this.keluar = false; this.tahan = null; this.tunggu = this.nt = this.telan = null; this.k = this.kc = this.loncat = this.lompat = 0; this.ho = 1; this.r.firstChild.hidden = true; const w = this.w; w.keBuka = 1; w.kkaget = 0; w.kmul = 0.35; w.klx = 2; w.kly = 0; this.diam(); }
  taruh(n) { this.n = n; this.h = this.h0 = this.di(n); this.ekor = this.di(1) - 22; }
  papan() {
    this.tb.forEach((e, i) => { const l = i < this.n - 1; e.className = i === this.n - 1 ? 'kini' : !l ? (this.d.tagih.has(i) ? 'tagih' : 'nanti') : this.d.jenis[i]; });
  }
  bilang(t, ms) { clearTimeout(this.tk); this.kata_.textContent = t; this.kata_.dataset.on = '1'; this.tk = setTimeout(() => this.diam(), ms || 3000); }
  diam() { clearTimeout(this.tk); this.kata_.dataset.on = '0'; }
  lirik(i) { if (this.pesta || this.keluar) return; const p = di(this.di(i + 1)), q = di(this.h); this.w.klx = jepit((p[0] - q[0]) / 18, -8, 8); this.w.kly = jepit((p[1] - q[1]) / 18, -7, 8); }
  async pindah(n, tunda) {
    const a = this.h, b = this.di(n), w = this.w, jauh = n - this.n, kemarin = this.d.jenis[n - 2]; this.sibuk = true;
    this.diam(); w.keBuka = 1; w.kkaget = 0;
    await this.main(1, () => {}, tunda); w.klx = 7 * (Math.cos(di(b)[2]) >= 0 ? 1 : -1); w.kly = 2; w.lidah = 1;
    await this.main(Math.min(3600, 1250 + 200 * jauh), u => { this.h = LR(a, b, mulus(u)) - 5 * Math.pow(Math.sin(Math.PI * Math.min(1, u / 0.34)), 2); const d = jepit(Math.floor((this.h - AWAL) / this.L + 1.4), 1, n); if (d !== this.n) { this.n = d; this.papan(); } });
    this.n = n; this.papan(); w.klx = 2; w.kly = 0; this.sibuk = false;
    this.bilang(kemarin === 'emas' ? T('Kemarin hemat. Dapat satu sisik emas!') : kemarin === 'lebih' ? T('Kemarin kekenyangan. Hari ini pelan-pelan, ya.') : kemarin === 'perak' ? T('Kemarin ada kejadian tak terduga. Tidak apa-apa, lanjut lagi.') : this.d.kata[1]);
  }
  // Menelan belanjaan yang baru dicatat. `kuat` hari ini ditahan dulu sampai tertelan.
  async makan(nama, jumlah) {
    if (this.sibuk || this.pesta || this.keluar) return;
    const w = this.w, i = this.n - 1, p = di(this.h), besar = this.d.jenis[i] === 'lebih'; this.sibuk = true; this.tahan = i;
    this.diam(); w.keBuka = 1; w.kkaget = besar ? 1 : 0; w.kly = 8; this.nota_.textContent = nama;
    this.main(10, () => { w.kmul = 1.15; }, 260);
    await this.main(900, u => { const e = u * u * (3 - 2 * u); this.nt = [LR(195, p[0], e), LR(408, p[1] + 10, e) - 46 * Math.sin(Math.PI * u), LR(1, 0.12, u * u * u), u]; w.klx = jepit((this.nt[0] - p[0]) / 18, -8, 8); w.kly = jepit((this.nt[1] - p[1]) / 18, -6, 8); });
    this.nt = null; w.kmul = 0.05; w.dorong(2.6); w.keBuka = 0; w.kly = 0; w.klx = 2; this.tahan = null;
    this.main(1500, u => { this.telan = u < 1 ? [mulus(u), 0.35 + this.kuat[i] * 0.65] : null; });
    await this.main(520, () => {}); w.dorong(1.6); await this.main(560, () => {});
    w.kkaget = 0; w.kmul = 0.35; w.keBuka = besar ? 0 : 1; if (besar) this.main(10, () => { w.keBuka = 1; }, 3200); this.sibuk = false;
    this.bilang(besar ? T('Aduh, kenyang sekali. {0} sekali telan.', jumlah) : T('Nyam! {0} {1}.', nama, jumlah));
  }
  async salam() {
    if (this.sibuk) return; const w = this.w; this.sibuk = true;
    this.bilang(this.pesta ? T('Koinnya aman bersamaku.') : this.d.kata[this.giliran++ % this.d.kata.length]);
    w.keBuka = 0; w.kmul = 0.7; w.dorong(-1.8); if (this.pesta) this.pv += 0.9;
    await this.main(420, u => { this.lompat = 15 * Math.sin(Math.PI * u); });
    w.dorong(2); await this.main(330, () => {}); w.keBuka = this.pesta ? 0 : 1; w.kmul = 0.35; this.sibuk = false;
  }
  // Mengejar koin lalu melingkarinya. Data periode lama tetap dipakai sampai mulaiBaru().
  async gaji() {
    this.pesta = true; this.sibuk = true; this.lama = this.d; const w = this.w, a = this.h, e0 = this.ekor, n0 = this.n, X = PUNCAK - 190;
    this.diam(); w.keBuka = 1; w.kkaget = 0; w.kmul = 0.75; w.klx = 4; w.kly = 7; let kabur = false;
    await this.main(4200 + 2600 * (AKHIR - a) / JARAK, u => {
      this.h = LR(a, PUNCAK, LR(0.5 - Math.cos(Math.PI * u) / 2, mulus(u), 0.35));
      const p = jepit((this.h - a) / (X - a), 0, 1); this.ekor = Math.min(this.h - 40, p < 1 ? LR(e0, X - PANJANG, p * p) : this.h - PANJANG);
      const d = jepit(Math.floor((this.h - AWAL) / this.L + 1.02), n0, this.N); if (d !== this.n) { this.n = d; this.papan(); }
      this.k = mulus(jepit((this.h - AKHIR + 60) / (PUNCAK - AKHIR + 60), 0, 1));
      if (!kabur && this.h > AKHIR - 190) { kabur = true; w.kkaget = 0.8; w.klx = -4; w.kly = -7; this.main(1000, v => { this.kc = mulus(v); this.loncat = 34 * Math.sin(Math.PI * v); }); this.main(800, v => { this.ho = 1 - mulus(v); }, 250); this.main(10, () => { w.kkaget = 0; }, 900); }
      if (u > 0.86) { w.keBuka = 0; w.kly = 0; w.klx = 0; }
    });
    this.pv += 1.5; w.dorong(2.2); w.kmul = 0.9; this.r.firstChild.hidden = false; this.sibuk = false; this.bilang(T('Horee, gajian! Yuk, simpan sisanya.'), 4200);
  }
  async mulaiBaru(d) {
    const w = this.w; this.pesta = false; this.keluar = true; this.sibuk = true; this.tw = []; this.lompat = 0; this.diam(); this.r.firstChild.hidden = true; w.keBuka = 1; w.kmul = 0.35; w.klx = -7;
    this.main(1100, u => { this.kc = 1 - mulus(u); this.loncat = 30 * Math.sin(Math.PI * u); }, 1500);
    const a = this.h; await this.main(2700, u => { const v = LR(u * u, mulus(u), 0.4); this.h = LR(a, UJUNG - 6 + PANJANG * 0.55, v); this.ekor = this.h - LR(PANJANG, 330, v); this.k = 1 - mulus(jepit(u * 1.7, 0, 1)); });
    const t = this.tunggu || d; this.d = null; this.isi(t); this.sibuk = true;
    this.h = this.h0 = 20; this.ekor = 0; this.ho = 0; this.n = 1; this.papan();
    this.main(600, u => { this.ho = mulus(u); }); w.klx = 7; w.lidah = 1; const b = this.di(1);
    await this.main(1700, u => { this.h = LR(20, b, mulus(u)); this.ekor = LR(0, b - 22, mulus(u)); }, 150);
    w.klx = 2; w.dorong(1.6); this.sibuk = false; if (this.d.n > 1) await this.pindah(this.d.n); this.bilang(T('Kulit baru, semangat baru. Yuk mulai!'));
  }
  hitung(dt) {
    const diam = redam() ? 0 : 1, v = Math.abs(this.h - this.h0) / dt; this.h0 = this.h;
    this.v = dekat(this.v, v, dt, 0.16);
    this.geli = diam * (0.9 + 6.2 * (1 - Math.exp(-this.v / 70))) * (1 - this.k);
    this.fase += dt * (1.5 + Math.min(4.5, this.v / 60));
    this.pv += (-120 * this.peluk - 7 * this.pv) * dt; this.peluk += this.pv * dt;
    this.g = dekat(this.g, this.d ? this.d.besar : 0, dt, 0.6); this.miring = dekat(this.miring, Math.sin(this.h / 22 - this.fase) * this.geli * 1.25 * (1 - this.k), dt, 0.06);
    this.besar = dekat(this.besar, LR(0.44 + 0.1 * this.g + 0.08 * (this.tampil[this.n - 1] || 0), 0.92, this.k), dt, 0.12);
    this.ramai = this.v > 4 || Math.abs(this.w.sv) > 0.05 || Math.abs(this.pv) > 0.02 || this.w.kd > 0;
    for (let i = 0; i < this.kuat.length; i++) { const d = this.kuat[i] - (this.tampil[i] || 0); if (i !== this.tahan && Math.abs(d) > 0.001) { this.tampil[i] = dekat(this.tampil[i] || 0, this.kuat[i], dt, 0.28); this.ramai = true; } }
    this.w.maju(dt);
  }
  lukis() {
    if (!this.d) return;
    const k = this.k, h = this.h, len = Math.max(20, h - this.ekor), N = Math.round(jepit(len / 6, 24, 260)), A = [], W = [];
    for (let i = 0; i <= N; i++) {
      const u = len * i / N, s = h - u, p = di(s), o = this.geli * Math.sin(s / 22 - this.fase) * Math.min(1, (u + 8) / 70);
      A.push([p[0] - Math.sin(p[2]) * o, p[1] + Math.cos(p[2]) * o, p[2]]);
      let w = 27 + 8 * this.g; const c = (s - AWAL) / this.L;
      for (let j = Math.max(0, Math.floor(c) - 1); j <= Math.min(this.N - 1, Math.floor(c) + 2); j++) if (this.tampil[j] > 0) w += this.tampil[j] * 40 * Math.exp(-Math.pow((s - this.di(j + 1)) / (20 * this.ukuran), 2));
      if (this.telan) w += 17 * this.telan[1] * (1 - this.telan[0]) * Math.exp(-Math.pow((u - this.telan[0] * Math.min(len, 260)) / 17, 2));
      W.push(Math.min(60, w) * Math.sqrt(jepit((len - u + 3) / 26, 0, 1)));
    }
    for (let i = 0; i <= N; i++) { const a = A[Math.max(0, i - 1)], b = A[Math.min(N, i + 1)]; let t = Math.atan2(a[1] - b[1], a[0] - b[0]); const r = i ? A[i - 1][3] : A[0][2]; while (t - r > Math.PI) t -= 2 * Math.PI; while (t - r < -Math.PI) t += 2 * Math.PI; A[i][3] = t; }
    A.forEach((q) => { q[2] = q[3]; });
    let kx = A[0][0], ky = A[0][1];
    if (k > 0) {
      for (let i = 0; i <= N; i++) {
        const l = lebarPeluk(i / N), g = (TEBAL - l) / 2 * k; W[i] = LR(W[i], l, k);
        A[i][0] += Math.sin(A[i][2]) * g; A[i][1] -= Math.cos(A[i][2]) * g; // ekor menipis tetap menempel di koin
      }
      ky -= 24 * k * k * k;
    }
    // jari-jari tikungan membatasi tebal supaya sisi dalam tidak terlipat
    for (let i = 2; i < N - 1; i++) { const d = Math.abs(Math.atan2(Math.sin(A[i + 1][2] - A[i - 1][2]), Math.cos(A[i + 1][2] - A[i - 1][2]))), l = Math.hypot(A[i + 1][0] - A[i - 1][0], A[i + 1][1] - A[i - 1][1]); if (d > 0.01) W[i] = Math.min(W[i], 1.66 * l / d); }
    for (let z = 0; z < 2; z++) for (let i = 1; i < N; i++) W[i] = (W[i - 1] + 2 * W[i] + W[i + 1]) / 4;
    const d = tubuh(A, W); this.badan_.setAttribute('d', d);
    let g = ''; if (k > 0.02) for (let j = 0; j < 15; j++) { const f = 0.14 + j * 0.056, i = Math.round(f * N); if (i < N - 1) g += belah(A[i], W[i], 0.3, 0.2); }
    this.belang_.setAttribute('d', g || 'M0 0'); this.belang_.style.opacity = jepit(k * 1.6 - 0.3, 0, 1).toFixed(2);
    const w = this.w, sx = this.besar * (1 + w.sq), sy = this.besar * (1 - w.sq), diam = Math.sin(this.t * 1.7) * (redam() ? 0 : 1);
    const y = ky - this.lompat + diam * 0.8, t = `translate(${kx.toFixed(1)} ${y.toFixed(1)}) rotate(${(this.miring + diam * 1.2).toFixed(2)}) scale(${sx.toFixed(3)} ${sy.toFixed(3)})`;
    this.kepala_.setAttribute('transform', t); w.gambar();
    this.koin_.setAttribute('transform', `translate(${LR(338, PX, this.kc).toFixed(1)} ${(LR(362, PY, this.kc) - this.loncat).toFixed(1)}) rotate(${(this.kc * 360).toFixed(1)}) scale(${(LR(24, KOIN, this.kc) / 82).toFixed(3)})`);
    const p = 1 + this.peluk * k, ay = Math.sin(this.t * 1.5) * 2.2 * k * (redam() ? 0 : 1);
    this.dunia_.setAttribute('transform', `translate(${PX} ${PY}) rotate(${ay.toFixed(2)}) scale(${p.toFixed(3)}) translate(${-PX} ${-PY})`);
    this.hari_.style.opacity = this.ho.toFixed(2); this.hari_.style.visibility = this.ho < 0.02 ? 'hidden' : ''; this.hari_.style.pointerEvents = this.ho < 1 ? 'none' : 'auto';
    this.sapa_.style.transform = `translate(${(kx - 38).toFixed(0)}px,${(ky - 44).toFixed(0)}px)`;
    if (this.nt) { this.nota_.style.opacity = 1; this.nota_.style.transform = `translate(${this.nt[0].toFixed(1)}px,${this.nt[1].toFixed(1)}px) translate(-50%,-50%) rotate(${(Math.sin(this.nt[3] * 9) * 7).toFixed(1)}deg) scale(${this.nt[2].toFixed(3)})`; } else this.nota_.style.opacity = 0;
    if (this.kata_.dataset.on === '1') { const by = k > 0.5 ? 344 : (ky > 290 ? ky - 118 : ky + 32); this.kata_.style.left = jepit(kx - 105, 12, 168).toFixed(0) + 'px'; this.kata_.style.top = by.toFixed(0) + 'px'; }
  }
}

// Tulisan Sancaya di layar pembuka: huruf S adalah Sanca, ekornya menjadi garis bawah dan membawa koin
const LENGKUNG = [[[196, -196], [150, -262], [12, -262], [18, -170]], [[18, -170], [24, -92], [186, -128], [188, -40]], [[188, -40], [190, 44], [96, 36], [44, 14]], [[44, 14], [-34, -18], [-64, 78], [40, 86]], [[40, 86], [300, 106], [420, 44], [640, 74]], [[640, 74], [820, 98], [930, 96], [962, 34]]];
const HURUF = [['a', 292, 0, -4], ['n', 430, -8, 3], ['c', 556, 4, -4], ['a', 676, -8, 4], ['y', 800, 2, -3], ['a', 920, -6, 4]];
const pegas = x => x <= 0 ? 0 : x >= 1 ? 1 : 1 - Math.pow(2, -9 * x) * Math.cos(x * 7.2);
// Pose ikon: titik dasar ular S, dihitung ke ukuran layar pembuka supaya menyambung dengan ikon yang ditampilkan Android
const DASAR = [[322, 142], [190, 40], [74, 148], [130, 236], [184, 316], [360, 240], [386, 336], [408, 446], [250, 474], [172, 430], [98, 388], [108, 322], [44, 368]];
const bump = (t, c, s) => Math.exp(-Math.pow((t - c) / s, 2)), RI = -4 * Math.PI / 180, SK = .995;
const keLogo = (x, y) => { const a = x - 256, b = y - 256; return [475 + 1.404 * ((a * Math.cos(RI) - b * Math.sin(RI) + 276) * .7084 - 193), -80 + 1.404 * ((a * Math.sin(RI) + b * Math.cos(RI) + 276) * .7084 - 187)]; };
export class Logo extends Mesin {
  constructor(r, simbol) {
    super(r); const P = [], N = '#1C0B52', a = 'font-size="262" font-weight="800" text-anchor="middle"';
    LENGKUNG.forEach((q, k) => { for (let i = k ? 1 : 0; i <= 30; i++) { const t = i / 30, v = 1 - t; P.push([0, 1].map(n => v * v * v * q[0][n] + 3 * v * v * t * q[1][n] + 3 * v * t * t * q[2][n] + t * t * t * q[3][n])); } });
    this.P = P.reverse(); this.J = [0]; P.forEach((q, i) => { if (i) this.J.push(this.J[i - 1] + Math.hypot(q[0] - P[i - 1][0], q[1] - P[i - 1][1])); }); this.T = this.J.at(-1);
    r.innerHTML = `<svg viewBox="-90 -330 1130 500"><defs><linearGradient id="lgS" x1="0" y1="0" x2="0" y2="1"><stop offset=".25" stop-color="#fff"/><stop offset="1" stop-color="#BFE9FB"/></linearGradient></defs><path data-p="b1" fill="${N}" stroke="${N}" stroke-linejoin="round"/><path data-p="b2" fill="${N}" stroke="${N}" stroke-linejoin="round"/>${HURUF.map(h => `<g data-h>${[22, 8].map(y => `<text y="${y}" ${a} fill="${N}" stroke="${N}" stroke-width="30" stroke-linejoin="round">${h[0]}</text>`).join('')}</g>`).join('')}${HURUF.map(h => `<g data-h><text ${a} fill="url(#lgS)">${h[0]}</text></g>`).join('')}<path data-p="badan" fill="#A5E1FA"/><path data-p="belang" fill="#2A7FD0"/><path data-p="bintik" fill="#fff"/><g data-p="koin">${koin(simbol)}</g><g data-p="kepala"><circle data-p="alas" cx="0" cy="2" fill="${N}"/>${WAJAH}</g></svg>`;
    ['b1', 'b2', 'badan', 'belang', 'bintik', 'koin', 'kepala', 'alas'].forEach(n => { this[n + '_'] = Q(r, n); }); this.h_ = [...r.querySelectorAll('[data-h]')];
    this.w = new Wajah(this.kepala_); this.w.satu = true; this.w.buka = this.w.keBuka = 0; this.w.mul = this.w.kmul = .75; this.w.klx = this.w.lx = -2; this.w.kedip = 9; this.ramai = true; this.mulai();
  }
  di(s) { s = jepit(s, 0, this.T); let a = 0, b = this.J.length - 1; while (b - a > 1) { const m = (a + b) >> 1; if (this.J[m] <= s) a = m; else b = m; } const k = (s - this.J[a]) / (this.J[b] - this.J[a] || 1); return [LR(this.P[a][0], this.P[b][0], k), LR(this.P[a][1], this.P[b][1], k)]; }
  hitung(dt) { const t = this.t, w = this.w; if (t > .42 && !this.melek) { this.melek = true; w.keBuka = 1; w.satu = false; w.dorong(1.6); } if (t > .8) { w.kmul = .9; w.klx = -4; } if (t > 1.45 && !this.sampai) { this.sampai = true; w.dorong(-2); w.kedip = 1.4; } w.maju(dt); }
  // Badan pada pose ikon, dari kepala ke ekor: [x, y, lebar]
  pose(gel) {
    const g = .5, P = DASAR.map((p, i) => { const b = 2.5 + i * .75 + (i > 9 ? (i - 9) * 5 : 0); return [p[0] + Math.sin(gel - i * .5) * b * g, p[1] + Math.cos(gel * .9 - i * .55) * b * .55 * g]; });
    for (const i of [3, 6, 9]) { const a = P[i - 1], b = P[i + 1], d = DASAR, t = Math.hypot(d[i][0] - d[i - 1][0], d[i][1] - d[i - 1][1]) / Math.hypot(d[i + 1][0] - d[i - 1][0], d[i + 1][1] - d[i - 1][1]); P[i] = [LR(a[0], b[0], t), LR(a[1], b[1], t)]; }
    const B = [], L = [0]; for (let s = 0; s < 4; s++) for (let i = s ? 1 : 0; i <= 34; i++) { const t = i / 34, v = 1 - t, q = P.slice(s * 3, s * 3 + 4), f = n => v * v * v * q[0][n] + 3 * v * v * t * q[1][n] + 3 * v * t * t * q[2][n] + t * t * t * q[3][n]; B.push([f(0), f(1)]); if (B.length > 1) { const [a, b] = B.slice(-2); L.push(L.at(-1) + Math.hypot(b[0] - a[0], b[1] - a[1])); } }
    const n = this.n, R = []; let j = 0; for (let i = 0; i <= n; i++) { const u = i / n, s = u * L.at(-1); while (j < L.length - 2 && L[j + 1] < s) j++; const k = (s - L[j]) / (L[j + 1] - L[j]), [x, y] = keLogo(LR(B[j][0], B[j + 1][0], k), LR(B[j][1], B[j + 1][1], k)); R.push([x, y, SK * (94 + 24 * bump(u, .44 + .03 * Math.sin(gel * .8), .13)) * (u < .62 ? 1 : Math.max(.12, 1 - Math.pow((u - .62) / .38, 1.35) * .88))]); }
    R.kepala = keLogo(P[0][0] + 16, P[0][1] + 10); return R;
  }
  lukis() {
    const t = this.t, n = this.n = 130, gel = 9.6 + t * 2.4, m = u => mulus(jepit((t - .4 - .22 * u) / .78, 0, 1)), e = m(0), z = m(1);
    if (!this.utuh) {
      // Kepala bergerak lebih dulu, ekor menyusul sambil memanjang menjadi garis bawah tulisan
      const I = this.pose(gel), len = LR(this.T * .46, this.T, z), A = [], W = [];
      for (let i = 0; i <= n; i++) { const u = i / n, k = m(u), s = this.T - u * len, q = this.di(s), o = Math.sin(Math.PI * k), v = Math.max(0, u - .45) / .55; A.push([LR(I[i][0], q[0], k) - 150 * o * v * (1 - v), LR(I[i][1], q[1], k) - 34 * o * (1 - u) + 130 * o * v * (1.25 - v), 0]); W.push(LR(I[i][2], s > 1150 ? 66 : 14 + 52 * Math.pow(Math.max(0, s) / 1150, .8), k)); }
      const L = [0]; A.forEach((q, i) => { const a = A[Math.max(0, i - 1)], b = A[Math.min(n, i + 1)]; q[2] = Math.atan2(a[1] - b[1], a[0] - b[0]); if (i) L.push(L[i - 1] + Math.hypot(q[0] - A[i - 1][0], q[1] - A[i - 1][1])); });
      const d = tubuh(A, W), o = (30 * e).toFixed(1); [this.b1_, this.b2_, this.badan_].forEach(x => x.setAttribute('d', d)); this.b1_.setAttribute('stroke-width', o); this.b2_.setAttribute('stroke-width', o); this.b1_.setAttribute('transform', `translate(0 ${(14 * e).toFixed(1)})`); this.b1_.style.opacity = this.b2_.style.opacity = jepit(e * 6, 0, 1);
      let b = '', c = '', i = 0, s = LR(118, 96, e); while (s < L[n] - 16) { while (i < n && L[i] < s) i++; const u = i / n, k = m(u); b += belah(A[i], W[i], LR(.34, .3, k), LR(.25, .24, k)); const r = W[i] * .075 * (1 - k); if (r > .6 && W[i] > 55) c += `M${(A[i][0] - r).toFixed(1)} ${A[i][1].toFixed(1)}a${r.toFixed(1)} ${r.toFixed(1)} 0 1 0 ${(2 * r).toFixed(1)} 0a${r.toFixed(1)} ${r.toFixed(1)} 0 1 0 ${(-2 * r).toFixed(1)} 0`; s += LR(Math.max(20, W[i] * .58), 74, k); }
      this.belang_.setAttribute('d', b); this.bintik_.setAttribute('d', c || 'M0 0'); this.I = I.kepala; this.utuh = z >= 1;
    }
    this.h_.forEach((g, i) => { const [, x, y, r] = HURUF[i % 6]; g.setAttribute('transform', `translate(${x} ${(y + 4 * Math.sin(t * 2.4 + i % 6 * .8)).toFixed(1)}) rotate(${r}) scale(${pegas((t - .88 - i % 6 * .07) / .6).toFixed(3)})`); });
    const q = this.di(this.T), E = this.di(0), sq = this.w.sq, k = LR(1.52 * SK, 1.02, e);
    this.kepala_.setAttribute('transform', `translate(${LR(this.I[0], q[0] + 8, e).toFixed(1)} ${(LR(this.I[1], q[1] - 6, e) - Math.sin(Math.PI * e) * 34).toFixed(1)}) rotate(${LR(10 + 1.6 * Math.sin(gel - .6), 4 * Math.sin(t * 2.6), e).toFixed(2)}) scale(${(k * (1 + sq)).toFixed(3)} ${(k * (1 - sq)).toFixed(3)})`); this.alas_.setAttribute('r', LR(50, 80, e));
    this.koin_.setAttribute('transform', `translate(${E[0] + 6} ${(E[1] - 34 + 5 * Math.sin(t * 3)).toFixed(1)}) scale(${(.46 * pegas((t - 1.4) / .5)).toFixed(3)})`); this.w.gambar();
  }
}
