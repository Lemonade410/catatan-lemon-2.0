/* Status gizi anak: WHO 2006 sampai 5 tahun, di atasnya CDC 2000 dan WHO 2007. */
import { h, isian, dataPasien, kolomData, hasil, kurang, saklar, tulisKah, kakiAlat, sumber, papan, pilihan, medan, hidup, lipat } from './alat-pakai.js';
import { muatGizi, tabelGizi, hitungGizi, teksUsiaGizi, blokTulis, GZE } from '../mesin/gizi.js';
import { setelan, simpanSetelan } from '../setelan.js';
import { fmt } from '../mesin/teks.js';

const SD = ['-3 SD', '-2 SD', '-1 SD', 'Median', '+1 SD', '+2 SD', '+3 SD'], n1 = v => fmt(v, 1);
const usiaL = m => { const b = Math.floor(m); return b + ' bulan' + (b >= 24 ? ' (' + Math.floor(b / 12) + ' th ' + (b % 12) + ' bl)' : ''); };
const nilaiBaris = (t, r) => (t.kind === 'sd' ? r.slice(4, 11) : t.kind === 'p' ? r.slice(4, 4 + t.cols.length) : [-3, -2, -1, 0, 1, 2, 3].map(z => GZE.xOf(z, r[1], r[2], r[3])));
function tabel(t) {
  const K = t.kind === 'p' ? t.cols : SD, med = t.kind === 'p' ? t.cols.indexOf('P50') : 3;
  const B = (t.rows || [t.row]).filter(Boolean).map(r => {
    const v = nilaiBaris(t, r), x = t.x;
    let kena = [];
    if (t.ha || t.bbi) kena = [med]; else if (x < v[0]) kena = [0]; else if (x > v[v.length - 1]) kena = [v.length - 1];
    else for (let i = 0; i < v.length - 1; i++) if (x >= v[i] && x <= v[i + 1]) { kena = Math.abs(x - v[i]) < 1e-9 ? [i] : Math.abs(x - v[i + 1]) < 1e-9 ? [i + 1] : [i, i + 1]; break; }
    return h('tr', null, h('th', { scope: 'row' }, t.rowUnit === 'cm' ? n1(r[0]) + ' cm' : usiaL(r[0])), v.map((q, i) => h('td', { class: kena.indexOf(i) >= 0 ? 'kena' : null }, n1(q))));
  });
  const ap = t.ha ? 'PB/TB anak ' + n1(t.x) + ' cm di antara median dua baris ini' : t.bbi ? 'BBI = median BB/U di usia tinggi (diinterpolasi) = ' + n1(t.x) + ' kg' : 'Nilai anak ' + n1(t.x);
  return h('div', { class: 'tb-gizi' }, h('h4', null, t.lab), h('p', { class: 'ket' }, ap + (t.kind === 'lms' ? ', kolom dihitung dari LMS' : '') + '.'), h('div', { class: 'gulir-x', tabindex: '0', role: 'region', 'aria-label': 'Tabel ' + t.lab }, h('table', null, h('thead', null, h('tr', null, h('th', { scope: 'col' }, t.rowUnit === 'cm' ? 'PB/TB' : 'Usia'), K.map(c => h('th', { scope: 'col' }, c)))), h('tbody', null, B))), t.calc ? h('p', { class: 'ket' }, t.calc) : null);
}
export function buat(ctx) {
  const st = isian(ctx, 'gizi', { dob: '', tgl: '', cara: null, lk: '', kkT: '' }), D = dataPasien(ctx), p = papan(ctx.simpan), G = () => setelan.gizi;
  let gagal = '';
  const hit = () => hitungGizi(D.semua(), st, G(), G().ambang);
  if (!tabelGizi()) muatGizi().then(() => p.segar(), () => { gagal = 'Tabel pertumbuhan tidak termuat. Periksa internet, lalu buka lagi.'; p.segar(); });
  const besar = () => { const r = hit(); return !!(r && !r.miss.length && r.inp.ageMo != null && Math.floor(r.inp.ageMo) > 60 && r.inp.ageMo <= 216); };
  const lihat = () => {
    const r = hit();
    if (!r) return h('p', { class: 'kosong-besar' }, gagal || 'Memuat tabel pertumbuhan…');
    if (r.miss.length) return kurang('Status gizi', r.miss.map(m => (m === 'usia' ? 'usia atau tanggal lahir' : m)));
    return [h('p', { class: 'ket' }, teksUsiaGizi(r.usia, st.tgl)),
      r.blocks.map(b => h('section', { class: 'blok-gizi' }, h('h3', null, b.title.replace(/:$/, ''), b.write ? h('em', null, 'ditulis') : null), h('ul', null, b.lines.map(l => h('li', { class: l.abn ? 'abn' : null }, h('span', null, l.t), l.cat && l.abn ? h('em', null, l.cat) : null))))),
      r.concl ? hasil('Kesimpulan', r.concl, '', /buruk|obesitas|sangat/.test(r.concl) ? 2 : /kurang|lebih|pendek/.test(r.concl) ? 1 : 0, { tulis: saklar(st, 'concl', () => p.ubah()) }) : null, r.notes.map(n => h('p', { class: 'ket' }, n)),
      lipat('Tabel asli, untuk cek manual', false, r.blocks.map(b => (b.tables.length ? [h('h3', null, b.title.replace(/:$/, '')), b.tables.map(tabel)] : null)))];
  };
  const kk = medan(p, 'Target kalori', () => st.kkT, v => { st.kkT = v; }, { satuan: 'kkal/hari', mode: 'numeric', auto: () => { const r = hit(), b = r && r.blocks.find(x => x.kkRange); return b ? String(b.kkRange[2]) : ''; } });
  const ambil = () => { const r = hit(), b = blokTulis(r); if (!b || (r && r.miss.length)) return { bag: 'O', baris: [] }; return { bag: 'O', baris: [b.title].concat(b.lines.map(l => (l.abn ? '*' + l.t + '*' : l.t)), r.concl && tulisKah(st, 'concl') ? ['Kesan gizi: ' + r.concl] : []) }; };
  return h('div', { class: 'alat' },
    h('div', { class: 'data' }, medan(p, 'Tanggal lahir', () => st.dob, v => { st.dob = v; }, { tipe: 'date' }), medan(p, 'Diukur tanggal', () => st.tgl, v => { st.tgl = v; }, { tipe: 'date', ket: 'kosong = hari ini' })),
    kolomData(p, D, ['umur', 'sex', 'bb', 'tb'], { pb: true }), pilihan(p, 'Cara ukur', ['berbaring (PB)', 'berdiri (TB)'], () => st.cara, v => { st.cara = v; }, { auto: () => { const r = hit(); return r && r.inp ? r.inp.cara : null; }, ket: () => (st.cara == null ? 'Otomatis: di bawah 24 bulan berbaring, selebihnya berdiri.' : '') }),
    h('div', { class: 'data' }, medan(p, 'Lingkar kepala', () => st.lk, v => { st.lk = v; }, { satuan: 'cm', mode: 'decimal' }), kk),
    pilihan(p, 'Ditulis memakai', [{ l: 'CDC 2000', v: 'cdc' }, { l: 'WHO 2007', v: 'who07' }], () => G().write, v => { G().write = v; simpanSetelan(); }, { wajib: true, bila: besar }),
    hidup(p, lihat), kakiAlat(p, ctx, 'Status gizi', ambil), sumber('gizi'));
}
