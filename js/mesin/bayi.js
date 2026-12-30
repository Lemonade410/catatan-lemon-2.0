/* Lapor bayi baru lahir: isian klik -> teks laporan WhatsApp. Susunan laporannya sama persis dengan Catatan Lemon lama. */
import { clean, isNum, numv, splitLines, salamLine } from './teks.js';

export const LOK = ['OK', 'VK', 'IGD', 'PONEK'];
export const SEX = ['laki laki', 'perempuan'];      // judul dan baris gen
export const SEXS = ['laki-laki', 'perempuan'];     // kalimat S
export const GESTASI = ['NCB', 'NKB', 'NLB'];
export const UKURAN = ['SMK', 'KMK', 'BMK'];
export const CARA = ['Sectio Caesaria', 'spontan pervaginam', 'ekstraksi vakum', 'ekstraksi forsep'];
export const KU = ['bayi menangis kuat, bergerak aktif', 'bayi menangis lemah, gerak kurang aktif', 'bayi tidak menangis, tidak bergerak'];
export const O2 = ['NK', 'head box', 'CPAP', 'T-piece'];
export const TERAPI = ['Inj. vit k', 'Salep mata', 'Jaga suhu', 'Asi ad lib', 'Monitor KU dan Tanda Vital', 'Imunisasi HB0', 'IMD'];
export const LAHIR = [
  { id: 'nangis', opts: ['langsung menangis', 'tidak langsung menangis', 'tidak menangis'] },
  { id: 'gerak', opts: ['gerak aktif', 'gerak kurang aktif', 'tidak bergerak'] },
  { id: 'kulit', opts: ['kulit kemerahan', 'kulit pucat', 'kulit kebiruan'] },
  { id: 'akral', opts: ['akral tidak kebiruan', 'akral kebiruan'] },
  { id: 'ketuban', pre: 'sisa ketuban ', opts: ['jernih', 'keruh', 'hijau', 'hijau lumpur', 'cokelat', 'cokelat-kehitaman'], plus: ['darah', 'bercampur darah'] },   // plus: tambahan yang bisa mendampingi pilihan mana pun
  { id: 'lilitan', pre: 'lilitan tali pusat ', opts: ['-', '1x', '2x', '3x'] },
  { id: 'vakum', pre: 'vakum ', opts: ['-', '+'] },
  { id: 'caput', pre: 'caput ', opts: ['-', '+'] },
  { id: 'mekonium', pre: 'mekonium ', opts: ['-', '+'], neutral: true },
  { id: 'miksi', pre: 'Miksi ', opts: ['-', '+'], neutral: true }
];
export const PF = [
  ['kepala', 'kepala', 'UUB terbuka, datar'],
  ['mata', 'mata', 'membuka spontan, ikterik -'],
  ['telinga', 'telinga', 'bentuk normal, massa -'],
  ['hidung', 'hidung', 'nafas cuping hidung -.'],
  ['mulut', 'mulut', 'mukosa lembab'],
  ['thoraks', 'thoraks', 'simetris saat dinamis dan statis'],
  ['paru', 'paru', 'ves +/+, rh -/-, wh -/-, retraksi -'],
  ['jantung', 'jantung', 'BJ I-II reg, bunyi jantung tambahan -'],
  ['abd', 'abd', 'datar, supel, massa -, tali pusat jernih, tidak ada tanda infeksi'],
  ['gen', 'gen', null],
  ['anus', 'anus', '+'],
  ['eks', 'eks', 'Jari lengkap di keempat ekstrimitas, tidak ada jari tambahan. sianosis -.']
];
export const GEN = ['laki laki, penis +, testis +/+ turun', 'perempuan, labia mayora menutupi labia minora'];
export const ANTRO = [['bb', 'BB', 'gr'], ['pb', 'PB', 'cm'], ['lk', 'LK', 'cm'], ['ld', 'LD', 'cm'], ['lp', 'LP', 'cm']];
export const PF_SET = PF.filter(p => p[0] !== 'gen').concat([['gen_l', 'gen (laki laki)', GEN[0]], ['gen_p', 'gen (perempuan)', GEN[1]]]);
export const BAWAAN = { nama: '', rs: '', salam: 'Assalamualaikum warahmatullah dokter', penutup: 'Mohon advice selanjutnya dokter, hatur nuhun dokter.' };
// Skor Downes (publikasi asli 1970)
export const DOWNES = [
  { lab: 'Frekuensi napas', opts: ['<60 x/menit', '60-80 x/menit', '>80 x/menit'] },
  { lab: 'Retraksi', opts: ['tidak ada', 'ringan', 'berat'] },
  { lab: 'Sianosis', opts: ['tidak ada', 'hilang dengan O2', 'menetap walau diberi O2'] },
  { lab: 'Udara masuk', opts: ['baik', 'sedikit berkurang', 'tidak ada/sangat berkurang'] },
  { lab: 'Merintih', opts: ['tidak ada', 'terdengar dengan stetoskop', 'terdengar tanpa alat'] }
];

