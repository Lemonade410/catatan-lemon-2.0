/* Skor yang memakai TTV dan data pasien. Semua fungsi murni.
   d = { anak, umur (bulan), sex 0|1, bb, tb, td, n, rr, s, spo2, o2 (indeks O2), o2k, kes (indeks KES), gcs {e,v,m}, cr, crU,
         tanda: { mata 0|1, mulut 0-2, turgor 0-2, uub 0-3, sianosis 0|1, akral 0|1, retraksi 0|1 } } */
import { numv, toNum, clean } from './teks.js';
import { rentangAnak, sistolik } from './ttv.js';

export const KES = ['CM', 'apatis', 'delirium', 'somnolen', 'sopor', 'koma'];
export const O2 = ['udara ruang', 'NK', 'SM', 'NRM', 'HFNC', 'ventilator'];

export const gcsTotal = g => (g && g.v != null ? g.e + g.v + g.m : null);
// true = sadar penuh (CM dan GCS 15), false = tidak, null = belum ada datanya
export function sadar(d) {
  if (d.kes == null && !d.gcs) return null;
  if (d.kes != null && d.kes > 0) return false;
  return d.gcs ? gcsTotal(d.gcs) === 15 : true;
}
const tnd = (d, k) => (d.tanda && d.tanda[k] != null ? d.tanda[k] : null);

export function news2(d, skala2) {
  const miss = [], rr = numv(d.rr), sp = numv(d.spo2), sbp = sistolik(d.td), hr = numv(d.n), t = numv(d.s), al = sadar(d);
  if (rr == null) miss.push('RR'); if (sp == null) miss.push('SpO2'); if (sbp == null) miss.push('TD');
  if (hr == null) miss.push('nadi'); if (t == null) miss.push('suhu'); if (al == null) miss.push('kesadaran');
  if (miss.length) return { ok: false, miss };
  const onO2 = d.o2 != null && d.o2 > 0, p = {};
  p.RR = rr <= 8 ? 3 : rr <= 11 ? 1 : rr <= 20 ? 0 : rr <= 24 ? 2 : 3;
  if (!skala2) p.SpO2 = sp <= 91 ? 3 : sp <= 93 ? 2 : sp <= 95 ? 1 : 0;
  else p.SpO2 = sp <= 83 ? 3 : sp <= 85 ? 2 : sp <= 87 ? 1 : (sp <= 92 || !onO2) ? 0 : sp <= 94 ? 1 : sp <= 96 ? 2 : 3;
  p.O2 = onO2 ? 2 : 0;
  p.TD = sbp <= 90 ? 3 : sbp <= 100 ? 2 : sbp <= 110 ? 1 : sbp <= 219 ? 0 : 3;
  p.Nadi = hr <= 40 ? 3 : hr <= 50 ? 1 : hr <= 90 ? 0 : hr <= 110 ? 1 : hr <= 130 ? 2 : 3;
  p.Kesadaran = al ? 0 : 3;
  p.Suhu = t <= 35 ? 3 : t <= 36 ? 1 : t <= 38 ? 0 : t <= 39 ? 1 : 2;
  const keys = Object.keys(p), total = keys.reduce((a, k) => a + p[k], 0), red = keys.some(k => p[k] === 3);
  return { ok: true, total, p, red, risk: total >= 7 ? 'tinggi' : total >= 5 ? 'sedang' : red ? 'rendah-sedang' : 'rendah', assumeAir: d.o2 == null };
}
export function qsofa(d) {
  const rr = numv(d.rr), sbp = sistolik(d.td), al = sadar(d), miss = [];
  if (rr == null) miss.push('RR');
  if (sbp == null) miss.push('TD');
  if (al == null) miss.push('kesadaran');
  if (miss.length) return { ok: false, miss };
  const c = [rr >= 22, sbp <= 100, !al];
  return { ok: true, total: c.filter(Boolean).length, c };
}
export function shockIndex(d) {
  const hr = numv(d.n), sbp = sistolik(d.td);
  if (hr == null || !sbp) return { ok: false, miss: [hr == null ? 'nadi' : null, !sbp ? 'TD' : null].filter(Boolean) };
  return { ok: true, v: hr / sbp };
}

