/* Hitungan pendek: usia kehamilan, IMT dan BB ideal, MAP, QTc, indeks Brinkman. */
import { h, isian, dataPasien, kolomData, hasil, papan, medan, hidup, gugus, kakiAlat, saklar, tulisKah, sumber } from './alat-pakai.js';
import { imt, bbIdeal, brinkman, kehamilan, qtc } from '../mesin/skor.js';
import { mapDari } from '../mesin/ttv.js';
import { fmt, parseISO, todayMid, tglText } from '../mesin/teks.js';

// Batas IMT dewasa dari Kemenkes RI (Pedoman Gizi Seimbang)
const katImt = v => (v < 17 ? ['kurus tingkat berat', 2] : v < 18.5 ? ['kurus tingkat ringan', 1] : v <= 25 ? ['normal', 0] : v <= 27 ? ['gemuk tingkat ringan', 1] : ['gemuk tingkat berat', 2]);
export function buat(ctx) {
  const st = isian(ctx, 'hitung', { hpht: '', qt: '', laju: '', btg: '', th: '' }), D = dataPasien(ctx), p = papan(ctx.simpan), tl = k => ({ tulis: saklar(st, k, () => p.ubah()) });
  const uk = () => kehamilan(parseISO(st.hpht), todayMid());
  const lihatHamil = () => { const k = uk(); return k ? hasil('Usia kehamilan', k.w + ' minggu ' + k.d + ' hari', 'taksiran persalinan ' + tglText(k.hpl), 0, tl('uk')) : h('p', { class: 'ket' }, st.hpht ? 'HPHT di luar rentang 0 sampai 44 minggu.' : 'Isi hari pertama haid terakhir.'); };
  const lihatBadan = () => {
    const d = D.semua(), v = imt(d.bb, d.tb), b = bbIdeal(d.tb, d.sex), m = mapDari(d.td);
    if (D.anak && v != null) return [h('p', { class: 'ket' }, 'IMT anak dinilai menurut usia di alat Status gizi.'), m != null ? hasil('MAP', String(m), 'mmHg', m < 65 ? 2 : 0, tl('map')) : null];
    return [v != null ? hasil('IMT', fmt(v, 1), 'kg/m², ' + katImt(v)[0], katImt(v)[1], Object.assign(tl('imt'), { ket: 'Batas Kemenkes untuk dewasa: normal 18,5 sampai 25,0.' })) : null, b != null ? hasil('BB ideal (Devine)', fmt(b, 1), 'kg', 0, tl('bbi')) : null, m != null ? hasil('MAP', String(m), 'mmHg', m < 65 ? 2 : 0, tl('map')) : null, v == null && b == null && m == null ? h('p', { class: 'ket' }, 'Isi BB dan TB untuk IMT, TB dan kelamin untuk BB ideal, TD untuk MAP.') : null];
  };
  // Batas panjang menurut kelamin: >450 ms laki-laki, >460 ms perempuan; >500 ms berisiko torsades
  const lihatQt = () => {
    const q = qtc(st.qt, st.laju), sx = D.get('sex');
    if (!q) return h('p', { class: 'ket' }, 'Ukur QT di II atau V5. Panjang bila >450 ms pada laki-laki atau >460 ms pada perempuan.');
    const v = Math.round(q[q.pakai]), L = sx === 1 ? 460 : 450;
    return hasil('QTc ' + (q.pakai === 'b' ? 'Bazett' : 'Fridericia'), String(v), 'ms, ' + (v > 500 ? 'sangat panjang, risiko torsades' : v > L ? 'panjang' : v < 350 ? 'pendek' : 'tidak memanjang'), v > 500 ? 2 : v > L || v < 350 ? 1 : 0, Object.assign(tl('qt'), { ket: (q.pakai === 'b' ? 'Fridericia ' + Math.round(q.f) + ' ms.' : 'Dipakai karena lajunya di luar 60–100. Bazett ' + Math.round(q.b) + ' ms.') + (sx == null ? ' Batas yang dipakai 450 ms; isi kelamin untuk batas perempuan.' : '') }));
  };
  const lihatRokok = () => { const b = brinkman(st.btg, st.th); return b ? hasil('Indeks Brinkman', String(b.v), b.k, b.v >= 600 ? 2 : b.v >= 200 ? 1 : 0, tl('ib')) : h('p', { class: 'ket' }, 'Ringan di bawah 200, sedang 200 sampai 599, berat mulai 600.'); };
  const ambil = () => {
    const d = D.semua(), out = [], k = uk(), v = D.anak ? null : imt(d.bb, d.tb), b = D.anak ? null : bbIdeal(d.tb, d.sex), m = mapDari(d.td), r = brinkman(st.btg, st.th);
    if (k && tulisKah(st, 'uk')) out.push('UK ' + k.w + ' minggu ' + k.d + ' hari, HPHT ' + tglText(parseISO(st.hpht)) + ', taksiran persalinan ' + tglText(k.hpl));
    if (v != null && tulisKah(st, 'imt')) out.push('IMT: ' + fmt(v, 1) + ' kg/m² (' + katImt(v)[0] + ')');
    if (b != null && tulisKah(st, 'bbi')) out.push('BB ideal: ' + fmt(b, 1) + ' kg');
    if (m != null && tulisKah(st, 'map')) out.push('MAP: ' + m + ' mmHg');
    const q = qtc(st.qt, st.laju);
    if (q && tulisKah(st, 'qt')) { const v = Math.round(q[q.pakai]), t = 'QTc ' + v + ' ms (' + (q.pakai === 'b' ? 'Bazett' : 'Fridericia') + ', QT ' + st.qt.trim() + ' ms, laju ' + st.laju.trim() + ')'; out.push(v > (D.get('sex') === 1 ? 460 : 450) ? '*' + t + '*' : t); }
    if (r && tulisKah(st, 'ib')) out.push('Indeks Brinkman: ' + r.v + ' (' + r.k + ')');
    return { bag: 'O', baris: out };
  };
  return h('div', { class: 'alat' },
    gugus('Kehamilan', h('div', { class: 'data' }, medan(p, 'HPHT', () => st.hpht, v => { st.hpht = v; }, { tipe: 'date' })), hidup(p, lihatHamil)),
    gugus('Badan dan tekanan darah', kolomData(p, D, ['anak', 'umur', 'sex', 'bb', 'tb', 'td']), hidup(p, lihatBadan, 'hasil-jajar')),
    gugus('QTc', h('div', { class: 'data' }, medan(p, 'QT', () => st.qt, v => { st.qt = v; }, { mode: 'decimal', satuan: 'ms' }), medan(p, 'Laju', () => st.laju, v => { st.laju = v; }, { mode: 'decimal', satuan: 'x/menit' })), hidup(p, lihatQt)),
    gugus('Merokok', h('div', { class: 'data' }, medan(p, 'Batang per hari', () => st.btg, v => { st.btg = v; }, { mode: 'decimal' }), medan(p, 'Lama', () => st.th, v => { st.th = v; }, { mode: 'decimal', satuan: 'tahun' })), hidup(p, lihatRokok)),
    kakiAlat(p, ctx, 'Hitungan', ambil), sumber('ib', 'obg', 'qtc'));
}
