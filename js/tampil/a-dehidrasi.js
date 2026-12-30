/* Dehidrasi: tanda diisi sekali, lalu dipakai WHO, tabel RS, Maurice King, dan Daldiyono. */
import { h, isian, dataPasien, kolomData, ketData, hasil, kurang, saklar, tulisKah, kakiAlat, sumber, papan, pilihan, centang, hidup, lipat } from './alat-pakai.js';
import { TANDA, DH, MK, mkPts, WHO_KU, WHO_MN, skorRS, mauriceKing, dehidrasiWHO, daldiyono } from '../mesin/skor.js';
import { ribuan } from '../mesin/teks.js';

export function buat(ctx) {
  const st = isian(ctx, 'dehidrasi', { tanda: {}, m: {} }), D = dataPasien(ctx), p = papan(ctx.simpan), tl = k => ({ tulis: saklar(st, k, () => p.ubah()) });
  const m = st.m, T = st.tanda, an = () => D.anak;
  // keadaan umum dan minum versi WHO; dipakai juga untuk mengisi KU tabel RS dan Maurice King bila belum dipilih sendiri
  const nilai = (id, k, lab, opsi, auto, bila) => pilihan(p, lab, opsi, () => (m[k] == null ? null : m[k]), v => { m[k] = v; }, { auto, bila });
  const rinciRS = lipat('Tabel RS: ubah nilai tiap tanda', false, DH.map(x => nilai('rs', 'r' + x.id, x.lab, x.opts.map((o, i) => ({ l: o, k: String(i + 1) })), () => skorRS(D.semua(), m).rows.find(r => r.d.id === x.id).au)));
  const rinciMK = lipat('Maurice King: ubah nilai tiap tanda', false, MK.map(x => nilai('mk', 'm' + x.id, x.lab, x.opts.map((o, i) => ({ l: o, k: String(mkPts(x, i)) })), () => mauriceKing(D.semua(), m).rows.find(r => r.d.id === x.id).au)));
  const dal = h('div', { class: 'tumpuk' }, centang(p, 'Rasa haus atau muntah', () => m.dHaus, v => { m.dHaus = v; }, { poin: '+1' }), centang(p, 'Facies cholerica', () => m.dFC, v => { m.dFC = v; }, { poin: '+2' }), centang(p, 'Vox cholerica', () => m.dVC, v => { m.dVC = v; }, { poin: '+2' }), centang(p, "Washer's woman hand", () => m.dWW, v => { m.dWW = v; }, { poin: '+1' }));
  p.tambah(() => { dal.hidden = an(); });
  const lihat = () => {
    const d = D.semua(), w = dehidrasiWHO(d, m), r = skorRS(d, m), k = mauriceKing(d, m), q = daldiyono(d, m), on = q.items.filter(i => i.on);
    return [
      w.ok ? hasil('WHO', w.label, '', w.cls, Object.assign(tl('who'), { rinci: w.signs.length ? w.signs.join(', ') : 'tidak ada tanda' })) : kurang('WHO', w.miss),
      r.ok ? hasil('Tabel RS', String(r.total), r.label, r.cls, Object.assign(tl('rs'), { rinci: r.rows.map(x => x.d.short + ' ' + (x.v + 1)).join(', ') })) : kurang('Tabel RS', r.miss),
      k.ok ? hasil('Maurice King', String(k.total), k.label, k.cls, Object.assign(tl('mk'), { rinci: k.rows.map(x => x.d.short + ' ' + mkPts(x.d, x.v)).join(', ') })) : kurang('Maurice King', k.miss),
      D.anak ? null : hasil('Daldiyono', String(q.total), q.need != null ? 'kebutuhan sekitar ' + ribuan(q.need) + ' ml' : '', q.total > 7 ? 2 : q.total > 0 ? 1 : 0, Object.assign(tl('dal'), { rinci: on.map(i => i.short).join(', ') || null, ket: (q.noBB ? 'Isi BB untuk menghitung kebutuhan cairan. ' : '') + (q.noAge ? 'Usia belum diisi, pengurang umur belum dihitung.' : '') || null }))
    ];
  };
  const ambil = () => {
    const d = D.semua(), out = [], w = dehidrasiWHO(d, m), r = skorRS(d, m), k = mauriceKing(d, m), q = daldiyono(d, m), tb = (a, x, on) => a + (on ? '*' + x + '*' : x);
    if (w.ok && tulisKah(st, 'who')) out.push(tb('Status dehidrasi (WHO): ', w.label + (w.signs.length ? ' (' + w.signs.join(', ') + ')' : ''), w.cls > 0));
    if (r.ok && tulisKah(st, 'rs')) out.push(tb('Skor dehidrasi: ', r.total + ' (' + r.label + '; ' + r.rows.map(x => x.d.short + ' ' + (x.v + 1)).join(', ') + ')', r.cls > 0));
    if (k.ok && tulisKah(st, 'mk')) out.push(tb('Skor Maurice King: ', k.total + ' (' + k.label + '; ' + k.rows.map(x => x.d.short + ' ' + mkPts(x.d, x.v)).join(', ') + ')', k.cls > 0));
    if (!D.anak && q.total > 0 && tulisKah(st, 'dal')) out.push(tb('Skor Daldiyono: ', q.total + ' (' + q.items.filter(i => i.on).map(i => i.short).join(', ') + ')', true));
    return { bag: 'O', baris: out };
  };
  return h('div', { class: 'alat' },
    kolomData(p, D, ['anak', 'umur', 'bb', 'td', 'n', 'rr', 'kes']), hidup(p, () => { const t = ketData(D, ctx); return t ? h('p', { class: 'ket' }, t) : null; }),
    h('div', { class: 'tumpuk' }, pilihan(p, 'Keadaan umum', WHO_KU, () => m.wKu, v => { m.wKu = v; }), pilihan(p, 'Minum', WHO_MN, () => m.wMn, v => { m.wMn = v; }),
      TANDA.map(t => pilihan(p, t.lab, t.o, () => T[t.id], v => { T[t.id] = v; }, { bila: t.anak ? an : null })), dal),
    hidup(p, lihat, 'hasil-jajar'), rinciRS, rinciMK, h('p', { class: 'ket' }, 'Batas nadi dan napas di tabel RS dan Maurice King tidak disesuaikan usia, jadi pada bayi skornya cenderung lebih tinggi.'),
    kakiAlat(p, ctx, 'Skor dehidrasi', ambil), sumber('who', 'dehid', 'mk', 'dal', 'mtbs'));
}
