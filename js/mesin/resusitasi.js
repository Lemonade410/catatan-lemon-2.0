/* Timer resusitasi: hitungan dari catatan kejadian. Semua waktu dari jam (Date.now), jadi tetap benar walau layar mati atau aplikasi terkunci.
   st = { usia: 'dewasa' | 'anak', bb, log: [{ t: ms, j: jenis, x: teks }] }
   jenis: mulai, irama (x = iramanya), kejut (x = energi bila diketik), epi, amio, lido, napas (jalan napas lanjut), rosc, henti, lanjut, catat (x bebas)
   Acuan: AHA 2025 Adult Cardiac Arrest Algorithm dan Part 9 Adult ALS; AHA 2025 Pediatric Cardiac Arrest Algorithm. */
import { pad2, fmt } from './teks.js';

export const SIKLUS = 120, EPI_MIN = 180, EPI_MAKS = 300;   // detik: cek irama tiap 2 menit; epinefrin tiap 3–5 menit
export const IRAMA = [['VF/pVT', true], ['Asistol', false], ['PEA', false], ['Irama terorganisir', false]];   // [nama, bisa dikejut]
export const H_T = ['Hipovolemia', 'Hipoksia', 'Ion hidrogen (asidosis)', 'Hipo/hiperkalemia', 'Hipotermia', 'Tension pneumotoraks', 'Tamponade jantung', 'Toksin', 'Trombosis paru', 'Trombosis koroner'];
const NAMA = { mulai: 'RJP mulai', kejut: 'Kejut', epi: 'Epinefrin', amio: 'Amiodaron', lido: 'Lidokain', napas: 'Jalan napas lanjut terpasang', rosc: 'ROSC', henti: 'RJP dihentikan', lanjut: 'RJP dimulai lagi' };

// 75 -> "01:15"; 3725 -> "1:02:05"
export const lama = s => { s = Math.max(0, Math.floor(s)); const j = Math.floor(s / 3600), m = Math.floor(s / 60) % 60; return (j ? j + ':' + pad2(m) : pad2(m)) + ':' + pad2(s % 60); };
export const jamDetik = t => { const d = new Date(t); return pad2(d.getHours()) + ':' + pad2(d.getMinutes()) + ':' + pad2(d.getSeconds()); };
const rap = v => (Number.isInteger(v) ? String(v) : fmt(v, v < 1 ? 2 : 1).replace(/,?0+$/, ''));

/* Dosis menurut usia dan BB. Anak: per kg dengan batas atas; tanpa BB hanya rumusnya. */
export function dosis(st, urut) {
  const bb = st.usia === 'anak' && st.bb > 0 ? st.bb : null, u = urut || {};
  if (st.usia !== 'anak') return {
    epi: '1 mg IV/IO',
    kejut: 'Bifasik sesuai alat (awal 120–200 J), bila tidak tahu pakai maksimum; monofasik 360 J',
    amio: (u.amio || 0) === 0 ? '300 mg bolus' : '150 mg',
    lido: (u.lido || 0) === 0 ? '1–1,5 mg/kg' : '0,5–0,75 mg/kg'
  };
  const epi = bb ? Math.min(0.01 * bb, 1) : null, ke = (u.kejut || 0) + 1, jk = ke === 1 ? 2 : 4;
  const amio = bb ? Math.min(5 * bb, (u.amio || 0) ? 150 : 300) : null;
  return {
    epi: bb ? rap(epi) + ' mg = ' + rap(epi * 10) + ' mL sediaan 0,1 mg/mL (0,01 mg/kg, maks 1 mg)' : '0,01 mg/kg (0,1 mL/kg sediaan 0,1 mg/mL), maks 1 mg',
    kejut: (bb ? (ke > 2 ? '≥' : '') + Math.round(jk * bb) + ' J (' : '') + (ke === 1 ? '2 J/kg' : ke === 2 ? '4 J/kg' : '≥4 J/kg, maks 10 J/kg atau dosis dewasa') + (bb ? ')' : ''),
    amio: (u.amio || 0) >= 3 ? 'Sudah 3 dosis' : (bb ? rap(amio) + ' mg (' : '') + '5 mg/kg, maks ' + ((u.amio || 0) ? '150' : '300') + ' mg' + (bb ? ')' : '') + ', boleh sampai 3 dosis',
    lido: (bb ? rap(bb) + ' mg (' : '') + '1 mg/kg' + (bb ? ')' : '')
  };
}

