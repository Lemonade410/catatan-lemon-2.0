/* Pasien di ranjang, dilihat dari samping. Badannya berputar di panggul: 0 berbaring, 90 duduk tegak.
   Titik di dalam badan: [jauh dari panggul ke arah kepala, ke arah dada]. */
import { s, g, r1 } from './lukis.js';

export function ranjang() {
  const dalam = g(null), putar = g(null, s('rect', { class: 'an-benda-2', x: -6, y: -45, width: 180, height: 13, rx: 6 }), s('rect', { class: 'an-benda', x: 104, y: -34, width: 66, height: 20, rx: 10 }),
    s('rect', { class: 'an-kulit', x: -14, y: -25, width: 128, height: 50, rx: 24 }), s('rect', { class: 'an-kulit', x: 104, y: -11, width: 28, height: 22, rx: 6 }), s('circle', { class: 'an-kulit', cx: 142, cy: -1, r: 24 }), s('circle', { class: 'an-kulit', cx: 146, cy: 24, r: 5 }), dalam);
  const el = g(null, s('rect', { class: 'an-benda-2', x: 20, y: 262, width: 320, height: 9, rx: 4 }), s('rect', { class: 'an-benda-2', x: 184, y: 250, width: 156, height: 14, rx: 7 }), s('path', { class: 'an-garis', d: 'M44 271V292M316 271V292' }),
    s('rect', { class: 'an-kulit', x: 176, y: 212, width: 150, height: 32, rx: 16 }), s('path', { class: 'an-kulit', d: 'M312 240V206A8 8 0 0 1 330 206V240Z' }), putar);
  const arah = sudut => 'translate(190 220) rotate(' + r1(180 + sudut) + ')';
  return { el, dalam, arah, atur(sudut) { putar.setAttribute('transform', arah(sudut)); },
    // letak satu titik badan di gambar
    titik(sudut, x, y) { const a = (180 + sudut) * Math.PI / 180; return [190 + x * Math.cos(a) - y * Math.sin(a), 220 + x * Math.sin(a) + y * Math.cos(a)]; } };
}
