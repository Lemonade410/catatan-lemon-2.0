/* Hasil lab. Tabel SIMRS (dipisah Tab) dibaca apa adanya: nilai normal, satuan, dan tanda * dari tempelan, tanpa database.
   WA: baris tidak normal ditebalkan dan diberi (hi)/(low). Teks polos untuk EMR: nilainya diberi *.
   Pemeriksaan ulang ditulis serial (a -> b), urut dari tanggal paling lama. */
import { clean, pad2, rapat, boldT } from './teks.js';
import { bacaVital } from './ttv.js';

export const LAB_K = new Map([['hemoglobin', ['Hb', 10]], ['hematrokit', ['Ht', 11]], ['hematokrit', ['Ht', 11]], ['leukosit', ['Leu', 12]], ['trombosit', ['Tr', 13]], ['eritrosit', ['Eri', 14]],
  ['glukosa sewaktu', ['GDS', 30]], ['glukosa puasa', ['GDP', 31]], ['glukosa 2 jam pp', ['GD2PP', 32]], ['ureum', ['Ur', 40]], ['creatinin', ['Cr', 41]], ['kreatinin', ['Cr', 41]], ['sgot', ['SGOT', 42]], ['ast', ['SGOT', 42]], ['ast (sgot)', ['SGOT', 42]], ['sgpt', ['SGPT', 43]], ['alt', ['SGPT', 43]], ['alt (sgpt)', ['SGPT', 43]], ['asam urat', ['AU', 45]],
  ['cholesterol total', ['Kol total', 50]], ['cholesterol hdl', ['HDL', 51]], ['cholesterol ldl', ['LDL', 52]], ['trigliserida', ['TG', 53]],
  ['natrium', ['Na', 60]], ['kalium', ['K', 61]], ['chlorida', ['Cl', 62]], ['klorida', ['Cl', 62]],
  ['ph', ['pH', 70]], ['pco2', ['pCO2', 71]], ['po2', ['pO2', 72]], ['hco3', ['HCO3', 73]], ['tco2', ['TCO2', 74]], ['be (ecf)', ['BE', 75]], ['o2 sat', ['SaO2', 76]],
  ['protein urin', ['Protein urin', 85]], ['hbsag', ['HBsAg', 90]], ['anti hiv', ['Anti-HIV', 91]]]);
const LAB_HJ = ['basofil', 'eosinofil', 'neutrofil batang', 'neutrofil segmen', 'limfosit', 'monosit'];
const LAB_GRUP = { 'urin lengkap': ['Urin lengkap', 80], 'test narkoba': ['Tes narkoba', 95] };
const LAB_KUAL = { negative: 'negatif', positive: 'positif', 'non reactive': 'non-reaktif', reactive: 'reaktif' };
export const labKual = v => LAB_KUAL[v.toLowerCase()] || v;
const labSat = u => u.replace(/^mg\/dl$/i, 'mg/dL').replace(/^mmhg$/i, 'mmHg').replace(/^mEq\/$/, 'mEq/L');
export const labNum = v => v !== '' && !isNaN(Number(v));
const labKata = r => !labNum(r.val) && /^[a-z]/i.test(r.val);
/* Titik ribuan: "15.300" dengan nilai normal "3800 - 10600" berarti 15300, bukan 15,3.
   Hanya diubah bila ada angka lain di baris itu yang jelas ribuan tanpa titik; "1.025" dengan "1.005 - 1.030" tetap desimal */
const RIBU = /^\d{1,3}(?:\.\d{3})+$/;
function setara(...a) { const ribuan = a.some(x => !RIBU.test(x) && Math.abs(Number(x)) >= 1000); return a.map(x => Number(ribuan && RIBU.test(x) ? x.replace(/\./g, '') : x)); }
function arahDari(val, ref) {
  const m = /^(-?[\d.]+)\s*-\s*(-?[\d.]+)$/.exec(ref);
  if (m) { const [v, a, b] = setara(val, m[1], m[2]); return v < a ? 'low' : v > b ? 'hi' : ''; }
  return /^</.test(ref) ? 'hi' : /^>/.test(ref) ? 'low' : '';
}

export function labBaca(src) {
  const rows = [];
  let grup = '', gInd = 0;
  String(src || '').split(/\r?\n/).forEach(raw => {
    if (!raw.trim()) return;
    const c = (raw.indexOf('\t') >= 0 ? raw.split('\t') : raw.trim().split(/\s{2,}/)).map(x => x.trim());
    const nama = c[0].replace(/\s*\(H2TL\)\s*$/i, '').trim(), k = nama.toLowerCase();
    const ind = raw.match(/^[ \t]*/)[0].replace(/\t/g, '    ').length;
    if (c.length < 2 || !c[1]) { grup = k; gInd = ind; return; }
    if (grup && ind <= gInd) grup = '';
    const flag = /\*/.test(c[1]), val = c[1].replace(/\*/g, '').trim(), ref = (c[2] || '').trim(), unit = labSat((c[3] || '').trim());
    let arah = '';
    if (flag && labNum(val)) arah = arahDari(val, ref);
    const g = LAB_GRUP[grup] ? grup : '';
    rows.push({ nama, k, kunci: (g ? g + '|' : '') + k, val, flag, arah, ref, unit, grup: g });
  });
  return rows;
}