/* ---------- PEWS Brighton (anak). m = pilihan manual {pB, pC, pR, pX} ---------- */
export const PEWS_B = ['bermain/sesuai', 'tidur', 'iritabel', 'letargi/bingung, respons nyeri turun'];
export const PEWS_C = ['merah muda, CRT 1-2 dtk', 'pucat, CRT 3 dtk', 'abu-abu, CRT 4 dtk', 'abu-abu dan mottled, CRT ≥5 dtk'];
export const PEWS_R = ['normal, tanpa retraksi', 'otot bantu napas', 'retraksi', 'retraksi dan grunting/tugging'];
function o2Angka(t) {
  t = String(t || '');
  let fio2 = null, flow = null, m;
  if ((m = /(\d+(?:[.,]\d+)?)\s*%/.exec(t))) fio2 = toNum(m[1]);
  if ((m = /(\d+(?:[.,]\d+)?)(?!\s*%|[\d.,])/.exec(t.replace(/(\d+(?:[.,]\d+)?)\s*%/g, ' ')))) flow = toNum(m[1]);
  return { flow, fio2 };
}
export function pews(d, man) {
  const pr = d.anak ? rentangAnak(d.umur) : null, hr = numv(d.n), rr = numv(d.rr);
  let cA = null, cWhy = pr ? '' : 'Isi usia untuk batas nadi normal.';
  if (pr && hr != null) {
    if (hr < pr.hr[0]) { cA = 3; cWhy = 'Nadi ' + hr + ': bradikardia (normal ' + pr.hr[0] + '-' + pr.hr[1] + ').'; }
    else if (hr >= pr.hr[1] + 30) { cA = 3; cWhy = 'Nadi ' + hr + ': ≥30 di atas batas atas ' + pr.hr[1] + '.'; }
    else if (hr >= pr.hr[1] + 20) { cA = 2; cWhy = 'Nadi ' + hr + ': ≥20 di atas batas atas ' + pr.hr[1] + '.'; }
    else { cA = 0; cWhy = 'Nadi ' + hr + ': bukan takikardia/bradikardia menurut kriteria. Warna kulit dan CRT tetap nilai manual.'; }
  }
  let rA = null; const rWhy = [];
  if (pr && rr != null) {
    rA = rr > pr.rr[1] + 20 ? 2 : rr > pr.rr[1] + 10 ? 1 : 0;
    rWhy.push('RR ' + rr + (rA ? ': >' + (rA === 2 ? 20 : 10) + ' di atas batas atas ' + pr.rr[1] : ': tidak >10 di atas batas atas ' + pr.rr[1]));
  } else if (!pr) rWhy.push('Isi usia untuk batas RR normal');
  if (d.o2 != null && d.o2 > 0) {
    const q = o2Angka(d.o2k); let x = 0;
    if ((q.flow != null && q.flow >= 8) || (q.fio2 != null && q.fio2 >= 50)) x = 3;
    else if ((q.flow != null && q.flow >= 6) || (q.fio2 != null && q.fio2 >= 40)) x = 2;
    else if ((q.flow != null && q.flow >= 3) || (q.fio2 != null && q.fio2 >= 30)) x = 1;
    rA = Math.max(rA == null ? 0 : rA, x);
    rWhy.push('oksigen' + (q.flow != null ? ' ' + q.flow + ' lpm' : '') + (q.fio2 != null ? ' FiO2 ' + q.fio2 + '%' : '') + ' = ' + x);
  }
  if (tnd(d, 'retraksi') === 1) { rA = Math.max(rA == null ? 0 : rA, 2); rWhy.push('retraksi = 2'); }
  const B = man.pB, C = man.pC != null ? man.pC : cA, R = man.pR != null ? man.pR : rA, ok = B != null && C != null && R != null;
  return { ok, B, C, R, cA, rA, cWhy, rWhy: rWhy.join('; ') + (rWhy.length ? '.' : ''), total: ok ? B + C + R + (man.pX ? 2 : 0) : null };
}

