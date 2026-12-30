/* Fungsi ginjal: CKD-EPI 2021 dan Cockcroft-Gault (dewasa), Schwartz (anak). */
import { h, isian, dataPasien, kolomData, ketData, hasil, kurang, saklar, tulisKah, kakiAlat, sumber, papan, pilihan, hidup, clean } from './alat-pakai.js';
import { ginjal, kdigo } from '../mesin/skor.js';
import { fmt } from '../mesin/teks.js';

export function buat(ctx) {
  const st = isian(ctx, 'ginjal'), D = dataPasien(ctx), p = papan(ctx.simpan);
  const ambil = () => {
    const d = D.semua(), r = ginjal(d);
    if (r.scr == null) return { bag: 'O', baris: [] };
    const B = r.list.filter(x => x.v != null && tulisKah(st, x.id));
    return { bag: 'O', baris: B.length ? ['Kreatinin ' + clean(d.cr) + (d.crU === 1 ? ' µmol/L (' + fmt(r.scr, 2) + ' mg/dL)' : ' mg/dL') + '; ' + B.map(x => { const t = (x.id === 'schw' ? 'eGFR Schwartz' : x.name) + ' ' + Math.round(x.v) + ' ' + x.unit; return x.v < 60 ? '*' + t + '*' : t; }).join('; ')] : [] };
  };
  return h('div', { class: 'alat' },
    kolomData(p, D, ['anak', 'umur', 'sex', 'bb', 'tb', 'cr']), pilihan(p, 'Satuan kreatinin', ['mg/dL', 'µmol/L'], () => D.get('crU') || 0, v => D.set('crU', v), { wajib: true }),
    hidup(p, () => { const t = ketData(D, ctx); return t ? h('p', { class: 'ket' }, t) : null; }),
    hidup(p, () => {
      const r = ginjal(D.semua());
      if (r.scr == null) return h('p', { class: 'kosong-besar' }, clean(D.get('cr')) ? 'Angka kreatinin tidak terbaca.' : 'Isi kreatinin untuk menghitung.');
      return r.list.map(x => (x.v != null ? hasil(x.name, String(Math.round(x.v)), x.unit, x.v < 30 ? 2 : x.v < 60 ? 1 : 0, { tulis: saklar(st, x.id, () => p.ubah()), rinci: x.g ? 'setara kategori ' + kdigo(x.v) + ' KDIGO bila kronik' : null, ket: x.note }) : x.miss.length ? kurang(x.name, x.miss) : hasil(x.name, x.note, '', null)));
    }, 'hasil-jajar'),
    h('p', { class: 'ket' }, 'Rumus mengandaikan kreatinin stabil; pada gangguan ginjal akut hasilnya tidak akurat.'),
    kakiAlat(p, ctx, 'Fungsi ginjal', ambil), sumber('egfr'));
}