/* ---------- Waktu lab: tgl (YYYY-MM-DD), jam (HH:MM) boleh kosong ---------- */
export function labWaktu(x) {
  const ok = (t, j) => ({ tgl: /^\d{4}-\d{2}-\d{2}$/.test(t || '') ? t : '', jam: /^\d{2}:\d{2}$/.test(j || '') ? j : '' });
  if (x && (x.tgl != null || /^\d{2}:\d{2}$/.test(x.jam || ''))) return ok(x.tgl, x.jam);
  const m = String((x && x.jam) || '').match(/(\d{1,2})[\/\-.](\d{1,2})(?:[\/\-.](\d{2,4}))?(?:\s+(\d{1,2})[.:](\d{2}))?/);
  if (!m) return ok('', '');
  const now = new Date();
  let y = m[3] ? +m[3] : now.getFullYear();
  if (y < 100) y += 2000;
  if (!m[3] && new Date(y, +m[2] - 1, +m[1]) - now > 7 * 864e5) y -= 1;   // "31/12" dibuka Januari = tahun lalu
  return ok(y + '-' + pad2(+m[2]) + '-' + pad2(+m[1]), m[4] ? pad2(+m[4]) + ':' + m[5] : '');
}
const kunciWaktu = x => (x.tgl || '9999-99-99') + ' ' + (x.jam || '');
// Tanpa jam = di depan lab berjam pada tanggal yang sama; tanpa tanggal = paling belakang
export const labUrut = sets => sets.map((x, i) => [x, i]).sort((a, b) => (kunciWaktu(a[0]) < kunciWaktu(b[0]) ? -1 : kunciWaktu(a[0]) > kunciWaktu(b[0]) ? 1 : a[1] - b[1])).map(a => a[0]);
export function labLabel(x) {
  const luar = x.luar ? ' (luar)' : '';
  if (!x.tgl) return x.luar ? 'luar' : '';
  const p = x.tgl.split('-'), thn = +p[0] !== new Date().getFullYear() ? '/' + p[0].slice(2) : '';
  return p[2] + '/' + p[1] + thn + (x.jam ? ' ' + x.jam.replace(':', '.') : '') + luar;
}

/* ---------- Penulis: sets = [{tgl, jam, luar, raw | it | baris}] -> baris berisi potongan ---------- */
export function labTulis(dari) {
  const sets = labUrut(dari || []).map(x => ({ jam: labLabel(x), rows: x.baris || (x.luar ? luarRows(x) : labBaca(x.raw)) })).filter(x => x.rows.length);
  if (!sets.length) return [];
  const n = sets.length, peta = new Map();
  let urut = 0;
  sets.forEach((st, si) => st.rows.forEach(r => {
    if (LAB_HJ.indexOf(r.k) >= 0) return;
    const ab = !r.grup && LAB_K.get(r.k);
    if (ab) r = Object.assign({}, r, { kunci: '@' + ab[0] });
    if (!peta.has(r.kunci)) {
      const e = LAB_K.get(r.k), go = r.grup ? LAB_GRUP[r.grup][1] : null;
      peta.set(r.kunci, { grup: r.grup, nama: r.grup ? r.nama : (e ? e[0] : r.nama), o: go != null ? go + (urut++) / 1000 : (e ? e[1] : 200 + (urut++) / 1000), v: Array(n).fill(null), ref: '', unit: '' });
    }
    const x = peta.get(r.kunci);
    x.v[si] = r; if (r.ref) x.ref = r.ref; if (r.unit) x.unit = r.unit;
  }));
  const hj = sets.map(st => LAB_HJ.map(k => st.rows.find(r => r.k === k)));
  if (hj.some(a => a.some(Boolean))) peta.set('__hj', { grup: '', nama: 'Hitung jenis', o: 15, unit: '%', ref: '', hj });
  const fRef = r => { const m = (r || '').match(/^(-?[\d.]+)\s*-\s*(-?[\d.]+)$/); return m ? m[1] + '–' + m[2] : (r || ''); };
  const ada = x => (x.hj ? x.hj.map(a => a.some(Boolean)) : x.v.map(Boolean));
  const baris = (x, idx) => {
    let wa, cp, abn;
    if (x.hj) {
      const f = (a, w) => (a.some(Boolean) ? a.map(r => (r ? r.val + (r.flag ? (w ? (r.arah ? ' (' + r.arah + ')' : '') : '*') : '') : '-')).join('/') : '-');
      wa = idx.map(i => f(x.hj[i], true)).join(' -> '); cp = idx.map(i => f(x.hj[i], false)).join(' -> ');
      abn = x.hj[idx[idx.length - 1]].some(r => r && r.flag);
    } else {
      const vs = idx.map(i => x.v[i]);
      const f = (r, w) => { if (!r) return '-'; const v = labNum(r.val) ? r.val : labKual(r.val); return v + (r.flag ? (w ? (r.arah ? ' (' + r.arah + ')' : '') : '*') : ''); };
      wa = vs.map(r => f(r, true)).join(' -> '); cp = vs.map(r => f(r, false)).join(' -> ');
      const ak = vs.slice().reverse().find(Boolean); abn = !!(ak && ak.flag);
    }
    const kual = !x.hj && x.v.every(r => !r || labKata(r));
    const tail = (x.ref && !kual ? ' (' + fRef(x.ref) + ')' : '') + (x.unit && !kual ? ' ' + x.unit : '');
    const pre = x.grup ? '  ' : '';
    return [{ t: pre + x.nama + ': ' + wa + tail, c: pre + x.nama + ': ' + cp + tail, abn }];
  };
  const urutan = [...peta.values()].sort((a, b) => a.o - b.o), L = [];
  const cetak = (daftar, idx) => { let g = ''; daftar.forEach(x => { if (x.grup && x.grup !== g) L.push([{ t: LAB_GRUP[x.grup][0] + ':' }]); g = x.grup; L.push(baris(x, idx)); }); };
  if (n === 1) { if (sets[0].jam) L.push([{ t: 'Lab ' + sets[0].jam + ':' }]); cetak(urutan, [0]); return L; }
  const semua = [...Array(n).keys()], jam = sets.map((st, i) => st.jam || 'set ' + (i + 1));
  const serial = urutan.filter(x => ada(x).filter(Boolean).length >= 2);
  if (serial.length) { L.push([{ t: 'Lab serial: ' + jam.join(' -> ') }]); cetak(serial, semua); }
  semua.forEach(i => {
    const sekali = urutan.filter(x => { const a = ada(x); return a.filter(Boolean).length === 1 && a[i]; });
    if (sekali.length) { L.push([{ t: 'Lab ' + jam[i] + ':' }]); cetak(sekali, [i]); }
  });
  return L;
}