/* ---------- PAT: kesan awal anak sakit ---------- */
export const PAT = [
  { id: 'a', lab: 'Penampilan', out: 'penampilan', signs: ['tonus lemah', 'tidak interaktif', 'sulit ditenangkan', 'tatapan kosong', 'tangis/suara lemah'] },
  { id: 'b', lab: 'Usaha napas', out: 'usaha napas', signs: ['suara napas abnormal', 'posisi abnormal', 'retraksi', 'napas cuping hidung', 'head bobbing'] },
  { id: 'c', lab: 'Sirkulasi kulit', out: 'sirkulasi kulit', signs: ['pucat', 'mottled', 'sianosis'] }
];
const PAT_CAT = { '000': 'stabil', '010': 'distres napas', '110': 'gagal napas', '001': 'syok terkompensasi', '101': 'syok dekompensasi (hipotensif)', '100': 'disfungsi SSP/metabolik', '111': 'gagal kardiopulmoner', '011': 'distres napas dan gangguan sirkulasi kulit' };
// m = { a: null|0|1, as: [tanda], b, bs, c, cs }
export const patNilai = (m, k) => ((m[k + 's'] || []).length ? 1 : m[k] == null ? null : m[k]);
export function pat(m) {
  const e = PAT.map(P => patNilai(m, P.id));
  if (e.some(x => x == null)) return { ok: false, e };
  return { ok: true, e, cat: PAT_CAT[e.join('')], teks: 'PAT: ' + PAT.map((P, i) => P.out + ' ' + (e[i] ? 'abnormal' + ((m[P.id + 's'] || []).length ? ' (' + P.signs.filter(t => m[P.id + 's'].indexOf(t) >= 0).join(', ') + ')' : '') : 'normal')).join(', ') + '; kesan ' + PAT_CAT[e.join('')] };
}

/* ================= Dehidrasi ================= */
// Tanda yang diisi sekali lalu dipakai semua skor
export const TANDA = [
  { id: 'mata', lab: 'Mata', o: ['normal', 'cekung'] },
  { id: 'mulut', lab: 'Mukosa mulut', o: ['lembab', 'kering', 'sangat kering'] },
  { id: 'turgor', lab: 'Turgor kembali', o: ['cepat', 'lambat', 'sangat lambat'] },
  { id: 'uub', lab: 'Ubun-ubun besar', o: ['datar', 'cekung', 'menonjol', 'sudah menutup'], anak: true },
  { id: 'sianosis', lab: 'Sianosis', o: ['tidak', 'ada'] },
  { id: 'akral', lab: 'Akral', o: ['hangat', 'dingin'] }
];
// Tabel RS (nilai 1-3 per tanda; 6 tanpa, 7-12 ringan-sedang, >=13 berat)
export const DH = [
  { id: 'ku', lab: 'Keadaan umum', short: 'KU', opts: ['baik', 'lesu/haus', 'gelisah, lemas, mengantuk hingga syok'] },
  { id: 'mata', lab: 'Mata', short: 'mata', opts: ['biasa', 'cekung', 'sangat cekung'] },
  { id: 'mulut', lab: 'Mulut', short: 'mulut', opts: ['biasa', 'kering', 'sangat kering'] },
  { id: 'napas', lab: 'Pernapasan', short: 'napas', opts: ['<30 x/menit', '30-40 x/menit', '>40 x/menit'] },
  { id: 'turgor', lab: 'Turgor', short: 'turgor', opts: ['baik', 'kurang', 'jelek'] },
  { id: 'nadi', lab: 'Nadi', short: 'nadi', opts: ['<120 x/menit', '120-140 x/menit', '>140 x/menit'] }
];
export const DERAJAT = ['tanpa dehidrasi', 'dehidrasi ringan-sedang', 'dehidrasi berat'];
export const WHO_KU = ['baik, sadar', 'gelisah, rewel', 'letargis/tidak sadar'];
export const WHO_MN = ['minum biasa, tidak haus', 'haus, minum lahap', 'malas/tidak bisa minum'];
// Maurice King (0-2 per tanda; 0-2 ringan, 3-6 sedang, >=7 berat). pts = nilai tiap pilihan bila tidak sama dengan urutannya
export const MK = [
  { id: 'ku', lab: 'Keadaan umum', short: 'KU', opts: ['sehat', 'gelisah, cengeng, apatis, mengantuk', 'mengigau, koma, atau syok'] },
  { id: 'turgor', lab: 'Turgor kulit', short: 'turgor', opts: ['normal', 'sedikit kurang', 'sangat kurang'] },
  { id: 'mata', lab: 'Mata', short: 'mata', opts: ['normal', 'sedikit cekung', 'sangat cekung'] },
  { id: 'uub', lab: 'Ubun-ubun besar', short: 'UUB', opts: ['normal', 'sedikit cekung', 'sangat cekung', 'sudah menutup'], pts: [0, 1, 2, 0] },
  { id: 'mulut', lab: 'Mulut', short: 'mulut', opts: ['normal', 'kering', 'kering dan sianosis'] },
  { id: 'nadi', lab: 'Denyut nadi', short: 'nadi', opts: ['kuat, <120 x/menit', 'sedang, 120-140 x/menit', 'lemah, >140 x/menit'] }
];
export const MK_LAB = ['dehidrasi ringan', 'dehidrasi sedang', 'dehidrasi berat'];
export const mkPts = (d, i) => (d.pts ? d.pts[i] : i);

