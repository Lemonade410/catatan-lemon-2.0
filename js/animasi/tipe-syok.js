/* Empat tipe syok sebagai pompa, pipa, dan isinya: apa yang rusak, angka yang berubah, dan kenapa obatnya beda. Untuk dokter. */
import { h } from '../elemen.js';
import { s, g, pudar, aliran, teks, label, r1 } from './lukis.js';

const SUMBER = [['Oliveira dkk. Uncomplicated circulatory shock. einstein (São Paulo). 2024;22:eRW0775', 'https://doi.org/10.31744/einstein_journal/2024RW0775'], ['ESICM guidelines on circulatory shock and hemodynamic monitoring 2025', 'https://doi.org/10.1007/s00134-025-08137-z'], ['Surviving Sepsis Campaign 2026', 'https://doi.org/10.1007/s00134-026-08361-1']];
const ISI = {
  n: ['Sirkulasi normal', 'Pompa kuat, pipa pas, isinya cukup. Aliran ke jaringan bergantung pada ketiganya, dan pada tidak adanya hambatan.', []],
  h: ['Hipovolemik: isinya kurang', 'Darah atau cairan hilang, jadi yang kembali ke jantung sedikit. Pembuluh menyempit dan jantung memompa lebih cepat untuk menutupinya.',
    [['Curah jantung', 'Awalnya bisa normal, lalu turun'], ['Tahanan pembuluh', 'Naik'], ['Tekanan pengisian', 'Turun'], ['USG', 'Ruang jantung kecil, kontraksi kuat, IVC kolaps saat inspirasi'], ['Contoh', 'Perdarahan, diare, muntah, luka bakar'], ['Dahulukan', 'Kembalikan isinya dan hentikan sumbernya. Perdarahan: darah. Dehidrasi: kristaloid. Vasopresor hanya jembatan']]],
  k: ['Kardiogenik: pompanya lemah', 'Isinya cukup, tetapi jantung tidak kuat mendorong. Darah mengantre di belakang pompa, jadi paru dan vena terbendung.',
    [['Curah jantung', 'Turun'], ['Tahanan pembuluh', 'Naik'], ['Tekanan pengisian', 'Naik. Pada gagal jantung kanan, PCWP bisa normal atau rendah'], ['USG', 'Kontraksi lemah'], ['Contoh', 'Infark luas, miokarditis, aritmia, kelainan katup akut'], ['Dahulukan', 'Norepinefrin untuk tekanan, dobutamin bila perfusi tetap buruk, dan atasi sebabnya (infark: reperfusi). Cairan hanya sedikit, dan hanya bila paru tidak terbendung']]],
  d: ['Distributif: pipanya melebar', 'Pembuluh kehilangan tonus dan bocor. Isinya jadi kurang untuk ruang yang lebih besar, walaupun jantung memompa cepat.',
    [['Curah jantung', 'Naik, kadang turun'], ['Tahanan pembuluh', 'Turun'], ['Tekanan pengisian', 'Awalnya normal, lalu turun'], ['USG', 'Mirip hipovolemik: ruang kecil, kontraksi kuat, IVC kolaps'], ['Contoh', 'Sepsis, anafilaksis, krisis adrenal'], ['Dahulukan', 'Kencangkan pipanya. Sepsis: kristaloid, norepinefrin, antibiotik ≤1 jam. Anafilaksis: epinefrin IM. Krisis adrenal: hidrokortison']]],
  o: ['Obstruktif: alirannya terhalang', 'Pompa dan isinya masih ada, tetapi ada yang menghalangi darah masuk atau keluar dari jantung.',
    [['Curah jantung', 'Turun'], ['Tahanan pembuluh', 'Naik'], ['Tekanan pengisian', 'PCWP naik pada tamponade; pada emboli paru awalnya normal, lalu turun'], ['USG', 'Tamponade: RV kolaps saat diastol, IVC penuh. Emboli paru: RV melebar'], ['Contoh', 'Tamponade, emboli paru, pneumotoraks tension'], ['Dahulukan', 'Lepaskan hambatannya: perikardiosentesis, trombolisis, atau dekompresi jarum tanpa menunggu rontgen. Obat hanya jembatan']]]
};
// art, ven: lebar pipa; isi: bagian pipa yang terisi; kuat, laju: pompa; antre: vena dekat jantung; halang: 0..1
const NILAI = { n: { art: 18, ven: 24, isi: 1, kuat: 1, cepat: 0.85, antre: 0, halang: 0, sel: 1, d: 0.9 }, h: { art: 12, ven: 15, isi: 0.42, kuat: 1, cepat: 0.5, antre: 0, halang: 0, sel: 0.1, d: 1.5 }, k: { art: 11, ven: 27, isi: 1, kuat: 0.22, cepat: 0.6, antre: 1, halang: 0, sel: 0.1, d: 3 }, d: { art: 31, ven: 38, isi: 0.42, kuat: 1.15, cepat: 0.48, antre: 0, halang: 0, sel: 0.15, d: 0.8 }, o: { art: 11, ven: 27, isi: 1, kuat: 0.35, cepat: 0.5, antre: 1, halang: 1, sel: 0.1, d: 3 } };
const ATAS = 'M84 112V88A32 32 0 0 1 116 56H256A32 32 0 0 1 288 88V104', BAWAH = 'M288 196V212A32 32 0 0 1 256 244H116A32 32 0 0 1 84 212V188';

