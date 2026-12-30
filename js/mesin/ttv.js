/* Tanda vital: membaca tulisan TTV gaya EMR, batas normal dewasa dan anak (PALS). */
import { clean, toNum } from './teks.js';

/* ---------- Usia untuk batas normal ----------
   Usia dibaca dari baris identitas catatan. Tanpa usia = batas dewasa. */
let umurBln = null;
export const umurKini = () => umurBln;
export function denganUmur(bln, fn) {
  const lama = umurBln;
  umurBln = bln;
  try { return fn(); } finally { umurBln = lama; }
}
// "45 th 2 bln", "8 bulan", "12 hari", "45" -> bulan
export function umurTeks(teks) {
  const t = clean(teks).toLowerCase();
  if (!t) return null;
  const g = re => { const m = re.exec(t); return m ? toNum(m[1]) : 0; };
  const y = g(/(\d+(?:[.,]\d+)?)\s*(?:th|thn|tahun|y|yo|yr|years?)(?![a-z])/), mo = g(/(\d+)\s*(?:bl|bln|bulan|mo|mos|months?)(?![a-z])/), d = g(/(\d+)\s*(?:hr|hari|h|d|days?)(?![a-z])/);
  if (!y && !mo && !d) { const n = /^(\d{1,3})$/.exec(t); return n ? +n[1] * 12 : null; }
  return y * 12 + mo + d / 30.44;
}

// Rentang normal anak (PALS 2020). Nadi dan RR memakai kelompok usia yang sama; tabel remaja (12-15 tahun) dipakai sampai 18 tahun.
export function rentangAnak(m) {
  if (m == null) return null;
  const y = m / 12;
  let r;
  if (m < 1) r = { g: 'neonatus <1 bulan', hr: [100, 205], rr: [30, 53] };
  else if (m < 12) r = { g: 'bayi 1-11 bulan', hr: [100, 180], rr: [30, 53] };
  else if (m < 36) r = { g: 'usia 1-2 tahun', hr: [98, 140], rr: [22, 37] };
  else if (y < 6) r = { g: 'usia 3-5 tahun', hr: [80, 120], rr: [20, 28] };
  else if (y < 12) r = { g: 'usia 6-11 tahun', hr: [75, 118], rr: [18, 25] };
  else r = { g: 'usia 12-18 tahun', hr: [60, 100], rr: [12, 20] };
  r.sbpMin = m < 1 ? 60 : m < 12 ? 70 : y <= 10 ? 70 + 2 * Math.floor(y) : 90;
  return r;
}
export const sistolik = td => { const m = /^\s*(\d{2,3})\s*\/\s*(\d{2,3})/.exec(td || ''); return m ? +m[1] : null; };
export const mapDari = td => { const m = /^\s*(\d{2,3})\s*\/\s*(\d{2,3})/.exec(td || ''); return m ? Math.round((+m[1] + 2 * +m[2]) / 3) : null; };

// Nilai di luar batas normal? k: bp, hr, rr, temp, spo2, gds. dewasaTanpaUmur = anggap dewasa bila usia kosong
export function tidakNormal(k, v, m = umurBln, dewasaTanpaUmur = true) {
  const dewasa = m == null ? dewasaTanpaUmur : m >= 216, pr = dewasa || m == null ? null : rentangAnak(m);
  if (k === 'bp') {
    const b = /(\d{2,3})\s*\/\s*(\d{2,3})/.exec(v);
    if (!b) return false;
    const sy = +b[1], di = +b[2];
    return dewasa ? (sy >= 140 || sy <= 90 || di >= 90) : pr ? sy < pr.sbpMin : false;
  }
  const x = toNum(v);
  if (isNaN(x)) return false;
  if (k === 'hr') return dewasa ? (x > 100 || x < 60) : pr ? (x > pr.hr[1] || x < pr.hr[0]) : false;
  if (k === 'rr') return dewasa ? (x > 20 || x < 12) : pr ? (x > pr.rr[1] || x < pr.rr[0]) : false;
  if (k === 'temp') return x >= 37.5 || x < 36;
  if (k === 'spo2') return x < 95;
  if (k === 'gds') return x >= 200 || x < 70;
  return false;
}

