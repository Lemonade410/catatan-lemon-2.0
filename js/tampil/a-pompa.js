/* Obat penopang lewat syringe pump: dosis ke mL/jam dan sebaliknya. Rentang dan pengenceran umum dari Doc skor. */
import { h, isian, dataPasien, kolomData, hasil, papan, pilihan, medan, hidup, kakiAlat, numv } from './alat-pakai.js';
import { POMPA, pompaMl, pompaDosis } from '../data/dosis.js';
import { fmt } from '../mesin/teks.js';

const rap = (v, d) => { const s = fmt(v, d); return s.indexOf(',') < 0 ? s : s.replace(/,?0+$/, ''); };
export function buat(ctx) {
  const st = isian(ctx, 'pompa', { id: null, o: {} }), D = dataPasien(ctx), p = papan(ctx.simpan);
  const P = () => POMPA.find(x => x.id === st.id), S = () => st.o[st.id] || (st.o[st.id] = { dosis: '', ml: '', obat: null, vol: null, arah: 0 });
  const obat = () => { const q = P(), s = S(); return s.obat != null && s.obat !== '' ? numv(s.obat) : q.obat; }, vol = () => { const s = S(); return s.vol != null && s.vol !== '' ? numv(s.vol) : P().vol; };
  const hitung = () => {
    const q = P(); if (!q) return null;
    const s = S(), bb = numv(D.get('bb')), o = obat(), v = vol(), miss = [];
    if (!q.U && !bb) miss.push('BB'); if (!o) miss.push('jumlah obat'); if (!v) miss.push('volume');
    const x = numv(s.arah ? s.ml : s.dosis !== '' ? s.dosis : q.awal); if (x == null) miss.push(s.arah ? 'kecepatan' : 'dosis');
    if (miss.length) return { miss };
    const dosis = s.arah ? pompaDosis(q, x, bb, o, v) : x, ml = s.arah ? x : pompaMl(q, x, bb, o, v), k = q.U ? o / v : o * 1000 / v;
    return { q, dosis, ml, k, bb, o, v, lebih: q.maks && dosis > q.maks };
  };
  const teks = r => r.q.n + ' ' + rap(r.o, 2) + ' ' + r.q.uo + '/' + rap(r.v, 1) + ' ml, ' + rap(r.dosis, 3) + ' ' + r.q.sat + ' = ' + rap(r.ml, 1) + ' ml/jam';
  const isiObat = h('div', { class: 'tumpuk' },
    pilihan(p, 'Yang diketahui', ['Dosis', 'Kecepatan pompa'], () => S().arah, v => { S().arah = v; }, { wajib: true }),
    h('div', { class: 'data' },
      medan(p, 'Dosis', () => S().dosis, v => { S().dosis = v; }, { mode: 'decimal', auto: () => (P() ? P().awal : ''), bila: () => !!P() && !S().arah }), medan(p, 'Kecepatan', () => S().ml, v => { S().ml = v; }, { mode: 'decimal', satuan: 'ml/jam', bila: () => !!P() && !!S().arah }),
      medan(p, 'Jumlah obat', () => S().obat, v => { S().obat = v; }, { mode: 'decimal', auto: () => (P() && P().obat ? rap(P().obat, 2) : ''), contoh: 'isi dulu' }), medan(p, 'Dalam', () => S().vol, v => { S().vol = v; }, { mode: 'decimal', satuan: 'ml', auto: () => (P() ? String(P().vol) : '') })));
  p.tambah(() => { isiObat.hidden = !P(); });
  const lihat = () => {
    const q = P();
    if (!q) return h('p', { class: 'kosong-besar' }, 'Pilih obatnya.');
    const r = hitung(), rentang = h('p', { class: 'ket' }, h('b', null, 'Dewasa: '), q.dw + '. ', q.an ? [h('b', null, 'Anak: '), q.an + '.'] : null, q.U ? '' : ' Satuan ' + q.sat + ' kecuali ditulis lain.');
    if (r.miss) return [rentang, h('p', { class: 'kosong-besar' }, 'Isi ' + r.miss.join(', ') + '.')];
    return [rentang, hasil(q.n, rap(S().arah ? r.dosis : r.ml, S().arah ? 3 : 1), S().arah ? q.sat : 'ml/jam', r.lebih ? 2 : 0, { rinci: 'Konsentrasi ' + rap(r.k, 2) + (q.U ? ' U/ml' : ' µg/ml') + (q.U ? '' : ', BB ' + rap(r.bb, 1) + ' kg'), ket: (r.lebih ? 'Di atas dosis maksimum ' + q.maks + ' ' + q.sat + '. ' : '') + (!q.U && r.ml > 0 ? 'Tiap 1 ml/jam = ' + rap(r.dosis / r.ml, 4) + ' ' + q.sat + '. ' : '') + (q.id === 'epi' && !D.anak ? 'Setara ' + rap(r.dosis * r.bb, 1) + ' µg/menit.' : '') }),
      q.pas && r.bb ? h('p', { class: 'ket' }, 'Jalan pintas: ' + rap(q.pas * r.bb, 1) + ' mg dalam 50 ml, 1 ml/jam = ' + (q.pas === 3 ? '1' : '0,1') + ' ' + q.sat + '.') : null];
  };
  return h('div', { class: 'alat' }, pilihan(p, 'Obat', POMPA.map(x => ({ l: x.n, v: x.id })), () => st.id, v => { st.id = v; }), kolomData(p, D, ['bb', 'umur']), isiObat, hidup(p, lihat),
    h('p', { class: 'ket' }, 'Angka abu-abu adalah pengenceran umum. Hitung ulang dari konsentrasi yang benar-benar dibuat, dan ikuti protokol RS.'),
    kakiAlat(p, ctx, 'Obat penopang', () => { const r = P() && hitung(); return { bag: 'P', baris: r && !r.miss ? ['drip ' + teks(r)] : [] }; }),
    h('p', { class: 'ket' }, 'Rentang dosis dari kartu “Obat penopang”. ', h('a', { href: '#kartu-penopang' }, 'Buka kartunya')));
}
