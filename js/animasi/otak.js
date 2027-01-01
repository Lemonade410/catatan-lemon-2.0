/* Otak yang dipotong tegak dan dilihat dari depan, jadi sisi kanan pasien ada di kiri gambar (sama seperti CT scan).
   Semua bagian berupa titik. Gumpalan darah mendorong titik-titik itu, sedangkan tulang kepala diam: karena itu otaknya tampak bergeser. */
import { s, g, lengkung, lurus, cermin, gumpal, pudar, aliran, jepit, lunak, r1 } from './lukis.js';

const PX = 96, PY = 112, ATAS = 84, BAWAH = 100, RAD = Math.PI / 180;
const tepi = (t, f = 1) => [PX * f * Math.sin(t * RAD), PY - (Math.abs(t) <= 90 ? ATAS : BAWAH) * f * Math.cos(t * RAD)];   // t: derajat dari puncak
const rentang = (a, b, n) => Array.from({ length: n }, (_, i) => a + (b - a) * i / (n - 1));

/* ---------- Titik-titik belahan di x positif. Belahan satunya cermin ---------- */
const LEKUK = [20, 39, 57, 75, 108];   // letak lekukan permukaan otak (derajat)
const LUAR = rentang(3, 121, 60).map(t => tepi(t, 0.975 - 0.05 * Math.max(...LEKUK.map(l => Math.exp(-(((t - l) / 2.6) ** 2))))));
const DASAR = [[72, 167], [58, 168], [44, 165], [33, 161], [25, 155], [21, 148], [14, 142], [6, 139], [0, 138]];
const TENGAH = [[0, 130], [0, 118], [0, 104], [0, 90], [0, 74], [0, 56], [0, 40]];
const BELAHAN = LUAR.concat(DASAR, TENGAH);
const SULKUS = LEKUK.filter(l => l < 100).map((l, i) => [tepi(l, 0.935), tepi(l + (i % 2 ? 2 : -2), 0.83), tepi(l + (i % 2 ? 5 : -3), 0.72)]);
const SILVIUS = [[90, 124], [78, 120], [68, 113], [62, 102]], SILVIUS2 = [[68, 113], [63, 124], [65, 134]];
const TEMPORAL = [[78, 146], [66, 143], [57, 147]];
const VENTRIKEL = [[4, 89], [13, 84], [26, 86], [36, 95], [37, 103], [31, 103], [22, 96], [13, 97], [7, 104], [4, 100]];
const VENTRIKEL3 = [[0, 110], [2.6, 118], [2.2, 128], [0, 134], [-2.2, 128], [-2.6, 118]];
const TALAMUS = [[6, 112], [15, 108], [23, 114], [23, 125], [15, 131], [6, 128]];
const INTI = [[31, 108], [38, 101], [46, 104], [51, 116], [48, 129], [39, 133], [32, 124]];
const KORPUS = [[-34, 88], [-22, 80], [0, 76], [22, 80], [34, 88]];
const BATANG = [[-13, 138], [-17, 149], [-21, 160], [-22, 170], [-18, 182], [-12, 194], [-9, 208], [-8, 226], [-8, 262], [8, 262], [8, 226], [9, 208], [12, 194], [18, 182], [22, 170], [21, 160], [17, 149], [13, 138]];
const KECIL = rentang(0, 340, 18).map(t => [44 + 33 * Math.cos(t * RAD), 187 + 16 * Math.sin(t * RAD)]);
const KECIL_G = [[[16, 184], [44, 178], [74, 182]], [[15, 189], [44, 187], [76, 189]], [[19, 194], [44, 196], [70, 196]]];
/* Pembuluh nadi: pangkal dari leher, cabang tengah ke samping, cabang kecil ke inti otak, cabang depan ke atas */
const NADI = { pangkal: [[17, 300], [18, 262], [24, 226], [22, 190], [17, 164], [15, 149]], tengah: [[15, 149], [29, 148], [45, 148], [60, 141], [66, 127], [62, 114], [70, 102], [80, 88]], tengah2: [[66, 127], [76, 127], [85, 134]], depan: [[15, 149], [6, 143], [3.500, 128], [3.500, 104], [3.500, 80], [5, 60], [9, 45]], halus: [[40, 148], [41, 138], [40, 127], [43, 115]], halus2: [[33, 148], [33, 138], [34, 126]] };
export const LETAK_PERDARAHAN = [42, 117];

const KULIT = [[0, 12], [46, 18], [87, 42], [111, 90], [112, 140], [103, 184], [86, 224], [58, 254], [42, 268], [40, 284], [44, 300]];

