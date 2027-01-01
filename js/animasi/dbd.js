/* Demam berdarah: demam turun justru masuk masa kritis, cairan darah merembes, tanda bahaya, lalu pemulihan. */
import { s, g, geser, pudar, aliran, teks, label, lurus, acak, antara, lunak, orang, r1 } from './lukis.js';

const X0 = 44, LH = 42, xh = h => X0 + (h - 0.5) * LH;   // letak hari di grafik
const SUHU = [[0.55, 37], [0.95, 39.3], [1.5, 39.7], [2.2, 39.4], [2.9, 39.6], [3.4, 38.9], [3.9, 37.7], [4.5, 37.1], [5.3, 36.9], [6.2, 36.8], [7.2, 36.7]], ys = t => 104 - (t - 36.5) * 22;
const YC = 222, H = 32;
const sel = () => g(null, s('circle', { class: 'sd-m', r: 8.5 }), s('path', { class: 'sd-m2', d: 'M-3.500-1.500A4 4 0 0 1 3-2.500' }));

export default {
  id: 'dbd', judul: 'Demam berdarah', kotak: [0, 0, 360, 300], awal: {},
  langkah: [
    { id: 'demam', j: 'Hari 1 sampai 3: demam tinggi', t: 'Virus dengue dari gigitan nyamuk membuat demam tinggi mendadak, pegal, dan nyeri kepala. Pembuluh darah masih rapat.' },
    { id: 'turun', ms: 1800, j: 'Demam turun, belum tentu sembuh', t: 'Hari ke-3 sampai ke-5, demam biasanya turun. Justru ini masa paling berbahaya, namanya fase kritis.' },
    { id: 'rembes', ms: 1600, j: 'Cairan darah merembes', t: 'Di masa ini dinding pembuluh jadi bocor. Cairan darah keluar, darah yang tersisa mengental, dan tekanan darah bisa turun sampai syok.' },
    { id: 'trombosit', j: 'Jadi mudah berdarah', t: 'Trombosit, sel yang menutup luka, ikut turun. Bisa muncul mimisan, gusi berdarah, atau bintik merah di kulit.' },
    { id: 'bahaya', j: 'Segera ke IGD kalau', t: 'Nyeri perut hebat, muntah terus, perdarahan, gelisah atau lemas sekali, tangan dan kaki dingin, atau tidak kencing lebih dari 6 jam.' },
    { id: 'pulih', ms: 2200, j: 'Fase pemulihan', t: 'Setelah masa kritis lewat, cairan kembali masuk ke pembuluh. Nafsu makan kembali dan kencing banyak. Itu tanda baik.' }
  ],
  lukis() {
    const a = acak(5), demam = s('path', { class: 'gr-demam' }), titik = s('circle', { class: 'gr-titik', r: 7 }), bahaya = s('rect', { class: 'gr-bahaya', x: xh(2.6), y: 18, width: LH * 2.8, height: 100, rx: 10 }), tK = teks(xh(4), 34, 'Fase kritis', 'an-t--bahaya');
    const grafik = g(null, bahaya, s('path', { class: 'gr-sumbu', d: 'M' + X0 + ' 20V118H342' }), [1, 2, 3, 4, 5, 6, 7].map(h => teks(xh(h), 136, h, 'an-t--kecil')), teks(18, 136, 'Hari', 'an-t--kecil'), teks(16, 46, 'Suhu', 'an-t--kecil'), demam, titik, tK);
    const isi = s('path', { class: 'pb-plasma', d: 'M-10 ' + (YC - H) + 'H370V' + (YC + H) + 'H-10Z' }), dd = [-1, 1].map(k => Array.from({ length: 8 }, (_, i) => s('path', { class: 'pb-tebal', 'stroke-width': 9, 'stroke-linecap': 'round' })));
    // sel darah merah: 22 butir; yang cair keluar, selnya tetap di dalam, jadi jaraknya merapat
    const merah = Array.from({ length: 30 }, (_, i) => ({ x: (i * 13.5 + a() * 8) % 380 - 10, y: (a() - 0.5) * 1.5, v: 18 + a() * 8, muncul: i < 16 ? 0 : 1, el: sel() }));
    const trombo = Array.from({ length: 16 }, (_, i) => ({ x: (i * 24 + a() * 10) % 380 - 10, y: (a() - 0.5) * 1.5, v: 24 + a() * 6, tinggal: i % 5 === 0, el: s('path', { class: 'sd-t', d: 'M0-4.500L4 0L0 4.500L-4 0Z' }) }));
    const keluar = Array.from({ length: 7 }, (_, i) => ({ x: 24 + i * 52, k: i % 2 ? 1 : -1, el: aliran('', { w: 6.5, j: 17, d: 1.1 + 0.08 * i, kelas: 'al--plasma' }) }));
    const bawah = g(null, isi, merah.map(x => x.el), trombo.map(x => x.el), dd, keluar.map(x => x.el)), tT = label(300, 168, 'Trombosit', 268, 214);
    // tanda bahaya di badan
    const O = orang(), B = [[128, 52, 'Gelisah, lemas', 180, 68, 'end'], [232, 84, 'Mimisan,|gusi berdarah', 184, 78, 'start'], [124, 150, 'Nyeri perut|hebat', 176, 146, 'end'], [236, 156, 'Muntah terus', 184, 126, 'start'], [118, 214, 'Tangan dingin', 139, 158, 'end'], [236, 222, 'Tidak kencing|lebih dari 6 jam', 186, 178, 'start']].map(x => label(...x));
    const badan = g(null, g({ transform: 'translate(180 284) scale(2.35)', class: 'or-polos' }, O.el), B), el = g(null, grafik, bawah, tT, badan);
    let kini = { rembes: 0, trombo: 1 };
    return {
      el,
      nilai(id) {
        const n = ['demam', 'turun', 'rembes', 'trombosit', 'bahaya', 'pulih'].indexOf(id);
        return { hari: [3, 4.4, 4.7, 5, 5, 7.1][n], kritis: n >= 1 && n <= 3 ? 1 : 0, rembes: [0, 0.25, 1, 0.8, 0.8, 0][n], kental: [0, 0.1, 1, 0.9, 0.9, 0][n], trombo: [1, 0.8, 0.45, 0, 0, 0.9][n], tT: n === 3 ? 1 : 0, badan: n === 4 ? 1 : 0, masuk: n === 5 ? 1 : 0 };
      },
      gambar(v) {
        kini = v;
        pudar(grafik, 1 - v.badan); pudar(bawah, 1 - v.badan); pudar(badan, v.badan); pudar(tT, v.tT);
        const L = []; for (let h = 0.55; h < v.hari; h += 0.05) { let i = 0; while (i < SUHU.length - 2 && h > SUHU[i + 1][0]) i++; const [h1, t1] = SUHU[i], [h2, t2] = SUHU[i + 1]; L.push([xh(h), ys(antara(t1, t2, lunak(h, h1, h2)))]); }
        demam.setAttribute('d', lurus(L)); const z = L[L.length - 1]; geser(titik, z[0], z[1]); pudar(bahaya, v.kritis); pudar(tK, v.kritis);
        dd.forEach((D, b) => D.forEach((x, i) => { const lebar = 50, celah = 5 * Math.max(v.rembes, v.masuk * 0.6), x1 = i * lebar - 28 + celah, x2 = (i + 1) * lebar - 28 - celah, y = YC + (b ? 1 : -1) * (H + 1); x.setAttribute('d', 'M' + r1(x1) + ' ' + y + 'H' + r1(x2)); }));
        keluar.forEach(x => { const y = YC + x.k * (H - 6), y2 = YC + x.k * (H + 34), d = v.masuk > 0.5 ? [y2, y] : [y, y2]; x.el.setAttribute('d', 'M' + (x.x - 2) + ' ' + d[0] + 'V' + d[1]); pudar(x.el, Math.max(lunak(v.rembes, 0.15, 0.7), v.masuk)); });
      },
      hidup(t) {
        merah.forEach(m => { const x = (m.x + t * m.v * antara(1, 0.45, kini.kental)) % 384 - 12; geser(m.el, x, YC + m.y * (H - 8), 1); pudar(m.el, m.muncul ? kini.kental : 1); });
        trombo.forEach(m => { geser(m.el, (m.x + t * m.v) % 384 - 12, YC + m.y * (H - 7), 1); pudar(m.el, m.tinggal ? 1 : kini.trombo); });
      }
    };
  }
};