/* Keadaan pada waktu kini */
export function keadaan(st, kini) {
  const L = st.log || [], m = L.find(x => x.j === 'mulai');
  if (!m) return { mulai: false };
  let jalan = true, awalSiklus = m.t, ke = 1, irama = null;
  L.forEach(x => {
    if (x.j === 'irama') { irama = x.x; if (jalan) { if (x.t - awalSiklus >= 30000) ke++; awalSiklus = x.t; } }   // cek irama di 30 detik pertama siklus: bukan siklus baru
    if (x.j === 'rosc' || x.j === 'henti') jalan = false;
    if (x.j === 'lanjut') { jalan = true; awalSiklus = x.t; ke++; }
  });
  const n = j => L.filter(x => x.j === j).length, E = L.filter(x => x.j === 'epi'), akhir = L[L.length - 1];
  const sejakEpi = E.length ? (kini - E[E.length - 1].t) / 1000 : null;
  const tahapEpi = sejakEpi == null ? 'belum' : sejakEpi < EPI_MIN ? 'tunggu' : sejakEpi <= EPI_MAKS ? 'boleh' : 'lewat';
  const sisa = SIKLUS - (kini - awalSiklus) / 1000, bisaKejut = irama ? (IRAMA.find(r => r[0] === irama) || [])[1] : null;
  return {
    mulai: true, jalan, total: ((jalan ? kini : akhir.t) - m.t) / 1000, ke, sisa, habis: jalan && sisa <= 0, irama, bisaKejut,
    epi: { n: E.length, sejak: sejakEpi, tahap: jalan ? tahapEpi : 'belum' }, kejut: n('kejut'), amio: n('amio'), lido: n('lido'), rosc: akhir.j === 'rosc', henti: akhir.j === 'henti'
  };
}

// Petunjuk satu baris untuk epinefrin dan antiaritmia
export function petunjuk(k) {
  if (!k.mulai || !k.jalan) return [];
  const P = [];
  if (k.epi.n === 0) P.push(k.bisaKejut === true ? 'Bisa dikejut: kejut dulu. Epinefrin setelah kejut awal gagal.' : k.bisaKejut === false ? 'Tidak bisa dikejut: epinefrin secepatnya.' : 'Catat iramanya. Tidak bisa dikejut: epinefrin secepatnya. Bisa dikejut: kejut dulu.');
  if (k.bisaKejut && k.kejut >= 1) P.push('VF/pVT menetap setelah kejut: pertimbangkan amiodaron atau lidokain.');
  return P;
}

/* Teks untuk CPPT: polos, satu kejadian satu baris, waktu jam dan menit ke berapa sejak mulai */
export function teksResus(st) {
  const L = st.log || [], m = L.find(x => x.j === 'mulai');
  if (!m) return [];
  const no = { kejut: 0, epi: 0, amio: 0, lido: 0 }, urut = { kejut: 0, amio: 0, lido: 0 };
  const baris = ['Resusitasi (RJP) ' + (st.usia === 'anak' ? 'anak' + (st.bb > 0 ? ', BB ' + rap(st.bb) + ' kg' : '') : 'dewasa') + ', mulai jam ' + jamDetik(m.t).slice(0, 5)];
  L.forEach(x => {
    if (x.j === 'mulai') return;
    let t = x.j === 'irama' ? 'Cek irama: ' + x.x : x.j === 'catat' ? x.x : NAMA[x.j] || x.j;
    if (no[x.j] != null) { no[x.j]++; t += ' ke-' + no[x.j]; }
    if (x.j === 'kejut' && x.x) t += ' ' + x.x;
    if (x.j === 'epi') t += ' ' + dosis(st).epi.replace(/ = .*| \(.*/, '');
    if (x.j === 'amio' || x.j === 'lido') t += ' ' + dosis(st, urut)[x.j].replace(/ \(.*|, boleh.*/, '');
    if (urut[x.j] != null) urut[x.j]++;
    baris.push('- ' + jamDetik(x.t) + ' (+' + lama((x.t - m.t) / 1000) + '): ' + t);
  });
  const k = keadaan(st, L[L.length - 1].t), bit = ['lama RJP ' + lama(k.total)];
  if (k.epi.n) bit.push('epinefrin ' + k.epi.n + 'x'); if (k.kejut) bit.push('kejut ' + k.kejut + 'x'); if (k.amio) bit.push('amiodaron ' + k.amio + 'x'); if (k.lido) bit.push('lidokain ' + k.lido + 'x');
  baris.push(cap(bit.join(', ')) + (k.rosc ? '. Hasil: ROSC' : k.henti ? '. RJP dihentikan' : ''));
  return baris;
}
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
