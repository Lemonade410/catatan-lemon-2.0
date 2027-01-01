/* Gagal jantung: pompa melemah, darah mengantre di paru, cairan merembes, lebih sesak saat berbaring, kaki bengkak, lalu obat pengeluar cairan. */
import { s, g, geser, pudar, aliran, teks, label, lensa, lengkung, cermin, antara, lunak, pasang, r1 } from './lukis.js';
import { jantungLuar } from './jantung.js';
import { ranjang } from './ranjang.js';

const PARU = [[21, 52], [42, 62], [62, 90], [74, 130], [78, 172], [66, 193], [46, 187], [34, 178], [26, 158], [19, 134], [17, 106], [17, 76]];
const BADAN = [[24, -10], [26, 22], [44, 34], [84, 44], [106, 64], [112, 100], [104, 150], [96, 200], [92, 250], [94, 310]];
const KX = 148;   // garis tengah badan
// Kaki dari samping: biasa dan bengkak
const KAKI = [[-15, -62], [-15, -30], [-15, -4], [-16, 12], [-8, 20], [14, 20], [34, 20], [40, 13], [32, 6], [16, 1], [11, -10], [12, -32], [13, -62]];
const KAKI_B = [[-24, -62], [-25, -32], [-25, -8], [-23, 12], [-12, 21], [14, 21], [38, 21], [47, 11], [39, -2], [24, -10], [21, -20], [22, -36], [21, -62]];
// Paru dari samping di dalam badan yang berputar di panggul: [jauh dari panggul, ke arah dada]
const SAMPING = [[40, -15], [58, -17], [78, -15], [92, -6], [96, 4], [84, 13], [62, 15], [44, 12], [36, 0]];
const ISI = (() => { const L = []; for (let x = 36; x <= 96; x += 3) for (let y = -17; y <= 15; y += 2.5) if (((x - 66) / 31) ** 2 + (y / 17) ** 2 < 1) L.push([x, y]); return L; })();

