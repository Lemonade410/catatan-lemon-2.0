/* Infus pembuluh besar (CVC): kenapa bukan di tangan, jalannya dari leher, dada, atau lipat paha, dan cara menjaganya. */
import { s, g, geser, pudar, aliran, teks, label, lensa, pembuluh, lengkung, antara, lunak, r1 } from './lukis.js';
import { badanDepan } from './badan.js';
import { selang } from './kepala.js';
import { infus } from './alat-bantu.js';

const X = 140;
const VENA = [[[X, 138], [X - 3, 118], [X - 4, 104]], [[X - 4, 104], [X - 11, 88], [X - 15, 62]], [[X - 4, 104], [X + 8, 96], [X + 14, 62]], [[X - 4, 104], [X - 30, 98], [X - 52, 108], [X - 64, 138], [X - 72, 176], [X - 74, 192]], [[X - 4, 104], [X + 24, 97], [X + 50, 108], [X + 62, 138], [X + 70, 176], [X + 72, 192]], [[X, 138], [X + 1, 180], [X, 232]], [[X, 232], [X - 14, 254], [X - 20, 306]], [[X, 232], [X + 14, 254], [X + 20, 306]]];
const JALUR = { l: [[30, 30], [72, 34], [108, 44], [X - 13, 70], [X - 10, 90], [X - 4, 106], [X - 2, 126]], d: [[30, 30], [50, 48], [72, 78], [X - 34, 99], [X - 18, 101], [X - 5, 107], [X - 2, 126]], p: [[30, 30], [24, 120], [34, 220], [66, 282], [X - 19, 278], [X - 13, 254], [X - 1, 230], [X, 196]] };
const TEMPAT = { l: 'leher', d: 'dada atas, di bawah tulang selangka', p: 'lipat paha' };

