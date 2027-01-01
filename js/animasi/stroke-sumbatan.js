/* Stroke sumbatan: gumpalan tersangkut, daerah di belakangnya kekurangan darah, bagian yang mati meluas, lalu sumbatan dibuka. */
import { s, g, geser, pudar, aliran, teks, label, lensa, pembuluh, lengkung, cermin, gumpal, antara, lunak, r1 } from './lukis.js';
import { otakDepan, tepi } from './otak.js';
import { jam, orangLemah } from './alat-bantu.js';

const otak = o => (o.sisi === 'ka' ? 'kanan' : 'kiri'), lawan = o => (o.sisi === 'ka' ? 'kiri' : 'kanan'), lewat = o => o.w === 'l';
// Daerah yang dialiri cabang tengah, belahan di x positif
const DAERAH = [47, 58, 69, 80, 91, 102, 112].map(t => tepi(t, 0.945)).concat([[70, 152], [54, 142], [38, 132], [33, 116], [37, 100], [50, 86], [57, 72]]), PUSAT = [54, 116];
const SUMBAT = [47, 147];   // letak gumpalan tersangkut
const JALAN = [[17, 300], [18, 262], [24, 226], [22, 190], [17, 164], [16, 150], [29, 148], SUMBAT];

export default {
  id: 'stroke-sumbatan', judul: 'Stroke sumbatan', kotak: [0, 0, 360, 300],
  opsi: [{ k: 'sisi', l: 'Sisi otak', p: [['ka', 'Kanan'], ['ki', 'Kiri']] }, { k: 'w', l: 'Batas waktu', p: [['a', 'Masih awal'], ['l', 'Sudah lewat']] }], awal: { sisi: 'ka', w: 'a' },
  langkah: [
    { id: 'normal', j: 'Darah mengalir ke otak', t: 'Ini otak dilihat dari depan. Pembuluh darah mengantar oksigen dan makanan ke semua bagiannya, tanpa henti.' },
    { id: 'sangkut', ms: 2400, j: 'Gumpalan menyumbat', t: 'Gumpalan darah terbawa aliran, misalnya dari jantung atau pembuluh leher, lalu tersangkut di pembuluh otak.' },
    { id: 'kurang', j: 'Otak di belakangnya kekurangan darah', t: 'Bagian ini tidak mendapat oksigen. Yang di tengah mulai mati, yang di sekitarnya masih bisa diselamatkan.' },
    { id: 'menit', ms: 3200, j: 'Tiap menit berarti', t: 'Selama masih tersumbat, bagian yang mati terus meluas. Karena itu stroke harus ditangani secepat mungkin.' },
    { id: 'lemah', j: o => 'Tubuh sisi ' + lawan(o) + ' jadi lemah', t: o => 'Otak ' + otak(o) + ' mengatur tubuh sisi ' + lawan(o) + '. Karena itu yang lemah sisi sebaliknya. Wajah bisa mencong dan bicara pelo.' },
    { id: 'buka', ms: 1800, j: o => (lewat(o) ? 'Menjaga otak yang masih baik' : 'Membuka sumbatan'), t: o => (lewat(o) ? 'Setelah lewat batas waktu, obat penghancur gumpalan lebih berisiko menimbulkan perdarahan. Jadi yang dikerjakan adalah menjaga bagian yang masih baik dan mencegah sumbatan baru.' : 'Pada pasien yang memenuhi syarat, sumbatan dibuka dengan obat penghancur gumpalan lewat infus. Di rumah sakit tertentu, gumpalannya bisa ditarik lewat selang.') },
    { id: 'pulih', j: 'Pemulihan dan pencegahan', t: 'Bagian yang sudah mati tidak tumbuh lagi, tetapi bagian lain bisa belajar mengambil alih lewat latihan. Obat rutin mencegah stroke berulang.' }
  ],
  lukis() {
    const O = otakDepan(), W = pembuluh(50), L = lensa(44), C = jam(''), M = orangLemah(''), bentuk = gumpal(1, 31, 0.18, 9);
    const sel = [-5, 4].map((y, i) => aliran('M-50 ' + y + 'H-8', { w: 5.5, j: 15, d: i ? 1.1 : 0.9, kelas: 'al--sel' })), selK = [-5, 4].map((y, i) => aliran('M0 ' + y + 'H50', { w: 5.5, j: 15, d: i ? 1.1 : 0.9, kelas: 'al--sel' }));
    const butir = s('path', { class: 'pb-sumbat', d: lengkung(gumpal(13, 12, 0.14, 10), true) });
    L.dalam.append(s('rect', { class: 'an-jaringan', x: -50, y: -50, width: 100, height: 100 }), W.el, ...sel, ...selK, butir);
    const sisi = [1, -1].map(a => {
      const kotak = g(null, s('path', { class: 'ss-pucat' }), s('path', { class: 'ss-mati' }));
      O.lapis.append(kotak);
      const bola = s('path', { class: 'pb-sumbat', d: lengkung(bentuk.map(([x, y]) => [x * 7, y * 6]), true) });
      O.el.append(bola);
      return { a, kotak, bola };
    });
    const tP = [1, -1].map(a => label(180 + a * 124, 212, 'Masih bisa|diselamatkan', 180 + a * 74, 134)), tM = [1, -1].map(a => label(180 + a * 120, 36, 'Mulai mati', 180 + a * 55, 104));
    const el = g(null, O.el, teks(10, 18, 'Kanan pasien', 'an-t--sisi', 'start'), teks(350, 18, 'Kiri pasien', 'an-t--sisi', 'end'), L.el, C.el, M.el, tP, tM);
    const diGaris = k => { const n = (JALAN.length - 1) * k, i = Math.min(JALAN.length - 2, Math.floor(n)), f = n - i; return [antara(JALAN[i][0], JALAN[i + 1][0], f), antara(JALAN[i][1], JALAN[i + 1][1], f)]; };
    return {
      el,
      nilai(id, o) {
        const n = ['normal', 'sangkut', 'kurang', 'menit', 'lemah', 'buka', 'pulih'].indexOf(id), ka = o.sisi === 'ka', lw = lewat(o), buka = n >= 5 && !lw ? 1 : 0;
        return { lx: ka ? -1 : 1, jalan: n === 0 ? 0 : 1, bola: n === 0 ? 0 : 1 - buka, alir: n === 0 || buka ? 1 : 0, pucat: n < 2 ? 0 : buka ? 0.12 : lw && n >= 5 ? 0.5 : 1, mati: n < 2 ? 0 : n === 2 ? 0.3 : lw ? 0.86 : 0.55,
          lensa: n === 1 || (n === 5 && !lw) ? 1 : 0, jam: id === 'menit' ? 1 : 0, putar: n < 3 ? 0 : 3, orang: id === 'lemah' || id === 'pulih' ? 1 : 0, lka: ka ? 0 : n === 6 ? 0.45 : 1, lki: ka ? (n === 6 ? 0.45 : 1) : 0, tP: id === 'kurang' ? 1 : 0, tM: id === 'kurang' ? 1 : 0 };
      },
      gambar(v, o) {
        O.gambar({});
        const tepiL = lunak(Math.abs(v.lx), 0.4, 0.9), ka = o.sisi === 'ka';
        sisi.forEach(x => {
          const milik = (x.a < 0) === ka ? tepiL : 0, D = x.a > 0 ? DAERAH : cermin(DAERAH), c = [x.a * PUSAT[0], PUSAT[1]], [q, b] = [diGaris(v.jalan), x.bola];
          x.kotak.firstChild.setAttribute('d', lengkung(D, true)); pudar(x.kotak.firstChild, v.pucat * milik);
          x.kotak.lastChild.setAttribute('d', lengkung(D.map(p => [antara(c[0], p[0], v.mati), antara(c[1], p[1], v.mati)]), true)); pudar(x.kotak.lastChild, milik * lunak(v.mati, 0.02, 0.2));
          geser(b, x.a * q[0], q[1], 0.35 + 0.65 * v.bola); pudar(b, milik * lunak(v.bola, 0.05, 0.5) * (v.jalan > 0.02 ? 1 : 0));
          const al = O.J['altengah' + x.a]; al.style.opacity = milik ? r1(antara(0.0, 1, v.alir)) : 1;
          ['tengah', 'tengah2', 'halus', 'halus2'].forEach(k => { O.bagian(k + (x.a > 0 ? 'ki' : 'ka')).style.setProperty('--surut', Math.round((milik ? 1 - v.alir : 0) * 70) + '%'); });
        });
        L.letak(180 + v.lx * 130, 238, 180 + v.lx * SUMBAT[0], SUMBAT[1] + 7, 0.6 + 0.4 * v.lensa); pudar(L.el, v.lensa * tepiL);
        W.gambar(() => -13, () => 13, 6); geser(butir, 0, 0, 0.3 + 0.7 * v.bola); pudar(butir, lunak(v.bola, 0.02, 0.4)); selK.forEach(x => { x.style.opacity = r1(v.alir); });
        geser(C.el, 180 - v.lx * 134, 244); pudar(C.el, v.jam * tepiL); C.atur(v.putar);
        M.letak(180 - v.lx * 134, 290, 1.08); pudar(M.el, v.orang * tepiL); M.atur(v.lka, v.lki);
        tP.forEach((x, i) => pudar(x, v.tP * ((i === 1) === ka ? 1 : 0))); tM.forEach((x, i) => pudar(x, v.tM * ((i === 1) === ka ? 1 : 0)));
      }
    };
  }
};