function dhAuto(d, id) {
  if (id === 'ku') return d.kes != null && d.kes >= 3 ? 2 : null;
  if (id === 'mata') return tnd(d, 'mata');
  if (id === 'mulut') { const v = tnd(d, 'mulut'); return v == null ? null : Math.min(v, 2); }
  if (id === 'napas') { const rr = numv(d.rr); return rr == null ? null : rr < 30 ? 0 : rr <= 40 ? 1 : 2; }
  if (id === 'turgor') return tnd(d, 'turgor');
  const hr = numv(d.n); return hr == null ? null : hr < 120 ? 0 : hr <= 140 ? 1 : 2;
}
// m = pilihan manual {rku, rmata, ...}
export function skorRS(d, m) {
  const rows = DH.map(x => { const man = m['r' + x.id] == null ? null : m['r' + x.id], au = dhAuto(d, x.id); return { d: x, man, au, v: man != null ? man : au }; });
  const miss = rows.filter(x => x.v == null).map(x => x.d.lab.toLowerCase()), ok = !miss.length;
  const total = rows.reduce((a, x) => a + (x.v == null ? 0 : x.v + 1), 0), cls = ok ? (total <= 6 ? 0 : total <= 12 ? 1 : 2) : null;
  return { rows, miss, total, ok, cls, label: ok ? DERAJAT[cls] : '' };
}
function mkAuto(d, id) {
  if (id === 'ku') { if (d.kes == null || d.kes === 0) return null; return d.kes === 1 || d.kes === 3 ? 1 : 2; }
  if (id === 'turgor') return tnd(d, 'turgor');
  if (id === 'mata') return tnd(d, 'mata');
  if (id === 'uub') { const u = tnd(d, 'uub'); if (u != null) return u === 1 ? 1 : u === 3 ? 3 : 0; if (!d.anak) return 3; return d.umur != null && d.umur >= 24 ? 3 : null; }
  if (id === 'mulut') { const v = tnd(d, 'mulut'); return v == null ? null : v === 0 ? 0 : tnd(d, 'sianosis') === 1 ? 2 : 1; }
  const hr = numv(d.n); return hr == null ? null : hr < 120 ? 0 : hr <= 140 ? 1 : 2;
}
export function mauriceKing(d, m) {
  const rows = MK.map(x => { const man = m['m' + x.id] == null ? null : m['m' + x.id], au = mkAuto(d, x.id); return { d: x, man, au, v: man != null ? man : au }; });
  const miss = rows.filter(x => x.v == null).map(x => x.d.lab.toLowerCase()), ok = !miss.length;
  const total = rows.reduce((a, x) => a + (x.v == null ? 0 : mkPts(x.d, x.v)), 0), cls = ok ? (total <= 2 ? 0 : total <= 6 ? 1 : 2) : null;
  return { rows, miss, total, ok, cls, label: ok ? MK_LAB[cls] : '' };
}
// WHO 2005/MTBS: tanpa angka, menghitung tanda. m = {wKu, wMn}
export function dehidrasiWHO(d, m) {
  const eye = tnd(d, 'mata'), tg = tnd(d, 'turgor'), ku = m.wKu == null ? null : m.wKu, mn = m.wMn == null ? null : m.wMn, miss = [], signs = [];
  if (ku == null) miss.push('keadaan umum'); if (eye == null) miss.push('mata'); if (mn == null) miss.push('minum'); if (tg == null) miss.push('turgor');
  const cC = (ku === 2 ? 1 : 0) + (eye === 1 ? 1 : 0) + (mn === 2 ? 1 : 0) + (tg === 2 ? 1 : 0);
  const cB = (ku != null && ku >= 1 ? 1 : 0) + (eye === 1 ? 1 : 0) + (mn != null && mn >= 1 ? 1 : 0) + (tg != null && tg >= 1 ? 1 : 0);
  const cls = cC >= 2 ? 2 : cB >= 2 ? 1 : 0;
  if (ku != null && ku >= 1) signs.push(ku === 2 ? 'letargis/tidak sadar' : 'gelisah/rewel');
  if (eye === 1) signs.push('mata cekung');
  if (mn != null && mn >= 1) signs.push(mn === 2 ? 'malas/tidak bisa minum' : 'haus, minum lahap');
  if (tg != null && tg >= 1) signs.push(tg === 2 ? 'turgor kembali sangat lambat' : 'turgor kembali lambat');
  return { ok: !miss.length, miss, cls, label: DERAJAT[cls], signs };
}
// Daldiyono (dewasa). m = {dHaus, dFC, dVC, dWW}
export function daldiyono(d, m) {
  const items = [], sbp = sistolik(d.td), hr = numv(d.n), rr = numv(d.rr), add = (lab, short, pts, on, src, key) => items.push({ lab, short, pts, on: !!on, src, key });
  add('Rasa haus/muntah', 'haus/muntah', 1, m.dHaus, null, 'dHaus');
  add('TD sistolik 60-90 mmHg', 'TD sistolik 60-90', 1, sbp != null && sbp >= 60 && sbp <= 90, 'TTV');
  add('TD sistolik <60 mmHg', 'TD sistolik <60', 2, sbp != null && sbp < 60, 'TTV');
  add('Nadi >120 x/menit', 'nadi >120', 1, hr != null && hr > 120, 'TTV');
  add('Kesadaran apatis', 'apatis', 1, d.kes === 1, 'kesadaran');
  add('Somnolen, sopor, atau koma', 'somnolen-koma', 2, d.kes === 3 || d.kes === 4 || d.kes === 5, 'kesadaran');
  add('RR >30 x/menit', 'RR >30', 1, rr != null && rr > 30, 'TTV');
  add('Facies cholerica', 'facies cholerica', 2, m.dFC, null, 'dFC');
  add('Vox cholerica', 'vox cholerica', 2, m.dVC, null, 'dVC');
  add('Turgor kulit menurun', 'turgor menurun', 1, (tnd(d, 'turgor') || 0) >= 1, 'tanda');
  add("Washer's woman hand", "washer's woman hand", 1, m.dWW, null, 'dWW');
  add('Ekstremitas dingin', 'akral dingin', 1, tnd(d, 'akral') === 1, 'tanda');
  add('Sianosis', 'sianosis', 2, tnd(d, 'sianosis') === 1, 'tanda');
  const y = d.umur == null ? null : d.umur / 12;
  add('Umur 50-60 tahun', 'umur 50-60 (-1)', -1, y != null && y >= 50 && y <= 60, 'usia');
  add('Umur >60 tahun', 'umur >60 (-2)', -2, y != null && y > 60, 'usia');
  const total = items.reduce((a, it) => a + (it.on ? it.pts : 0), 0), bb = numv(d.bb);
  return { items, total, need: bb != null && total > 0 ? Math.round(total / 15 * 0.1 * bb * 1000) : null, noAge: y == null, noBB: bb == null };
}

