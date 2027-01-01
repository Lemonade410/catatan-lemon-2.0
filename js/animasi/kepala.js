/* Kepala dan leher yang dibelah dari samping, wajah menghadap kiri: hidung, mulut, pita suara, jalan napas, dan jalan makan. */
import { s, g, lengkung, pasang } from './lukis.js';

const LUAR = [[196, 12], [150, 18], [118, 40], [104, 68], [101, 88], [92, 104], [76, 121], [84, 131], [90, 134], [82, 143], [89, 149], [84, 157], [92, 165], [88, 178], [100, 192], [128, 200], [146, 214], [146, 244], [128, 270], [104, 306], [320, 306], [296, 268], [272, 244], [266, 210], [280, 176], [298, 128], [296, 76], [268, 34], [232, 14]];
const LIDAH = [[100, 160], [112, 149], [134, 146], [156, 152], [167, 168], [166, 186], [152, 194], [128, 190], [106, 178]];
export const JALAN = {
  hidung: [[86, 122], [110, 114], [146, 112], [172, 122], [181, 148], [181, 176]], mulut: [[78, 145], [104, 143], [140, 138], [168, 146], [180, 164], [180, 180]],
  napas: [[181, 176], [176, 196], [169, 212], [167, 236], [166, 268], [166, 306]], makan: [[181, 176], [190, 200], [194, 224], [196, 256], [198, 306]]
};
export function kepalaSamping() {
  const J = {};
  const suara = J.suara = s('path', { class: 'kp-suara' }), epi = J.epi = s('path', { class: 'kp-epi', d: 'M163 186C172 184 177 190 176 200C170 199 164 194 163 186Z' });
  const udara = [['hidung', 19], ['mulut', 9], ['napas', 20]].map(([k, w]) => s('path', { class: 'kp-udara-g', d: lengkung(JALAN[k]), 'stroke-width': w }));
  const el = g('kp', s('path', { class: 'an-kulit', d: lengkung(LUAR, true) }), s('path', { class: 'kp-mata', d: 'M107 87C110 91 117 92 122 88M108 74C113 70 120 70 125 73' }), s('path', { class: 'kp-mulut', d: lengkung([[92, 138], [100, 150], [98, 162], [104, 180], [126, 194], [150, 200], [166, 204], [198, 210], [200, 170], [196, 130], [178, 108], [146, 101], [112, 104], [96, 118]], true) }),
    s('path', { class: 'kp-makan', d: lengkung(JALAN.makan), 'stroke-width': 13 }), udara, s('path', { class: 'kp-tulang', d: 'M98 131C112 126 132 125 152 130C140 134 118 136 100 138Z' }), s('path', { class: 'kp-langit', d: 'M150 130C164 132 172 142 170 156' }), s('path', { class: 'kp-lidah', d: lengkung(LIDAH, true) }),
    s('path', { class: 'gigi', d: 'M93 137L100 137L98 145L94 145ZM94 151L99 151L100 160L95 160Z' }), [0, 1, 2, 3, 4, 5].map(i => s('path', { class: 'kp-cincin', d: 'M156 ' + (230 + i * 13) + 'C153 ' + (233 + i * 13) + ' 153 ' + (237 + i * 13) + ' 156 ' + (239 + i * 13) })), epi, suara);
  // buka: 0 menutup, 1 terbuka
  J.pita = k => pasang(suara, { d: 'M159 ' + 213 + 'L' + (168 - 5 * k) + ' ' + (210 - 2 * k) + 'M179 213L' + (170 + 5 * k) + ' ' + (210 - 2 * k) });
  J.pita(1);
  return { el, J };
}
// Selang yang muncul dari pangkal ke ujung. atur(0..1). kelas: warna isinya
export function selang(d, w, kelas) {
  const a = s('path', { class: 'sl-l', d, 'stroke-width': w, pathLength: 100, 'stroke-dasharray': '0 200' }), b = s('path', { class: 'sl-d ' + (kelas || ''), d, 'stroke-width': w - 4, pathLength: 100, 'stroke-dasharray': '0 200' });
  return { el: g(null, a, b), atur(k) { const t = Math.round(k * 1000) / 10; [a, b].forEach(x => { x.setAttribute('stroke-dasharray', t + ' 200'); x.style.visibility = k < 0.004 ? 'hidden' : ''; }); }, jalur: b };
}
