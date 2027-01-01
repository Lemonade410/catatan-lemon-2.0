/* Jantung dari depan, dengan pembuluh koronernya. Titik (0,0) di tengah gambar 360 x 300 digeser pemakainya. */
import { s, g, lengkung, aliran } from './lukis.js';

const BADAN = [[150, 88], [126, 92], [106, 110], [99, 138], [108, 166], [126, 190], [152, 214], [184, 238], [214, 257], [238, 262], [256, 247], [268, 216], [273, 180], [268, 146], [254, 120], [232, 104], [206, 98], [178, 94]];
const SERAMBI = [[150, 84], [126, 84], [104, 100], [96, 128], [104, 154], [124, 160], [146, 146], [158, 122], [160, 98]];
const TELINGA = [[236, 92], [254, 96], [264, 112], [258, 126], [242, 122], [230, 108]];
export const KORONER = {
  kiri: [[203, 98], [212, 110], [214, 130], [214, 152], [219, 178], [227, 206], [236, 232], [238, 248]],
  cabang1: [[214, 142], [230, 156], [244, 176], [252, 198]], cabang2: [[221, 188], [236, 200], [246, 218]], cabang3: [[215, 158], [204, 176], [196, 196]],
  lingkar: [[207, 103], [226, 108], [246, 122], [258, 146], [262, 172]],
  kanan: [[180, 96], [164, 106], [150, 128], [146, 152], [154, 176], [170, 196]], kananC: [[148, 162], [136, 172], [130, 182]]
};
// Daerah otot yang diberi makan pembuluh kiri depan, di bawah sumbatan
export const OTOT = [[207, 158], [228, 148], [250, 160], [263, 190], [262, 222], [252, 245], [236, 256], [214, 250], [192, 234], [184, 212], [194, 186]];
export const PUSAT_OTOT = [226, 206];

// polos: tanpa pembuluh koroner, untuk jantung yang digambar kecil
export function jantungLuar(polos) {
  const J = {}, lapis = g(null), atas = g(null);
  const k = Object.keys(KORONER).map(n => (J[n] = s('path', { class: 'nd', d: lengkung(KORONER[n]), 'stroke-width': n === 'kiri' ? 7 : n === 'kanan' ? 6 : n === 'lingkar' ? 4.6 : 3.4 })));
  const alir = ['kiri', 'kanan', 'lingkar'].map(n => (J['al' + n] = aliran(lengkung(KORONER[n]), { w: n === 'lingkar' ? 2 : 2.8, j: 12, d: 0.9 })));
  const el = g('jt', s('path', { class: 'jt-balik', d: 'M140-4V92', 'stroke-width': 26 }), s('path', { class: 'jt-nadi2', d: 'M196 104C192 70 176 52 186 32C196 12 232 10 246 34C254 50 254 78 252 112', 'stroke-width': 27 }),
    [[192, 24, 186], [213, 14, 214], [234, 20, 242]].map(([x, y, x2]) => s('path', { class: 'jt-nadi2', d: 'M' + x + ' ' + y + 'L' + x2 + '-6', 'stroke-width': 10 })),
    s('path', { class: 'jt-paru', d: 'M206 112C204 88 212 74 232 66C256 57 290 58 ' + (polos ? '306 66' : '380 74'), 'stroke-width': 24 }), s('path', { class: 'jt-telinga', d: lengkung(TELINGA, true) }),
    g('jt-badan', s('path', { class: 'jt-otot', d: lengkung(BADAN, true) }), lapis, s('path', { class: 'jt-serambi', d: lengkung(SERAMBI, true) }), polos ? null : [k, alir], atas));
  return { el, J, lapis, atas };
}
