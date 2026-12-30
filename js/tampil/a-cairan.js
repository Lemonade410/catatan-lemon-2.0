/* Kalkulator cairan: pedoman berdampingan, tiap baris bisa langsung masuk ke P. */
import { h, isian, dataPasien, kolomData, ketData, sumber, papan, pilihan, medan, centang, hidup, tombol, salin, numv } from './alat-pakai.js';
import { KONDISI, FASE_DBD, baris, tetesan } from '../mesin/cairan.js';
import { DERAJAT, dehidrasiWHO, skorRS, daldiyono, bbIdeal } from '../mesin/skor.js';
import { hitungGizi, muatGizi, tabelGizi, blokTulis } from '../mesin/gizi.js';
import { setelan } from '../setelan.js';
import { fmt, ribuan } from '../mesin/teks.js';

export function buat(ctx) {
  const st = isian(ctx, 'cairan', { cond: null, bb: 0 }), D = dataPasien(ctx), p = papan(ctx.simpan);
  const dm = () => (ctx.alat.dehidrasi || {}).m || {};
  const auto = () => { const d = D.semua(), w = dehidrasiWHO(d, dm()); if (w.ok) return { v: w.cls, s: 'WHO' }; const r = skorRS(d, dm()); return r.ok ? { v: r.cls, s: 'tabel RS' } : null; };
  // BB ideal: Devine untuk dewasa, BBI dari status gizi untuk anak
  const bbPakai = () => {
    const d = D.semua();
    if (st.bb !== 1) return { v: numv(d.bb), t: 'BB aktual', no: 'Isi BB untuk menghitung.' };
    if (!d.anak) return { v: bbIdeal(d.tb, d.sex), t: 'BB ideal (Devine)', no: 'BB ideal (Devine) butuh TB dan jenis kelamin.' };
    if (!tabelGizi()) { muatGizi().then(() => p.segar(), () => {}); return { v: null, no: 'Memuat tabel BB ideal anak…' }; }
    const g = ctx.alat.gizi || {}, r = hitungGizi(d, { dob: g.dob, tgl: g.tgl, cara: g.cara }, setelan.gizi, setelan.gizi.ambang), b = blokTulis(r) || (r && r.blocks[0]);
    return { v: b && b.bbi ? b.bbi : null, t: 'BB ideal (status gizi)', no: 'BB ideal anak butuh usia, jenis kelamin, BB, dan PB/TB.' };
  };
  const lihat = () => {
    if (st.cond == null) return h('p', { class: 'kosong-besar' }, 'Pilih kondisinya untuk melihat hitungan tiap pedoman.');
    const B = bbPakai();
    if (B.v == null || B.v <= 0) return h('p', { class: 'kosong-besar' }, B.no);
    const d = D.semua(), a = auto(), f = { cond: st.cond, dx: st.dx != null ? st.dx : a ? a.v : null, dbd: st.dbd == null ? null : st.dbd, tbsa: st.tbsa || '', jam: st.jam || '', listrik: !!st.listrik };
    const r = baris(B.v, d, f, d.anak ? null : daldiyono(d, dm()));
    return [h('p', { class: 'ket' }, 'Dihitung dengan ' + B.t + ' ' + fmt(B.v, 1).replace(/,0$/, '') + ' kg, aturan ' + (d.anak ? 'anak' : 'dewasa') + '.'),
      h('ul', { class: 'cair' }, r.rows.map(x => h('li', { class: x.fit ? 'cair-pas' : null }, h('div', { class: 'cair-k' }, h('b', null, x.src), x.fit ? h('em', null, 'sesuai derajat') : null), h('p', { class: 'cair-h' }, x.res.map(t => h('span', null, t))), h('p', { class: 'cair-f' }, x.f),
        x.lim ? h('p', { class: 'cair-l' }, h('b', null, 'Batas: '), x.lim) : null, x.ref ? h('p', { class: 'cair-s' }, 'Sumber: ' + x.ref) : null,
        x.p ? h('div', { class: 'cair-b' }, ctx.masuk ? tombol('Masukkan ke P', () => ctx.masuk('P', [x.p], 'Cairan'), { ikon: 'sisip' }) : tombol('Salin', () => salin(x.p, 'Baris cairan tersalin'), { ikon: 'salin' }), h('span', null, x.p)) : null))),
      r.notes.map(n => h('p', { class: 'ket' }, n))];
  };
  const tetes = hidup(p, () => { const a = tetesan(st.tv, st.tj, 20), b = tetesan(st.tv, st.tj, 60); return a ? h('p', { class: 'hasil-baris' }, h('b', null, ribuan(a.mlJam) + ' ml/jam'), ' = ' + Math.round(a.tpm) + ' tpm makro (20 tetes/ml) atau ' + Math.round(b.tpm) + ' tpm mikro (60 tetes/ml)') : h('p', { class: 'ket' }, 'Isi volume dan lama pemberian.'); });
  return h('div', { class: 'alat' },
    kolomData(p, D, ['anak', 'umur', 'sex', 'bb', 'tb']), hidup(p, () => { const t = ketData(D, ctx); return t ? h('p', { class: 'ket' }, t) : null; }),
    pilihan(p, 'Kondisi', KONDISI, () => st.cond, v => { st.cond = v; }), pilihan(p, 'Dihitung dengan', ['BB aktual', 'BB ideal'], () => st.bb, v => { st.bb = v; }, { wajib: true, bila: () => st.cond != null }),
    pilihan(p, 'Derajat dehidrasi', DERAJAT, () => (st.dx == null ? null : st.dx), v => { st.dx = v; }, { bila: () => st.cond === 1, auto: () => { const a = auto(); return a ? a.v : null; }, ket: () => { const a = auto(); return st.dx != null ? '' : a ? 'Otomatis dari skor ' + a.s + ' di alat Dehidrasi.' : 'Terisi otomatis bila skor WHO atau tabel RS di alat Dehidrasi lengkap.'; } }),
    pilihan(p, 'Fase DBD', FASE_DBD, () => (st.dbd == null ? null : st.dbd), v => { st.dbd = v; }, { bila: () => st.cond === 2, ket: () => (st.dbd == null ? 'Belum dipilih, semua fase ditampilkan.' : '') }),
    h('div', { class: 'data' }, medan(p, 'Luas luka bakar', () => st.tbsa, v => { st.tbsa = v; }, { satuan: '% TBSA', mode: 'decimal', bila: () => st.cond === 3 }), medan(p, 'Sejak kejadian', () => st.jam, v => { st.jam = v; }, { satuan: 'jam', mode: 'decimal', bila: () => st.cond === 3 }), centang(p, 'Trauma listrik', () => st.listrik, v => { st.listrik = v; }, { bila: () => st.cond === 3 })),
    hidup(p, lihat), h('section', { class: 'gugus' }, h('h3', null, 'Tetesan infus'), h('div', { class: 'data' }, medan(p, 'Volume', () => st.tv, v => { st.tv = v; }, { satuan: 'ml', mode: 'decimal' }), medan(p, 'Dalam', () => st.tj, v => { st.tj = v; }, { satuan: 'jam', mode: 'decimal' })), tetes), sumber('fluid', 'dal'));
}
