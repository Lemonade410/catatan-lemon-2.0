/* Alat gambar untuk animasi: elemen SVG, garis lengkung, aliran darah, dan label. Murni, tidak menyentuh penyimpanan. */
const NS = 'http://www.w3.org/2000/svg';
export function s(tag, a, ...anak) {
  const el = document.createElementNS(NS, tag);
  for (const k in a || {}) if (a[k] != null && a[k] !== false) el.setAttribute(k, a[k]);
  const taruh = x => { if (x == null || x === false) return; if (Array.isArray(x)) x.forEach(taruh); else el.append(x.nodeType ? x : String(x)); };
  taruh(anak);
  return el;
}
export const g = (a, ...anak) => s('g', typeof a === 'string' ? { class: a } : a, ...anak);
export const pasang = (el, a) => { for (const k in a) el.setAttribute(k, a[k]); return el; };

/* ---------- Angka ---------- */
export const r1 = v => Math.round(v * 10) / 10;
export const jepit = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const antara = (a, b, k) => a + (b - a) * k;
export const lunak = (x, a, b) => { const t = jepit((x - a) / (b - a)); return t * t * (3 - 2 * t); };   // 0 di a, 1 di b
export const geser = (el, x, y, k) => pasang(el, { transform: 'translate(' + r1(x) + ' ' + r1(y) + ')' + (k == null ? '' : ' scale(' + Math.max(0.001, Math.round(k * 1000) / 1000) + ')') });
export const pudar = (el, v) => { el.style.opacity = Math.round(jepit(v) * 100) / 100; el.style.visibility = v < 0.01 ? 'hidden' : ''; return el; };
// Acak semu yang selalu sama, supaya gambarnya tidak berubah tiap dibuka
export function acak(biji) { let x = biji; return () => { x = (x * 16807) % 2147483647; return x / 2147483647; }; }

/* ---------- Garis ---------- */
// Lengkung halus lewat semua titik (Catmull-Rom). tutup = garis kembali ke titik awal
export function lengkung(P, tutup, k = 1 / 6) {
  const n = P.length, q = i => (tutup ? P[(i + n) % n] : P[jepit(i, 0, n - 1)]);
  let d = 'M' + r1(P[0][0]) + ' ' + r1(P[0][1]);
  for (let i = 0; i < (tutup ? n : n - 1); i++) {
    const a = q(i - 1), b = q(i), c = q(i + 1), e = q(i + 2);
    d += 'C' + r1(b[0] + (c[0] - a[0]) * k) + ' ' + r1(b[1] + (c[1] - a[1]) * k) + ' ' + r1(c[0] - (e[0] - b[0]) * k) + ' ' + r1(c[1] - (e[1] - b[1]) * k) + ' ' + r1(c[0]) + ' ' + r1(c[1]);
  }
  return d + (tutup ? 'Z' : '');
}
export const lurus = (P, tutup) => 'M' + P.map(p => r1(p[0]) + ' ' + r1(p[1])).join('L') + (tutup ? 'Z' : '');
export const cermin = P => P.map(p => [-p[0], p[1]]);
// Gumpalan tidak beraturan di sekitar (0,0)
export const gumpal = (jari, biji, kasar = 0.16, n = 11) => { const a = acak(biji); return Array.from({ length: n }, (_, i) => { const t = i / n * Math.PI * 2, r = jari * (1 + (a() - 0.5) * 2 * kasar); return [Math.cos(t) * r, Math.sin(t) * r]; }); };