export function otakDepan() {
  const J = {}, P = {};   // P: nama -> [elemen, titik, tertutup]
  const tambah = (n, kelas, titik, tutup, w) => { const el = s('path', { class: kelas, 'stroke-width': w || null }); P[n] = [el, titik, tutup]; return el; };
  const dua = (n, kelas, titik, tutup, w) => [tambah(n + 'ki', kelas, titik, tutup, w), tambah(n + 'ka', kelas, cermin(titik), tutup, w)];
  const kulit = lengkung(KULIT) + 'L-44 300' + lengkung(cermin(KULIT).reverse()).slice(0).replace(/^M/, 'L');
  const belahan = dua('blh', 'ot-b', BELAHAN, true), nadi = g('ot-nadi', ['pangkal', 'depan', 'tengah', 'tengah2', 'halus', 'halus2'].map(k => dua(k, 'nd', NADI[k], false, k === 'pangkal' ? 8 : k === 'tengah' ? 5 : k === 'halus' ? 2.4 : k === 'halus2' ? 2 : 3.2)));
  const alir = g('ot-alir', ['pangkal', 'tengah', 'depan'].map(k => [1, -1].map(a => { const el = aliran('', { w: k === 'pangkal' ? 3.6 : 2.4, j: k === 'pangkal' ? 13 : 10, d: k === 'pangkal' ? 0.9 : 1 }); P['al' + k + a] = [el, a > 0 ? NADI[k] : cermin(NADI[k]), false]; J['al' + k + a] = el; return el; })));
  const darah = [1, -1].map(() => s('path', { class: 'ot-hem' })), tambahan = g(null), lapis = g(null);   // lapis: di atas belahan otak, di bawah garis lekuknya
  const pusat = g({ transform: 'translate(180 0)' },
    s('path', { class: 'an-kulit', d: kulit + 'Z' }), [1, -1].map(a => s('ellipse', { class: 'an-kulit', cx: a * 113, cy: 148, rx: 11, ry: 20 })),
    s('path', { class: 'ot-tulang', d: lurus(rentang(-171, 171, 90).map(t => { const p = tepi(t, 1); const q = tepi(t, 1.052); return [q[0] || p[0], q[1]]; })), 'stroke-width': 9 }),
    s('path', { class: 'ot-rongga', d: lurus(rentang(-180, 180, 90).map(t => tepi(t)), true) }),
    tambah('btg', 'ot-batang', BATANG, true), dua('kcl', 'ot-kecil', KECIL, true), KECIL_G.map((x, i) => dua('kg' + i, 'ot-g', x, false, 1.6)),
    belahan, lapis, SULKUS.map((x, i) => dua('sl' + i, 'ot-g ot-sulkus', x, false, 2.6)), dua('sv', 'ot-g', SILVIUS, false, 2.8), dua('sv2', 'ot-g', SILVIUS2, false, 2.4), dua('tp', 'ot-g', TEMPORAL, false, 2.4),
    dua('int', 'ot-inti', INTI, true), dua('tal', 'ot-inti', TALAMUS, true), tambah('krp', 'ot-korpus', KORPUS, false, 7), dua('vt', 'ot-cair', VENTRIKEL, true), tambah('v3', 'ot-cair', VENTRIKEL3, true),
    tambah('grs', 'ot-belah', [[0, 31], [0, 44], [0, 58], [0, 72]], false, 2.6), tambahan, nadi, alir, darah);
  const bentuk = gumpal(1, 77, 0.15, 12);
  let arus = [0, 0, 0];
  /* Titik sejauh d dari pusat gumpalan berjari-jari R terdorong ke akar(d² + R²): luas jaringannya tetap. Makin dekat ke tulang, makin tidak bisa bergerak */
  function dorong(p) {
    let [x, y] = p;
    const rho = Math.hypot(x / PX, (y - PY) / (y < PY ? ATAS : BAWAH)), w = (1 - lunak(rho, 0.55, 0.97)) * (1 - lunak(y, 148, 182));   // tenda otak kecil menahan dorongan ke bawah
    let dx = 0, dy = 0;
    [1, -1].forEach((a, i) => {
      const R = arus[i] * 1.22;
      if (R < 0.5) return;
      const ux = x - a * LETAK_PERDARAHAN[0], uy = y - LETAK_PERDARAHAN[1], d = Math.hypot(ux, uy) || 0.01, k = (Math.sqrt(d * d + R * R) - d) / d * w;
      dx += ux * k; dy += uy * k * 0.8;
      if (arus[2] > 0) { dx -= a * 13 * arus[2] * Math.exp(-(((x - a * 24) / 16) ** 2) - ((y - 152) / 14) ** 2); dy += arus[2] * (17 * Math.exp(-(((x - a * 22) / 20) ** 2) - ((y - 152) / 18) ** 2) + 7 * Math.exp(-((x / 20) ** 2) - ((y - 166) / 30) ** 2)); dx -= a * 7 * arus[2] * Math.exp(-((x / 24) ** 2) - ((y - 158) / 18) ** 2); }
    });
    return [x + dx, y + dy];
  }
  return {
    el: pusat, P, J, tambahan, lapis, dorong,
    bagian: n => P[n][0],
    // v: { ki, ka: jari-jari gumpalan di sisi kiri/kanan pasien, turun: 0..1 otak terdorong ke bawah }
    gambar(v) {
      arus = [v.ki || 0, v.ka || 0, v.turun || 0];
      for (const n in P) { const [el, T, tutup] = P[n], Q = T.map(dorong); el.setAttribute('d', T === BELAHAN || el.classList.contains('ot-b') || el.classList.contains('ot-batang') ? lengkung(Q, tutup, 0.15) : lengkung(Q, tutup)); }
      darah.forEach((el, i) => { const R = arus[i], a = i ? -1 : 1; pudar(el, R > 0.6 ? 1 : 0); if (R > 0.6) el.setAttribute('d', lengkung(bentuk.map(([x, y]) => [a * LETAK_PERDARAHAN[0] + x * R * 0.92, LETAK_PERDARAHAN[1] + y * R * 1.08]), true)); });
      P.btg[0].style.setProperty('--tekan', Math.round(arus[2] * 55) + '%');
      ['ki', 'ka'].forEach((k, i) => SULKUS.forEach((_, n) => { P['sl' + n + k][0].style.opacity = r1(1 - 0.6 * jepit((arus[i] - 14) / 20)); }));
    }
  };
}
export { tepi };
