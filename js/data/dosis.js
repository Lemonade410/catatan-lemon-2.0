/* Obat penopang lewat syringe pump. Angka dari kartu Obat penopang di Doc "Database Skor Klinis IGD" (dicek 21 Desember 2026), vasopresin disesuaikan dengan SSC 2026. */
// sat: satuan dosis; kons = [jumlah obat, mL] pengenceran umum; r = rentang [dewasa, anak]; U = unit (tanpa BB)
export const POMPA = [
  { id: 'ne', n: 'Norepinefrin', sat: 'µg/kg/menit', obat: 4, vol: 50, uo: 'mg', dw: 'mulai sekitar 0,1 (atau 2–12 µg/menit), titrasi ke MAP ≥65', an: 'mulai 0,05–0,1, maks 2', awal: '0,1', pas: 0.3 },
  { id: 'epi', n: 'Epinefrin', sat: 'µg/kg/menit', obat: 1, vol: 50, uo: 'mg', dw: '2–10 µg/menit (bukan per kgBB)', an: '0,1–1', awal: '0,1', pas: 0.3 },
  { id: 'dopa', n: 'Dopamin', sat: 'µg/kg/menit', obat: 200, vol: 50, uo: 'mg', dw: 'mulai 2–5, maks 20', an: 'mulai 2–5, maks 20', awal: '5', maks: 20, pas: 3 },
  { id: 'dobu', n: 'Dobutamin', sat: 'µg/kg/menit', obat: 250, vol: 50, uo: 'mg', dw: 'mulai 2–5, maks 20 (umum 2,5–10)', an: 'mulai 2–5, maks 20 (umum 2,5–10)', awal: '5', maks: 20, pas: 3 },
  { id: 'mil', n: 'Milrinon', sat: 'µg/kg/menit', obat: null, vol: 50, uo: 'mg', dw: 'loading 50 µg/kg dalam 10 menit, lalu 0,375–0,75; maks 1,13 mg/kg/hari', an: 'loading 50–75 µg/kg dalam 30–60 menit, lalu 0,25–0,75', awal: '0,375' },
  { id: 'vaso', n: 'Vasopresin', sat: 'U/menit', obat: 20, vol: 50, uo: 'U', dw: '0,03 U/menit bila dosis NE terus naik (sekitar 0,25–0,5); SSC 2026 menyarankannya sebagai tambahan NE', an: '', awal: '0,03', U: true }
];
// dosis -> mL/jam dan sebaliknya. obat dalam mg (atau U untuk vasopresin), vol dalam mL
export function pompaMl(p, dosis, bb, obat, vol) { const k = p.U ? obat / vol : obat * 1000 / vol; return p.U ? dosis * 60 / k : dosis * bb * 60 / k; }
export function pompaDosis(p, ml, bb, obat, vol) { const k = p.U ? obat / vol : obat * 1000 / vol; return p.U ? ml * k / 60 : ml * k / (bb * 60); }
