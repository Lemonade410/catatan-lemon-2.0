/* Angka dari Doc "Database Skor Klinis IGD" (dicek 21 Desember 2026); kode = kartu asalnya.
   Satu-satunya angka dari luar Doc: batas 12 mg deksametason untuk croup (TREKK Bottom Line Recommendations: Croup; CHQ-GDL-60004).
   Dosis anak per kgBB tidak boleh melebihi dosis dewasa. */
import { fmt } from '../mesin/teks.js';

/* a, z = dosis per kgBB; maks = batas per dosis (null = Doc tidak menulis batas); min = dosis terkecil
   mL = sediaan untuk menghitung volume (per mL); u0, u1 = batas usia (bulan); dewasa = maks memakai dosis dewasa di kartu yang sama */
export const DOSIS_ANAK = [
  { g: 'Henti jantung dan aritmia', kode: 'obat-arrest-anak', o: [
    { n: 'Epinefrin IV/IO', a: 0.01, u: 'mg', maks: 1, mL: 0.1, sed: '0,1 mg/mL', k: 'henti jantung: tiap 3–5 menit; juga untuk bradikardia' },
    { n: 'Amiodaron IV/IO', a: 5, u: 'mg', maks: 300, k: 'VF/pVT, bolus, boleh sampai 3 dosis; dosis berikutnya maks 150 mg' },
    { n: 'Lidokain IV/IO', a: 1, u: 'mg', maks: null, k: 'alternatif amiodaron' },
    { n: 'Defibrilasi pertama', a: 2, u: 'J', maks: null, k: 'lalu 4 J/kg, berikutnya ≥4 J/kg (maks 10 J/kg atau dosis dewasa)' },
    { n: 'Defibrilasi kedua', a: 4, u: 'J', maks: null, k: 'berikutnya ≥4 J/kg (maks 10 J/kg atau dosis dewasa)' },
    { n: 'Atropin IV/IO', a: 0.02, u: 'mg', min: 0.1, maks: 0.5, k: 'bradikardia dengan gangguan perfusi, boleh ulang 1x' },
    { n: 'Adenosin dosis 1', a: 0.1, u: 'mg', maks: 6, k: 'SVT, IV cepat' },
    { n: 'Adenosin dosis 2', a: 0.2, u: 'mg', maks: 12, k: 'SVT, IV cepat' },
    { n: 'Kardioversi sinkron', a: 0.5, z: 1, u: 'J', maks: null, k: 'naik ke 2 J/kg' },
    { n: 'Magnesium sulfat', a: 25, z: 50, u: 'mg', maks: 2000, k: '' }] },
  { g: 'Anafilaksis', kode: 'obat-anafilaksis', o: [
    { n: 'Adrenalin IM 1 mg/mL (1:1000)', usia: [[0, 6, '100–150 µg (0,1–0,15 mL)'], [6, 72, '150 µg (0,15 mL)'], [72, 144, '300 µg (0,3 mL)'], [144, 9999, '500 µg (0,5 mL)']], k: 'paha anterolateral, ulang tiap 5 menit bila belum membaik' },
    { n: 'Kristaloid', a: 10, u: 'mL', maks: 500, dewasa: true, k: 'bolus' }] },
  { g: 'Kejang', kode: 'obat-kejang', o: [
    { n: 'Midazolam IV/IM/IO', a: 0.15, u: 'mg', maks: 10, k: 'lini 1; maks 2 dosis benzodiazepin total, termasuk sebelum ke RS' },
    { n: 'Midazolam bukal/intranasal', a: 0.3, u: 'mg', maks: 10, k: 'lini 1' },
    { n: 'Diazepam IV/IO', a: 0.3, u: 'mg', maks: 10, k: 'lini 1, jangan IM' },
    { n: 'Levetirasetam IV', a: 40, z: 60, u: 'mg', maks: 4500, k: 'lini 2, dalam 5 menit' },
    { n: 'Fenitoin IV', a: 20, u: 'mg', maks: 2000, k: 'lini 2, kecepatan 1 mg/kg/menit, maks 50 mg/menit, monitor jantung' },
    { n: 'Fenobarbital IV', a: 20, u: 'mg', maks: 1000, k: 'lini 2, dalam ≥30 menit' },
    { n: 'Valproat IV', a: 20, z: 40, u: 'mg', maks: 3000, u0: 36, k: 'lini 2, tidak untuk <3 tahun' }] },
  { g: 'Nyeri dan demam', kode: 'obat-analgesik', o: [
    { n: 'Parasetamol oral', a: 15, u: 'mg', maks: 1000, k: 'tiap 4–6 jam, maks 60 mg/kg/hari' },
    { n: 'Parasetamol IV', a: 15, u: 'mg', maks: 1000, u0: 1, k: 'usia >1 bulan, tiap 6 jam, maks 60 mg/kg/hari' },
    { n: 'Parasetamol IV (<1 bulan)', a: 10, u: 'mg', maks: null, u1: 1, k: 'maks 40 mg/kg/hari' },
    { n: 'Ibuprofen oral', a: 10, u: 'mg', maks: 400, u0: 3, k: 'usia >3 bulan, tiap 6–8 jam, maks 30 mg/kg/hari' },
    { n: 'Fentanil intranasal', a: 1.5, u: 'µg', maks: 100, u0: 12, k: 'usia >1 tahun, ulang 0,75 µg/kg setelah 10 menit' },
    { n: 'Morfin IV', a: 25, z: 50, u: 'µg', maks: null, u0: 12, bbMaks: 40, luar: 'BB ≥40 kg: dosis dewasa', k: 'usia >12 bulan dan BB <40 kg, ulang tiap 15 menit, maks 5 dosis/jam' }] },
  { g: 'Hipoglikemia, muntah, opioid', kode: 'obat-lain', o: [
    { n: 'Dekstrosa 10%', a: 5, z: 10, u: 'mL', maks: 250, dewasa: true, k: 'setara 0,5–1 g/kg; dosis dewasa 25 g = 250 mL D10' },
    { n: 'Ondansetron IV', a: 0.1, u: 'mg', maks: 4, u0: 1, k: 'pelan ≥30 detik, usia 1 bulan–17 tahun' },
    { n: 'Nalokson', a: 0.1, u: 'mg', maks: null, bbMaks: 20, u1: 60, lain: '2 mg', k: '<20 kg atau <5 tahun 0,1 mg/kg; selain itu 2 mg' }] },
  { g: 'Antibiotik (seftriakson)', kode: 'obat-antibiotik', o: [
    { n: 'Seftriakson IV per hari', a: 50, z: 80, u: 'mg', maks: 2000, dewasa: true, u0: 0.5, u1: 144, bbLuar: 50, luar: 'pakai dosis dewasa', k: 'usia 15 hari–12 tahun, infus ≥30 menit; ≥50 kg memakai dosis dewasa' },
    { n: 'Seftriakson meningitis per hari', a: 80, z: 100, u: 'mg', maks: 4000, u0: 0.5, u1: 144, bbLuar: 50, luar: 'pakai dosis dewasa', k: 'usia 15 hari–12 tahun, infus ≥30 menit' }] },
  { g: 'Obat intubasi', kode: 'obat-rsi', o: [
    { n: 'Ketamin IV', a: 1, z: 2, u: 'mg', maks: null, k: 'induksi; obesitas pakai BB ideal' },
    { n: 'Etomidat IV', a: 0.3, u: 'mg', maks: null, k: 'induksi' },
    { n: 'Propofol IV', a: 1.5, z: 3, u: 'mg', maks: null, k: 'induksi, hati-hati hipotensi' },
    { n: 'Fentanil IV', a: 2, z: 5, u: 'µg', maks: null, k: 'kurangi bila digabung sedatif' },
    { n: 'Suksinilkolin IV', a: 1.5, u: 'mg', maks: null, k: 'pelumpuh otot; bayi 2 mg/kg' },
    { n: 'Rokuronium IV', a: 0.9, z: 1.2, u: 'mg', maks: null, k: 'pelumpuh otot' }] },
  { g: 'Elektrolit', kode: 'hiperkalemia', o: [
    { n: 'Kalsium glukonas 10% IV', a: 0.68, u: 'mL', maks: 30, k: 'hiperkalemia tidak stabil, 2–5 menit' },
    { n: 'Salbutamol nebul', bbTabel: [[25, '2,5 mg'], [9999, '5 mg']], k: 'hiperkalemia: ≤25 kg 2,5 mg, >25 kg 5 mg' },
    { n: 'Insulin reguler dengan D10 5 mL/kg', a: 0.1, u: 'U', maks: 10, k: 'hiperkalemia berat, lalu infus' },
    { n: 'NaCl 3%', a: 3, u: 'mL', maks: 150, dewasa: true, kode: 'hiponatremia', k: 'hiponatremia simtomatik, dalam 30 menit' },
    { n: 'KCl IV, bangsal', a: 0.2, u: 'mmol/jam', maks: 10, kode: 'hipokalemia', k: 'hipokalemia, selama 3 jam, perifer maks 40 mmol/L, pakai pompa infus' },
    { n: 'KCl oral per dosis', a: 1, z: 2, u: 'mmol', maks: 20, kode: 'hipokalemia', k: 'hipokalemia' }] },
  { g: 'Croup', kode: 'westley', o: [
    { n: 'Deksametason oral', a: 0.6, u: 'mg', maks: 12, k: 'dosis tunggal (CPS); batas 12 mg dari TREKK dan CHQ, sebagian pedoman lain 10 mg' }] }
];

