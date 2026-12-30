/* Operan jaga: diagnosis, TTV terakhir, terapi, dan plan tiap bed, ditambah tugas yang belum selesai. Tanpa nama pasien. */
import { h, lembar, tombol, papan, centang, salin } from '../ui.js';
import { S, simpan } from '../simpan.js';
import { teksBed } from '../setelan.js';
import { ringkas } from '../mesin/catatan.js';
import { clean, normTeks, jamKini, jamTitik, pad2 } from '../mesin/teks.js';
import { teksUmur } from './alat-dasar.js';

export const tugasBed = (t, b) => normTeks(t.isi).indexOf(normTeks(b.nama)) >= 0;
// Tugas beberapa baris jadi satu butir: baris disambung, tanda butir di depannya dibuang
const satuButir = s => clean(s).split('\n').map(x => clean(x).replace(/^(?:[-•*]|\d+[.)])\s+/, '')).filter(Boolean).reduce((a, x) => (a ? a + (/[:;,.]$/.test(a) ? ' ' : '; ') + x : x), '');
const jamDari = t => jamTitik(jamKini(new Date(t)));
const status = t => (t.konsul ? (t.advis ? 'konsul ' + jamDari(t.konsul) + ', advis ' + jamDari(t.advis) : 'sudah konsul ' + jamDari(t.konsul) + ', menunggu advis') : t.advis ? 'advis ' + jamDari(t.advis) : '');
export const teksTugas = t => { const k = [t.jam && jamTitik(t.jam), status(t)].filter(Boolean).join('; '); return satuButir(t.isi) + (k ? ' (' + k + ')' : ''); };
export function teksOperan(o) {
  const d = new Date(), out = ['*Operan jaga ' + pad2(d.getDate()) + '/' + pad2(d.getMonth() + 1) + ', ' + jamTitik(jamKini(d)) + '*'], belum = S.data.tugas.filter(t => !t.selesai), dipakai = new Set();
  S.data.bed.filter(b => b.ed).forEach(b => {
    const r = ringkas(teksBed(b)), x = r.d, id = [x.sex == null ? '' : x.sex ? 'P' : 'L', teksUmur(x.umur)].filter(Boolean).join(', '), T = belum.filter(t => tugasBed(t, b));
    T.forEach(t => dipakai.add(t.id));
    out.push('', '*' + b.nama + '*' + (id ? ' (' + id + ')' : ''));
    out.push('dx: ' + (r.dx.length ? r.dx.join('; ') : '-'));
    if (o.ttv) { const v = [x.td && 'TD ' + x.td, x.n && 'N ' + x.n, x.rr && 'RR ' + x.rr, x.s && 'S ' + x.s, x.spo2 && 'SpO2 ' + x.spo2 + '%'].filter(Boolean); if (v.length) out.push('TTV' + (x.jam ? ' ' + x.jam : '') + ': ' + v.join(', ')); }
    if (o.terapi && r.p.length) out.push('terapi: ' + r.p.join('; '));
    if (r.plan.length) out.push('plan: ' + r.plan.join('; '));
    T.forEach(t => out.push('- belum: ' + teksTugas(t)));
  });
  const sisa = belum.filter(t => !dipakai.has(t.id));
  if (sisa.length) { out.push('', '*Tugas lain*'); sisa.forEach(t => out.push('- ' + teksTugas(t))); }
  return out.join('\n');
}
export function bukaOperan() {
  const o = S.data.alat._operan || (S.data.alat._operan = { ttv: true, terapi: true }), p = papan(simpan), pra = h('pre', { class: 'pratinjau' });
  p.tambah(() => { pra.textContent = teksOperan(o).replace(/\*/g, ''); });
  const ada = S.data.bed.some(b => b.ed) || S.data.tugas.some(t => !t.selesai);
  lembar('Operan jaga', ada ? [h('div', { class: 'pils' }, centang(p, 'TTV terakhir', () => o.ttv, v => { o.ttv = v; }), centang(p, 'Terapi', () => o.terapi, v => { o.terapi = v; })), pra, h('p', { class: 'ket' }, 'Nama pasien tidak ikut. Tugas yang menyebut nama bed ditaruh di bed itu.')] : h('p', { class: 'kosong-besar' }, 'Belum ada bed yang terisi atau tugas yang belum selesai.'),
    { kaki: ada ? [tombol('Salin untuk WA', () => salin(teksOperan(o), 'Operan jaga tersalin'), { ikon: 'salin', kelas: 'tb--utama' })] : null });
}