/* ================= Lab luar: isi satu-satu, nilai normal dipilih dari daftar =================
   Daftar nilai normal (ref) terkumpul dari tabel SIMRS yang ditempel, dicatat bersama kelompoknya, plus yang diketik sendiri.
   Kelompok hanya tampil di pilihan; yang ditulis ke laporan cuma angka dan satuannya. kel = {who, sex, age(tahun)} */
export const LREF_MAX = 12;
export const LUAR_T = [['Hb', 'hemoglobin', 'g/dL'], ['Ht', 'hematokrit', '%'], ['Leu', 'leukosit', ''], ['Tr', 'trombosit', ''], ['GDS', 'glukosa sewaktu', 'mg/dL'],
  ['Ur', 'ureum', 'mg/dL'], ['Cr', 'kreatinin', 'mg/dL'], ['SGOT', 'sgot', 'U/L'], ['SGPT', 'sgpt', 'U/L'], ['Na', 'natrium', 'mmol/L'], ['K', 'kalium', 'mmol/L'], ['Cl', 'klorida', 'mmol/L']];
export const LUAR_AB = LUAR_T.map(t => t[0]);
const lnum = t => { const v = String(t == null ? '' : t).trim().replace(',', '.'); return v !== '' && !isNaN(Number(v)) ? Number(v) : null; };
// arah dari nilai normal "a - b", "< b", "> a" (koma desimal boleh); null = tidak bisa dinilai
export function luarArah(v, ref) {
  const x = lnum(v), r = String(ref || '').replace(/,/g, '.');
  if (x == null || !r) return null;
  const m = r.match(/^\s*(-?[\d.]+)\s*[-–]\s*(-?[\d.]+)\s*$/), lt = r.match(/^\s*<=?\s*(-?[\d.]+)/), gt = r.match(/^\s*>=?\s*(-?[\d.]+)/);
  const t = String(v).trim().replace(',', '.');
  if (m) { const [n, a, b] = setara(t, m[1], m[2]); return n < a ? 'low' : n > b ? 'hi' : ''; }
  if (lt) { const [n, b] = setara(t, lt[1]); return n > b ? 'hi' : ''; }
  if (gt) { const [n, a] = setara(t, gt[1]); return n < a ? 'low' : ''; }
  return null;
}
export function luarRows(x) {
  const it = x.it || {};
  return LUAR_T.filter(t => it[t[0]] && clean(it[t[0]].v)).map(t => {
    const e = it[t[0]], ar = luarArah(e.v, e.ref), ref = clean(e.ref || ''), unit = ref ? clean(e.unit || '') : t[2];
    return { nama: t[0], k: t[1], kunci: t[1], val: clean(e.v).replace(',', '.'), flag: !!ar, arah: ar || '', ref, unit, grup: '' };
  });
}
export function luarCatat(labRef, ab, ref, unit, kel) {
  ref = clean(ref).slice(0, 30); unit = clean(unit || '').slice(0, 20);
  if (!ref) return false;
  const a = labRef[ab] || (labRef[ab] = []);
  let e = a.find(z => z.ref === ref && z.unit === unit && z.who === kel.who && z.sex === kel.sex);
  if (!e) { e = { ref, unit, who: kel.who, sex: kel.sex, a0: null, a1: null }; a.push(e); if (a.length > LREF_MAX) a.shift(); }
  else { a.splice(a.indexOf(e), 1); a.push(e); }   // yang terakhir dipakai di belakang
  if (kel.who === 'anak' && kel.age != null) { e.a0 = e.a0 == null ? kel.age : Math.min(e.a0, kel.age); e.a1 = e.a1 == null ? kel.age : Math.max(e.a1, kel.age); }
  return true;
}
// Pelajari nilai normal dari tabel SIMRS; true = daftar berubah
export function labBelajar(labRef, raw, kel) {
  const before = JSON.stringify(labRef);
  labBaca(raw).forEach(r => {
    const e = !r.grup && LAB_K.get(r.k);
    if (e && LUAR_AB.indexOf(e[0]) >= 0 && r.ref && labNum(r.val)) luarCatat(labRef, e[0], r.ref, r.unit, kel);
  });
  return JSON.stringify(labRef) !== before;
}
const umurT = y => (y < 2 ? Math.round(y * 12) + ' bln' : Math.floor(y) + ' th');
function umurR(a, b) {
  const ta = umurT(a), tb = umurT(b);
  if (ta === tb) return ta;
  if ((a < 2) === (b < 2)) return ta.replace(/ \S+$/, '') + '–' + tb;
  return ta + '–' + tb;
}
export function luarKet(e) {
  const p = [];
  if (e.who) p.push(e.who + (e.who === 'anak' && e.a0 != null ? ' ' + umurR(e.a0, e.a1) : ''));
  if (e.sex != null) p.push(e.sex === 0 ? 'laki-laki' : 'perempuan');
  return p.join(', ');
}
export const luarRefT = (ref, unit) => ref.replace(/\s*[-–]\s*/, '–') + (unit ? ' ' + unit : '');
// Pilihan nilai normal: ref dan satuan yang sama digabung (mis. sama untuk laki-laki dan perempuan)
export function luarOpsi(labRef, ab) {
  const g = new Map();
  (labRef[ab] || []).forEach(e => {
    const k = e.ref + '|' + e.unit;
    if (!g.has(k)) g.set(k, { ref: e.ref, unit: e.unit, ent: [] });
    g.get(k).ent.push(e);
  });
  return [...g.values()].map(x => {
    const who = [...new Set(x.ent.map(e => e.who))], sx = [...new Set(x.ent.map(e => e.sex))];
    const lbl = x.ent.length === 1 ? luarKet(x.ent[0]) : x.ent.map(luarKet).filter((t, i, a) => a.indexOf(t) === i).join('; ');
    return { ref: x.ref, unit: x.unit, ket: who.length === 1 && sx.length === 2 && sx.indexOf(null) < 0 ? who[0] : lbl };
  });
}
// Pilihan bawaan: dewasa/anak wajib sama, lalu jenis kelamin, lalu usia anak; yang terbaru menang
export function luarAuto(labRef, ab, kel) {
  let best = null, bs = -1;
  (labRef[ab] || []).forEach((e, i) => {
    if (e.who !== kel.who) return;
    let sc = e.sex === kel.sex ? 4 : e.sex == null ? 2 : kel.sex == null ? 1 : -9;
    if (kel.who === 'anak' && kel.age != null && e.a0 != null) sc += kel.age >= e.a0 - 0.5 && kel.age <= e.a1 + 0.5 ? 2 : 0;
    if (sc >= 0 && sc + i / 100 > bs) { bs = sc + i / 100; best = e; }
  });
  return best;
}