/* ================= Fungsi ginjal ================= */
export function crMgdl(d) { const v = numv(d.cr); return v == null || v <= 0 ? null : d.crU === 1 ? v / 88.4 : v; }
export const kdigo = g => (g >= 90 ? 'G1' : g >= 60 ? 'G2' : g >= 45 ? 'G3a' : g >= 30 ? 'G3b' : g >= 15 ? 'G4' : 'G5');
export function ginjal(d) {
  const scr = crMgdl(d), sex = d.sex, y = d.umur == null ? null : d.umur / 12, bb = numv(d.bb), tb = numv(d.tb), list = [];
  if (scr == null) return { scr: null, list };
  if (!d.anak) {
    const m1 = [];
    if (y == null) m1.push('usia');
    if (sex == null) m1.push('jenis kelamin');
    let v1 = null, n1 = '';
    if (!m1.length) {
      if (y < 18) n1 = 'CKD-EPI untuk usia ≥18 tahun.';
      else {
        const f = sex === 1, k = f ? 0.7 : 0.9, a = f ? -0.241 : -0.302, q = scr / k;
        v1 = 142 * Math.pow(Math.min(q, 1), a) * Math.pow(Math.max(q, 1), -1.2) * Math.pow(0.9938, y) * (f ? 1.012 : 1);
      }
    }
    list.push({ id: 'ckd', name: 'eGFR CKD-EPI 2021', unit: 'ml/menit/1,73 m²', v: v1, miss: m1, note: n1, g: true });
    const m2 = [];
    if (y == null) m2.push('usia');
    if (bb == null) m2.push('BB');
    if (sex == null) m2.push('jenis kelamin');
    const v2 = m2.length ? null : (140 - y) * bb / (72 * scr) * (sex === 1 ? 0.85 : 1);
    list.push({ id: 'cg', name: 'CrCl Cockcroft-Gault', unit: 'ml/menit', v: v2 != null && v2 > 0 ? v2 : null, miss: m2, note: 'BB aktual, tidak dinormalisasi ke 1,73 m²; lazim untuk dosis obat.' });
  } else {
    const m = tb == null ? ['TB'] : [];
    list.push({ id: 'schw', name: 'eGFR Schwartz bedside', unit: 'ml/menit/1,73 m²', v: m.length ? null : 0.413 * tb / scr, miss: m, note: y != null && y < 1 ? 'Rumus ini untuk usia 1-18 tahun; pada bayi <1 tahun hasilnya kurang tepat.' : 'Untuk usia 1-18 tahun.', g: true });
  }
  return { scr, list };
}