export function bayiBaru(id) {
  const lahir = {};
  LAHIR.forEach(t => { lahir[t.id] = 0; });
  return {
    id, ubah: 0, ed: false,
    lok: null, nama: '', sex: null, hari: '0', ncb: null, smk: null, aX: '',
    cara: null, jam: '', g: '', p: '', a: '', uk: '', peny: '', lahir, darah: false, lahirK: '',
    ku: 0, kuK: '', hr1: '', hr2: '', rr: '', s: '', spo2: '', spo2K: '', gds: '',
    o2: null, lpm: '', taka: '', kaki: '', kakiSide: 0,
    a1: '', a5: '', a10: '', dw: [null, null, null, null, null],   // null = otomatis (dari RR) atau bawaan 0
    bb: '', pb: '', lk: '', ld: '', lp: '',
    pf: {}, ter: [0, 1, 2, 3, 4], terX: ''
  };
}
const punya = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
// SC di OK, cara lahir lainnya di VK, sampai dipilih sendiri
export const lokasi = x => (x.lok != null ? x.lok : x.cara == null ? null : x.cara === 0 ? 0 : 1);
// Usia kehamilan "38-39" atau "36 4/7": cukup bulan 37 sampai <42 minggu. Rentang yang melewati batas tidak ditebak
export function gestasiAuto(uk) {
  const n = (String(uk || '').match(/\d{2}(?!\s*\/)/g) || []).map(Number).filter(v => v >= 20 && v <= 45);
  if (!n.length) return null;
  const k = n.map(v => (v < 37 ? 1 : v >= 42 ? 2 : 0));
  return k.every(v => v === k[0]) ? k[0] : null;
}
export const gestasi = x => (x.ncb != null ? x.ncb : gestasiAuto(x.uk));
export const spo2Rendah = x => { const n = numv(x.spo2); return n != null && n < 95; };
export const downesRR = x => { const rr = numv(x.rr); return rr == null ? null : rr < 60 ? 0 : rr <= 80 ? 1 : 2; };
// Frekuensi napas dari RR, komponen lain dihitung 0 sampai dipilih
export function downes(x) {
  const vals = x.dw.map((v, i) => (v != null ? v : i === 0 ? downesRR(x) : 0)), ok = vals.every(v => v != null), total = ok ? vals.reduce((a, b) => a + b, 0) : null;
  return { vals, ok, total, label: ok ? (total < 4 ? 'gangguan napas ringan' : total <= 7 ? 'gangguan napas sedang' : 'gangguan napas berat') : '' };
}
// set = {nama, rs, salam, penutup, kenal, pf} yang sudah digabung dengan bawaan
export function pfBawaan(x, set, k) {
  if (k === 'gen') return x.sex == null ? '' : set.pf[x.sex === 1 ? 'gen_p' : 'gen_l'] || GEN[x.sex];
  const p = PF.filter(z => z[0] === k)[0];
  return set.pf[k] || (p ? p[2] : '');
}
export const pfIsi = (x, set, k) => (punya(x.pf, k) ? x.pf[k] : pfBawaan(x, set, k));