const rapi = v => { const s = fmt(v, v >= 100 ? 0 : v >= 10 ? 1 : v >= 0.1 ? 2 : 3); return s.indexOf(',') < 0 ? s : s.replace(/,?0+$/, ''); };
export const angkaDosis = v => (Number.isInteger(+v.toFixed(3)) ? String(Math.round(v)).replace(/\B(?=(\d{3})+(?!\d))/g, '.') : rapi(v));
// Hasil untuk satu obat: { t: '75–100 mg', kena: true bila kena batas, no: alasan tidak dihitung }
export function hitungDosis(o, bb, umur) {
  if (o.usia) { if (umur == null) return { no: 'isi usia' }; const r = o.usia.find(x => umur >= x[0] && umur < x[1]); return { t: r[2] }; }
  if (bb == null || bb <= 0) return { no: 'isi BB' };
  if (o.u0 != null && umur != null && umur < o.u0) return { no: 'di luar usia di sumber' };
  // bbMaks dan u1 bersama = "BB di bawah sekian atau usia di bawah sekian"
  const lewatBB = o.bbMaks != null && bb >= o.bbMaks, lewatU = o.u1 != null && umur != null && umur >= o.u1;
  if (o.bbMaks != null && o.u1 != null ? lewatBB && (lewatU || umur == null) : lewatBB || lewatU || (o.bbLuar != null && bb >= o.bbLuar)) return o.lain ? { t: o.lain } : { no: o.luar || 'di luar usia di sumber' };
  if (o.bbTabel) return { t: o.bbTabel.find(x => bb <= x[0])[1] };
  const batasi = v => { let x = v, k = false; if (o.min != null && x < o.min) { x = o.min; k = true; } if (o.maks != null && x > o.maks) { x = o.maks; k = true; } return [x, k]; };
  const [a, ka] = batasi(o.a * bb), [z, kz] = batasi((o.z || o.a) * bb);
  const s = a === z ? angkaDosis(a) : angkaDosis(a) + '–' + angkaDosis(z);
  return { t: s + ' ' + o.u + (o.mL ? ' = ' + angkaDosis(a / o.mL) + ' mL (' + o.sed + ')' : ''), kena: ka || kz };
}
export const rumusDosis = o => {
  if (!o.a) return '';
  const p = String(o.a).replace('.', ',') + (o.z ? '–' + String(o.z).replace('.', ',') : ''), s = /\/jam$/.test(o.u) ? o.u.replace('/jam', '/kg/jam') : o.u + '/kg';
  return p + ' ' + s + (o.min != null ? ', min ' + angkaDosis(o.min) + ' ' + o.u : '') + (o.maks != null ? ', maks ' + angkaDosis(o.maks) + ' ' + o.u + (o.dewasa ? ' (dosis dewasa)' : '') : ', batas atas tidak tertulis di sumber');
};

