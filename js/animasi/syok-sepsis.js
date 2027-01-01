/* Syok sepsis: kuman masuk ke darah, pembuluh melebar dan bocor, tekanan turun, organ kekurangan darah, lalu cairan, antibiotik, dan obat penaik tensi. */
import { s, g, geser, pudar, aliran, teks, acak, antara, lunak, r1 } from './lukis.js';
import { pengukur, infus } from './alat-bantu.js';

const YC = 176;   // garis tengah pembuluh
const ORGAN = [
  ['Otak', 62, g => 'M-22 4C-28-4-22-16-13-16C-9-25 6-26 11-18C21-20 28-8 22 0C26 8 18 17 9 14C4 20-8 20-11 13C-17 15-23 11-22 4Z', 'M-12-8C-6-10-3-5-6 0M4-14C2-8 8-5 13-8M-14 6C-8 4-2 8 2 4M8 8C10 3 15 2 18 4'],
  ['Jantung', 141, g => 'M0 20C-16 8-24-2-22-12C-19-23-6-22 0-13C6-22 19-23 22-12C24-2 16 8 0 20Z', ''],
  ['Ginjal', 220, g => 'M-15-18C-4-24 6-16 4-6C2 0 4 4 6 9C7 18-4 23-13 18C-26 10-27-11-15-18Z', 'M4-4C12-4 14 2 13 12'],
  ['Tangan', 298, g => 'M-12 20V2L-17-6C-19-10-13-13-10-9L-7-5V-17C-7-21-2-21-2-17V-7L-1-19C-1-23 4-23 4-19V-7L6-17C7-20 11-19 11-16L10-5L13-10C15-13 19-11 18-8L12 6C11 11 10 14 10 20Z', '']
];

