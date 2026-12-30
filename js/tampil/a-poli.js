/* Riwayat poli: satu kartu per kunjungan, resep dirapikan tanpa signa dan jumlah obat. */
import { h, isian, papan, kakiAlat, tombol, medan, medanPanjang, toast, isi } from './alat-pakai.js';
import { poliBaris } from '../mesin/resep.js';
import { uid, clean } from '../mesin/teks.js';

const MAKS = 10;
export function buat(ctx) {
  const st = isian(ctx, 'poli', { list: [] }), L = st.list, p = papan(ctx.simpan), tempat = h('div', { class: 'tumpuk' });
  const kartu = (e, no) => h('section', { class: 'gugus' }, h('div', { class: 'set-kop' }, h('h3', null, 'Kunjungan ' + no), tombol('Hapus', () => { L.splice(L.indexOf(e), 1); gambar(); p.ubah(); }, { ikon: 'hapus', kelas: 'tb--polos', label: 'Hapus kunjungan ' + no })),
    h('div', { class: 'data' }, medan(p, 'Poli', () => e.nama, v => { e.nama = v; }, { contoh: 'mis. jantung', maks: 60 }), medan(p, 'DPJP', () => e.dpjp, v => { e.dpjp = v; }, { contoh: 'mis. dr. Mawar, Sp.JP', maks: 80 }), medan(p, 'Tanggal', () => e.tgl, v => { e.tgl = v; }, { tipe: 'date' })),
    medanPanjang(p, 'Diagnosis', () => e.dx, v => { e.dx = v; }, { baris: '2', contoh: 'Satu per baris' }), medanPanjang(p, 'Obat, tempel dari resep', () => e.tx, v => { e.tx = v; }, { baris: '3', contoh: 'AMLODIPINE 5 MG (30.00 TAB) SIGNA : 1DD1' }));
  function gambar() { if (!L.length) L.push(baru()); isi(tempat, L.map((e, i) => kartu(e, i + 1)), tombol('Tambah kunjungan', () => { if (L.length >= MAKS) { toast('Maksimal ' + MAKS + ' kunjungan'); return; } L.push(baru()); gambar(); }, { ikon: 'sisip' })); }
  const baru = () => ({ id: uid('P'), nama: '', dpjp: '', tgl: '', dx: '', tx: '' });
  gambar();
  const ambil = () => ({ bag: 'S', baris: L.filter(e => ['nama', 'dpjp', 'dx', 'tx'].some(k => clean(e[k]))).reduce((a, e) => a.concat(a.length ? '' : [], poliBaris(e)), []) });
  return h('div', { class: 'alat' }, tempat, kakiAlat(p, ctx, 'Riwayat poli', ambil));
}
