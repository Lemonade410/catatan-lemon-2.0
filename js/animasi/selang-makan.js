/* Selang makan (NGT): hidung, tenggorokan, kerongkongan, lambung. Letaknya dicek dulu, dan kepala lebih tinggi saat diberi makan. */
import { s, g, geser, pudar, aliran, teks, label, lengkung, antara, lunak, r1 } from './lukis.js';
import { kepalaSamping, selang, JALAN } from './kepala.js';
import { ranjang } from './ranjang.js';

const K0 = 0.6, OX = 66, OY = -4, t = ([x, y]) => [x * K0 + OX, y * K0 + OY], T = P => P.map(t);
const LAMBUNG = [[184, 212], [203, 216], [215, 234], [210, 257], [188, 272], [162, 272], [146, 262], [150, 252], [166, 252], [178, 244], [179, 228]];
const KERONGKONG = T(JALAN.makan).concat([[185, 196], [186, 214]]);
const SELANG = [[44, 92], [44, 118], [62, 122], [84, 96], [102, 80]].concat(T([[86, 122], [110, 113], [146, 111], [172, 121], [182, 148], [183, 176], [190, 200], [194, 224], [196, 256], [198, 306]]), [[186, 200], [190, 226], [196, 246]]);

export default {
  id: 'selang-makan', judul: 'Selang makan lewat hidung', kotak: [0, 0, 360, 300], awal: {},
  langkah: [
    { id: 'telan', j: 'Jalan makan dan jalan napas berdekatan', t: 'Saat menelan, tubuh menutup jalan napas, jadi makanan turun lewat kerongkongan ke lambung.' },
    { id: 'salah', j: 'Kalau menelan tidak aman', t: 'Setelah stroke atau saat tidak sadar, makanan bisa salah masuk ke jalan napas. Akibatnya bisa radang paru.' },
    { id: 'masuk', ms: 3000, j: 'Jalan selangnya', t: 'Selang kecil yang lentur masuk lewat hidung, turun ke kerongkongan, sampai ke lambung. Pasien yang sadar diminta menelan untuk membantu selang turun.' },
    { id: 'cek', j: 'Letaknya dipastikan dulu', t: 'Sebelum dipakai, petugas memastikan ujung selang benar ada di lambung. Kadang perlu foto rontgen.' },
    { id: 'makan', j: 'Makanan masuk lewat selang', t: 'Makanan cair, minuman, dan obat langsung sampai di lambung tanpa harus ditelan.' },
    { id: 'tinggi', j: 'Kepala harus lebih tinggi', t: 'Naikkan kepala tempat tidur 30 sampai 45 derajat saat diberi makan dan sampai 1 jam sesudahnya. Kalau berbaring datar, makanan bisa naik dan masuk ke paru.' },
    { id: 'jaga', j: 'Jangan ditarik', t: 'Perhatikan tanda di selang dekat hidung. Kalau bergeser, atau pasien batuk dan sesak saat diberi makan, segera panggil perawat.' }
  ],
  lukis() {
    const K = kepalaSamping(), S = selang(lengkung(SELANG), 7), lb = s('path', { class: 'kp-lidah', d: lengkung(LAMBUNG, true) }), id = 'sm-lambung', isiL = s('path', { class: 'an-makan' });
    const badan = s('path', { class: 'an-kulit', d: lengkung([[128, 172], [112, 206], [108, 246], [116, 320], [270, 320], [274, 250], [270, 206], [263, 176], [240, 160], [190, 150]], true) });
    const makan = aliran(lengkung(T(JALAN.mulut).concat(KERONGKONG)), { w: 5, j: 17, d: 1, kelas: 'al--makan' }), salah = aliran(lengkung(T(JALAN.mulut).concat(T(JALAN.napas))), { w: 5, j: 17, d: 1, kelas: 'al--salah' }), lewat = aliran(lengkung(SELANG), { w: 2.6, j: 11, d: 0.7, kelas: 'al--makan' });
    const kantong = g(null, s('path', { class: 'an-garis', d: 'M44 14V6H20' }), s('path', { class: 'if-k', d: 'M30 16H58A5 5 0 0 1 63 21V66C63 78 52 80 48 84V92H40V84C36 80 25 78 25 66V21A5 5 0 0 1 30 16Z' }), s('path', { class: 'an-makan', d: 'M28 36H60V66C60 75 50 77 46 82H42C38 77 28 75 28 66Z' }));
    const cek = g(null, s('circle', { class: 'an-cek-b', r: 15 }), s('path', { class: 'an-cek', d: 'M-7 0L-2 6L8-6' })), tanda = s('path', { class: 'an-silang', d: 'M96 82L103 90' }), tT = label(70, 176, 'Tanda di selang', 98, 88), tL = label(280, 268, 'Lambung', 208, 256, 'start');
    const tK = label(276, 192, 'Jalan makan', 187, 190, 'start'), tN = label(276, 158, 'Jalan napas', 169, 172, 'start');
    const depan = g(null, badan, g({ transform: 'translate(' + OX + ' ' + OY + ') scale(' + K0 + ')' }, K.el), s('path', { class: 'kp-makan', d: lengkung([t([196, 256]), t([198, 306]), [185, 196], [186, 216]]), 'stroke-width': 8 }), lb, s('clipPath', { id }, s('path', { d: lengkung(LAMBUNG, true) })), g({ 'clip-path': 'url(#' + id + ')' }, isiL), makan, salah, S.el, lewat, kantong, tanda, cek, tT, tL, tK, tN);
    // berbaring datar dan setengah duduk
    const R = ranjang(), lbS = s('path', { class: 'kp-lidah', d: lengkung([[44, -6], [56, -10], [66, 2], [60, 14], [44, 15], [34, 8], [38, 0]], true) }), pipa = s('path', { class: 'kp-makan', 'stroke-width': 6, d: 'M62-2C84-6 104-3 128 0' }), naik = aliran('M50 4C64-4 84-6 104-3C116-2 122 0 130 2', { w: 5, j: 14, d: 0.9, kelas: 'al--salah' }), paruS = s('path', { class: 'pr', d: lengkung([[70, 8], [88, 7], [98, 12], [92, 19], [74, 20]], true) });
    R.dalam.append(paruS, pipa, lbS, naik);
    const tanda2 = g(null, s('circle', { class: 'an-cek-b', r: 19 }), s('path', { class: 'an-cek', d: 'M-9 0L-3 7L10-8' })), tanda3 = g(null, s('circle', { class: 'an-silang-b', r: 19 }), s('path', { class: 'an-silang', d: 'M-8-8L8 8M8-8L-8 8' })), namaR = teks(180, 30, '', 'an-t--label'), samping = g(null, R.el, tanda2, tanda3, namaR);
    const el = g(null, depan, samping);
    let baring = false;
    return {
      el,
      nilai(id) {
        const n = ['telan', 'salah', 'masuk', 'cek', 'makan', 'tinggi', 'jaga'].indexOf(id);
        return { makan: n === 0 ? 1 : 0, salah: n === 1 ? 1 : 0, selang: n >= 2 ? 1 : 0, cek: n === 3 ? 1 : 0, lewat: n === 4 ? 1 : 0, isi: [0.35, 0.2, 0.1, 0.1, 0.75, 0.75, 0.6][n], kantong: n >= 4 ? 1 : 0, samping: n === 5 ? 1 : 0, tanda: n === 6 ? 1 : 0, nama: n < 2 ? 1 : 0, tL: n === 2 || n === 3 ? 1 : 0 };
      },
      gambar(v) {
        pudar(depan, 1 - v.samping); pudar(samping, v.samping); baring = v.samping > 0.02;
        pudar(makan, v.makan); pudar(salah, v.salah); S.atur(v.selang); pudar(lewat, v.lewat); pudar(kantong, v.kantong); pudar(tanda, v.tanda); pudar(tT, v.tanda); pudar(tL, v.tL); pudar(tK, v.nama); pudar(tN, v.nama);
        geser(cek, 196, 236, 0.4 + 0.6 * v.cek); pudar(cek, v.cek);
        const y = r1(275 - 52 * v.isi); isiL.setAttribute('d', 'M140 ' + y + 'Q160 ' + (y - 4) + ' 180 ' + y + 'T220 ' + y + 'V280H140Z');
      },
      hidup(w) {
        if (!baring) return;
        const f = (w % 7) / 7, k = f < 0.4 ? 0 : f < 0.52 ? lunak(f, 0.4, 0.52) : f < 0.88 ? 1 : 1 - lunak(f, 0.88, 1);
        R.atur(antara(38, 3, k)); pudar(naik, lunak(k, 0.6, 1)); geser(tanda2, 312, 74); geser(tanda3, 312, 74); pudar(tanda2, 1 - lunak(k, 0.2, 0.5)); pudar(tanda3, lunak(k, 0.5, 0.8)); namaR.textContent = k < 0.5 ? 'Setengah duduk, 30 sampai 45 derajat' : 'Berbaring datar: bisa naik ke paru';
      }
    };
  }
};