export default {
  id: 'tipe-syok', judul: 'Empat tipe syok', dokter: true, kotak: [0, 0, 360, 300],
  opsi: [{ k: 'tipe', l: 'Tipe', diam: true, geser: true, p: [['n', 'Normal'], ['h', 'Hipovolemik'], ['k', 'Kardiogenik'], ['d', 'Distributif'], ['o', 'Obstruktif']] }], awal: { tipe: 'h' },
  langkah: [{ id: 'tipe', j: o => ISI[o.tipe][0], t: o => ISI[o.tipe][1] }],
  rinci: o => [ISI[o.tipe][2].length ? h('dl', { class: 'an-data' }, ISI[o.tipe][2].map(([a, b]) => h('div', null, h('dt', null, a), h('dd', null, b)))) : null, h('p', { class: 'ket' }, 'Tipenya bisa campur, misalnya sepsis dengan kontraksi jantung yang lemah, jadi nilai ulang sesudah tiap tindakan. Tahanan pembuluh = SVR, tekanan pengisian = PCWP (tekanan baji arteri pulmonalis), IVC = vena cava inferior, RV = ventrikel kanan.'), h('p', { class: 'ket' }, 'Sumber: ', SUMBER.map((x, i) => [i ? '; ' : '', h('a', { href: x[1], target: '_blank', rel: 'noopener' }, x[0])]), '.')],
  lukis() {
    const pipa = (d, k) => ({ w: s('path', { class: 'sy-w', d }), k: s('path', { class: 'sy-k', d }), b: s('path', { class: k, d }), al: aliran(d, { w: 5, j: 17, d: 0.9 }) }), A = pipa(ATAS, 'sy-a'), V = pipa(BAWAH, 'sy-v');
    const sel = []; for (let b = 0; b < 4; b++) for (let k = 0; k < 3; k++) sel.push(s('rect', { class: 'sy-sel', x: 262 + k * 18, y: 108 + b * 21, width: 15, height: 18, rx: 5 }));
    const tekan = s('path', { class: 'sy-tekan', d: 'M84 198C52 178 34 152 42 130C50 110 74 106 84 122C94 106 118 110 126 130C134 152 116 178 84 198Z' }), jt = g(null, s('path', { class: 'jt-otot', d: 'M0 34C-24 18-38-2-34-20C-29-38-8-36 0-20C8-36 29-38 34-20C38-2 24 18 0 34Z' })), pusat = g({ transform: 'translate(84 150)' }, jt);
    const L = { h: label(186, 148, 'Isinya sedikit', 180, 58), k: label(188, 142, 'Dorongannya|lemah', 104, 128), d: label(186, 148, 'Pipanya lebar', 180, 70), o: label(188, 142, 'Terjepit atau|tersumbat', 120, 128) };
    const el = g(null, [A, V].map(x => [x.w, x.k, x.b, x.al]), sel, tekan, pusat, teks(186, 24, 'Arteri', 'an-t--kecil'), teks(186, 284, 'Vena', 'an-t--kecil'), teks(254, 196, 'Jaringan', 'an-t--kecil', 'end'), Object.values(L));
    let kini = null;
    return {
      el, nilai: (id, o) => Object.assign({ h: o.tipe === 'h' ? 1 : 0, k: o.tipe === 'k' ? 1 : 0, d2: o.tipe === 'd' ? 1 : 0, o: o.tipe === 'o' ? 1 : 0 }, NILAI[o.tipe]),
      gambar(v) {
        kini = v;
        [[A, v.art], [V, v.ven + 5 * v.antre]].forEach(([x, w]) => { x.w.setAttribute('stroke-width', r1(w + 9)); x.k.setAttribute('stroke-width', r1(w)); x.b.setAttribute('stroke-width', r1(Math.max(4, w * v.isi))); x.al.style.setProperty('--d', v.d.toFixed(1) + 's'); });
        sel.forEach(x => x.style.setProperty('--sehat', Math.round(v.sel * 100) + '%')); pudar(tekan, v.halang);
        pudar(L.h, v.h); pudar(L.k, v.k); pudar(L.d, v.d2); pudar(L.o, v.o);
      },
      hidup(t) { if (!kini) return; const f = (t / kini.cepat) % 1, k = f < 0.3 ? Math.sin(f / 0.3 * Math.PI) : 0; jt.setAttribute('transform', 'scale(' + r1((1.02 - 0.17 * kini.kuat * k) * 100) / 100 + ')'); }
    };
  }
};
