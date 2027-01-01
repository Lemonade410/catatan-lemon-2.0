/* Selang napas: lewat mulut dan di antara pita suara, balonnya dikembangkan, lalu mesin membantu napas. Karena itu pasien tidak bisa bersuara. */
import { s, g, geser, pudar, aliran, teks, label, lensa, lengkung, cermin, lunak, r1 } from './lukis.js';
import { kepalaSamping, selang, JALAN } from './kepala.js';

const PARU = [[8, -36], [20, -34], [32, -14], [37, 12], [36, 30], [22, 32], [10, 24], [6, 4], [6, -18]];
const TUBUH = lengkung([[36, 196], [40, 168], [58, 148], [84, 144], [112, 141], [142, 137], [167, 146], [179, 166], [177, 190], [170, 212], [167, 238], [166, 262]]);

export default {
  id: 'selang-napas', judul: 'Selang napas dan mesin bantu napas', kotak: [0, 0, 360, 300], awal: {},
  langkah: [
    { id: 'napas', j: 'Jalan napas yang biasa', t: 'Udara masuk lewat hidung atau mulut, melewati pita suara, lalu ke paru. Saat bicara, udara yang keluar menggetarkan pita suara.' },
    { id: 'lemah', j: 'Kenapa perlu dibantu', t: 'Kalau pasien tidak sadar atau terlalu lelah, napasnya tidak cukup dan oksigennya turun. Mesin memberi waktu sampai penyebabnya teratasi.' },
    { id: 'masuk', ms: 2600, j: 'Selang dimasukkan', t: 'Pasien diberi obat tidur lebih dulu, jadi tidak merasakan prosesnya. Selang masuk lewat mulut, melewati pita suara, sampai saluran napas utama.' },
    { id: 'balon', j: 'Balon kecil dikembangkan', t: 'Balon di ujung selang mencegah udara bocor, dan membantu menahan ludah atau muntahan supaya tidak masuk ke paru.' },
    { id: 'mesin', j: 'Mesin membantu napas', t: 'Ventilator mendorong udara dan oksigen ke paru. Saat pasien membaik, bantuannya dikurangi pelan-pelan sampai bisa bernapas sendiri.' },
    { id: 'suara', j: 'Belum bisa bicara', t: 'Selang lewat di antara pita suara, jadi pasien tidak bisa bersuara. Pasien mungkin masih mendengar. Setelah selang dilepas, suara bisa serak beberapa hari.' }
  ],
  lukis() {
    const K = kepalaSamping(), T = selang(TUBUH, 13), balon = s('ellipse', { class: 'sl-balon', cx: 166.5, cy: 246, ry: 11 });
    const udara = ['hidung', 'napas'].map(k => aliran(lengkung(JALAN[k]), { w: 5, j: 18, d: 1.2, kelas: 'al--air' })), dalam = aliran(TUBUH, { w: 4, j: 17, d: 0.9, kelas: 'al--air' });
    const paru = [1, -1].map(a => s('path', { class: 'pr', d: lengkung(a > 0 ? PARU : cermin(PARU), true) })), kembang = g(null, paru), L = lensa(50, s('path', { class: 'kp-udara-g', 'stroke-width': 9, d: 'M0-52V-26M0-28C2-16 12-12 18-4M0-28C-2-16-12-12-18-4' }), kembang, s('path', { class: 'pr-g', 'stroke-width': 3, d: 'M0-28C2-16 12-12 20 2M0-28C-2-16-12-12-20 2' }));
    const layar = s('path', { class: 'ms-garis' }), mesin = g(null, s('path', { class: 'sl-l', d: 'M36 196C34 206 34 208 34 214', 'stroke-width': 11 }), s('path', { class: 'sl-d', d: 'M36 196C34 206 34 208 34 214', 'stroke-width': 7 }), s('rect', { class: 'ms', x: 8, y: 214, width: 92, height: 70, rx: 9 }), s('rect', { class: 'ms-layar', x: 16, y: 222, width: 76, height: 36, rx: 4 }), layar, [0, 1, 2].map(i => s('circle', { class: 'an-air', cx: 26 + i * 18, cy: 271, r: 5 })));
    const tS = label(222, 176, 'Pita suara', 181, 210, 'start'), tB = label(222, 176, 'Balon', 178, 244, 'start'), tM = teks(54, 297, 'Ventilator', 'an-t--kecil');
    const el = g(null, K.el, udara, T.el, dalam, balon, mesin, L.el, tS, tB, tM);
    let kini = {};
    return {
      el,
      nilai(id) {
        const n = ['napas', 'lemah', 'masuk', 'balon', 'mesin', 'suara'].indexOf(id);
        return { sendiri: [1, 0.28, 0, 0, 0, 0][n], selang: n >= 2 ? 1 : 0, balon: n >= 3 ? 1 : 0, mesin: n >= 4 ? 1 : 0, tS: n === 0 || n === 5 ? 1 : 0, tB: n === 3 ? 1 : 0, lensa: n === 5 ? 0 : 1 };
      },
      gambar(v) {
        kini = v;
        T.atur(v.selang); pudar(balon, v.balon); balon.setAttribute('rx', r1(3 + 9.5 * v.balon)); pudar(mesin, v.mesin); pudar(tM, v.mesin); pudar(dalam, v.mesin);
        udara.forEach(x => { x.style.opacity = r1(lunak(v.sendiri, 0, 0.6)); x.style.setProperty('--d', (1.2 + 2 * (1 - v.sendiri)).toFixed(1) + 's'); });
        L.letak(304, 236, 176, 292, 0.6 + 0.4 * v.lensa); pudar(L.el, v.lensa); pudar(tS, v.tS); pudar(tB, v.tB);
      },
      hidup(t) {
        // satu tarikan 4 detik: 1,3 detik masuk, sisanya keluar
        const f = (t % 4) / 4, tiup = f < 0.33 ? lunak(f, 0, 0.33) : 1 - lunak(f, 0.36, 0.75), kuat = Math.max(kini.sendiri, kini.mesin);
        geser(kembang, 0, 0, 0.84 + 0.2 * tiup * kuat);
        K.J.pita(kini.selang > 0.6 ? 1 : 0.45 + 0.5 * tiup);
        const P = []; for (let i = 0; i <= 36; i++) { const u = (i / 36 * 2 + t / 4) % 1, y = u < 0.33 ? lunak(u, 0, 0.06) * 20 : 20 * (1 - lunak(u, 0.33, 0.45)); P.push((18 + i * 2) + ' ' + r1(252 - y)); } layar.setAttribute('d', 'M' + P.join('L'));
      }
    };
  }
};