export function laporan(x, set) {
  const sx = x.sex, L = [], v = clean, dots = s => v(s) || '...';
  const unit = (s, u) => { const c = v(s); return isNum(c) ? c + ' ' + u : c; };
  const pct = s => { const c = v(s); return /%$/.test(c) ? c : c + '%'; };
  const noDot = s => v(s).replace(/[.\s]+$/, '');
  const li = lokasi(x), lok = li == null ? '...' : LOK[li], gs = gestasi(x);
  L.push(salamLine(set.salam, set.kenal, set.nama));
  L.push('izin lapor *bayi baru lahir* di *' + lok + '* atas nama :', '');
  L.push('*' + dots(x.nama) + '*');
  L.push('*' + (sx == null ? '...' : SEX[sx]) + '* // ' + dots(x.hari) + ' hari', '');
  L.push('*assesment*');
  L.push([gs != null ? GESTASI[gs] : '', x.smk != null ? UKURAN[x.smk] : ''].filter(Boolean).join(' ') || '...');
  splitLines(x.aX).forEach(l => { if (l.trim()) L.push(l.trim()); });
  L.push('', 'S/');
  const uk = v(x.uk), peny = noDot(x.peny).split(',').map(s => clean(s).replace(/^\+\s*/, '')).filter(Boolean);
  L.push('Bayi ' + (sx == null ? '...' : SEXS[sx]) + ' lahir dengan cara ' + (x.cara == null ? '...' : CARA[x.cara]) + ' pukul ' + dots(x.jam) + ' WIB di ' + lok + (set.rs ? ' ' + set.rs : '') +
    ' dari ibu G' + dots(x.g) + 'P' + dots(x.p) + 'A' + dots(x.a) + ' gr ' + (uk ? (/minggu|mgg/i.test(uk) ? uk : uk + ' minggu') : '... minggu') + (peny.length ? ' + ' + peny.join(' + ') : '') + '.', '');
  const toks = LAHIR.map(t => (t.pre || '') + t.opts[x.lahir[t.id]] + (t.plus && x[t.plus[0]] ? ' ' + t.plus[1] : ''));
  if (v(x.lahirK)) toks.push(noDot(x.lahirK));
  L.push('bayi lahir ' + toks.join(', ') + '.', '');
  L.push('O/');
  L.push('Ku/Kes : ' + (x.ku == null ? '...' : KU[x.ku]) + (v(x.kuK) ? ', ' + v(x.kuK) : ''));
  const hrs = [x.hr1, x.hr2].map(v).filter(Boolean).map(s => unit(s, 'x/menit'));
  if (hrs.length) L.push('HR: ' + hrs.join(' -> '));
  if (v(x.rr)) L.push('RR: ' + unit(x.rr, 'x/menit'));
  if (v(x.s)) L.push('S: ' + unit(x.s, 'C'));
  if (v(x.spo2)) {
    const k = v(x.spo2K).replace(/^\((.*)\)$/, '$1'), t = pct(x.spo2) + ' RA' + (k ? ' (' + k + ')' : '');
    L.push('SPO2 : ' + (spo2Rendah(x) ? '*' + t + '*' : t));
  }
  if (x.o2 != null) L.push('SPO2 on ' + O2[x.o2] + (v(x.lpm) ? ' ' + (isNum(x.lpm) ? v(x.lpm) + ' LPM' : v(x.lpm)) : ''));
  if (v(x.taka)) L.push('TaKa: ' + pct(x.taka));
  if (v(x.kaki)) L.push((x.kakiSide ? 'KaKi' : 'KaKa') + ': ' + pct(x.kaki));
  L.push('');
  const ap = [x.a1, x.a5, x.a10].map(v).filter(Boolean);
  if (ap.length) L.push('A/S: ' + ap.join('/'));
  const dw = downes(x);
  if (dw.ok) L.push('Down score: ' + dw.total);
  if (v(x.gds)) L.push('GDS: ' + unit(x.gds, 'mg/dL'));
  L.push('');
  ANTRO.forEach(p => { if (v(x[p[0]])) L.push(p[1] + ': ' + unit(x[p[0]], p[2])); });
  L.push('');
  PF.forEach(p => { const t = v(pfIsi(x, set, p[0])); if (t) L.push('*' + p[1] + ':* ' + t); });
  L.push('', 'P/', 'terapi saat ini:');
  x.ter.slice().sort((m, n) => m - n).forEach(i => L.push(TERAPI[i]));
  splitLines(x.terX).forEach(l => { if (l.trim()) L.push(l.trim()); });
  L.push('', set.penutup);
  return L.filter((l, i) => l !== '' || (i > 0 && L[i - 1] !== '')).join('\n');   // baris kosong ganda dirapikan
}
// Yang masih "..." di laporan, untuk diingatkan sebelum dikirim
export function kurang(x) {
  const out = [];
  if (!clean(x.nama)) out.push('nama');
  if (x.sex == null) out.push('jenis kelamin');
  if (gestasi(x) == null && x.smk == null) out.push('masa gestasi');
  if (x.cara == null) out.push('cara lahir');
  if (!clean(x.jam)) out.push('jam lahir');
  if (!clean(x.g) || !clean(x.p) || !clean(x.a)) out.push('GPA');
  if (!clean(x.uk)) out.push('usia kehamilan');
  return out;
}
