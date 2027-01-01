/* Elektrolit: natrium koreksi, osmolalitas, anion gap, kalsium koreksi. Yang angkanya sudah lengkap langsung terhitung, sisanya boleh kosong. */
import { h, isian, dataPasien, hasil, saklar, tulisKah, kakiAlat, sumber, papan, medan, hidup, clean } from './alat-pakai.js';
import { elektrolit, ELEKTROLIT } from '../mesin/skor.js';
import { fmt } from '../mesin/teks.js';

const angka = x => fmt(x.v, x.id === 'cak' ? 1 : 0);
export function buat(ctx) {
  const st = isian(ctx, 'elektrolit'), D = dataPasien(ctx), p = papan(ctx.simpan);
  // glukosa bisa terisi dari catatan, yang lain diketik
  const get = k => (k === 'gds' ? D.get('gds') : st[k]), set = (k, v) => { if (k === 'gds') D.set('gds', v); else st[k] = v; };
  const hitung = () => elektrolit(Object.fromEntries(ELEKTROLIT.map(([k]) => [k, get(k)])));
  const ambil = () => {
    const B = hitung().list.filter(x => tulisKah(st, x.id));
    return { bag: 'O', baris: B.length ? [B.map(x => { const t = x.nama + ' ' + angka(x) + ' ' + x.sat; return x.w ? '*' + t + '*' : t; }).join('; ')] : [] };
  };
  return h('div', { class: 'alat' },
    h('div', { class: 'data' }, ELEKTROLIT.map(([k, nama, sat]) => medan(p, nama, () => get(k), v => set(k, clean(v)), { satuan: sat, mode: 'decimal', maks: 7 }))),
    hidup(p, () => {
      const r = hitung();
      return [r.luar.length ? h('p', { class: 'awas' }, 'Periksa angkanya: ' + r.luar.join(', ') + '.') : null,
        r.list.length ? h('div', { class: 'hasil-jajar' }, r.list.map(x => hasil(x.nama, angka(x), x.sat + (x.arti ? ', ' + x.arti : ''), x.w, { tulis: saklar(st, x.id, () => p.ubah()), ket: x.ket })))
          : h('ul', { class: 'polos' }, ['Natrium dan glukosa: natrium koreksi dan osmolalitas', 'Natrium, klorida, dan bikarbonat: anion gap', 'Kalsium dan albumin: kalsium koreksi'].map(t => h('li', null, t)))];
    }, 'tumpuk'),
    kakiAlat(p, ctx, 'Elektrolit', ambil), sumber('elk'));
}
