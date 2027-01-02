/* Kalkulator obat: dipakai di dalam tiap obat (menu Obat dan dosis) dan sebagai alat sendiri (a-kalkulator.js).
   Dosis diisi sendiri dari baris dosis di atasnya; di sini hanya menghitung mL, tablet, tetes, dan mL/jam. */
import { h, pilihan, medan, hidup, hasil, numv, salin, tombol } from './alat-pakai.js';
import { bacaSediaan, hitungObat, infusKontinu } from '../mesin/kalkulator.js';
import { angkaDosis } from '../mesin/obat.js';

const SATUAN = { mg: ['mg', 'g', 'mcg'], IU: ['IU'], mEq: ['mEq'], mmol: ['mmol'] };
const a = v => (v == null ? '' : angkaDosis(v)), tulisSat = (v, s) => (s === 'mg' && v < 1 ? a(v * 1000) + ' mcg' : s === 'mg' && v >= 1000 ? a(v / 1000) + ' g' : a(v) + ' ' + s);
// Sediaan yang bisa dihitung, dari teks FORNAS dan teks sediaan di obat.js, tanpa yang dobel
export function daftarSediaan(teks) {
  const L = [], sudah = new Set();
  teks.forEach(t => { const s = bacaSediaan(t); if (!s) return; const k = s.bentuk + s.jumlah + s.sat + s.per; if (!sudah.has(k)) { sudah.add(k); L.push(s); } });
  return L;
}
const sedManual = m => { const j = numv(m.j), v = numv(m.v); if (!(j > 0)) return null; const t = (m.b === 'serbuk' ? 'vial ' : m.b === 'padat' ? 'tab ' : 'inj ') + m.j + ' ' + (m.s || 'mg') + (m.b === 'cair' ? '/' + (v > 0 && v !== 1 ? m.v + ' ' : '') + 'mL' : ''); return bacaSediaan(t); };

