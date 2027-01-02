/* Hitung dosis obat menurut BB dan usia. Angka dan sumbernya ada di js/data/obat.js; di sini hanya hitungannya.
   Usia dalam bulan, BB dalam kg. Batas bawah ikut masuk (≥), batas atas tidak (<), kecuali tabel BB yang bertanda sd (≤). */
import { fmt } from './teks.js';

const ribuan = s => s.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
const rapi = v => { const s = fmt(v, v >= 100 ? 0 : v >= 10 ? 1 : v >= 0.1 ? 2 : 3); return s.indexOf(',') < 0 ? ribuan(s) : s.replace(/,?0+$/, ''); };
export const angkaDosis = v => (Number.isInteger(+v.toFixed(3)) ? ribuan(String(Math.round(v))) : rapi(v));
const tulis = v => String(v).replace('.', ',');
const rentang = (a, z) => { const x = angkaDosis(a), y = angkaDosis(z); return x === y ? x : x + '–' + y; };
export const slugObat = n => n.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

// Cocok dengan usia dan BB pasien? null = usia atau BB yang diperlukan belum diisi
export function cocokAnak(x, bb, umur) {
  const U = x.u0 != null || x.u1 != null, B = x.b0 != null || x.b1 != null;
  const dU = !U ? true : umur == null ? null : !(x.u0 != null && umur < x.u0) && !(x.u1 != null && umur >= x.u1);
  const dB = !B ? true : !(bb > 0) ? null : !(x.b0 != null && bb < x.b0) && !(x.b1 != null && bb >= x.b1);
  if (x.atau) return dU || dB ? true : dU === null || dB === null ? null : false;   // "BB di bawah sekian ATAU usia di bawah sekian"
  return dU === false || dB === false ? false : dU === null || dB === null ? null : true;
}
/* Satu baris dosis anak -> { t: '120–180 mg', a, z, ml: ['5–7,5 mL sirup 120 mg/5 mL'], kena: kena batas } | { luar: di luar usia/BB di sumber } | { no: yang belum diisi } */
export function hitungAnak(x, bb, umur) {
  if (cocokAnak(x, bb, umur) === false) return x.lain ? { t: x.lain } : { luar: true };
  if (x.t) return { t: x.t };
  if (x.usia) { if (umur == null) return { no: 'isi usia' }; const r = x.usia.find(q => umur >= q[0] && umur < q[1]); return r ? { t: r[2] } : { luar: true }; }
  if (!(bb > 0)) return { no: 'isi BB' };
  if (x.pita) return { t: x.pita.find(q => (x.sd ? bb <= q[0] : bb < q[0]))[1] };
  const kali = x.bagi || 1, atas = Math.min(x.maks != null ? x.maks / kali : Infinity, x.maksKali != null ? x.maksKali : Infinity);
  let kena = false;
  const batasi = v => { if (x.min != null && v < x.min) { kena = true; return x.min; } if (v > atas) { kena = true; return atas; } return v; };
  const a = batasi(x.a * bb / kali), z = batasi((x.z || x.a) * bb / kali);
  return { t: rentang(a, z) + ' ' + x.u, a, z, kena, ml: (x.l || []).map(([n, k]) => rentang(a / k, z / k) + ' mL ' + n) };
}
// Rumus yang dipakai, supaya hitungannya bisa dicek
export function rumusAnak(x) {
  if (x.a == null) return '';
  const m = v => angkaDosis(v) + ' ' + x.u.replace(/\/(jam|menit)$/, ''), dw = x.dw ? ' (dosis dewasa)' : '';
  return tulis(x.a) + (x.z ? '–' + tulis(x.z) : '') + ' ' + (/\/(jam|menit)$/.test(x.u) ? x.u.replace(/\/(jam|menit)$/, '/kg/$1') : x.u + '/kg') + (x.bagi ? '/hari dibagi ' + x.bagi : '') +
    (x.min != null ? ', min ' + m(x.min) : '') + (x.maks != null ? ', maks ' + m(x.maks) + (x.bagi ? '/hari' : '') + dw : '') + (x.maksKali != null ? ', maks ' + m(x.maksKali) + ' per kali' + dw : '') +
    (x.maks == null && x.maksKali == null && x.b1 == null && !(x.u1 <= 24) ? ', batas atas tidak tertulis di sumber' : '');
}
// Dosis dewasa yang ditulis per kg: [[a, z, satuan, maks], …] -> ['54 mg', …]
export const hitungDewasa = (H, bb) => (H || []).map(([a, z, u, maks]) => { const b = v => (maks && v > maks ? maks : v), x = b(a * bb), y = b((z || a) * bb); return rentang(x, y) + ' ' + u + (maks && y === maks ? ' (batas)' : ''); });

/* Pasangan obat di aplikasi dengan FORNAS 2026: nama sama (setelah dibuang garam dan kurungnya), nama lainnya, atau daftar NAMA_FORNAS.
   -> { pas: Map(nama obat -> [baris FORNAS]), sisa: baris FORNAS yang belum punya obat di aplikasi } */
const kunciF = s => s.toLowerCase().replace(/\(.*?\)/g, ' ').replace(/\b(sodium|natrium|hcl|hbr|kalium)\b/g, ' ').replace(/[^a-z0-9+ ]/g, ' ').replace(/\s+/g, ' ').trim();
export function pasangFornas(OBAT, FORNAS, NAMA) {
  const F = new Map(); FORNAS.forEach(f => { F.set(kunciF(f.n), f); const m = /\((.*?)\)/.exec(f.n); if (m && !F.has(kunciF(m[1]))) F.set(kunciF(m[1]), f); });
  const byN = new Map(FORNAS.map(f => [f.n, f])), pas = new Map(), dipakai = new Set();
  OBAT.forEach(o => {
    const L = NAMA[o.n] ? [].concat(NAMA[o.n]).map(n => byN.get(n)).filter(Boolean) : [o.n].concat((o.al || '').split(',')).map(kunciF).filter(Boolean).map(k => F.get(k)).filter(Boolean).slice(0, 1);
    if (L.length) { pas.set(o.n, L); L.forEach(f => dipakai.add(f.n)); }
  });
  return { pas, sisa: FORNAS.filter(f => !dipakai.has(f.n)) };
}
