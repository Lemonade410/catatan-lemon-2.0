/* Serangan jantung: lemak menumpuk, plak robek, gumpalan menyumbat, otot mati, lalu aliran dibuka dengan ring. */
import { s, g, geser, pudar, aliran, label, lensa, pembuluh, lengkung, lurus, antara, lunak, r1 } from './lukis.js';
import { jantungLuar, OTOT, PUSAT_OTOT } from './jantung.js';
import { jam } from './alat-bantu.js';

const LETAK = [214, 146], P = 66, R0 = 24;   // letak sumbatan; setengah panjang dan jari-jari pembuluh di lensa
const bukit = x => Math.exp(-((x / 27) ** 2)) * (1 + 0.1 * Math.sin(x / 5));

export default {
  id: 'serangan-jantung', judul: 'Serangan jantung', kotak: [0, 0, 360, 300], awal: {},
  langkah: [
    { id: 'normal', j: 'Jantung juga butuh darah', t: 'Jantung memompa darah ke seluruh tubuh. Ototnya sendiri diberi makan oleh pembuluh kecil di permukaannya, namanya pembuluh koroner.' },
    { id: 'lemak', ms: 1800, j: 'Lemak menumpuk', t: 'Bertahun-tahun, lemak menumpuk di dinding pembuluh dan menjadi plak. Alirannya menyempit. Dada bisa terasa berat saat beraktivitas.' },
    { id: 'robek', ms: 1800, j: 'Plak robek', t: 'Permukaan plak bisa robek tiba-tiba. Tubuh menganggapnya luka, lalu darah menggumpal di tempat itu.' },
    { id: 'sumbat', ms: 1500, j: 'Aliran tersumbat', t: 'Gumpalan menutup pembuluh. Otot jantung di belakangnya tidak mendapat oksigen. Inilah serangan jantung.' },
    { id: 'mati', ms: 3200, j: 'Otot mulai mati', t: 'Makin lama tersumbat, makin luas otot yang mati, dan otot itu tidak tumbuh lagi. Karena itu setiap menit berharga.' },
    { id: 'buka', ms: 2000, j: 'Membuka aliran', t: 'Aliran dibuka dengan obat penghancur gumpalan, atau dengan balon dan ring (stent) di rumah sakit yang punya fasilitasnya.' },
    { id: 'jaga', j: 'Menjaga ring tetap terbuka', t: 'Obat pengencer darah mencegah gumpalan baru, termasuk di dalam ring. Jangan berhenti atau mengurangi obat sendiri.' }
  ],
  lukis() {
    const H = jantungLuar(), W = pembuluh(P), L = lensa(58), C = jam('');
    const pucat = s('path', { class: 'ss-pucat', d: lengkung(OTOT, true) }), mati = s('path', { class: 'ss-mati' }), butir = s('ellipse', { class: 'pb-sumbat', rx: 5.5, ry: 7 });
    H.lapis.append(pucat, mati); H.atas.append(butir);
    const lemak = s('path', { class: 'pb-lemak' }), tutup = s('path', { class: 'pb-tutup' }), gumpalan = s('path', { class: 'pb-sumbat' }), ring = s('path', { class: 'pb-ring' });
    const sel = [-12, -2, 9].map((y, i) => aliran('M-66 ' + y + 'H66', { w: 6.5, j: 18, d: 0.8 + i * 0.12, kelas: 'al--sel' })), klip = s('path'), idK = 'sj-lumen';
    L.dalam.append(s('rect', { class: 'an-jaringan', x: -66, y: -66, width: 132, height: 132 }), W.el, s('clipPath', { id: idK }, klip), g({ 'clip-path': 'url(#' + idK + ')' }, sel), lemak, tutup, gumpalan, ring);
    const tL = label(56, 120, 'Plak lemak', 72, 247), tG = label(50, 108, 'Gumpalan|darah', 66, 226);
    const el = g(null, H.el, L.el, C.el, tL, tG);
    return {
      el,
      nilai(id) {
        const n = ['normal', 'lemak', 'robek', 'sumbat', 'mati', 'buka', 'jaga'].indexOf(id);
        return { lensa: n ? 1 : 0, plak: [0, 25, 26, 26, 26, 8, 8][n], robek: n === 2 || n === 3 || n === 4 ? 1 : 0, gumpal: [0, 0, 0.55, 1, 1, 0, 0][n], ring: n >= 5 ? 1 : 0, alir: [1, 0.75, 0.5, 0, 0, 1, 1][n], pucat: [0, 0, 0, 1, 1, 0, 0][n], mati: [0, 0, 0, 0.1, 0.82, 0.5, 0.5][n], jam: n === 4 ? 1 : 0, putar: n < 4 ? 0 : 3, tL: n === 1 ? 1 : 0, tG: n === 2 || n === 3 ? 1 : 0 };
      },
      gambar(v) {
        const b = x => R0 - v.plak * bukit(x);
        L.letak(70, 236, LETAK[0], LETAK[1], 0.6 + 0.4 * v.lensa); pudar(L.el, v.lensa);
        W.gambar(() => -R0, () => R0, 8);
        const X = Array.from({ length: 45 }, (_, i) => -P + i * P / 22), alas = X.map(x => [x, R0]), muka = X.map(x => [x, b(x)]);
        klip.setAttribute('d', lurus([[-P, -R0], [P, -R0]].concat(muka.slice().reverse()), true));
        lemak.setAttribute('d', lurus(muka.concat(alas.slice().reverse()), true)); pudar(lemak, lunak(v.plak, 0.5, 4));
        // tutup plak: garis di permukaannya, terbelah di tengah saat robek
        const potong = (a, z) => lurus(muka.filter(p => p[0] >= a && p[0] <= z)); tutup.setAttribute('d', potong(-46, -1 - 6 * v.robek) + potong(1 + 6 * v.robek, 46)); pudar(tutup, lunak(v.plak, 2, 8) * (1 - v.ring));
        const t = v.gumpal, atas = x => antara(b(x), -R0, t * Math.exp(-((x / 24) ** 4))), G = X.filter(x => Math.abs(x) < 31);
        gumpalan.setAttribute('d', lurus(G.map(x => [x, atas(x)]).concat(G.slice().reverse().map(x => [x, b(x) + 1])), true)); pudar(gumpalan, lunak(t, 0.02, 0.15));
        const rr = b(0) - 1, d = []; for (let x = -44; x < 44; x += 11) d.push('M' + x + ' ' + r1(-R0 + 2) + 'L' + (x + 11) + ' ' + r1(rr) + 'M' + (x + 11) + ' ' + r1(-R0 + 2) + 'L' + x + ' ' + r1(rr)); ring.setAttribute('d', d.join('') + 'M-44 ' + r1(-R0 + 2) + 'H44M-44 ' + r1(rr) + 'H44'); pudar(ring, v.ring);
        sel.forEach(x => { x.style.opacity = r1(Math.max(v.alir, v.gumpal > 0.9 ? 0 : 0.35)); });
        pudar(pucat, v.pucat); mati.setAttribute('d', lengkung(OTOT.map(p => [antara(PUSAT_OTOT[0], p[0], v.mati), antara(PUSAT_OTOT[1], p[1], v.mati)]), true)); pudar(mati, lunak(v.mati, 0.05, 0.3));
        ['kiri', 'cabang1', 'cabang2', 'cabang3'].forEach(k => H.J[k].style.setProperty('--surut', k === 'kiri' ? '0%' : Math.round((1 - v.alir) * 65 * lunak(v.pucat, 0, 1)) + '%')); H.J.alkiri.style.opacity = r1(v.pucat > 0.5 ? 0 : 1);
        geser(butir, LETAK[0], LETAK[1], 0.3 + 0.7 * v.gumpal); pudar(butir, lunak(v.gumpal, 0.1, 0.6));
        geser(C.el, 322, 250); pudar(C.el, v.jam); C.atur(v.putar);
        pudar(tL, v.tL); pudar(tG, v.tG);
      }
    };
  }
};
