/* Cuci darah: ginjal menyaring darah, racun menumpuk saat ginjal gagal, lalu darah disaring di luar tubuh dan dikembalikan. */
import { s, g, geser, pudar, aliran, teks, label, lensa, lengkung, acak, antara, lunak } from './lukis.js';
import { badanDepan } from './badan.js';
import { selang } from './kepala.js';

const X = 78, K = 2.9, D = ([a, b]) => [X + a * K, 300 + b * K];
// Cimino di lengan kiri gambar, atau selang di leher
const KELUAR = { r: [D([-16, -62]), [20, 176], [34, 262], [120, 284], [196, 276], [214, 236], [214, 74], [246, 52], [262, 66]], s: [D([-3.5, -78]), [56, 44], [92, 22], [160, 18], [206, 34], [214, 52], [236, 46], [262, 66]] };
const KEMBALI = { r: [[262, 232], [262, 262], [240, 290], [120, 296], [20, 280], [10, 190], D([-15, -68])], s: [[262, 232], [262, 262], [224, 284], [176, 250], [164, 120], [124, 52], [92, 50], D([-2, -76])] };

export default {
  id: 'cuci-darah', judul: 'Cuci darah', kotak: [0, 0, 360, 300],
  opsi: [{ k: 'jenis', l: 'Jenis', p: [['r', 'Rutin'], ['s', 'Sementara']] }], awal: { jenis: 'r' },
  langkah: [
    { id: 'sehat', j: 'Ginjal menyaring darah', t: 'Setiap saat, ginjal membuang racun dan kelebihan cairan dari darah, lalu mengeluarkannya sebagai air kencing.' },
    { id: 'rusak', ms: 2000, j: 'Ginjal tidak sanggup lagi', t: 'Racun dan cairan menumpuk di tubuh. Akibatnya bisa sesak, bengkak, mual, dan irama jantung terganggu.' },
    { id: 'keluar', ms: 2600, j: 'Darah dialirkan ke mesin', t: o => 'Darah keluar lewat ' + (o.jenis === 'r' ? 'cimino di lengan' : 'selang di pembuluh besar, misalnya di leher') + ', lalu masuk ke ginjal buatan. Pada satu saat, hanya sebagian kecil darah yang ada di luar tubuh.' },
    { id: 'saring', j: 'Racunnya disaring', t: 'Di dalam ginjal buatan ada saringan yang sangat halus. Racun dan kelebihan cairan bisa lewat, sel darah tetap tinggal.' },
    { id: 'balik', ms: 2200, j: 'Darah bersih kembali', t: 'Darah yang sudah disaring masuk lagi ke tubuh. Putaran ini berulang terus selama beberapa jam.' },
    { id: 'jadwal', j: o => (o.jenis === 'r' ? 'Jangan sampai bolos' : 'Belum tentu seumur hidup'), t: o => (o.jenis === 'r' ? 'Biasanya 2 sampai 3 kali seminggu, 4 sampai 5 jam. Mesin hanya menggantikan sebagian kerja ginjal, jadi batas minum dan makanan tetap penting.' : 'Mesin mengambil alih sementara penyebabnya diobati. Kalau ginjal pulih, cuci darah bisa dihentikan. Dokter menilainya dari waktu ke waktu.') }
  ],
  lukis() {
    const B = badanDepan(X, 300, K), a = acak(21), ginjal = [1, -1].map(k => s('path', { class: 'og-b', transform: 'translate(' + (X + k * 17) + ' 132) scale(' + k * 0.62 + ' .62)', d: 'M0-22C18-24 24-8 22 4C20 18 8 24 0 20C-7 16 4 8 2 0C0-8-9-16 0-22Z' })), kencing = [1, -1].map(k => aliran('M' + (X + k * 17) + ' 140C' + (X + k * 14) + ' 158 ' + (X + k * 6) + ' 168 ' + X + ' 188', { w: 4.5, j: 12, d: 0.9, kelas: 'al--kuning' }));
    const racun = Array.from({ length: 26 }, (_, i) => { const t = a(), x = i < 20 ? (a() - 0.5) * 48 : (a() - 0.5) * 20, y = i < 20 ? 92 + t * 92 : 196 + t * 60; return { x: X + x, y, n: i, el: s('rect', { class: 'hd-racun', x: -3, y: -3, width: 6, height: 6, rx: 1.5 }) }; });
    const pipa = {}; for (const k of ['r', 's']) pipa[k] = { keluar: selang(lengkung(KELUAR[k]), 10, 'sl-kotor'), kembali: selang(lengkung(KEMBALI[k]), 10, 'sl-bersih'), a1: aliran(lengkung(KELUAR[k]), { w: 3, j: 15, d: 0.9 }), a2: aliran(lengkung(KEMBALI[k]), { w: 3, j: 15, d: 0.9 }) };
    const lilin = g(null, s('path', { class: 'hd-d', d: 'M240 84V74A8 8 0 0 1 248 66H276A8 8 0 0 1 284 74V84Z' }), s('path', { class: 'hd-d', d: 'M240 214V224A8 8 0 0 0 248 232H276A8 8 0 0 0 284 224V214Z' }), s('rect', { class: 'hd-d', x: 242, y: 84, width: 40, height: 130 }), [248, 254, 260, 266, 272, 276].map(x => s('path', { class: 'hd-s', d: 'M' + x + ' 88V210' }))), tG = label(322, 34, 'Ginjal|buatan', 276, 72), tR = label(168, 84, 'Racun', 92, 118, 'start');
    // lensa: selaput penyaring. Kiri darah, kanan cairan pencuci
    const lewat = Array.from({ length: 7 }, (_, i) => ({ y: -38 + i * 13, m: a() * 3, el: s('rect', { class: 'hd-racun', x: -3.5, y: -3.5, width: 7, height: 7, rx: 1.5 }) })), tetap = Array.from({ length: 6 }, (_, i) => ({ x: -36 + (i % 2) * 18, y0: i * 19, el: g(null, s('circle', { class: 'sd-m', r: 7.5 }), s('path', { class: 'sd-m2', d: 'M-3-1.500A3.500 3.500 0 0 1 2.500-2' })) }));
    const L = lensa(52, s('rect', { class: 'hd-merah', x: -54, y: -54, width: 56, height: 108 }), s('rect', { class: 'hd-air', x: 0, y: -54, width: 56, height: 108 }), s('path', { class: 'hd-selaput', d: 'M0-54V54' }), tetap.map(x => x.el), lewat.map(x => x.el)), tK = teks(0, 0, 'Darah', 'an-t--label'), tN = teks(0, 0, 'Pencuci', 'an-t--label');
    const el = g(null, B.el, ginjal, kencing, racun.map(x => x.el), ['r', 's'].map(k => [pipa[k].keluar.el, pipa[k].kembali.el, pipa[k].a1, pipa[k].a2]), lilin, L.el, tK, tN, tG, tR);
    let kini = {};
    return {
      el,
      nilai(id, o) {
        const n = ['sehat', 'rusak', 'keluar', 'saring', 'balik', 'jadwal'].indexOf(id), v = { sehat: n === 0 ? 1 : 0, racun: [0.16, 1, 0.94, 0.8, 0.5, 0.14][n], mesin: n >= 2 ? 1 : 0, lensa: n === 3 ? 1 : 0, tG: n === 2 ? 1 : 0, tR: n === 1 ? 1 : 0, kencing: n === 0 ? 1 : n === 5 && o.jenis === 's' ? 0.6 : 0, pulih: n === 5 && o.jenis === 's' ? 0.7 : 0 };
        ['r', 's'].forEach(k => { v['k' + k] = n >= 2 && o.jenis === k ? 1 : 0; v['b' + k] = n >= 4 && o.jenis === k ? 1 : 0; });
        return v;
      },
      gambar(v) {
        kini = v;
        ginjal.forEach(x => x.style.setProperty('--sehat', Math.round(Math.max(v.sehat, v.pulih) * 100) + '%')); kencing.forEach(x => pudar(x, v.kencing));
        racun.forEach(x => { const k = lunak(v.racun * 27 - x.n, 0, 1.4); geser(x.el, x.x, x.y, 0.4 + 0.6 * k); pudar(x.el, k); });
        ['r', 's'].forEach(k => { pipa[k].keluar.atur(v['k' + k]); pipa[k].kembali.atur(v['b' + k]); pudar(pipa[k].a1, lunak(v['k' + k], 0.9, 1)); pudar(pipa[k].a2, lunak(v['b' + k], 0.9, 1)); });
        pudar(lilin, v.mesin); pudar(tG, v.tG); pudar(tR, v.tR);
        L.letak(186, 168, 250, 150, 0.6 + 0.4 * v.lensa); pudar(L.el, v.lensa); [[tK, 152], [tN, 208]].forEach(([x, p]) => { geser(x, p, 108); pudar(x, v.lensa); });
      },
      hidup(t) {
        if (!(kini.lensa > 0.02)) return;
        tetap.forEach(x => geser(x.el, x.x, (x.y0 + t * 26) % 116 - 58, 1));
        lewat.forEach(x => { const f = ((t + x.m) % 3) / 3; geser(x.el, antara(-44, 46, f), x.y + 10 * f, 1); });
      }
    };
  }
};
