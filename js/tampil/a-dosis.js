/* Dosis anak per BB: hanya angka yang ada di Doc skor, dengan batas maksimumnya. */
import { h, dataPasien, kolomData, ketData, papan, medan, hidup, isian, numv } from './alat-pakai.js';
import { DOSIS_ANAK, hitungDosis, rumusDosis } from '../data/dosis.js';
import { normTeks } from '../mesin/teks.js';

export function buat(ctx) {
  const st = isian(ctx, 'dosis', { q: '' }), D = dataPasien(ctx), p = papan(ctx.simpan);
  const lihat = () => {
    const bb = numv(D.get('bb')), u = D.umur, q = normTeks(st.q).trim();
    if (!bb) return h('p', { class: 'kosong-besar' }, 'Isi BB anak. Usia dipakai untuk obat yang punya batas usia.');
    const G = DOSIS_ANAK.map(g => ({ g, o: g.o.filter(o => !q || normTeks(g.g + ' ' + o.n + ' ' + o.k).indexOf(q) >= 0) })).filter(x => x.o.length);
    if (!G.length) return h('p', { class: 'kosong-besar' }, 'Tidak ada obat yang cocok dengan “' + st.q.trim() + '”.');
    return G.map(x => h('section', { class: 'dosis' }, h('h3', null, x.g.g, ' ', h('a', { href: '#kartu-' + x.g.kode }, 'kartu')), h('ul', null, x.o.map(o => {
      const r = hitungDosis(o, bb, u), t = o.n + ' ' + (r.t || '');
      return h('li', { class: r.no ? 'lewat' : null }, h('div', { class: 'dosis-a' }, h('b', null, o.n), h('span', { class: 'dosis-n' }, r.t || r.no, r.kena ? h('em', null, 'kena batas') : null)), h('p', { class: 'ket' }, [rumusDosis(o), o.k].filter(Boolean).join('; ') + '.'),
        r.t && ctx.masuk ? h('button', { type: 'button', class: 'taut', 'aria-label': 'Masukkan ' + t + ' ke P', onclick: () => ctx.masuk('P', [t], o.n) }, 'Masukkan ke P') : null);
    }))));
  };
  return h('div', { class: 'alat' }, kolomData(p, D, ['bb', 'umur']), hidup(p, () => { const t = ketData(D, ctx); return t ? h('p', { class: 'ket' }, t) : null; }),
    medan(p, 'Cari obat', () => st.q, v => { st.q = v; }, { contoh: 'mis. midazolam, kejang', tipe: 'search' }),
    h('p', { class: 'awas' }, 'Cek ulang dengan formularium dan protokol RS sebelum memberi. Dosis anak tidak boleh melebihi dosis dewasa.'), hidup(p, lihat));
}
