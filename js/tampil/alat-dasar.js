/* Dasar semua alat hitung: data pasien dari catatan (bisa ditimpa), kartu hasil, dan baris yang siap masuk catatan.
   ctx = { teks(): isi catatan atau '', alat: isian semua alat untuk bed ini, simpan(), masuk(bag, baris[], nama) | null, bed: nama | null } */
import { h, isi, ikon, tombol, papan, pilihan, medan, hidup, salin, toast } from '../ui.js';
import { bacaPasien } from '../mesin/catatan.js';
import { umurTeks } from '../mesin/ttv.js';
import { clean, numv } from '../mesin/teks.js';
import { cekBB } from '../mesin/bb.js';
import { SRC } from '../data/sumber.js';

export const teksUmur = m => { if (m == null) return ''; if (m < 1) return Math.round(m * 30.44) + ' hr'; const y = Math.floor(m / 12 + 1e-9), b = Math.round(m - y * 12); return (y ? y + ' th' : '') + (y && b ? ' ' : '') + (b ? b + ' bln' : '') || '0 bln'; };
export const KES_P = ['CM', 'apatis', 'delirium', 'somnolen', 'sopor', 'koma'], O2_P = ['udara ruang', 'NK', 'SM', 'NRM', 'HFNC', 'ventilator'];
export const isian = (ctx, id, awal) => { const s = ctx.alat[id] || (ctx.alat[id] = {}); if (awal) Object.keys(awal).forEach(k => { if (!(k in s)) s[k] = awal[k]; }); return s; };

/* Data pasien dibaca dari catatan. Yang diketik di alat menimpa, sampai angka di catatannya berubah lagi */
export function dataPasien(ctx) {
  const baca = bacaPasien(ctx.teks() || ''), a = { umur: teksUmur(baca.umur), sex: baca.sex, bb: baca.bb, tb: baca.tb, td: baca.td, n: baca.n, rr: baca.rr, s: baca.s, spo2: baca.spo2, o2: baca.o2, o2k: baca.o2k, kes: baca.kes, gcs: baca.gcs ? [baca.gcs.e, baca.gcs.m, baca.gcs.v].join() : '', cr: baca.cr, gds: baca.gds };
  const t = isian(ctx, '_data'), ada = v => v != null && v !== '';
  Object.keys(t).forEach(k => { if (ada(a[k]) && String(a[k]) !== String(t[k][1])) delete t[k]; });
  const D = {
    auto: a, jam: baca.jam, nTtv: baca.set || 0, terisi: Object.values(a).some(ada),
    get: k => (k in t ? t[k][0] : ada(a[k]) ? a[k] : null),
    set(k, v) { if (ada(a[k]) && String(v) === String(a[k])) delete t[k]; else t[k] = [v, ada(a[k]) ? a[k] : '']; ctx.simpan(); },
    get umur() { return umurTeks(D.get('umur')); },
    get anak() { const u = D.umur; return u != null ? u < 216 : D.get('anak') === true; },
    semua() {
      const g = String(D.get('gcs') || '').split(',').map(Number), T = ctx.alat.dehidrasi && ctx.alat.dehidrasi.tanda;
      return { anak: D.anak, umur: D.umur, sex: D.get('sex'), bb: D.get('bb') || '', tb: D.get('tb') || '', td: D.get('td') || '', n: D.get('n') || '', rr: D.get('rr') || '', s: D.get('s') || '', spo2: D.get('spo2') || '', o2: D.get('o2'), o2k: D.get('o2k') || '', kes: D.get('kes'), gcs: g.length === 3 && g.every(x => x > 0) ? { e: g[0], m: g[1], v: g[2] } : null, tanda: T || null, cr: D.get('cr') || '', crU: D.get('crU') || 0 };
    }
  };
  return D;
}
const M = { umur: ['Usia', 'mis. 45 th, 8 bln', null, 'text'], bb: ['BB', '', 'kg', 'decimal'], tb: ['TB', '', 'cm', 'decimal'], td: ['TD', '120/80', 'mmHg', 'text'], n: ['Nadi', '', 'x/menit', 'decimal'], rr: ['RR', '', 'x/menit', 'decimal'], s: ['Suhu', '', '°C', 'decimal'], spo2: ['SpO2', '', '%', 'decimal'], cr: ['Kreatinin', '', 'mg/dL', 'decimal'] };
// Deret kolom data: ['umur', 'sex', 'bb', ...]. Yang berasal dari catatan ditandai langit
export function kolomData(p, D, daftar, o) {
  const el = h('div', { class: 'data' });
  daftar.forEach(k => {
    if (k === 'sex') { el.append(pilihan(p, 'Kelamin', ['L', 'P'], () => D.get('sex'), v => D.set('sex', v), { kelas: 'baris--data' })); return; }
    if (k === 'kes') { el.append(pilihan(p, 'Kesadaran', KES_P, () => D.get('kes'), v => D.set('kes', v), { kelas: 'baris--penuh' })); return; }
    if (k === 'o2') { el.append(pilihan(p, 'Oksigen', O2_P, () => D.get('o2'), v => { D.set('o2', v); if (!v) D.set('o2k', ''); }, { kelas: 'baris--penuh' })); return; }
    if (k === 'o2k') { el.append(medan(p, 'Aliran/FiO2', () => D.get('o2k'), v => D.set('o2k', v), { contoh: 'mis. 3 lpm', maks: 24, bila: () => (D.get('o2') || 0) > 0 })); return; }
    if (k === 'anak') { el.append(pilihan(p, 'Pasien', [{ l: 'Dewasa', v: false }, { l: 'Anak', v: true }], () => (D.umur != null ? D.anak : D.get('anak') === true), v => D.set('anak', v), { wajib: true, kelas: 'baris--data', bila: () => D.umur == null })); return; }
    const m = M[k], f = medan(p, k === 'tb' && o && o.pb ? 'PB/TB' : m[0], () => D.get(k), v => D.set(k, clean(v) === '' ? '' : v), { contoh: m[1], satuan: k === 'cr' ? null : m[2], mode: m[3] === 'text' ? null : m[3], maks: 20 });
    p.tambah(() => f.classList.toggle('dari-catatan', D.get(k) != null && D.get(k) !== '' && String(D.get(k)) === String(D.auto[k])));
    el.append(f);
  });
  if (daftar.indexOf('bb') >= 0) {   // BB yang tidak masuk akal untuk usianya: diingatkan, tidak dihalangi
    const w = h('p', { class: 'cek-bb', 'aria-live': 'polite' });
    p.tambah(() => { const t = cekBB(D.get('bb'), D.umur, D.get('umur')); if (w.textContent !== t) w.textContent = t; });
    el.append(w);
  }
  return el;
}
export const ketData = (D, ctx) => (ctx.bed ? (D.terisi ? 'Kolom biru terisi dari catatan ' + ctx.bed + (D.nTtv > 1 ? ', memakai TTV terakhir' + (D.jam ? ' (' + D.jam + ')' : '') : '') + '.' : 'Terisi dari catatan ' + ctx.bed + ' bila datanya ada.') : '');

