/* Hitungan pendek: usia kehamilan, IMT dan BB ideal, MAP, indeks Brinkman. */
import { h, isian, dataPasien, kolomData, hasil, papan, medan, hidup, gugus, kakiAlat, saklar, tulisKah, sumber } from './alat-pakai.js';
import { imt, bbIdeal, brinkman, kehamilan } from '../mesin/skor.js';
import { mapDari } from '../mesin/ttv.js';
import { fmt, parseISO, todayMid, tglText } from '../mesin/teks.js';

// Batas IMT dewasa dari Kemenkes RI (Pedoman Gizi Seimbang)
const katImt = v => (v < 17 ? ['kurus tingkat berat', 2] : v < 18.5 ? ['kurus tingkat ringan', 1] : v <= 25 ? ['normal', 0] : v <= 27 ? ['gemuk tingkat ringan', 1] : ['gemuk tingkat berat', 2]);
export function buat(ctx) {
  const st = isian(ctx, 'hitung', { hpht: '', btg: '', th: '' }), D = dataPasien(ctx), p = papan(ctx.simpan), tl = k => ({ tulis: saklar(st, k, () => p.ubah()) });
  const uk = () => kehamilan(parseISO(st.hpht), todayMid());
  const lihatHamil = () => { const k = uk(); return k ? hasil('Usia kehamilan', k.w + ' minggu ' + k.d + ' hari', 'taksiran persalinan ' + tglText(k.hpl), 0, tl('uk')) : h('p', { class: 'ket' }, st.hpht ? 'HPHT di luar rentang 0 sampai 44 minggu.' : 'Isi hari pertama haid terakhir.'); };
  const lihatBadan = () => {
    const d = D.semua(), v = imt(d.bb, d.tb), b = bbIdeal(d.tb, d.sex), m = mapDari(d.td);
    if (D.anak && v != null) return [h('p', { class: 'ket' }, 'IMT anak dinilai menurut usia di alat Status gizi.'), m != null ? hasil('MAP', String(m), 'mmHg', m < 65 ? 2 : 0, tl('map')) : null];
    return [v != null ? hasil('IMT', fmt(v, 1), 'kg/m², ' + katImt(v)[0], katImt(v)[1], Object.assign(tl('imt'), { ket: 'Batas Kemenkes untuk dewasa: normal 18,5 sampai 25,0.' })) : null, b != null ? hasil('BB ideal (Devine)', fmt(b, 1), 'kg', 0, tl('bbi')) : null, m != null ? hasil('MAP', String(m), 'mmHg', m < 65 ? 2 : 0, tl('map')) : null, v == null && b == null && m == null ? h('p', { class: 'ket' }, 'Isi BB dan TB untuk IMT, TB dan kelamin untuk BB ideal, TD untuk MAP.') : null];
  };
  const lihatRokok = () => { const b = brinkman(st.btg, st.th); return b ? hasil('Indeks Brinkman', String(b.v), b.k, b.v >= 600 ? 2 : b.v >= 200 ? 1 : 0, tl('ib')) : h('p', { class: 'ket' }, 'Ringan di bawah 200, sedang 200 sampai 599, berat mulai 600.'); };
  const ambil = () => {
    const d = D.semua(), out = [], k = uk(), v = D.anak ? null : imt(d.bb, d.tb), b = D.anak ? null : bbIdeal(d.tb, d.sex), m = mapDari(d.td), r = brinkman(st.btg, st.th);
    if (k && tulisKah(st, 'uk')) out.push('UK ' + k.w + ' minggu ' + k.d + ' hari, HPHT ' + tglText(parseISO(st.hpht)) + ', taksiran persalinan ' + tglText(k.hpl));
    if (v != null && tulisKah(st, 'imt')) out.push('IMT: ' + fmt(v, 1) + ' kg/m² (' + katImt(v)[0] + ')');
    if (b != null && tulisKah(st, 'bbi')) out.push('BB ideal: ' + fmt(b, 1) + ' kg');
    if (m != null && tulisKah(st, 'map')) out.push('MAP: ' + m + ' mmHg');
    if (r && tulisKah(st, 'ib')) out.push('Indeks Brinkman: ' + r.v + ' (' + r.k + ')');
    return { bag: 'O', baris: out };
  };
  return h('div', { class: 'alat' },
    gugus('Kehamilan', h('div', { class: 'data' }, medan(p, 'HPHT', () => st.hpht, v => { st.hpht = v; }, { tipe: 'date' })), hidup(p, lihatHamil)),
    gugus('Badan dan tekanan darah', kolomData(p, D, ['anak', 'umur', 'sex', 'bb', 'tb', 'td']), hidup(p, lihatBadan, 'hasil-jajar')),
    gugus('Merokok', h('div', { class: 'data' }, medan(p, 'Batang per hari', () => st.btg, v => { st.btg = v; }, { mode: 'decimal' }), medan(p, 'Lama', () => st.th, v => { st.th = v; }, { mode: 'decimal', satuan: 'tahun' })), hidup(p, lihatRokok)),
    kakiAlat(p, ctx, 'Hitungan', ambil), sumber('ib', 'obg'));
}
