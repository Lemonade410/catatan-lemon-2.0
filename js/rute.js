/* Alamat halaman: #cppt, #alat-ttv, #kartu-heart, #obat-parasetamol, #ekg-wellens. Hanya huruf, angka, dan tanda hubung, supaya ikut terbawa di link artifact. */
export const MENU = [
  { id: 'cppt', nama: 'CPPT', ket: 'Catatan per bed, konsul WA, SOAP', ikon: 'catatan', warna: 'lemon' },
  { id: 'tugas', nama: 'Tugas jaga', pendek: 'Tugas', ket: 'Yang belum selesai di jaga ini', ikon: 'tugas', warna: 'putih' },
  { id: 'bayi', nama: 'Lapor bayi', pendek: 'Bayi', ket: 'Bayi baru lahir ke konsulen', ikon: 'bayi', warna: 'langit' },
  { id: 'edukasi', nama: 'Edukasi', ket: 'Materi keluarga pasien dan QR', ikon: 'edukasi', warna: 'sakura' },
  { id: 'alat', nama: 'Alat', ket: 'Obat, EKG, guideline, skor, cairan', ikon: 'alat', warna: 'tinta' }
];
const DIKENAL = ['beranda', 'cppt', 'tugas', 'bayi', 'edukasi', 'alat', 'kartu', 'obat', 'ekg', 'atur'];
export function baca(hash) {
  const m = /^#?([a-z]+)(?:-([a-z0-9-]+))?$/.exec(String(hash || '').toLowerCase());
  return m && DIKENAL.indexOf(m[1]) >= 0 ? { v: m[1], arg: m[2] || '' } : { v: 'beranda', arg: '' };
}
export const kini = () => baca(location.hash);
export function ke(id, ganti) {
  const h = '#' + id;
  if (location.hash === h) { dispatchEvent(new HashChangeEvent('hashchange')); return; }
  if (ganti) { history.replaceState(null, '', h); dispatchEvent(new HashChangeEvent('hashchange')); } else location.hash = h;
}