/* ================= Lab di dalam catatan ================= */
const nilaiLab = v => /^[<>]?-?[\d.,]+\*{0,2}$/.test(v) || /^(?:non|negati[fv]e?|positi[fv]e?|reacti[fv]e?|reaktif|jernih|kuning|normal)/i.test(v);
const NAMA_LAB = Array.from(LAB_K.keys()).concat(LAB_HJ).sort((a, b) => b.length - a.length);
// Baris lab -> bentuk bertab "nama, nilai, rujukan, satuan" (dari tempelan asli, atau ditebak dari nama pemeriksaan yang dikenal)
export function labBaris(l, asli) {
  const src = asli || l;
  if (/\t/.test(src)) { const c = src.split('\t').map(x => x.trim()).filter((x, i) => i || x); return c.length >= 2 && c[0] && /[a-z]/i.test(c[0]) && nilaiLab(c[1] || '') ? src : null; }
  const x = rapat(l), k = x.toLowerCase(), n = NAMA_LAB.filter(z => k.indexOf(z + ' ') === 0)[0];
  if (!n) return null;
  const m = /^(\S+)\s*(?:(-?[\d.]+\s*-\s*-?[\d.]+|[<>]\s*[\d.]+)\s*)?(.*)$/.exec(x.slice(n.length).trim());
  return m && nilaiLab(m[1]) && m[3].length <= 14 ? [x.slice(0, n.length), m[1], m[2] || '', m[3]].join('\t') : null;
}
const LAB_KOP = /^(?:nama\s+)?(?:jenis\s+)?(?:pemeriksaan|test|tes|parameter)\b.*\b(?:hasil|nilai|result)\b/i;
const LAB_KEL = /^(?:hematologi|darah (?:lengkap|rutin)|kimia(?: klinik| darah)?|imuno(?:logi)?(?: serologi)?|serologi|elektrolit|analisa gas darah|agd|faal (?:hati|ginjal|lemak|hemostasis)|fungsi (?:hati|ginjal)|hemostasis|koagulasi|diabetes|gula darah|lemak|profil lipid|hitung jenis|urin(?:alisa|alisis)?(?: lengkap)?|test narkoba|tes narkoba|mikrobiologi|parasitologi)$/i;
// Baris tabel SIMRS asli yang kolom hasilnya terisi, apa pun isinya ("5-10", "Tidak ditemukan")
const labKolom = asli => { const c = asli && /\t/.test(asli) ? asli.trim().split('\t').map(x => x.trim()) : []; return c.length > 1 && !!c[1]; };