/* ================= Elektrolit ================= */
// Kolomnya: [kunci, nama, satuan, paling kecil, paling besar]. Angka di luar rentang dianggap salah ketik
export const ELEKTROLIT = [['na', 'Natrium', 'mmol/L', 90, 200], ['cl', 'Klorida', 'mmol/L', 50, 160], ['hco3', 'Bikarbonat', 'mmol/L', 1, 60], ['gds', 'Glukosa', 'mg/dL', 10, 3000], ['ur', 'Ureum', 'mg/dL', 1, 600], ['alb', 'Albumin', 'g/dL', 0.5, 7], ['ca', 'Kalsium total', 'mg/dL', 2, 25]];
// x = teks yang diketik per kunci. Hasilnya hanya yang angkanya lengkap: { list: [{id, nama, v, sat, arti, w, ket}], luar: [nama] }
export function elektrolit(x) {
  const n = {}, luar = [], list = [], tambah = (id, nama, v, sat, arti, w, ket) => list.push({ id, nama, v, sat, arti, w, ket });
  ELEKTROLIT.forEach(([k, nama, , dari, sampai]) => { const v = numv(x[k]); if (v != null && v >= dari && v <= sampai) n[k] = v; else if (clean(x[k])) luar.push(nama); });
  const punya = (...k) => k.every(i => n[i] != null);
  if (punya('na', 'gds') && n.gds > 100) { const v = n.na + 1.6 * (n.gds - 100) / 100; tambah('nak', 'Natrium koreksi', v, 'mmol/L', v < 135 ? 'rendah' : v > 145 ? 'tinggi' : 'normal', v < 135 || v > 145 ? 1 : 0, 'Bila glukosanya sudah turun, natriumnya kira-kira segini.'); }
  if (punya('na', 'gds')) {
    const e = 2 * n.na + n.gds / 18, t = punya('ur') ? e + n.ur / 6 : null, tinggi = (t != null ? t : e) >= 320;
    tambah('osm', 'Osmolalitas efektif', e, 'mOsm/kg', t == null && tinggi ? 'sangat tinggi' : '', t == null && tinggi ? 2 : 0, t == null ? 'Isi ureum untuk osmolalitas total.' : '');
    if (t != null) tambah('osmt', 'Osmolalitas total', t, 'mOsm/kg', tinggi ? 'sangat tinggi, sesuai status hiperosmolar (SHH) bila klinisnya cocok' : 'di bawah batas SHH (320)', tinggi ? 2 : 0, '');
  }
  if (punya('na', 'cl', 'hco3')) {
    const g = n.na - n.cl - n.hco3, k = punya('alb') ? g + 2.5 * (4.4 - n.alb) : null, arti = v => (v > 12 ? 'tinggi' : 'tidak tinggi');
    tambah('ag', 'Anion gap', g, 'mmol/L', arti(g), g > 12 ? 2 : 0, '');
    if (k != null) tambah('agk', 'Anion gap koreksi albumin', k, 'mmol/L', arti(k), k > 12 ? 2 : 0, '');
  }
  if (punya('ca', 'alb')) tambah('cak', 'Kalsium koreksi', n.ca + 0.8 * (4 - n.alb), 'mg/dL', '', 0, 'Sering keliru pada pasien ICU. Pakai kalsium ion bila ada.');
  return { list, luar };
}
// QTc dalam ms. Bazett untuk laju 60–100, Fridericia di luar itu
export function qtc(qt, laju) {
  qt = numv(qt); laju = numv(laju);
  if (qt == null || laju == null || qt < 150 || qt > 900 || laju < 20 || laju > 300) return null;
  const rr = 60 / laju;
  return { b: qt / Math.sqrt(rr), f: qt / Math.cbrt(rr), pakai: laju >= 60 && laju <= 100 ? 'b' : 'f' };
}