export default {
  id: 'syok-sepsis', judul: 'Syok karena infeksi berat', kotak: [0, 0, 360, 300], awal: {},
  langkah: [
    { id: 'normal', j: 'Darah menghidupi semua organ', t: 'Pembuluh darah yang kencang menjaga tekanan darah. Dengan tekanan yang cukup, darah sampai ke otak, jantung, ginjal, tangan, dan kaki.' },
    { id: 'kuman', ms: 1600, j: 'Infeksi menyebar', t: 'Pada infeksi berat, seluruh tubuh ikut bereaksi melawan kuman. Reaksi ini bisa berlebihan dan merusak tubuh sendiri.' },
    { id: 'lebar', ms: 1800, j: 'Pembuluh melebar', t: 'Pembuluh kehilangan kencangnya dan melebar. Jumlah darahnya tetap, ruangnya jadi lebih besar, jadi tekanannya turun.' },
    { id: 'bocor', j: 'Pembuluh bocor', t: 'Dinding pembuluh juga jadi bocor. Cairan keluar ke jaringan, badan membengkak, dan tekanan darah makin rendah.' },
    { id: 'organ', j: 'Organ kekurangan darah', t: 'Inilah syok. Pasien bisa bingung, kencingnya sedikit, tangan dan kakinya dingin. Kalau lama, organ bisa rusak.' },
    { id: 'tangani', ms: 2600, j: 'Yang dikerjakan tim medis', t: 'Antibiotik melawan kuman. Cairan infus mengisi pembuluh. Obat penaik tekanan darah membuat pembuluh kencang lagi, supaya organ kembali dialiri darah.' }
  ],
  lukis() {
    const U = pengukur('Tekanan darah'), a = acak(9), isi = s('path', { class: 'pb-isi' }), da = s('path', { class: 'pb-tebal' }), db = s('path', { class: 'pb-tebal' });
    const jalur = [-0.72, -0.36, 0, 0.36, 0.72].map((y, i) => ({ y, el: aliran('', { w: 8, j: 26, d: 1 + 0.13 * i, kelas: 'al--sel' }) }));
    const cabang = ORGAN.map(([, x]) => s('path', { class: 'nd', 'stroke-width': 9, d: 'M' + x + ' ' + (YC - 20) + 'V96' })), alirC = ORGAN.map(([, x]) => aliran('M' + x + ' ' + (YC - 14) + 'V98', { w: 3.8, j: 12, d: 0.9 }));
    const organ = ORGAN.map(([n, x, d, garis]) => { const el = g({ transform: 'translate(' + x + ' 62)', class: 'og' }, s('path', { class: 'og-b', d: d() }), garis ? s('path', { class: 'og-g', d: garis }) : null, teks(0, -32, n, 'an-t--kecil')); return el; });
    const kuman = Array.from({ length: 9 }, (_, i) => { const x = 24 + i * 39 + a() * 12, y = (a() - 0.5) * 1.3; return { x, y, el: g(null, g({ class: 'km', style: '--t:' + (-a() * 2).toFixed(2) + 's' }, Array.from({ length: 8 }, (_, j) => s('path', { class: 'km-d', d: 'M0-6V-10', transform: 'rotate(' + j * 45 + ')' })), s('circle', { class: 'km-b', r: 6.5 }))) }; });
    // celah di dinding bawah, dan cairan yang keluar
    const CELAH = [70, 142, 214, 290], celah = CELAH.map(x => s('path', { class: 'pb-celah' })), rembes = CELAH.map((x, i) => aliran('', { w: 6.5, j: 17, d: 1.2 + i * 0.1, kelas: 'al--plasma' }));
    const botol = infus();
    const selang = aliran('', { w: 5, j: 12, d: 0.8, kelas: 'al--air' }), pipa = s('path', { class: 'an-garis' }), el = g(null, cabang, alirC, organ, pipa, isi, jalur.map(x => x.el), kuman.map(k => k.el), da, db, celah, rembes, U.el, selang, botol.el);
    return {
      el,
      nilai(id) {
        const n = ['normal', 'kuman', 'lebar', 'bocor', 'organ', 'tangani'].indexOf(id);
        return { lebar: [0, 0, 1, 1, 1, 0.12][n], kuman: [0, 1, 1, 1, 1, 0][n], bocor: [0, 0, 0, 1, 1, 0][n], organ: [1, 1, 0.75, 0.55, 0, 0.9][n], td: [0.5, 0.48, 0.28, 0.16, 0.08, 0.47][n], infus: n === 5 ? 1 : 0 };
      },
      gambar(v) {
        const h = antara(22, 40, v.lebar), atas = YC - h, bawah = YC + h, tb = antara(9, 4.5, v.lebar);
        isi.setAttribute('d', 'M-16 ' + r1(atas) + 'H376V' + r1(bawah) + 'H-16Z'); da.setAttribute('d', 'M-16 ' + r1(atas) + 'H376'); db.setAttribute('d', 'M-16 ' + r1(bawah) + 'H376'); [da, db].forEach(x => x.setAttribute('stroke-width', r1(tb)));
        jalur.forEach(x => { x.el.setAttribute('d', 'M-16 ' + r1(YC + x.y * (h - 2)) + 'H376'); x.el.style.setProperty('--j', r1(antara(26, 44, v.lebar))); });
        cabang.forEach(x => { x.setAttribute('stroke-width', r1(antara(5, 9, v.organ))); x.style.setProperty('--surut', Math.round((1 - v.organ) * 60) + '%'); }); alirC.forEach(x => { x.style.opacity = r1(lunak(v.organ, 0.05, 0.6)); });
        organ.forEach(x => x.style.setProperty('--sehat', Math.round(v.organ * 100) + '%'));
        kuman.forEach((k, i) => { geser(k.el, k.x, YC + k.y * (h - 9), 0.3 + 0.7 * v.kuman); pudar(k.el, lunak(v.kuman, i * 0.08, i * 0.08 + 0.3)); });
        celah.forEach((x, i) => { x.setAttribute('d', 'M' + (CELAH[i] - 8 * v.bocor) + ' ' + r1(bawah) + 'H' + (CELAH[i] + 8 * v.bocor)); x.setAttribute('stroke-width', r1(tb + 2)); pudar(x, v.bocor); });
        rembes.forEach((x, i) => { x.setAttribute('d', 'M' + CELAH[i] + ' ' + r1(bawah - 4) + 'q' + (i % 2 ? 8 : -8) + ' 22 0 44'); pudar(x, v.bocor); });
        geser(U.el, 56, 270); U.atur(v.td);
        const dp = 'M322 272C322 284 262 286 258 ' + r1(bawah + 2); geser(botol.el, 322, 272); pudar(botol.el, v.infus); pipa.setAttribute('d', dp); pudar(pipa, v.infus); selang.setAttribute('d', dp); pudar(selang, v.infus);
      }
    };
  }
};