/* ---------- Hasil ---------- */
// w: 0 aman, 1 perhatian, 2 berat, null belum lengkap
export function hasil(judul, nilai, arti, w, o) {
  o = o || {};
  return h('div', { class: 'hasil' + (w == null ? ' hasil--kurang' : ' hasil--w' + w) + (String(nilai).length > 11 ? ' hasil--teks' : '') },
    h('div', { class: 'hasil-kop' }, h('h3', null, judul), o.tulis || null),
    w == null ? h('p', { class: 'hasil-kurang' }, nilai) : [h('p', { class: 'hasil-n' }, h('b', null, nilai), arti ? h('span', null, arti) : null), o.rinci ? h('p', { class: 'hasil-r' }, o.rinci) : null],
    o.ket ? h('p', { class: 'ket' }, o.ket) : null);
}
export const kurang = (judul, miss, o) => hasil(judul, 'Isi ' + (miss.length > 1 ? miss.slice(0, -1).join(', ') + ' dan ' + miss[miss.length - 1] : miss[0]) + '.', '', null, o);
// Tombol "ditulis / tidak ditulis" untuk satu hasil
export function saklar(st, k, ubah) { const on = !(st.jangan && st.jangan[k]); return h('button', { type: 'button', class: 'saklar', 'aria-pressed': on ? 'true' : 'false', title: on ? 'Ikut masuk catatan' : 'Tidak ikut masuk catatan', onclick: () => { st.jangan = st.jangan || {}; if (on) st.jangan[k] = 1; else delete st.jangan[k]; ubah(); } }, on ? 'ditulis' : 'tidak ditulis'); }
export const tulisKah = (st, k) => !(st.jangan && st.jangan[k]);

/* ---------- Kaki: pratinjau baris, salin, masukkan ke catatan ---------- */
// ambil() -> { bag, baris: [] untuk catatan, salin: [] bila teks yang disalin berbeda }
export function kakiAlat(p, ctx, nama, ambil) {
  return hidup(p, () => {
    const r = ambil(), ada = r && r.baris.length;
    if (!ada) return null;
    const nb = r.bag === 'plan' ? 'plan' : r.bag;
    return h('div', { class: 'kaki' }, h('div', { class: 'kaki-t' }, r.baris.map(l => h('p', null, l.replace(/\*/g, '') || '\u00a0'))),
      h('div', { class: 'kaki-b' }, tombol('Salin', () => { const x = ambil(); salin((x.salin || x.baris).join('\n'), nama + ' tersalin'); }, { ikon: 'salin' }),
        ctx.masuk ? tombol('Masukkan ke ' + nb, () => { const x = ambil(); ctx.masuk(x.bag, x.baris, nama); }, { kelas: 'tb--utama', ikon: 'sisip' }) : null));
  }, 'kaki-tempat');
}
// Rujukan yang memuat doi atau PMID bisa dibuka
export const rujukan = t => { const m = /^(.*?)\s((?:doi:|PMID )(\S+))(.*)$/.exec(t); return m ? [m[1] + ' ', h('a', { href: (/^doi/.test(m[2]) ? 'https://doi.org/' : 'https://pubmed.ncbi.nlm.nih.gov/') + m[3], target: '_blank', rel: 'noopener' }, m[2]), m[4]] : t; };
// Lipatan "Rumus dan sumber"
export function sumber(...id) {
  const L = id.map(i => SRC.find(s => s.id === i)).filter(Boolean);
  if (!L.length) return null;
  return h('details', { class: 'lipat lipat--sumber' }, h('summary', null, h('span', null, 'Rumus dan sumber'), ikon('bawah', 18)), h('div', { class: 'lipat-isi' }, L.map(s => h('section', null, h('h4', null, s.t), h('p', null, s.d), h('ul', null, s.r.map(r => h('li', null, rujukan(r))))))));
}
export { h, isi, ikon, tombol, papan, pilihan, medan, hidup, salin, toast, numv, clean };
