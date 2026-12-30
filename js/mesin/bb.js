/* Berat badan: dibaca dari catatan (gram pada bayi diubah ke kg) dan dicek kewajarannya, karena semua dosis per kg bergantung padanya. */
import { numv, fmt, ribuan } from './teks.js';

/* Median BB menurut usia (bulan, kg), rata-rata laki-laki dan perempuan: WHO 2006 dan 2007 sampai 10 tahun, CDC 2000 sesudahnya.
   Angkanya dari data/gizi.json, tabel yang sama dengan Status gizi. Hanya untuk mengingatkan salah ketik, bukan penilaian gizi. */
export const MEDIAN_BB = [[0, 3.3], [1, 4.3], [2, 5.3], [3, 6.1], [4, 6.7], [6, 7.6], [9, 8.6], [12, 9.3], [18, 10.6], [24, 11.8], [36, 14.1], [48, 16.2], [60, 18.3], [72, 20.3], [84, 22.6], [96, 25.2], [108, 28.2], [120, 31.5], [132, 36.6], [144, 41.1], [156, 45.7], [168, 50.2], [180, 54.2], [192, 57.4], [204, 59.9], [216, 61.7]];
export function medianBB(umur) {
  const T = MEDIAN_BB;
  if (umur == null || umur < 0 || umur > 216) return null;
  let i = 0;
  while (i < T.length - 2 && T[i + 1][0] < umur) i++;
  const [a, x] = T[i], [b, y] = T[i + 1];
  return x + (y - x) * (umur - a) / (b - a);
}
export const BB_MAKS = 300;   // kg; di atas ini tidak dihitung
// Angka BB di catatan menjadi kg: "3.200 gram", "3200 gr", dan "3200" -> "3,2"; "12,5" tetap "12,5"
export function bbCatatan(angka, satuan) {
  const bulat = +angka.replace(/[.,](?=\d{3}$)/, ''), gram = /^g/i.test(satuan || '') || (!satuan && bulat >= 1000);
  return gram ? kgTeks(bulat) : angka;
}
const kgTeks = g => String(+(g / 1000).toFixed(3)).replace('.', ',');
// '' bila wajar; selain itu kalimat peringatannya. usia = tulisan usianya, mis. "2 th"
export function cekBB(bb, umur, usia) {
  const v = numv(bb);
  if (!(v > 0)) return '';
  if (v > BB_MAKS) return 'BB ' + ribuan(v) + ' kg tidak mungkin' + (v >= 500 && v < 10000 && !(umur >= 24) ? '. Kalau maksudnya gram, tulis ' + kgTeks(v) : ', cek lagi') + '.';
  if (umur == null) return '';
  const awal = 'BB ' + String(bb).trim().replace('.', ',') + ' kg';
  if (umur >= 216) return v < 25 ? awal + ' tidak lazim untuk usia ' + usia + '. Cek lagi.' : '';
  const m = medianBB(umur);
  return v > (umur < 120 ? 2.5 : 2.8) * m || (umur >= 3 && v < 0.4 * m) ? awal + ' jauh dari lazimnya untuk usia ' + usia + ' (sekitar ' + fmt(m, m < 10 ? 1 : 0) + ' kg). Cek lagi.' : '';
}
