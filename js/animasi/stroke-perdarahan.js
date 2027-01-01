/* Stroke perdarahan: pembuluh rapuh, pecah, gumpalan membesar, otak terdorong, sisi tubuh sebaliknya lemah, lalu penanganan. */
import { s, g, geser, pudar, aliran, teks, label, lensa, pembuluh, lunak } from './lukis.js';
import { otakDepan, LETAK_PERDARAHAN } from './otak.js';
import { pengukur, orangLemah } from './alat-bantu.js';

const JARI = { k: 13, s: 24, b: 34 }, kecil = o => o.uk === 'k', otak = o => (o.sisi === 'ka' ? 'kanan' : 'kiri'), lawan = o => (o.sisi === 'ka' ? 'kiri' : 'kanan');

export default {
  id: 'stroke-perdarahan', judul: 'Stroke perdarahan', kotak: [0, 0, 360, 300],
  opsi: [{ k: 'sisi', l: 'Sisi otak', p: [['ka', 'Kanan'], ['ki', 'Kiri']] }, { k: 'uk', l: 'Perdarahan', p: [['k', 'Kecil'], ['s', 'Sedang'], ['b', 'Besar']] }], awal: { sisi: 'ka', uk: 's' },
  langkah: [
    { id: 'normal', j: 'Darah mengalir ke otak', t: 'Ini otak dilihat dari depan. Pembuluh darah mengantar oksigen dan makanan ke semua bagiannya, tanpa henti.' },
    { id: 'rapuh', j: 'Dinding pembuluh melemah', t: 'Tekanan darah tinggi bertahun-tahun membuat dinding pembuluh kecil di dalam otak menipis dan rapuh.' },
    { id: 'pecah', j: 'Pembuluh pecah', t: 'Saat dindingnya tidak kuat lagi, pembuluh pecah. Darah keluar dan masuk ke jaringan otak.' },
    { id: 'dorong', ms: 2200, j: o => (kecil(o) ? 'Darah menggumpal' : 'Otak terdorong'), t: o => (kecil(o) ? 'Darah terkumpul jadi gumpalan dan menekan otak di sekitarnya. Pada jam-jam pertama, gumpalan ini masih bisa bertambah besar.' : 'Darah terkumpul jadi gumpalan. Tulang kepala keras dan tidak bisa melebar, jadi otak terdorong ke sisi sebelahnya.') },
    { id: 'batang', ms: 1800, dok: true, j: 'Batang otak tertekan', t: 'Kalau tekanannya terus naik, otak terdorong ke bawah dan menekan batang otak. Bagian ini mengatur napas dan kesadaran, jadi keadaannya sangat gawat.' },
    { id: 'lemah', j: o => 'Tubuh sisi ' + lawan(o) + ' jadi lemah', t: o => 'Otak ' + otak(o) + ' mengatur tubuh sisi ' + lawan(o) + '. Karena itu yang lemah sisi sebaliknya. ' + (kecil(o) ? 'Bicara juga bisa pelo.' : 'Kesadaran juga bisa menurun.') },
    { id: 'tangani', j: 'Yang dikerjakan tim medis', t: o => 'Tekanan darah diturunkan dengan hati-hati, napas dijaga, dan kesadaran dipantau terus. ' + (kecil(o) ? 'Gumpalan kecil biasanya diserap tubuh pelan-pelan.' : 'Sebagian pasien perlu operasi untuk mengurangi tekanan di kepala.') }
  ],
  lukis() {
    const O = otakDepan(), W = pembuluh(50), L = lensa(44), U = pengukur('Tekanan darah'), M = orangLemah('');
    const sel = [-5, 3].map((y, i) => aliran('M-50 ' + y + 'H50', { w: 5.5, j: 15, d: i ? 1.1 : 0.9, kelas: 'al--sel' }));
    const semburan = g('pb-sembur', s('path', { d: 'M-7-18C-9-30-17-36-26-46H26C17-36 9-30 7-18Z' }), [-9, 0, 9].map((x, i) => aliran('M' + x * 0.4 + '-16L' + x * 1.9 + '-48', { w: 5, j: 13, d: 0.6 + i * 0.07, kelas: 'al--sel' }))), sumbat = s('path', { class: 'pb-sumbat', d: 'M-10-17C-8-27 8-27 10-17C8-13-8-13-10-17Z' });
    L.dalam.append(s('rect', { class: 'an-jaringan', x: -50, y: -50, width: 100, height: 100 }), W.el, ...sel, semburan, sumbat);
    const panah = g('an-panah', [-17, 0, 17].map(y => s('path', { d: 'M0 ' + y + 'h13m-5.500-5.500l5.500 5.500-5.500 5.500' }))), wadahPanah = g(null, panah);
    O.tambahan.after(wadahPanah);   // di bawah pembuluh dan gumpalan
    const tG = [1, -1].map(a => label(180 + a * 118, 36, 'Gumpalan|darah', 180 + a * 52, 108)), tB = label(66, 250, 'Batang otak', 176, 178);
    const el = g(null, O.el, teks(10, 18, 'Kanan pasien', 'an-t--sisi', 'start'), teks(350, 18, 'Kiri pasien', 'an-t--sisi', 'end'), L.el, U.el, M.el, tG, tB);
    return {
      el,
      nilai(id, o) {
        const ka = o.sisi === 'ka', R = JARI[o.uk], a = ka ? -1 : 1, n = ['normal', 'rapuh', 'pecah', 'dorong', 'batang', 'lemah', 'tangani'].indexOf(id), jari = [0, 0, R * 0.42, R, R * 1.06, R, R * 0.93][n];
        return { ka: ka ? jari : 0, ki: ka ? 0 : jari, turun: id === 'batang' ? 1 : 0, lx: a, lensa: id === 'rapuh' || id === 'pecah' || id === 'tangani' ? 1 : 0, rapuh: n > 0 ? 1 : 0, pecah: n >= 2 && n < 6 ? 1 : 0, sumbat: n === 6 ? 1 : 0,
          ukur: id === 'rapuh' || id === 'pecah' || id === 'tangani' ? 1 : 0, td: n === 0 ? 0.4 : n === 6 ? 0.5 : 0.9, orang: id === 'lemah' ? 1 : 0, lka: ka ? 0 : 1, lki: ka ? 1 : 0, panah: id === 'dorong' && !kecil(o) ? 1 : 0, tG: id === 'dorong' ? 1 : 0, tB: id === 'batang' ? 1 : 0 };
      },
      gambar(v) {
        O.gambar(v);
        const R = Math.max(v.ka, v.ki), a = v.ka > v.ki ? -1 : 1, tepiL = lunak(Math.abs(v.lx), 0.4, 0.9);
        L.letak(180 + v.lx * 130, 238, 180 + v.lx * LETAK_PERDARAHAN[0], LETAK_PERDARAHAN[1] + 8, 0.6 + 0.4 * v.lensa);
        pudar(L.el, v.lensa * tepiL);
        const b = x => Math.exp(-((x / 12) ** 2)), kempis = 1 - 0.55 * v.sumbat;
        W.gambar(x => -11 - 12 * v.rapuh * kempis * b(x), () => 12, (x, bawah) => (bawah ? 6 : 6 - 4 * v.rapuh * kempis * b(x * 0.8)));
        pudar(semburan, v.pecah); pudar(sumbat, v.sumbat);
        geser(U.el, 180 - v.lx * 128, 262); pudar(U.el, v.ukur * tepiL); U.atur(v.td);
        M.letak(180 - v.lx * 134, 290, 1.08); pudar(M.el, v.orang * tepiL); M.atur(v.lka, v.lki);
        geser(wadahPanah, a * (LETAK_PERDARAHAN[0] - R * 1.15), LETAK_PERDARAHAN[1] - 2); panah.setAttribute('transform', a > 0 ? 'scale(-1 1)' : ''); pudar(wadahPanah, v.panah);
        pudar(tG[0], v.tG * (v.ki > v.ka ? 1 : 0)); pudar(tG[1], v.tG * (v.ka >= v.ki ? 1 : 0)); pudar(tB, v.tB);
      }
    };
  }
};