/* ================= Hitungan pendek ================= */
export function imt(bb, tb) { bb = numv(bb); tb = numv(tb); return bb == null || tb == null || tb < 40 ? null : bb / Math.pow(tb / 100, 2); }
// BB ideal dewasa (Devine): di bawah 152,4 cm memakai nilai dasar
export function bbIdeal(tb, sex) {
  tb = numv(tb);
  if (tb == null || sex == null || tb < 100) return null;
  const base = sex === 0 ? 50 : 45.5;
  return Math.round((tb <= 152.4 ? base : base + 0.91 * (tb - 152.4)) * 10) / 10;
}
export function brinkman(btg, th) { btg = numv(btg); th = numv(th); if (btg == null || th == null) return null; const v = Math.round(btg * th); return { v, k: v >= 600 ? 'berat' : v >= 200 ? 'sedang' : 'ringan' }; }
// Usia kehamilan dan taksiran persalinan (Naegele: HPHT + 280 hari)
export function kehamilan(hpht, kini) {
  if (!hpht) return null;
  const days = Math.round((kini - hpht) / 86400000);
  if (days < 0 || days > 44 * 7) return null;
  return { w: Math.floor(days / 7), d: days % 7, hpl: new Date(hpht.getFullYear(), hpht.getMonth(), hpht.getDate() + 280) };
}