// Satu tabel lab di catatan dirapikan. raw = [[baris rapi, baris asli bertab]], adaJudul = di atasnya sudah ada judul kecil
export function rapiLab(L, raw, adaJudul, judulBaris) {
  L = L.filter(l => !LAB_KOP.test(rapat(l)));
  const peta = new Map(raw), tab = L.map(l => labBaris(l, peta.get(l))), n = tab.filter(Boolean).length;
  if (!n || (n < 2 && !tab.some((x, i) => x && peta.has(L[i])) && L.length > 1)) return null;
  // baris tanpa nilai di dalam tabel (nama kelompok seperti "URIN LENGKAP") ikut; teks sebelum/sesudah tabel dibiarkan
  let a = tab.findIndex(Boolean), z = L.length - 1;
  while (!tab[z] && !labKolom(peta.get(L[z]))) z--;
  while (a > 0 && (peta.has(L[a - 1]) || LAB_KEL.test(rapat(L[a - 1])))) a--;
  const src = L.slice(a, z + 1).map((l, i) => tab[a + i] || peta.get(l) || l).join('\n');
  const T = labTulis([{ raw: src, tgl: '', jam: '' }]), out = T.map(b => b.map(p => p.t).join('').replace(/\s+$/, ''));
  if (!out.length) return null;
  // tidak normal tanpa (low)/(hi), mis. "HBsAg: reaktif", diberi bintang supaya tetap tebal
  const isi = out.map((t, i) => (T[i].some(p => p.abn) && !/\((?:low|hi)\)/.test(t) ? boldT(t) : t));
  const atas = L.slice(0, a);
  if (!(a ? judulBaris(atas[a - 1]) : adaJudul)) { if (a) atas.push(''); atas.push('Laboratorium:'); }
  return atas.concat(isi, L.slice(z + 1));
}

/* ---------- Lab serial: hasil lab beberapa tanggal di satu bagian digabung "Hb: 12.4 -> 7.8 (low) ..." ----------
   Yang dikenali: tabel SIMRS dan hasil yang sudah dirapikan, juga yang sudah serial. Tanggal dibaca dari baris di atas hasilnya
   ("Lab 27/12", "28/12/2026 06.10"); yang belum ada ditanyakan, tidak pernah ditebak. */
