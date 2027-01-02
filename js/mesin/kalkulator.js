/* Kalkulator obat: dosis ke mL atau tablet, lalu kecepatan infus. Hanya hitungan; dosisnya diisi sendiri dari menu obat.
   Sediaan dibaca dari teks FORNAS, mis. "inj 30 mg/mL", "sir 120 mg/5 mL", "tab 500 mg", "inj 2%", "inj 1.000 mg". */

// Satuan yang bisa saling dihitung, dalam satuan dasarnya (mg, IU, mEq, mmol)
const SAT = { g: ['mg', 1000], mg: ['mg', 1], mcg: ['mg', 0.001], 'µg': ['mg', 0.001], ug: ['mg', 0.001], iu: ['IU', 1], ui: ['IU', 1], u: ['IU', 1], unit: ['IU', 1], 'juta iu': ['IU', 1e6], meq: ['mEq', 1], mmol: ['mmol', 1] };
export const dasar = s => SAT[String(s || '').toLowerCase().replace('μ', 'µ')] || null;
const angka = t => parseFloat(String(t).replace(/\.(?=\d{3}\b)/g, '').replace(',', '.'));
const CAIR = /^(inj|inf|sir|susp|drops|lar|cairan|tts|emulsi|elix|eliksir|serb inj|serb)\b/i, PADAT = /^(tab|kaps|kapl|kaplet|sup|ovula|granul|sach|puyer)/i;

/* Satu teks sediaan -> { t, bentuk: 'cair'|'serbuk'|'padat', jumlah, sat (satuan dasar), per (mL, untuk cair), kadar (per mL) } | null bila tidak terbaca */
export function bacaSediaan(teks) {
  const t = String(teks || '').replace(/\*|\[.*?\]/g, '').replace(/μ/g, 'µ').trim();
  let m = /(\d[\d.,]*)\s*%/.exec(t);
  if (m && CAIR.test(t)) { const k = angka(m[1]) * 10; return { t, bentuk: 'cair', jumlah: k, sat: 'mg', per: 1, kadar: k }; }   // 1% = 1 g/100 mL = 10 mg/mL
  m = /(\d[\d.,]*)\s*(juta IU|mcg|µg|ug|mg|g|IU|UI|unit|U|mEq|mmol)\s*\/\s*(\d[\d.,]*)?\s*mL\b/i.exec(t);
  if (m) { const d = dasar(m[2]), per = m[3] ? angka(m[3]) : 1, j = angka(m[1]) * d[1]; return { t, bentuk: 'cair', jumlah: j, sat: d[0], per, kadar: j / per }; }
  m = /(\d[\d.,]*)\s*(juta IU|mcg|µg|ug|mg|g|IU|UI|unit|U|mEq|mmol)\b(?!\s*\/)/i.exec(t);
  if (m) { const d = dasar(m[2]), j = angka(m[1]) * d[1]; return { t, bentuk: CAIR.test(t) ? 'serbuk' : 'padat', jumlah: j, sat: d[0], per: null, kadar: null, tab: PADAT.test(t) && /^(tab|kaps|kapl|kaplet)/i.test(t) }; }
  return null;
}
const bulat = (v, d) => Math.round(v * 10 ** d) / 10 ** d;

/* x = { dosis, sat ('mg', 'mcg', 'IU', ...), perKg, bb, sed (hasil bacaSediaan), larut (mL untuk melarutkan serbuk), encer (mL cairan infus), lama (menit), faktor (tetes/mL) }
   -> { miss: [...] } | { mg: dosis sekali dalam satuan dasar, ml, tablet, kadar, infus: { mlJam, tpm, volume } } */
export function hitungObat(x) {
  const miss = [], s = x.sed, d = dasar(x.sat);
  if (!s) miss.push('sediaan');
  if (!(x.dosis > 0)) miss.push('dosis');
  if (x.perKg && !(x.bb > 0)) miss.push('BB');
  if (s && x.sat && (!d || d[0] !== s.sat)) return { beda: true };   // mis. dosis dalam IU tetapi sediaannya mg
  if (s && s.bentuk === 'serbuk' && !(x.larut > 0)) miss.push('pelarut vial');
  if (miss.length) return { miss };
  const dosis = x.dosis * d[1] * (x.perKg ? x.bb : 1), r = { dosis, satDasar: s.sat };
  if (s.bentuk === 'padat') { r.tablet = dosis / s.jumlah; r.satuan = s.tab ? 'tablet' : 'buah'; return r; }
  const kadar = s.bentuk === 'serbuk' ? s.jumlah / x.larut : s.kadar;
  r.kadar = kadar; r.ml = dosis / kadar;
  if (s.bentuk === 'serbuk' && dosis > s.jumlah) r.vial = Math.ceil(dosis / s.jumlah - 1e-9);
  if (x.encer > 0 || x.lama > 0) {
    const vol = r.ml + (x.encer > 0 ? x.encer : 0);
    r.infus = x.lama > 0 ? { volume: vol, mlJam: vol / (x.lama / 60), tpm: x.faktor ? vol * x.faktor / x.lama : null } : { volume: vol };
  }
  return r;
}

/* Infus kontinu: dosis per menit atau per jam (boleh per kg) -> mL/jam dari jumlah obat dalam volume cairan.
   x = { dosis, sat ('mcg', 'mg', 'IU'), waktu ('menit'|'jam'), perKg, bb, jumlah (satuan dasar), vol (mL) } */
export function infusKontinu(x) {
  const miss = [], d = dasar(x.sat);
  if (!(x.dosis > 0)) miss.push('dosis'); if (x.perKg && !(x.bb > 0)) miss.push('BB'); if (!(x.jumlah > 0)) miss.push('jumlah obat'); if (!(x.vol > 0)) miss.push('volume');
  if (miss.length) return { miss };
  const perJam = x.dosis * d[1] * (x.perKg ? x.bb : 1) * (x.waktu === 'menit' ? 60 : 1), kadar = x.jumlah / x.vol;
  return { perJam, kadar, mlJam: perJam / kadar };
}
export { bulat };