/* ---------- Obat penopang lewat syringe pump ---------- */
// sat: satuan dosis; kons = [jumlah obat, mL] pengenceran umum; r = rentang [dewasa, anak]; U = unit (tanpa BB)
export const POMPA = [
  { id: 'ne', n: 'Norepinefrin', sat: 'µg/kg/menit', obat: 4, vol: 50, uo: 'mg', dw: 'mulai sekitar 0,1 (atau 2–12 µg/menit), titrasi ke MAP ≥65', an: 'mulai 0,05–0,1, maks 2', awal: '0,1', pas: 0.3 },
  { id: 'epi', n: 'Epinefrin', sat: 'µg/kg/menit', obat: 1, vol: 50, uo: 'mg', dw: '2–10 µg/menit (bukan per kgBB)', an: '0,1–1', awal: '0,1', pas: 0.3 },
  { id: 'dopa', n: 'Dopamin', sat: 'µg/kg/menit', obat: 200, vol: 50, uo: 'mg', dw: 'mulai 2–5, maks 20', an: 'mulai 2–5, maks 20', awal: '5', maks: 20, pas: 3 },
  { id: 'dobu', n: 'Dobutamin', sat: 'µg/kg/menit', obat: 250, vol: 50, uo: 'mg', dw: 'mulai 2–5, maks 20 (umum 2,5–10)', an: 'mulai 2–5, maks 20 (umum 2,5–10)', awal: '5', maks: 20, pas: 3 },
  { id: 'mil', n: 'Milrinon', sat: 'µg/kg/menit', obat: null, vol: 50, uo: 'mg', dw: 'loading 50 µg/kg dalam 10 menit, lalu 0,375–0,75; maks 1,13 mg/kg/hari', an: 'loading 50–75 µg/kg dalam 30–60 menit, lalu 0,25–0,75', awal: '0,375' },
  { id: 'vaso', n: 'Vasopresin', sat: 'U/menit', obat: 20, vol: 50, uo: 'U', dw: '0,03 U/menit bila NE 0,25–0,5 belum mencapai target (SSC 2021)', an: '', awal: '0,03', U: true }
];
// dosis -> mL/jam dan sebaliknya. obat dalam mg (atau U untuk vasopresin), vol dalam mL
export function pompaMl(p, dosis, bb, obat, vol) { const k = p.U ? obat / vol : obat * 1000 / vol; return p.U ? dosis * 60 / k : dosis * bb * 60 / k; }
export function pompaDosis(p, ml, bb, obat, vol) { const k = p.U ? obat / vol : obat * 1000 / vol; return p.U ? ml * k / 60 : ml * k / (bb * 60); }