export default {
  id: 'gagal-jantung', judul: 'Gagal jantung', kotak: [0, 0, 360, 300], awal: {},
  langkah: [
    { id: 'normal', j: 'Jantung bekerja seperti pompa', t: 'Jantung memompa darah ke paru untuk mengambil oksigen, lalu ke seluruh tubuh.' },
    { id: 'lemah', j: 'Pompanya melemah', t: 'Gagal jantung bukan berarti jantung berhenti. Jantung membesar dan denyutnya lemah, jadi darah tidak terdorong sebaik biasanya.' },
    { id: 'antre', j: 'Darah mengantre di paru', t: 'Karena pompanya lemah, darah dari paru sulit masuk ke jantung. Pembuluh di paru penuh dan menegang.' },
    { id: 'rembes', ms: 2200, j: 'Cairan merembes ke paru', t: 'Cairan keluar dari pembuluh dan masuk ke kantong udara. Oksigen sulit lewat, jadi napas terasa sesak.' },
    { id: 'baring', j: 'Lebih sesak saat berbaring', t: 'Saat berbaring, cairan menyebar ke lebih banyak bagian paru. Karena itu tidur dengan bantal lebih tinggi terasa lebih lega.' },
    { id: 'kaki', ms: 1800, j: 'Kaki dan perut bengkak', t: 'Cairan juga menumpuk di kaki dan perut. Berat badan naik cepat, sering kali sebelum sesaknya muncul.' },
    { id: 'obat', ms: 2600, j: 'Mengeluarkan kelebihan cairan', t: 'Obat pengeluar cairan membuat lebih sering kencing, dan paru jadi lebih lega. Di rumah: batasi garam dan minum sesuai anjuran, dan timbang badan tiap pagi.' }
  ],
  lukis() {
    const H = jantungLuar(true), id = 'gj-paru', paru = [1, -1].map(a => lengkung((a > 0 ? PARU : cermin(PARU)).map(p => [p[0] + KX, p[1]]), true));
    const muka = s('path', { class: 'an-air' }), garis = s('path', { class: 'an-air-g' }), jt = g(null, H.el);
    // pembuluh dari paru ke jantung, dan dari jantung ke badan
    const vena = [1, -1].map(a => s('path', { class: 'nd', d: 'M' + (KX + a * 52) + ' 118C' + (KX + a * 38) + ' 126 ' + (KX + a * 24) + ' 126 ' + (KX + 8) + ' 130' })), alirV = [1, -1].map(a => aliran('M' + (KX + a * 52) + ' 118C' + (KX + a * 38) + ' 126 ' + (KX + a * 24) + ' 126 ' + (KX + 8) + ' 130', { w: 3.4, j: 12, d: 1 }));
    const nadi = s('path', { class: 'nd', d: 'M' + KX + ' 170V304', 'stroke-width': 11 }), alirN = aliran('M' + KX + ' 176V304', { w: 4.6, j: 15, d: 0.9 }), nadiA = s('path', { class: 'nd', d: 'M' + (KX - 2) + ' 96V-6', 'stroke-width': 9 }), alirA = aliran('M' + (KX - 2) + ' 90V-6', { w: 3.8, j: 14, d: 0.9 });
    const ginjal = g(null, [1, -1].map(a => g({ transform: 'translate(' + (KX + a * 38) + ' 236) scale(' + a + ' 1)' }, s('path', { class: 'an-ginjal', d: 'M0-22C18-24 24-8 22 4C20 18 8 24 0 20C-7 16 4 8 2 0C0-8-9-16 0-22Z' }), aliran('M2 6C-8 24-20 40-24 66', { w: 5, j: 13, d: 1, kelas: 'al--kuning' }))));
    const kulit = s('path', { class: 'an-kulit' }), perut = s('path', { class: 'an-air' });
    const depan = g(null, kulit, perut, nadiA, alirA, nadi, alirN,
      s('clipPath', { id }, paru.map(d => s('path', { d }))), paru.map(d => s('path', { class: 'pr', d })), [1, -1].map(a => s('path', { class: 'pr-g', 'stroke-width': 3, d: 'M' + (KX + a * 22) + ' 96C' + (KX + a * 34) + ' 100 ' + (KX + a * 46) + ' 108 ' + (KX + a * 56) + ' 128M' + (KX + a * 38) + ' 101C' + (KX + a * 46) + ' 94 ' + (KX + a * 48) + ' 86 ' + (KX + a * 46) + ' 78M' + (KX + a * 46) + ' 109C' + (KX + a * 46) + ' 130 ' + (KX + a * 44) + ' 144 ' + (KX + a * 46) + ' 158' })),
      g({ 'clip-path': 'url(#' + id + ')' }, muka, garis), vena, alirV, ginjal, jt);
    // lensa: kantong udara
    const KANTONG = [[-15, -14, 17], [17, -12, 16], [-1, 17, 19]], air = KANTONG.map((k, i) => { const c = s('path', { class: 'an-air' }); return { k, c, id: 'gj-k' + i }; });
    const L = lensa(48, s('rect', { class: 'an-jaringan', x: -50, y: -50, width: 100, height: 100 }), s('path', { class: 'nd', 'stroke-width': 7, d: 'M-50 2C-38-2-36-30-16-36C4-40 30-38 38-22C46-4 30 4 24 10C24 34 6 42-4 40C-22 38-26 22-24 8C-26 2-40 6-50 12' }), air.map(a => g(null, s('circle', { class: 'an-udara', cx: a.k[0], cy: a.k[1], r: a.k[2] }), s('clipPath', { id: a.id }, s('circle', { cx: a.k[0], cy: a.k[1], r: a.k[2] - 1.5 })), g({ 'clip-path': 'url(#' + a.id + ')' }, a.c))));
    // kaki
    const kaki = s('path', { class: 'an-kulit' }), kakiA = s('path', { class: 'an-air' }), idK = 'gj-kaki', klipK = s('path'), K = g(null, kaki, s('clipPath', { id: idK }, klipK), g({ 'clip-path': 'url(#' + idK + ')' }, kakiA));
    // dari samping
    const idS = 'gj-samping', klipS = s('path', { d: lengkung(SAMPING, true) }), klipG = s('clipPath', { id: idS }, klipS), airS = s('rect', { class: 'an-air', x: 0, y: 0, width: 360, height: 300 }), garisS = s('path', { class: 'an-air-g', d: 'M0 0H360' });
    const B2 = ranjang(), tubuhAir = g({ 'clip-path': 'url(#' + idS + ')' }, airS, garisS), namaS = teks(180, 30, '', 'an-t--label'), samping = g(null, B2.el, klipG, tubuhAir, namaS);
    B2.dalam.append(s('path', { class: 'pr', d: lengkung(SAMPING, true) }));
    const el = g(null, depan, L.el, K, samping);
    function posisi(sudut, isi) {   // isi: bagian paru yang terendam. Permukaan airnya selalu mendatar
      const Y = ISI.map(([x, y]) => B2.titik(sudut, x, y)[1]).sort((p, q) => q - p), muka = Y[Math.floor(isi * (Y.length - 1))];
      B2.atur(sudut); klipS.setAttribute('transform', B2.arah(sudut)); geser(airS, 0, muka); geser(garisS, 0, muka);
    }
    let baring = false;
    return {
      el,
      nilai(id) {
        const n = ['normal', 'lemah', 'antre', 'rembes', 'baring', 'kaki', 'obat'].indexOf(id);
        return { besar: n ? 1 : 0, antre: [0, 0.2, 1, 1, 1, 1, 0.25][n], air: [0, 0, 0, 1, 1, 1, 0.16][n], lensa: n === 2 || n === 3 || n === 6 ? 1 : 0, kaki: n >= 5 ? 1 : 0, bengkak: n === 5 ? 1 : n === 6 ? 0.25 : 0, samping: n === 4 ? 1 : 0, ginjal: n === 6 ? 1 : 0, lambat: n ? 1 : 0 };
      },
      gambar(v) {
        const B = BADAN.map(p => [p[0] + (p[1] > 140 ? 15 * v.bengkak * lunak(p[1], 150, 250) : 0), p[1]]), ge = Q => lengkung(Q.map(p => [p[0] + KX, p[1]]));
        kulit.setAttribute('d', ge(B) + 'L' + ge(cermin(B).reverse()).slice(1) + 'Z'); perut.setAttribute('d', 'M' + (KX - 84) + ' 300C' + (KX - 78) + ' ' + r1(300 - 84 * v.bengkak) + ' ' + (KX + 78) + ' ' + r1(300 - 84 * v.bengkak) + ' ' + (KX + 84) + ' 300Z'); pudar(perut, lunak(v.bengkak, 0.3, 0.8) * 0.75);
        pudar(depan, 1 - v.samping); pudar(samping, v.samping); baring = v.samping > 0.02;
        const k = 0.34 + 0.07 * v.besar; jt.setAttribute('transform', 'translate(' + r1(KX + 12 - 190 * k) + ' ' + r1(150 - 180 * k) + ') scale(' + Math.round(k * 1000) / 1000 + ')');
        H.el.style.setProperty('--dt1', r1(1000 + 90 * (1 - 0.75 * v.besar)) / 1000); H.el.style.setProperty('--dt2', r1(1000 + 45 * (1 - 0.75 * v.besar)) / 1000);
        vena.forEach(x => pasang(x, { 'stroke-width': r1(7 + 9 * v.antre) })); alirV.forEach(x => { x.setAttribute('stroke-width', r1(3.2 + 2 * v.antre)); x.style.setProperty('--d', (1 + 1.6 * v.antre).toFixed(1) + 's'); }); [alirN, alirA].forEach(x => x.style.setProperty('--d', (0.9 + 1.1 * v.lambat).toFixed(1) + 's'));
        const y = 196 - 78 * v.air, W = []; for (let x = 60; x <= 240; x += 15) W.push([x, y + 2.5 * Math.sin(x / 11)]); const d = lengkung(W); muka.setAttribute('d', d + 'V200H60Z'); garis.setAttribute('d', d); pudar(muka, v.air > 0.02 ? 0.95 : 0); pudar(garis, v.air > 0.02 ? 1 : 0);
        L.letak(306, 66, KX + 60, 146, 0.6 + 0.4 * v.lensa); pudar(L.el, v.lensa); air.forEach(a => { const [cx, cy, r] = a.k, t = cy + r - 2 * r * 0.72 * v.air; a.c.setAttribute('d', 'M' + (cx - r) + ' ' + r1(t) + 'Q' + (cx - r / 2) + ' ' + r1(t - 3) + ' ' + cx + ' ' + r1(t) + 'T' + (cx + r) + ' ' + r1(t) + 'V' + (cy + r + 2) + 'H' + (cx - r) + 'Z'); pudar(a.c, v.air > 0.02 ? 1 : 0); });
        const T = KAKI.map((p, i) => [antara(p[0], KAKI_B[i][0], v.bengkak), antara(p[1], KAKI_B[i][1], v.bengkak)]), dk = lengkung(T, true); kaki.setAttribute('d', dk); klipK.setAttribute('d', dk); kakiA.setAttribute('d', 'M-40 ' + r1(20 - 52 * v.bengkak) + 'H60V30H-40Z'); pudar(kakiA, lunak(v.bengkak, 0.02, 0.2) * 0.75); geser(K, 302, 256, 1.05); pudar(K, v.kaki);
        pudar(ginjal, v.ginjal);
      },
      hidup(t) {
        if (!baring) return;
        const s = (t % 7) / 7, k = s < 0.36 ? 0 : s < 0.5 ? lunak(s, 0.36, 0.5) : s < 0.86 ? 1 : 1 - lunak(s, 0.86, 1);   // duduk, lalu berbaring, lalu duduk lagi
        posisi(antara(58, 4, k), 0.34); namaS.textContent = k < 0.5 ? 'Setengah duduk: cairan di bawah' : 'Berbaring: cairan menyebar';
      }
    };
  }
};