/* ---------- Satu baris EMR -> TTV ---------- */
const SATUAN_X = /^\s*(?:(?:x|kali)\s*(?:\/|per)?\s*(?:menit|mnt|min|m)?(?![a-z])\.?|\/\s*(?:menit|mnt|min|m)(?![a-z])\.?|(?:bpm|rpm|tpm|kpm)(?![a-z]))/i;
const ANGKA = '\\d{1,3}(?:[.,]\\d{1,2})?';
const VITAL = [
  { k: 'bp', w: 'BP', l: 'td|bp|tensi|tekanan\\s+darah', v: '\\d{2,3}\\s*\\/\\s*\\d{2,3}', u: /^\s*mm\s*hg(?![a-z])\.?/i, s: ' mmHg', ok: v => { const b = /(\d+)\s*\/\s*(\d+)/.exec(v); return +b[1] >= 40 && +b[1] <= 300 && +b[2] >= 10 && +b[2] <= 200; } },
  { k: 'hr', w: 'HR', l: 'hr|n|nadi|pr|pulse|heart\\s+rate', v: ANGKA, u: SATUAN_X, s: ' x/menit', ok: v => toNum(v) >= 20 && toNum(v) <= 300 },
  { k: 'rr', w: 'RR', l: 'rr|r|p|pernapasan|pernafasan|respirasi|napas|nafas|frekuensi\\s+napas', v: ANGKA, u: SATUAN_X, s: ' x/menit', ok: v => toNum(v) >= 3 && toNum(v) <= 150 },
  { k: 'temp', w: 'Temp', l: 's|t|suhu|temp|temperatur|temperature', v: ANGKA, u: /^(?:\s*(?:(?:[°º˚o'’‘`´′*"]\s*)*c(?![a-z])\.?|(?:derajat\s*)?cel[cs]ius|derajat(?:\s*c(?![a-z]))?|[°º˚'’‘`´′]+(?=\s|$|[,;)])))+/i, s: ' °C', ok: v => toNum(v) >= 25 && toNum(v) <= 45 },
  { k: 'spo2', w: 'SpO2', l: 'sp\\s*[o0]\\s*2|sat\\s*o2|sao2|sat|saturasi', v: ANGKA, u: /^\s*%/, s: '%', ok: v => toNum(v) >= 30 && toNum(v) <= 100 }
];
VITAL.forEach((d, i) => { d.r = i; d.re = new RegExp('(^|[^A-Za-z0-9])(' + d.l + ')(?![A-Za-z0-9])(?:\\s*[:=]\\s*|\\s+)(' + d.v + ')(?![\\d\\/])', 'gi'); });

// Satuan suhu dari ruangan ('C, `C, oC, "°C ` C") -> satu "°C". Tanpa label suhu, hanya bila ada lambangnya (demam 38.5'C)
const SUHU_C = "(?:[ \\t]*(?:[°º˚o'’‘`´′*\"][ \\t]*)*c(?![a-z]))+";
const SUHU = [
  new RegExp("((?:^|[^A-Za-z0-9])(?:s|t|suhu|temp|temperatur|temperature)[ \\t]*[:=]?[ \\t]*)(\\d{2}(?:[.,]\\d{1,2})?)" + SUHU_C, 'gi'),
  new RegExp("(^|[^\\d.,\\/])(\\d{2}(?:[.,]\\d{1,2})?)(?=[ \\t]*[°º˚'’‘`´′])" + SUHU_C, 'gi')
];
export const rapiSuhu = l => SUHU.reduce((x, re) => x.replace(re, (m, a, v) => (toNum(v) >= 25 && toNum(v) <= 45 ? a + v + ' °C' : m)), l);

const KATA_TTV = /^(?:ttv|tanda[\s-]+tanda\s+vital|tanda\s+vital|vital\s+signs?|vs)(?![a-z])/i;
const KATA_JAM = /^\(?\s*(?:jam|pukul|pkl)?\s*\d{1,2}(?:[.:]\d{2})?\s*(?:wib)?\s*\)?$/i;
// null = bukan baris TTV; selain itu { head: judul set atau null, items: [{r, k, v, parts}] }
export function bacaVital(line) {
  const ms = [];
  VITAL.forEach(d => {
    d.re.lastIndex = 0;
    let m;
    while ((m = d.re.exec(line))) {
      const st = m.index + m[1].length;
      if (d.ok(m[3])) ms.push({ d, st, end: m.index + m[0].length, v: m[3] });
      d.re.lastIndex = m.index + m[0].length;
    }
  });
  if (!ms.length) return null;
  ms.sort((x, y) => x.st - y.st);
  const L = ms.filter((x, i) => !i || x.st >= ms[i - 1].end);
  // teks sebelum TTV pertama: kosong, "TTV ..." (jadi judul set), atau jam saja; selain itu baris biasa (mis. PF yang menyebut nadi)
  const pre = clean(line.slice(0, L[0].st)).replace(/[\s,;:\-–]+$/, '');
  let head = null, jam = '';
  if (pre) {
    if (KATA_TTV.test(pre)) { if (clean(pre.replace(KATA_TTV, '').replace(/^[\s:\-]+/, ''))) head = clean(line.slice(0, L[0].st)).replace(/[\s,;]+$/, ''); }
    else if (KATA_JAM.test(pre)) jam = pre;   // "Jam 06.00 S: 38,5 SpO2: 97%": jamnya ditulis di samping tiap TTV
    else return null;
  }
  const items = L.map((x, i) => {
    const d = x.d, v = d.k === 'bp' ? x.v.replace(/\s+/g, '') : x.v;
    let tail = line.slice(x.end, i + 1 < L.length ? L[i + 1].st : line.length).replace(d.u, '').replace(/[\s,;|]+$/, '');
    if (jam) tail = (clean(tail) ? tail : '') + ' ' + jam;
    const ex = clean(tail) ? (/^\s*[,;)]/.test(tail) ? tail.replace(/^\s+/, '') : ' ' + clean(tail)) : '';
    const parts = [{ t: d.w + ': ' }, { t: v + d.s, abn: tidakNormal(d.k, v) }];
    if (ex) parts.push({ t: ex });
    return { r: d.r, k: d.k, v, ket: clean(ex), parts };
  });
  return { head, items };
}