/* p papan, st tempat isian (disimpan), o = { nama, sediaan: [hasil bacaSediaan], bb: () => BB pasien, masuk(teks) | null } */
export function kalkulator(p, st, o) {
  if (!st.m) Object.assign(st, { m: 0, i: 0, dosis: '', sat: null, kg: false, larut: '', encer: '', lama: '', tetes: 20, kd: '', ks: 'mcg', kw: 'menit', kkg: true, kj: '', kv: '', man: { b: 'cair', j: '', s: 'mg', v: '' } });
  const S = o.sediaan, manual = () => st.i >= S.length, sed = () => (manual() ? sedManual(st.man) : S[st.i]);
  const satPilih = () => { const s = sed(); return s ? SATUAN[s.sat] || [s.sat] : ['mg']; }, sat = () => (satPilih().indexOf(st.sat) >= 0 ? st.sat : satPilih()[0]);
  const bb = () => o.bb();
  const opsiSed = S.map((s, i) => ({ l: s.t, v: i })).concat([{ l: 'Sediaan lain', v: S.length }]);
  const hitung = () => hitungObat({ dosis: numv(st.dosis), sat: sat(), perKg: st.kg, bb: bb(), sed: sed(), larut: numv(st.larut), encer: numv(st.encer), lama: numv(st.lama), faktor: st.tetes });
  const teks = r => {
    const s = sed(), d = tulisSat(r.dosis, r.satDasar) + (st.kg ? ' (' + String(st.dosis).replace('.', ',') + ' ' + sat() + '/kg × ' + a(bb()) + ' kg)' : '');
    if (r.tablet != null) return o.nama + ' ' + d + ' = ' + a(r.tablet) + ' ' + r.satuan + ' ' + s.t;
    return o.nama + ' ' + d + ' = ' + a(r.ml) + ' mL ' + s.t + (s.bentuk === 'serbuk' ? ' dilarutkan ' + st.larut + ' mL' : '') + (r.infus ? ', dalam ' + a(r.infus.volume) + ' mL' + (r.infus.mlJam ? ' selama ' + st.lama + ' menit = ' + a(r.infus.mlJam) + ' mL/jam' + (r.infus.tpm ? ' (' + a(r.infus.tpm) + ' tpm)' : '') : '') : '');
  };
  const teksK = r => o.nama + ' ' + String(st.kd).replace('.', ',') + ' ' + st.ks + (st.kkg ? '/kg' : '') + '/' + st.kw + ', ' + st.kj + ' ' + st.ks.replace('mcg', 'mg') + ' dalam ' + st.kv + ' mL = ' + a(r.mlJam) + ' mL/jam';
  const kaki = t => h('div', { class: 'kalk-kaki' }, tombol('Salin', () => salin(t, 'Tersalin'), { ikon: 'salin' }), o.masuk ? tombol('Masukkan ke P', () => o.masuk(t), { ikon: 'sisip', kelas: 'tb--utama' }) : null);

  const bagSekali = h('div', { class: 'tumpuk' },
    pilihan(p, 'Sediaan', opsiSed, () => st.i, v => { st.i = v; st.sat = null; }, { wajib: true }),
    h('div', { class: 'data' },
      pilihan(p, 'Bentuk', [{ l: 'Cair', v: 'cair' }, { l: 'Serbuk', v: 'serbuk' }, { l: 'Tablet', v: 'padat' }], () => st.man.b, v => { st.man.b = v; }, { wajib: true, kelas: 'baris--penuh', bila: manual }),
      medan(p, 'Kekuatan', () => st.man.j, v => { st.man.j = v; }, { mode: 'decimal', contoh: 'mis. 500', bila: manual }),
      pilihan(p, 'Satuan', ['mg', 'mcg', 'g', 'IU', 'mEq'].map(x => ({ l: x, v: x })), () => st.man.s, v => { st.man.s = v; }, { wajib: true, bila: manual }),
      medan(p, 'Per', () => st.man.v, v => { st.man.v = v; }, { mode: 'decimal', satuan: 'mL', contoh: '1', bila: () => manual() && st.man.b === 'cair' })),
    h('div', { class: 'data' },
      medan(p, 'Dosis sekali', () => st.dosis, v => { st.dosis = v; }, { mode: 'decimal', contoh: 'mis. 15' }),
      pilihan(p, 'Satuan', ['mg', 'g', 'mcg', 'IU', 'mEq', 'mmol'].map(x => ({ l: x, v: x })), sat, v => { st.sat = v; }, { wajib: true }),
      pilihan(p, null, [{ l: 'Sekali beri', v: false }, { l: 'Per kg BB', v: true }], () => st.kg, v => { st.kg = v; }, { wajib: true, label: 'Dosis per kg atau tidak' })),
    medan(p, 'Vial dilarutkan dalam', () => st.larut, v => { st.larut = v; }, { mode: 'decimal', satuan: 'mL', contoh: 'mis. 10', bila: () => { const s = sed(); return !!s && s.bentuk === 'serbuk'; } }),
    h('details', { class: 'ob-lain' }, h('summary', null, 'Diencerkan untuk infus'),
      h('div', { class: 'data' },
        medan(p, 'Cairan', () => st.encer, v => { st.encer = v; }, { mode: 'decimal', satuan: 'mL', contoh: 'mis. 100' }),
        medan(p, 'Selama', () => st.lama, v => { st.lama = v; }, { mode: 'decimal', satuan: 'menit', contoh: 'mis. 30' })),
      pilihan(p, 'Set infus', [{ l: 'Makro 20 tetes/mL', v: 20 }, { l: 'Makro 15', v: 15 }, { l: 'Mikro 60', v: 60 }], () => st.tetes, v => { st.tetes = v; }, { wajib: true })),
    hidup(p, () => {
      const r = hitung(), s = sed();
      if (r.beda) return hasil(o.nama, 'Satuan dosis berbeda dengan satuan sediaan.', '', null);
      if (r.miss) return hasil(o.nama, 'Isi ' + r.miss.join(', ') + '.', '', null);
      const besar = r.tablet != null ? [a(r.tablet), r.satuan] : [a(r.ml), 'mL'];
      const rinci = 'Dosis ' + tulisSat(r.dosis, r.satDasar) + (r.kadar ? ', kadar ' + tulisSat(r.kadar, r.satDasar) + '/mL' : '') + (r.vial ? ', perlu ' + r.vial + ' vial' : '');
      const inf = r.infus && r.infus.mlJam ? a(r.infus.mlJam) + ' mL/jam' + (r.infus.tpm ? ' = ' + a(r.infus.tpm) + ' tetes/menit' : '') + ' (total ' + a(r.infus.volume) + ' mL)' : r.infus ? 'Total ' + a(r.infus.volume) + ' mL. Isi lamanya untuk mL/jam.' : '';
      const sisa = r.tablet != null && Math.abs(r.tablet * 4 - Math.round(r.tablet * 4)) > 0.01 ? 'Tidak pas dibagi tablet: pertimbangkan sediaan cair atau puyer.' : '';
      return [hasil(o.nama, besar[0], besar[1] + ' ' + s.t, 0, { rinci, ket: [inf, sisa].filter(Boolean).join(' ') }), kaki(teks(r))];
    }));

  const bagKontinu = h('div', { class: 'tumpuk' },
    h('div', { class: 'data' },
      medan(p, 'Dosis', () => st.kd, v => { st.kd = v; }, { mode: 'decimal', contoh: 'mis. 0,1' }),
      pilihan(p, 'Satuan', ['mcg', 'mg', 'IU'].map(x => ({ l: x, v: x })), () => st.ks, v => { st.ks = v; }, { wajib: true }),
      pilihan(p, 'Per', [{ l: 'menit', v: 'menit' }, { l: 'jam', v: 'jam' }], () => st.kw, v => { st.kw = v; }, { wajib: true }),
      pilihan(p, null, [{ l: 'Per kg BB', v: true }, { l: 'Tanpa BB', v: false }], () => st.kkg, v => { st.kkg = v; }, { wajib: true, label: 'Per kg atau tidak' })),
    h('div', { class: 'data' },
      medan(p, 'Obat yang dimasukkan', () => st.kj, v => { st.kj = v; }, { mode: 'decimal', satuan: 'mg/IU', contoh: 'mis. 4' }),
      medan(p, 'Dalam', () => st.kv, v => { st.kv = v; }, { mode: 'decimal', satuan: 'mL', contoh: 'mis. 50' })),
    h('p', { class: 'ket' }, 'Obat yang dimasukkan ditulis dalam mg, atau IU bila dosisnya IU.'),
    hidup(p, () => {
      const r = infusKontinu({ dosis: numv(st.kd), sat: st.ks, waktu: st.kw, perKg: st.kkg, bb: bb(), jumlah: numv(st.kj), vol: numv(st.kv) });
      if (r.miss) return hasil(o.nama, 'Isi ' + r.miss.join(', ') + '.', '', null);
      const u = st.ks === 'IU' ? 'IU' : 'mg';
      return [hasil(o.nama, a(r.mlJam), 'mL/jam', 0, { rinci: 'Kadar ' + tulisSat(r.kadar, u) + '/mL, ' + tulisSat(r.perJam, u) + '/jam' }), kaki(teksK(r))];
    }));
  p.tambah(() => { bagSekali.hidden = st.m !== 0; bagKontinu.hidden = st.m !== 1; });
  return h('div', { class: 'kalk' }, pilihan(p, null, [{ l: 'Dosis sekali', v: 0 }, { l: 'Infus kontinu', v: 1 }], () => st.m, v => { st.m = v; }, { wajib: true, label: 'Jenis hitungan' }), bagSekali, bagKontinu,
    h('p', { class: 'ket' }, 'Hitungan saja. Dosisnya ambil dari baris dosis dan sumbernya, lalu cek ulang dengan protokol RS.'));
}