export default {
  id: 'infus-pusat', judul: 'Infus pembuluh besar', kotak: [0, 0, 360, 300],
  opsi: [{ k: 'di', l: 'Tempat', p: [['l', 'Leher'], ['d', 'Dada atas'], ['p', 'Lipat paha']] }], awal: { di: 'l' },
  langkah: [
    { id: 'kecil', j: 'Infus biasa di tangan', t: 'Infus biasa dipasang di pembuluh kecil di tangan atau lengan. Untuk banyak obat dan cairan, ini sudah cukup.' },
    { id: 'rusak', j: 'Obat keras perlu pembuluh besar', t: 'Beberapa obat, seperti penaik tekanan darah, bisa merusak pembuluh kecil dan kulit di sekitarnya. Di pembuluh besar, obat cepat tercampur dengan darah yang deras.' },
    { id: 'pasang', ms: 2800, j: 'Jalan selangnya', t: o => 'Selang dimasukkan lewat ' + TEMPAT[o.di] + '. Kulitnya dibius dulu, alatnya steril, dan dibantu USG kalau tersedia.' },
    { id: 'ujung', j: o => (o.di === 'p' ? 'Ujungnya di pembuluh besar perut' : 'Ujungnya di dekat jantung'), t: o => (o.di === 'p' ? 'Di sini alirannya deras, jadi obat langsung terbawa dan tercampur darah.' : 'Di sini alirannya paling deras. Biasanya dilakukan foto rontgen dada untuk memastikan letaknya dan memeriksa paru.') },
    { id: 'pakai', j: 'Dipakai untuk apa', t: 'Untuk obat penaik tekanan darah, cairan dalam jumlah banyak, beberapa obat sekaligus, atau nutrisi lewat infus.' },
    { id: 'jaga', j: 'Jaga tetap bersih', t: 'Jangan menyentuh, membasahi, atau menarik selangnya. Segera panggil perawat kalau ada darah merembes, kulit merah dan bengkak, atau pasien demam dan sesak.' }
  ],
  lukis() {
    const B = badanDepan(X, 410, 4.2), vena = VENA.map((v, i) => s('path', { class: 'vn', d: lengkung(v), 'stroke-width': [15, 9, 9, 6, 6, 13, 9, 9][i] })), jt = g({ transform: 'translate(' + (X + 8) + ' 148)' }, s('path', { class: 'jt-otot', d: 'M-20-10C-22-24-6-30 2-22C12-30 28-22 26-4C24 12 14 22 4 26C-10 20-20 6-20-10Z' }));
    const S = {}; for (const k in JALUR) S[k] = Object.assign(selang(lengkung(JALUR[k]), 7), { alir: aliran(lengkung(JALUR[k]), { w: 2.8, j: 11, d: 0.7, kelas: 'al--air' }) });
    const kantong = infus(), masuk = { l: [X - 13, 70], d: [X - 34, 99], p: [X - 19, 278] }, plester = {}; for (const k in masuk) plester[k] = g({ transform: 'translate(' + masuk[k] + ')' }, s('rect', { class: 'pl', x: -12, y: -9, width: 24, height: 18, rx: 4 }));
    const tangan = g(null, s('path', { class: 'sl-l', 'stroke-width': 5, d: 'M30 30C24 90 30 150 ' + (X - 74) + ' 186' }), s('path', { class: 'sl-d', 'stroke-width': 2, d: 'M30 30C24 90 30 150 ' + (X - 74) + ' 186' }));
    // lensa: pembuluh kecil yang teriritasi, lalu pembuluh besar
    const W = pembuluh(54), panas = s('path', { class: 'vn-panas' }), butir = [-1, 0, 1].map((y, i) => ({ y, el: aliran('', { w: 6, j: 19, d: 0.9 + i * 0.1, kelas: 'al--vena' }) })), obat = aliran('', { w: 5.5, j: 15, d: 0.7, kelas: 'al--obat' }), ujung = g(null, s('path', { class: 'sl-l', 'stroke-width': 11, d: 'M-60-26L-22-2' }), s('path', { class: 'sl-d', 'stroke-width': 7, d: 'M-60-26L-22-2' }));
    const L = lensa(54, s('rect', { class: 'an-jaringan', x: -56, y: -56, width: 112, height: 112 }), panas, W.el, butir.map(x => x.el), ujung, obat), tL = teks(0, 0, '', 'an-t--kecil');
    const tJ = label(296, 226, 'Jantung', X + 30, 150, 'start'), el = g(null, B.el, vena, jt, tangan, Object.values(S).map(x => [x.el, x.alir]), Object.values(plester), kantong.el, L.el, tL, tJ);
    return {
      el,
      nilai(id, o) {
        const n = ['kecil', 'rusak', 'pasang', 'ujung', 'pakai', 'jaga'].indexOf(id), v = { besar: n >= 2 ? 1 : 0, iritasi: n === 1 ? 1 : 0, lensa: n === 5 ? 0 : 1, tangan: n < 2 ? 1 : 0, alir: n >= 4 ? 1 : 0, kantong: n === 2 || n === 3 ? 0 : 1, tJ: n === 5 || (n === 3 && o.di === 'p') ? 0 : n === 3 ? 1 : 0 };
        for (const k in JALUR) { v['s' + k] = n >= 2 && o.di === k ? 1 : 0; v['p' + k] = n >= 3 && o.di === k ? 1 : 0; }
        return v;
      },
      gambar(v, o) {
        for (const k in JALUR) { S[k].atur(v['s' + k]); pudar(S[k].alir, v.alir * lunak(v['s' + k], 0.9, 1)); pudar(plester[k], v['p' + k]); }
        pudar(tangan, v.tangan); geser(kantong.el, 30, 62, 0.72); pudar(kantong.el, v.kantong);
        const r = antara(13, 34, v.besar); W.gambar(() => -r, () => r, antara(3.5, 6, v.besar)); W.isi.setAttribute('class', 'vn-isi'); panas.setAttribute('d', 'M-56 ' + r1(-r - 12) + 'H56V' + r1(r + 12) + 'H-56Z'); pudar(panas, v.iritasi);
        butir.forEach(x => { x.el.setAttribute('d', 'M-54 ' + r1(x.y * r * 0.58) + 'H54'); }); obat.setAttribute('d', v.besar > 0.5 ? 'M-20-1C0 4 20 ' + r1(r * 0.3) + ' 54 ' + r1(r * 0.1) : 'M-20-1H54'); pudar(obat, v.lensa);
        const T = JALUR[o.di], u = T[T.length - 1], x = antara(X - 72, u[0] + 3, v.besar), y = antara(186, u[1], v.besar);
        L.letak(298, 92, x, y, 0.6 + 0.4 * v.lensa); pudar(L.el, v.lensa); pudar(tL, v.lensa); tL.setAttribute('x', 298); tL.setAttribute('y', 164); tL.textContent = v.besar > 0.5 ? 'Pembuluh besar' : 'Pembuluh kecil';
        pudar(tJ, v.tJ);
      }
    };
  }
};