const LAB_BALIK = new Map();   // "hb" -> "hemoglobin"
LAB_K.forEach((v, k) => { const x = v[0].toLowerCase(); if (!LAB_BALIK.has(x)) LAB_BALIK.set(x, k); });
const LAB_KATAN = new Set(['hbsag', 'anti hiv', 'protein urin']);   // hasilnya berupa kata
const LAB_URIN = /^(?:warna|kejernihan|kekeruhan|berat jenis|bj|ph|protein(?: urin)?|glukosa(?: urin)?|reduksi|keton|bilirubin|urobilinogen|nitrit|darah(?: samar)?|blood|eritrosit|leukosit(?: esterase)?|esterase leukosit|(?:sel )?epitel.*|silinder|kristal|bakteri|jamur|ragi|sedimen|lain.*)$/i;
const LAB_BLN = { jan: 1, feb: 2, mar: 3, apr: 4, mei: 5, may: 5, jun: 6, jul: 7, agu: 8, ags: 8, agt: 8, aug: 8, sep: 9, okt: 10, oct: 10, nov: 11, des: 12, dec: 12 };
const TGLT = '(?:\\d{4}-\\d{2}-\\d{2}|\\d{1,2}[\\/-]\\d{1,2}(?:[\\/-](?:\\d{4}|\\d{2}))?|\\d{1,2}\\.\\d{1,2}\\.(?:\\d{4}|\\d{2})|\\d{1,2}\\s+(?:' + Object.keys(LAB_BLN).join('|') + ')[a-z]*\\.?(?:\\s+\\d{4})?)';
const JUDUL_TGL = new RegExp('^(?:(?:hasil\\s+)?lab(?:oratorium)?\\.?\\s*)?(?:ulang\\s+|awal\\s+)?(?:tgl\\.?|tanggal)?\\s*:?\\s*' + TGLT + '(?:\\s*,?\\s*(?:jam|pkl\\.?|pukul)?\\s*\\d{1,2}[.:]\\d{2}(?:[.:]\\d{2})?)?\\s*(?:wib)?\\s*(?:\\(?luar\\)?)?\\s*:?$', 'i');
// Tanggal dan jam di teks judul; tanpa tanggal = {tgl: '', jam: ''}
function tglTeks(s) {
  let m, d = 0, b = 0, y = '';
  if ((m = /(?:^|\D)(\d{4})-(\d{2})-(\d{2})(?!\d)/.exec(s))) { y = m[1]; b = +m[2]; d = +m[3]; }
  else if ((m = /(?:^|[^\d.,])(\d{1,2})[\/-](\d{1,2})(?:[\/-](\d{4}|\d{2}))?(?![\d\/])/.exec(s)) || (m = /(?:^|\D)(\d{1,2})\.(\d{1,2})\.(\d{4}|\d{2})(?!\d)/.exec(s))) { d = +m[1]; b = +m[2]; y = m[3] || ''; }
  else if ((m = /(?:^|\D)(\d{1,2})\s+([a-z]{3})[a-z]*\.?(?:\s+(\d{4}))?/i.exec(s)) && LAB_BLN[m[2].toLowerCase()]) { d = +m[1]; b = LAB_BLN[m[2].toLowerCase()]; y = m[3] || ''; }
  if (!(d >= 1 && d <= 31 && b >= 1 && b <= 12)) return { tgl: '', jam: '' };
  const j = /(?:^|\D)([01]?\d|2[0-3])[.:]([0-5]\d)(?!\d)/.exec(s.slice(m.index + m[0].length)) || /(?:jam|pkl\.?|pukul)\s*([01]?\d|2[0-3])[.:]([0-5]\d)/i.exec(s);
  return labWaktu({ jam: d + '/' + b + (y ? '/' + y : '') + (j ? ' ' + j[1] + '.' + j[2] : '') });
}
// Baris judul lab -> daftar waktunya ("Lab serial: a -> b" = dua, "Lab 27/12:" = satu); null = bukan judul lab
export function labJudul(l) {
  const x = l.trim().replace(/^\*|\*$/g, '').trim(), w = q => Object.assign(tglTeks(q), /\bluar\b/i.test(q) ? { luar: true } : {}), m = /^lab serial\s*:\s*(.+)$/i.exec(x);
  if (m) return m[1].split(/\s*->\s*/).map(w);
  if (JUDUL_TGL.test(x) || (x.length <= 60 && /^(?:hasil\s+)?lab(?:oratorium)?\b[^:]*:?$/i.test(x) && (/:$/.test(x) || /^(?:hasil\s+)?lab(?:oratorium)?\.?$/i.test(x)))) return [w(x)];
  return null;
}
const labKunci = r => { const ab = !r.grup && LAB_K.get(r.k); return ab ? '@' + ab[0] : r.kunci; };
const RE_ANGKA = /^([<>]?-?\d[\d.,]*|-(?!\d))(?:\s*(\*{1,2})|\s*\((low|hi)\))?(?:\s*\(([^()]*\d[^()]*)\))?(?:\s+([^\s()][^()]*))?$/i;
const RE_KATA = /^([a-z][a-z0-9 +\/-]*|\+{1,4}|\d\+|\d+\s*-\s*\d+|[<>]?-?\d[\d.,]*|-(?!\d))(?:\s*(\*{1,2})|\s*\((low|hi)\))?(?:\s*\(([^()]*)\))?(?:\s+([^\s()][^()]*))?$/i;
const RE_SATUAN = /^(?:%|.*[\/^].*|mmhg|mmol.*|meq.*|fl|pg|detik|sec|menit|mm|iu|ng.*)$/i;
// Baris yang sudah dirapikan -> {pasti, kolom: [[baris hasil], ...]}, satu kolom per tanggal; null = bukan hasil lab.
// pasti = nama pemeriksaannya dikenal atau ada nilai rujukan/(low)/(hi); selain itu hanya diterima di dalam blok lab
export function labBacaRapi(l, grup, diBlok) {
  const tebal = /^\s*\*[^*]+\*\s*$/.test(l), m = /^([^:*]{1,40}?)\s*:\s*(\S.*)$/.exec(tebal ? l.trim().slice(1, -1).trim() : l.trim());
  if (!m || bacaVital(l) || /^(?:bb|tb|in|inf|out|iwl|bc|balans|diuresis|gcs|k\/u|kes|vas|nrs)\b/i.test(m[1])) return null;
  const kk = m[1].trim().toLowerCase(), bag = m[2].split(/\s*->\s*/);
  if (kk === 'hitung jenis') {
    const kol = bag.map((q, i) => (i === bag.length - 1 ? q.replace(/\s*%\s*$/, '') : q).trim()).map(q => {
      if (q === '-') return [];
      const v = q.split('/').map(z => /^(-|\d[\d.,]*)(?:\s*(\*)|\s*\((low|hi)\))?$/i.exec(z.trim()));
      return v.length === LAB_HJ.length && v.every(Boolean) ? v.map((z, i) => (z[1] === '-' ? null : { nama: LAB_HJ[i], k: LAB_HJ[i], kunci: LAB_HJ[i], val: z[1], flag: !!(z[2] || z[3]), arah: (z[3] || '').toLowerCase(), ref: '', unit: '%', grup: '' })).filter(Boolean) : null;
    });
    if (!kol.every(Boolean)) return null;
    const ak = kol[kol.length - 1];
    if (tebal && ak.length && !ak.some(r => r.flag)) ak[0].flag = true;   // tebal tanpa (low)/(hi): tetap ditandai
    return { pasti: true, kolom: kol };
  }
  const k = LAB_BALIK.get(kk) || kk, kenal = !grup && LAB_K.has(k), kata = !!grup || LAB_KATAN.has(k), n = bag.length;
  let ref = '', unit = '';
  const v = bag.map((q, i) => {
    let x = RE_ANGKA.exec(q.trim());
    if (!x && (kata || (!kenal && /^(?:non[- ]?)?(?:reaktif|negatif|positif)\b/i.test(q.trim())))) x = RE_KATA.exec(q.trim());
    if (!x || (i < n - 1 && (x[4] || x[5]))) return null;
    if (i === n - 1) { ref = (x[4] || '').replace(/\s*[–—]\s*/g, '-').trim(); unit = (x[5] || '').trim(); }
    return x;
  });
  if (!v.every(Boolean) || (unit && !kata && !RE_SATUAN.test(unit))) return null;
  const pasti = kenal || !!ref || v.some(x => x[3]) || (!!grup && diBlok);
  if (!pasti && !diBlok) return null;
  return { pasti, kolom: v.map((x, i) => {
    const val = x[1].replace(/\s+$/, '');
    if (val === '-') return [];
    const flag = !!(x[2] || x[3]) || (tebal && i === n - 1);
    let arah = (x[3] || '').toLowerCase();
    if (flag && !arah && labNum(val)) arah = arahDari(val, ref);
    return [{ nama: m[1].trim(), k, kunci: (grup ? grup + '|' : '') + k, val, flag, arah, ref, unit, grup: grup || '' }];
  }) };
}
// Satu bagian catatan (baris berurutan tanpa baris kosong) -> blok lab {a, z, sets, tabel, dobel}; null = bukan lab.
// dobel = pemeriksaan yang sama muncul dua kali tanpa pemisah: tidak bisa dipastikan milik tanggal mana
function labBagian(L, peta, kepala) {
  const sets = [], baru = w => { const s = { w: w || { tgl: '', jam: '' }, rows: [], teks: [], ada: {} }; sets.push(s); return s; };
  const ambil = w => (w.tgl && sets.filter(s => s.w.tgl === w.tgl && s.w.jam === w.jam)[0]) || baru(w);
  let ctx = kepala ? kepala.map(baru) : null, judul = !!kepala, a = -1, z = -1, tabel = false, dobel = false, run = null, catatan = [], panel = [], sisa = [], grup = '', jorok = false, kuat = 0, gantung = null;
  const isi = (s, r) => { const k = labKunci(r); if (s.ada[k]) dobel = true; s.ada[k] = 1; s.rows.push(r); };
  const selipan = () => { if (sisa.length && sets.length) { const s = ctx ? ctx[ctx.length - 1] : sets[sets.length - 1]; sisa.forEach(q => s.teks.push(q)); } sisa = []; };
  const tutup = () => {
    if (!run) return;
    const rows = labBaca(run.join('\n')), ct = catatan; run = null; catatan = [];
    if (!rows.length) return;
    const s = ctx && ctx.length === 1 && !ctx[0].rows.length ? ctx[0] : baru(null);
    rows.forEach(r => isi(s, r));
    s.teks = s.teks.concat(ct);   // tulisan lain di tengah tabel tidak dibuang
    ctx = null;
  };
  L.forEach((l, i) => {
    const asli = peta.get(l), w = labJudul(l);
    if (w) { tutup(); sisa = []; panel = []; grup = ''; ctx = w.map(ambil); judul = true; gantung = { a: i, w }; if (a < 0) a = i; return; }
    if (LAB_KOP.test(rapat(l))) { tutup(); panel = []; if (a < 0) a = i; return; }
    const brs = labBaris(l, asli);
    if (brs || labKolom(asli)) {
      if (!run) { run = panel; selipan(); }
      catatan = catatan.concat(sisa);
      run.push(brs || asli); if (brs) kuat++;
      if (a < 0) a = i; z = i + 1; tabel = true; gantung = null; panel = []; sisa = [];
      return;
    }
    const g = /^\s*(urin lengkap|tes narkoba|test narkoba)\s*:?\s*$/i.exec(l);
    if (g && !run && !asli) { grup = /urin/i.test(g[1]) ? 'urin lengkap' : 'test narkoba'; jorok = false; if (a < 0) a = i; return; }
    if (asli || LAB_KEL.test(rapat(l)) || /^[^a-z0-9:]{4,}$/.test(l.trim())) { if (run) run.push(asli || l); else { panel.push(asli || l); if (a < 0) a = i; } return; }
    // isi "Urin lengkap:" menjorok 2 spasi; kalau spasinya hilang (lewat EMR), dikenali dari nama pemeriksaannya
    if (grup && /^\s{2}/.test(l)) jorok = true;
    else if (grup && (jorok || !(grup === 'urin lengkap' ? LAB_URIN.test(l.trim().replace(/^\*/, '').split(':')[0].trim()) : /:\s*(?:negatif|positif)\*?\s*$/i.test(l)))) grup = '';
    const r = labBacaRapi(l, grup, kuat > 0 || judul);
    if (r) {
      tutup();
      if (ctx && ctx.length !== r.kolom.length && ctx.some(s => s.rows.length || s.w.tgl)) { sisa.push(l); return; }   // jumlah nilai tidak cocok dengan judulnya
      if (!ctx || ctx.length !== r.kolom.length) { ctx = r.kolom.map(() => baru(null)); }
      selipan();
      r.kolom.forEach((q, c) => q.forEach(y => isi(ctx[c], y)));
      if (r.pasti) kuat++;
      if (a < 0) a = i; z = i + 1; gantung = null;
      return;
    }
    if (a >= 0 && z >= 0) sisa.push(l); else { a = -1; panel = []; judul = false; ctx = null; gantung = null; sets.length = 0; }
  });
  tutup();
  if (z < 0) return gantung ? { gantung } : null;
  const S = sets.filter(s => s.rows.length);
  if (!S.length || (kuat < 2 && !(kuat && (judul || tabel)))) return null;
  return { a, z, sets: S, tabel, dobel, gantung: gantung && gantung.a >= z ? gantung : null };
}
// Semua blok lab di catatan. B = baris catatan {l, j, s}; lewati = nomor baris yang sudah diurus riwayat poli
function labBlok(B, lewati, raw) {
  const peta = new Map(raw), out = [];
  let i = 0, tunggu = null;
  while (i < B.length) {
    if (!B[i].l.trim()) { i++; continue; }
    if (!B[i].s || B[i].s === 'tutup' || B[i].j === 'u' || lewati.has(i)) { tunggu = null; i++; continue; }
    let j = i;
    while (j < B.length && B[j].l.trim() && B[j].j !== 'u' && B[j].s === B[i].s && !lewati.has(j)) j++;
    const r = labBagian(B.slice(i, j).map(x => x.l), peta, tunggu && tunggu.w);
    if (r && r.sets) out.push({ a: tunggu && r.a === 0 ? tunggu.a : i + r.a, z: i + r.z, s: B[i].s, sets: r.sets, tabel: r.tabel, dobel: r.dobel });
    tunggu = r && r.gantung ? { a: i + r.gantung.a, w: r.gantung.w } : null;   // "Lab 27/12:" lalu baris kosong lalu tabelnya
    i = j;
  }
  return out;
}
// Saran "lab serial": di satu bagian ada pemeriksaan yang sama di dua hasil atau lebih
export function labSaran(B, lewati, raw) {
  const per = {}, out = [];
  labBlok(B, lewati, raw).forEach(b => { (per[b.s] || (per[b.s] = [])).push(b); });
  Object.keys(per).forEach(s => {
    const K = per[s], n = {};
    K.filter(b => b.dobel).forEach(b => out.push({ a: b.a, z: b.z, jenis: 'lab dobel', dobel: true }));
    if (K.some(b => b.dobel)) return;
    K.forEach(b => b.sets.forEach(x => Object.keys(x.ada).forEach(k => { n[k] = (n[k] || 0) + 1; })));
    if ((K.length > 1 || K[0].tabel) && Object.keys(n).some(k => n[k] > 1)) out.push({ a: K[0].a, z: K[K.length - 1].z, jenis: 'lab serial', serial: K });
  });
  return out;
}
// Hasil bertanggal dan berjam sama (mis. darah lengkap dan kimia ditempel terpisah) jadi satu; bentrok bila ada pemeriksaan yang sama
export function labSatukan(sets) {
  const out = [];
  let bentrok = null;
  sets.forEach((s, i) => {
    const q = out.filter(x => x.w.tgl === s.w.tgl && x.w.jam === s.w.jam)[0];
    if (!q) { out.push({ w: s.w, rows: s.rows.slice(), teks: s.teks.slice(), ada: Object.assign({}, s.ada), no: i + 1 }); return; }
    if (Object.keys(s.ada).some(k => q.ada[k])) { if (!bentrok) bentrok = [q.no, i + 1]; return; }
    q.rows = q.rows.concat(s.rows); q.teks = q.teks.concat(s.teks); Object.assign(q.ada, s.ada);
  });
  return { sets: out, bentrok };
}
// Serial ("12.4 -> 7.8 (low)"): dinilai dari nilai terakhir yang ada
export function labAbn(l) {
  const a = l.split(' -> ');
  while (a.length > 1 && !/^\s*hitung jenis/i.test(l) && /^-(?!\d)/.test(a[a.length - 1].trim())) a.pop();
  return /\((?:low|hi)\)/.test(a[a.length - 1]);
}
// Baris hasil gabungan untuk catatan
export function labSerialTeks(sets) {
  const S = labUrut(sets.map(s => ({ tgl: s.w.tgl, jam: s.w.jam, luar: !!s.w.luar, baris: s.rows, teks: s.teks })));
  const L = labTulis(S).map(b => { const t = b.map(p => p.t).join('').replace(/\s+$/, ''); return b.some(p => p.abn) && !labAbn(t) ? boldT(t) : t; });
  S.filter(s => s.teks.length).forEach(s => {   // baris yang tidak terbaca sebagai angka tetap ditulis di bawah tanggalnya
    const jd = 'Lab ' + labLabel(s) + ':';
    let q = L.indexOf(jd);
    if (q < 0) { q = L.length; L.push(jd); }
    do q++; while (q < L.length && !/^Lab .*:$/.test(L[q]));
    Array.prototype.splice.apply(L, [q, 0].concat(s.teks));
  });
  return L;
}
// Cuplikan isi satu hasil untuk popup tanggal: "Hb 12.4", "Leu 9000"
export const labCuplik = rows => rows.map(r => [(LAB_K.get(r.k) || [r.nama, 200])[0] + ' ' + labKual(r.val), (LAB_K.get(r.k) || ['', 200])[1]]).sort((p, q) => p[1] - q[1]).map(q => q[0]);
