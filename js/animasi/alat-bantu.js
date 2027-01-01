/* Benda kecil yang dipakai beberapa adegan: pengukur tekanan darah, jam, dan orang dengan sisi yang lemah. */
import { s, g, geser, orang, teks, r1 } from './lukis.js';

// Jarum 0 (rendah) sampai 1 (tinggi)
export function pengukur(nama) {
  const busur = (a, b, r) => { const t = x => [Math.cos(Math.PI * (1 - x)) * r, -Math.sin(Math.PI * (1 - x)) * r], [x1, y1] = t(a), [x2, y2] = t(b); return 'M' + r1(x1) + ' ' + r1(y1) + 'A' + r + ' ' + r + ' 0 0 1 ' + r1(x2) + ' ' + r1(y2); };
  const jarum = s('path', { class: 'uk-jarum', d: 'M0 0V-25' });
  const el = g('uk', s('path', { class: 'uk-alas', d: 'M-40 0A40 40 0 0 1 40 0V3A4 4 0 0 1 36 7H-36A4 4 0 0 1-40 3Z' }), s('path', { class: 'uk-1', d: busur(0.02, 0.27, 31) }), s('path', { class: 'uk-2', d: busur(0.33, 0.62, 31) }), s('path', { class: 'uk-3', d: busur(0.68, 0.98, 31) }), jarum, s('circle', { class: 'uk-pusat', r: 4.5 }), teks(0, 23, nama, 'an-t--kecil'));
  return { el, atur(k) { jarum.setAttribute('transform', 'rotate(' + r1(-90 + 180 * k) + ')'); } };
}
// Jam: putar 0..1 = satu putaran jarum panjang
export function jam(nama) {
  const a = s('path', { class: 'jm-a', d: 'M0 0V-19' }), b = s('path', { class: 'jm-b', d: 'M0 0V-12' });
  const el = g('jm', s('circle', { class: 'jm-alas', r: 27 }), Array.from({ length: 12 }, (_, i) => s('path', { class: 'jm-t', d: 'M0-23.500V-' + (i % 3 ? 21.5 : 19), transform: 'rotate(' + i * 30 + ')' })), b, a, s('circle', { class: 'jm-p', r: 3 }), nama ? teks(0, 43, nama, 'an-t--kecil') : null);
  return { el, atur(p) { a.setAttribute('transform', 'rotate(' + r1(p * 360) + ')'); b.setAttribute('transform', 'rotate(' + r1(p * 30 - 60) + ')'); } };
}
// Orang dari depan. ka dan ki: 0..1 seberapa lemah sisi kanan atau kiri pasien
export function orangLemah(nama) {
  const o = orang(), el = g('ol', o.el, nama ? teks(0, 17, nama, 'an-t--kecil') : null);
  return { el, letak: (x, y, k) => geser(el, x, y, k), atur(ka, ki) { o.ka.style.setProperty('--lemah', Math.round(ka * 100) + '%'); o.ki.style.setProperty('--lemah', Math.round(ki * 100) + '%'); } };
}
// Kantong infus, ujung bawahnya di (0,0)
export const infus = () => ({ el: g('if', s('path', { class: 'if-k', d: 'M-5-58H5M-13-52H13A5 5 0 0 1 18-47V-17C18-10 10-8 5-6H-5C-10-8-18-10-18-17V-47A5 5 0 0 1-13-52Z' }), s('path', { class: 'an-air', d: 'M-15-36H15V-17C15-12 8-11 4.500-9H-4.500C-8-11-15-12-15-17Z' }), s('path', { class: 'if-k', style: 'fill:none', d: 'M-3-6V0H3V-6' })) });