/* ---------- Bagian yang sering dipakai ---------- */
// Butir darah yang berjalan sepanjang garis. o: {w tebal, j jarak, d detik per jarak, kelas}
export const aliran = (d, o) => { o = o || {}; return s('path', { class: 'al ' + (o.kelas || ''), d, 'stroke-width': o.w || 6, style: '--j:' + (o.j || 16) + ';--d:' + (o.d || 1.2) + 's' }); };
export const teks = (x, y, t, kelas, jangkar) => s('text', { x, y, class: 'an-t ' + (kelas || ''), 'text-anchor': jangkar || 'middle' }, String(t).split('|').map((b, i) => s('tspan', { x, dy: i ? 15 : null }, b)));
// Nama bagian dengan garis penunjuk ke (tx, ty)
export function label(x, y, t, tx, ty, jangkar) {
  const a = jangkar || 'middle', baris = String(t).split('|').length, y0 = ty > y ? y + 5 + (baris - 1) * 15 : y - 13, x0 = a === 'start' ? x + 6 : a === 'end' ? x - 6 : x;
  return g('an-label', s('path', { class: 'an-label-g', d: 'M' + x0 + ' ' + y0 + 'L' + tx + ' ' + ty }), s('circle', { class: 'an-label-t', cx: tx, cy: ty, r: 2.6 }), teks(x, y, t, 'an-t--label', a));
}
// Lensa pembesar: isi digambar di sekitar (0,0). Garis tipis menghubungkannya ke letak aslinya
let nomor = 0;
export function lensa(jari, ...anak) {
  const id = 'an-lensa' + (++nomor), garis = s('path', { class: 'an-lensa-g' });
  const dalam = g(null, anak), el = g('an-lensa', garis, s('clipPath', { id }, s('circle', { r: jari })), s('circle', { class: 'an-lensa-b', r: jari }), g({ 'clip-path': 'url(#' + id + ')' }, dalam), s('circle', { class: 'an-lensa-t', r: jari }));
  return { el, dalam, letak(x, y, tx, ty, k = 1) { geser(el, x, y, k); const dx = (tx - x) / Math.max(k, 0.01), dy = (ty - y) / Math.max(k, 0.01), j = Math.hypot(dx, dy) || 1; garis.setAttribute('d', 'M' + r1(dx / j * jari) + ' ' + r1(dy / j * jari) + 'L' + r1(dx) + ' ' + r1(dy)); } };
}
/* Pembuluh yang dibelah memanjang, mendatar dari -p sampai p. atas(x) dan bawah(x): letak dinding dalam; tebal(x): tebal dindingnya */
export function pembuluh(p, kelas) {
  const isi = s('path', { class: 'pb-isi' }), da = s('path', { class: 'pb-dinding' }), db = s('path', { class: 'pb-dinding' }), el = g('pb ' + (kelas || ''), isi, da, db), X = Array.from({ length: 41 }, (_, i) => -p + i * p / 20);
  return { el, isi, da, db, gambar(atas, bawah, tebal) {
    const t = typeof tebal === 'function' ? tebal : () => tebal, A = X.map(x => [x, atas(x)]), B = X.map(x => [x, bawah(x)]);
    isi.setAttribute('d', lurus(A.concat(B.slice().reverse()), true));
    da.setAttribute('d', lurus(A.concat(X.slice().reverse().map(x => [x, atas(x) - t(x, 0)])), true));
    db.setAttribute('d', lurus(B.concat(X.slice().reverse().map(x => [x, bawah(x) + t(x, 1)])), true));
  } };
}
// Orang dari depan, tinggi 100, kaki di (0,0). Sisi kanan pasien ada di kiri gambar
const BADAN = 'M0-100a10.500 10.500 0 0 1 10.500 10.500c0 4.500-2.300 8.300-5.500 10.200v3.300c9 .8 15 4.500 16.500 12l4 23c.8 4.500-5.600 6-6.800 1.500L14.500-53l-1.500 11.500L12.500-3.500c0 4.700-9.500 4.700-9.800 0L0-36Z';
export function orang() {
  const sisi = k => g({ class: 'or-sisi', transform: k < 0 ? 'scale(-1 1)' : null }, s('path', { d: BADAN }));
  const ka = sisi(-1), ki = sisi(1);
  return { el: g('or', ka, ki), ka, ki };
}
